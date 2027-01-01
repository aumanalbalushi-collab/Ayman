// قاعدة ذهب BOS ساعة — تنفيذ حي مطابق حرفيًا للقاعدة المختبرة في
// tools/backtest-adapted-markets.mjs (structureBOS · 1h · وقف 1×ATR14 ·
// هدف 3R · شراء وبيع)، التي اجتازت الحكم الصارم على عقود GC=F من Yahoo.
// فحص متانة v2 (2026-12-31، مجمّدة بلا إعادة ضبط): تحقق n=45 متوسط
// +0.305R عامل ربح 1.44 وعند ضعف التكاليف +0.276R؛ كلي n=130 متوسط
// +0.423R. حدود: بيانات Yahoo للعقد المستمر تُراجَع/تُرحَّل فتغيّر
// عدد الصفقات التاريخية (42→45)، ونصف التحقق الثاني هشّ (+0.010R/23
// وسالب عند ضعف التكاليف). عينة صغيرة ومصدر آجل لا فوري — لذلك اللقب
// «جاهزة تجريبية مراقبة» فقط، بلا وعد وبلا لقب نهائي، حتى سجل حي.
//
// المطابقة: نفس تعريفات الأداة بالضبط — EMA20/50 وATR14 (Wilder) ورتبة
// ATR% على 200 شمعة ضمن [0.25, 0.98]، قمم/قيعان مؤكدة wing-3، كسر بنية
// HH/HL أو LH/LL بقمة/قاع خلال 60 شمعة، اتجاه 4س+يومي معًا (EMA20/50
// والسعر مقابل EMA50 على آخر شمعة مغلقة)، جلسة إغلاق 07–21 UTC، إشارة
// عند إغلاق شمعة مغلقة ودخول افتتاح التالية، تخطّي ملاحقة >0.5R،
// مخاطرة ≥ 8× تكلفة الذهاب والإياب ($0.60/أونصة)، مهلة 72 شمعة ساعة،
// وقف قبل هدف، خروج الفجوة عند الافتتاح، وعدم تداخل. أي انحراف عن هذا
// (مصدر شموع آخر، فريم دخول آخر، هدف آخر) يلغي صلة أرقام الاختبار.

export const GOLD_BOS_STATS = Object.freeze({
  asOf: "2026-12-31", instrument: "GC=F (عقود ذهب آجلة، Yahoo Finance)",
  rule: "كسر بنية BOS · فريم ساعة · وقف 1×ATR · هدف 3R · شراء وبيع",
  validation: { n: 45, winRate: 33.3, avgR: 0.305, profitFactor: 1.44, avgRCost2x: 0.276, maxDrawdownR: -5.41 },
  pooled: { n: 130, winRate: 36.9, avgR: 0.423, profitFactor: 1.64 },
  validationSecondHalf: { n: 23, avgR: 0.01, avgRCost2x: -0.023 },
  recent90: { n: 15, avgR: 0.032, avgRCost2x: -0.002 },
  train: { n: 85, avgR: 0.485 },
  costPerOz: 0.60, maxHoldCandles: 72,
});
export const GOLD_BOS_COST = 0.60;      // $/oz ذهابًا وإيابًا كما في الاختبار
export const GOLD_BOS_MAX_HOLD = 72;    // شموع ساعة
const HOUR = 3600e3, DAY = 86400e3;

