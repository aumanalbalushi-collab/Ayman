// 🏦 البنوك والمؤسسات والترند (gt-v33): منظومة سياق واحدة داخل
// المحلل تجمع ما هو قائم فقط: /api/market?kind=cot وkind=context
// وkind=bls والتقويم الرسمي loadEconCalendar (CPI/NFP/FOMC).
// بنوك مركزية (BIS/ECB/Fed/NYFed) + تمركز مؤسسات COT + سيولة
// (TGA/ONRRP/SOMA) + ضغط (OFR/CISS) + ترندات سياقية (مشاعر BTC،
// منحنى عوائد، فروق سياسة، تمركز COT) وخلاصة نظام السوق واتساق
// المؤسسات مع الترند وأثره المحتمل في الذهب وأزواج الدولار
// وBTC/ETH والأسهم. سياق يؤكد/يحذر فقط: لا يغير درجة المحلل
// الفني ولا وسم BOS ولا قرار المنهج ولا يصنع إشارة، ولا وعد تنبؤ.
// كل قيمة بمصدرها وتاريخها وقدمها؛ الجزئي/المتعذر/القديم موسوم،
// ولا أرقام مخترعة عند غياب المصدر.

export const INSTITUTIONS_TITLE = "🏦 البنوك والمؤسسات والترند";
export const INSTITUTIONS_REFRESH_MS = 300e3; // كل 5 دقائق بلا إغراق
export const INSTITUTIONS_CONTEXT_ONLY =
  "سياق يؤكد أو يحذر فقط: لا يغير درجة المحلل الفني ولا وسم BOS ولا قرار المنهج، ولا يصنع إشارة دخول ولا يعد بتنبؤ.";
export const INSTITUTIONS_COVERAGE_NOTE =
  "المصادر القائمة فقط: CFTC COT وBLS وسياق السوق (BIS/ECB/Federal Reserve/NY Fed/Treasury FiscalData/OFR/Alternative.me) والتقويم الرسمي CPI/NFP/FOMC — لا PPI ولا PCE ولا مطالبات بطالة ولا أرباح آليًا، فراجعها يدويًا.";

const num = (v) => (v == null || String(v).trim?.() === "" || !Number.isFinite(Number(v))
  ? null : Number(v));
const DAY = 864e5;

// قدم التاريخ بالأيام من تاريخ المشاهدة نفسه؛ تاريخ تالف/مستقبلي
// بعيد = null صريح لا «حديث» مخترع.
export function ageDaysOf(date, now = Date.now()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(date || "").slice(0, 10));
  if (!m || !Number.isFinite(Number(now))) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  if (new Date(t).toISOString().slice(0, 10) !== m[0]) return null;
  const age = Math.floor((Number(now) - t) / DAY);
  return age < -1 ? null : Math.max(0, age);
}
const isoOfTs = (ts) => {
  const t = num(ts);
  return t != null && t > 0 ? new Date(t).toISOString().slice(0, 10) : null;
};
const signed = (v, digits = 2) => {
  const n = num(v);
  return n == null ? "—" : `${n > 0 ? "+" : ""}${n.toFixed(digits)}`;
};
const money = (v) => {
  const n = num(v);
  if (n == null) return "—";
  const a = Math.abs(n);
  const body = a >= 1e12 ? `${(a / 1e12).toFixed(3)} تريليون $`
    : a >= 1e9 ? `${(a / 1e9).toFixed(1)} مليار $`
    : `${Math.round(a).toLocaleString("en-US")} $`;
  return `${n < 0 ? "−" : ""}${body}`;
};
const signedMoney = (v) => {
  const n = num(v);
  return n == null ? "—" : `${n > 0 ? "+" : ""}${money(n)}`;
};

// صف قيمة واحد: لا قيمة بلا مصدر وتاريخ وقدم (أو تصريح بغيابها).
function row(label, valueText, { date = null, source = "", stale = false,
  ageDays = null, note = "", now = Date.now() } = {}) {
  const age = ageDays != null && Number.isFinite(Number(ageDays))
    ? Math.max(0, Math.round(Number(ageDays))) : ageDaysOf(date, now);
  return { label: String(label || ""), valueText: String(valueText ?? "—"),
    date: date ? String(date).slice(0, 10) : null, source: String(source || ""),
    stale: !!stale, ageDays: age, note: String(note || "") };
}

const COT_ORDER = ["XAU/USD", "EUR/USD", "GBP/USD", "USD/JPY", "USD/CHF",
  "AUD/USD", "USD/CAD", "NZD/USD", "BTC", "ETH", "S&P 500", "Nasdaq-100",
  "DJIA", "VIX"];
