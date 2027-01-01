// 🎯 قناص فرص الأخبار (gt-v33): بطاقة مراقبة للأخبار عالية التأثير
// المغيّرة للاتجاه فقط، من التقويم الرسمي القائم وحده
// (BLS: CPI/NFP + Federal Reserve: قرار FOMC) عبر loadEconCalendar.
// لكل خبر: نصّه كما ورد في التقويم حرفيًا ومصدره ورابطه إن ورد،
// ووقته بتوقيت مسقط وعدّه التنازلي، وعلى ماذا يؤثر تحديدًا وقناة
// الانتقال، وقوة تأثير نوعية موسومة مع سببها (بلا رقم مخترع)،
// وأصول محددة بالاسم واتجاه محتمل لكل أصل في سيناريو أقوى/أضعف
// وحدوده، ونافذة لا دخول 60د قبل/بعد.
// لا توقعات ولا قيمة فعلية ولا وعد تنبؤ ولا توصية دخول ولا نسبة
// نجاح: التقويم القائم يورد العنوان والموعد والمصدر فقط، فلا نص
// وصفي ولا رقم متوقع/فعلي يُخترع؛ إن ورد وصف في التقويم يُعرض
// حرفيًا، وإن غاب يُصرَّح بغيابه. السيناريوهات مشروطة بالمفاجأة
// (أقوى/أضعف من المتوقع) و«الفرصة» مراقبة بعد الخبر وانقضاء
// النافذة وتأكيد بنية/بوابات. تقويم ناقص/قديم يُعرض بصدق ولا
// تُخترع أحداث؛ PPI/PCE/مطالبات البطالة/الأرباح غير مغطاة آليًا
// وتحتاج مراجعة يدوية.

export const NEWS_SNIPER_WINDOW_MIN = 60;
export const NEWS_SNIPER_TYPES = ["CPI", "NFP", "FOMC"];
// أصول محددة بالاسم: ذهب، أزواج دولار باتجاهيها، كريبتو، مؤشرات أمريكية.
export const NEWS_SNIPER_ASSETS = [
  "الذهب XAU/USD",
  "EUR/USD", "GBP/USD", "AUD/USD", // تهبط عادة مع صعود الدولار
  "USD/JPY", "USD/CHF", "USD/CAD", // تصعد عادة مع صعود الدولار
  "BTC", "ETH",
  "S&P 500", "Nasdaq 100", "Dow Jones",
];
export const NEWS_SNIPER_UNCOVERED_NOTE =
  "غير مغطاة آليًا هنا: PPI وPCE ومطالبات البطالة الأسبوعية وأرباح الشركات — راجعها يدويًا قبل أي قرار؛ غيابها من هذه البطاقة لا يعني غياب أثرها.";
export const NEWS_SNIPER_OPPORTUNITY_RULE =
  "الفرصة هنا تعني مراقبة فقط: بعد صدور الخبر وانقضاء نافذة لا دخول وتأكيد البنية والبوابات — لا دخول وقت الخبر ولا ملاحقة للحركة الأولى.";
export const NEWS_SNIPER_NO_TEXT_NOTE =
  "التقويم القائم لا يورد نصًا وصفيًا ولا قيمة متوقعة أو فعلية لهذا الخبر — المعروض عنوانه وموعدُه ومصدره كما وردت فقط، ولا تُخترع أرقام.";
export const NEWS_SNIPER_IMPACT_NOTE =
  "وسم قوة التأثير نوعي تفسيري مبني على قناة الانتقال، وليس قياسًا رقميًا ولا وعدًا بحجم حركة؛ التقويم نفسه يوسم هذه الأحداث عالية التأثير (high).";

const TITLES = {
  CPI: "التضخم الأمريكي CPI",
  NFP: "الوظائف الأمريكية NFP",
  FOMC: "قرار الفائدة FOMC",
};
const SOURCES = { CPI: "BLS", NFP: "BLS", FOMC: "Federal Reserve" };

