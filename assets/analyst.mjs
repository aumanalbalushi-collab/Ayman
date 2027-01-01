// المحلل الذكي — منهجية تحليل احترافية متعددة الاستراتيجيات.
// Multi-strategy confluence engine: trend following, momentum, mean reversion,
// breakout/retest, support/resistance structure, volume confirmation,
// volatility regime (ATR + Bollinger width), multi-timeframe alignment, and
// risk-first trade construction. Pure functions, no DOM, no network:
// unit-testable in Node and the browser.
// Honest scope: deterministic expert-methodology engine computing from live
// candles — not a person, not a language model, never a guarantee, and no
// profit/accuracy claims. Scores are -100 (bearish) .. +100 (bullish).
//
// Optional future AI-explain hook: single source in integrations.mjs
// (AI_EXPLAIN, re-exported below as LLM_HOOK for compatibility). Ships
// DISABLED with no endpoint; the engine is fully functional without it.
// No key is ever hardcoded — server-side env vars only, never this bundle.
import { AI_EXPLAIN } from "./integrations.mjs?v=gt-v33";

export const TIMEFRAMES = [
  { id: "1m", label: "1د", name: "دقيقة", group: "scalp" },
  { id: "5m", label: "5د", name: "5 دقائق", group: "scalp" },
  { id: "15m", label: "15د", name: "15 دقيقة", group: "intraday" },
  { id: "30m", label: "30د", name: "30 دقيقة", group: "intraday" },
  { id: "1h", label: "1س", name: "ساعة", group: "intraday" },
  { id: "4h", label: "4س", name: "4 ساعات", group: "swing" },
  { id: "1d", label: "يومي", name: "يومي", group: "swing" },
  { id: "1w", label: "أسبوعي", name: "أسبوعي", group: "swing" },
];
export const TF_GROUPS = [
  { id: "scalp", label: "سكالبينج" },
  { id: "intraday", label: "تداول يومي" },
  { id: "swing", label: "سوينج" },
];
// Experimental-monitoring trades are evidence-gated. 15m/30m expectancy
// stayed negative even under the strictest gates tested (costs eat the
// tight stops). Audit 2026-12-31 (tools/audit-btc-eth-ready.mjs) then
// suspended the 1h label permanently in display: on BTC/ETH only the 1h
// validation was -0.177R (last 90d -0.228R) and the pooled validation
// margin (+0.050R, PF 1.12, +0.004R at 2x costs, last 180d -0.034R) does
// not clear the strict «جاهزة» bar. These analyst gates therefore carry
// NO ready/experimental trade label in the UI anymore (analysis only).
// The sole BTC/ETH «جاهزة تجريبية مراقبة» label belongs to the literal
// structureBOS long-only 4h+1d rule in assets/crypto-bos.mjs, which
// passed pooled validation in backtest v2 with stated fragility.
// The analyst selector keeps every timeframe for analysis.
export const TRADE_TIMEFRAMES = TIMEFRAMES.filter((t) =>
  ["4h", "1d", "1w"].includes(t.id));
export const TRADE_TF_GROUPS = TF_GROUPS.filter((g) =>
  TRADE_TIMEFRAMES.some((t) => t.group === g.id));
// Higher-timeframe context that must agree with a ready trade's direction.
export const TRADE_CONTEXT = {
  "1h": ["4h", "1d"], "4h": ["1d", "1w"], "1d": ["1w"], "1w": ["1d"],
};
export const TRADE_GATES = Object.freeze({
  minAbsScore: 45,        // was 28 — weak scores were noise after costs
  minAlignedStrategies: 5, // of 6 independent strategies
  minContextSigned: 18,   // every higher timeframe at least weakly aligned
  minStopPct: 3,          // stop >=3% away so fees/slippage don't dominate R
  minAtrRank: 0.5,        // volatility expanding vs its recent history
  minVolumeRatio: 0.8,    // volume not dead vs its 20-candle average
  minRiskReward2: 2,      // methodology RR>=2 must exist at target 2
});
// Audit 2026-12-31 (tools/audit-btc-eth-ready.mjs): the gates above were
// chosen pooled over 8 coins, but the app scans BTC/ETH only. On BTC/ETH
// only (same windows, ending 2026-12-31): n=121, avg +0.090R, PF 1.23,
// validation +0.050R (PF 1.12, +0.004R at 2x costs), last 90 days
// -0.017R — the 1h timeframe deteriorated (validation -0.177R, 90d
// -0.228R) while 4h/1d stayed positive. That is NOT a clear margin above
// breakeven after costs in validation; the summary below says so plainly
// instead of quoting the old 8-coin numbers for a BTC/ETH app.
export const BACKTEST_SUMMARY = Object.freeze({
  asOf: "2026-12-31", symbols: "BTC/ETH فقط",
  periods: "1h سنة · 4h سنتان · يومي 3 سنوات · أسبوعي 5 سنوات",
  trades: 121, winRate: 60.3, avgR: 0.09, profitFactor: 1.23,
  validationAvgR: 0.05, validationCost2xAvgR: 0.004, recent90AvgR: -0.017,
  recent180AvgR: -0.034, recent180Trades: 40,
  hourValidationAvgR: -0.177, // 1h suspended: validation -0.177R (n=23)
  costPct: 0.24,
  baselineTrades: 32086, baselineWinRate: 55.1, baselineAvgR: -0.246,
});

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const last = (a) => a[a.length - 1];

export function sma(values, period) {
  if (values.length < period) return null;
  let s = 0;
  for (let i = values.length - period; i < values.length; i++) s += values[i];
  return s / period;
}

export function emaSeries(values, period) {
  if (!values.length) return [];
  const k = 2 / (period + 1);
  const out = [values[0]];
  for (let i = 1; i < values.length; i++) out.push(values[i] * k + out[i - 1] * (1 - k));
  return out;
}
export const ema = (values, period) =>
  values.length >= period ? last(emaSeries(values, period)) : null;

// Wilder's RSI
export function rsi(closes, period = 14) {
  if (closes.length <= period) return null;
  let gain = 0, loss = 0;
  for (let i = 1; i <= period; i++) {
    const d = closes[i] - closes[i - 1];
    if (d > 0) gain += d; else loss -= d;
  }
  gain /= period; loss /= period;
  for (let i = period + 1; i < closes.length; i++) {
    const d = closes[i] - closes[i - 1];
    gain = (gain * (period - 1) + Math.max(d, 0)) / period;
    loss = (loss * (period - 1) + Math.max(-d, 0)) / period;
  }
  // سوق مسطح تمامًا (لا مكسب ولا خسارة) RSI محايد 50 لا تشبّع 100؛
  // صعود بلا أي هبوط وحده 100.
  if (gain === 0 && loss === 0) return 50;
  if (loss === 0) return 100;
  return 100 - 100 / (1 + gain / loss);
}