// ترشيح COT: رموز معروفة، أرقام منتهية، تاريخ تقرير صالح، بلا تكرار.
export function filterCotItems(items) {
  if (!Array.isArray(items)) return [];
  const seen = new Set(), out = [];
  for (const i of items) {
    const sym = String(i?.symbol || "");
    if (!COT_ORDER.includes(sym) || seen.has(sym)) continue;
    if (num(i.net) == null || num(i.netPctOi) == null) continue;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(i.reportDate || ""))) continue;
    seen.add(sym); out.push(i);
  }
  return out.sort((a, b) => COT_ORDER.indexOf(a.symbol) - COT_ORDER.indexOf(b.symbol));
}
const BLS_IDS = ["cpi", "unemployment", "payrolls"];
export function filterBlsItems(items) {
  if (!Array.isArray(items)) return [];
  const seen = new Set(), out = [];
  for (const i of items) {
    if (!BLS_IDS.includes(i?.id) || seen.has(i.id)) continue;
    if (!/^\d{4}-\d{2}$/.test(String(i.period || ""))) continue;
    seen.add(i.id); out.push(i); // value قد يكون null صريحًا: يُعرض «—» لا يُخترع
  }
  return out.sort((a, b) => BLS_IDS.indexOf(a.id) - BLS_IDS.indexOf(b.id));
}
// أحداث التقويم الرسمي المؤثرة فقط، القادمة أو الجارية داخل نافذتها.
export function filterCalendarEvents(events, now = Date.now(), limit = 3) {
  if (!Array.isArray(events) || !Number.isFinite(Number(now))) return [];
  const seen = new Set(), out = [];
  for (const e of events) {
    const type = String(e?.type || "").toUpperCase();
    const at = num(e?.startsAt);
    if (!["CPI", "NFP", "FOMC"].includes(type) || at == null) continue;
    if (e.decision === false) continue;
    if (e.impact && String(e.impact).toLowerCase() !== "high") continue;
    if (at < Number(now) - 60 * 60e3) continue; // انتهت نافذة لا دخول
    const key = `${type}:${at}`;
    if (seen.has(key)) continue;
    seen.add(key); out.push({ ...e, type, startsAt: at });
  }
  return out.sort((a, b) => a.startsAt - b.startsAt).slice(0, Math.max(0, limit));
}

const srcOf = (ctx, key) => {
  const s = ctx?.sources?.[key];
  return s && typeof s === "object" ? s : null;
};
const avail = (s) => !!s?.available;