// ما هو الخبر تحديدًا، وقوة تأثيره النوعية وسببها، وقناة الانتقال.
const PROFILES = {
  CPI: {
    what: "مؤشر أسعار المستهلك الأمريكي (Consumer Price Index) من مكتب إحصاءات العمل BLS: يقيس تغيّر أسعار سلة سلع وخدمات المستهلك، ويُقرأ عادة بالرقم العام والأساسي (Core) والتغيّر الشهري والسنوي.",
    impactLabel: "عالية جدًا",
    impactReason: "لأنه مقياس التضخم الأقرب لقرار الفائدة: مفاجأته تعيد تسعير توقعات الفائدة مباشرة، فيتحرك الدولار والعوائد والأصول الحساسة لهما معًا.",
    channel: "توقعات الفائدة ← عوائد السندات الأمريكية ← الدولار ← شهية المخاطرة",
    channelDetail: "تضخم أقوى يميل لتأجيل خفض الفائدة أو إبقائها مرتفعة، فترتفع العوائد والدولار احتمالًا ويضغط ذلك على الذهب والأسهم والكريبتو؛ والعكس عند تضخم أضعف.",
  },
  NFP: {
    what: "تقرير الوظائف الأمريكي (Employment Situation) من مكتب إحصاءات العمل BLS: الوظائف غير الزراعية المضافة (NFP) مع معدل البطالة ونمو الأجور ومراجعات الأشهر السابقة في الإصدار نفسه.",
    impactLabel: "عالية",
    impactReason: "لأنه مقياس سوق العمل الأهم لقرار الفائدة، لكن تفسيره مركّب: رقم الوظائف وحده لا يكفي إذ قد تعاكسه البطالة والأجور والمراجعات، فتردّد رد الفعل وارد أكثر من CPI وFOMC.",
    channel: "توقعات الفائدة ← عوائد السندات الأمريكية ← الدولار، مع قناة ثانية: قوة/ضعف الاقتصاد ← شهية المخاطرة والأسهم",
    channelDetail: "وظائف أقوى تميل لإبقاء الفائدة مرتفعة فتدعم العوائد والدولار احتمالًا وتضغط على الذهب والكريبتو، بينما الأسهم تتجاذبها قوة الاقتصاد وكلفة الفائدة؛ والعكس عند وظائف أضعف مع مخاوف تباطؤ.",
  },
  FOMC: {
    what: "قرار لجنة السوق المفتوحة الفيدرالية (FOMC) في مجلس الاحتياطي الفيدرالي بشأن سعر الفائدة على الأموال الفيدرالية، مع بيان السياسة النقدية، وتوقعات الأعضاء الاقتصادية (SEP) عند صدورها، والمؤتمر الصحفي اللاحق.",
    impactLabel: "عالية جدًا",
    impactReason: "لأنه قرار السياسة النقدية نفسه لا مؤشر يغذّيه: يغيّر كلفة المال وتوقعات مسار الفائدة دفعة واحدة، فتتحرك العوائد والدولار وشهية المخاطرة في اللحظة نفسها.",
    channel: "قرار/توقعات الفائدة ← عوائد السندات الأمريكية ← الدولار ← شهية المخاطرة",
    channelDetail: "تشدد أكبر من المتوقع يميل لرفع العوائد والدولار احتمالًا والضغط على الذهب والأسهم والكريبتو؛ وتيسير أكبر من المتوقع يعكس الاتجاه المحتمل — والبيان والمؤتمر قد يعاكسان انطباع القرار الأول.",
  },
};