export function macd(closes, fast = 12, slow = 26, signal = 9) {
  if (closes.length < slow + signal) return null;
  const ef = emaSeries(closes, fast), es = emaSeries(closes, slow);
  const line = closes.map((_, i) => ef[i] - es[i]);
  const sig = emaSeries(line.slice(slow - 1), signal);
  const macdLine = last(line), signalLine = last(sig);
  const prevHist = line[line.length - 2] - sig[sig.length - 2];
  return { macd: macdLine, signal: signalLine, hist: macdLine - signalLine, prevHist };
}

export function bollinger(closes, period = 20, mult = 2) {
  if (closes.length < period) return null;
  const slice = closes.slice(-period);
  const mid = slice.reduce((a, b) => a + b, 0) / period;
  const sd = Math.sqrt(slice.reduce((a, b) => a + (b - mid) ** 2, 0) / period);
  const upper = mid + mult * sd, lower = mid - mult * sd;
  const price = last(closes);
  return { mid, upper, lower, pctB: upper === lower ? 0.5 : (price - lower) / (upper - lower),
           widthPct: mid ? ((upper - lower) / mid) * 100 : 0 };
}

export function atr(candles, period = 14) {
  if (candles.length <= period) return null;
  const trs = [];
  for (let i = 1; i < candles.length; i++) {
    const c = candles[i], p = candles[i - 1];
    trs.push(Math.max(c.h - c.l, Math.abs(c.h - p.c), Math.abs(c.l - p.c)));
  }
  let a = trs.slice(0, period).reduce((x, y) => x + y, 0) / period;
  for (let i = period; i < trs.length; i++) a = (a * (period - 1) + trs[i]) / period;
  return a;
}

// Swing-point support/resistance: fractal pivots clustered by proximity.
export function supportResistance(candles, lookback = 120, wing = 3) {
  const cs = candles.slice(-lookback);
  const price = last(cs).c;
  const highs = [], lows = [];
  for (let i = wing; i < cs.length - wing; i++) {
    let isHigh = true, isLow = true;
    for (let j = 1; j <= wing; j++) {
      if (cs[i].h <= cs[i - j].h || cs[i].h <= cs[i + j].h) isHigh = false;
      if (cs[i].l >= cs[i - j].l || cs[i].l >= cs[i + j].l) isLow = false;
    }
    if (isHigh) highs.push(cs[i].h);
    if (isLow) lows.push(cs[i].l);
  }
  const cluster = (levels) => {
    const sorted = [...levels].sort((a, b) => a - b);
    const out = [];
    for (const lv of sorted) {
      const hit = out.find((o) => Math.abs(o.level - lv) / lv < 0.004);
      if (hit) { hit.level = (hit.level * hit.touches + lv) / (hit.touches + 1); hit.touches++; }
      else out.push({ level: lv, touches: 1 });
    }
    return out;
  };
  const resistances = cluster(highs).filter((r) => r.level > price * 1.0005)
    .sort((a, b) => a.level - b.level).slice(0, 3);
  const supports = cluster(lows).filter((s) => s.level < price * 0.9995)
    .sort((a, b) => b.level - a.level).slice(0, 3);
  return { supports, resistances };
}

export function volumeTrend(candles, period = 20) {
  if (candles.length < period + 5) return null;
  const vols = candles.map((c) => c.v);
  const avg = sma(vols.slice(0, -1), period);
  const recent = sma(vols.slice(-5), 5);
  if (!avg) return null;
  const ratio = recent / avg;
  // Direction of recent candles weighted by volume
  let signed = 0;
  for (const c of candles.slice(-10)) signed += Math.sign(c.c - c.o) * c.v;
  return { ratio, pressure: signed > 0 ? 1 : signed < 0 ? -1 : 0 };
}

// Analyze one timeframe. candles: [{t,o,h,l,c,v}] oldest→newest.

// أنماط الشموع اليابانية على آخر شموع مغلقة، في سياقها فقط: تُعرض كتأكيد إضافي
// مع الاتجاه والمستوى، ولا تغيّر نتيجة المحلل ولا تصنع إشارة وحدها.
export function candlePatterns(candles) {
  if (!candles || candles.length < 3) return [];
  const [a, b, c] = candles.slice(-3);
  const body = (x) => Math.abs(x.c - x.o), range = (x) => Math.max(x.h - x.l, 1e-12);
  const upWick = (x) => x.h - Math.max(x.o, x.c), dnWick = (x) => Math.min(x.o, x.c) - x.l;
  const out = [];
  if (b.c < b.o && c.c > c.o && c.c >= b.o && c.o <= b.c && body(c) > body(b))
    out.push({ name: "ابتلاع صاعد", bias: "long" });
  if (b.c > b.o && c.c < c.o && c.c <= b.o && c.o >= b.c && body(c) > body(b))
    out.push({ name: "ابتلاع هابط", bias: "short" });
  if (dnWick(c) >= 2 * body(c) && upWick(c) <= body(c) && body(c) > 0)
    out.push({ name: "رفض سعري سفلي (ذيل طويل)", bias: "long" });
  if (upWick(c) >= 2 * body(c) && dnWick(c) <= body(c) && body(c) > 0)
    out.push({ name: "رفض سعري علوي (ذيل طويل)", bias: "short" });
  if (body(c) <= 0.1 * range(c))
    out.push({ name: "دوجي (تردد، يحتاج تأكيد الشمعة التالية)", bias: "neutral" });
  if (a.c < a.o && body(b) <= 0.3 * body(a) && c.c > c.o && c.c > (a.o + a.c) / 2)
    out.push({ name: "نجمة صباح", bias: "long" });
  if (a.c > a.o && body(b) <= 0.3 * body(a) && c.c < c.o && c.c < (a.o + a.c) / 2)
    out.push({ name: "نجمة مساء", bias: "short" });
  return out;
}


