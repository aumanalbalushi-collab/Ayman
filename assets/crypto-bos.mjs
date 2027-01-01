// قاعدة BTC/ETH الوحيدة الموسومة «جاهزة تجريبية مراقبة» — تنفيذ حرفي
// للقاعدة المختارة على التدريب في tools/backtest-crypto-gold-v2.mjs:
// structureBOS · فريم 4h+1d · شراء فقط · وقف 2.2×ATR14 · هدف 3R ·
// بوابة أساسية (رتبة ATR% على 200 شمعة ضمن [0.25, 0.98] ومخاطرة
// ≥8× تكلفة 0.24% ذهابًا وإيابًا) · اتجاه فريمات أعلى EMA20/50
// (4h←يومي+أسبوعي، يومي←أسبوعي) · قمم/قيعان مؤكدة wing-3 وكسر
// HH/HL بقمة خلال 60 شمعة وشمعة إشارة خضراء · إشارة عند إغلاق شمعة
// مغلقة ودخول افتتاح التالية · تخطّي ملاحقة >0.5R · مهلة 4h:60 /
// يومي:30 شمعة · عدم تداخل لكل رمز+فريم · وقف قبل هدف عند التقييم.
// أي انحراف (بيع، فريم ساعة/أسبوعي، هدف/وقف آخر، مصدر غير Binance
// سبوت BTCUSDT/ETHUSDT) يلغي صلة أرقام الاختبار فلا يحمل اللقب.
//
// الأدلة بصدق (تحقق مجمّع اجتاز الحكم الصارم): +0.218R/57، PF 1.36،
// عند ضعف التكاليف +0.154R — لكن ETH وحده سالب في التحقق
// (−0.336R/21) وBTC وحده موجب (+0.541R/36)، وآخر صفقة مكتملة
// 2025-10-05 ولا صفقات في آخر 180 يومًا، ونافذة التحقق سبق فحصها
// في تدقيقات سابقة فليست خارج عينة نقية. لذلك أقصى لقب «جاهزة
// تجريبية مراقبة» لهذه القاعدة وحدها حتى سجل حي، بلا وعد ربح، ولا
// يُقصّ على BTC وحده بعد رؤية التحقق (ذلك إعادة ضبط ممنوعة منهجيًا).
// المحلل العام وبواباته القديمة لم يجتازا الحكم الصارم ويبقيان تحليلًا.

export const CRYPTO_BOS_RULE_VERSION = "structureBOS-4h1d-long-2.2atr-3r-v2";
export const CRYPTO_BOS_STATS = Object.freeze({
  asOf: "2026-12-31",
  instrument: "Binance سبوت BTCUSDT/ETHUSDT",
  rule: "كسر بنية BOS · 4 ساعات+يومي · شراء فقط · وقف 2.2×ATR · هدف 3R · بوابة أساسية",
  validation: { n: 57, winRate: 40.4, avgR: 0.218, profitFactor: 1.36, avgRCost2x: 0.154, maxDrawdownR: -10.3 },
  pooled: { n: 120, winRate: 42.5, avgR: 0.404, profitFactor: 1.69 },
  train: { n: 63, avgR: 0.572 },
  perSymbolValidation: {
    BTC: { n: 36, avgR: 0.541, profitFactor: 2.18 },
    ETH: { n: 21, avgR: -0.336, profitFactor: 0.6 },
  },
  lastCompletedTrade: "2025-10-05",
  recent180Trades: 0,
  costPct: 0.24,
});
export const CRYPTO_BOS_COST_PCT = 0.0024;
export const CRYPTO_BOS_MAX_HOLD = Object.freeze({ "4h": 60, "1d": 30 });
export const CRYPTO_BOS_TIMEFRAMES = Object.freeze(["4h", "1d"]);
const TF_MS = { "4h": 14400e3, "1d": 86400e3, "1w": 604800e3 };
const DAY = 86400e3;

