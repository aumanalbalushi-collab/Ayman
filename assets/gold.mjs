// الذهب: سعر فوري حي، قراءة المحلل، وقاعدة BOS ساعة «جاهزة تجريبية
// مراقبة» كما اختُبرت على GC=F (assets/gold-bos.mjs) مع سجل مراقبة.
// منهج أيمن التعليمي للذهب: برايس أكشن مع دعم ومقاومة ومتابعة أخبار،
// اتجاه من اليومي/4 ساعات — لكن قاعدة BOS المختبرة دخولها ساعة، فلا
// تُغيَّر صامتًا لتوافق دخول 15 دقيقة؛ تُوسم كما هي بحدودها.
// لا أوامر ولا ربط بوسيط ولا وعد ربح.
import { sma, analyzeMulti, formatPrice, DIRECTION_AR } from "./analyst.mjs?v=gt-v33";
import { makeGoldRecord, updateGoldRecord, GOLD_BOS_STATS } from "./gold-bos.mjs?v=gt-v33";
import { evaluateNewsFilter, evaluateDiscipline, evaluateWeeklyReviewGate, evaluateLivePriceGate } from "./methodology.mjs?v=gt-v33";
import { analystChartHTML } from "./analyst-chart.mjs?v=gt-v33";
let econCal=null; const goldNewsGate=()=>evaluateNewsFilter({now:Date.now(),events:econCal?.events,calendarComplete:!!econCal?.complete&&!econCal?.stale,calendarCheckedAt:econCal?.calendarCheckedAt,beforeMinutes:60,afterMinutes:60});
const goldJournal=()=>{try{const raw=localStorage.getItem("gt2:journal");if(raw==null)return[];const v=JSON.parse(raw);return Array.isArray(v)?v:null;}catch{return null;}};
const goldLastReviewedAt=()=>{try{const v=JSON.parse(localStorage.getItem("gt2:lastReviewedAt"));
  return typeof v==="number"&&isFinite(v)&&v>0&&v<=Date.now()?v:null;}catch{return null;}};
// بوابة مشتركة (gt-v23): خبر + انضباط + مراجعة أسبوعية مجهولة/مستحقة.
const goldSystemGate=()=>{const n=goldNewsGate(),d=evaluateDiscipline({now:Date.now(),trades:goldJournal()}),
  w=evaluateWeeklyReviewGate(goldLastReviewedAt(),Date.now());
  return {ok:n.ok&&d.ok&&w.ok,weekly:w,
    reasons:[...n.reasons,...d.reasons,...(w.ok?[]:[{code:"WEEKLY_REVIEW",message:w.reason}])]};};

// الشموع: عقد ذهب OKX ثم PAXG احتياط. السعر الحي: XAU/USD الفوري، والمستويات تنزاح بفرقه عن مصدر الشموع.
// كلها روابط عامة مجانية بدون مفتاح ولا حساب.
const okxRows = async (get, tf, pages) => {
  const bar = { "15m": "15m", "1h": "1H", "4h": "4H", "1d": "1Dutc" }[tf];
  let out = [], after = "";
  for (let i = 0; i < pages; i++) {
    const j = await get(`https://www.okx.com/api/v5/market/candles?instId=XAU-USDT-SWAP&bar=${bar}&limit=300${after}`);
    if (j.code !== "0" || !j.data.length) break;
    out = out.concat(j.data); after = "&after=" + j.data[j.data.length - 1][0];
  }
  if (!out.length) throw new Error("okx");
  return out.reverse();
};
const PAXG = "https://data-api.binance.vision/api/v3";
const SOURCES = [
  { name: "OKX · عقد الذهب", rows: (get, tf) => okxRows(get, tf, tf === "4h" || tf === "1d" ? 2 : 1),
    ticker: async (get) => { const d = (await get("https://www.okx.com/api/v5/market/ticker?instId=XAU-USDT-SWAP")).data[0];
      return { price: +d.last, change: (d.last / d.open24h - 1) * 100, ts: +d.ts || null }; } },
  { name: "Binance · PAXG", rows: (get, tf) => get(`${PAXG}/klines?symbol=PAXGUSDT&interval=${tf}&limit=500`),
    ticker: async (get) => { const t = await get(`${PAXG}/ticker/24hr?symbol=PAXGUSDT`);
      return { price: +t.lastPrice, change: +t.priceChangePercent, ts: +t.closeTime || null }; } },
];
const SPOT = [
  { name: "Swissquote", get: async (get) => {
    const j = (await get("/api/xau"))[0];
    const q = j.spreadProfilePrices[0];
    if (!(q.bid > 0) || !(q.ask >= q.bid)) throw new Error("bad xau quote");
    return { v: (q.bid + q.ask) / 2, ts: +j.ts || null }; } },
  { name: "gold-api.com", get: async (get) => {
    const j = await get("https://api.gold-api.com/price/XAU");
    const ts = +j.ts || +j.timestamp || Date.parse(j.updatedAt || "") || null;
    return { v: +j.price, ts: isFinite(ts) && ts > 0 ? (ts < 1e12 ? ts * 1000 : ts) : null }; } },
];
export const shift = (cs, d) => cs.map((c) => ({ ...c, o: c.o + d, h: c.h + d, l: c.l + d, c: c.c + d }));
const TF_MS = { "15m": 9e5, "1h": 36e5, "4h": 144e5, "1d": 864e5 };

