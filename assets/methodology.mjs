// منهج أيمن — gt-v23: دوال نقية قابلة للتحقق، بلا جلب بيانات وبلا ساعة خفية.
// كل دالة تأخذ قراءاتها ووقتها (now) من المستدعي وتعيد حكمًا بأسباب مرمّزة،
// والدالة الموحّدة evaluateMethodologyDecision تجمع المنظومة كلها في قرار
// واحد: لا دخول إلا إذا مرّت كل البوابات، والمجهول لا يُعتمد أبدًا كأنه سليم.
// لا شيء هنا يضمن الربح؛ هذه بوابات انضباط وحماية رأس مال فقط.

export const METHODOLOGY = Object.freeze({
  version: "gt-v23-methodology-3",
  risk: Object.freeze({ recommendedMinPct: 1, maxPct: 2 }),
  minRiskReward: 2,
  news: Object.freeze({ beforeMinutes: 30, afterMinutes: 30 }),
  discipline: Object.freeze({
    dailyLossLimitR: 3,
    revengeCooldownMinutes: 60,
    maxConsecutiveLosses: 2,
    // يوم التداول بحدود مسقط (UTC+4 بلا توقيت صيفي) ما لم يُضبط غيره.
    utcOffsetMinutes: 240,
  }),
  weeklyReview: Object.freeze({ windowDays: 7, intervalDays: 7 }),
});

// تغطية التقويم الرسمي الآلي بصدق: CPI وNFP وFOMC فقط. PPI وPCE
// ومطالبات البطالة الأسبوعية غير مشمولة؛ غياب الحجب لا يعني غيابها.
export const NEWS_CALENDAR_COVERAGE = Object.freeze({
  included: Object.freeze(["CPI", "NFP", "FOMC"]),
  excluded: Object.freeze(["PPI", "PCE", "مطالبات البطالة الأسبوعية (Initial Jobless Claims)"]),
  note: "التقويم الرسمي الآلي يغطي CPI وNFP وقرار FOMC فقط؛ لا يشمل PPI ولا PCE ولا مطالبات البطالة الأسبوعية، فراجعها يدويًا قبل أي دخول.",
});

// ── المدارس السبع: ما يطبّقه التطبيق فعلًا مقابل التعليم فقط، بصدق ──────────
// status: "applied" مطبقة | "partially-applied" مطبقة جزئيًا بنطاق محدد |
//         "education-only" تعليم وسياق فقط، لا إشارة آلية.
export const SCHOOLS = Object.freeze([
  Object.freeze({
    id: "dow-classical", nameAr: "كلاسيكية داو", status: "applied",
    appliedScope: "اتجاه وقمم/قيعان ودعم/مقاومة في المحلل وبوابات المراقبة",
    educationOnlyScope: null, guaranteesProfit: false,
  }),
  Object.freeze({
    id: "price-action", nameAr: "برايس أكشن", status: "applied",
    appliedScope: "شموع ورفض وابتلاع عند مستوى كتأكيد في المحلل، ونصيحة الذهب مع الدعم والمقاومة ومتابعة الأخبار",
    educationOnlyScope: null, guaranteesProfit: false,
  }),
  Object.freeze({
    id: "wyckoff", nameAr: "وايكوف", status: "education-only",
    appliedScope: null,
    educationOnlyScope: "تجميع/تصريف وحجم — تعليم وسياق فقط، لا إشارة آلية هنا",
    guaranteesProfit: false,
  }),
  Object.freeze({
    id: "smc-ict", nameAr: "SMC / ICT", status: "partially-applied",
    appliedScope: "كسر البنية BOS وحده مختبر (ذهب ساعة، وBTC/ETH شراء فقط 4 ساعات/يومي)",
    educationOnlyScope: "بقية مفاهيمها (سيولة/مناطق/…): تعليم فقط",
    guaranteesProfit: false,
  }),
  Object.freeze({
    id: "elliott-harmonic", nameAr: "إليوت / هارمونيك", status: "education-only",
    appliedScope: null,
    educationOnlyScope: "موجات ونسب — تعليم فقط، لا إشارة آلية هنا",
    guaranteesProfit: false,
  }),
  Object.freeze({
    id: "fundamental", nameAr: "أساسية", status: "applied",
    appliedScope: "فيدرالي ودولار وعوائد وأرباح — سياق وفلتر أخبار في كل سوق",
    educationOnlyScope: "لا تنبؤ اتجاهي مؤكد ولا إشارة دخول وحدها",
    guaranteesProfit: false,
  }),
  Object.freeze({
    id: "quantitative-tested", nameAr: "كمية مختبرة", status: "applied",
    appliedScope: "قواعد بباكتيست بعد التكاليف وسجل مراقبة — وحدها تحمل وسوم «جاهزة تجريبية مراقبة» بأرقامها وحدودها",
    educationOnlyScope: null, guaranteesProfit: false,
  }),
]);

export function classifySchools() {
  const schools = SCHOOLS.map((s) => ({ ...s }));
  return {
    schools,
    applied: schools.filter((s) => s.status === "applied").map((s) => s.id),
    partiallyApplied: schools.filter((s) => s.status === "partially-applied").map((s) => s.id),
    educationOnly: schools.filter((s) => s.status === "education-only").map((s) => s.id),
    total: schools.length,
    note: "لا مدرسة تضمن الربح. ما لا يثبت بالاختبار والسجل الحي يبقى تحليلًا وتعليمًا، لا صفقة جاهزة.",
  };
}

// ── أدوات داخلية ─────────────────────────────────────────────────────────────
const isNum = (v) => typeof v === "number" && Number.isFinite(v);
const isPos = (v) => isNum(v) && v > 0;
const EPS = 1e-9;
const reason = (code, message) => ({ code, message });
const gate = (status, reasons, extra = {}) => ({
  status, // "pass" | "fail" | "blocked" | "unknown" | "clear"
  ok: status === "pass" || status === "clear",
  reasons, warnings: [], ...extra,
});

export function normalizeDirection(v) {
  if (typeof v !== "string") return null;
  const s = v.trim().toLowerCase();
  if (["long", "buy", "bullish", "up", "شراء", "صاعد", "صعود"].includes(s)) return "long";
  if (["short", "sell", "bearish", "down", "بيع", "هابط", "هبوط"].includes(s)) return "short";
  if (["neutral", "range", "flat", "wait", "محايد", "انتظار", "عرضي"].includes(s)) return "neutral";
  return null;
}

