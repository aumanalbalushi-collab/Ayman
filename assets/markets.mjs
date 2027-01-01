// أزواج الدولار والأسهم الأمريكية: أسعار وشموع + قراءة المحلل الفني.
// المصادر عبر وسيط التطبيق /api/market (قائمة سماح + كاش + مهلة خادمية):
// عروض فوركس Swissquote (احتياطها سعر Frankfurter/ECB المرجعي اليومي)،
// شموع Yahoo Finance غير الرسمي أساساً داخل اليوم مع بدائل يومية موثقة عند
// الفشل/التأخر: Cboe للأسهم وVIX، Frankfurter لأزواج الدولار، US Treasury
// لعائد 10 سنوات، وDXY محسوب تقريبي بمعادلة ICE. كل قسم يوسم مصدره وقدم
// بياناته. رسوم TradingView. تحليل فقط — لا لقب «صفقة جاهزة» هنا.
// المحلل محرك فني حتمي (analyst.mjs)، ليس ذكاءً اصطناعيًا توليديًا ولا يتنبأ بالسوق.
import { analyzeMulti, formatPrice, DIRECTION_AR } from "./analyst.mjs?v=gt-v33";
import { AI_EXPLAIN } from "./integrations.mjs?v=gt-v33";
import { analystChartHTML } from "./analyst-chart.mjs?v=gt-v33";
export { AI_EXPLAIN };

// شرح AI: مصدر واحد معطّل بصدق في integrations.mjs
// (أعيد تصديره أعلاه للتوافق) — لا مفاتيح ولا إرسال ولا نقطة نهاية،
// وخطوات أيمن بأسماء المتغيرات فقط ظاهرة في قسم الأدوات والتوثيق.

export const FX_PAIRS = [
  ["EUR/USD", "يورو / دولار"], ["GBP/USD", "جنيه / دولار"], ["USD/JPY", "دولار / ين"],
  ["USD/CHF", "دولار / فرنك"], ["AUD/USD", "أسترالي / دولار"], ["USD/CAD", "دولار / كندي"],
  ["NZD/USD", "نيوزيلندي / دولار"],
];
export const US_STOCKS = [
  ["SPY", "صندوق يتتبع S&P 500"], ["QQQ", "صندوق يتتبع ناسداك 100"], ["DIA", "صندوق يتتبع داو جونز"],
  ["AAPL", "آبل"], ["MSFT", "مايكروسوفت"], ["NVDA", "إنفيديا"], ["AMZN", "أمازون"],
  ["GOOGL", "ألفابت"], ["META", "ميتا"], ["TSLA", "تسلا"],
];
const yahooSym = (pair) => pair.replace("/", "") + "=X";