// هيكين آشي: شموع معدّلة تنعّم الضجيج وتوضح استمرار الاتجاه. قراءة تأكيدية فقط؛
// أسعارها معدّلة فلا تُستخدم للدخول أو الوقف، بل لقراءة زخم الاتجاه واستمراره.
export function heikinAshi(candles) {
  if (!candles?.length) return [];
  const out = [];
  for (let i = 0; i < candles.length; i++) {
    const c = candles[i];
    const close = (c.o + c.h + c.l + c.c) / 4;
    const open = i === 0 ? (c.o + c.c) / 2 : (out[i - 1].o + out[i - 1].c) / 2;
    out.push({ t: c.t, o: open, c: close, h: Math.max(c.h, open, close), l: Math.min(c.l, open, close), v: c.v });
  }
  return out;
}
export function heikinRead(candles) {
  const ha = heikinAshi(candles);
  if (ha.length < 3) return null;
  const last3 = ha.slice(-3);
  const bull = last3.filter((c) => c.c > c.o).length, bear = last3.filter((c) => c.c < c.o).length;
  const noLower = last3.every((c) => Math.min(c.o, c.c) - c.l <= 0.05 * Math.max(c.h - c.l, 1e-12));
  const noUpper = last3.every((c) => c.h - Math.max(c.o, c.c) <= 0.05 * Math.max(c.h - c.l, 1e-12));
  if (bull === 3) return { bias: "long", note: noLower ? "هيكين آشي صاعد قوي بلا ذيول سفلية — استمرار اتجاه" : "هيكين آشي صاعد — زخم شرائي مستمر" };
  if (bear === 3) return { bias: "short", note: noUpper ? "هيكين آشي هابط قوي بلا ذيول علوية — استمرار اتجاه" : "هيكين آشي هابط — زخم بيعي مستمر" };
  return { bias: "neutral", note: "هيكين آشي متردد — لا استمرار واضح" };
}

export function analyzeTimeframe(candles) {
  if (!candles || candles.length < 60) return null;
  const closes = candles.map((c) => c.c);
  const price = last(closes);
  const e9 = ema(closes, 9), e21 = ema(closes, 21), e50 = ema(closes, 50);
  const e200 = closes.length >= 200 ? ema(closes, 200) : null;
  const r = rsi(closes), m = macd(closes), bb = bollinger(closes);
  const a = atr(candles), vol = volumeTrend(candles);
  const sr = supportResistance(candles);

  const parts = []; // {key, score(-1..1), weight, reason}
  const add = (key, score, weight, reason) =>
    parts.push({ key, score: clamp(score, -1, 1), weight, reason });

  // Trend structure
  let trend = 0; const trendNotes = [];
  // التساوي محايد لا هابط: سوق مسطح تتساوى فيه المتوسطات والسعر
  // فلا تصويت اتجاه أصلًا. سماحية نسبية ضئيلة لانحراف الفاصلة
  // العائمة في EMA200 المسطح (100.0000000000001 ليست «فوق السعر»).
  const sgn = (a, b) =>
    Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(a), Math.abs(b)) ? 0
    : a > b ? 1 : -1;
  if (sgn(e9, e21) > 0) { trend += 0.4; trendNotes.push("EMA9 فوق EMA21"); }
  else if (sgn(e9, e21) < 0) { trend -= 0.4; trendNotes.push("EMA9 تحت EMA21"); }
  else trendNotes.push("EMA9 يساوي EMA21 (محايد)");
  if (sgn(price, e50) > 0) { trend += 0.3; trendNotes.push("السعر فوق EMA50"); }
  else if (sgn(price, e50) < 0) { trend -= 0.3; trendNotes.push("السعر تحت EMA50"); }
  else trendNotes.push("السعر يساوي EMA50 (محايد)");
  if (e200 != null) {
    if (sgn(price, e200) > 0) { trend += 0.3; trendNotes.push("السعر فوق EMA200 (اتجاه رئيسي صاعد)"); }
    else if (sgn(price, e200) < 0) { trend -= 0.3; trendNotes.push("السعر تحت EMA200 (اتجاه رئيسي هابط)"); }
    else trendNotes.push("السعر يساوي EMA200 (محايد)");
  } else {
    // EMA200 غائب (شموع <200): يُستبعد من تصويت الاتجاه ويُذكر غير
    // متاح، وتُطبَّع الدرجة على المكوّنات الحاضرة فقط (gt-v23).
    trendNotes.push("EMA200 غير متاح (شموع أقل من 200) — مستبعد من تصويت الاتجاه");
  }
  add("trend", trend / (e200 != null ? 1 : 0.7), 30, `هيكل الاتجاه: ${trendNotes.join("، ")}`);

  // Momentum RSI (trend-following read with exhaustion guard)
  if (r != null) {
    let s = (r - 50) / 35;
    let note = `RSI عند ${r.toFixed(0)}`;
    if (r >= 75) { s = 0.25; note += " — تشبّع شرائي، الحذر من مطاردة السعر"; }
    else if (r <= 25) { s = -0.25; note += " — تشبّع بيعي، احتمال ارتداد قائم"; }
    else if (r > 55) note += " — زخم صاعد";
    else if (r < 45) note += " — زخم هابط";
    else note += " — منطقة محايدة";
    add("rsi", s, 18, note);
  }

  // MACD
  if (m) {
    const scale = price * 0.002 || 1;
    let s = clamp(m.hist / scale, -1, 1) * 0.7 +
      (m.macd > 0 ? 0.3 : m.macd < 0 ? -0.3 : 0);
    let note = m.hist > 0 ? "MACD فوق خط الإشارة"
      : m.hist < 0 ? "MACD تحت خط الإشارة" : "MACD يساوي خط الإشارة (محايد)";
    if (m.prevHist <= 0 && m.hist > 0) { s = Math.max(s, 0.8); note += " — تقاطع صاعد حديث"; }
    if (m.prevHist >= 0 && m.hist < 0) { s = Math.min(s, -0.8); note += " — تقاطع هابط حديث"; }
    add("macd", s, 20, note);
  }

  // Bollinger position
  if (bb) {
    let s = (bb.pctB - 0.5) * 1.2;
    let note = `السعر عند ${(bb.pctB * 100).toFixed(0)}% من نطاق بولينجر`;
    if (bb.pctB > 1) { s = 0.3; note += " — اختراق الحد العلوي (قوة مع خطر إجهاد)"; }
    if (bb.pctB < 0) { s = -0.3; note += " — كسر الحد السفلي (ضعف مع خطر ارتداد)"; }
    add("bollinger", s, 10, note);
  }

  // Volume confirmation
  if (vol) {
    const strength = clamp((vol.ratio - 0.8) / 1.2, 0, 1);
    const s = vol.pressure * (0.25 + 0.75 * strength);
    add("volume", s, 12,
      `حجم التداول ${vol.ratio.toFixed(2)}× المتوسط وضغط ${vol.pressure > 0 ? "شرائي" : vol.pressure < 0 ? "بيعي" : "متوازن"}`);
  }

  // Location vs support/resistance (room to move)
  const nearSup = sr.supports[0], nearRes = sr.resistances[0];
  if (nearSup && nearRes) {
    const roomUp = (nearRes.level - price) / price;
    const roomDown = (price - nearSup.level) / price;
    const s = clamp((roomUp - roomDown) / Math.max(roomUp + roomDown, 1e-9), -1, 1) * 0.8;
    add("location", s, 10,
      `أقرب دعم ${fmtLevel(nearSup.level)} وأقرب مقاومة ${fmtLevel(nearRes.level)}`);
  }

  const totalW = parts.reduce((x, p) => x + p.weight, 0);
  const score = Math.round(parts.reduce((x, p) => x + p.score * p.weight, 0) / totalW * 100);
  const agree = parts.filter((p) => Math.sign(p.score) === Math.sign(score) && Math.abs(p.score) > 0.15).length;

  const strategies = strategyConfluence(candles, {
    price, e9, e21, e50, e200, r, m, bb, a, vol, sr, score,
  });
  const regime = volatilityRegime(candles, bb, a, price);

  return {
    price, candleTime: candles[candles.length - 1]?.t ?? null,
    score, parts, agree, patterns: candlePatterns(candles), heikin: heikinRead(candles), totalParts: parts.length, strategies, regime,
    indicators: { ema9: e9, ema21: e21, ema50: e50, ema200: e200, rsi: r,
      macd: m, bollinger: bb, atr: a, atrPct: a ? (a / price) * 100 : null, volume: vol },
    supports: sr.supports, resistances: sr.resistances,
    direction: score >= 18 ? "long" : score <= -18 ? "short" : "neutral",
    strength: Math.abs(score) >= 55 ? "قوية" : Math.abs(score) >= 35 ? "متوسطة"
      : Math.abs(score) >= 18 ? "ضعيفة" : "محايدة",
  };
}