function parseTime(v) {
  if (isNum(v)) return v;
  if (v instanceof Date) return Number.isFinite(v.getTime()) ? v.getTime() : null;
  if (typeof v === "string" && v.trim()) {
    const t = Date.parse(v);
    return Number.isFinite(t) ? t : null;
  }
  return null;
}

// ── بوابات وسم BOS المشتركة (gt-v23): مراجعة أسبوعية + سعر حي ──────────────
// المراجعة المجهولة/المستحقة تحجب وسم «جاهزة تجريبية مراقبة» والتسجيل
// المحلي للذهب وBTC/ETH كبوابة مشتركة مع الخبر والانضباط، بسبب ظاهر.
export function evaluateWeeklyReviewGate(lastReviewedAt, now = Date.now()) {
  const t = parseTime(now), last = parseTime(lastReviewedAt);
  if (t === null || last === null || last > t)
    return { ok: false, status: "unknown", lastReviewedAt: null,
      reason: "المراجعة الأسبوعية غير مؤكدة بعد (مجهولة) — الوسم والتسجيل محجوبان حتى تراجع وتؤكد «راجعت الآن»." };
  const dueAt = last + METHODOLOGY.weeklyReview.intervalDays * 86400e3;
  if (t >= dueAt)
    return { ok: false, status: "due", lastReviewedAt: last, dueAt,
      reason: "المراجعة الأسبوعية مستحقة — الوسم والتسجيل محجوبان حتى تراجع السجل وتؤكد «راجعت الآن»." };
  return { ok: true, status: "current", lastReviewedAt: last, dueAt, reason: "" };
}

// بوابة سعر حي لوسم BOS: تجاوز الدخول >0.5R باتجاه الصفقة أو ضرب
// الوقف/الهدف ينزع الوسم («فاتت/أُبطلت — مراقبة فقط») ولا تسجيل جديد؛
// سجل سُجل بوقته لا يُحذف. سعر حي غائب = تعذّر تحقق، لا وسم.
export function evaluateLivePriceGate(signal, livePrice) {
  const dir = signal?.direction === "long" ? 1 : signal?.direction === "short" ? -1 : 0;
  const entry = signal?.entry, stop = signal?.stop, target = signal?.target;
  const risk = isPos(signal?.risk) ? signal.risk
    : isPos(entry) && isPos(stop) ? Math.abs(entry - stop) : null;
  if (!dir || !isPos(entry) || !isPos(stop) || !isPos(target) || !risk || !isPos(livePrice))
    return { ok: false, status: "unknown", chaseR: null,
      reason: "تعذّر التحقق من السعر الحي مقابل الدخول — مراقبة فقط، لا وسم ولا تسجيل جديد." };
  const chaseR = dir * (livePrice - entry) / risk;
  if (dir === 1 ? livePrice <= stop : livePrice >= stop)
    return { ok: false, status: "invalidated", chaseR,
      reason: "فاتت/أُبطلت — مراقبة فقط: السعر الحي ضرب الوقف قبل أي دخول جديد." };
  if (dir === 1 ? livePrice >= target : livePrice <= target)
    return { ok: false, status: "invalidated", chaseR,
      reason: "فاتت/أُبطلت — مراقبة فقط: السعر الحي بلغ الهدف قبل أي دخول جديد." };
  if (chaseR > 0.5)
    return { ok: false, status: "missed", chaseR,
      reason: `فاتت/أُبطلت — مراقبة فقط: السعر الحي تجاوز الدخول ${chaseR.toFixed(2)}R باتجاه الصفقة (الحد 0.5R) — لا ملاحقة.` };
  return { ok: true, status: "ok", chaseR, reason: "" };
}

// ── ١) بوابة المخاطرة 1–2% ───────────────────────────────────────────────────
// تُرفض >2% أو <=0 أو غير الرقمية. أقل من 1% مسموح (أكثر تحفظًا) مع تنبيه،
// لأن الرفض المطلوب هو تجاوز السقف لا النزول عن النطاق الموصى به.
export function evaluateRiskGate(input = {}) {
  const { riskPct, capital, entry, stop } = input ?? {};
  const reasons = [], warnings = [];
  if (!isNum(riskPct))
    return gate("fail", [reason("RISK_PCT_INVALID", "نسبة المخاطرة غير معطاة أو غير رقمية — لا حجم بلا نسبة مخاطرة معلومة.")],
      { riskPct: null, maxPct: METHODOLOGY.risk.maxPct });
  if (riskPct <= 0)
    reasons.push(reason("RISK_PCT_NOT_POSITIVE", `مخاطرة ${riskPct}% غير صالحة: يجب أن تكون أكبر من صفر.`));
  if (riskPct > METHODOLOGY.risk.maxPct + EPS)
    reasons.push(reason("RISK_PCT_ABOVE_CAP",
      `مخاطرة ${riskPct}% تتجاوز سقف المنهج ${METHODOLOGY.risk.maxPct}% — قلّلها إلى 1% أو 2% كحد أقصى قبل أي دخول.`));
  if (riskPct > 0 && riskPct < METHODOLOGY.risk.recommendedMinPct)
    warnings.push(reason("RISK_PCT_BELOW_RECOMMENDED",
      `مخاطرة ${riskPct}% دون النطاق الموصى به 1–2%: مسموحة وأكثر تحفظًا، لكنها ليست النطاق المعتمد.`));
  if (capital !== undefined && !isPos(capital))
    reasons.push(reason("CAPITAL_INVALID", "رأس المال المعطى غير صالح (يجب أن يكون رقمًا موجبًا)."));
  const hasEntry = entry !== undefined, hasStop = stop !== undefined;
  if (hasEntry !== hasStop)
    reasons.push(reason("SIZING_PRICES_INCOMPLETE", "لحساب الحجم يلزم سعرا الدخول والوقف معًا."));
  else if (hasEntry && (!isPos(entry) || !isPos(stop) || entry === stop))
    reasons.push(reason("SIZING_PRICES_INVALID", "سعرا الدخول والوقف يجب أن يكونا موجبين ومختلفين لحساب الحجم."));

  const out = gate(reasons.length ? "fail" : "pass", reasons,
    { riskPct, maxPct: METHODOLOGY.risk.maxPct, recommendedMinPct: METHODOLOGY.risk.recommendedMinPct });
  out.warnings = warnings;
  if (out.ok && isPos(capital)) {
    out.riskAmount = capital * (riskPct / 100);
    if (hasEntry && hasStop) {
      out.perUnitRisk = Math.abs(entry - stop);
      out.quantity = out.riskAmount / out.perUnitRisk;
      out.notional = out.quantity * entry;
      out.implicitLeverage = out.notional > capital;
      if (out.implicitLeverage)
        out.warnings.push(reason("IMPLICIT_LEVERAGE",
          "قيمة الصفقة تتجاوز رأس المال: رافعة ضمنية — قلّل الحجم أو ابتعد."));
    }
  }
  return out;
}