// ساعات سوق الذهب الفوري (بتوقيت نيويورك): مسكر السبت، ومن الجمعة 5م إلى الأحد 6م، واستراحة يومية 5–6م.
const nyFmt = new Intl.DateTimeFormat("en-US",
  { timeZone: "America/New_York", weekday: "short", hour: "2-digit", hourCycle: "h23" });
export function goldOpen(t) {
  const p = Object.fromEntries(nyFmt.formatToParts(new Date(t)).map((x) => [x.type, x.value]));
  const h = +p.hour, d = p.weekday;
  if (d === "Sat" || (d === "Fri" && h >= 17) || (d === "Sun" && h < 18)) return false;
  return h !== 17;
}
// المصدر يتداول في العطلة، فنشيل شموعها حتى تطابق المتوسطات سوق الوسيط.
export function tradingCandles(cs, tf) {
  if (tf === "1d") return cs.filter((c) => ![0, 6].includes(new Date(c.t).getUTCDay()));
  return cs.filter((c) => goldOpen(c.t) || goldOpen(c.t + TF_MS[tf] - 1));
}
const closed = (cs, tf, now) => cs.filter((c) => c.t + TF_MS[tf] <= now);
// محلل الذهب على شموع مغلقة فقط (gt-v19): الشمعة الجارية مستبعدة،
// اتساقًا مع قاعدة BOS المنفصلة التي لا تُمسّ بهذا التغيير.
export const goldClosedCandles = closed;

export function trendOf(cs) {
  const cl = cs.map((c) => c.c);
  const price = cl[cl.length - 1], ma50 = sma(cl, 50), ma200 = sma(cl, 200);
  const dir = ma50 == null || ma200 == null ? "none"
    : price > ma200 && ma50 > ma200 ? "long" : price < ma200 && ma50 < ma200 ? "short" : "none";
  return { dir, price, ma50, ma200 };
}

// ── حداثة الفوري وسجل الذهب (إصلاح gt-v33) ──
// سعر فوري قديم/مستقبلي/بلا ts لا يزيح المستويات ولا يُعامل حيًا:
// الإزاحة فقط من ts عمره <=15 دقيقة والسوق مفتوح؛ غير ذلك يبقى آخر
// فرق محفوظ والسعر تقديري موسوم.
export function spotFreshness(ts, now = Date.now(), open = true) {
  if (!isFinite(ts) || ts <= 0) return { fresh: false, stale: true, future: false, ageMs: null };
  const ageMs = now - ts;
  const future = ageMs < -5 * 60e3;
  return { fresh: open && !future && ageMs <= 15 * 60e3,
    stale: ageMs > 15 * 60e3, future, ageMs };
}
// بوابة السعر الحي لBOS تعتمد آخر شمعة GC=F: بداية شمعة أقدم من
// ساعتين (أو مستقبلية/مجهولة) لا تمر البوابة مهما بدا سعرها مناسبًا.
export function bosCandleGuard(bos, now = Date.now()) {
  const last = bos?.candles?.length ? bos.candles[bos.candles.length - 1] : null;
  const asOf = isFinite(bos?.asOf) ? bos.asOf : last?.t;
  if (!last || !isFinite(last.t) || !isFinite(asOf))
    return { ok: false, ageMs: null, reason: "وقت آخر شمعة GC=F غير مؤكد" };
  const ageMs = now - asOf;
  if (ageMs < -5 * 60e3) return { ok: false, ageMs, reason: "آخر شمعة GC=F مستقبلية التوقيت" };
  if (ageMs > 2 * 3600e3) return { ok: false, ageMs, reason: "آخر شمعة GC=F قديمة (بدايتها أقدم من ساعتين)" };
  return { ok: true, ageMs, reason: "" };
}
export const GOLD_LOG_LIMIT = 500;
const GOLD_OUTCOMES = new Set(["open", "target", "stop", "timeout", "expired"]);
export function isValidGoldRecord(r) {
  return !!(r && typeof r === "object" &&
    [r.entry, r.stop, r.target].every((x) => isFinite(x) && x > 0) &&
    isFinite(r.signalCloseAt) && r.signalCloseAt > 0 &&
    isFinite(r.entryCandleAt) && r.entryCandleAt > 0 &&
    ["long", "short"].includes(r.direction) && GOLD_OUTCOMES.has(r.outcome) &&
    (r.r == null || isFinite(r.r)));
}
// عنصر واحد تالف = خطأ حاجب صريح، لا ترشيح صامت يخفي فقدان سجل.
export function parseGoldLogValue(v) {
  if (v == null) return { log: [], error: false, corrupt: 0 };
  if (!Array.isArray(v)) return { log: [], error: true, corrupt: 1 };
  const log = v.filter(isValidGoldRecord);
  const corrupt = v.length - log.length;
  return { log, error: corrupt > 0, corrupt };
}
// دمج تبويبات: الحفظ يدمج مع المخزّن الحالي بمفتاح signalCloseAt
// فلا يمحو تبويبٌ سجلَّ تبويب آخر، مع حد معلن GOLD_LOG_LIMIT.
export function mergeGoldLogs(a, b, limit = GOLD_LOG_LIMIT) {
  const byKey = new Map();
  for (const r of [...(a || []), ...(b || [])])
    if (isValidGoldRecord(r) && !byKey.has(r.signalCloseAt)) byKey.set(r.signalCloseAt, r);
  return [...byKey.values()]
    .sort((x, y) => y.signalCloseAt - x.signalCloseAt).slice(0, limit);
}