function fmtLevel(v) {
  return formatPrice(v);
}

// Consistent price formatting everywhere: Western numerals, decimals scaled
// to magnitude, sign preserved, never raw long decimals (a negative target
// once rendered as $-2,620.53 with 8 decimals because the magnitude check
// ignored the sign).
export function formatPrice(v) {
  if (v == null || !isFinite(v)) return "—";
  const abs = Math.abs(v);
  // Fixed decimals per magnitude band (min = max) so prices in the same
  // band always render alike: 65.79, 0.8435, 0.01780 — never a mix of
  // 2/4/5 decimals for neighbouring magnitudes.
  const d = abs >= 10 ? 2 : abs >= 1 ? 3 : abs >= 0.1 ? 4
    : abs >= 0.01 ? 5 : abs >= 0.001 ? 6 : 8;
  return v.toLocaleString("en-US", {
    minimumFractionDigits: d, maximumFractionDigits: d,
  });
}

// Multi-timeframe analysis. input: {tfId: candles}, selectedTf = the
// timeframe the user picked. The HEADLINE score/direction/scenario always
// belong to the SELECTED timeframe (switching 15m/1h/4h/1d must change
// them when per-TF results differ — previously the headline was a blend
// and the scenario always came from 4h, so picking «4 ساعات» showed the
// same +15 neutral headline as «ساعة» while the MTF table said 4h +39).
// The weighted blend is kept separately as blendedScore for context.
export function analyzeMulti(candlesByTf, selectedTf = "4h") {
  const weights = { "15m": 1, "30m": 1.2, "1h": 1.6, "4h": 2.2, "1d": 2.6, "1w": 2 };
  const perTf = {};
  let wSum = 0, sSum = 0;
  for (const [tf, candles] of Object.entries(candlesByTf)) {
    const res = analyzeTimeframe(candles);
    if (!res) continue;
    perTf[tf] = res;
    const w = weights[tf] ?? 1;
    wSum += w; sSum += res.score * w;
  }
  if (!wSum) return null;
  const blendedScore = Math.round(sSum / wSum);
  const blendedDirection = blendedScore >= 18 ? "long"
    : blendedScore <= -18 ? "short" : "neutral";
  const strengthOf = (s) => Math.abs(s) >= 55 ? "قوية" : Math.abs(s) >= 35 ? "متوسطة"
    : Math.abs(s) >= 18 ? "ضعيفة" : "محايدة";
  const selTf = perTf[selectedTf] ? selectedTf
    : perTf["4h"] ? "4h" : perTf["1h"] ? "1h" : Object.keys(perTf)[0];
  const main = perTf[selTf];
  // Alignment counts timeframes agreeing with the BLENDED direction. When
  // the blend is neutral, count the neutral timeframes instead of showing
  // a contradictory "0/4" next to directional per-timeframe scores.
  const alignedTfs = Object.entries(perTf)
    .filter(([, v]) => blendedDirection === "neutral"
      ? Math.abs(v.score) < 18
      : Math.sign(v.score) === Math.sign(blendedScore) && Math.abs(v.score) >= 18)
    .map(([tf]) => tf);
  const result = {
    // headline = selected timeframe
    score: main.score, direction: main.direction, strength: main.strength,
    selectedTf: selTf, selected: main,
    // context = weighted blend across timeframes
    blendedScore, blendedDirection, blendedStrength: strengthOf(blendedScore),
    perTf, alignedTfs,
    alignment: alignedTfs.length, totalTfs: Object.keys(perTf).length,
    price: main.price,
    scenario: buildScenario(main, main.score),
  };
  result.expertNote = expertReasoning(result);
  return result;
}

// Suggested scenario from ATR + nearest levels. Analysis, not a promise.
export function buildScenario(analysis, blendedScore = analysis.score) {
  if (!analysis || analysis.direction === "neutral") return null;
  const { price } = analysis;
  if (!isFinite(price) || price <= 0) return null;
  // Sanity caps relative to price: on the weekly timeframe ATR can exceed
  // the whole price, which once produced impossible negative short targets
  // (LINK $-7.62, BTC $-2,620). ATR is capped, the stop distance is capped,
  // and every target is floored well above zero with honest R multiples.
  const atrV = Math.min(analysis.indicators.atr || price * 0.01, price * 0.18);
  const long = analysis.direction === "long";
  const dir = long ? 1 : -1;
  const entryLow = Math.max(long ? price - atrV * 0.35 : price, price * 0.5);
  const entryHigh = long ? price : price + atrV * 0.35;
  const entryMid = (entryLow + entryHigh) / 2;

  // Stop: beyond nearest structure level, at least 1×ATR away, at most
  // 2.2×ATR — and never more than 22% of price, never closer than 0.15%.
  const structStop = long ? analysis.supports[0]?.level : analysis.resistances[0]?.level;
  let stopDist = atrV * 1.4;
  if (structStop) {
    const d = Math.abs(entryMid - structStop) + atrV * 0.25;
    stopDist = clamp(d, atrV * 0.9, atrV * 2.2);
  }
  stopDist = clamp(stopDist, entryMid * 0.0015, entryMid * 0.22);
  const stop = Math.max(entryMid - dir * stopDist, entryMid * 0.05);
  const floor = entryMid * 0.05;
  const targets = [2, 3].map((r) => Math.max(entryMid + dir * stopDist * r, floor)); // [2R,3R] لا 1R (gt-v23)
  // Honest R multiples from the actual (possibly floored) targets
  const riskReward = targets.map((t) =>
    Math.round((Math.abs(t - entryMid) / stopDist) * 100) / 100);
  const opposing = long ? analysis.resistances[0]?.level : analysis.supports[0]?.level;
  return {
    direction: analysis.direction,
    entryZone: [Math.min(entryLow, entryHigh), Math.max(entryLow, entryHigh)],
    entryMid, stop, targets,
    riskReward,
    invalidation: stop,
    opposingLevel: opposing ?? null,
    confidence: clamp(Math.round(Math.abs(blendedScore) * 0.9 + analysis.agree * 3), 5, 95),
    atrPct: analysis.indicators.atrPct,
  };
}