// ── ٢) خطة الصفقة: وقف قبل الدخول + RR≥2 + أسعار/اتجاه صالحون ──────────────
export function evaluateTradePlan(input = {}) {
  const plan = input ?? {};
  const direction = normalizeDirection(plan.direction);
  const { entry, stop } = plan;
  const targets = Array.isArray(plan.targets) ? plan.targets
    : plan.target !== undefined ? [plan.target] : [];
  const reasons = [], unknowns = [];

  if (direction !== "long" && direction !== "short")
    reasons.push(reason("DIRECTION_INVALID", "الاتجاه يجب أن يكون شراء (long) أو بيعًا (short)."));
  if (!isPos(entry)) reasons.push(reason("ENTRY_INVALID", "سعر الدخول غير معطى أو غير موجب."));
  if (stop === undefined || stop === null)
    reasons.push(reason("STOP_MISSING", "لا وقف محدد — لا صفقة بلا وقف."));
  else if (!isPos(stop)) reasons.push(reason("STOP_INVALID", "سعر الوقف غير موجب أو غير رقمي."));
  if (!targets.length)
    reasons.push(reason("TARGET_MISSING", "لا هدف محدد — لا يمكن التحقق من RR≥2."));
  else if (!targets.every(isPos))
    reasons.push(reason("TARGET_INVALID", "كل هدف يجب أن يكون سعرًا موجبًا."));

  // الوقف قبل الدخول: تأكيد صريح مطلوب؛ غيابه مجهول لا يُعتمد، ونفيه رفض.
  const stopBefore = plan.stopSetBeforeEntry ?? plan.stopBeforeEntry;
  if (stopBefore === false)
    reasons.push(reason("STOP_NOT_SET_BEFORE_ENTRY", "الوقف لم يُحدَّد قبل الدخول — حدّده أولًا ثم فكّر في الدخول."));
  else if (stopBefore !== true)
    unknowns.push(reason("STOP_BEFORE_ENTRY_UNCONFIRMED",
      "غير مؤكد أن الوقف حُدّد قبل الدخول (stopSetBeforeEntry) — لا اعتماد بلا تأكيد."));

  let riskDistance = null, rrByTarget = [], rr = null;
  if ((direction === "long" || direction === "short") && isPos(entry) && isPos(stop)
      && targets.length && targets.every(isPos)) {
    const s = direction === "long" ? 1 : -1;
    if (s * (entry - stop) <= 0)
      reasons.push(reason("STOP_WRONG_SIDE",
        direction === "long" ? "وقف الشراء يجب أن يكون دون الدخول." : "وقف البيع يجب أن يكون فوق الدخول."));
    else {
      riskDistance = Math.abs(entry - stop);
      const ordered = targets.every((t, i) => s * (t - entry) > 0
        && (i === 0 || s * (t - targets[i - 1]) > 0));
      if (!ordered)
        reasons.push(reason("TARGET_WRONG_SIDE_OR_UNORDERED",
          "الأهداف يجب أن تكون في جهة الربح ومرتبة تصاعديًا بعيدًا عن الدخول."));
      else {
        rrByTarget = targets.map((t) => Math.abs(t - entry) / riskDistance);
        // الحكم على أول هدف لا أفضل هدف: هدف بعيد لاحق لا يبرر دخولًا
        // أول خروج/جني جزئي فيه دون 2R (gt-v19).
        rr = rrByTarget[0];
        if (rr < METHODOLOGY.minRiskReward - EPS)
          reasons.push(reason("RR_BELOW_MINIMUM",
            `RR أول هدف ${rr.toFixed(3)} دون الحد ${METHODOLOGY.minRiskReward} — يُرفض ولو كان هدف لاحق أبعد، مهما بدت الإشارة قوية.`));
      }
    }
  }

  const status = reasons.length ? "fail" : unknowns.length ? "unknown" : "pass";
  return gate(status, [...reasons, ...unknowns], {
    direction, entry: isPos(entry) ? entry : null, stop: isPos(stop) ? stop : null,
    targets: [...targets], riskDistance, rr, rrByTarget,
    firstTargetRR: rrByTarget.length ? rrByTarget[0] : null,
    minRiskReward: METHODOLOGY.minRiskReward,
    stopSetBeforeEntry: stopBefore === true ? true : stopBefore === false ? false : null,
  });
}

// ── ٣) توافق الفريمات: اتجاه يومي/4س + دخول 15د من قراءات معطاة ─────────────
// قراءة: "long"/"short"/"neutral" (أو عربي) أو {direction|trend|bias} أو
// {score} ضمن [-100,100] بعتبة minAbsScore (افتراضيًا أي إشارة غير صفرية).
function normalizeReading(reading, minAbsScore) {
  if (reading === undefined || reading === null) return null;
  if (typeof reading === "string") return normalizeDirection(reading);
  if (typeof reading === "object") {
    const d = normalizeDirection(reading.direction ?? reading.trend ?? reading.bias);
    if (d) return d;
    if (isNum(reading.score)) {
      if (reading.score >= minAbsScore && reading.score > 0) return "long";
      if (reading.score <= -minAbsScore && reading.score < 0) return "short";
      return "neutral";
    }
  }
  return null;
}