// اتجاه محتمل لكل أصل بالاسم، مشتق من اتجاه الدولار/العوائد في
// السيناريو: أزواج EUR/USD ونحوها تعاكس الدولار، وUSD/JPY ونحوها
// توافقه. «محتمل» دائمًا، وأسهم NFP مترددة لقناتي الاقتصاد والفائدة.
const ASSET_KINDS = [
  ["الذهب XAU/USD", "gold"],
  ["EUR/USD", "fx-inverse"], ["GBP/USD", "fx-inverse"], ["AUD/USD", "fx-inverse"],
  ["USD/JPY", "fx-direct"], ["USD/CHF", "fx-direct"], ["USD/CAD", "fx-direct"],
  ["BTC", "crypto"], ["ETH", "crypto"],
  ["S&P 500", "index"], ["Nasdaq 100", "index"], ["Dow Jones", "index"],
];
function assetDirections(type, side) {
  const stronger = side === "stronger";
  return ASSET_KINDS.map(([asset, kind]) => {
    let direction;
    if (kind === "index" && type === "NFP") {
      direction = stronger
        ? "متردد محتملًا: قوة الاقتصاد تدعم، وكلفة فائدة أعلى تضغط"
        : "متردد محتملًا: تيسير محتمل يدعم، ومخاوف تباطؤ تضغط";
    } else if (kind === "fx-direct") {
      direction = stronger ? "صعود محتمل مع الدولار" : "هبوط محتمل مع الدولار";
    } else if (kind === "fx-inverse") {
      direction = stronger ? "هبوط محتمل عكس الدولار" : "صعود محتمل عكس الدولار";
    } else if (kind === "gold") {
      direction = stronger
        ? "ضغط/هبوط محتمل مع صعود العوائد والدولار"
        : "دعم/صعود محتمل مع هبوط العوائد والدولار";
    } else if (kind === "crypto") {
      direction = stronger
        ? "ضغط/هبوط محتمل مع تراجع شهية المخاطرة"
        : "دعم/صعود محتمل مع تحسّن شهية المخاطرة";
    } else {
      direction = stronger
        ? "ضغط/هبوط محتمل مع ارتفاع كلفة الفائدة"
        : "دعم/صعود محتمل مع انخفاض كلفة الفائدة";
    }
    return { asset, direction };
  });
}

// سيناريوهات مشروطة بالمفاجأة فقط: اتجاه محتمل للدولار/العوائد
// ولكل أصل محدد، مع حدود صريحة لكل نوع. «قد/محتمل» دائمًا:
// رد الفعل الفعلي رهن بما سعّره السوق مسبقًا وبالتفاصيل المرافقة.
const SCENARIOS = {
  CPI: {
    stronger: {
      label: "تضخم أقوى من المتوقع",
      dollarYields: "قد يدعم توقعات بقاء الفائدة مرتفعة مدة أطول أو تأجيل الخفض، فيميل الدولار وعوائد السندات الأمريكية للصعود المحتمل.",
      assets: "ضغط محتمل على الذهب XAU/USD والأسهم الأمريكية وBTC وETH، وأزواج الدولار قد تميل لصالح الدولار — بدرجات تختلف حسب التسعير المسبق.",
    },
    weaker: {
      label: "تضخم أضعف من المتوقع",
      dollarYields: "قد يدعم توقعات خفض الفائدة أو تيسير أسرع، فيميل الدولار وعوائد السندات الأمريكية للهبوط المحتمل.",
      assets: "دعم محتمل للذهب XAU/USD والأسهم الأمريكية وBTC وETH، وأزواج الدولار قد تميل ضد الدولار — بدرجات تختلف حسب التسعير المسبق.",
    },
    limits: "الحدود: الرقم الأساسي (Core) والتغير الشهري والتفاصيل الداخلية قد تعكس انطباع العنوان، وما سعّره السوق مسبقًا قد يجعل الحركة عكس المفاجأة الظاهرة أو قصيرة العمر؛ لا حجم حركة مؤكد ولا اتجاه مؤكد لأي أصل.",
  },
  NFP: {
    stronger: {
      label: "وظائف أقوى من المتوقع",
      dollarYields: "قد يدعم توقعات بقاء الفائدة مرتفعة مدة أطول، فيميل الدولار وعوائد السندات الأمريكية للصعود المحتمل.",
      assets: "ضغط محتمل على الذهب XAU/USD وBTC وETH، وأزواج الدولار قد تميل لصالح الدولار؛ المؤشرات الأمريكية مترددة محتملًا بين قوة الاقتصاد وكلفة الفائدة.",
    },
    weaker: {
      label: "وظائف أضعف من المتوقع",
      dollarYields: "قد يدعم توقعات خفض الفائدة، فيميل الدولار وعوائد السندات الأمريكية للهبوط المحتمل.",
      assets: "دعم محتمل للذهب XAU/USD وBTC وETH، وأزواج الدولار قد تميل ضد الدولار؛ المؤشرات الأمريكية قد تتردد بين تيسير محتمل ومخاوف تباطؤ.",
    },
    limits: "الحدود: معدل البطالة ونمو الأجور ومراجعات الأشهر السابقة قد تعكس انطباع رقم الوظائف وحده، والحركة الأولى قد تنعكس مع قراءة التفاصيل؛ لا حجم حركة مؤكد ولا اتجاه مؤكد لأي أصل.",
  },
  FOMC: {
    stronger: {
      label: "قرار/لهجة أشد تشددًا من المتوقع",
      dollarYields: "رفع فائدة أو إشارة لتأجيل الخفض أو توقعات فائدة أعلى قد ترفع الدولار وعوائد السندات الأمريكية احتمالًا.",
      assets: "ضغط محتمل على الذهب XAU/USD والأسهم الأمريكية وBTC وETH، وأزواج الدولار قد تميل لصالح الدولار — وحساسية الأسهم والكريبتو هنا غالبًا الأعلى.",
    },
    weaker: {
      label: "قرار/لهجة أكثر تيسيرًا من المتوقع",
      dollarYields: "خفض فائدة أو إشارة لتيسير أسرع أو توقعات فائدة أدنى قد تخفض الدولار وعوائد السندات الأمريكية احتمالًا.",
      assets: "دعم محتمل للذهب XAU/USD والأسهم الأمريكية وBTC وETH، وأزواج الدولار قد تميل ضد الدولار — بدرجات تختلف حسب ما كان مسعّرًا.",
    },
    limits: "الحدود: لا رقم واحد هنا — القرار والبيان وتوقعات الأعضاء (SEP عند صدورها) والمؤتمر الصحفي قد تتعارض، فالحركة الأولى عند القرار قد تنعكس أثناء المؤتمر؛ لا حجم حركة مؤكد ولا اتجاه مؤكد لأي أصل.",
  },
};