const TF_MS = { "1m": 60e3, "5m": 300e3, "15m": 900e3, "30m": 1800e3,
  "1h": 3600e3, "4h": 14400e3, "1d": 86400e3, "1w": 604800e3 };
// Only CLOSED candles may generate a ready trade — the backtest signals at
// candle close, so a still-forming candle must not trigger one live either.
export function closedCandles(candles, tfId, now = Date.now()) {
  const ms = TF_MS[tfId];
  if (!candles?.length || !ms) return candles || [];
  return candles.filter((c) => c.t + ms <= now);
}

// Evaluate every quality gate for one symbol/timeframe. Returns the trade
// (or null) plus per-gate Arabic checks so the UI can honestly say why
// there is «لا صفقة عالية الجودة الحين» instead of forcing weak trades.
export function evaluateReadyTrade(symbol, tfId, candles, contextCandles = {}, now = Date.now()) {
  const checks = [];
  const check = (key, ok, label) => { checks.push({ key, ok: !!ok, label }); return !!ok; };
  if (!check("timeframe", TRADE_TIMEFRAMES.some((t) => t.id === tfId),
    "الفريم 4 ساعات فأعلى (الساعة وما دونها معلّقة: تدقيق 2026-12-31 أظهر تدهورها)"))
    return { trade: null, checks, analysis: null };
  const a = analyzeTimeframe(closedCandles(candles, tfId, now).slice(-260));
  if (!a) {
    check("data", false, "بيانات شموع كافية");
    return { trade: null, checks, analysis: null };
  }
  const dir = a.direction === "long" ? 1 : a.direction === "short" ? -1 : 0;
  const g = TRADE_GATES;
  check("score", dir !== 0 && Math.abs(a.score) >= g.minAbsScore,
    `نتيجة المحلل ${a.score} (الحد ${g.minAbsScore}±)`);
  const aligned = dir === 1 ? a.strategies.bulls : dir === -1 ? a.strategies.bears : 0;
  check("strategies", aligned >= g.minAlignedStrategies,
    `توافق الاستراتيجيات ${aligned}/${a.strategies.total} (الحد ${g.minAlignedStrategies})`);
  const ctxTfs = TRADE_CONTEXT[tfId] || [];
  const ctxScores = ctxTfs.map((ctf) => {
    const ca = analyzeTimeframe(closedCandles(contextCandles[ctf], ctf, now).slice(-260));
    return ca ? { tf: ctf, signed: dir * ca.score } : null;
  });
  check("context",
    dir !== 0 && ctxScores.every((c) => c && c.signed >= g.minContextSigned),
    `الفريمات الأعلى متفقة (${ctxScores.map((c, i) =>
      `${ctxTfs[i]} ${c ? (dir * c.signed > 0 ? "+" : "") + dir * c.signed : "—"}`).join("، ")})`);
  const sc = dir !== 0 ? buildScenario(a) : null;
  const stopPct = sc ? Math.abs(sc.entryMid - sc.stop) / sc.entryMid * 100 : 0;
  check("stopDistance", !!sc && stopPct >= g.minStopPct,
    `بُعد الوقف ${stopPct.toFixed(2)}% (الحد ${g.minStopPct}% حتى لا تأكل الرسوم العائد)`);
  check("volatility", a.regime.atrRank != null && a.regime.atrRank >= g.minAtrRank,
    `التذبذب ممتد (${a.regime.label})`);
  const volRatio = a.indicators.volume?.ratio ?? null;
  check("volume", volRatio != null && volRatio >= g.minVolumeRatio,
    `الحجم ${volRatio == null ? "—" : volRatio.toFixed(2) + "×"} المتوسط (الحد ${g.minVolumeRatio}×)`);
  // Methodology gate (RR>=2) on the FIRST target (gt-v23): scenario
  // targets are [2R,3R], so riskReward[0] must be a real 2R, not
  // floored away on violent weekly shorts.
  check("riskReward", !!sc && sc.riskReward[0] >= g.minRiskReward2,
    `أول هدف ضعف المخاطرة على الأقل (RR أول هدف ${sc ? sc.riskReward[0] : "—"}، الحد ${g.minRiskReward2})`);
  if (!sc || checks.some((c) => !c.ok)) return { trade: null, checks, analysis: a };
  return {
    trade: {
      symbol, timeframe: tfId, direction: a.direction, score: a.score,
      strength: a.strength, price: a.price, entryZone: sc.entryZone,
      stop: sc.stop, targets: sc.targets, riskReward: sc.riskReward,
      invalidation: sc.invalidation, confidence: sc.confidence,
      reasons: [
        `اجتازت كل بوابات الجودة: نتيجة ${a.score}، استراتيجيات ${aligned}/${a.strategies.total}، فريمات أعلى متفقة، وقف ${stopPct.toFixed(1)}%`,
        ...a.parts.filter((p) => Math.abs(p.score) > 0.2).map((p) => p.reason),
      ],
      gates: checks, createdAt: now,
      signalCloseAt: a.candleTime != null ? a.candleTime + TF_MS[tfId] : null,
    },
    checks, analysis: a,
  };
}

// Ready-trade card data for one symbol on one timeframe (gated; see above).
export function readyTrade(symbol, tfId, candles, now = Date.now(), contextCandles = {}) {
  return evaluateReadyTrade(symbol, tfId, candles, contextCandles, now).trade;
}