// ── الخلاصة النقية: نظام السوق واتساق المؤسسات مع الترند ──
// عتبات وصفية داخلية معلنة (ليست رسمية من أي مصدر): تُبنى فقط من
// قيم متاحة فعلًا، وغياب مدخل = لا صوت له في الخلاصة.
export function summarizeInstitutions({ cotItems = [], blsItems = [], ctx = null } = {}) {
  const signals = [];
  const push = (key, side, score, basis) => {
    if (score) signals.push({ key, side, score, basis });
  };
  const tga = srcOf(ctx, "tga"), rrp = srcOf(ctx, "onRrp"), soma = srcOf(ctx, "soma");
  const ofr = srcOf(ctx, "ofrFsi"), ecbS = srcOf(ctx, "ecbStress");
  const bis = srcOf(ctx, "bisPolicy"), tr = srcOf(ctx, "treasury");
  const fg = srcOf(ctx, "fearGreed");
  // السيولة: هبوط TGA يضيف احتياطيات، هبوط ON RRP يعوّض السحب،
  // صعود SOMA يضيف وهبوطه (QT) يسحب — إشارات اتجاه لا مستويات.
  let liquidityScore = 0, liquidityInputs = 0;
  const liq = (change, label, date) => {
    const c = num(change);
    if (c == null || c === 0) return;
    liquidityInputs++;
    const s = c < 0 ? 1 : -1;
    liquidityScore += s;
    push("liquidity", "institutions", s,
      `${label} ${signedMoney(c)} حتى ${date || "—"} (${s > 0 ? "يضيف/يعوّض سيولة" : "يسحب سيولة"})`);
  };
  if (avail(tga)) liq(tga.weekChangeMillions != null
    ? Number(tga.weekChangeMillions) * 1e6 : null, "تغير TGA أسبوعيًا", tga.date);
  if (avail(rrp)) liq(rrp.weekChange, "تغير ON RRP أسبوعيًا", rrp.date);
  if (avail(soma)) { // SOMA عكس TGA/RRP: صعوده إضافة
    const c = num(soma.monthChange);
    if (c != null && c !== 0) {
      liquidityInputs++;
      const s = c > 0 ? 1 : -1;
      liquidityScore += s;
      push("liquidity", "institutions", s,
        `تغير SOMA شهريًا ${signedMoney(c)} حتى ${soma.date || "—"} (${s > 0 ? "يضيف سيولة" : "يسحب سيولة QT"})`);
    }
  }
  const liquidity = !liquidityInputs ? "غير مؤكدة (لا مدخلات سيولة متاحة)"
    : liquidityScore >= 2 ? "ميسّرة نسبيًا"
    : liquidityScore <= -2 ? "مقيّدة/ساحبة"
    : "مختلطة";
  // الضغط: OFR فوق الصفر أعلى من متوسطه التاريخي، وCISS 0–1.
  let stressScore = 0, stressInputs = 0;
  if (avail(ofr) && num(ofr.value) != null) {
    stressInputs++;
    if (Number(ofr.value) > 0) stressScore++;
    if (Number(ofr.value) > 1) stressScore++;
    if (num(ofr.weekChange) > 0) stressScore++;
    push("stress", "institutions", Number(ofr.value) > 0 ? -1 : 1,
      `OFR FSI ${signed(ofr.value)} بتاريخ ${ofr.date || "—"} (${Number(ofr.value) > 0 ? "ضغط فوق المتوسط" : "أهدأ من المتوسط"})`);
  }
  for (const [k, label] of [["unitedStates", "CISS أمريكا"], ["euroArea", "CISS منطقة اليورو"]]) {
    const v = ecbS?.stress?.[k];
    if (avail(ecbS) && num(v?.value) != null) {
      stressInputs++;
      if (Number(v.value) >= 0.3) stressScore++;
      push("stress", "institutions", Number(v.value) >= 0.3 ? -1 : 1,
        `${label} ${signed(v.value, 3)} بتاريخ ${v.date || "—"}`);
    }
  }
  const stress = !stressInputs ? "غير مؤكد (لا مدخلات ضغط متاحة)"
    : stressScore >= 3 ? "مرتفع/متصاعد"
    : stressScore >= 1 ? "فوق الهدوء"
    : "هادئ نسبيًا";
  // الدولار: فروق سياسة BIS (USD أعلى = دعم حمل) + عائد حقيقي + CPI.
  let dollarScore = 0, dollarInputs = 0;
  const spreads = (avail(bis) && !bis.stale && Array.isArray(bis.items) ? bis.items : [])
    .filter((i) => i.currency !== "USD" && num(i.spreadVsUsd) != null)
    .map((i) => Number(i.spreadVsUsd));
  if (spreads.length >= 3) {
    dollarInputs++;
    const avg = spreads.reduce((a, b) => a + b, 0) / spreads.length;
    const s = avg <= -1 ? 1 : avg >= 1 ? -1 : 0;
    dollarScore += s;
    push("dollar", "institutions", s,
      `متوسط فرق سياسة العملات مقابل USD محسوب ${signed(avg)} نقطة مئوية من ${spreads.length} عملات BIS`);
  }
  if (avail(tr) && num(tr.real10) != null) {
    dollarInputs++;
    const s = Number(tr.real10) >= 2 ? 1 : Number(tr.real10) < 0.5 ? -1 : 0;
    dollarScore += s;
    push("dollar", "institutions", s,
      `العائد الحقيقي 10Y ${signed(tr.real10)}% بتاريخ ${tr.realDate || "—"}`);
  }
  const cpi = blsItems.find((i) => i.id === "cpi" && num(i.value) != null);
  if (cpi) {
    dollarInputs++;
    const s = Number(cpi.value) >= 3 ? 1 : Number(cpi.value) < 2 ? -1 : 0;
    dollarScore += s;
    push("dollar", "institutions", s,
      `CPI السنوي ${signed(cpi.value, 1)}% لفترة ${cpi.period} (BLS)`);
  }
  const dollar = !dollarInputs ? "غير مؤكد (لا مدخلات دولار متاحة)"
    : dollarScore >= 2 ? "مدعوم بالفروق/العوائد"
    : dollarScore <= -2 ? "مضغوط بالفروق/العوائد"
    : "مختلط";
  // الترندات: مشاعر BTC + تمركز COT للأسهم/BTC + ميل المنحنى.
  let trendScore = 0, trendInputs = 0;
  if (avail(fg) && num(fg.value) != null) {
    trendInputs++;
    const s = Number(fg.value) >= 55 ? 1 : Number(fg.value) <= 45 ? -1 : 0;
    trendScore += s;
    push("trend", "trends", s,
      `مشاعر BTC ${Math.round(Number(fg.value))}/100 بتاريخ ${fg.asOf || "—"}`);
  }
  for (const sym of ["S&P 500", "Nasdaq-100", "BTC"]) {
    const i = cotItems.find((x) => x.symbol === sym);
    if (i && num(i.netPctOi) != null && Number(i.netPctOi) !== 0) {
      trendInputs++;
      const s = Number(i.netPctOi) > 0 ? 1 : -1;
      trendScore += s;
      push("trend", "trends", s,
        `صافي COT ${sym} ${signed(i.netPctOi, 1)}% من الاهتمام المفتوح بتقرير ${i.reportDate}`);
    }
  }
  if (avail(tr) && num(tr.spread2s10s) != null) {
    trendInputs++;
    const s = Number(tr.spread2s10s) < 0 ? -1 : 0;
    trendScore += s;
    push("trend", "trends", s,
      `فارق 10Y-2Y محسوب ${signed(tr.spread2s10s)}% بتاريخ ${tr.nominalDate || tr.date || "—"}${s ? " (منحنى مقلوب: حذر)" : ""}`);
  }
  const instScore = liquidityScore
    + (stressInputs ? (stressScore >= 3 ? -2 : stressScore >= 1 ? -1 : 1) : 0)
    + (dollarScore > 0 ? -1 : dollarScore < 0 ? 1 : 0);
  const consistency = !signals.length ? "غير مؤكد — لا مدخلات كافية"
    : instScore === 0 || trendScore === 0 ? "مختلط/محايد — لا اتساق واضح"
    : Math.sign(instScore) === Math.sign(trendScore)
      ? "متسق — المؤسسات والترند في الاتجاه نفسه وصفيًا"
      : "متعارض — المؤسسات عكس الترند، فالحذر أولى من المطاردة";
  const goldCot = cotItems.find((x) => x.symbol === "XAU/USD");
  const crowded = goldCot && num(goldCot.percentile) != null
    && (Number(goldCot.percentile) >= 85 || Number(goldCot.percentile) <= 15)
    ? ` تمركز ذهب COT عند النسبة المئوية التاريخية ${Math.round(Number(goldCot.percentile))}% (تقرير ${goldCot.reportDate}) — ازدحام يستحق الحذر من الانعكاس المفاجئ.` : "";
  const assetNotes = [
    `الذهب: ${dollarScore > 0 || (avail(tr) && Number(tr.real10) >= 2)
      ? "دولار/عائد حقيقي مرتفع ضغط عادة على الذهب ما لم يشتد طلب الملاذ"
      : dollarScore < 0 ? "دولار مضغوط/عائد حقيقي منخفض دعم عادة للذهب"
      : "لا ضغط أو دعم حاسم من الدولار والعائد الحقيقي في المدخلات المتاحة"}.${crowded}`,
    `أزواج الدولار: ${dollar === "مختلط" || dollar.startsWith("غير")
      ? "فروق السياسة لا تعطي أفضلية حاسمة للدولار أو ضده — الزوج بزوج حسب فرقه في بطاقة BIS"
      : `نظام الدولار «${dollar}» يميل وصفيًا ${dollarScore > 0 ? "لصالح الدولار مقابل العملات الأقل فائدة" : "ضد الدولار مقابل العملات الأعلى فائدة"}، وفروق كل عملة في بطاقة BIS`}.`,
    `BTC/ETH: ${stressScore >= 3 ? "ضغط مالي مرتفع عادة عدوّ للأصول عالية المخاطرة"
      : liquidityScore >= 2 ? "سيولة ميسّرة نسبيًا بيئة ألطف تاريخيًا للأصول عالية المخاطرة"
      : liquidityScore <= -2 ? "سيولة ساحبة بيئة أصعب عادة على BTC/ETH"
      : "لا بيئة سيولة/ضغط حاسمة"}${avail(fg) && num(fg.value) != null
      ? `، ومشاعر BTC ${Math.round(Number(fg.value))}/100 (${fg.asOf || "—"}) وصف لا توقيت` : ""}.`,
    `الأسهم الأمريكية: ${stressScore >= 3 ? "ضغط مرتفع يحذر من مطاردة الصعود"
      : trendScore > 0 && stressScore <= 1 ? "تمركز COT ومشاعر إيجابية وصفيًا مع ضغط محدود"
      : trendScore < 0 ? "تمركز/ترند حذر وصفيًا" : "صورة مختلطة"} — وكل ذلك مشروط بما سعّره السوق وبأرباح الشركات غير المغطاة آليًا هنا.`,
  ];
  return { liquidity, liquidityScore, liquidityInputs, stress, stressScore,
    stressInputs, dollar, dollarScore, dollarInputs, trendScore, trendInputs,
    instScore, consistency, assetNotes, signals,
    headline: `نظام السوق: سيولة ${liquidity} · ضغط ${stress} · دولار ${dollar} — ${consistency}.` };
}