export function newsSniperScenario(type) {
  const t = String(type ?? "").toUpperCase();
  const s = SCENARIOS[t], p = PROFILES[t];
  if (!s || !p) return null;
  return {
    type: t,
    what: p.what,
    impactLabel: p.impactLabel,
    impactReason: p.impactReason,
    channel: p.channel,
    channelDetail: p.channelDetail,
    assets: [...NEWS_SNIPER_ASSETS],
    stronger: { ...s.stronger, assetDirections: assetDirections(t, "stronger") },
    weaker: { ...s.weaker, assetDirections: assetDirections(t, "weaker") },
    limits: s.limits,
    conditional: true,
  };
}

// حالة نافذة لا دخول (60د قبل/بعد) مطابقة لبوابة الأخبار القائمة:
// الحجب شامل الطرفين [الحدث-60د ، الحدث+60د].
export function newsSniperWindow(startsAt, now) {
  const at = Number(startsAt), t = Number(now);
  if (!Number.isFinite(at) || !Number.isFinite(t)) return null;
  const windowStart = at - NEWS_SNIPER_WINDOW_MIN * 60e3;
  const windowEnd = at + NEWS_SNIPER_WINDOW_MIN * 60e3;
  const phase = t < windowStart ? "before-window"
    : t < at ? "no-entry-before"
    : t <= windowEnd ? "no-entry-after"
    : "window-ended";
  return {
    phase,
    noEntry: phase === "no-entry-before" || phase === "no-entry-after",
    windowStart,
    windowEnd,
    minutesToEvent: (at - t) / 60e3,
    minutesToWindowStart: (windowStart - t) / 60e3,
    minutesToWindowEnd: (windowEnd - t) / 60e3,
    label: phase === "before-window"
      ? `خارج نافذة لا دخول الآن — تبدأ قبل الحدث بـ${NEWS_SNIPER_WINDOW_MIN} دقيقة`
      : phase === "no-entry-before"
        ? `⛔ داخل نافذة لا دخول (${NEWS_SNIPER_WINDOW_MIN}د قبل الخبر) — لا دخول`
        : phase === "no-entry-after"
          ? `⛔ داخل نافذة لا دخول (${NEWS_SNIPER_WINDOW_MIN}د بعد الخبر) — لا دخول ولا ملاحقة`
          : "انقضت نافذة لا دخول — مراقبة فقط مع تأكيد البنية والبوابات",
  };
}