// ── Verifiable signal log records ───────────────────────────────────────────
// Audit 2026-12-31 (tools/audit-btc-eth-ready.mjs) measured the old log
// logic on the same gated BTC/ETH trades: assuming entry at entryMid the
// moment a signal displayed, never expiring, and checking targets before
// stop on a polled price inflated avgR from +0.090R (backtest-style) to
// +0.174R, including 9 wins where price never touched the entry price.
// Records below are the LEGACY analyst-gate log (no longer displayed as
// a trade signal; kept for old records/tests). They do NOT fully mirror
// the backtest: entry = signal-candle close price (backtest: next open)
// and outcomes were polled-price based. The verifiable live log is
// assets/signal-log.mjs (next-open entry, closed-candle evaluation).
// Legacy records were only logged if discovered within one candle
// and the live price has not chased >0.5R or crossed stop/target1, stop
// checked before target, hard expiry after the backtest maxHold, outcome
// in R net of the same 0.24% round-trip costs. A record whose expiry
// passed while the app was closed is "expired" (unverified, excluded
// from stats) rather than credited with a later target touch.
export const SIGNAL_MAX_HOLD = Object.freeze({ "1h": 72, "4h": 42, "1d": 30, "1w": 12 });
export const SIGNAL_COST_PCT = 0.0024;
export function makeSignalRecord(trade, livePrice, now = Date.now()) {
  if (!trade || !SIGNAL_MAX_HOLD[trade.timeframe]) return null;
  const tfMs = TF_MS[trade.timeframe];
  const entry = trade.price;
  const dir = trade.direction === "long" ? 1 : -1;
  const risk = Math.abs(entry - trade.stop);
  if (!isFinite(entry) || !risk) return null;
  if (trade.signalCloseAt != null && now - trade.signalCloseAt > tfMs) return null; // stale
  if (isFinite(livePrice)) {
    if (dir === 1 ? livePrice <= trade.stop || livePrice >= trade.targets[0]
                  : livePrice >= trade.stop || livePrice <= trade.targets[0]) return null;
    if (dir * (livePrice - entry) > 0.5 * risk) return null; // chased
  }
  return {
    symbol: trade.symbol, timeframe: trade.timeframe, direction: trade.direction,
    entry, stop: trade.stop, targets: trade.targets,
    createdAt: now, signalCloseAt: trade.signalCloseAt ?? now,
    expiresAt: (trade.signalCloseAt ?? now) + SIGNAL_MAX_HOLD[trade.timeframe] * tfMs,
    outcome: "open", closedAt: null, r: null,
  };
}
export function updateSignalRecord(record, price, now = Date.now()) {
  if (!record || record.outcome !== "open") return record;
  // Legacy records (entryMid assumed filled, no expiry/R) are unverifiable.
  if (!isFinite(record.entry) || !record.expiresAt) {
    return { ...record, outcome: "expired", closedAt: now, r: null };
  }
  if (!isFinite(price)) return record;
  const dir = record.direction === "long" ? 1 : -1;
  const risk = Math.abs(record.entry - record.stop);
  if (!risk) return { ...record, outcome: "expired", closedAt: now, r: null };
  const costR = SIGNAL_COST_PCT * record.entry / risk;
  const tfMs = TF_MS[record.timeframe] || 3600e3;
  if (now > record.expiresAt + tfMs) // expiry passed unobserved: no credit
    return { ...record, outcome: "expired", closedAt: now, r: null };
  const stopped = dir === 1 ? price <= record.stop : price >= record.stop;
  if (stopped) // stop BEFORE target, gap-through-stop charged at price
    return { ...record, outcome: "stop", closedAt: now,
      r: +(dir * (price - record.entry) / risk - costR).toFixed(4) };
  const hitT1 = dir === 1 ? price >= record.targets[0] : price <= record.targets[0];
  if (hitT1)
    return { ...record, outcome: "t1", closedAt: now,
      r: +(Math.abs(record.targets[0] - record.entry) / risk - costR).toFixed(4) };
  if (now >= record.expiresAt)
    return { ...record, outcome: "timeout", closedAt: now,
      r: +(dir * (price - record.entry) / risk - costR).toFixed(4) };
  return record;
}

export const DIRECTION_AR = { long: "شراء", short: "بيع", neutral: "انتظار" };

// ── Expert-methodology layer ────────────────────────────────────────────────
// Each strategy votes independently; the analyst reports confluence (how many
// independent methods agree) the way a seasoned trader reads a chart, instead
// of leaning on a single indicator.

export function volatilityRegime(candles, bb, atrValue, price) {
  const atrPct = atrValue && price ? (atrValue / price) * 100 : null;
  const width = bb?.widthPct ?? null;
  // Compare current ATR% with its own recent history
  let atrRank = null;
  if (candles.length > 80 && atrPct != null) {
    const samples = [];
    for (let end = candles.length - 60; end <= candles.length; end += 10) {
      const a = atr(candles.slice(0, end));
      if (a) samples.push((a / candles[end - 1].c) * 100);
    }
    if (samples.length > 2)
      atrRank = samples.filter((s) => s <= atrPct).length / samples.length;
  }
  let label = "تذبذب طبيعي", advice = "بيئة مناسبة للصفقات المعتادة مع وقف مبني على ATR.";
  if (atrRank != null && atrRank >= 0.85) {
    label = "تذبذب مرتفع جداً";
    advice = "السوق عنيف حالياً: صغّر حجم الصفقة ووسّع الوقف، أو انتظر هدوء الحركة.";
  } else if (atrRank != null && atrRank <= 0.2) {
    label = "تذبذب منخفض (انضغاط)";
    advice = "انضغاط سعري غالباً يسبق حركة قوية: راقب كسر النطاق مع حجم، ولا تدخل قبل التأكيد.";
  } else if (width != null && width < 2) {
    label = "نطاق ضيق";
    advice = "بولينجر منضغط: حركة قادمة محتملة، الأفضلية لانتظار الاختراق المؤكد بالحجم.";
  }
  return { atrPct, bollingerWidthPct: width, atrRank, label, advice };
}