// ── مؤشرات بنفس صيغ أداة الباكتيست حرفيًا ──
function emaArr(vals, period) {
  const out = new Array(vals.length).fill(null), k = 2 / (period + 1);
  let e = null;
  for (let i = 0; i < vals.length; i++) {
    e = e == null ? vals[i] : vals[i] * k + e * (1 - k);
    if (i >= period - 1) out[i] = e;
  }
  return out;
}
function rsiArr(closes, period = 14) {
  const out = new Array(closes.length).fill(null);
  let gain = 0, loss = 0;
  for (let i = 1; i < closes.length; i++) {
    const d = closes[i] - closes[i - 1];
    if (i <= period) {
      gain += Math.max(d, 0) / period; loss += Math.max(-d, 0) / period;
      if (i === period) out[i] = loss === 0 ? 100 : 100 - 100 / (1 + gain / loss);
    } else {
      gain = (gain * (period - 1) + Math.max(d, 0)) / period;
      loss = (loss * (period - 1) + Math.max(-d, 0)) / period;
      out[i] = loss === 0 ? 100 : 100 - 100 / (1 + gain / loss);
    }
  }
  return out;
}
function atrArr(candles, period = 14) {
  const out = new Array(candles.length).fill(null);
  let a = null;
  for (let i = 1; i < candles.length; i++) {
    const c = candles[i], p = candles[i - 1].c;
    const tr = Math.max(c.h - c.l, Math.abs(c.h - p), Math.abs(c.l - p));
    a = a == null ? tr : (a * (period - 1) + tr) / period;
    if (i >= period) out[i] = a;
  }
  return out;
}
function enrich(candles) {
  const closes = candles.map((c) => c.c);
  const atr = atrArr(candles);
  const atrPct = candles.map((c, i) => atr[i] != null ? atr[i] / c.c : null);
  const atrRank = new Array(candles.length).fill(null);
  for (let i = 200; i < candles.length; i++) {
    if (atrPct[i] == null) continue;
    let below = 0, n = 0;
    for (let j = i - 199; j <= i; j++) if (atrPct[j] != null) { n++; if (atrPct[j] < atrPct[i]) below++; }
    if (n >= 150) atrRank[i] = below / n;
  }
  const swingH = [], swingL = [];
  const lastSH = new Array(candles.length).fill(null), prevSH = new Array(candles.length).fill(null);
  const lastSL = new Array(candles.length).fill(null), prevSL = new Array(candles.length).fill(null);
  for (let i = 0; i < candles.length; i++) {
    const p = i - 3;
    if (p >= 3) {
      let isH = true, isL = true;
      for (let j = p - 3; j <= p + 3; j++) {
        if (j === p) continue;
        if (candles[j].h >= candles[p].h) isH = false;
        if (candles[j].l <= candles[p].l) isL = false;
      }
      if (isH) swingH.push({ idx: p, price: candles[p].h });
      if (isL) swingL.push({ idx: p, price: candles[p].l });
    }
    lastSH[i] = swingH.at(-1) || null; prevSH[i] = swingH.at(-2) || null;
    lastSL[i] = swingL.at(-1) || null; prevSL[i] = swingL.at(-2) || null;
  }
  return { candles, ema20: emaArr(closes, 20), ema50: emaArr(closes, 50),
    rsi: rsiArr(closes), atr, atrRank, lastSH, prevSH, lastSL, prevSL };
}
function trendArr(s) {
  return s.candles.map((c, i) =>
    s.ema20[i] == null || s.ema50[i] == null ? 0
    : s.ema20[i] > s.ema50[i] && c.c > s.ema50[i] ? 1
    : s.ema20[i] < s.ema50[i] && c.c < s.ema50[i] ? -1 : 0);
}
function closedIdx(candles, tfMs, tClose) {
  let lo = 0, hi = candles.length - 1, idx = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (candles[mid].t + tfMs <= tClose) { idx = mid; lo = mid + 1; } else hi = mid - 1;
  }
  return idx;
}
// أسبوعي الاثنين UTC مُعاد تجميعه من اليومي — كما في أداة الباكتيست.
export function resampleWeekly(daily) {
  const out = [];
  for (const c of daily || []) {
    const day = Math.floor(c.t / DAY) * DAY;
    const dow = (new Date(day).getUTCDay() + 6) % 7;
    const t = day - dow * DAY;
    const last = out[out.length - 1];
    if (last && last.t === t) {
      last.h = Math.max(last.h, c.h); last.l = Math.min(last.l, c.l);
      last.c = c.c; last.v = (last.v || 0) + (c.v || 0); last.days++;
    } else out.push({ t, o: c.o, h: c.h, l: c.l, c: c.c, v: c.v || 0, days: 1 });
  }
  return out;
}
const clean = (cs, tfMs) => {
  const byT = new Map();
  for (const c of cs || []) {
    if (c && c.t % tfMs === 0 && [c.o, c.h, c.l, c.c].every((v) => isFinite(v) && v > 0))
      byT.set(c.t, c);
  }
  return [...byT.values()].sort((a, b) => a.t - b.t);
};

