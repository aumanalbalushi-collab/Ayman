// «صفقة تجريبية»: بلا مال. تُحفظ على الجهاز، وتُحسب نتيجتها من الشموع عند العودة.
import { goldClosed } from "./gold-verdict.mjs";

const round = (v) => Math.round(v * 1000) / 1000;
const sign = (t) => (t.side === "long" ? 1 : -1);

// النتيجة بوحدة R (المخاطرة = 1) بعد السبريد المفترض
export function closeAt(t, price) {
  const risk = Math.abs(t.entry - t.stop);
  return { r: round((sign(t) * (price - t.entry) - t.cost * t.entry) / risk), exit: price };
}

// أول شمعة تلمس الوقف أو الهدف؛ لمس الاثنين معاً يُحسب وقفاً
export function resolve(t, candles) {
  const d = sign(t);
  for (const k of candles) {
    if (k.t < t.at) continue;
    if (d * (k.o - t.stop) < 0) return closeAt(t, k.o); // فجوة تجاوزت الوقف
    if (d > 0 ? k.l <= t.stop : k.h >= t.stop) return closeAt(t, t.stop);
    if (d > 0 ? k.h >= t.target : k.l <= t.target) return closeAt(t, t.target);
  }
  return null;
}

// مجموع R للصفقات المغلقة اليوم
export const todayR = (trades, now = Date.now()) => trades
  .filter((t) => Number.isFinite(t.r) && new Date(t.closed).toDateString() === new Date(now).toDateString())
  .reduce((s, t) => s + t.r, 0);

// السوق مغلق أو السعر قديم. الذهب يُفحص بالتقويم لأن مصدره رمز يتداول في العطلة أيضاً
export function marketShut(asset, q, now = Date.now()) {
  if (q.stale) return true;
  if (asset.group === "crypto") return false;
  return (asset.group === "gold" && goldClosed(now)) || now - q.at > 20 * 60000;
}

// أسباب «لا تدخل» من قواعد ما قبل الصفقة؛ news=undefined يعني تعذر الفحص، وhour=null يعني لا قراءة
export function blockers({ side, entry, stop, target }, news, hour) {
  const out = [], risk = Math.abs(entry - stop);
  if (news?.near) out.push(`خبر قوي قريب: ${news.title}`);
  if (hour && hour !== "neutral" && hour !== side) out.push("عكس اتجاه فريم الساعة");
  if (risk > 0 && Math.abs(target - entry) / risk < 1.995) out.push("الهدف أقل من ضعف الوقف");
  return out;
}

const PART = (at) => ["بعد منتصف الليل", "الصباح", "الظهر والعصر", "المساء"][Math.floor(new Date(at).getHours() / 6)];
export function summary(trades) {
  const done = trades.filter((t) => Number.isFinite(t.r));
  const total = done.reduce((s, t) => s + t.r, 0);
  const worstBy = (key) => {
    const groups = Object.groupBy(done, key);
    return Object.entries(groups).filter(([, g]) => g.length >= 5)
      .map(([name, g]) => ({ key: name, n: g.length, per100: Math.round((g.reduce((s, t) => s + t.r, 0) / g.length) * 100) }))
      .filter((g) => g.per100 < 0).sort((a, b) => a.per100 - b.per100)[0] ?? null;
  };
  return {
    count: done.length, wins: done.filter((t) => t.r > 0).length, per100: Math.round(total * 100),
    worst: { asset: worstBy((t) => t.id), tf: worstBy((t) => t.tf), time: worstBy((t) => PART(t.at)) },
  };
}

