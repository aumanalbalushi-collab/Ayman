// خطة الإثبات الحي — بروتوكول مجمّد قبل أول إشارة حقيقية (gt-v23).
// لا يغيّر قواعد BOS ولا يرقّي أي وسم بنفسه؛ يحسب مرحلة الدليل فقط
// من صفوف مغلقة موثقة بعد التكاليف، ويعلن عتبات الترقية/التعليق مسبقًا
// حتى لا تُحرَّك العتبة بعد رؤية النتائج. أي تغيير قاعدة = نسخة قاعدة
// جديدة وفوج إثبات جديد، ولا تُخلط نتائج الفوجين.

export const LIVE_PROOF_PROTOCOL = Object.freeze({
  version: "live-proof-v1",
  frozenAt: "2026-12-31",
  cohortStart: "أول حدث في السجل الخادمي العام بعد تفعيله؛ لا إشارات بأثر رجعي ولا يدوية",
  families: Object.freeze([
    Object.freeze({ id: "gold-bos-1h", label: "ذهب BOS ساعة", symbols: Object.freeze(["XAU"]), ruleVersions: Object.freeze(["gold-bos-1h-1atr-3r-v2"]) }),
    Object.freeze({ id: "crypto-bos", label: "BTC/ETH BOS شراء 4 ساعات/يومي", symbols: Object.freeze(["BTC", "ETH"]), ruleVersions: Object.freeze(["structureBOS-4h1d-long-2.2atr-3r-v2"]) }),
  ]),
  stages: Object.freeze([
    Object.freeze({ minClosed: 0, id: "collecting", label: "جمع أولي — لا حكم" }),
    Object.freeze({ minClosed: 10, id: "provisional", label: "مراجعة أولية — لا ترقية" }),
    Object.freeze({ minClosed: 20, id: "interim", label: "مراجعة وسيطة — لا ترقية" }),
    Object.freeze({ minClosed: 40, id: "decision", label: "نقطة قرار مشروطة بالمدة والعتبات" }),
    Object.freeze({ minClosed: 60, id: "extension-decision", label: "قرار التمديد الوحيد — لا تمديد بعده" }),
  ]),
  promotion: Object.freeze({
    minClosed: 40,
    minSpanDays: 180,
    minAvgR: 0.10,
    minProfitFactor: 1.25,
    minAvgRCost2x: 0.05,
    maxDrawdownR: 8,
    maxUnverifiedRate: 0.10,
    perSymbolGuard: Object.freeze({ minClosed: 15, minAvgR: -0.05 }),
  }),
  suspension: Object.freeze({
    minClosed: 10,
    rollingWindow: 20,
    maxRollingAvgR: -0.20,
    minCumulativeR: -6,
    maxDrawdownR: 8,
    maxUnverifiedRate: 0.25,
    minUnverifiedForRate: 4,
  }),
  extension: Object.freeze({ onceToClosed: 60, onlyIfAvgRPositive: true }),
  costs: Object.freeze({
    crypto: "0.24% ذهابًا وعودة كما في الاختبار، وتُعاد الحسابات عند ضعفها",
    gold: "$0.60/أونصة ذهابًا وعودة كما في الاختبار، وتُعاد الحسابات عند ضعفها",
  }),
  weeklyReview: Object.freeze([
    "قارن عدد أحداث السجل العام ورأس البصمة مع الأسبوع الماضي وسجّل أي فجوة مصدر/جدولة كما هي، بلا تعبئة رجعية.",
    "راجع الإشارات المفتوحة والمغلقة الموثقة وغير القابلة للتحقق منفصلة؛ غير الموثقة لا تدخل مقام الأداء.",
    "احسب متوسط R وعامل الربح والتراجع بعد التكاليف وعند ضعفها، لكل عائلة قاعدة ولكل رمز داخلها.",
    "راجع دفتر الانضباط: مخاطرة 1–2%، وقف قبل الدخول، لا دخول وقت الأخبار، لا انتقام؛ تنفيذك الشخصي منفصل عن فوج القاعدة.",
    "لا تغيير قاعدة أو عتبة أثناء الفوج؛ أي تغيير يبدأ نسخة وفوجًا جديدين ولا تُخلط النتائج.",
  ]),
  limits: Object.freeze([
    "السجل العام يوثّق إنشاء القاعدة كما اختُبرت، لا أن الدخول كان مسموحًا ببوابات الأخبار والانضباط الشخصية.",
    "غياب إشارة نتيجة صحيحة؛ لا تُفرض صفقة لتسريع الإثبات ولا تُخفَّض الشروط لصناعة عينة.",
    "اجتياز العتبات يسمح بمراجعة ترقية الوسم فقط، ولا يضمن ربحًا مستقبليًا ولا يلغي حماية رأس المال.",
  ]),
});

const finite = (v) => typeof v === "number" && isFinite(v);
const round = (v, d = 4) => finite(v) ? +v.toFixed(d) : null;