export function evaluateTimeframeAlignment(input = {}) {
  const tf = input ?? {};
  const minAbsScore = isNum(tf.minAbsScore) && tf.minAbsScore >= 0 ? tf.minAbsScore : 0;
  const readings = {
    daily: normalizeReading(tf.daily ?? tf["1d"] ?? tf.day, minAbsScore),
    h4: normalizeReading(tf.h4 ?? tf["4h"], minAbsScore),
    m15: normalizeReading(tf.m15 ?? tf["15m"] ?? tf.entry15m, minAbsScore),
  };
  const intended = normalizeDirection(tf.direction ?? tf.intendedDirection);
  const reasons = [], warnings = [];
  const htf = [readings.daily, readings.h4].filter((r) => r === "long" || r === "short");
  let bias = null, level = null, status;

  if (readings.daily && readings.h4 && readings.daily !== "neutral"
      && readings.h4 !== "neutral" && readings.daily !== readings.h4) {
    status = "fail"; level = "conflict";
    reasons.push(reason("HTF_CONFLICT", "اليومي و4 ساعات متعاكسان — لا اتجاه كبير واضح، لا دخول عكس أيٍّ منهما."));
  } else if (!htf.length) {
    status = "unknown"; level = "no-bias";
    reasons.push(reason("HTF_BIAS_UNKNOWN",
      "لا اتجاه يومي/4س واضح من القراءات المعطاة (محايد أو غائب) — الاتجاه أولًا ثم الدخول."));
  } else {
    bias = htf[0];
    const full = readings.daily === bias && readings.h4 === bias;
    if (intended && intended !== "neutral" && intended !== bias) {
      status = "fail"; level = "against-bias";
      reasons.push(reason("ENTRY_AGAINST_HTF_BIAS",
        `الدخول المقصود ${intended === "long" ? "شراء" : "بيع"} عكس اتجاه اليومي/4س — ممنوع في المنهج.`));
    } else if (readings.m15 === null || readings.m15 === "neutral") {
      status = "unknown"; level = "awaiting-entry";
      reasons.push(reason("ENTRY_15M_NOT_CONFIRMED",
        "الاتجاه الكبير واضح لكن دخول 15 دقيقة غير مؤكد بعد (محايد أو غائب) — انتظر تأكيده عند مستوى واضح."));
    } else if (readings.m15 !== bias) {
      status = "fail"; level = "entry-conflict";
      reasons.push(reason("ENTRY_15M_AGAINST_BIAS", "قراءة 15 دقيقة عكس اتجاه اليومي/4س — لا دخول."));
    } else {
      status = "pass"; level = full ? "full" : "partial";
      if (!full) warnings.push(reason("HTF_PARTIAL",
        "أحد فريمي الاتجاه (يومي/4س) محايد أو غائب والآخر متوافق مع دخول 15د: توافق جزئي، خفّف الثقة."));
    }
  }
  const out = gate(status, reasons, { bias, intendedDirection: intended, readings, level });
  out.warnings = warnings;
  return out;
}

// ── ٤) فلتر أخبار الفائدة/التضخم/الوظائف الأمريكية من أحداث تقويم معطاة ─────
const NEWS_PATTERNS = [
  ["rate", /\b(fomc|federal funds|interest rate|fed (rate|decision|funds)|rate decision)\b|قرار الفائدة|سعر الفائدة|الفائدة الأمريكية|الاحتياطي الفيدرالي/i],
  ["inflation", /\b(cpi|ppi|pce|inflation|consumer price|producer price)\b|التضخم|أسعار المستهلك|أسعار المنتجين/i],
  ["jobs", /\b(nfp|nonfarm|non-farm|payrolls?|unemployment|jobless claims|initial claims|employment change)\b|الوظائف|البطالة|مطالبات البطالة|الرواتب غير الزراعية/i],
];
const US_RE = /\b(us|usa|u\.s\.|united states|usd)\b|أمريك|الولايات المتحدة|الدولار/i;

export function classifyNewsEvent(event) {
  if (!event || typeof event !== "object") return null;
  const title = String(event.title ?? event.name ?? event.event ?? "");
  const explicit = typeof (event.category ?? event.type) === "string"
    ? (event.category ?? event.type).toLowerCase() : "";
  if (event.decision === false) return null; // اجتماع استراتيجية بلا قرار لا يحجب
  let category = ["rate", "inflation", "jobs"].includes(explicit) ? explicit
    : explicit === "fomc" ? "rate" : explicit === "cpi" ? "inflation" : explicit === "nfp" ? "jobs" : null;
  if (!category) for (const [cat, re] of NEWS_PATTERNS) if (re.test(title)) { category = cat; break; }
  if (!category) return null;

  const countryText = [event.country, event.currency, event.region]
    .filter((v) => typeof v === "string").join(" ");
  const country = countryText ? (US_RE.test(countryText) ? "US" : "non-US") : "unknown";
  const impactRaw = event.impact;
  const impact = typeof impactRaw === "string"
    ? (/high|عالي|مرتفع|red/i.test(impactRaw) ? "high"
      : /medium|متوسط|orange/i.test(impactRaw) ? "medium"
      : /low|منخفض|yellow/i.test(impactRaw) ? "low" : "unknown")
    : isNum(impactRaw) ? (impactRaw >= 3 ? "high" : impactRaw === 2 ? "medium" : "low")
    : "unknown";
  return {
    title: title || category, category, country, impact,
    at: parseTime(event.startsAt ?? event.at ?? event.time ?? event.timestamp ?? event.date ?? event.datetime),
  };
}