// تقييم آخر شمعة مغلقة فقط على فريم الإشارة. candlesByTf: {"4h","1d"}
// (الأسبوعي يُشتق من اليومي). النتيجة {status:"signal"|"wait"|"nodata"}.
// حدّ حي معلن: نافذة الشموع المجلوبة مقطوعة (1000) فبذرة EMA/ATR تبدأ
// منها لا من 2017 كما في الباكتيست؛ الصيغ حرفية والقيم متقاربة بعد
// مئات الشموع، لكنها ليست إعادة تشغيل تاريخية كاملة.
export function evaluateCryptoBos(symbol, tf, candlesByTf, now = Date.now()) {
  if (!CRYPTO_BOS_TIMEFRAMES.includes(tf) || !["BTC", "ETH"].includes(symbol))
    return { status: "nodata", reasons: ["القاعدة المختبرة BTC/ETH على 4 ساعات/يومي شراء فقط"] };
  const tfMs = TF_MS[tf];
  const all = clean(candlesByTf?.[tf], tfMs);
  const closed = all.filter((c) => c.t + tfMs <= now);
  const dailyAll = clean(candlesByTf?.["1d"], DAY);
  const daily = dailyAll.filter((c) => c.t + DAY <= now);
  const weekly = resampleWeekly(daily).filter((c) => c.t + TF_MS["1w"] <= now);
  // الباكتيست لا يولّد إشارة قبل الفهرس 260؛ واتجاه الأعلى يحتاج فهرس ≥60.
  if (closed.length < 261 || daily.length < 80 || weekly.length < 61)
    return { status: "nodata", reasons: ["بيانات Binance غير كافية بعد لقاعدة BOS (تحتاج 261 شمعة مغلقة وسياقًا أسبوعيًا)"] };
  const i = closed.length - 1, c = closed[i], tClose = c.t + tfMs;
  // تجاور شموع الإشارة شرط ضمني في الباكتيست (سلسلة كاملة)؛ فجوة حديثة
  // تعني أن آخر إغلاق ليس كما اختُبر — انتظار صادق لا إشارة.
  for (let j = Math.max(1, i - 60); j <= i; j++) {
    if (closed[j].t - closed[j - 1].t !== tfMs)
      return { status: "nodata", reasons: ["فجوة في شموع Binance الحديثة — لا إشارة حتى تكتمل السلسلة"], signalCloseAt: tClose, lastClose: c.c };
  }
  // فجوات HTF (gt-v23): تجاور يومي كامل لنافذة السياق (آخر 80 يومًا
  // مغلقة حتى إغلاق الإشارة) وأسبوع أخير مكتمل (7 أيام)؛ فجوة =
  // nodata بسبب صريح، لا اتجاه محسوب من سلسلة منقطعة.
  const dailyCtx = daily.filter((c) => c.t + DAY <= tClose).slice(-80);
  if (dailyCtx.length < 80)
    return { status: "nodata", reasons: ["سياق يومي غير كافٍ لقاعدة BOS (تحتاج 80 شمعة يومية مغلقة متجاورة)"], signalCloseAt: tClose, lastClose: c.c };
  for (let j = 1; j < dailyCtx.length; j++) {
    if (dailyCtx[j].t - dailyCtx[j - 1].t !== DAY)
      return { status: "nodata", reasons: ["فجوة في الشموع اليومية ضمن نافذة سياق HTF — لا إشارة حتى تكتمل السلسلة اليومية"], signalCloseAt: tClose, lastClose: c.c };
  }
  const lastWeek = weekly[weekly.length - 1];
  if (!lastWeek || lastWeek.days !== 7)
    return { status: "nodata", reasons: ["آخر أسبوع في سياق HTF غير مكتمل (أقل من 7 شموع يومية) — لا إشارة حتى يكتمل الأسبوع"], signalCloseAt: tClose, lastClose: c.c };
  const s = enrich(closed);
  const htfDefs = tf === "4h"
    ? [{ tf: "1d", candles: daily }, { tf: "1w", candles: weekly }]
    : [{ tf: "1w", candles: weekly }];
  const htfs = htfDefs.map(({ tf: htf, candles }) => {
    const series = enrich(candles);
    const idx = closedIdx(candles, TF_MS[htf], tClose);
    return idx >= 60 ? trendArr(series)[idx] : null;
  });
  const reasons = [];
  if (s.atr[i] == null || s.atrRank[i] == null || s.atrRank[i] < 0.25 || s.atrRank[i] > 0.98)
    reasons.push("رتبة تذبذب ATR خارج النطاق المختبر [0.25, 0.98]");
  if (s.ema50[i] == null || s.rsi[i] == null) reasons.push("مؤشرات الإشارة غير مكتملة");
  if (htfs.some((x) => x == null)) reasons.push("اتجاه الفريمات الأعلى غير مكتمل البيانات");
  else if (!htfs.every((x) => x === 1))
    reasons.push(tf === "4h"
      ? "اتجاه اليومي والأسبوعي غير صاعدين معًا (شراء فقط كما اختُبرت)"
      : "اتجاه الأسبوعي غير صاعد (شراء فقط كما اختُبرت)");

  const sh = s.lastSH[i], psh = s.prevSH[i], sl = s.lastSL[i], psl = s.prevSL[i];
  const bos = c.c > c.o && sh && psh && sl && psl &&
    c.c > sh.price && i - sh.idx <= 60 && sh.price > psh.price && sl.price > psl.price;
  if (!bos && !reasons.length)
    reasons.push("لا كسر بنية BOS صاعد مؤكد (HH/HL) على آخر إغلاق مع الاتجاه");
  if (reasons.length) return { status: "wait", reasons, signalCloseAt: tClose, lastClose: c.c };

  const next = all.find((x) => x.t === tClose) || null;
  if (!next) return { status: "wait", signalCloseAt: tClose, lastClose: c.c,
    reasons: ["إشارة BOS عند الإغلاق، بانتظار افتتاح الشمعة التالية لحساب الدخول كما في الاختبار"] };
  if (now >= tClose + tfMs) return { status: "wait", signalCloseAt: tClose, lastClose: c.c,
    reasons: ["فاتت نافذة دخول إشارة BOS الأخيرة (افتتاح الشمعة التالية) — لا ملاحقة"] };
  const entry = next.o, risk = 2.2 * s.atr[i];
  if (risk < 8 * CRYPTO_BOS_COST_PCT * entry)
    return { status: "wait", signalCloseAt: tClose, lastClose: c.c,
      reasons: ["مسافة الوقف أصغر من 8× تكلفة التنفيذ (0.24%) — التكاليف تهيمن على R"] };
  if (entry - c.c > 0.5 * risk)
    return { status: "wait", signalCloseAt: tClose, lastClose: c.c,
      reasons: ["افتتاح الشمعة التالية لاحق السعر أكثر من 0.5R — تُتخطى كما في الاختبار"] };
  return {
    status: "signal", reasons: [],
    signal: {
      symbol, timeframe: tf, direction: "long",
      ruleVersion: CRYPTO_BOS_RULE_VERSION,
      entry, stop: entry - risk, target: entry + 3 * risk, risk,
      atr: s.atr[i], atrRank: s.atrRank[i], swingLevel: sh.price,
      signalClose: c.c, signalCloseAt: tClose, entryCandleAt: next.t,
      maxHold: CRYPTO_BOS_MAX_HOLD[tf], costPct: CRYPTO_BOS_COST_PCT,
      gates: { atrRank: s.atrRank[i], htfTrends: htfs, swingIdxAge: i - sh.idx },
    },
  };
}