// ── نموذج البطاقة الكامل من الردود القائمة فقط ──
export function buildInstitutionsModel(input = {}, now = Date.now()) {
  const cot = input.cot || null, ctx = input.context || null;
  const bls = input.bls || null, cal = input.calendar || null;
  const cotItems = cot?.available ? filterCotItems(cot.items) : [];
  const blsItems = bls?.available ? filterBlsItems(bls.items) : [];
  const nextEvents = filterCalendarEvents(cal?.events, now);
  const groups = { centralBanks: [], institutions: [], liquidity: [],
    stress: [], trends: [] };
  const missing = [], staleLabels = [];
  const add = (group, r) => {
    groups[group].push(r);
    if (r.stale) staleLabels.push(r.label);
  };
  const miss = (label, reason) => missing.push(
    reason ? `${label}: ${reason}` : label);
  // بنوك مركزية: BIS + ECB (فائدة ومرجعيات) + NYFed + Fed RSS
  const bis = srcOf(ctx, "bisPolicy");
  if (avail(bis) && Array.isArray(bis.items) && bis.items.length) {
    for (const i of bis.items) {
      if (num(i.value) == null) continue;
      add("centralBanks", row(`سعر سياسة ${i.currency}`,
        `${signed(i.value)}%${num(i.spreadVsUsd) != null
          ? ` · فرق محسوب مقابل USD ${signed(i.spreadVsUsd)} نقطة مئوية` : ""}`,
        { date: i.date, source: bis.source, stale: bis.stale || i.stale, ageDays: bis.ageDays, now }));
    }
    if (bis.items.length < 8)
      miss("أسعار سياسة BIS جزئية", `متاح ${bis.items.length} من 8 عملات`);
  } else miss("أسعار سياسة BIS", bis?.reason || ctx?.reason);
  const ecbS = srcOf(ctx, "ecbStress");
  if (avail(ecbS) && ecbS.rates) {
    for (const [k, label] of [["deposit", "فائدة إيداع ECB"],
      ["mainRefinancing", "إعادة تمويل ECB"], ["marginalLending", "إقراض حدّي ECB"],
      ["estr", "€STR"]]) {
      const v = ecbS.rates[k];
      if (num(v?.value) == null) { miss(label); continue; }
      add("centralBanks", row(label, `${signed(v.value)}%`,
        { date: v.date, source: ecbS.source, stale: v.stale,
          ageDays: v.ageDays, now }));
    }
  } else miss("أسعار فائدة ECB و€STR", ecbS?.reason);
  const ny = srcOf(ctx, "nyfed");
  if (avail(ny)) {
    for (const [k, label] of [["effr", "EFFR — NY Fed"], ["sofr", "SOFR — NY Fed"]]) {
      const v = ny[k];
      if (num(v?.value) == null) { miss(label); continue; }
      add("centralBanks", row(label,
        `${signed(v.value)}%${k === "effr" && num(v.targetFrom) != null && num(v.targetTo) != null
          ? ` (نطاق الهدف ${signed(v.targetFrom)}–${signed(v.targetTo)}%)` : ""}`,
        { date: v.date, source: ny.source, stale: v.stale, ageDays: v.ageDays, now }));
    }
  } else miss("EFFR/SOFR — NY Fed", ny?.reason);
  const ecb = srcOf(ctx, "ecb");
  if (avail(ecb) && Array.isArray(ecb.items)) {
    for (const i of ecb.items) {
      if (num(i.value) == null) continue;
      add("centralBanks", row(`مرجع ECB: 1 EUR = ${i.currency}`,
        `${i.value}${num(i.changePct) != null ? ` · تغير محسوب ${signed(i.changePct)}% مقابل ${i.prevDate || "—"}` : ""}`,
        { date: i.date, source: ecb.source, stale: i.stale, ageDays: i.ageDays,
          note: "سعر مرجعي يومي لا سعر تنفيذ", now }));
    }
  } else miss("مرجعيات ECB", ecb?.reason);
  const fed = srcOf(ctx, "fedRss");
  if (avail(fed) && Array.isArray(fed.items) && fed.items.length) {
    for (const i of fed.items.slice(0, 2)) {
      add("centralBanks", row("بيان سياسة نقدية — Federal Reserve",
        String(i.title || "—"),
        { date: isoOfTs(i.publishedAt), source: fed.source, now }));
    }
  } else miss("بيانات Federal Reserve", fed?.reason);
  // مؤسسات: تمركز COT
  if (cotItems.length) {
    for (const i of cotItems) {
      add("institutions", row(`${i.symbol} — ${i.label || ""} (${i.category || "COT"})`,
        `صافي ${Math.round(Number(i.net)).toLocaleString("en-US")} عقد · ${signed(i.netPctOi, 1)}% من الاهتمام المفتوح`
        + `${num(i.weekChangeNet) != null ? ` · تغير ~أسبوع ${Number(i.weekChangeNet) > 0 ? "+" : ""}${Math.round(Number(i.weekChangeNet)).toLocaleString("en-US")} مقابل ${i.weekAgoDate || "—"}` : ""}`
        + `${num(i.percentile) != null ? ` · نسبة مئوية تاريخية ${Math.round(Number(i.percentile))}% من ${i.historyReports || "—"} تقريرًا` : ""}`,
        { date: i.reportDate, source: cot.source || "CFTC, Commitments of Traders",
          stale: i.stale, ageDays: i.ageDays,
          note: i.inverted ? (i.netBasis || "معكوس: الصافي لعقد العملة المقابلة") : "",
          now }));
    }
    if (cotItems.length < COT_ORDER.length)
      miss("أسواق COT جزئية", `متاح ${cotItems.length} من ${COT_ORDER.length}`);
  } else miss("تمركز COT — CFTC", cot?.reason);
  // سيولة: TGA/دين/ONRRP/SOMA
  const tga = srcOf(ctx, "tga"), debt = srcOf(ctx, "publicDebt");
  const rrp = srcOf(ctx, "onRrp"), soma = srcOf(ctx, "soma");
  if (avail(tga) && num(tga.balanceMillions) != null)
    add("liquidity", row("رصيد TGA — خزانة أمريكية",
      `${money(Number(tga.balanceMillions) * 1e6)}`
      + `${num(tga.weekChangeMillions) != null ? ` · تغير أسبوع محسوب ${signedMoney(Number(tga.weekChangeMillions) * 1e6)} مقابل ${tga.weekAgoDate || "—"}` : ""}`
      + `${num(tga.monthChangeMillions) != null ? ` · تغير ~شهر محسوب ${signedMoney(Number(tga.monthChangeMillions) * 1e6)} مقابل ${tga.monthAgoDate || "—"}` : ""}`,
      { date: tga.date, source: tga.source, stale: tga.stale, ageDays: tga.ageDays,
        note: "ارتفاعه يسحب احتياطيات عادة وانخفاضه يضيفها", now }));
  else miss("رصيد TGA", tga?.reason);
  if (avail(debt) && num(debt.total) != null)
    add("liquidity", row("الدين العام الأمريكي القائم",
      `${money(debt.total)}${num(debt.monthChange) != null
        ? ` · تغير ~شهر محسوب ${signedMoney(debt.monthChange)} مقابل ${debt.monthAgoDate || "—"}` : ""}`,
      { date: debt.date, source: debt.source, stale: debt.stale, ageDays: debt.ageDays, now }));
  else miss("الدين العام", debt?.reason);
  if (avail(rrp) && num(rrp.accepted) != null)
    add("liquidity", row("ON RRP مقبول — NY Fed",
      `${money(rrp.accepted)}${num(rrp.rate) != null ? ` عند ${signed(rrp.rate)}%` : ""}`
      + `${num(rrp.counterparties) != null ? ` · ${Math.round(Number(rrp.counterparties))} طرفًا` : ""}`
      + `${num(rrp.weekChange) != null ? ` · تغير أسبوع محسوب ${signedMoney(rrp.weekChange)} مقابل ${rrp.weekAgoDate || "—"}` : ""}`,
      { date: rrp.date, source: rrp.source, stale: rrp.stale, ageDays: rrp.ageDays,
        note: "فائض سيولة لدى الفيدرالي أساسًا من صناديق سوق المال", now }));
  else miss("ON RRP", rrp?.reason);
  if (avail(soma) && num(soma.total) != null)
    add("liquidity", row("حيازات SOMA — NY Fed",
      `${money(soma.total)}${num(soma.monthChange) != null
        ? ` · تغير ~شهر محسوب ${signedMoney(soma.monthChange)} مقابل ${soma.monthAgoDate || "—"}` : ""}`,
      { date: soma.date, source: soma.source, stale: soma.stale, ageDays: soma.ageDays,
        note: "حيازات أوراق الفيدرالي أسبوعيًا لا إجمالي ميزانيته", now }));
  else miss("حيازات SOMA", soma?.reason);
  // ضغط: OFR + CISS
  const ofr = srcOf(ctx, "ofrFsi");
  if (avail(ofr) && num(ofr.value) != null)
    add("stress", row("OFR FSI — ضغط مالي أمريكي",
      `${signed(ofr.value)}${num(ofr.weekChange) != null
        ? ` · تغير أسبوع محسوب ${signed(ofr.weekChange)} مقابل ${ofr.weekAgoDate || "—"}` : ""}`
      + ` · ائتمان ${signed(ofr.credit)} · تمويل ${signed(ofr.funding)} · تقلب ${signed(ofr.volatility)} · تقييم أسهم ${signed(ofr.equity)}`,
      { date: ofr.date, source: ofr.source, stale: ofr.stale, ageDays: ofr.ageDays,
        note: "فوق الصفر ضغط أعلى من المتوسط التاريخي؛ بحثي وقابل للمراجعة", now }));
  else miss("OFR FSI", ofr?.reason);
  for (const [k, label] of [["euroArea", "CISS منطقة اليورو"], ["unitedStates", "CISS أمريكا"]]) {
    const v = ecbS?.stress?.[k];
    if (avail(ecbS) && num(v?.value) != null)
      add("stress", row(label,
        `${signed(v.value, 3)}${num(v.weekChange) != null
          ? ` · تغير أسبوع محسوب ${signed(v.weekChange, 3)} مقابل ${v.weekAgoDate || "—"}` : ""}`,
        { date: v.date, source: ecbS.source, stale: v.stale, ageDays: v.ageDays,
          note: "من 0 هدوء إلى 1 ضغط شديد", now }));
    else miss(label, ecbS?.reason);
  }
  // ترندات سياقية: مشاعر + منحنى + فروق سياسة + تمركز + BLS
  const fg = srcOf(ctx, "fearGreed");
  if (avail(fg) && num(fg.value) != null)
    add("trends", row("مشاعر BTC — خوف/طمع",
      `${Math.round(Number(fg.value))} / 100 · ${fg.classification || ""}`
      + `${num(fg.weekChange) != null ? ` · تغير أسبوع ${signed(fg.weekChange, 0)} نقطة` : ""}`,
      { date: fg.asOf, source: fg.source, stale: fg.stale, ageDays: fg.ageDays,
        note: "مؤشر BTC يومي وصفي، ليس إشارة شراء/بيع", now }));
  else miss("مشاعر BTC", fg?.reason);
  const tr = srcOf(ctx, "treasury");
  if (avail(tr) && (num(tr.y10) != null || num(tr.real10) != null))
    add("trends", row("منحنى عوائد الخزانة الأمريكية",
      `2Y ${signed(tr.y2)}% · 10Y ${signed(tr.y10)}% · 30Y ${signed(tr.y30)}%`
      + ` · فارق 10Y-2Y محسوب ${signed(tr.spread2s10s)}%`
      + ` · عائد حقيقي 10Y ${signed(tr.real10)}%${tr.realDate ? ` (${tr.realDate})` : ""}`,
      { date: tr.nominalDate || tr.date, source: tr.source, stale: tr.stale,
        ageDays: tr.ageDays, note: "يومي بعد الإغلاق؛ ارتفاع الحقيقي ضغط عادة على الذهب", now }));
  else miss("منحنى عوائد الخزانة", tr?.reason);
  const spreads = (avail(bis) && Array.isArray(bis.items) ? bis.items : [])
    .filter((i) => i.currency !== "USD" && num(i.spreadVsUsd) != null);
  if (spreads.length) {
    const avg = spreads.reduce((a, i) => a + Number(i.spreadVsUsd), 0) / spreads.length;
    add("trends", row("فروق سياسة مقابل USD — BIS",
      spreads.map((i) => `${i.currency} ${signed(i.spreadVsUsd)}`).join(" · ")
      + ` · متوسط محسوب ${signed(avg)} نقطة مئوية`,
      { date: spreads.map((i) => i.date).filter(Boolean).sort()[0] || null,
        source: bis.source, stale: bis.stale, ageDays: bis.ageDays,
        note: "تعريف سعر السياسة يختلف ببنكه؛ الفرق تقريبي وسياق حمل لا اتجاه مضمون", now }));
  } else miss("فروق سياسة BIS");
  const extremes = cotItems.filter((i) => num(i.percentile) != null
    && (Number(i.percentile) >= 80 || Number(i.percentile) <= 20));
  if (cotItems.length)
    add("trends", row("تمركز COT المتطرف تاريخيًا",
      extremes.length
        ? extremes.map((i) => `${i.symbol} عند ${Math.round(Number(i.percentile))}%`).join(" · ")
        : "لا سوق عند طرف تاريخي (≥80% أو ≤20%) في التقارير المتاحة",
      { date: cotItems.map((i) => i.reportDate).sort()[0],
        source: cot.source || "CFTC, Commitments of Traders",
        stale: cotItems.some((i) => i.stale),
        note: "ازدحام وصفي من النسبة المئوية التاريخية، لا توقيت انعكاس", now }));
  if (blsItems.length) {
    for (const i of blsItems)
      add("trends", row(i.label || i.id,
        num(i.value) != null ? `${i.value} ${i.unit || ""}` : "— (قيمة متعذرة من المصدر)",
        { date: null, source: bls.source || "U.S. Bureau of Labor Statistics (BLS)",
          stale: i.stale, ageDays: i.ageDays,
          note: `فترة البيانات ${i.period}${i.note ? ` · ${i.note}` : ""}`, now }));
    if (blsItems.length < 3) miss("سلاسل BLS جزئية", `متاح ${blsItems.length} من 3`);
  } else miss("بيانات BLS", bls?.reason);
  const boc = srcOf(ctx, "bankOfCanada");
  if (avail(boc) && num(boc.value) != null)
    add("centralBanks", row("USD/CAD مرجعي — Bank of Canada",
      `${boc.value}${num(boc.weekChangePct) != null
        ? ` · تغير أسبوع محسوب ${signed(boc.weekChangePct)}% مقابل ${boc.weekAgoDate || "—"}` : ""}`,
      { date: boc.date, source: boc.source, stale: boc.stale, ageDays: boc.ageDays,
        note: "متوسط يومي إرشادي لا سعر تنفيذ", now }));
  else miss("USD/CAD — Bank of Canada", boc?.reason);

  const summary = summarizeInstitutions({ cotItems, blsItems, ctx });
  const anyRows = Object.values(groups).some((g) => g.length);
  const partial = !anyRows ? false
    : missing.length > 0 || !!ctx?.partial || !!cot?.partial || !!bls?.partial
      || cal?.complete === false || !!cal?.stale;
  return {
    status: !anyRows ? "unavailable" : partial ? "partial" : "ok",
    partial, groups, summary, nextEvents,
    coverage: { missing, stale: [...new Set(staleLabels)],
      calendarComplete: !!cal?.complete && !cal?.stale,
      calendarCheckedAt: num(cal?.calendarCheckedAt),
      fetchedAt: { cot: num(cot?.fetchedAt), context: num(ctx?.fetchedAt),
        bls: num(bls?.fetchedAt) } },
    links: input.links || {},
  };
}