export function evaluateNewsFilter(input = {}) {
  const opts = input ?? {};
  const now = parseTime(opts.now);
  const before = opts.beforeMinutes ?? METHODOLOGY.news.beforeMinutes;
  const after = opts.afterMinutes ?? METHODOLOGY.news.afterMinutes;
  const includeMedium = opts.includeMediumImpact === true;
  const checkedAt = parseTime(opts.calendarCheckedAt ?? opts.checkedAt);
  const base = { beforeMinutes: before, afterMinutes: after, blockingEvents: [],
    nextRelevantEvent: null, calendarCheckedAt: checkedAt };

  if (now === null)
    return gate("unknown", [reason("NEWS_NOW_MISSING", "وقت الفحص (now) غير معطى — لا حكم أخبار بلا وقت.")], base);
  if (!isNum(before) || before < 0 || !isNum(after) || after < 0)
    return gate("unknown", [reason("NEWS_WINDOW_INVALID", "نافذة قبل/بعد الخبر يجب أن تكون دقائق غير سالبة.")], base);
  if (!Array.isArray(opts.events))
    return gate("unknown", [reason("NEWS_DATA_MISSING",
      "بيانات التقويم غائبة — حالة الأخبار مجهولة، والمجهول لا يُعتمد كأنه خالٍ من الأخبار.")], base);

  const relevant = [], unreadable = [];
  for (const raw of opts.events) {
    const ev = classifyNewsEvent(raw);
    if (!ev || ev.country === "non-US") continue;
    const highEnough = ev.impact === "high" || ev.impact === "unknown"
      || (includeMedium && ev.impact === "medium");
    if (!highEnough) continue;
    if (ev.at === null) { unreadable.push(ev); continue; }
    relevant.push({
      ...ev,
      windowStart: ev.at - before * 60e3,
      windowEnd: ev.at + after * 60e3,
      minutesToEvent: (ev.at - now) / 60e3,
    });
  }
  relevant.sort((a, b) => a.at - b.at);
  const blocking = relevant.filter((ev) => now >= ev.windowStart && now <= ev.windowEnd);
  const next = relevant.find((ev) => ev.windowEnd >= now) ?? null;
  base.blockingEvents = blocking;
  base.nextRelevantEvent = next;

  if (blocking.length) {
    const ev = blocking[0];
    const catAr = { rate: "فائدة", inflation: "تضخم", jobs: "وظائف" }[ev.category];
    return gate("blocked", [reason("NEWS_WINDOW_ACTIVE",
      `داخل نافذة خبر ${catAr} أمريكي عالي الأثر «${ev.title}» (${before}د قبل / ${after}د بعد) — لا دخول وقت الخبر.`)], base);
  }
  if (unreadable.length)
    return gate("unknown", [reason("NEWS_EVENT_TIME_UNREADABLE",
      "حدث أمريكي ذو صلة بلا وقت قابل للقراءة — لا يمكن إعلان الخلو من الأخبار.")], base);
  // قائمة أحداث بلا تأكيد اكتمال التقويم لا تثبت الخلو؛ التأكيد صريح من المستدعي.
  // calendarCheckedAt وقت فحص فقط لا دليل اكتمال: الخادم يضعه حتى عند
  // فشل مصدر أو نقص أو نسخة قديمة، فاعتباره اكتمالًا يفتح البوابة خطأً.
  const complete = opts.calendarComplete === true;
  if (!complete)
    return gate("unknown", [reason("NEWS_CALENDAR_UNVERIFIED",
      "لم يُؤكَّد اكتمال/فحص التقويم (calendarComplete) — غياب حدث حاجب في قائمة غير موثقة لا يعني الخلو.")], base);
  // حد قدم لفحص التقويم (gt-v23): بلا وقت فحص أو أقدم من 24 ساعة أو
  // مستقبلي = مجهول حاجب، ولو ادّعى الرد الاكتمال.
  if (checkedAt === null || checkedAt > now || now - checkedAt > 24 * 3600e3)
    return gate("unknown", [reason("NEWS_CALENDAR_STALE",
      checkedAt === null
        ? "وقت فحص التقويم غير مؤكد — حالة الأخبار مجهولة حاجبة حتى فحص حديث."
        : "فحص التقويم قديم (أقدم من 24 ساعة) أو مستقبلي — حالة الأخبار مجهولة حاجبة حتى فحص حديث.")], base);
  const out = gate("clear", [], base);
  if (next) out.warnings.push(reason("NEWS_UPCOMING",
    `خبر ذو صلة قادم «${next.title}» بعد ${Math.round(next.minutesToEvent)} دقيقة — خارج النافذة حاليًا.`));
  return out;
}

// ── سجل الصفقات: تطبيع مشترك للانضباط والمراجعة ─────────────────────────────
// يقبل شكل دفتر التطبيق {ts, result} وأسماء بديلة {closedAt, r|resultR|pnlR}.
function normalizeTrades(trades, now) {
  const valid = [];
  let invalid = 0, future = 0;
  for (const t of trades) {
    if (!t || typeof t !== "object") { invalid++; continue; }
    const at = parseTime(t.closedAt ?? t.ts ?? t.time ?? t.at ?? t.date);
    const r = t.r ?? t.resultR ?? t.pnlR ?? t.result;
    if (at === null || !isNum(r)) { invalid++; continue; }
    if (now !== null && at > now) { future++; continue; }
    valid.push({
      at, r,
      openedAt: parseTime(t.openedAt ?? t.entryAt ?? t.openAt),
      symbol: typeof t.symbol === "string" ? t.symbol : null,
      direction: normalizeDirection(t.direction ?? t.dir),
      riskPct: isNum(t.riskPct) ? t.riskPct : null,
      rr: isNum(t.rr) ? t.rr : null,
      // وقف null صريح = مفقود موثّق؛ غياب الحقل أصلًا = مجهول.
      hasStop: "stop" in t ? isPos(t.stop) : null,
      raw: t,
    });
  }
  valid.sort((a, b) => a.at - b.at);
  return { valid, invalid, future };
}

const localDayStart = (ts, offsetMin) => {
  const d = new Date(ts + offsetMin * 60e3);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - offsetMin * 60e3;
};