function closedRows(rows) {
  return (Array.isArray(rows) ? rows : [])
    .filter((r) => r && r.status === "closed" && finite(r.r))
    .sort((a, b) => (finite(a.exitAt) ? a.exitAt : finite(a.closedAt) ? a.closedAt : 0) -
      (finite(b.exitAt) ? b.exitAt : finite(b.closedAt) ? b.closedAt : 0));
}

export function liveProofStats(rows) {
  const all = Array.isArray(rows) ? rows : [];
  const closed = closedRows(all);
  const unverified = all.filter((r) => r && r.status === "unverified").length;
  const pending = all.filter((r) => r && r.status === "pending-verification").length;
  const open = all.filter((r) => r && r.status === "open").length;
  const denom = closed.length + unverified;
  if (!closed.length) {
    return { closed: 0, open, unverified, pending, unverifiedRate: denom ? round(unverified / denom) : null,
      wins: 0, winRate: null, avgR: null, avgRCost2x: null, totalR: 0,
      profitFactor: null, maxDrawdownR: null, rollingAvgR: null, spanDays: null };
  }
  const wins = closed.filter((r) => r.r > 0);
  const grossWin = wins.reduce((s, r) => s + r.r, 0);
  const grossLoss = -closed.filter((r) => r.r < 0).reduce((s, r) => s + r.r, 0);
  let cum = 0, peak = 0, maxDd = 0;
  for (const r of closed) {
    cum += r.r; peak = Math.max(peak, cum); maxDd = Math.max(maxDd, peak - cum);
  }
  // ضعف التكاليف: R الحالي بعد تكلفة واحدة؛ خصم costR مرة ثانية.
  // صف بلا costR موثق لا يُخترع له رقم — تصبح القيمة null حاجبة للترقية.
  const avgRCost2x = closed.every((r) => finite(r.costR) && r.costR >= 0)
    ? closed.reduce((s, r) => s + r.r - r.costR, 0) / closed.length : null;
  const rolling = closed.slice(-LIVE_PROOF_PROTOCOL.suspension.rollingWindow);
  const starts = closed.map((r) => r.signalCloseAt).filter(finite);
  const ends = closed.map((r) => finite(r.exitAt) ? r.exitAt : r.closedAt).filter(finite);
  const spanDays = starts.length && ends.length
    ? Math.max(0, (Math.max(...ends) - Math.min(...starts)) / 86400e3) : null;
  return {
    closed: closed.length, open, unverified, pending,
    profitFactorInfinite: grossLoss === 0 && grossWin > 0,
    unverifiedRate: denom ? round(unverified / denom) : null,
    wins: wins.length, winRate: round(wins.length / closed.length * 100, 1),
    avgR: round(cum / closed.length), avgRCost2x: round(avgRCost2x),
    totalR: round(cum), profitFactor: grossLoss ? round(grossWin / grossLoss, 3) : null,
    maxDrawdownR: round(maxDd),
    rollingAvgR: round(rolling.reduce((s, r) => s + r.r, 0) / rolling.length),
    spanDays: round(spanDays, 1),
  };
}

export function liveProofStage(closed) {
  let stage = LIVE_PROOF_PROTOCOL.stages[0];
  for (const s of LIVE_PROOF_PROTOCOL.stages) if (closed >= s.minClosed) stage = s;
  return stage;
}