export function formatNewsCountdown(diffMs) {
  const ms = Number(diffMs);
  if (!Number.isFinite(ms)) return "وقت غير مؤكد";
  if (ms <= 0) return "الآن / صدر";
  const totalMin = Math.ceil(ms / 60e3);
  if (totalMin < 60) return `بعد ${totalMin} دقيقة`;
  const days = Math.floor(totalMin / 1440);
  const hours = Math.floor((totalMin % 1440) / 60);
  const mins = totalMin % 60;
  const parts = [];
  if (days) parts.push(days === 1 ? "يوم" : `${days} أيام`);
  if (hours) parts.push(hours === 1 ? "ساعة" : `${hours} ساعات`);
  if (mins && !days) parts.push(`${mins} دقيقة`);
  return `بعد ${parts.join(" و")}`;
}

function parseCheckedAt(calendar) {
  const v = Number(calendar?.calendarCheckedAt ?? calendar?.fetchedAt);
  return Number.isFinite(v) && v > 0 ? v : null;
}

// نص حرفي من التقويم: يُحفظ كما ورد دون قصّ أو إعادة صياغة،
// والغياب يبقى غيابًا (null) لا يُستبدل بنص مخترع.
function exactText(v) {
  return typeof v === "string" && v.trim() ? v : null;
}
// رابط المصدر إن ورد في التقويم فقط، وبشرط https صالح؛ غير ذلك
// لا رابط يُخترع ولا يُعرض رابط خطر.
function exactHttpsUrl(...vals) {
  for (const v of vals) {
    if (typeof v !== "string" || !v.trim()) continue;
    try {
      const u = new URL(v.trim());
      if (u.protocol === "https:") return u.href;
    } catch { /* رابط غير صالح: يُتجاهل ويُصرَّح بغياب رابط صالح */ }
  }
  return null;
}