export function strategyConfluence(candles, ctx) {
  const { price, e9, e21, e50, e200, r, m, bb, vol, sr } = ctx;
  const closes = candles.map((c) => c.c);
  const out = [];
  const vote = (id, name, score, note) =>
    out.push({ id, name, score: clamp(score, -1, 1),
      verdict: score > 0.25 ? "صاعد" : score < -0.25 ? "هابط" : "محايد", note });

  // 1) Trend following — EMA stack alignment. EMA200 absent is excluded
  // from the vote (not counted bullish) and named unavailable (gt-v23).
  // تصويت موقّع لكل مقارنة: التساوي صفر محايد لا هابط، فالسوق
  // المسطح (سعر = كل المتوسطات) درجته صفر لا تراصف هابط كامل.
  const cmp = (a, b) =>
    Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(a), Math.abs(b)) ? 0
    : a > b ? 1 : -1;
  const stackParts = [cmp(price, e9), cmp(e9, e21), cmp(e21, e50),
    ...(e200 == null ? [] : [cmp(e50, e200)])];
  const stackScore = stackParts.reduce((x, v) => x + v, 0) / stackParts.length;
  vote("trend", "اتباع الاتجاه", stackScore,
    (stackParts.every((v) => v === 1) ? "تراصف صاعد كامل للمتوسطات الحاضرة — الاتجاه صديقك هنا"
    : stackParts.every((v) => v === -1) ? "تراصف هابط كامل للمتوسطات الحاضرة — لا تعاند الاتجاه"
    : stackParts.every((v) => v === 0) ? "السعر والمتوسطات متساوية — سوق مسطح محايد"
    : "المتوسطات متشابكة — اتجاه غير ناضج، خفف الثقة")
    + (e200 == null ? "؛ EMA200 غير متاح ومستبعد من التصويت" : ""));

  // 2) Momentum — RSI + MACD agreement
  let mom = 0;
  if (r != null) mom += clamp((r - 50) / 30, -1, 1) * 0.5;
  if (m && m.hist !== 0) mom += (m.hist > 0 ? 0.5 : -0.5) * clamp(Math.abs(m.hist) / (price * 0.002 || 1), 0.3, 1);
  vote("momentum", "الزخم", mom,
    mom > 0.25 ? "الزخم يدفع مع الاتجاه الصاعد" : mom < -0.25
      ? "الزخم يدفع مع الاتجاه الهابط" : "زخم فاتر — الحركة بلا وقود واضح");

  // 3) Mean reversion — extremes only, contrarian by design
  let mr = 0, mrNote = "السعر قرب متوسطاته — لا إشارة ارتداد";
  if (bb && r != null) {
    if (bb.pctB > 1 && r > 72) { mr = -0.7; mrNote = "امتداد مفرط فوق النطاق مع تشبع شرائي — خطر جني أرباح/ارتداد"; }
    else if (bb.pctB < 0 && r < 28) { mr = 0.7; mrNote = "امتداد مفرط تحت النطاق مع تشبع بيعي — ارتداد فني محتمل"; }
    else if (bb.pctB > 0.9) { mr = -0.3; mrNote = "قرب الحد العلوي — مطاردة السعر هنا مكلفة"; }
    else if (bb.pctB < 0.1) { mr = 0.3; mrNote = "قرب الحد السفلي — البيع هنا متأخر عادة"; }
  }
  vote("meanReversion", "الارتداد للمتوسط", mr, mrNote);

  // 4) Breakout / retest — close beyond recent range with volume.
  // ضغط السقف/القاع صارم (price<rangeHigh / price>rangeLow): إغلاق
  // عند السقف نفسه — ومنه السوق المسطح حيث السقف=القاع=السعر —
  // ليس ضغطًا ولا اختراقًا.
  const look = candles.slice(-31, -1);
  const rangeHigh = Math.max(...look.map((c) => c.h));
  const rangeLow = Math.min(...look.map((c) => c.l));
  const volBoost = vol && vol.ratio > 1.3;
  let bo = 0, boNote = "داخل نطاق آخر 30 شمعة — لا اختراق بعد";
  if (price > rangeHigh) {
    bo = volBoost ? 1 : 0.6;
    boNote = volBoost ? "اختراق صاعد مؤكد بحجم فوق المتوسط" : "اختراق صاعد لكن الحجم لم يؤكد بعد — احذر الكسر الكاذب";
  } else if (price < rangeLow) {
    bo = volBoost ? -1 : -0.6;
    boNote = volBoost ? "كسر هابط مؤكد بحجم فوق المتوسط" : "كسر هابط بلا تأكيد حجم — احتمال مصيدة بيعية";
  } else if (price < rangeHigh && price > rangeHigh * 0.995) { bo = 0.35; boNote = "يضغط على سقف النطاق — اختراق وشيك إن جاء الحجم"; }
  else if (price > rangeLow && price < rangeLow * 1.005) { bo = -0.35; boNote = "يضغط على قاع النطاق — كسر وشيك إن جاء الحجم"; }
  vote("breakout", "الاختراق وإعادة الاختبار", bo, boNote);

  // 5) Structure — higher highs/lows vs lower highs/lows (swing sequence)
  const swings = [];
  for (let i = 3; i < candles.length - 3; i++) {
    const c = candles[i];
    if ([1, 2, 3].every((j) => c.h > candles[i - j].h && c.h > candles[i + j].h)) swings.push({ t: "H", v: c.h });
    if ([1, 2, 3].every((j) => c.l < candles[i - j].l && c.l < candles[i + j].l)) swings.push({ t: "L", v: c.l });
  }
  const highs = swings.filter((s) => s.t === "H").slice(-2);
  const lows = swings.filter((s) => s.t === "L").slice(-2);
  let st = 0, stNote = "بنية سعرية غير مكتملة على هذا الفريم";
  if (highs.length === 2 && lows.length === 2) {
    const hh = highs[1].v > highs[0].v, hl = lows[1].v > lows[0].v;
    if (hh && hl) { st = 0.9; stNote = "قمم وقيعان صاعدة (HH/HL) — بنية صاعدة سليمة"; }
    else if (!hh && !hl) { st = -0.9; stNote = "قمم وقيعان هابطة (LH/LL) — بنية هابطة سليمة"; }
    else { st = hh ? 0.3 : -0.3; stNote = "بنية مختلطة — السوق في مرحلة انتقال/تذبذب"; }
  }
  vote("structure", "بنية السوق والدعم/المقاومة", st, stNote);

  // 6) Volume confirmation
  if (vol) {
    vote("volume", "تأكيد الحجم", vol.pressure * clamp(vol.ratio / 1.6, 0.2, 1),
      vol.ratio > 1.3 ? `حجم ${vol.ratio.toFixed(2)}× المتوسط — مشاركة مؤسسية محتملة`
        : vol.ratio < 0.7 ? "حجم ضعيف — الحركة بلا قناعة، خفف الحجم"
        : "حجم طبيعي يدعم الحركة الحالية دون مبالغة");
  }

  const directional = out.filter((s) => Math.abs(s.score) > 0.25);
  const bulls = directional.filter((s) => s.score > 0).length;
  const bears = directional.filter((s) => s.score < 0).length;
  return {
    strategies: out,
    bulls, bears, total: out.length,
    confluence: Math.max(bulls, bears),
    summary: bulls === bears
      ? `الاستراتيجيات منقسمة (${bulls} صاعدة مقابل ${bears} هابطة) — لا إجماع، الانتظار أفضل من الفرض`
      : `${Math.max(bulls, bears)} من ${out.length} استراتيجيات متفقة على الاتجاه ${bulls > bears ? "الصاعد" : "الهابط"} — ${Math.max(bulls, bears) >= 5 ? "إجماع قوي نادر" : Math.max(bulls, bears) >= 4 ? "توافق جيد" : "توافق جزئي يحتاج تأكيداً"}`,
  };
}