// ── ٥) منع الانتقام + حد الخسارة اليومي من سجل الصفقات ───────────────────────
export function evaluateDiscipline(input = {}) {
  const opts = input ?? {};
  const now = parseTime(opts.now);
  const trades = opts.trades ?? opts.journal;
  const dailyLossLimitR = opts.dailyLossLimitR ?? METHODOLOGY.discipline.dailyLossLimitR;
  const cooldownMin = opts.revengeCooldownMinutes ?? METHODOLOGY.discipline.revengeCooldownMinutes;
  const maxConsec = opts.maxConsecutiveLosses === undefined
    ? METHODOLOGY.discipline.maxConsecutiveLosses : opts.maxConsecutiveLosses;
  const offset = isNum(opts.utcOffsetMinutes) ? opts.utcOffsetMinutes
    : METHODOLOGY.discipline.utcOffsetMinutes;
  const base = { dailyLossLimitR, revengeCooldownMinutes: cooldownMin, maxConsecutiveLosses: maxConsec };

  if (now === null)
    return gate("unknown", [reason("DISCIPLINE_NOW_MISSING", "وقت الفحص (now) غير معطى — لا حكم انضباط بلا وقت.")], base);
  if (!Array.isArray(trades))
    return gate("unknown", [reason("JOURNAL_MISSING",
      "سجل الصفقات غائب — لا يمكن التحقق من الانتقام أو حد الخسارة اليومي.")], base);
  if (!isPos(dailyLossLimitR) || !isNum(cooldownMin) || cooldownMin < 0
      || (maxConsec !== null && (!Number.isInteger(maxConsec) || maxConsec < 1)))
    return gate("unknown", [reason("DISCIPLINE_CONFIG_INVALID",
      "ضبط الانضباط غير صالح (حد يومي موجب، تهدئة غير سالبة، حد خسائر متتالية صحيح أو null).")], base);

  const { valid, invalid, future } = normalizeTrades(trades, now);
  const dayStart = localDayStart(now, offset);
  const today = valid.filter((t) => t.at >= dayStart);
  let cumulative = 0, worstCumulativeR = 0;
  for (const t of today) { cumulative += t.r; worstCumulativeR = Math.min(worstCumulativeR, cumulative); }
  const todayNetR = cumulative;
  let consecutiveLosses = 0;
  for (let i = valid.length - 1; i >= 0 && valid[i].r < 0; i--) consecutiveLosses++;
  const last = valid.length ? valid[valid.length - 1] : null;
  const cooldownUntil = last && last.r < 0 ? last.at + cooldownMin * 60e3 : null;

  const reasons = [], warnings = [];
  if (invalid) reasons.push(reason("JOURNAL_RECORDS_INVALID", `${invalid} سجلًا غير قابل للقراءة — دفتر تالف لا يُعتمد، أصلحه قبل أي دخول.`));
  if (future) reasons.push(reason("JOURNAL_RECORDS_FUTURE", `${future} سجلًا بتوقيت مستقبلي — دفتر غير موثوق حتى يُصلح.`));
  if (worstCumulativeR <= -dailyLossLimitR + EPS)
    reasons.push(reason("DAILY_LOSS_LIMIT_HIT",
      `بلغت خسارة اليوم حد ${dailyLossLimitR}R (أسوأ تراكمي ${worstCumulativeR.toFixed(2)}R) — توقف اليوم، لا انتقام.`));
  if (maxConsec !== null && consecutiveLosses >= maxConsec
      && last && last.at >= dayStart)
    reasons.push(reason("CONSECUTIVE_LOSSES_STOP",
      `${consecutiveLosses} خسائر متتالية — توقف اليوم وراجع قبل أي صفقة جديدة.`));
  if (cooldownUntil !== null && now < cooldownUntil)
    reasons.push(reason("REVENGE_COOLDOWN",
      `تهدئة ما بعد الخسارة حتى ${new Date(cooldownUntil).toISOString()} (${cooldownMin}د) — الدخول الآن انتقام لا خطة.`));

  const out = gate(reasons.length ? "blocked" : "clear", reasons, {
    ...base, dayStart,
    today: {
      trades: today.length,
      wins: today.filter((t) => t.r > 0).length,
      losses: today.filter((t) => t.r < 0).length,
      netR: todayNetR, worstCumulativeR,
      remainingLossBudgetR: Math.max(0, dailyLossLimitR + Math.min(0, worstCumulativeR)),
    },
    consecutiveLosses,
    lastTrade: last ? { at: last.at, r: last.r, symbol: last.symbol } : null,
    cooldownUntil: cooldownUntil !== null && now < cooldownUntil ? cooldownUntil : null,
    invalidRecords: invalid, futureRecords: future,
  });
  out.warnings = warnings;
  return out;
}