// ترشيح نقي: CPI/NFP/FOMC عالية التأثير ذات قرار فقط، قادمة أو
// جارية داخل نافذتها، مميزة بلا تكرار، مرتبة بالأقرب. أي نوع آخر
// (PPI/PCE/مطالبات/أرباح...) أو اجتماع بلا قرار أو أثر غير عالٍ
// يُستبعد؛ وحدث ذو صلة بوقت غير قابل للقراءة يجعل الحالة ناقصة
// بدل ادعاء الاكتمال.
export function buildNewsSniperModel(calendar, now = Date.now(), { limit = 6 } = {}) {
  const t = Number(now);
  const base = {
    status: "missing", complete: false, stale: false, checkedAt: null,
    events: [], unreadable: 0,
    uncoveredNote: NEWS_SNIPER_UNCOVERED_NOTE,
    opportunityRule: NEWS_SNIPER_OPPORTUNITY_RULE,
    impactNote: NEWS_SNIPER_IMPACT_NOTE,
  };
  if (!calendar || typeof calendar !== "object" || !Array.isArray(calendar.events)
      || !Number.isFinite(t))
    return { ...base, statusNote: "التقويم الرسمي غير متاح الآن — حالة الأخبار المؤثرة مجهولة، ولا تُعرض أحداث مخترعة." };

  const checkedAt = parseCheckedAt(calendar);
  // قدم الفحص (>24 ساعة أو مستقبلي أو غائب) أو وسم stale = قديم،
  // بنفس حد بوابة الأخبار القائمة.
  const stale = calendar.stale === true || checkedAt === null
    || checkedAt > t || t - checkedAt > 24 * 3600e3;
  const seen = new Set();
  const events = [];
  let unreadable = 0;
  for (const raw of calendar.events) {
    if (!raw || typeof raw !== "object") continue;
    const type = String(raw.type ?? "").toUpperCase();
    if (!NEWS_SNIPER_TYPES.includes(type)) continue;
    if (raw.decision === false) continue; // اجتماع استراتيجية بلا قرار
    const impact = String(raw.impact ?? "").toLowerCase();
    if (impact !== "high") continue; // عالية التأثير فقط، لا تخمين أثر
    const startsAt = Number(raw.startsAt);
    if (!Number.isFinite(startsAt) || startsAt <= 0) { unreadable++; continue; }
    const key = `${type}:${startsAt}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const window = newsSniperWindow(startsAt, t);
    if (window.phase === "window-ended") continue; // قادمة/جارية فقط
    const titleExact = exactText(raw.title);
    const descriptionExact = exactText(raw.description)
      ?? exactText(raw.summary) ?? exactText(raw.text) ?? exactText(raw.details);
    const sourceExact = exactText(raw.source);
    events.push({
      id: typeof raw.id === "string" && raw.id ? raw.id : key,
      type,
      // title للتوافق: النص الحرفي إن ورد، وإلا تصنيف داخلي عام
      // موسوم في العرض بأنه ليس نص التقويم (titleExact === null).
      title: titleExact ?? TITLES[type],
      titleExact,
      descriptionExact,
      startsAt,
      source: sourceExact ?? SOURCES[type],
      sourceExact,
      sourceUrl: exactHttpsUrl(raw.sourceUrl, raw.url, raw.link),
      sep: raw.sep === true,
      tentative: raw.tentative === true,
      window,
      countdown: formatNewsCountdown(startsAt - t),
      scenario: newsSniperScenario(type),
    });
  }
  events.sort((a, b) => a.startsAt - b.startsAt);
  const complete = calendar.complete === true && !stale && unreadable === 0;
  const status = stale ? "stale" : complete ? "ok" : "incomplete";
  return {
    ...base,
    status,
    complete,
    stale,
    checkedAt,
    unreadable,
    events: events.slice(0, Math.max(0, limit)),
    statusNote: status === "ok"
      ? "من التقويم الرسمي القائم (BLS + Federal Reserve) — CPI وNFP وقرار FOMC فقط."
      : status === "stale"
        ? "⚠️ التقويم المعروض قديم أو وقت فحصه غير مؤكد — قد يفوت حدث مؤثر؛ لا تعتمد غياب حدث هنا، وراجع المصدر الرسمي يدويًا."
        : "⚠️ التقويم غير مكتمل التأكيد — قد يفوت حدث مؤثر؛ المعروض ما ورد في التقويم فقط، ولا تُخترع أحداث.",
  };
}

const escDefault = (s) => String(s ?? "").replace(/[&<>\"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const muscatFmt = new Intl.DateTimeFormat("ar-OM-u-nu-latn", {
  timeZone: "Asia/Muscat", weekday: "long", day: "numeric", month: "short",
  hour: "2-digit", minute: "2-digit", hour12: true,
});

// HTML البطاقة (داخل <article class="card">) — نقي وقابل للاختبار.
// esc/fmtDate قابلان للحقن من app.js لتوحيد الهروب والتنسيق.
export function newsSniperHTML(calendar, now = Date.now(), { esc = escDefault, fmtDate = null } = {}) {
  const model = buildNewsSniperModel(calendar, now);
  const fmt = typeof fmtDate === "function"
    ? fmtDate : (ts) => muscatFmt.format(ts);
  const head = `<header class="card-head wrap"><h2>🎯 قناص فرص الأخبار</h2>`
    + `<span class="src">CPI · NFP · FOMC فقط — BLS + Federal Reserve</span></header>`
    + `<p class="muted small">${esc(model.statusNote)} `
    + `أخبار عالية التأثير قد تغيّر الاتجاه، بسيناريوهات مشروطة بالمفاجأة فقط — لا تنبؤ ولا توصية دخول.</p>`
    + `<p class="muted small">${esc(model.impactNote)}</p>`;
  const foot = `<p class="muted small">${esc(model.opportunityRule)}</p>`
    + `<p class="muted small">⚠️ ${esc(model.uncoveredNote)}</p>`;
  if (!model.events.length)
    return head
      + `<p class="muted">لا حدث قادم/جارٍ من CPI/NFP/FOMC في التقويم المتاح حاليًا`
      + `${model.status === "ok" ? "" : " — ومع حالة التقويم أعلاه لا يُعدّ هذا إثبات خلو من خبر مؤثر"}.</p>`
      + foot;
  const dirList = (side) => `<ul class="muted small">`
    + side.assetDirections.map((d) =>
      `<li><span class="num">${esc(d.asset)}</span>: ${esc(d.direction)}</li>`).join("")
    + `</ul>`;
  const rows = model.events.map((e) => {
    const s = e.scenario;
    const badge = e.window.noEntry
      ? `<span class="badge down">⛔ لا دخول الآن</span>`
      : `<span class="badge gold">مراقبة</span>`;
    const titleLine = e.titleExact
      ? `نص الخبر كما ورد في التقويم: «${esc(e.titleExact)}»`
      : `⚠️ عنوان الخبر غير وارد في التقويم — «${esc(e.title)}» تصنيف داخلي عام لا نص رسمي.`;
    const descLine = e.descriptionExact
      ? `<p class="muted small">النص الوصفي كما ورد في التقويم: «${esc(e.descriptionExact)}»</p>`
      : `<p class="muted small">${esc(NEWS_SNIPER_NO_TEXT_NOTE)}</p>`;
    const sourceLine = e.sourceExact
      ? `المصدر كما ورد في التقويم: ${esc(e.sourceExact)}`
      : `⚠️ المصدر غير وارد في التقويم — ${esc(e.source)} تصنيف داخلي عام.`;
    const linkLine = e.sourceUrl
      ? ` · <a class="touch-link" href="${esc(e.sourceUrl)}" target="_blank" rel="noopener noreferrer">رابط المصدر الرسمي</a>`
      : ` · رابط المصدر غير وارد في التقويم.`;
    const flags = [
      e.sep ? "تصدر معه توقعات الأعضاء الاقتصادية (SEP) وفق التقويم" : "",
      e.tentative ? "الموعد مجدول في التقويم وقابل للتأكيد من المصدر" : "",
    ].filter(Boolean).join(" · ");
    return `<article class="news-sniper-event">`
      + `<h3>${esc(e.title)} ${badge}</h3>`
      + `<p class="muted small">${titleLine}</p>`
      + descLine
      + `<p class="muted small">${sourceLine}${linkLine}</p>`
      + `<p class="muted small">الوقت: <span class="num">${esc(fmt(e.startsAt))}</span> بتوقيت مسقط`
      + ` · العد التنازلي: <b>${esc(e.countdown)}</b>${flags ? ` · ${esc(flags)}` : ""}</p>`
      + `<p class="muted small"><b>قوة التأثير: ${esc(s.impactLabel)}</b> — ${esc(s.impactReason)}</p>`
      + `<p class="muted small"><b>على ماذا يؤثر تحديدًا:</b> ${esc(s.what)}</p>`
      + `<p class="muted small"><b>قناة الانتقال:</b> ${esc(s.channel)}. ${esc(s.channelDetail)}</p>`
      + `<p class="muted small">${esc(e.window.label)}`
      + ` (نافذة لا دخول ${NEWS_SNIPER_WINDOW_MIN}د قبل و${NEWS_SNIPER_WINDOW_MIN}د بعد:`
      + ` <span class="num">${esc(fmt(e.window.windowStart))}</span>`
      + ` إلى <span class="num">${esc(fmt(e.window.windowEnd))}</span> مسقط).</p>`
      + `<p class="muted small">الأصول المتأثرة تحديدًا: <span class="num">${esc(s.assets.join(" · "))}</span>.</p>`
      + `<p class="muted small"><b>إن جاء أقوى من المتوقع</b> (${esc(s.stronger.label)}): `
      + `${esc(s.stronger.dollarYields)} ${esc(s.stronger.assets)} الاتجاه المحتمل لكل أصل:</p>`
      + dirList(s.stronger)
      + `<p class="muted small"><b>إن جاء أضعف من المتوقع</b> (${esc(s.weaker.label)}): `
      + `${esc(s.weaker.dollarYields)} ${esc(s.weaker.assets)} الاتجاه المحتمل لكل أصل:</p>`
      + dirList(s.weaker)
      + `<p class="muted small">${esc(s.limits)}</p>`
      + `</article>`;
  }).join("");
  return head + rows + foot;
}
