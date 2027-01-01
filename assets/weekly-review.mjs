// لوحة المراجعة الأسبوعية (gt-v27): عرض موحّد فقط — لا تغيير قواعد
// BOS أو وسوم «جاهزة تجريبية مراقبة» أو عتبات خطة الإثبات الحي
// (live-proof-v1 مجمّدة). تجمع: إشارات السجل العام ونتائجها بعد
// التكاليف لكل عائلة ورمز، دفتر الانضباط الشخصي منفصلًا عن فوج
// القاعدة، عتبات الإثبات ومراحلها، وحالة المراجعة المستحقة.
// دوال نقية: البيانات والوقت من المستدعي، ولا شبكة ولا تخزين هنا.
import { LIVE_PROOF_PROTOCOL } from "./live-proof.mjs?v=gt-v33";
import { weeklyReview, evaluateWeeklyReviewGate } from "./methodology.mjs?v=gt-v33";

const esc = (s) => String(s ?? "").replace(/[&<>\"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fin = (v) => typeof v === "number" && isFinite(v);
const num = (v, d = 2) => fin(v) ? v.toFixed(d) : "—";
const signedR = (v) => fin(v) ? `${v >= 0 ? "+" : ""}${v.toFixed(2)}R` : "—";
const int = (v) => fin(v) ? String(Math.trunc(v)) : "—";
const pct = (v) => fin(v) ? `${v.toFixed(1)}%` : "—";
const dateFmt = new Intl.DateTimeFormat("ar-EG-u-nu-latn", {
  timeZone: "Asia/Muscat", day: "numeric", month: "short",
  hour: "2-digit", minute: "2-digit", hour12: false,
});
const fmtDate = (t) => fin(t) && t > 0 ? `${dateFmt.format(t)} مسقط` : "غير مؤكد";

export const WEEKLY_VERDICT_AR = Object.freeze({
  collecting: "جمع أولي — لا حكم بعد",
  "extend-once": "تمديد واحد إلى ٦٠ مغلقة ثم قرار نهائي",
  "eligible-for-promotion-review": "مؤهل لمراجعة ترقية فقط — لا ضمان ربح",
  "suspend-label": "حكم تعليق للمراجعة بحسب العتبات المعلنة",
  "wait-duration": "انتظار اكتمال ١٨٠ يومًا — لا تعليق",
  "wait-pending": "انتظار حسم تحقق مصدر عابر — لا قرار نهائي",
});

function statsRow(label, st) {
  const s = st && typeof st === "object" ? st : {};
  return `<tr><td><b>${esc(label)}</b></td>` +
    `<td class="num">${int(s.closed)}</td><td class="num">${int(s.open)}</td>` +
    `<td class="num">${int(s.unverified)}${fin(s.pending) && s.pending ? ` (+${int(s.pending)} بانتظار تحقق)` : ""}</td>` +
    `<td class="num">${pct(s.winRate)}</td>` +
    `<td class="num">${signedR(s.avgR)}</td>` +
    `<td class="num">${signedR(s.avgRCost2x)}</td>` +
    `<td class="num">${s.profitFactorInfinite ? "بلا خسائر" : num(s.profitFactor)}</td>` +
    `<td class="num">${signedR(s.totalR)}</td>` +
    `<td class="num">${fin(s.maxDrawdownR) ? `${num(s.maxDrawdownR)}R` : "—"}</td></tr>`;
}

const STATS_HEAD = `<thead><tr><th>النطاق</th><th>مغلقة موثقة</th><th>مفتوحة</th>` +
  `<th>غير قابلة للتحقق</th><th>فوز</th><th>متوسط بعد التكاليف</th>` +
  `<th>متوسط عند ضعف التكاليف</th><th>عامل ربح</th><th>المجموع</th><th>أقصى تراجع</th></tr></thead>`;

// تقدم العتبات للعرض فقط: علامة الاستيفاء لا تعني ترقية قبل اكتمال
// ٤٠ مغلقة موثقة و١٨٠ يومًا، والحكم النهائي من evaluateLiveProof خادميًا.
function thresholdRows(fam) {
  const p = LIVE_PROOF_PROTOCOL.promotion;
  const s = fam?.stats && typeof fam.stats === "object" ? fam.stats : {};
  const mark = (ok) => ok === null ? "؟ غير مؤكد بعد" : ok ? "✓ مستوفاة" : "✗ غير مستوفاة";
  const rows = [
    ["مغلقة موثقة", `${int(s.closed)}/${p.minClosed}`, fin(s.closed) ? s.closed >= p.minClosed : null,
      fin(s.closed) ? Math.max(0, Math.min(100, s.closed / p.minClosed * 100)) : 0],
    ["مدة الفوج", `${fin(s.spanDays) ? num(s.spanDays, 1) : "—"}/${p.minSpanDays} يومًا`,
      fin(s.spanDays) ? s.spanDays >= p.minSpanDays : null,
      fin(s.spanDays) ? Math.max(0, Math.min(100, s.spanDays / p.minSpanDays * 100)) : 0],
    ["متوسط R بعد التكاليف", `${signedR(s.avgR)} (الحد +${p.minAvgR}R)`,
      fin(s.avgR) ? s.avgR >= p.minAvgR : null, null],
    ["عامل الربح", `${s.profitFactorInfinite ? "بلا خسائر" : num(s.profitFactor)} (الحد ${p.minProfitFactor})`,
      s.profitFactorInfinite ? true : fin(s.profitFactor) ? s.profitFactor >= p.minProfitFactor : null, null],
    ["متوسط R عند ضعف التكاليف", `${signedR(s.avgRCost2x)} (الحد +${p.minAvgRCost2x}R)`,
      fin(s.avgRCost2x) ? s.avgRCost2x >= p.minAvgRCost2x : null, null],
    // موحّد مع الحكم: تعليق عند >=8R وترقية/لوحة تشترط <8R صارمًا.
    ["أقصى تراجع", `${fin(s.maxDrawdownR) ? num(s.maxDrawdownR) + "R" : "—"} (المطلوب أقل من ${p.maxDrawdownR}R)`,
      fin(s.maxDrawdownR) ? s.maxDrawdownR < p.maxDrawdownR : null, null],
    ["غير قابلة للتحقق", `${fin(s.unverifiedRate) ? (s.unverifiedRate * 100).toFixed(1) + "%" : "—"} (الحد ${p.maxUnverifiedRate * 100}%)`,
      fin(s.unverifiedRate) ? s.unverifiedRate <= p.maxUnverifiedRate : null, null],
  ];
  return rows.map(([label, value, ok, bar]) =>
    `<div class="wr-threshold"><span>${esc(label)}: <b class="num">${esc(value)}</b></span>` +
    `<span class="wr-mark ${ok === null ? "unknown" : ok ? "pass" : "fail"}">${mark(ok)}</span>` +
    (bar === null ? "" :
      `<span class="wr-bar" role="img" aria-label="تقدم ${esc(label)} ${Math.round(bar)}%"><i style="width:${bar.toFixed(1)}%"></i></span>`) +
    `</div>`).join("");
}

function familyHTML(id, fam) {
  const f = fam && typeof fam === "object" ? fam : {};
  const stage = f.stage && typeof f.stage === "object" ? f.stage.label : null;
  const perSymbol = f.perSymbol && typeof f.perSymbol === "object" ? f.perSymbol : {};
  const weekly = f.weekly && typeof f.weekly === "object" ? f.weekly : null;
  const reasons = Array.isArray(f.reasons) ? f.reasons.filter((r) => typeof r === "string") : [];
  return `<div class="wr-family" data-family="${esc(id)}">
    <h4>${esc(f.label || id)} — <span class="num">${esc(Object.hasOwn(WEEKLY_VERDICT_AR, f.verdict) ? WEEKLY_VERDICT_AR[f.verdict] : "غير مؤكد")}</span></h4>
    <p class="muted small">المرحلة: ${esc(stage || "غير مؤكدة")} · لا ترقية قبل ٤٠ مغلقة موثقة و١٨٠ يومًا لكل عائلة، واجتياز العتبات مراجعة ترقية فقط لا ضمان ربح.${
      fin(f.excludedOtherVersions) && f.excludedOtherVersions
        ? ` أحداث نسخ قاعدة أخرى مستبعدة من الفوج: <b class="num">${int(f.excludedOtherVersions)}</b>.` : ""}</p>
    ${reasons.length ? `<p class="muted small">${reasons.map((r) => `• ${esc(r)}`).join("<br>")}</p>` : ""}
    <div class="table-wrap"><table class="mtf-table wr-table">${STATS_HEAD}<tbody>
      ${statsRow("العائلة كاملة (الفوج)", f.stats)}
      ${Object.entries(perSymbol).map(([sym, st]) => statsRow(sym === "XAU" ? "الذهب XAU" : sym, st)).join("")}
    </tbody></table></div>
    ${weekly ? `<p class="muted small">آخر ٧ أيام: إشارات أُغلقت شمعتها <b class="num">${int(weekly.signalsCreated)}</b> · ` +
      `أُغلقت موثقة <b class="num">${int(weekly.closedStats?.closed)}</b> بمتوسط ` +
      `<b class="num">${signedR(weekly.closedStats?.avgR)}</b> بعد التكاليف ومجموع ` +
      `<b class="num">${signedR(weekly.closedStats?.totalR)}</b> (الإغلاق داخل النافذة، ولو أُنشئت الإشارة قبلها).</p>`
      : `<p class="muted small">نافذة آخر ٧ أيام غير متاحة في رد السجل الحالي — لا رقم مخترع.</p>`}
    <div class="wr-thresholds">${thresholdRows(f)}</div>
    <p class="muted small">عتبات إضافية في الحكم الخادمي: حارس رمز (أي رمز بلغ ١٥ مغلقة لا يكون متوسطه أسوأ من ‎-0.05R‎)، ولا صفوف بانتظار تحقق مصدر، وسلامة سلسلة السجل — استيفاء المعروض وحده ليس ترقية.</p>
  </div>`;
}

function journalHTML(journal, discipline, now, lastReviewedAt) {
  const review = weeklyReview({ now, trades: Array.isArray(journal) ? journal : [],
    lastReviewedAt });
  const st = review.stats && typeof review.stats === "object" ? review.stats : null;
  const disc = discipline && typeof discipline === "object" ? discipline : null;
  const statusAr = { pass: "✓", fail: "✗", unknown: "؟ غير موثق" };
  return `<div class="wr-journal">
    <h4>📓 دفتر انضباطك الشخصي — منفصل عن فوج القاعدة</h4>
    <p class="muted small">تنفيذك الشخصي لا يدخل في إحصاء الإثبات الحي، وحدث في السجل العام لا يعني أن دخولك كان مسموحًا ببوابات الأخبار والانضباط. آخر ٧ أيام [الآن−٧د، الآن]:</p>
    ${st ? `<div class="journal-stats">
      <div class="jstat"><b class="num">${int(st.trades)}</b><span>صفقة مسجلة</span></div>
      <div class="jstat"><b class="num">${signedR(st.totalR)}</b><span>مجموع الأسبوع</span></div>
      <div class="jstat"><b class="num">${pct(st.winRate)}</b><span>نسبة النجاح</span></div>
      <div class="jstat"><b class="num">${signedR(st.avgR)}</b><span>متوسط الصفقة</span></div>
      <div class="jstat"><b class="num">${fin(st.maxDrawdownR) ? num(st.maxDrawdownR) + "R" : "—"}</b><span>أقصى تراجع أسبوعي</span></div>
      <div class="jstat"><b class="num">${int(st.maxConsecutiveLosses)}</b><span>أطول خسائر متتالية</span></div>
      ${disc?.today ? `<div class="jstat"><b class="num">${signedR(disc.today.netR)}</b><span>اليوم (مسقط) صافي · أسوأ تراكمي <span class="num">${signedR(disc.today.worstCumulativeR)}</span> · متبقي حد الخسارة <span class="num">${num(disc.today.remainingLossBudgetR, 1)}R</span></span></div>` : ""}
    </div>` : `<p class="muted small">إحصاء الدفتر غير مؤكد — لا أرقام مخترعة.</p>`}
    ${Array.isArray(review.checklist) && review.checklist.length
      ? `<ul class="wr-checklist">${review.checklist.map((c) =>
          `<li>${esc(statusAr[c.status] || "؟")} ${esc(c.question)} <span class="muted small">${esc(c.evidence || "")}</span></li>`).join("")}</ul>`
      : ""}
    ${Array.isArray(disc?.reasons) && disc.reasons.length
      ? `<p class="muted small">🛡️ بوابة الانضباط الآن: ${disc.reasons.map((r) => esc(r.message || "")).join(" ")}</p>` : ""}
  </div>`;
}

// serverLog: رد /api/signal-log كما هو، أو null قبل القراءة/عند الفشل.
export function weeklyReviewBoardHTML({ serverLog = null, journal = [],
  discipline = null, lastReviewedAt = null, now = Date.now() } = {}) {
  const gate = evaluateWeeklyReviewGate(lastReviewedAt, now);
  const statusLine = gate.status === "unknown"
    ? "حالة المراجعة: غير مؤكدة بعد (مجهولة) — قرار الدخول ووسم BOS انتظار حتى تراجع اللوحة وتضغط «راجعت الآن»."
    : gate.status === "due"
      ? `حالة المراجعة: مستحقة الآن (آخر تأكيد ${fmtDate(gate.lastReviewedAt)}) — قرار الدخول ووسم BOS انتظار حتى تراجع وتؤكد.`
      : `حالة المراجعة: مؤكدة ${fmtDate(gate.lastReviewedAt)} — القادمة بحلول ${fmtDate(gate.dueAt)}.`;

  let serverHTML;
  if (serverLog === false) {
    serverHTML = `<p class="muted small">السجل العام: تعذّرت قراءته الحين — لا حكم على الإشارات ولا أرقام مخترعة؛ يعاد عند فتح القسم من جديد.</p>`;
  } else if (!serverLog || typeof serverLog !== "object") {
    serverHTML = `<p class="muted small">السجل العام: تُقرأ حالته عند فتح هذا القسم — لا حكم على الإشارات قبل قراءته.</p>`;
  } else if (serverLog.enabled !== true) {
    serverHTML = `<p class="muted small">السجل العام: غير مفعّل حاليًا — لا سجل عام يُدّعى ولا نتائج تُعرض.</p>`;
  } else {
    const up = typeof serverLog.uploadedAt === "string"
      ? Date.parse(serverLog.uploadedAt) : null;
    const families = serverLog.liveProof?.families &&
      typeof serverLog.liveProof.families === "object" &&
      !Array.isArray(serverLog.liveProof.families) &&
      Object.keys(serverLog.liveProof.families).length
      ? serverLog.liveProof.families : null;
    serverHTML = `<p class="muted small">السجل العام (${esc(serverLog.liveProof?.protocol || LIVE_PROOF_PROTOCOL.version)}): ` +
      `أحداث مسجلة <b class="num">${int(serverLog.total)}</b> · سلامة السلسلة ` +
      `${serverLog.chainOk === true ? "سليمة" : serverLog.chainOk === false ? "غير سليمة" : "غير مؤكدة"}` +
      `${typeof serverLog.headHash === "string" && serverLog.headHash
        ? ` · رأس البصمة <b class="num">${esc(serverLog.headHash.slice(0, 16))}…</b>` : ""}` +
      ` · آخر كتابة ${up && isFinite(up) ? fmtDate(up) : "غير مؤكدة"} (وقت كتابة لا نبض فحص، والقراءة قد تتأخر حتى نحو ١٠ دقائق). ` +
      `النتائج معاد حسابها من شموع مغلقة بعد التكاليف (كريبتو 0.24%، ذهب $0.60/أونصة) وعند ضعفها؛ غير القابلة للتحقق مستبعدة من مقام الأداء ومحسوبة في نسبتها.</p>` +
      (families
        ? Object.entries(families).map(([id, fam]) => familyHTML(id, fam)).join("")
        : `<p class="muted small">تقدّم الإثبات الحي غير متاح في رد السجل — لا حكم على العينة.</p>`);
  }

  return `<div class="wr-board">
    <p class="wr-status ${gate.ok ? "current" : gate.status}"><b>${esc(statusLine)}</b></p>
    ${serverHTML}
    ${journalHTML(journal, discipline, now, lastReviewedAt)}
    <p class="muted small">قواعد المراجعة: قارن عدد الأحداث ورأس البصمة مع الأسبوع الماضي وسجّل أي فجوة كما هي بلا تعبئة رجعية، ولا تغيير قاعدة أو عتبة أثناء الفوج — أي تغيير يبدأ نسخة وفوجًا جديدين. غياب إشارة نتيجة صحيحة؛ لا تُفرض صفقة لتسريع الإثبات.</p>
  </div>`;
}