if (typeof document !== "undefined") {
  const { ASSETS, candles, quote } = await import("./data.mjs");
  const { suggestPlan, validatePlan } = await import("./lab-core.mjs");
  const { goldLots, newsWarning } = await import("./watch-core.mjs");
  const { formatPrice, analyzeTimeframe } = await import("./analyst.mjs?v=gt-v33");
  const COST = { crypto: 0.0006, stocks: 0.0004, gold: 0.0002 }; // سبريد مفترض
  const NAME = { "1m": "دقيقة", "5m": "5 دقائق", "15m": "15 دقيقة", "30m": "30 دقيقة", "1h": "ساعة", "4h": "4 ساعات", "1d": "يومي" };
  const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text ?? "", className: cls ?? "" });
  const btn = (text, onclick, cls) => Object.assign(el("button", text, cls), { type: "button", onclick });
  const $ = (id) => document.getElementById(id);
  const load = () => { try { const v = JSON.parse(localStorage.getItem("watch:paper")); return Array.isArray(v) ? v : []; } catch { return []; } };
  const save = (list) => { try { localStorage.setItem("watch:paper", JSON.stringify(list.slice(-300))); } catch { status.textContent = "تعذر الحفظ على هذا الجهاز."; } };
  const money = (v) => `${v > 0 ? "ربح " : v < 0 ? "خسارة " : ""}${Math.abs(v)}$`;
  const current = () => ASSETS.find((a) => a.id === location.hash.slice(1));

  const box = el("div"), actions = el("div", "", "actions links"), form = el("div"), status = el("p", "", "note"), mine = el("div"), report = el("div");
  status.setAttribute("role", "status");
  actions.append(btn("شراء تجريبي", () => open("long")), btn("بيع تجريبي", () => open("short")));
  box.append(el("h3", "صفقة تجريبية (بلا مال)"), actions, form, status, mine);
  $("analysis").after(box);
  $("list").before(report);

  async function open(side) {
    const asset = current(), tf = $("tf").value;
    if (!asset) return;
    status.textContent = "أجلب السعر…";
    form.replaceChildren();
    if (todayR(load()) <= -3) return void (status.textContent = "توقف لليوم: خسرت 3 صفقات بحجم المخاطرة (3% من رصيدك). ارجع غداً.");
    try {
      const [c, q, hourCandles, events] = await Promise.all([
        candles(asset, tf), quote(asset),
        candles(asset, "1h").catch(() => null),
        fetch("/api/market?kind=calendar").then((r) => r.json()).then((j) => j.events).catch(() => undefined),
      ]);
      if (current() !== asset) return;
      if (c.stale || marketShut(asset, q)) {
        status.textContent = "السعر غير حي الآن (السوق مغلق أو المصدر متعذر)، فلا تُفتح صفقة.";
        return;
      }
      const plan = suggestPlan([...c.slice(0, -1), { ...c.at(-1), c: q.price }], side);
      const field = (label, value) => {
        const input = Object.assign(el("input"), { type: "number", step: "any", inputMode: "decimal", value: +value.toPrecision(6) });
        const wrap = el("label", label);
        wrap.append(input);
        return [wrap, input];
      };
      const [stopBox, stop] = field("وقف الخسارة", plan.stop), [targetBox, target] = field("الهدف", plan.target);
      const grid = el("div", "", "grid");
      grid.append(stopBox, targetBox);
      // حجم الصفقة على مخاطرة 1% من الرصيد
      const [capitalBox, capital] = field("رصيدك ($)", Number(localStorage.getItem("watch:capital")) || 1000);
      const size = el("p", "", "note");
      const resize = () => {
        const dist = Math.abs(q.price - +stop.value), units = (+capital.value * 0.01) / dist;
        if (!(units > 0 && Number.isFinite(units))) return void (size.textContent = "");
        try { localStorage.setItem("watch:capital", capital.value); } catch { /* الحفظ محجوب */ }
        if (asset.group !== "gold") {
          size.textContent = `لمخاطرة 1%: حوالي ${+units.toPrecision(3)} وحدة من ${asset.name}. هذا عدد الوحدات وليس اللوت؛ حجم العقد يختلف عند وسيطك.`;
          return;
        }
        const g = goldLots(units, dist);
        size.textContent = g.tooBig
          ? `أصغر لوت (0.01) يخسرك ${g.loss}$ عند الوقف، وهو أكثر من 1% من رصيدك.`
          : `لمخاطرة 1%: ${g.lots} لوت ذهب، والخسارة عند الوقف ${g.loss}$.`;
      };
      const hour = hourCandles && !hourCandles.stale ? analyzeTimeframe(hourCandles)?.direction : null;
      const news = Array.isArray(events) ? newsWarning(events) : undefined;
      const gate = el("p");
      const judge = () => {
        const why = blockers({ side, entry: q.price, stop: +stop.value, target: +target.value }, news, hour);
        const bad = validatePlan({ side, entry: q.price, stop: +stop.value, target: +target.value });
        const unchecked = [events === undefined && "الأخبار", !hour && "فريم الساعة"].filter(Boolean);
        gate.className = bad || why.length ? "block" : unchecked.length ? "note" : "pass";
        gate.textContent = bad ?? (why.length ? `لا تدخل: ${why.join("، ")}.`
          : unchecked.length ? `تعذر فحص ${unchecked.join(" و")}، فتأكد بنفسك قبل الدخول.`
            : "لا مانع من القواعد: لا خبر قريب، ومع اتجاه الساعة، والهدف ضعف الوقف على الأقل. هذا لا يعني أن الصفقة ستربح.");
      };
      stop.oninput = capital.oninput = () => { resize(); judge(); };
      target.oninput = judge;
      judge();
      grid.append(capitalBox);
      resize();
      status.textContent = "";
      form.replaceChildren(
        el("p", `${side === "long" ? "شراء" : "بيع"} ${asset.name} على ${formatPrice(q.price)}`),
        grid,
        size,
        gate,
        btn("احفظ الصفقة", () => {
          const t = { id: asset.id, tf, side, entry: q.price, stop: +stop.value, target: +target.value, at: Date.now(), cost: COST[asset.group] };
          const bad = validatePlan(t);
          if (bad) return void (status.textContent = bad);
          save([...load(), t]);
          form.replaceChildren();
          status.textContent = "حُفظت. تُحسب نتيجتها عندما ترجع.";
          paint();
        }, "primary"),
      );
    } catch (e) {
      status.textContent = e.message;
    }
  }

  function paint() {
    const list = load(), asset = current();
    mine.replaceChildren(...list.filter((t) => t.id === asset?.id).reverse().slice(0, 5).map((t) => {
      const done = Number.isFinite(t.r);
      const row = el("p", `${t.side === "long" ? "شراء" : "بيع"} ${formatPrice(t.entry)} · ${NAME[t.tf]} · ${done ? `${money(Math.round(t.r * 100))} لكل 100$ مخاطرة` : `مفتوحة · وقف ${formatPrice(t.stop)} · هدف ${formatPrice(t.target)}`}`, done ? (t.r > 0 ? "pass" : "block") : "");
      if (!done) row.append(" ", btn("أغلق الآن", () => closeNow(t.at)));
      return row;
    }));
    const s = summary(list), running = list.filter((t) => !Number.isFinite(t.r)).length;
    if (!list.length) return void report.replaceChildren();
    const locked = todayR(list) <= -3 ? [el("p", "توقف لليوم: خسرت 3% (3 صفقات بحجم المخاطرة). لا تدخل صفقة حقيقية أيضاً.", "block")] : [];
    const worst = [["أصل", s.worst.asset, (k) => k], ["فريم", s.worst.tf, (k) => NAME[k]], ["وقت", s.worst.time, (k) => k]]
      .filter(([, w]) => w).map(([label, w, name]) => el("p", `أسوأ ${label}: ${name(w.key)} (${money(w.per100)} في المتوسط، ${w.n} صفقات)`, "block"));
    report.replaceChildren(
      el("h3", "صفقاتك التجريبية"),
      ...locked,
      el("p", `${s.count} مغلقة، ربحت منها ${s.wins} · المجموع ${money(s.per100)} إذا خاطرت بـ 100$ في كل صفقة · ${running} مفتوحة`),
      ...worst,
      ...(s.count < 30 ? [el("p", "أقل من 30 صفقة لا تكفي للحكم.", "note")] : []),
    );
  }

  const update = (at, patch) => { save(load().map((t) => (t.at === at ? { ...t, ...patch, closed: Date.now() } : t))); paint(); };

  async function closeNow(at) {
    const t = load().find((x) => x.at === at), asset = ASSETS.find((a) => a.id === t?.id);
    if (!asset) return;
    try {
      await check(); // ربما ضربت الوقف أو الهدف قبل الآن
      if (Number.isFinite(load().find((x) => x.at === at).r)) return;
      const q = await quote(asset);
      if (marketShut(asset, q)) return void (status.textContent = "السوق مغلق أو السعر غير حي، حاول لاحقاً.");
      update(at, closeAt(t, q.price));
    } catch (e) {
      status.textContent = e.message;
    }
  }

  // أدق شموع ما زالت تصل إلى وقت الدخول
  async function check() {
    for (const t of load().filter((x) => !Number.isFinite(x.r))) {
      const asset = ASSETS.find((a) => a.id === t.id);
      for (const tf of asset ? ["1m", "5m", "15m", "1h", "1d"] : []) {
        const c = await candles(asset, tf).catch(() => null);
        if (!c || c[0].t > t.at) continue;
        const result = resolve(t, c);
        if (result) update(t.at, result);
        break;
      }
    }
  }

  addEventListener("hashchange", () => { form.replaceChildren(); status.textContent = ""; paint(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
  setInterval(() => { if (!document.hidden) check(); }, 60000);
  paint();
  check();
}