// ── ٦) المراجعة الأسبوعية من سجل الصفقات (نافذة متدحرجة 7 أيام) ─────────────
export function weeklyReview(input = {}) {
  const opts = input ?? {};
  const now = parseTime(opts.now);
  const trades = opts.trades ?? opts.journal;
  const windowDays = isPos(opts.windowDays) ? opts.windowDays : METHODOLOGY.weeklyReview.windowDays;
  const intervalDays = isPos(opts.reviewIntervalDays) ? opts.reviewIntervalDays
    : METHODOLOGY.weeklyReview.intervalDays;
  const cooldownMin = isNum(opts.revengeCooldownMinutes) && opts.revengeCooldownMinutes >= 0
    ? opts.revengeCooldownMinutes : METHODOLOGY.discipline.revengeCooldownMinutes;
  const dailyLossLimitR = isPos(opts.dailyLossLimitR) ? opts.dailyLossLimitR
    : METHODOLOGY.discipline.dailyLossLimitR;
  const offset = isNum(opts.utcOffsetMinutes) ? opts.utcOffsetMinutes
    : METHODOLOGY.discipline.utcOffsetMinutes;

  if (now === null || !Array.isArray(trades)) {
    return {
      status: "unknown", ok: false, windowDays,
      reasons: [reason(now === null ? "REVIEW_NOW_MISSING" : "JOURNAL_MISSING",
        now === null ? "وقت المراجعة (now) غير معطى." : "سجل الصفقات غائب — لا مراجعة بلا سجل.")],
      warnings: [], stats: null, checklist: [], reviewDue: null, reviewState: "unknown", lastReviewedAt: null, nextReviewAt: null,
    };
  }

  const from = now - windowDays * 86400e3;
  const { valid, invalid, future } = normalizeTrades(trades, now);
  const week = valid.filter((t) => t.at >= from && t.at <= now); // نافذة [now-7d, now] شاملة الطرفين
  const wins = week.filter((t) => t.r > 0), losses = week.filter((t) => t.r < 0);
  const totalR = week.reduce((s, t) => s + t.r, 0);
  const grossProfitR = wins.reduce((s, t) => s + t.r, 0);
  const grossLossR = Math.abs(losses.reduce((s, t) => s + t.r, 0));
  let peak = 0, cum = 0, maxDrawdownR = 0, run = 0, maxConsec = 0;
  for (const t of week) {
    cum += t.r; peak = Math.max(peak, cum);
    maxDrawdownR = Math.max(maxDrawdownR, peak - cum);
    run = t.r < 0 ? run + 1 : 0; maxConsec = Math.max(maxConsec, run);
  }
  // انتقام موثّق: فتح صفقة داخل تهدئة خسارة سابقة (يلزم openedAt وإلا مجهول).
  let revengeViolations = 0, revengeCheckable = 0;
  for (let i = 1; i < week.length; i++) {
    if (week[i - 1].r < 0 && week[i].openedAt !== null) {
      revengeCheckable++;
      if (week[i].openedAt - week[i - 1].at < cooldownMin * 60e3) revengeViolations++;
    }
  }
  // أيام كسرت حد الخسارة اليومي تراكميًا داخل النافذة.
  const byDay = new Map();
  for (const t of week) {
    const d = localDayStart(t.at, offset);
    const e = byDay.get(d) ?? { cum: 0, worst: 0 };
    e.cum += t.r; e.worst = Math.min(e.worst, e.cum); byDay.set(d, e);
  }
  const dailyLimitBreaches = [...byDay.values()]
    .filter((e) => e.worst <= -dailyLossLimitR + EPS).length;
  // تدقيق التزام حيث الحقول موجودة فقط؛ غيابها مجهول لا نجاح.
  const riskKnown = week.filter((t) => t.riskPct !== null);
  const riskViolations = riskKnown.filter((t) => t.riskPct <= 0 || t.riskPct > METHODOLOGY.risk.maxPct + EPS).length;
  const rrKnown = week.filter((t) => t.rr !== null);
  const rrViolations = rrKnown.filter((t) => t.rr < METHODOLOGY.minRiskReward - EPS).length;
  const stopKnown = week.filter((t) => t.hasStop !== null);
  const missingStops = stopKnown.filter((t) => !t.hasStop).length;

  const parsedReview = parseTime(opts.lastReviewedAt);
  // تاريخ مستقبلي/غير قابل للقراءة = مجهول، لا مراجعة مؤكدة.
  const lastReviewedAt = parsedReview !== null && parsedReview <= now ? parsedReview : null;
  const reviewDue = lastReviewedAt === null ? null
    : now - lastReviewedAt >= intervalDays * 86400e3;
  const reviewState = reviewDue === null ? "unknown" : reviewDue ? "due" : "current";
  const item = (id, question, status, evidence) => ({ id, question, status, evidence });
  const checklist = [
    item("risk-cap", "هل التزمت بمخاطرة 1–2%؟",
      !riskKnown.length ? "unknown" : riskViolations ? "fail" : "pass",
      riskKnown.length ? `${riskViolations} تجاوزًا من ${riskKnown.length} صفقة موثقة النسبة` : "نسبة المخاطرة غير موثقة في السجل"),
    item("stop-first", "هل كان الوقف محددًا قبل الدخول؟",
      !stopKnown.length ? "unknown" : missingStops ? "fail" : "pass",
      stopKnown.length ? `${missingStops} بلا وقف صالح من ${stopKnown.length}` : "الوقف غير موثق في السجل"),
    item("rr-minimum", "هل كان RR≥2؟",
      !rrKnown.length ? "unknown" : rrViolations ? "fail" : "pass",
      rrKnown.length ? `${rrViolations} دون الحد من ${rrKnown.length}` : "RR غير موثق في السجل"),
    item("no-revenge", "هل انتقمت بعد خسارة؟",
      !revengeCheckable ? "unknown" : revengeViolations ? "fail" : "pass",
      revengeCheckable ? `${revengeViolations} دخولًا داخل التهدئة من ${revengeCheckable} قابلًا للفحص`
        : "لا أوقات فتح موثقة بعد خسائر — غير قابل للفحص"),
    item("daily-limit", "هل احترمت حد الخسارة اليومي؟",
      !week.length ? "unknown" : dailyLimitBreaches ? "fail" : "pass",
      `${dailyLimitBreaches} يومًا كسر حد ${dailyLossLimitR}R`),
    item("review-cadence", "هل راجعت أسبوعيًا؟",
      reviewDue === null ? "unknown" : reviewDue ? "fail" : "pass",
      reviewDue === null ? "تاريخ آخر مراجعة غير مؤكد بعد — المجهول لا يُعتمد" : reviewDue ? "المراجعة مستحقة الآن" : "ضمن الإيقاع الأسبوعي"),
  ];

  const warnings = [];
  if (invalid) warnings.push(reason("JOURNAL_RECORDS_INVALID", `${invalid} سجلًا غير قابل للقراءة أُهمل.`));
  if (future) warnings.push(reason("JOURNAL_RECORDS_FUTURE", `${future} سجلًا مستقبليًا أُهمل.`));
  return {
    status: week.length ? "ready" : "empty",
    ok: week.length > 0,
    windowDays, from, to: now, reviewDue, reviewState, lastReviewedAt,
    nextReviewAt: lastReviewedAt === null ? null : lastReviewedAt + intervalDays * 86400e3,
    reasons: week.length ? [] : [reason("REVIEW_NO_TRADES",
      `لا صفقات مسجلة في آخر ${windowDays} أيام — المراجعة بالأرقام تحتاج سجلًا.`)],
    warnings,
    stats: {
      trades: week.length, wins: wins.length, losses: losses.length,
      breakeven: week.length - wins.length - losses.length,
      winRate: week.length ? (wins.length / week.length) * 100 : null,
      totalR, avgR: week.length ? totalR / week.length : null,
      grossProfitR, grossLossR,
      profitFactor: grossLossR > 0 ? grossProfitR / grossLossR : null,
      bestR: week.length ? Math.max(...week.map((t) => t.r)) : null,
      worstR: week.length ? Math.min(...week.map((t) => t.r)) : null,
      maxDrawdownR, maxConsecutiveLosses: maxConsec,
      revengeViolations, dailyLimitBreaches,
    },
    checklist,
    guidance: "راجع بالأرقام لا بالانطباع، سجّل الدرس، وعدّل قاعدة واحدة فقط كل أسبوع.",
  };
}