// Seasoned-trader style Arabic reasoning: confluence, conflict, invalidation.
export function expertReasoning(multi, symbolLabel = "") {
  if (!multi) return "";
  const lines = [];
  const main = multi.selected || multi.perTf[multi.selectedTf]
    || multi.perTf["4h"] || multi.perTf["1h"] || Object.values(multi.perTf)[0];
  const tfName = TIMEFRAMES.find((t) => t.id === multi.selectedTf)?.name
    || multi.selectedTf || "";
  const dirAr = DIRECTION_AR[multi.direction];
  const blended = multi.blendedScore != null
    ? ` النتيجة المجمعة لكل الفريمات ${multi.blendedScore > 0 ? "+" : ""}${multi.blendedScore} (${DIRECTION_AR[multi.blendedDirection]} ${multi.blendedStrength}).`
    : "";
  lines.push(multi.direction === "neutral"
    ? `قراءة المحلل ${symbolLabel} على فريم ${tfName}: لا اتجاه يستحق المخاطرة على هذا الفريم الآن (نتيجته ${multi.score}).${blended} المتداول المحترف ينتظر ولا يفرض صفقة.`
    : `قراءة المحلل ${symbolLabel} على فريم ${tfName}: الميل ${dirAr} بقوة ${multi.strength} (نتيجة الفريم ${multi.score} من 100).${blended}`);
  if (main?.strategies) lines.push(main.strategies.summary + ".");
  if (multi.blendedDirection === "neutral" || multi.direction === "neutral") {
    const leaning = Object.entries(multi.perTf)
      .filter(([, v]) => Math.abs(v.score) >= 18)
      .map(([tf, v]) => `${tf} ${v.score > 0 ? "يميل للصعود" : "يميل للهبوط"} (${v.score > 0 ? "+" : ""}${v.score})`);
    if (leaning.length)
      lines.push(`بقية الفريمات: ${leaning.join("، ")} — قارنها بنتيجة فريم ${tfName} قبل أي قرار.`);
  } else {
    const aligned = Object.entries(multi.perTf)
      .filter(([, v]) => Math.sign(v.score) === Math.sign(multi.score) && Math.abs(v.score) >= 18)
      .map(([tf]) => tf);
    const against = Object.entries(multi.perTf)
      .filter(([, v]) => Math.sign(v.score) !== Math.sign(multi.score) && Math.abs(v.score) >= 18)
      .map(([tf]) => tf);
    if (aligned.length) lines.push(`الفريمات المتفقة مع الاتجاه: ${aligned.join("، ")}.`);
    if (against.length) lines.push(`انتبه: فريمات ${against.join("، ")} تعاكس الاتجاه — إما تصحيح مؤقت أو بداية انعكاس، فخفف الحجم وراقب الإبطال.`);
  }
  if (main?.patterns?.length) lines.push(`أنماط الشموع على آخر شموع معروضة (قد تكون الأخيرة جارية في المحلل العام فلا تُعد إغلاقًا مؤكدًا): ${main.patterns.map((p) => p.name).join("، ")} — تأكيد إضافي فقط مع الاتجاه والمستوى، لا إشارة وحدها.`);
  if (main?.heikin) lines.push(main.heikin.note + ".");
  if (main?.regime) lines.push(`بيئة التذبذب: ${main.regime.label}. ${main.regime.advice}`);
  if (multi.scenario) {
    const sc = multi.scenario;
    lines.push(`خطة فريم ${tfName}: دخول قرب ${fmtLevel(sc.entryZone[0])}–${fmtLevel(sc.entryZone[1])}، والإبطال الحاسم عند ${fmtLevel(sc.invalidation)} — إغلاق شمعة ${tfName} خلفه يعني أن الفكرة ماتت، اخرج بلا جدال. الأهداف 2R ثم 3R (لا هدف 1R)؛ إدارة الوقف بعد أي هدف قرارك ولم تُختبر في قواعد المراقبة هنا.`);
  }
  lines.push("حماية رأس المال وإدارة المخاطرة أولاً: حدّد الوقف قبل الدخول، لا تخاطر بأكثر من 1–2% من رأس المال في الصفقة الواحدة، واستهدف ضعف المخاطرة على الأقل (RR≥2) مهما بدت الإشارة قوية. لا دخول وقت أخبار الفائدة والتضخم والوظائف الأمريكية عالية الأثر، ولا انتقام بعد خسارة — سجّل الصفقة وراجع أسبوعياً.");
  return lines.join(" ");
}

// Risk-first position sizing guidance.
export function positionSize({ capital, riskPct = 1, entry, stop }) {
  if (![capital, riskPct, entry, stop].every((v) => typeof v === "number" && isFinite(v) && v > 0))
    return null;
  if (riskPct > 2) // سقف المنهج: رفض بنيوي لا حجم فوق 2% (gt-v23)
    return { ok: false, error: "RISK_PCT_ABOVE_CAP", riskPct,
      warnings: [{ code: "RISK_PCT_ABOVE_CAP",
        message: `مخاطرة ${riskPct}% تتجاوز سقف المنهج 2% — قلّلها إلى 1–2% قبل أي دخول.` }],
      guidance: `بوابة المنهج رفضت الحساب: مخاطرة ${riskPct}% فوق سقف حماية رأس المال 2% بالكثير. قلّلها إلى 1–2%.` };
  const riskAmount = capital * (riskPct / 100);
  const perUnit = Math.abs(entry - stop);
  if (!perUnit) return null;
  const qty = riskAmount / perUnit;
  return {
    ok: true, warnings: [],
    riskAmount, qty, notional: qty * entry,
    stopDistancePct: (perUnit / entry) * 100,
    guidance: `بمخاطرة ${riskPct}% من رأس مال ${capital.toLocaleString("en-US")}$ تخاطر بـ${riskAmount.toFixed(2)}$ فقط: حجم الصفقة ${qty.toPrecision(4)} وحدة بقيمة ${Math.round(qty * entry).toLocaleString("en-US")}$. منهج حماية رأس المال: 1–2% بالكثير في الصفقة والوقف محدد قبل الدخول. إن تجاوزت قيمة الصفقة رأس مالك فأنت تستخدم رافعة ضمنية — قلّل الحجم أو ابتعد.`,
  };
}

// شرح AI — مصدر واحد في integrations.mjs (كان ثابتين لمفهوم واحد).
// LLM_HOOK اسم توافق قديم يشير لنفس الثابت تمامًا، لا نسخة ثانية.
export { AI_EXPLAIN };
export const LLM_HOOK = AI_EXPLAIN;