// ── مؤشرات بنفس صيغ أداة الاختبار ──
function emaArr(vals, period) {
  const out = new Array(vals.length).fill(null), k = 2 / (period + 1);
  let e = null;
  for (let i = 0; i < vals.length; i++) {
    e = e == null ? vals[i] : vals[i] * k + e * (1 - k);
    if (i >= period - 1) out[i] = e;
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
    atr, atrRank, lastSH, prevSH, lastSL, prevSL };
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
export function resample4h(candles) { // حدود UTC كما في الأداة
  const out = [];
  for (const c of candles) {
    const t = Math.floor(c.t / (4 * HOUR)) * (4 * HOUR);
    const last = out[out.length - 1];
    if (last && last.t === t) {
      last.h = Math.max(last.h, c.h); last.l = Math.min(last.l, c.l);
      last.c = c.c; last.v = (last.v || 0) + (c.v || 0);
    } else out.push({ t, o: c.o, h: c.h, l: c.l, c: c.c, v: c.v || 0 });
  }
  return out;
}
const alignedHour = (cs) => {
  const byT = new Map();
  for (const c of cs || [])
    if (c && c.t % HOUR === 0 && [c.o, c.h, c.l, c.c].every((v) => isFinite(v) && v > 0))
      byT.set(c.t, c);
  return [...byT.values()].sort((a, b) => a.t - b.t);
};

// تقييم آخر شمعة ساعة مغلقة فقط. h1All/d1All كما يصلان من Yahoo GC=F
// (قد تتضمنان شمعة جارية ونقطة سعر لحظية غير محاذاة — تُستبعدان هنا).
// النتيجة: {status:"signal"|"wait"|"nodata", reasons[], signal?}
export function evaluateGoldBos(h1All, d1All, now = Date.now()) {
  const h1 = alignedHour(h1All);
  const closed = h1.filter((c) => c.t + HOUR <= now);
  const d1 = (d1All || []).filter((c) => c && [c.o, c.h, c.l, c.c].every((v) => isFinite(v) && v > 0))
    .sort((a, b) => a.t - b.t).filter((c) => c.t + DAY <= now);
  if (closed.length < 300 || d1.length < 80)
    return { status: "nodata", reasons: ["بيانات GC=F غير كافية بعد"] };
  const i = closed.length - 1, c = closed[i], tClose = c.t + HOUR;
  const reasons = [];
  // نافذة الدخول هي شمعة الافتتاح التالية؛ إشارة أقدم من ذلك ليست دخولًا
  // جديدًا (السجل وحده يتابعها إن سُجلت في وقتها).
  const next = h1.find((x) => x.t === c.t + HOUR) || null;
  const fresh = now < tClose + HOUR;
  const s = enrich(closed);
  const h4 = enrich(resample4h(closed));
  const d1s = enrich(d1);
  const trend4 = trendArr(h4), trendD = trendArr(d1s);
  const idx4 = closedIdx(h4.candles, 4 * HOUR, tClose);
  const idxD = closedIdx(d1, DAY, tClose);
  const htfs = [idx4 >= 60 ? trend4[idx4] : null, idxD >= 60 ? trendD[idxD] : null];

  const hourUtc = new Date(tClose).getUTCHours();
  if (hourUtc < 7 || hourUtc > 21) reasons.push("خارج جلسة السيولة المختبرة (إغلاق 07–21 UTC)");
  if (s.atr[i] == null || s.atrRank[i] == null || s.atrRank[i] < 0.25 || s.atrRank[i] > 0.98)
    reasons.push("رتبة تذبذب ATR خارج النطاق المختبر [0.25, 0.98]");
  if (htfs.some((x) => x == null)) reasons.push("اتجاه 4 ساعات/اليومي غير مكتمل البيانات");

  let dir = 0, swing = null;
  for (const d of [1, -1]) {
    if (!htfs.every((x) => x === d)) continue;
    if (!(d * (c.c - c.o) > 0)) continue;
    const sh = s.lastSH[i], psh = s.prevSH[i], sl = s.lastSL[i], psl = s.prevSL[i];
    if (!sh || !psh || !sl || !psl) continue;
    const bos = d === 1
      ? c.c > sh.price && i - sh.idx <= 60 && sh.price > psh.price && sl.price > psl.price
      : c.c < sl.price && i - sl.idx <= 60 && sl.price < psl.price && sh.price < psh.price;
    if (bos) { dir = d; swing = d === 1 ? sh : sl; }
  }
  if (!dir) {
    if (!reasons.length)
      reasons.push(htfs[0] !== htfs[1] || htfs[0] === 0
        ? "اتجاه 4 ساعات واليومي غير متفقين على اتجاه واحد"
        : "لا كسر بنية BOS مؤكد على آخر إغلاق ساعة مع الاتجاه");
    return { status: "wait", reasons, signalCloseAt: tClose, lastClose: c.c };
  }
  if (reasons.length) return { status: "wait", reasons, signalCloseAt: tClose, lastClose: c.c };
  if (!next) return { status: "wait", signalCloseAt: tClose, lastClose: c.c,
    reasons: ["إشارة BOS عند الإغلاق، بانتظار افتتاح الشمعة التالية لحساب الدخول كما في الاختبار"] };
  if (!fresh) return { status: "wait", signalCloseAt: tClose, lastClose: c.c,
    reasons: ["فاتت نافذة دخول إشارة BOS الأخيرة (افتتاح الشمعة التالية) — لا ملاحقة"] };
  const entry = next.o, risk = s.atr[i]; // وقف 1×ATR
  if (risk < 8 * GOLD_BOS_COST)
    return { status: "wait", signalCloseAt: tClose, lastClose: c.c,
      reasons: ["مسافة الوقف أصغر من 8× تكلفة التنفيذ — التكاليف تهيمن على R"] };
  if (dir * (entry - c.c) > 0.5 * risk)
    return { status: "wait", signalCloseAt: tClose, lastClose: c.c,
      reasons: ["افتتاح الشمعة التالية لاحق السعر أكثر من 0.5R — تُتخطى كما في الاختبار"] };
  return {
    status: "signal", reasons: [],
    signal: {
      symbol: "XAU (GC=F)", timeframe: "1h",
      direction: dir === 1 ? "long" : "short",
      entry, stop: entry - dir * risk, target: entry + dir * 3 * risk, risk,
      atr: s.atr[i], swingLevel: swing.price, signalClose: c.c,
      signalCloseAt: tClose, entryCandleAt: next.t,
      maxHoldCandles: GOLD_BOS_MAX_HOLD, costPerOz: GOLD_BOS_COST,
    },
  };
}

// سجل مراقبة بنفس منطق الاختبار/السجل المُصلح: دخول افتتاح التالية،
// وقف قبل هدف، فجوة عند الافتتاح، مهلة 72 شمعة، R بعد تكلفة $0.60.
export function makeGoldRecord(signal, now = Date.now()) {
  if (!signal || now >= signal.signalCloseAt + HOUR) return null; // فاتت النافذة
  return { ...signal, createdAt: now, outcome: "open", closedAt: null, r: null };
}
export function updateGoldRecord(record, h1All, now = Date.now()) {
  if (!record || record.outcome !== "open") return record;
  if (![record.entry, record.stop, record.target].every((v) => isFinite(v) && v > 0) ||
      !isFinite(record.entryCandleAt) || !["long", "short"].includes(record.direction))
    return { ...record, outcome: "expired", closedAt: now, r: null };
  const dir = record.direction === "long" ? 1 : -1;
  // دخول عند الوقف تمامًا تحسمه فجوة الافتتاح على المخاطرة المخططة
  // (الوقف→الهدف = 4R) في الحلقة، فلا expired مبكرة لمجرد risk صفرية.
  const risk = Math.abs(record.entry - record.stop) ||
    Math.abs(record.target - record.stop) / 4;
  if (!risk) return { ...record, outcome: "expired", closedAt: now, r: null };
  const costR = GOLD_BOS_COST / risk;
  const cs = alignedHour(h1All).filter((c) => c.t >= record.entryCandleAt);
  // لا تعليق open للأبد: إن غابت شمعة الدخول من النافذة المرسلة (غياب
  // التطبيق أطول منها) فالنتيجة غير قابلة للتحقق — expired مستبعدة
  // من الإحصاء وتحرّر عدم التداخل، لا فوز/خسارة مخترعة. شموع GC=F
  // فيها فواصل جلسات/عطل، فالتقييم بالفهرس كما في الباكتيست لا
  // بالتجاور الزمني؛ الشرط هنا حضور شمعة الدخول نفسها فقط.
  if (!cs.length || cs[0].t > record.entryCandleAt) {
    if (now > record.entryCandleAt + 14 * DAY)
      return { ...record, outcome: "expired", closedAt: now, r: null };
    if (cs.length && cs[0].t > record.entryCandleAt + HOUR && now > cs[0].t + HOUR)
      return { ...record, outcome: "expired", closedAt: now, r: null };
    return record;
  }
  // شمعة الدخول نفسها تُفحص (وقف قبل هدف) كما في outcome() بالأداة،
  // لكن فقط بعد إغلاقها حتى لا يُحسم بسعر لحظي جزئي ولا يتحرر
  // التداخل مبكرًا. فجوة افتتاحها عبر الوقف/الهدف (مراجعة Yahoo/
  // ترحيل عقد) تُحتسب في الحلقة خروجًا عند الافتتاح لا expired.
  const closedCs = cs.filter((c) => c.t + HOUR <= now);
  const lastIdx = Math.min(closedCs.length - 1, GOLD_BOS_MAX_HOLD - 1);
  for (let j = 0; j <= lastIdx; j++) {
    const c = closedCs[j];
    if (j === 0) {
      // فجوة افتتاح شمعة الدخول عبر الوقف/الهدف: مغلقة موثقة خروجها
      // عند الافتتاح، وR بعد تكلفة $0.60 على مخاطرة القاعدة المخططة
      // (الوقف→الهدف = 4R) — لا expired مستبعدة ولا خروج عند الوقف/
      // الهدف بسعر لم يُتداول بعد الفجوة. الوقف المتجاوَز عند
      // الافتتاح يسبق أي هدف تلمسه الشمعة بعد ذلك.
      const gapStop = dir === 1 ? c.o <= record.stop : c.o >= record.stop;
      const gapTarget = dir === 1 ? c.o >= record.target : c.o <= record.target;
      if (gapStop || gapTarget) {
        const plannedRisk = Math.abs(record.target - record.stop) / 4;
        if (!plannedRisk) return { ...record, outcome: "expired", closedAt: now, r: null };
        const gapCostR = GOLD_BOS_COST / plannedRisk;
        return { ...record, outcome: gapStop ? "stop" : "target", closedAt: c.t,
          r: +(dir * (c.o - record.entry) / plannedRisk - gapCostR).toFixed(4),
          costR: +gapCostR.toFixed(4) };
      }
    }
    if (j > 0) {
      if (dir === 1 ? c.o <= record.stop : c.o >= record.stop)
        return { ...record, outcome: "stop", closedAt: c.t,
          r: +(dir * (c.o - record.entry) / risk - costR).toFixed(4), costR: +costR.toFixed(4) };
      if (dir === 1 ? c.o >= record.target : c.o <= record.target)
        return { ...record, outcome: "target", closedAt: c.t,
          r: +(dir * (c.o - record.entry) / risk - costR).toFixed(4), costR: +costR.toFixed(4) };
    }
    const stopHit = dir === 1 ? c.l <= record.stop : c.h >= record.stop;
    const tgtHit = dir === 1 ? c.h >= record.target : c.l <= record.target;
    if (stopHit) return { ...record, outcome: "stop", closedAt: c.t + HOUR,
      r: +(-1 - costR).toFixed(4), costR: +costR.toFixed(4) };
    if (tgtHit) return { ...record, outcome: "target", closedAt: c.t + HOUR,
      r: +(Math.abs(record.target - record.entry) / risk - costR).toFixed(4), costR: +costR.toFixed(4) };
  }
  // ضربة معروفة في الشموع الحاضرة حُسمت في الحلقة فوق؛ الانقطاع
  // بعدها بلا حسم وبعد 21 يومًا = غير قابلة للتحقق، لا open للأبد.
  if (closedCs.length < GOLD_BOS_MAX_HOLD && now > record.entryCandleAt + 21 * DAY)
    return { ...record, outcome: "expired", closedAt: now, r: null };
  if (closedCs.length >= GOLD_BOS_MAX_HOLD) {
    const exit = closedCs[GOLD_BOS_MAX_HOLD - 1].c;
    return { ...record, outcome: "timeout",
      closedAt: closedCs[GOLD_BOS_MAX_HOLD - 1].t + HOUR,
      r: +(dir * (exit - record.entry) / risk - costR).toFixed(4), costR: +costR.toFixed(4) };
  }
  return record;
}
