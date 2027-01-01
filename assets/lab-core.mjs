// حسابات المختبر: دوال نقية بلا شبكة ولا DOM (مختبرة في tests/lab-core.test.mjs).
export function atr(c, period = 14) {
  const s = c.slice(-(period + 1));
  let sum = 0;
  for (let i = 1; i < s.length; i++) sum += Math.max(s[i].h - s[i].l, Math.abs(s[i].h - s[i - 1].c), Math.abs(s[i].l - s[i - 1].c));
  return sum / (s.length - 1);
}

const dir = (side) => (side === "short" ? -1 : 1);

export function suggestPlan(candles, side, stopAtr = 1.5, rr = 2) {
  const entry = candles.at(-1).c, d = dir(side), risk = atr(candles) * stopAtr;
  return { side, entry, stop: entry - d * risk, target: entry + d * risk * rr };
}

export function validatePlan({ side, entry, stop, target }) {
  if (![entry, stop, target].every((v) => Number.isFinite(v) && v > 0)) return "أدخل الدخول والوقف والهدف بأرقام موجبة.";
  const d = dir(side);
  if ((entry - stop) * d <= 0) return "الوقف في الجهة الخطأ من الدخول.";
  if ((target - entry) * d <= 0) return "الهدف في الجهة الخطأ من الدخول.";
  return null;
}

export const rewardRisk = (p) => Math.abs(p.target - p.entry) / Math.abs(p.entry - p.stop);

export function positionSize({ capital, riskPct, entry, stop }) {
  const perUnit = Math.abs(entry - stop);
  if (!(capital > 0 && riskPct > 0 && perUnit > 0 && entry > 0)) return null;
  let units = (capital * riskPct) / 100 / perUnit;
  const capped = units * entry > capital; // بلا رافعة
  if (capped) units = capital / entry;
  return { units, value: units * entry, maxLoss: units * perUnit, capped };
}

export function riskCheck({ plan, riskPct, lossesToday = 0, dailyLimitPct = 3 }) {
  const reasons = [];
  const bad = validatePlan(plan);
  if (bad) reasons.push(bad);
  else if (rewardRisk(plan) < 1.995) reasons.push("العائد أقل من ضعف المخاطرة.");
  if (!(riskPct > 0 && riskPct <= 2)) reasons.push("مخاطرة الصفقة يجب أن تكون بين 0 و2% من رأس المال.");
  if (!(lossesToday >= 0 && lossesToday + riskPct <= dailyLimitPct)) reasons.push("هذه الصفقة قد تتجاوز حد الخسارة اليومي.");
  return { pass: reasons.length === 0, reasons };
}

function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// أول ما يُلمس في الشمعة؛ لمس الاثنين معاً يُحسب وقفاً (تحفظاً).
function hit(plan, high, low) {
  const long = plan.side !== "short";
  if (long ? low <= plan.stop : high >= plan.stop) return "stop";
  if (long ? high >= plan.target : low <= plan.target) return "target";
  return null;
}

// إعادة سحب عشوائية لكتل من حركة الشموع السابقة انطلاقاً من سعر الدخول.
export function simulate(candles, plan, { paths = 10000, horizon = 48, block = 4, seed = 19 } = {}) {
  if (candles.length < 50) throw new Error("بيانات غير كافية للمحاكاة (أقل من 50 شمعة).");
  const moves = [];
  for (let i = 1; i < candles.length; i++) {
    const p = candles[i - 1].c, k = candles[i];
    moves.push([k.h / p, k.l / p, k.c / p]);
  }
  const rand = rng(seed), count = { target: 0, stop: 0, open: 0 };
  for (let n = 0; n < paths; n++) {
    let price = plan.entry, out = "open", j = 0, start = 0;
    for (let step = 0; step < horizon; step++, j++) {
      if (step % block === 0) { start = Math.floor(rand() * (moves.length - block + 1)); j = 0; }
      const [h, l, c] = moves[start + j];
      const r = hit(plan, price * h, price * l);
      if (r) { out = r; break; }
      price *= c;
    }
    count[out]++;
  }
  return { target: count.target / paths, stop: count.stop / paths, open: count.open / paths, paths, horizon };
}

function rsi(c, period = 14) {
  let up = 0, down = 0;
  for (let i = c.length - period; i < c.length; i++) {
    const d = c[i].c - c[i - 1].c;
    if (d > 0) up += d; else down -= d;
  }
  return up + down === 0 ? 50 : (100 * up) / (up + down);
}

export const SETUPS = {
  breakout: { label: "اختراق قمة 20 شمعة", side: "long" },
  breakdown: { label: "كسر قاع 20 شمعة", side: "short" },
  oversold: { label: "ارتداد من تشبع بيعي", side: "long" },
};

function isSetup(c, id) {
  if (c.length < 22) return false;
  const last = c.at(-1), prior = c.slice(-21, -1);
  if (id === "breakout") return last.c > Math.max(...prior.map((k) => k.h));
  if (id === "breakdown") return last.c < Math.min(...prior.map((k) => k.l));
  return rsi(c) < 30 && last.c > last.o;
}

export const scanSetup = (c) => Object.keys(SETUPS).find((id) => isSetup(c, id)) ?? null;

// كل مرة ظهر فيها النمط سابقاً: ماذا حدث بعدها؟ الدخول عند إغلاق شمعة الإشارة.
export function replaySetup(candles, id, { stopAtr = 1.5, rr = 2, horizon = 48 } = {}) {
  const out = { n: 0, target: 0, stop: 0, open: 0 };
  for (let i = 22; i < candles.length - 1; i++) {
    const past = candles.slice(0, i + 1);
    if (!isSetup(past, id)) continue;
    const plan = suggestPlan(past, SETUPS[id].side, stopAtr, rr);
    let res = null, j = i + 1;
    for (; j < candles.length && j <= i + horizon && !res; j++) res = hit(plan, candles[j].h, candles[j].l);
    if (!res && candles.length - 1 - i < horizon) break; // نتيجتها لم تكتمل بعد
    out.n++; out[res ?? "open"]++;
    i = j - 1; // لا صفقات متداخلة
  }
  return out;
}

export const closedOnly = (c, ms, now = Date.now()) => c.filter((k) => k.t + ms <= now);

const num = (v) => (Math.abs(v) >= 100 ? v.toFixed(2) : Number(v.toPrecision(5))).toString().replace(/\.00$/, "");

export function ticketText({ symbol, plan, size }) {
  return [
    `تذكرة مراجعة (ليست أمراً منفذاً) — ${symbol}`,
    `الاتجاه: ${plan.side === "short" ? "بيع" : "شراء"}`,
    `الدخول: ${num(plan.entry)}`,
    `وقف الخسارة: ${num(plan.stop)}`,
    `جني الربح: ${num(plan.target)}`,
    size ? `الكمية: ${num(size.units)} — أقصى خسارة عند الوقف: $${num(size.maxLoss)}` : "",
    "راجع السعر عند وسيطك قبل أي تنفيذ.",
  ].filter(Boolean).join("\n");
}