const defaultEsc = (s) => String(s ?? "").replace(/[&<>"]/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function rowHTML(r, esc) {
  const age = r.ageDays != null ? ` · عمرها ${r.ageDays} يوم` : " · قدمها غير مؤكد";
  return `<div class="method-item"><b>${esc(r.label)}</b>
    <p class="num">${esc(r.valueText)}</p>
    <p class="muted small">التاريخ: <span class="num">${esc(r.date || "غير مؤكد")}</span>${esc(age)}${r.stale ? ` <span class="badge flat">قديمة موسومة</span>` : ""}${r.note ? ` · ${esc(r.note)}` : ""}</p>
    <p class="muted small">المصدر: ${esc(r.source || "غير مؤكد")}</p></div>`;
}
const GROUP_TITLES = {
  centralBanks: "🏛️ بنوك مركزية — BIS/ECB/Fed/NYFed",
  institutions: "🏦 مؤسسات — تمركز COT (CFTC)",
  liquidity: "💧 سيولة — TGA/ON RRP/SOMA",
  stress: "🌡️ ضغط — OFR/CISS",
  trends: "📈 ترندات سياقية — مشاعر ومنحنى وفروق وتمركز وBLS",
};

export function institutionsTrendsHTML(model, { esc = defaultEsc, fmtDate = null } = {}) {
  const head = `<header class="card-head wrap"><h2>${INSTITUTIONS_TITLE}</h2>
    <span class="src">منظومة سياق واحدة · تحديث عند فتح المحلل وكل 5 دقائق</span></header>`;
  if (!model || model.status === "unavailable") {
    const miss = model?.coverage?.missing?.length
      ? `<p class="muted small">المتعذر: ${model.coverage.missing.map(esc).join(" · ")}</p>` : "";
    return `${head}<p class="muted">تعذّر جلب البنوك والمؤسسات والترند الحين — لا أرقام مخترعة، أعد فتح المحلل لاحقًا.</p>${miss}
      <p class="muted small">${INSTITUTIONS_CONTEXT_ONLY} ${INSTITUTIONS_COVERAGE_NOTE}</p>`;
  }
  const s = model.summary, links = model.links || {};
  const gate = links.newsGate;
  const gateText = gate
    ? `بوابة الأخبار الآن: <b>${gate.ok ? "واضحة" : "محجوبة/غير مؤكدة"}</b>${gate.reasons?.length ? ` — ${gate.reasons.map(esc).join(" ")}` : ""}`
    : "بوابة الأخبار: حالتها غير ممررة لهذه البطاقة — راجع بوابة القرار في المنهج.";
  const next = model.nextEvents?.[0];
  const sniperText = next
    ? `قناص الأخبار: أقرب حدث رسمي ${esc(next.title || next.type)} ${fmtDate ? esc(fmtDate(next.startsAt)) : ""} بتوقيت مسقط (${esc(next.source || "")}) — نافذة لا دخول 60د قبل/بعد، والفرصة مراقبة بعدها لا دخول وقت الخبر.`
    : `قناص الأخبار: لا حدث CPI/NFP/FOMC قادم ظاهر في التقويم الرسمي${model.coverage.calendarComplete ? "" : " (تقويم ناقص/قديم موسوم: الغياب غير مؤكد)"} — راجع قسم الأخبار.`;
  const analystText = links.analyst
    ? `المحلل الفني: يعمل على ${esc(links.analyst.symbol || "BTC")}/${esc(links.analyst.tf || "4h")} بدرجته المستقلة — هذه المنظومة تؤكد أو تحذر سياقيًا فقط ولا تعدّل الدرجة.`
    : "المحلل الفني: درجته مستقلة — هذه المنظومة تؤكد أو تحذر سياقيًا فقط ولا تعدّل الدرجة.";
  const methodText = links.systemGate
    ? `قرار المنهج: بوابته الموحدة ${links.systemGate.blocked ? "محجوبة حاليًا" : "غير محجوبة بالبوابات العامة"}${links.systemGate.reason ? ` — ${esc(links.systemGate.reason)}` : ""} وقرار الدخول نفسه من نموذج المنهج وحده؛ السياق هنا لا يفتح بابًا أغلقه المنهج.`
    : "قرار المنهج: من نموذج بوابة القرار الموحدة وحده؛ السياق هنا لا يفتح بابًا أغلقه المنهج.";
  const fetched = Object.entries(model.coverage.fetchedAt || {})
    .filter(([, v]) => v != null)
    .map(([k, v]) => `${k}: ${fmtDate ? fmtDate(v) : new Date(v).toISOString()}`)
    .join(" · ");
  return `${head}
    <div class="expert-note"><h3>🧭 خلاصة المنظومة الواحدة</h3>
      <p style="margin:0"><b>${esc(s.headline)}</b></p>
      ${s.assetNotes.map((n) => `<p class="muted small" style="margin:4px 0 0">${esc(n)}</p>`).join("")}
      ${s.signals.length ? `<p class="muted small" style="margin:6px 0 0">أدلة الخلاصة: ${s.signals.map((x) => esc(x.basis)).join(" · ")}.</p>` : ""}
    </div>
    ${Object.keys(GROUP_TITLES).map((g) => `
      <h3 class="method-sub">${GROUP_TITLES[g]}</h3>
      ${model.groups[g].length
        ? `<div class="method-grid">${model.groups[g].map((r) => rowHTML(r, esc)).join("")}</div>`
        : `<p class="muted small">متعذر من المصدر الحين — لا أرقام مخترعة في هذا القسم.</p>`}`).join("")}
    <h3 class="method-sub">🔗 الربط ببقية المنظومة</h3>
    <div class="method-grid">
      <div class="method-item"><b>🚦 بوابة الأخبار</b><p>${gateText}</p></div>
      <div class="method-item"><b>🎯 قناص الأخبار</b><p>${esc(sniperText)}</p></div>
      <div class="method-item"><b>🧠 المحلل الفني</b><p>${esc(analystText)}</p></div>
      <div class="method-item"><b>🛡️ قرار المنهج</b><p>${methodText}</p></div>
    </div>
    ${model.coverage.missing.length ? `<p class="muted small">جزئي/متعذر موسوم: ${model.coverage.missing.map(esc).join(" · ")} — الغائب لم يُخترع.</p>` : ""}
    ${model.coverage.stale.length ? `<p class="muted small">قيم قديمة موسومة في صفوفها: ${model.coverage.stale.map(esc).join(" · ")}.</p>` : ""}
    <p class="muted small">${fetched ? `أوقات الجلب (مسقط): ${esc(fetched)} · ` : ""}${INSTITUTIONS_CONTEXT_ONLY} ${INSTITUTIONS_COVERAGE_NOTE}</p>`;
}

// ملخص الرئيسية: سطر نظام السوق + رابط للمحلل، بلا أرقام بلا مصدر.
export function institutionsHomeHTML(model, { esc = defaultEsc } = {}) {
  if (!model || model.status === "unavailable")
    return `<p class="muted small">🏦 البنوك والمؤسسات والترند: تعذّر الجلب الحين — لا أرقام مخترعة.</p>
      <button class="btn btn-small btn-ghost" data-goto="analyst" type="button">افتحها في المحلل ←</button>`;
  return `<p style="margin:0"><b>${esc(model.summary.headline)}</b></p>
    <p class="muted small">${model.partial ? "جزئي/متعذر موسوم في البطاقة الكاملة · " : ""}${INSTITUTIONS_CONTEXT_ONLY}</p>
    <button class="btn btn-small btn-ghost" data-goto="analyst" type="button">🏦 التفاصيل في المحلل ←</button>`;
}