// ── استعمال المدارس في خطة: التعليم فقط لا يصنع إشارة ────────────────────────
export function evaluateSchoolUsage(input = {}) {
  const opts = input ?? {};
  const byId = new Map(SCHOOLS.map((s) => [s.id, s]));
  const signalSchools = Array.isArray(opts.signalSchools) ? opts.signalSchools : [];
  const contextSchools = Array.isArray(opts.contextSchools) ? opts.contextSchools : [];
  const used = Array.isArray(opts.schoolsUsed) ? opts.schoolsUsed : [];
  const reasons = [], warnings = [];

  for (const id of [...signalSchools, ...contextSchools, ...used])
    if (!byId.has(id)) reasons.push(reason("SCHOOL_UNKNOWN", `مدرسة غير معروفة في التصنيف: ${String(id)}`));
  for (const id of signalSchools) {
    const s = byId.get(id);
    if (!s) continue;
    if (s.status === "education-only")
      reasons.push(reason("EDUCATION_ONLY_AS_SIGNAL",
        `${s.nameAr} تعليم وسياق فقط هنا — لا يجوز تقديمها إشارة دخول.`));
    else if (id === "smc-ict" && opts.smcScope !== "bos")
      reasons.push(reason("SMC_BEYOND_BOS",
        "من SMC/ICT كسر البنية BOS وحده مختبر؛ بقية مفاهيمها تعليم فقط (حدّد smcScope: \"bos\" إن كان هو المقصود)."));
    else if (id === "fundamental")
      reasons.push(reason("FUNDAMENTAL_AS_SIGNAL",
        "الأساسية سياق وفلتر أخبار، لا إشارة دخول اتجاهية وحدها."));
    else if (id === "price-action" && signalSchools.length === 1)
      warnings.push(reason("PRICE_ACTION_ALONE",
        "برايس أكشن تأكيد عند مستوى مع الاتجاه، لا إشارة وحيدة بلا توافق فريمات."));
  }
  const out = gate(reasons.length ? "fail" : "pass", reasons, {
    signalSchools: [...signalSchools], contextSchools: [...contextSchools],
    schoolsUsed: [...used],
  });
  out.warnings = warnings;
  return out;
}

// ── القرار الموحّد: المنظومة كلها في حكم واحد بأسباب ─────────────────────────
// المدخل: { now, plan:{direction,entry,stop,target(s),riskPct,capital,
//   stopSetBeforeEntry, signalSchools, contextSchools, smcScope},
//   timeframes:{daily,h4,m15}, news:{events,calendarComplete,beforeMinutes,
//   afterMinutes}, journal|trades, discipline:{...}, weekly:{lastReviewedAt,
//   enforce} }
// الحكم: "enter" فقط إن مرّت كل البوابات؛ أي رفض/حظر => "do-not-enter"؛
// أي مجهول بلا رفض => "wait". المراجعة الأسبوعية جزء من الحكم: مجهولها
// أو استحقاقها حاجب انتظار دائمًا، بلا استثناء.
export function evaluateMethodologyDecision(input = {}) {
  const opts = input ?? {};
  const now = parseTime(opts.now);
  const plan = opts.plan ?? {};
  const journal = opts.journal ?? opts.trades;
  const disciplineOpts = opts.discipline ?? {};
  const weeklyOpts = opts.weekly ?? {};

  const gates = {
    risk: evaluateRiskGate({ riskPct: plan.riskPct, capital: plan.capital,
      entry: plan.entry, stop: plan.stop }),
    plan: evaluateTradePlan(plan),
    timeframes: evaluateTimeframeAlignment({
      ...(opts.timeframes ?? {}),
      direction: (opts.timeframes ?? {}).direction ?? plan.direction,
    }),
    news: evaluateNewsFilter({ ...(opts.news ?? {}), now: opts.now }),
    discipline: evaluateDiscipline({ ...disciplineOpts, trades: journal, now: opts.now }),
    schools: evaluateSchoolUsage(plan),
  };
  const review = weeklyReview({ ...weeklyOpts, ...disciplineOpts, trades: journal, now: opts.now });
  const schools = classifySchools();

  const blockers = [], unknowns = [], warnings = [];
  for (const [name, g] of Object.entries(gates)) {
    for (const r of g.reasons)
      (g.status === "unknown" ? unknowns : blockers).push({ gate: name, ...r });
    for (const w of g.warnings) warnings.push({ gate: name, ...w });
  }
  if (review.reviewDue === true) {
    unknowns.push({ gate: "weeklyReview", ...reason("WEEKLY_REVIEW_DUE",
      "المراجعة الأسبوعية مستحقة — راجع السجل بالأرقام وأكّد «راجعت الآن» قبل أي دخول.") });
  } else if (review.reviewDue === null) {
    unknowns.push({ gate: "weeklyReview", ...reason("WEEKLY_REVIEW_UNKNOWN",
      "تاريخ آخر مراجعة أسبوعية غير مؤكد بعد — المجهول لا يُعتمد؛ راجع وأكّد «راجعت الآن» قبل أي دخول.") });
  }
  for (const w of review.warnings) warnings.push({ gate: "weeklyReview", ...w });
  // إقرار يدوي صريح (gt-v23): التقويم الآلي لا يغطي PPI/PCE/مطالبات
  // البطالة/الأرباح؛ بلا إقرار «راجعتها» القرار انتظار والتحذير ظاهر.
  const manualAck = (opts.news ?? {}).manualAck ?? opts.manualNewsAck ?? plan.manualNewsAck;
  if (manualAck !== true) {
    const r = reason("MANUAL_NEWS_ACK_MISSING",
      "لم تُقرّ يدويًا: «راجعت PPI/PCE/مطالبات البطالة/الأرباح» — التقويم الآلي لا يغطيها، فالقرار انتظار حتى تراجعها وتعلّم الإقرار.");
    unknowns.push({ gate: "news", ...r });
    warnings.push({ gate: "news", ...r });
  }

  const decision = blockers.length ? "do-not-enter"
    : unknowns.length ? "wait" : "enter";
  const decisionAr = decision === "enter" ? "مسموح بالدخول وفق المنهج"
    : decision === "wait" ? "انتظر — بيانات/تأكيد ناقص" : "لا تدخل";
  const first = blockers[0] ?? unknowns[0] ?? null;
  return {
    version: METHODOLOGY.version,
    checkedAt: now,
    decision, decisionAr,
    approved: decision === "enter",
    gates, weeklyReview: review, schools,
    blockers, unknowns, warnings,
    reasons: [...blockers, ...unknowns],
    nextAction: decision === "enter"
      ? "كل البوابات مرّت: نفّذ بالحجم المحسوب والوقف المحدد، وسجّل الصفقة في الدفتر."
      : first ? first.message : "انتظر اكتمال البيانات.",
    disclaimer: "قرار انضباط وفق منهج حماية رأس المال، ليس توصية ولا ضمان ربح؛ أي مدرسة لا تضمن النتيجة.",
  };
}