// حكم مرحلة فقط: "eligible-for-promotion-review" لا يغيّر الوسم وحده؛
// الترقية قرار مراجعة بعد تحقق كل العتبات، والتعليق يسبق أي ترقية.
export function evaluateLiveProof(rows, { chainOk = true, perSymbolRows = null } = {}) {
  const stats = liveProofStats(rows);
  const p = LIVE_PROOF_PROTOCOL.promotion;
  const s = LIVE_PROOF_PROTOCOL.suspension;
  const reasons = [];
  let verdict = "collecting";

  const suspensionReasons = [];
  if (chainOk === false) suspensionReasons.push("سلسلة السجل غير سليمة");
  if (stats.closed >= s.minClosed) {
    if (stats.rollingAvgR != null && stats.rollingAvgR <= s.maxRollingAvgR)
      suspensionReasons.push(`متوسط آخر ${Math.min(stats.closed, s.rollingWindow)} مغلقة ${stats.rollingAvgR}R عند حد التعليق أو أسوأ`);
    if (stats.totalR <= s.minCumulativeR)
      suspensionReasons.push(`المجموع التراكمي ${stats.totalR}R عند حد التعليق أو أسوأ`);
    if (stats.maxDrawdownR != null && stats.maxDrawdownR >= s.maxDrawdownR)
      suspensionReasons.push(`أقصى تراجع ${stats.maxDrawdownR}R بلغ حد التعليق`);
  }
  if (stats.unverified >= s.minUnverifiedForRate &&
      stats.unverifiedRate != null && stats.unverifiedRate > s.maxUnverifiedRate)
    suspensionReasons.push(`نسبة غير القابلة للتحقق ${(stats.unverifiedRate * 100).toFixed(1)}% فوق حد التعليق`);

  if (suspensionReasons.length) {
    return { verdict: "suspend-label", stage: liveProofStage(stats.closed),
      stats, reasons: suspensionReasons };
  }

  if (stats.closed < p.minClosed) {
    reasons.push(`المغلقة الموثقة ${stats.closed}/${p.minClosed} — لا حكم ترقية بعد`);
    return { verdict, stage: liveProofStage(stats.closed), stats, reasons };
  }
  // المدة شرط لبدء القرار لا سبب تعليق: 60 مغلقة سريعة تنتظر 180 يومًا.
  if (stats.spanDays == null || stats.spanDays < p.minSpanDays) {
    return { verdict: "wait-duration", stage: liveProofStage(stats.closed), stats,
      reasons: [`مدة الفوج ${stats.spanDays ?? "غير مؤكدة"} يومًا، والقرار بعد ${p.minSpanDays} يومًا على الأقل — انتظار لا تعليق`] };
  }

  const checks = [
    [stats.spanDays != null && stats.spanDays >= p.minSpanDays,
      `مدة الفوج ${stats.spanDays ?? "غير مؤكدة"} يومًا، والمطلوب ${p.minSpanDays} على الأقل`],
    [stats.avgR != null && stats.avgR >= p.minAvgR,
      `متوسط R بعد التكاليف ${stats.avgR ?? "غير مؤكد"}، والمطلوب +${p.minAvgR}R على الأقل`],
    [(stats.profitFactor != null && stats.profitFactor >= p.minProfitFactor) || stats.profitFactorInfinite,
      `عامل الربح ${stats.profitFactorInfinite ? "بلا خسائر" : stats.profitFactor ?? "غير مؤكد"}، والمطلوب ${p.minProfitFactor} على الأقل`],
    [stats.pending === 0,
      `صفوف بانتظار تحقق مصدر عابر: ${stats.pending} — لا ترقية حتى تُحسم`],
    [stats.avgRCost2x != null && stats.avgRCost2x >= p.minAvgRCost2x,
      `متوسط R عند ضعف التكاليف ${stats.avgRCost2x ?? "غير مؤكد"}، والمطلوب +${p.minAvgRCost2x}R على الأقل`],
    // حد التراجع موحّد: التعليق عند >=8R، فالترقية تشترط <8R
    // صارمًا — 8R بالضبط ليست مستوفاة هنا ومُعلِّقة هناك معًا.
    [stats.maxDrawdownR != null && stats.maxDrawdownR < p.maxDrawdownR,
      `أقصى تراجع ${stats.maxDrawdownR ?? "غير مؤكد"}R، والمطلوب أقل من ${p.maxDrawdownR}R`],
    [stats.unverifiedRate != null && stats.unverifiedRate <= p.maxUnverifiedRate,
      `نسبة غير القابلة للتحقق ${stats.unverifiedRate == null ? "غير مؤكدة" : (stats.unverifiedRate * 100).toFixed(1) + "%"}، والحد ${p.maxUnverifiedRate * 100}%`],
  ];
  if (perSymbolRows && typeof perSymbolRows === "object") {
    for (const [symbol, symbolRows] of Object.entries(perSymbolRows)) {
      const ss = liveProofStats(symbolRows);
      if (ss.closed >= p.perSymbolGuard.minClosed)
        checks.push([ss.avgR != null && ss.avgR >= p.perSymbolGuard.minAvgR,
          `${symbol} وحده: ${ss.closed} مغلقة بمتوسط ${ss.avgR ?? "غير مؤكد"}R، وحارس الرمز ${p.perSymbolGuard.minAvgR}R`]);
    }
  }
  const failed = checks.filter(([ok]) => !ok).map(([, msg]) => msg);
  // مصدر عابر عند نقطة قرار: انتظار حسمه، لا تعليق نهائي بسببه وحده.
  if (stats.pending > 0 && failed.every((m) => m.includes("بانتظار تحقق مصدر")))
    return { verdict: "wait-pending", stage: liveProofStage(stats.closed), stats, reasons: failed };
  if (!failed.length) {
    return { verdict: "eligible-for-promotion-review",
      stage: liveProofStage(stats.closed), stats,
      reasons: ["كل عتبات الترقية المعلنة مستوفاة — مراجعة ترقية فقط، لا ضمان ربح"] };
  }
  if (stats.closed >= LIVE_PROOF_PROTOCOL.extension.onceToClosed) {
    return { verdict: "suspend-label", stage: liveProofStage(stats.closed), stats,
      reasons: [...failed, "انتهى التمديد الوحيد إلى 60 مغلقة دون استيفاء العتبات"] };
  }
  if (stats.avgR != null && stats.avgR <= 0) {
    return { verdict: "suspend-label", stage: liveProofStage(stats.closed), stats,
      reasons: [...failed, "متوسط R عند نقطة القرار غير موجب"] };
  }
  return { verdict: "extend-once", stage: liveProofStage(stats.closed), stats,
    reasons: [...failed, "تمديد واحد فقط إلى 60 مغلقة موثقة ثم قرار نهائي"] };
}