// ── الواجهة ──
if (typeof document !== "undefined") {
  const $ = (s) => document.querySelector(s);
  const money = (v) => v == null ? "—" : "$" + formatPrice(v);
  const clock = (t) => new Intl.DateTimeFormat("en-GB",
    { timeZone: "Asia/Muscat", hour: "2-digit", minute: "2-digit" }).format(t);
  let src = null, price = null, change = null, priceTs = null, priceStale = false,
    data = null, bos = null, bosError = false, bosStale = false;
  let raw = null, spotName = null, offset = 0, spotStaleNote = "";
  const load = (k) => { const v = parseFloat(localStorage.getItem(k)); return isFinite(v) ? v : 0; };

  const getJSON = async (url) => {
    const ctl = new AbortController(), id = setTimeout(() => ctl.abort(), 9000);
    try {
      const r = await fetch(url, { signal: ctl.signal });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return await r.json();
    } finally { clearTimeout(id); }
  };
  const klines = async (s, tf) => (await s.rows(getJSON, tf))
    .map((r) => ({ t: +r[0], o: +r[1], h: +r[2], l: +r[3], c: +r[4], v: +r[5] }));

  async function loadData() {
    for (const s of SOURCES) {
      try {
        const tfs = ["15m", "1h", "4h", "1d"], rows = [];
        for (const tf of tfs) rows.push(await klines(s, tf));
        raw = Object.fromEntries(tfs.map((tf, i) => [tf, rows[i]]));
        src = s;
        await loadPrice();
        return;
      } catch {}
    }
  }
  async function loadSpot() {
    spotStaleNote = "";
    for (const s of SPOT) {
      try {
        const r = await s.get(getJSON);
        if (!(r?.v > 0)) continue;
        const f = spotFreshness(r.ts, Date.now(), goldOpen(Date.now()));
        if (f.fresh) return { ...r, name: s.name };
        // قديم/مستقبلي/بلا وقت: لا إزاحة مستويات ولا سعر حي منه
        spotStaleNote = `⚠️ سعر ${s.name} الفوري ${f.future ? "مستقبلي التوقيت" : r.ts ? "قديم" : "بلا وقت مصدر"} فلم يُستخدم لإزاحة المستويات`;
      } catch {}
    }
    return null;
  }
  async function loadPrice() {
    if (!src) return;
    try {
      const [t, spot] = await Promise.all([src.ticker(getJSON), loadSpot()]);
      const ok = !!spot && Math.abs(spot.v / t.price - 1) < 0.03;
      const open = goldOpen(Date.now());
      // والسوق مسكر نثبّت آخر فرق محسوب، لأن مصدر الشموع يتحرك والفوري واقف.
      const key = "goldGap:" + src.name;
      if (ok && open) { try { localStorage.setItem(key, spot.v - t.price); } catch {} }
      const gap = ok && open ? spot.v - t.price : load(key);
      const broker = load("goldBrokerDiff");
      spotName = ok ? spot.name : null;
      offset = gap + broker;
      price = (ok ? spot.v : t.price + gap) + broker; change = t.change;
      // وقت السعر من ts المصدر لا Date.now (gt-v23)؛ غيابه يُذكر غير مؤكد.
      priceTs = (ok ? spot.ts : t.ts) || null;
      priceStale = !ok && !!spotStaleNote
        || (t.ts ? spotFreshness(t.ts).stale || spotFreshness(t.ts).future : false);
      data = Object.fromEntries(Object.entries(raw).map(([tf, cs]) => [tf, shift(cs, offset)]));
    } catch { if (price != null) priceStale = true; }
    paint();
  }

  const badge = (d) => `<span class="badge ${d === "long" ? "up" : d === "short" ? "down" : "flat"}">${d === "long" ? "صاعد" : d === "short" ? "هابط" : "غير واضح"}</span>`;
  const box = (label, value, cls = "", valueCls = "") =>
    `<div class="scen ${cls}"><span class="label">${label}</span><div class="value num ${valueCls}">${value}</div></div>`;

  // سجل مراقبة BOS على جهاز المستخدم، بنفس منطق الاختبار.
  let goldLogError = false, goldLogWriteError = false;
  const goldLog = () => { try {
      const parsed = parseGoldLogValue(JSON.parse(localStorage.getItem("gt2:goldSignalLog")));
      goldLogError = parsed.error;
      return parsed.log;
    } catch { goldLogError = true; return []; } };
  const esc = (x) => String(x ?? "").replace(/[&<>"']/g, (ch) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const saveGoldLog = (log) => {
    // دمج مع مخزّن التبويبات الأخرى قبل الكتابة، وفشل الكتابة ظاهر
    // وحاجب لا صامت. حد الاحتفاظ معلن: آخر GOLD_LOG_LIMIT سجلًا.
    try {
      const stored = parseGoldLogValue(JSON.parse(localStorage.getItem("gt2:goldSignalLog")));
      if (stored.error) { goldLogError = true; return mergeGoldLogs(log, stored.log); }
      const merged = mergeGoldLogs(log, stored.log);
      localStorage.setItem("gt2:goldSignalLog", JSON.stringify(merged));
      goldLogWriteError = false;
      return merged;
    } catch { goldLogWriteError = true; return mergeGoldLogs(log, []); }
  };
  // حالة عرض/تسجيل BOS الذهب (gt-v23): سعر GC=F الحي من آخر شمعة في
  // رد الخادم، تداخل مفتوح، وبوابة مشتركة — أي حجب ينزع الوسم.
  function bosDisplayState(log) {
    const x = bos?.signal || null;
    const lastCandle = bos?.candles?.length ? bos.candles[bos.candles.length - 1] : null;
    const candleGuard = bosCandleGuard(bos);
    const live = !x ? null : !candleGuard.ok
      ? { ok: false, status: "unknown", chaseR: null,
          reason: `${candleGuard.reason} — لا تمر بوابة السعر الحي، مراقبة فقط.` }
      : evaluateLivePriceGate(x, lastCandle?.c);
    const openOther = !!(x && (log || []).some((r) =>
      r.outcome === "open" && r.signalCloseAt !== x.signalCloseAt));
    const gate = goldSystemGate();
    const bosOld = !isFinite(bos?.fetchedAt) || Date.now() - bos.fetchedAt > 15 * 60e3;
    return { live, openOther, gate, bosOld, goldLogError, bosStale, goldLogWriteError,
      bosCandleStale: !candleGuard.ok,
      blocked: !x || !live?.ok || openOther || goldLogError || goldLogWriteError || !gate.ok || bosStale || bosOld };
  }
  function syncGoldLog() {
    if (!bos?.candles) return goldLog();
    let log = goldLog().map((r) => updateGoldRecord(r, bos.candles));
    if (goldLogError) return log; // تالف: لا كتابة فوقه ولا تسجيل جديد
    if (bos.status === "signal" && bos.signal && !bosDisplayState(log).blocked) {
      const dup = log.some((r) => r.signalCloseAt === bos.signal.signalCloseAt);
      if (!dup) {
        const rec = makeGoldRecord(bos.signal);
        if (rec) log = [rec, ...log];
      }
    }
    return saveGoldLog(log);
  }
  const GOLD_OUTCOME = { open: "مفتوحة للمراقبة", target: "هدف 3R ✅", stop: "وقف ❌", timeout: "انتهت مهلة 72 شمعة", expired: "منتهية بلا تحقق" };
  function goldLogHTML(log) {
    const warn = `${goldLogError ? `<p class="muted small">⚠️ سجل الذهب فيه عنصر تالف/غير قابل للتحقق — حاجب للتسجيل والوسم، ولم يُكتب فوقه.</p>` : ""}${goldLogWriteError ? `<p class="muted small">⚠️ فشلت كتابة سجل الذهب على جهازك (مساحة/صلاحية) — التسجيل والوسم محجوبان حتى تنجح الكتابة.</p>` : ""}<p class="muted small">يحتفظ السجل بآخر ${GOLD_LOG_LIMIT} إشارة مراقبة على جهازك؛ الأقدم من ذلك يُحذف عند التجاوز.</p>`;
    if (!log.length) return warn + `<p class="muted small">سجل مراقبة BOS على جهازك فارغ بعد — تُسجل الإشارة فقط إن ظهرت وأنت فاتح التطبيق في نافذة دخولها، وتُقيَّم بشموع GC=F (وقف قبل هدف، مهلة 72 شمعة، بعد تكلفة $0.60/أونصة).</p>`;
    const closed = log.filter((r) => r.outcome !== "open" && r.r != null);
    const wins = closed.filter((r) => r.r > 0).length;
    const avgR = closed.length ? closed.reduce((x, r) => x + r.r, 0) / closed.length : null;
    return warn + `<p class="muted small">🧾 سجل مراقبة BOS (جهازك): مسجلة <b class="num">${log.length}</b> · مفتوحة <b class="num">${log.filter((r) => r.outcome === "open").length}</b>${closed.length ? ` · مغلقة موثقة <b class="num">${closed.length}</b> · رابحة بعد التكاليف <b class="num">${wins}/${closed.length}</b> · متوسط <b class="num">${avgR >= 0 ? "+" : ""}${avgR.toFixed(3)}R</b>` : ""}</p>
    <div class="table-wrap"><table class="mtf-table"><thead><tr><th>إشارة (مسقط)</th><th>الاتجاه</th><th>الدخول GC=F</th><th>الوقف</th><th>الهدف 3R</th><th>النتيجة</th></tr></thead>
    <tbody>${log.slice(0, 10).map((r) => `<tr><td class="num">${new Intl.DateTimeFormat("ar-OM-u-nu-latn", { timeZone: "Asia/Muscat", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: true }).format(r.signalCloseAt)}</td>
      <td>${DIRECTION_AR[r.direction]}</td><td class="num">${money(r.entry)}</td><td class="num">${money(r.stop)}</td><td class="num">${money(r.target)}</td>
      <td>${GOLD_OUTCOME[r.outcome] || r.outcome}${r.r != null ? ` <span class="num">(${r.r >= 0 ? "+" : ""}${r.r.toFixed(2)}R)</span>` : ""}</td></tr>`).join("")}</tbody></table></div>`;
  }
  // كاش الخادم/CDN قد يسلّم تقييمًا من دقائق: إشارة فاتت نافذة دخولها
  // (افتتاح الشمعة التالية) لا تُعرض كدخول جديد أبدًا.
  const bosFresh = () => bos?.status === "signal" && bos.signal &&
    Date.now() < bos.signal.signalCloseAt + 3600e3;
  function setupHTML() {
    const st = GOLD_BOS_STATS;
    const stats = `<p class="muted small">🧪 الاختبار التاريخي وفحص متانته v2 (${st.asOf}) على ${st.instrument}: ${st.rule}. فترة التحقق: <b class="num">${st.validation.n}</b> صفقة، فوز <b class="num">${st.validation.winRate}%</b> فقط، متوسط <b class="num">+${st.validation.avgR}R</b>، عامل ربح <b class="num">${st.validation.profitFactor}</b>، وعند ضعف التكاليف <b class="num">+${st.validation.avgRCost2x}R</b>، وأسوأ تراجع <b class="num">${st.validation.maxDrawdownR}R</b>. الكلي <b class="num">${st.pooled.n}</b> صفقة بمتوسط <b class="num">+${st.pooled.avgR}R</b>. حدود صريحة: بيانات Yahoo للعقد المستمر تُراجَع/تُرحَّل (تغيّر عدد صفقات التحقق تاريخيًا)، ونصف التحقق الثاني هشّ (متوسط <b class="num">+${st.validationSecondHalf.avgR}R</b> على <b class="num">${st.validationSecondHalf.n}</b>، وسالب عند ضعف التكاليف)، وآخر 90 يومًا <b class="num">+${st.recent90.avgR}R</b> فقط. عينة صغيرة على عقود آجلة لا سعر وسيطك الفوري، وفروق الأساس/الترحيل قائمة — لذلك «جاهزة تجريبية مراقبة» فقط حتى يثبت سجل حي، والأداء الماضي لا يضمن المستقبل.</p>`;
    const log = syncGoldLog();
    if (bosError) return `<div class="empty error">⚠️ تعذّر جلب شموع GC=F من Yahoo الحين — لا إشارة بديلة من مصدر آخر، لأن تغيير المصدر يلغي صلة الاختبار. يعاد المحاولة تلقائياً.</div>${stats}${goldLogHTML(log)}`;
    if (!bos) return `<div class="empty">📡 جاري فحص قاعدة BOS على شموع GC=F…</div>${stats}`;
    const stamp = `<p class="muted small">المصدر: ${esc(bos.source)}${bosStale ? " · ⚠️ بيانات محفوظة (تعذّر تحديثها الحين)" : ""} · وقت بداية آخر شمعة ساعة في البيانات <span class="num">${clock(bos.asOf)}</span> مسقط (بداية شمعة، لا قدم سعر) · حُدّث <span class="num">${clock(bos.fetchedAt)}</span> بتوقيت مسقط. مستويات GC=F الآجلة تختلف عن XAU/USD عند وسيطك بفرق الأساس — طبّق المسافات على سعر وسيطك، لا المستويات حرفيًا.</p>`;
    if (bos.status === "signal" && bos.signal && !bosFresh())
      return `<p class="verdict flat">⏸️ فاتت نافذة دخول إشارة BOS الأخيرة — لا ملاحقة</p>
        <p>الإشارة كانت عند إغلاق ساعة ${clock(bos.signal.signalCloseAt)} بتوقيت مسقط ونافذة دخولها (افتتاح الشمعة التالية) انتهت؛ السجل وحده يتابعها إن سُجلت في وقتها.</p>${stamp}${stats}${goldLogHTML(log)}`;
    if (bos.status !== "signal" || !bos.signal)
      return `<p class="verdict flat">⏸️ لا إشارة BOS جاهزة تجريبية مراقبة الحين</p>
        <p>${esc((bos.reasons || []).join(" · ")) || "شروط القاعدة المختبرة غير مكتملة."} الانتظار قرار، ولا تُفرض صفقة.</p>${stamp}${stats}${goldLogHTML(log)}`;
    const x = bos.signal, long = x.direction === "long";
    const ds = bosDisplayState(log);
    if (ds.live && (ds.live.status === "missed" || ds.live.status === "invalidated"))
      return `<p class="verdict flat">⏸️ فاتت/أُبطلت — مراقبة فقط</p><p>${esc(ds.live.reason)} لا تُسجل دخولًا جديدًا؛ سجل سُجل بوقته يبقى كما هو.</p>${stamp}${stats}${goldLogHTML(log)}`;
    if (ds.openOther)
      return `<p class="verdict flat">🛡️ محجوبة — تداخل/مراقبة فقط</p><p>عندك إشارة مراقبة مفتوحة أصلًا — القاعدة المختبرة غير متداخلة، فلا تُسجل هذه ولا تُعامل كدخول جديد حتى تُغلق الأولى.</p>${stamp}${stats}${goldLogHTML(log)}`;
    if (!ds.gate.ok) return `<p class="verdict flat">🛡️ إشارة BOS محجوبة ببوابة المنهج (أخبار/انضباط/مراجعة أسبوعية) — لا دخول</p><p>${esc(ds.gate.reasons.map(r=>r.message).join(" "))} التحليل يبقى مراقبة فقط ولا تُسجل.</p>${stamp}${stats}${goldLogHTML(log)}`;
    if (!ds.live?.ok || bosStale)
      return `<p class="verdict flat">⏸️ مراقبة فقط — ${bosStale ? "بيانات BOS محفوظة تعذّر تحديثها" : "تعذّر التحقق من السعر الحي"}</p><p>${esc(ds.live?.reason || "")} لا وسم ولا تسجيل جديد حتى تحديث موثوق.</p>${stamp}${stats}${goldLogHTML(log)}`;
    // حارس ds.blocked قبل حكم الجاهزية: تعذّر تحقق سجل الذهب أو قدم
    // بيانات BOS ينزعان الوسم بسبب مسمّى، لا «بوابة منهج» لغير المنهجي.
    if (ds.goldLogWriteError)
      return `<p class="verdict flat">⏸️ مراقبة فقط — فشلت كتابة سجل الذهب</p><p>تعذّرت كتابة سجل المراقبة على جهازك، فلا وسم جاهزية ولا تسجيل يُدّعى محفوظًا حتى تنجح الكتابة.</p>${stamp}${stats}${goldLogHTML(log)}`;
    if (ds.bosCandleStale)
      return `<p class="verdict flat">⏸️ مراقبة فقط — آخر شمعة GC=F قديمة/غير مؤكدة</p><p>${esc(ds.live?.reason || "")} لا وسم ولا تسجيل جديد حتى شمعة حديثة.</p>${stamp}${stats}${goldLogHTML(log)}`;
    if (ds.goldLogError)
      return `<p class="verdict flat">⏸️ مراقبة فقط — تعذّر تحقق سجل الذهب</p><p>سجل مراقبة الذهب على جهازك غير قابل للتحقق (بيانات تالفة أو غير مقروءة)، فلا يُحسم التداخل ولا تُسجل إشارة جديدة ولا تحمل وسم جاهزية حتى يُصلح السجل أو يُمسح.</p>${stamp}${stats}${goldLogHTML(log)}`;
    if (ds.bosOld)
      return `<p class="verdict flat">⏸️ مراقبة فقط — بيانات BOS قديمة</p><p>آخر تحديث لبيانات BOS أقدم من 15 دقيقة (أو وقته غير مؤكد)، فلا وسم جاهزية ولا تسجيل جديد حتى تحديث موثوق.</p>${stamp}${stats}${goldLogHTML(log)}`;
    if (ds.blocked)
      return `<p class="verdict flat">⏸️ مراقبة فقط — محجوبة</p><p>حجب غير مصنّف يمنع وسم الجاهزية والتسجيل الجديد حتى يزول.</p>${stamp}${stats}${goldLogHTML(log)}`;
    return `<p class="verdict ${long ? "up" : "down"}">${long ? "🟢 شراء" : "🔴 بيع"} — جاهزة تجريبية مراقبة · إشارة إغلاق ساعة ${clock(x.signalCloseAt)} بتوقيت مسقط</p>
      <div class="scenario">
        ${box("الدخول (افتتاح التالية GC=F)", money(x.entry))}
        ${box("وقف الخسارة (1×ATR)", money(x.stop), "stop", "down")}
        ${box("الهدف (3R)", money(x.target), "target", "up")}
      </div>
      <p>مسافة الوقف <b class="num">${x.risk.toFixed(2)}$</b> ومسافة الهدف <b class="num">${(3 * x.risk).toFixed(2)}$</b> · كسر مستوى بنية <b class="num">${money(x.swingLevel)}</b> مع اتجاه 4 ساعات واليومي. حدّد الوقف قبل أي دخول، وخاطر 1–2% بالكثير، ولا دخول وقت أخبار الفائدة والتضخم والوظائف الأمريكية.</p>
      ${stamp}${stats}${goldLogHTML(log)}`;
  }

  function analystHTML() {
    if (!data) return `<p class="muted">جاري التحليل…</p>`;
    const byTf = Object.fromEntries(Object.entries(data).map(([tf, cs]) =>
      [tf, closed(tradingCandles(cs, tf), tf, Date.now()).slice(-300)]));
    const multi = analyzeMulti(byTf, "4h");
    if (!multi) return `<div class="empty">بيانات غير كافية.</div>`;
    const names = { "15m": "15 دقيقة", "1h": "ساعة", "4h": "4 ساعات", "1d": "يومي" };
    const rows = Object.keys(names).filter((tf) => multi.perTf[tf]).map((tf) => {
      const r = multi.perTf[tf];
      return `<tr><td><b>${names[tf]}</b></td><td><span class="badge ${r.direction === "long" ? "up" : r.direction === "short" ? "down" : "flat"}">${DIRECTION_AR[r.direction]}</span></td>
        <td class="num">${r.score > 0 ? "+" : ""}${r.score}</td><td class="num">${r.indicators.rsi?.toFixed(0) ?? "—"}</td></tr>`;
    }).join("");
    const ma = (label, cs, tf) => { const t = trendOf(closed(tradingCandles(cs, tf), tf, Date.now()));
      return `<p class="muted small">${label}: MA50 <span class="num">${money(t.ma50)}</span> · MA200 <span class="num">${money(t.ma200)}</span> · الاتجاه ${badge(t.dir)}</p>`; };
    const chartHTML = analystChartHTML({ candles: byTf[multi.selectedTf],
      supports: multi.selected.supports, resistances: multi.selected.resistances,
      scenario: multi.scenario, price: multi.price, format: money,
      title: "رسم الذهب والمستويات", tfLabel: names[multi.selectedTf],
      priceLabel: "إغلاق آخر شمعة مغلقة",
      note: multi.scenario
        ? "شموع مغلقة مزاحة لفرق الفوري كما في قراءة المحلل العام، والشريحة الذهبية إغلاق آخر شمعة مغلقة لا السعر الحي. الدخول والوقف والأهداف مثال تحليلي غير مختبر، وليست إشارة BOS الجاهزة تجريبية مراقبة ولا توصية."
        : "شموع مغلقة مزاحة لفرق الفوري كما في قراءة المحلل العام، والشريحة الذهبية إغلاق آخر شمعة مغلقة لا السعر الحي. الدعم والمقاومة تحليل فقط، وليست إشارة BOS الجاهزة تجريبية مراقبة ولا توصية." });
    return chartHTML + `<div class="table-wrap"><table class="mtf-table" style="min-width:0"><thead><tr><th>الفريم</th><th>المحلل</th><th>النتيجة</th><th>RSI</th></tr></thead><tbody>${rows}</tbody></table></div>
      ${ma("اليومي", data["1d"], "1d")}${ma("4 ساعات", data["4h"], "4h")}
      <p class="muted small">الجدول قراءة محلل عامة للاطلاع على شموع مغلقة فقط (الشمعة الجارية مستبعدة؛ برايس أكشن ودعم/مقاومة واتجاه). الإشارة الوحيدة الموسومة «جاهزة تجريبية مراقبة» هي قاعدة BOS ساعة فوق كما اختُبرت؛ بقية القراءات تحليل فقط.</p>`;
  }

  const dateClock = (t) => new Intl.DateTimeFormat("ar-OM-u-nu-latn",
    { timeZone: "Asia/Muscat", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: true }).format(t);
  function priceHTML() {
    const cls = change > 0 ? "up" : change < 0 ? "down" : "flat";
    if (price == null) return `<p class="muted">📡 جاري جلب سعر الذهب…</p>`;
    const open = goldOpen(Date.now());
    return `<div class="hero-btc"><div class="sym">XAU · الذهب</div><div class="price num">${money(price)}</div>
      <div class="chg num ${cls}">${change > 0 ? "+" : ""}${change.toFixed(2)}% (24س)</div>
      <p class="muted small">${spotName ? "XAU/USD فوري · " + spotName : "⚠️ السعر الفوري ما وصل حديثًا، المعروض تقديري"}${spotStaleNote ? " · " + esc(spotStaleNote) : ""}${priceStale ? " · ⚠️ سعر محفوظ (تعذّر التحديث الحين)" : ""} · ${priceTs ? `وقت المصدر ${dateClock(priceTs)} مسقط` : "وقت المصدر غير مؤكد"} · السوق ${open ? "مفتوح 🟢" : "مغلق 🔴"}</p>
      <p class="muted small">الشموع من ${src.name}، مزاحة ${offset >= 0 ? "+" : ""}${offset.toFixed(2)}$${load("goldBrokerDiff") ? " (معدّلة على وسيطك)" : ""}</p></div>`;
  }

  function paint() {
    const set = (id, html) => { const el = $(id); if (el) el.innerHTML = html; };
    set("#goldPrice", priceHTML());
    set("#goldSetup", setupHTML());
    const homeState = bos && bosFresh() ? bosDisplayState(goldLog()) : null;
    set("#goldHome", priceHTML() + (bos
      ? `<p>${homeState && !homeState.blocked ? (bos.signal.direction === "long" ? "🧪 BOS ساعة: جاهزة تجريبية مراقبة — شراء" : "🧪 BOS ساعة: جاهزة تجريبية مراقبة — بيع")
        : homeState && (homeState.live?.status === "missed" || homeState.live?.status === "invalidated") ? "⏸️ BOS ساعة: فاتت/أُبطلت — مراقبة فقط"
        : homeState?.openOther ? "🛡️ BOS ساعة: محجوبة — تداخل/مراقبة فقط"
        : homeState && !homeState.gate.ok ? "🛡️ BOS ساعة محجوبة ببوابة المنهج — لا دخول"
        : homeState?.goldLogWriteError ? "⏸️ BOS ساعة: مراقبة فقط — فشلت كتابة سجل الذهب"
        : homeState?.bosCandleStale ? "⏸️ BOS ساعة: مراقبة فقط — آخر شمعة GC=F قديمة"
        : homeState?.goldLogError ? "⏸️ BOS ساعة: مراقبة فقط — تعذّر تحقق سجل الذهب"
        : homeState?.bosOld ? "⏸️ BOS ساعة: مراقبة فقط — بيانات BOS قديمة"
        : homeState?.bosStale ? "⏸️ BOS ساعة: مراقبة فقط — بيانات BOS محفوظة تعذّر تحديثها"
        : homeState && !homeState.live?.ok ? "⏸️ BOS ساعة: مراقبة فقط — تعذّر التحقق من السعر الحي"
        : homeState ? "⏸️ BOS ساعة: مراقبة فقط — محجوبة"
        : "⏸️ لا إشارة BOS تجريبية الحين — تحليل ومراقبة فقط"}</p>` : ""));
    if (price != null) window.goldTapeItem = `<span class="tape-item"><b>XAU</b><span class="num">${money(price)}</span><span class="${change >= 0 ? "up" : "down"} num">${change.toFixed(2)}%</span></span>`;
  }

  function loadChart() {
    const el = $("#goldChart");
    if (!el || el.dataset.loaded) return;
    el.dataset.loaded = "1"; el.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "tradingview-widget-container"; wrap.style.height = "100%";
    const inner = document.createElement("div");
    inner.className = "tradingview-widget-container__widget"; inner.style.height = "100%";
    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.async = true;
    script.textContent = JSON.stringify({ autosize: true, symbol: "OANDA:XAUUSD", interval: "15",
      timezone: "Asia/Muscat", theme: "light", style: "1", locale: "ar", allow_symbol_change: false, support_host: "https://www.tradingview.com" });
    wrap.append(inner, script); el.append(wrap);
  }

  async function loadBos() {
    try { [bos,econCal] = await Promise.all([getJSON("/api/market?kind=goldbos"),getJSON("/api/market?kind=calendar").catch(()=>({events:[],complete:false}))]); bosError = false; bosStale = false; }
    catch { if (bos) bosStale = true; else bosError = true; }
    paint();
  }
  const refreshAll = async () => {
    await Promise.all([loadData(), loadBos()]);
    const el = $("#goldAnalyst"); if (el) el.innerHTML = analystHTML();
  };
  // بحث سريع (gt-v27): الذهب من الرئيسية يحدّث ويمرّر لمحلله.
  window.addEventListener("gt:quick-analyze", (e) => {
    if (e.detail?.market !== "gold") return;
    setTimeout(loadChart, 50);
    $("#goldAnalyst")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    refreshAll(); // تحديث بالخلفية بلا خطف تمرير ثانٍ بعد ثوانٍ
  });
  document.addEventListener("click", (e) => {
    if (e.target.closest('[data-view="gold"],[data-goto="gold"]')) {
      // تبويب الذهب مضاف في الصفحة، وعرضه يتولاه التطبيق؛ هنا نحمّل الرسم فقط.
      setTimeout(loadChart, 50);
    }
    if (e.target.closest("#goldRefresh")) refreshAll();
  });
  // خانة سعر الوسيط: تنضاف مرة وحدة تحت السعر وما تتأثر بالتحديث.
  const note = $("#goldPrice")?.nextElementSibling;
  if (note) {
    note.textContent = "السعر فوري من مزود أسعار، ووسيطك ممكن يفرق شوي. اكتب سعر وسيطك الحين ونعدّل كل المستويات عليه.";
    note.insertAdjacentHTML("afterend", `<form id="goldBrokerForm" style="display:flex;gap:8px;flex-wrap:wrap">
      <input id="goldBroker" type="number" step="0.01" inputmode="decimal" placeholder="سعر وسيطك (اختياري)" aria-label="سعر وسيطك" style="flex:1 1 160px;width:auto">
      <button class="btn btn-small btn-gold" type="submit">عدّل</button>
      <button class="btn btn-small btn-ghost" type="button" id="goldBrokerReset">إلغاء التعديل</button></form>`);
    $("#goldBrokerForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const v = parseFloat($("#goldBroker").value);
      if (price == null || !(Math.abs(v / price - 1) < 0.03)) return;
      localStorage.setItem("goldBrokerDiff", v - (price - load("goldBrokerDiff")));
      $("#goldBroker").value = ""; refreshAll();
    });
    $("#goldBrokerReset").addEventListener("click", () => { localStorage.removeItem("goldBrokerDiff"); refreshAll(); });
  }
  window.addEventListener("storage", (e) => {
    if (e.key === "gt2:goldSignalLog") paint(); // تبويب آخر حدّث السجل
  });
  refreshAll();
  setInterval(() => { if (!document.hidden) loadPrice(); }, 15e3);
  setInterval(() => { if (!document.hidden) refreshAll(); }, 60e3);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshAll(); });
}