const nyFmt = new Intl.DateTimeFormat("en-US",
  { timeZone: "America/New_York", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const nyParts = (t) => Object.fromEntries(nyFmt.formatToParts(new Date(t)).map((x) => [x.type, x.value]));
// سوق الفوركس: الأحد 6م – الجمعة 5م بتوقيت نيويورك، استراحة يومية 5–6م.
export function fxOpen(t = Date.now()) {
  const p = nyParts(t), h = +p.hour, d = p.weekday;
  if (d === "Sat" || (d === "Fri" && h >= 17) || (d === "Sun" && h < 18)) return false;
  return h !== 17;
}
// الأسهم الأمريكية: الاثنين–الجمعة 9:30–16:00 نيويورك (العطل الرسمية غير محسوبة، تُذكر كتنبيه).
export function stocksOpen(t = Date.now()) {
  const p = nyParts(t), mins = +p.hour * 60 + +p.minute;
  return !["Sat", "Sun"].includes(p.weekday) && mins >= 570 && mins < 960;
}

// مواعيد الأرباح: SPY/QQQ/DIA صناديق مؤشرات لا أرباح فصلية لها؛ الشركات السبع فقط.
export const EARNINGS_ETFS = ["SPY", "QQQ", "DIA"];
export function earningsTimeAr(t) {
  return { "pre-market": "قبل افتتاح أمريكا (عصرًا بتوقيت مسقط تقريبًا)", "post-market": "بعد إغلاق أمريكا (فجر اليوم التالي بتوقيت مسقط تقريبًا)" }[String(t || "").toLowerCase()] || "الوقت غير مؤكد";
}
export function daysUntilAr(reportDate, today) {
  const d = Math.round((Date.parse(reportDate + "T12:00:00Z") - Date.parse(today + "T12:00:00Z")) / 864e5);
  return d <= 0 ? "اليوم" : d === 1 ? "غداً" : `بعد ${d} يوم`;
}
export function parseYahooChart(j) {
  const r = j?.chart?.result?.[0];
  if (!r?.timestamp) return null;
  const q = r.indicators?.quote?.[0] || {};
  const candles = r.timestamp.map((t, i) => ({
    t: t * 1000, o: q.open?.[i], h: q.high?.[i], l: q.low?.[i], c: q.close?.[i], v: q.volume?.[i] || 0,
  })).filter((c) => [c.o, c.h, c.l, c.c].every((v) => isFinite(v) && v > 0));
  return { candles, meta: r.meta || {} };
}
export function resample(cs, factor) {
  const out = [];
  const start = cs.length % factor;
  for (let i = start; i + factor <= cs.length; i += factor) {
    const g = cs.slice(i, i + factor);
    out.push({ t: g[0].t, o: g[0].o, h: Math.max(...g.map((c) => c.h)),
      l: Math.min(...g.map((c) => c.l)), c: g[g.length - 1].c, v: g.reduce((s, c) => s + c.v, 0) });
  }
  return out;
}

// شمعة يومية مغلقة فعلًا — لا تُعدّ مغلقة قبل إغلاقها (خطأ gt-v12:
// +12 ساعة). أسهم: تاريخ نيويورك أقدم، أو نفس اليوم بعد 16:00 نيويورك.
// أزواج: تاريخ UTC أقدم من اليوم (محافظ بساعات، صادق). غير ذلك جارية.
export function isDailyClosed(t, now = Date.now(), market = "fx") {
  if (!isFinite(t)) return false;
  if (market === "stocks") {
    const parts = (x) => Object.fromEntries(new Intl.DateTimeFormat("en-CA",
      { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date(x)).map((v) => [v.type, v.value]));
    const a = parts(t), b = parts(now);
    const da = `${a.year}-${a.month}-${a.day}`, db = `${b.year}-${b.month}-${b.day}`;
    return da < db || (da === db && (+b.hour * 60 + +b.minute) >= 960);
  }
  return Math.floor(t / 864e5) < Math.floor(now / 864e5);
}
export const closedDaily = (cs, now = Date.now(), market = "fx") =>
  (cs || []).filter((c) => isDailyClosed(c.t, now, market));
// تجميع 4 ساعات بحدود UTC وإسقاط آخر مجموعة ناقصة/جارية.
export function resampleUtc4h(cs, now = Date.now()) {
  const buckets = new Map();
  for (const c of cs || []) {
    const t = Math.floor(c.t / 14400e3) * 14400e3;
    if (!buckets.has(t)) buckets.set(t, []);
    buckets.get(t).push(c);
  }
  return [...buckets.entries()].sort((a, b) => a[0] - b[0])
    .filter(([t, g]) => g.length === 4 && t + 14400e3 <= now)
    .map(([t, g]) => ({ t, o: g[0].o, h: Math.max(...g.map((c) => c.h)),
      l: Math.min(...g.map((c) => c.l)), c: g[3].c, v: g.reduce((x, c) => x + (c.v || 0), 0) }));
}

// ── حداثة الشموع والعروض (إصلاح gt-v33) ──
// سيناريو المحلل لا يُعرض على شموع مفرطة القدم: فريم داخل اليوم
// آخر إغلاقه أقدم من 5 أيام (أطول من عطلة) أو يومي أقدم من 12 يومًا
// يُستبعد من القراءة ويُذكر، فإن لم يبق فريم حديث فلا سيناريو أصلًا.
export const TF_STALE_MS = { "1h": 5 * 864e5, "4h": 5 * 864e5, "1d": 12 * 864e5 };
const TF_DUR_MS = { "1h": 36e5, "4h": 144e5, "1d": 864e5 };
export function candleAgeState(candles, tf, now = Date.now()) {
  const last = candles?.length ? candles[candles.length - 1] : null;
  if (!last || !isFinite(last.t)) return { ageMs: null, stale: true, lastT: null };
  const ageMs = now - (last.t + (TF_DUR_MS[tf] || 0));
  return { ageMs, stale: ageMs > (TF_STALE_MS[tf] ?? 5 * 864e5), lastT: last.t };
}
export function freshTimeframes(byTf, now = Date.now()) {
  const fresh = {}, dropped = [];
  for (const [tf, cs] of Object.entries(byTf || {})) {
    if (cs?.length && !candleAgeState(cs, tf, now).stale) fresh[tf] = cs;
    else if (cs?.length) dropped.push(tf);
  }
  return { fresh, dropped };
}
export function quoteRowState(ts, now = Date.now(), staleAfterMs = 15 * 60e3) {
  if (!isFinite(ts) || ts <= 0) return { ageMs: null, stale: true, future: false };
  const ageMs = now - ts;
  return { ageMs, stale: ageMs > staleAfterMs, future: ageMs < -5 * 60e3 };
}
export function oldestTimestamp(rows, key = "ts") {
  const vals = (rows || []).map((r) => Number(r?.[key])).filter((v) => isFinite(v) && v > 0);
  return vals.length ? Math.min(...vals) : null;
}
// الماسح: ترتيب 4 ساعات وحده، واليومي الاحتياطي قسم منفصل موسوم
// لا يختلط بالترتيب ولا بعتبته.
export function splitScannerRows(rows) {
  const byScore = (a, b) => Math.abs(b.score) - Math.abs(a.score);
  return {
    intraday: (rows || []).filter((r) => r && r.tfKind === "4h").sort(byScore),
    dailyFallback: (rows || []).filter((r) => r && r.tfKind === "1d-fallback").sort(byScore),
    stale: (rows || []).filter((r) => r && r.tfKind === "stale"),
  };
}
export const EARNINGS_DISABLED_RECHECK_MS = 15 * 60e3;

if (typeof document !== "undefined") {
  const $ = (s) => document.querySelector(s);
  const esc = (x) => String(x ?? "").replace(/[&<>"']/g, (ch) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const clock = (t) => new Intl.DateTimeFormat("en-GB",
    { timeZone: "Asia/Muscat", hour: "2-digit", minute: "2-digit" }).format(t);
  const getJSON = async (url) => {
    const ctl = new AbortController(), id = setTimeout(() => ctl.abort(), 12000);
    try {
      const r = await fetch(url, { signal: ctl.signal });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return await r.json();
    } finally { clearTimeout(id); }
  };
  // الوسيط يرجع شكلاً موحداً موسوماً: {candles, meta, source, fallback, actualInterval, asOf, fetchedAt}
  const chart = async (symbol, range, interval) => {
    const j = await getJSON(`/api/market?kind=chart&symbol=${encodeURIComponent(symbol)}&range=${range}&interval=${interval}`);
    return j?.candles?.length ? j : null;
  };
  // asOf من الوسيط = وقت بداية آخر شمعة، لا وقت سعر (gt-v23): يُسمّى
  // كذلك ولا يُعرض كقدم سعر. عرض السعر الفعلي (fx ts) وحده له قدم.
  const ageAr = (t, kind = "candle") => {
    if (!t) return kind === "quote" ? "وقت السعر غير معروف" : "وقت بداية آخر شمعة غير معروف";
    const when = new Intl.DateTimeFormat("ar-OM-u-nu-latn", { timeZone: "Asia/Muscat", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(t);
    if (kind === "candle") return `وقت بداية آخر شمعة ${when} مسقط (بداية شمعة، لا قدم سعر)`;
    const mins = Math.max(0, Math.round((Date.now() - t) / 60e3));
    const age = mins < 2 ? "الآن تقريباً" : mins < 90 ? `قبل ${mins} دقيقة` : mins < 2880 ? `قبل ${Math.round(mins / 60)} ساعة` : `قبل ${Math.round(mins / 1440)} يوم`;
    return `آخر عرض سعر ${when} مسقط (${age})`;
  };
  const badge = (dir) => `<span class="badge ${dir === "long" ? "up" : dir === "short" ? "down" : "flat"}">${DIRECTION_AR[dir] || "انتظار"}</span>`;
  const chg = (v) => v == null || !isFinite(v) ? "—"
    : `<span class="num ${v >= 0 ? "up" : "down"}">${v >= 0 ? "+" : ""}${v.toFixed(2)}%</span>`;

  async function analystBlock(symbol, market = "fx", label = symbol) {
    const [h1, d1] = await Promise.allSettled([chart(symbol, "3mo", "60m"), chart(symbol, "2y", "1d")])
      .then((r) => r.map((x) => x.status === "fulfilled" ? x.value : null));
    const daily = d1?.candles?.length ? d1 : (h1?.actualInterval === "1d" ? h1 : null);
    if (!daily?.candles?.length) return null;
    const closedD = closedDaily(daily.candles, Date.now(), market);
    const byTf = { "1d": closedD.slice(-300) };
    let srcNote = `${daily.source} · ${ageAr(daily.asOf)}`;
    if (h1?.actualInterval === "60m" && h1.candles.length >= 240) {
      const closedH = h1.candles.filter((c) => c.t + 36e5 <= Date.now());
      byTf["1h"] = closedH.slice(-300);
      byTf["4h"] = resampleUtc4h(closedH).slice(-300);
      srcNote = `${h1.source} · ${ageAr(h1.asOf)}`;
    } else {
      // احتياط يومي فقط: قراءة يومية صادقة بلا اختراع فريمات داخل اليوم
      srcNote += " · قراءة يومية فقط (لا شموع داخل اليوم من المصدر الاحتياطي)";
    }
    const { fresh, dropped } = freshTimeframes(byTf);
    if (!Object.keys(fresh).length)
      return `<div class="empty">شموع ${esc(label)} قديمة مفرطًا (آخر إغلاق أقدم من حد الفريم) — لا قراءة ولا سيناريو على بيانات عتيقة، أعد المحاولة عند تحديث المصدر. المصدر: ${esc(srcNote)}.</div>`;
    const selected = fresh["4h"] ? "4h" : "1d";
    const multi = analyzeMulti(fresh, selected);
    if (!multi) return null;
    const names = { "1h": "ساعة", "4h": "4 ساعات", "1d": "يومي" };
    const rows = Object.keys(names).filter((tf) => multi.perTf[tf]).map((tf) => {
      const r = multi.perTf[tf];
      return `<tr><td><b>${names[tf]}</b></td><td>${badge(r.direction)}</td>
        <td class="num">${r.score > 0 ? "+" : ""}${r.score}</td><td class="num">${r.indicators.rsi?.toFixed(0) ?? "—"}</td></tr>`;
    }).join("");
    const pat = multi.perTf[selected]?.patterns || [];
    const main = multi.selected;
    const fmt = market === "fx"
      ? (v) => v.toFixed(label.includes("JPY") ? 3 : 5)
      : (v) => "$" + formatPrice(v);
    const chartHTML = analystChartHTML({ candles: byTf[multi.selectedTf],
      supports: main.supports, resistances: main.resistances,
      scenario: multi.scenario, price: main.price, format: fmt,
      title: `رسم ${label} والمستويات`, tfLabel: names[multi.selectedTf],
      priceLabel: "إغلاق آخر شمعة مغلقة",
      note: multi.scenario
        ? "شموع مغلقة فقط، والشريحة الذهبية إغلاق آخر شمعة مغلقة لا السعر الحي. الدعم والمقاومة من المحلل العام، ومنطقة الدخول والوقف والأهداف مثال تحليلي غير مختبر — تحليل فقط، ليست صفقة جاهزة ولا توصية."
        : "شموع مغلقة فقط، والشريحة الذهبية إغلاق آخر شمعة مغلقة لا السعر الحي. الدعم والمقاومة من المحلل العام — تحليل فقط، ليست صفقة جاهزة ولا توصية." });
    return chartHTML + (pat.length ? `<p>🕯️ أنماط الشموع (${names[selected]}): <b>${pat.map((p) => p.name).join("، ")}</b> — تأكيد مع الاتجاه والمستوى فقط.</p>` : "") + `<div class="table-wrap"><table class="mtf-table" style="min-width:0"><thead><tr><th>الفريم</th><th>المحلل</th><th>النتيجة</th><th>RSI</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="muted small">قراءة تحليل فني للاطلاع، وليست صفقة جاهزة ولا توصية. المصدر: ${esc(srcNote)}${dropped.length ? ` · استُبعد فريم قديم مفرطًا من القراءة والسيناريو: ${dropped.map((tf) => names[tf] || tf).join("، ")}` : ""}. النتيجة المجمعة <b class="num">${multi.blendedScore > 0 ? "+" : ""}${multi.blendedScore}</b>.</p>`;
  }

  function tvChart(elId, symbol) {
    const el = document.getElementById(elId);
    if (!el || el.dataset.loaded === symbol) return;
    el.dataset.loaded = symbol; el.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "tradingview-widget-container"; wrap.style.height = "100%";
    const inner = document.createElement("div");
    inner.className = "tradingview-widget-container__widget"; inner.style.height = "100%";
    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.async = true;
    script.textContent = JSON.stringify({ autosize: true, symbol, interval: "60",
      timezone: "Asia/Muscat", theme: "light", style: "1", locale: "ar", allow_symbol_change: false, support_host: "https://www.tradingview.com" });
    wrap.append(inner, script); el.append(wrap);
  }

  // ── أزواج الدولار ──
  let fxSel = "EUR/USD", fxSeq = 0, stSeq = 0;
  async function loadFx() {
    const box = $("#fxTable"); if (!box) return;
    const open = fxOpen();
    const rows = await Promise.all(FX_PAIRS.map(async ([pair, name]) => {
      try {
        const j = await getJSON(`/api/market?kind=fx&pair=${encodeURIComponent(pair)}`);
        return { pair, name, bid: j.bid, ask: j.ask, ts: j.ts, source: j.source,
          reference: j.reference, stale: j.stale };
      } catch { return { pair, name }; }
    }));
    const anyRef = rows.some((r) => r.reference);
    box.innerHTML = `<p class="muted small">${open ? "🟢 سوق الفوركس مفتوح" : "🔴 سوق الفوركس مسكر الحين (عطلة/استراحة)"} · ${anyRef ? "تعذّر Swissquote لبعض الأزواج: المعروض سعر Frankfurter/ECB المرجعي اليومي (بلا سبريد حقيقي)" : "عروض Swissquote"} · أقدم عرض في الجدول: ${ageAr(oldestTimestamp(rows), "quote")} · حدّثنا ${clock(Date.now())} مسقط</p>
      <div class="table-wrap"><table class="coins-table"><thead><tr><th>الزوج</th><th>بيع</th><th>شراء</th><th>السبريد</th><th></th></tr></thead><tbody>
      ${rows.map((r) => { const st = quoteRowState(r.ts);
        return `<tr><td><b class="num">${r.pair}</b><br><span class="muted small">${r.name}<br>${r.ts ? ageAr(r.ts, "quote") : "وقت العرض غير معروف"}${r.reference ? ' <span class="badge flat">مرجعي يومي</span>' : st.stale && r.ts ? ' <span class="badge flat">عرض قديم</span>' : ""}</span></td>
        <td class="num">${r.bid != null ? r.bid.toFixed(r.pair.includes("JPY") ? 3 : 5) : "—"}</td><td class="num">${r.ask != null ? r.ask.toFixed(r.pair.includes("JPY") ? 3 : 5) : "—"}</td>
        <td class="num">${r.bid != null && !r.reference ? (r.ask - r.bid).toFixed(r.pair.includes("JPY") ? 3 : 5) : "—"}</td>
        <td><button class="btn btn-small btn-ghost" data-fx="${r.pair}" type="button">حلّل</button></td></tr>`; }).join("")}
      </tbody></table></div>`;
    const home = $("#fxHome");
    if (home) home.innerHTML = rows.slice(0, 4).map((r) =>
      `<p><b class="num">${r.pair}</b> <span class="num">${r.bid != null ? ((r.bid + r.ask) / 2).toFixed(r.pair.includes("JPY") ? 3 : 5) : "—"}</span></p>`).join("")
      + `<p class="muted small">${open ? "السوق مفتوح" : "السوق مسكر"} · ${rows.some((r) => r.reference) ? "Frankfurter/ECB مرجعي يومي" : "Swissquote"}</p>`;
    window.fxTapeItems = rows.filter((r) => r.bid != null).map((r) =>
      `<span class="tape-item"><b>${r.pair}</b><span class="num">${((r.bid + r.ask) / 2).toFixed(r.pair.includes("JPY") ? 3 : 5)}</span></span>`).join("");
  }
  async function loadFxAnalyst(scroll = false) {
    const el = $("#fxAnalyst"); if (!el) return;
    const seq = ++fxSeq, sel = fxSel;
    el.setAttribute("aria-busy", "true");
    el.innerHTML = `<p class="muted">⏳ المحلل يقرأ ${sel}…</p>`;
    // نتيجة «حلّل» أسفل الجدول والماسح: بلا تمرير يبدو الضغط بلا أثر على الجوال
    if (scroll) el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    try { const html = await analystBlock(yahooSym(sel), "fx", sel); if (seq !== fxSeq) return;
      el.innerHTML = `<h3 class="num">${sel}</h3>` + (html || `<div class="empty">بيانات غير كافية.</div>`) + `<p class="muted small">حُسبت ${clock(Date.now())} مسقط من شموع مغلقة.</p>`; }
    catch { if (seq === fxSeq) el.innerHTML = `<div class="empty">تعذّر جلب شموع ${sel} الحين، بنعيد المحاولة.</div>`; }
    if (seq === fxSeq) el.removeAttribute("aria-busy");
    tvChart("fxChart", "FX:" + fxSel.replace("/", ""));
  }

  // ── الأسهم الأمريكية ──
  let stSel = "SPY";
  async function loadStocks() {
    const box = $("#stocksTable"); if (!box) return;
    const open = stocksOpen();
    const rows = await Promise.all(US_STOCKS.map(async ([sym, name]) => {
      try {
        const d = await chart(sym, "5d", "1d");
        const m = d?.meta || {};
        return { sym, name, price: m.regularMarketPrice, change: m.regularMarketChangePercent,
          ts: d?.asOf, source: d?.source, fallback: d?.fallback };
      } catch { return { sym, name }; }
    }));
    const srcs = [...new Set(rows.map((r) => r.source).filter(Boolean))];
    box.innerHTML = `<p class="muted small">${open ? "🟢 السوق الأمريكي مفتوح" : "🔴 السوق الأمريكي مسكر الحين"} (9:30–16:00 نيويورك، العطل الرسمية قد تختلف) · المصدر: ${esc(srcs.join(" + ")) || "تعذّر الجلب"}${rows.some((r) => r.fallback) ? " (احتياطي يومي متأخر عند تعذر Yahoo)" : ""} · أقدم صف في الجدول: ${ageAr(oldestTimestamp(rows))} · حدّثنا ${clock(Date.now())} مسقط</p>
      <div class="table-wrap"><table class="coins-table"><thead><tr><th>السهم</th><th>السعر</th><th>اليوم</th><th></th></tr></thead><tbody>
      ${rows.map((r) => { const st = quoteRowState(r.ts, Date.now(), 7 * 864e5);
        return `<tr><td><b class="num">${r.sym}</b><br><span class="muted small">${r.name}<br>${r.ts ? ageAr(r.ts) : "وقت بداية آخر شمعة غير معروف"}${r.fallback ? ' <span class="badge flat">احتياطي يومي</span>' : ""}${st.stale && r.ts ? ' <span class="badge flat">قديم</span>' : ""}</span></td>
        <td class="num">${r.price != null ? "$" + formatPrice(r.price) : "—"}</td><td>${chg(r.change)}</td>
        <td><button class="btn btn-small btn-ghost" data-stock="${r.sym}" type="button">حلّل</button></td></tr>`; }).join("")}
      </tbody></table></div>`;
    const home = $("#stocksHome");
    if (home) home.innerHTML = rows.slice(0, 3).map((r) =>
      `<p><b class="num">${r.sym}</b> <span class="num">${r.price != null ? "$" + formatPrice(r.price) : "—"}</span> ${chg(r.change)}</p>`).join("")
      + `<p class="muted small">${open ? "السوق مفتوح" : "السوق مسكر"} · ${esc([...new Set(rows.map((r) => r.source).filter(Boolean))].join(" + ")) || "تعذّر الجلب"}</p>`;
    window.stocksTapeItems = rows.filter((r) => r.price != null).slice(0, 6).map((r) =>
      `<span class="tape-item"><b>${r.sym}</b><span class="num">$${formatPrice(r.price)}</span></span>`).join("");
  }
  async function loadStockAnalyst(scroll = false) {
    const el = $("#stocksAnalyst"); if (!el) return;
    const seq = ++stSeq, sel = stSel;
    el.setAttribute("aria-busy", "true");
    el.innerHTML = `<p class="muted">⏳ المحلل يقرأ ${sel}…</p>`;
    if (scroll) el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    try { const html = await analystBlock(sel, "stocks", sel); if (seq !== stSeq) return;
      el.innerHTML = `<h3 class="num">${sel}</h3>` + (html || `<div class="empty">بيانات غير كافية.</div>`) + `<p class="muted small">حُسبت ${clock(Date.now())} مسقط من شموع مغلقة.</p>`; }
    catch { if (seq === stSeq) el.innerHTML = `<div class="empty">تعذّر جلب شموع ${sel} الحين، بنعيد المحاولة.</div>`; }
    if (seq === stSeq) el.removeAttribute("aria-busy");
    tvChart("stocksChart", stSel);
  }


  // ماسح فرص: يرتب السوق بدرجة المحلل على 4 ساعات (شموع مغلقة). «فرصة مراقبة»
  // ليست صفقة جاهزة؛ اللقب الجاهز يبقى لما ثبت بالباكتيست والسجل فقط.
  async function scanOpportunities(items, symbolOf, elId, market = "fx") {
    const el = document.getElementById(elId); if (!el) return;
    const rows = await Promise.all(items.map(async ([sym, name]) => {
      try {
        const h1 = await chart(symbolOf(sym), "3mo", "60m");
        if (h1?.actualInterval === "60m") {
          const closed = h1.candles.filter((c) => c.t + 36e5 <= Date.now());
          const cs4 = resampleUtc4h(closed).slice(-300);
          if (candleAgeState(cs4, "4h").stale)
            return { sym, name, score: 0, dir: "neutral", tf: "4 ساعات", tfKind: "stale" };
          const multi = analyzeMulti({ "4h": cs4 }, "4h");
          return multi ? { sym, name, score: multi.score, dir: multi.direction, tf: "4 ساعات", tfKind: "4h" } : null;
        }
        const d1 = h1?.actualInterval === "1d" ? h1 : await chart(symbolOf(sym), "2y", "1d");
        const csD = d1 ? closedDaily(d1.candles, Date.now(), market).slice(-300) : [];
        if (csD.length && candleAgeState(csD, "1d").stale)
          return { sym, name, score: 0, dir: "neutral", tf: "يومي (احتياطي)", tfKind: "stale" };
        const multi = csD.length ? analyzeMulti({ "1d": csD }, "1d") : null;
        return multi ? { sym, name, score: multi.score, dir: multi.direction, tf: "يومي (احتياطي)", tfKind: "1d-fallback" } : null;
      } catch { return null; }
    }));
    const { intraday, dailyFallback, stale } = splitScannerRows(rows.filter(Boolean));
    const line = (r) => `<p><b class="num">${r.sym}</b> ${badge(r.dir)} <span class="num">${r.score > 0 ? "+" : ""}${r.score}</span> <span class="muted small">${r.tf}</span> — قراءة تحليلية فقط، اضغط «حلّل» للأسباب والمستويات قبل أي قرار.</p>`;
    const section = (title, list) => {
      const top = list.filter((r) => Math.abs(r.score) >= 45);
      return `<h3>${title}</h3>` + (top.length ? top.map(line).join("")
        : `<p class="muted">لا قراءة تحليلية قوية الحين في هذا القسم (أعلى درجة ${list[0] ? Math.abs(list[0].score) : "—"} من 100، والعتبة 45). الانتظار قرار صحيح.</p>`);
    };
    el.innerHTML = section("🎯 ماسح تحليلي — أعلى درجات المحلل على 4 ساعات · تحليل فقط", intraday)
      + (dailyFallback.length
        ? section("يومي احتياطي منفصل — لا يدخل ترتيب 4 ساعات", dailyFallback) : "")
      + (stale.length
        ? `<p class="muted small">استُبعدت من الماسح لشموع قديمة مفرطًا: <b class="num">${stale.map((r) => r.sym).join("، ")}</b>.</p>` : "");
  }

  // ── مواعيد أرباح الأسهم الأمريكية ──
  // كاش عميل: نجاح 12 ساعة، تعطيل يُعاد فحصه بعد 15 دقيقة فقط حتى
  // يظهر التفعيل سريعًا، وتعذر مصدر يُعاد بعد ساعة حمايةً للحد،
  // تقليلًا لاستهلاك Alpha Vantage (25/يوم). كل قيم الخادم مهروبة HTML،
  // والعملة كما وردت، والشركات الغائبة عن الأفق تُذكر لا تغيب صامتة.
  let earningsAt = 0, earningsRetryAt = 0;
  const EARNINGS_COMPANIES = ["AAPL", "MSFT", "NVDA", "AMZN", "GOOGL", "META", "TSLA"];
  async function loadEarnings(force = false) {
    const el = $("#earningsBox"); if (!el) return;
    if (!force && (Date.now() - earningsAt < 12 * 3600e3 || Date.now() < earningsRetryAt)) return;
    try {
      const j = await getJSON("/api/market?kind=earnings");
      const stamp = `المصدر: ${esc(j.source)} · حدّثنا ${clock(j.fetchedAt || Date.now())} مسقط${j.stale ? " · بيانات سابقة موسومة القدم (تعذّر التحديث الحين)" : ""}`;
      if (!j.enabled) {
        earningsRetryAt = Date.now() + EARNINGS_DISABLED_RECHECK_MS;
        el.innerHTML = `<div class="empty">مواعيد الأرباح غير مفعّلة بعد — لا نعرض مواعيد غير موثقة.</div>
          <p class="muted small">${stamp}. خطوة صاحب التطبيق: مفتاح Alpha Vantage المجاني في متغير بيئة Vercel باسم <b class="num">ALPHAVANTAGE_API_KEY</b> فقط (لا في الكود ولا المحادثة)، ثم إعادة نشر؛ يُعاد فحص التفعيل تلقائيًا بعد نحو 15 دقيقة. SPY/QQQ/DIA صناديق مؤشرات لا أرباح فصلية لها.</p>`;
        return;
      }
      if (!j.available || !Array.isArray(j.items)) {
        earningsRetryAt = Date.now() + 3600e3;
        el.innerHTML = `<div class="empty">تعذّر جلب مواعيد الأرباح الحين من المصدر — بنعيد المحاولة بعد ساعة تقريبًا (كاش تعذر)، ولا مواعيد مخترعة.</div>
          <p class="muted small">${stamp}${j.reason ? " · " + esc(j.reason) : ""}</p>`;
        return;
      }
      earningsAt = Date.now();
      const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(Date.now());
      const names = Object.fromEntries(US_STOCKS);
      const present = new Set(j.items.map((it) => it.symbol));
      const missing = EARNINGS_COMPANIES.filter((x) => !present.has(x));
      const cur = (it) => it.currency === "USD" || !it.currency ? "$" : esc(it.currency) + " ";
      el.innerHTML = (j.items.length ? `<div class="table-wrap"><table class="coins-table"><thead><tr><th>الشركة</th><th>موعد الأرباح</th><th>التوقيت</th><th>توقع EPS (إجماع تقريبي)</th></tr></thead><tbody>
        ${j.items.map((it) => `<tr><td><b class="num">${esc(it.symbol)}</b><br><span class="muted small">${esc(names[it.symbol] || "")}</span></td>
          <td><b class="num">${esc(it.reportDate)}</b><br><span class="muted small">${daysUntilAr(it.reportDate, today)} · بتاريخ أمريكا${it.fiscalDateEnding ? ` · نهاية الفترة المالية <span class="num">${esc(it.fiscalDateEnding)}</span>` : ""}</span></td>
          <td>${earningsTimeAr(it.timeOfTheDay)}</td>
          <td class="num">${it.estimate != null && isFinite(it.estimate) ? cur(it) + Number(it.estimate).toFixed(2) + '<br><span class="muted small">إجماع تقريبي من المصدر، لا نتيجة فعلية ولا وعد</span>' : "—"}</td></tr>`).join("")}
        </tbody></table></div>` : `<div class="empty">لا مواعيد أرباح ضمن أفق المصدر (3 شهور) للشركات السبع.</div>`)
        + `<p class="muted small">${stamp}. المواعيد قد تتغير من الشركة${missing.length ? `؛ بلا موعد ضمن الأفق: <b class="num">${missing.join("، ")}</b>` : ""}؛ SPY/QQQ/DIA صناديق مؤشرات لا أرباح فصلية لها. يوم الأرباح عادةً عالي التذبذب — سياق لا توصية. ترخيص المصدر المجاني شخصي/غير تجاري؛ قبل خطط مدفوعة يلزم ترخيص تجاري أو بديل.</p>`;
    } catch {
      earningsRetryAt = Date.now() + 3600e3;
      el.innerHTML = `<div class="empty">تعذّر جلب مواعيد الأرباح الحين — بنعيد المحاولة بعد ساعة تقريبًا.</div>`;
    }
  }

  // بحث سريع (gt-v27): اختيار زوج/سهم من الرئيسية يصل لمحلله مباشرة.
  window.addEventListener("gt:quick-analyze", (e) => {
    const { market, symbol } = e.detail || {};
    if (market === "fx" && FX_PAIRS.some(([pair]) => pair === symbol)) {
      fxSel = symbol; loadFx(); loadFxAnalyst(true);
      scanOpportunities(FX_PAIRS, yahooSym, "fxScanner", "fx");
    } else if (market === "stocks" && US_STOCKS.some(([sym]) => sym === symbol)) {
      stSel = symbol; loadStocks(); loadStockAnalyst(true);
      scanOpportunities(US_STOCKS, (x) => x, "stocksScanner", "stocks"); loadEarnings();
    }
  });
  document.addEventListener("click", (e) => {
    const fx = e.target.closest("[data-fx]"), st = e.target.closest("[data-stock]");
    if (fx) { fxSel = fx.dataset.fx; loadFxAnalyst(true); }
    if (st) { stSel = st.dataset.stock; loadStockAnalyst(true); }
    if (e.target.closest('[data-view="fx"],[data-goto="fx"]')) { loadFx(); loadFxAnalyst(); scanOpportunities(FX_PAIRS, yahooSym, "fxScanner", "fx"); }
    if (e.target.closest('[data-view="stocks"],[data-goto="stocks"]')) { loadStocks(); loadStockAnalyst(); scanOpportunities(US_STOCKS, (s) => s, "stocksScanner", "stocks"); loadEarnings(); }
  });
  async function loadFundamentals() {
    const items = [["DX-Y.NYB", "مؤشر الدولار DXY"], ["^TNX", "عائد السندات الأمريكية 10 سنوات %"], ["^VIX", "مؤشر الخوف VIX"]];
    const vals = await Promise.all(items.map(async ([sym, name]) => {
      try { const d = await chart(sym, "5d", "1d"); const mm = d?.meta || {};
        return `<p><b>${name}</b> <span class="num">${mm.regularMarketPrice != null ? formatPrice(mm.regularMarketPrice) : "—"}</span> ${chg(mm.regularMarketChangePercent)}<br><span class="muted small">${esc(d?.source || "")} · ${ageAr(d?.asOf)}</span></p>`;
      } catch { return `<p><b>${name}</b> — تعذّر الجلب من المصدر والاحتياطي</p>`; }
    }));
    const html = vals.join("") + `<p class="muted small">حدّثنا ${clock(Date.now())} مسقط · المصدر والقدم تحت كل مؤشر</p>`;
    for (const id of ["#goldFund", "#fxFund", "#stocksFund"]) { const el = $(id); if (el) el.innerHTML = html; }
  }
  const refresh = () => { if (!document.hidden) { loadFx(); loadStocks(); loadFundamentals(); } };
  refresh();
  setInterval(refresh, 60e3);
  document.addEventListener("visibilitychange", refresh);
}
