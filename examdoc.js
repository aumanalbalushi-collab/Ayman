if(!window.arN){window.arN=function(n,w){var F={"درجة":["درجة واحدة","درجتان","درجات","درجة"],"دقيقة":["دقيقة واحدة","دقيقتان","دقائق","دقيقة"],"كتاب":["كتاب واحد","كتابان","كتب","كتاباً"],"سؤال":["سؤال واحد","سؤالان","أسئلة","سؤالاً"],"ملف":["ملف واحد","ملفان","ملفات","ملفاً"]};w=w==="ملفاً"?"ملف":w;w=w==="سؤالاً"||w==="أسئلة"?"سؤال":w;var f=F[w],x=Number(n),d=function(v){return String(v).replace(/\d/g,function(c){return "٠١٢٣٤٥٦٧٨٩"[c]}).replace(".","٫")};if(!f||isNaN(x))return d(n)+" "+w;if(x!==Math.floor(x))return d(x)+" "+f[3];if(x===1)return f[0];if(x===2)return f[1];var r=x%100;return d(x)+" "+(r>=3&&r<=10?f[2]:f[3])}}
/* =====================================================================
   «منهج» — مواءمة أنماط الاختبار مع وثيقة تقويم تعلم الطلبة + ورقة اختبار
   جاهزة للتحميل (المرحلة السابعة، examdoc)
   ---------------------------------------------------------------------
   وحدة نقية مستقلة تُحمَّل قبل exam.js (أو تُدمج في أوله). لا تعتمد على
   DOM ولا على دوال app.js، وتعمل في Node للاختبارات الآلية.
   قاعدة الدقة: كل رقم منسوب للوثيقة له مصدر رسمي في ED_TABLE أدناه
   (مستخلص من ministry/tools.json وchecklist.md وassessment-docs.json،
   وكلها من home.moe.gov.om). ما لم تحدده الوثيقة في المستخرج الموثق
   لا تُخترع له نسبة: يُوسم «تدريبي» في كل واجهة وورقة، ولا يُقدَّم كرسمي.
   التفصيل الكامل والمصادر في ../spec.md. لا تتبع ولا جمع بيانات.
   ===================================================================== */
"use strict";

/* ---------- أدوات نصية نقية ---------- */
function edEsc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function edAr(n) {
  return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; })
    .replace(/\./g, "٫");
}
function edMarksWord(m) { return m === 1 ? "درجة واحدة" : m === 2 ? "درجتان" : edAr(m) + " درجات"; }

var ED_PATTERNS = [
  { id: "quiz", name: "الأسئلة القصيرة", en: "Quizzes" },
  { id: "short", name: "الاختبار القصير", en: "Short Test" },
  { id: "final", name: "امتحان نهاية الفصل", en: "Final Exam" }
];
var ED_PATTERN_NAME = { quiz: "الأسئلة القصيرة", short: "الاختبار القصير", final: "امتحان نهاية الفصل" };
/* تعريفات الوثيقة العامة 2025 ص17-18 (Book383808.pdf) */
var ED_DEFINITION = {
  quiz: "أثناء الحصة، سؤال أو سؤالان يقيسان مخرجاً تعليمياً واحداً، إجابة كتابية، لا يزيد زمنها عن ١٠ دقائق، مع تغذية راجعة فورية (الوثيقة العامة ص17).",
  short: "يقيس مستوى الطالب في نهاية درس أو مجموعة دروس أو وحدة وفق مواصفات محددة، مدته حصة دراسية واحدة، مع تغذية راجعة فورية، ولا يطبق وفق جداول محددة (الوثيقة العامة ص17-18).",
  final: "أداة ختامية نهاية الفصل بمواصفات تفصيلية: مخرجات تعلم ومستويات بأوزان وأنواع أسئلة وعدد مفردات (الوثيقة العامة ص18)."
};
var ED_GENERAL_SOURCE = {
  title: "الوثيقة العامة لتقويم تعلم الطلبة للصفوف 1-12 (2025)",
  url: "https://home.moe.gov.om/images/library/file/Book383808.pdf"
};

/* ---------- تصنيف مادة التطبيق إلى عائلة وثيقة ---------- */
function edFamily(subject) {
  var s = String(subject || "");
  if (/اجتماعية/.test(s)) return "social";
  if (/تقنية المعلومات|عالمي الرقمي/.test(s)) return "it";
  if (/إنجليزية|انجليزية|English/i.test(s)) return "english";
  if (/إسلامية|ديني حياتي/.test(s)) return "islamic";
  if (/رياضيات/.test(s)) return "math";
  if (/علوم|أحياء|كيمياء|فيزياء/.test(s)) return "science";
  if (/لغتي|العربية|أحب لغتي|المؤنس|المفيد/.test(s)) return "arabic";
  return "other";
}
var ED_FAMILY_NAME = {
  arabic: "اللغة العربية", math: "الرياضيات", science: "مواد العلوم",
  english: "اللغة الإنجليزية", islamic: "التربية الإسلامية",
  social: "الدراسات الاجتماعية", it: "تقنية المعلومات", other: "مادة بلا جدول مستخرج"
};

/* ---------- جدول المواصفات الموثقة ----------
   كل حزمة: {lo,hi,source:{title,url,edition},levels:[أسماء],levelRaw,
   quiz/short/final: {marks,contribution,occ,avail,note,typeSplit,
   levelWeights,minutes} | {none:"سبب"}}
   marks = درجة الورقة الواحدة الموثقة (حيث نص الجدول على التكرار)،
   contribution = مساهمة الأداة في الـ100. غياب marks يعني أن درجة
   الورقة غير موثقة فتُستخدم درجة تدريبية موسومة (edPlan).
   avail: "official" موثق | "training" نمط تدريبي بلا ادعاء رسمي.
   levelWeights بمستويات التطبيق الثلاثة حيث وثّقت النسبة فقط. */
var ED_W442 = { "معرفة": 40, "تطبيق": 40, "قدرات عليا": 20 };
var ED_W70 = { "معرفة": 70, "تطبيق": 15, "قدرات عليا": 15 }; /* تحويل تدريبي معلن من 70/30 */
var ED_SOCIAL_SPLIT = { objective: 20, essay: 80 };
var ED_TABLE = {
  arabic: [
    { lo: 1, hi: 2, source: { title: "وثيقة تقويم مادتي المجال الأول 1-4 (جدولها غير مستخرج) + الوثيقة العامة ص22-23", url: "https://home.moe.gov.om/ar/library/171/show/1694/" },
      quiz: { avail: "training", note: "جدول المجال الأول غير مستخرج بثقة؛ نمط تدريبي" },
      short: { none: "لا اختبارات قصيرة في الصفين 1-2 (الوثيقة العامة ص17-18، 23)" },
      final: { none: "لا امتحان نهائي في 1-4؛ نظام العام الدراسي وتقويم مستمر (الوثيقة العامة ص22-23)" } },
    { lo: 3, hi: 4, source: { title: "وثيقة تقويم مادتي المجال الأول 1-4 (جدولها غير مستخرج) + الوثيقة العامة ص23", url: "https://home.moe.gov.om/ar/library/171/show/1694/" },
      quiz: { avail: "training", note: "جدول المجال الأول غير مستخرج بثقة؛ نمط تدريبي" },
      short: { avail: "training", contribution: 30, note: "مساهمة الاختبارات القصيرة 30 في المواد الأساسية 3-4 (الوثيقة العامة ص23)؛ درجة الورقة الواحدة غير موثقة فهي تدريبية" },
      final: { none: "لا امتحان نهائي في 1-4؛ نظام العام الدراسي (الوثيقة العامة ص22-23)" } },
    { lo: 5, hi: 9, source: { title: "وثيقة تقويم تعلم الطلبة في مادة اللغة العربية للصفوف 5-12", url: "https://home.moe.gov.om/images/library/file/Book848332.pdf" },
      levels: ["المعرفة والفهم", "التطبيق", "التحليل", "التقويم", "الإبداع"],
      levelRaw: "مستويات مسماة بلا نسبة موحدة مستخرجة بثقة",
      quiz: { avail: "training", note: "الأسئلة القصيرة أداة أثناء الحصة بلا درجة مرصودة في جدول المادة؛ نمط تدريبي" },
      short: { avail: "official", marks: 15, contribution: 30, occ: "اختباران" },
      final: { avail: "official", marks: 40, contribution: 40 } },
    { lo: 10, hi: 11, source: { title: "وثيقة تقويم تعلم الطلبة في مادة اللغة العربية للصفوف 5-12", url: "https://home.moe.gov.om/images/library/file/Book848332.pdf" },
      levels: ["المعرفة والفهم", "التطبيق", "التحليل", "التقويم", "الإبداع"],
      levelRaw: "مستويات مسماة بلا نسبة موحدة مستخرجة بثقة",
      quiz: { avail: "training", note: "بلا درجة مرصودة في جدول المادة؛ نمط تدريبي" },
      short: { avail: "official", marks: 10, contribution: 20, occ: "اختباران" },
      final: { avail: "official", marks: 60, contribution: 60 } },
    { lo: 12, hi: 12, source: { title: "وثيقة تقويم اللغة العربية 5-12 وإصدار الصف الثاني عشر 2025", url: "https://home.moe.gov.om/images/library/file/Book969225.pdf" },
      levels: ["المعرفة والفهم", "التطبيق", "التحليل", "التقويم", "الإبداع"],
      levelRaw: "مستويات مسماة بلا نسبة موحدة مستخرجة بثقة",
      quiz: { avail: "training", note: "بلا درجة مرصودة في جدول المادة؛ نمط تدريبي" },
      short: { avail: "official", marks: 10, contribution: 20, occ: "اختباران" },
      final: { avail: "official", marks: 70, contribution: 70 } }
  ],
  math: [
    { lo: 1, hi: 2, source: { title: "وثيقة تقويم المجال الثاني 1-4 (رياضيات وعلوم)", url: "https://home.moe.gov.om/images/library/file/Book33970.pdf" },
      levelRaw: "معرفة وفهم 70 / حل مشكلات 30",
      quiz: { avail: "training", contribution: 30, note: "مساهمة الأسئلة القصيرة 30 مجموع مرات غير موثقة العدد؛ درجة الورقة تدريبية", levelWeights: ED_W70, levelMapped: true },
      short: { none: "لا اختبارات قصيرة في 1-2 بوثيقة المجال الثاني" },
      final: { none: "لا امتحان نهائي في 1-4 (الوثيقة العامة ص22-23)" } },
    { lo: 3, hi: 4, source: { title: "وثيقة تقويم المجال الثاني 1-4 (رياضيات وعلوم)", url: "https://home.moe.gov.om/images/library/file/Book33970.pdf" },
      levelRaw: "معرفة وفهم 70 / حل مشكلات 30",
      quiz: { avail: "training", contribution: 10, note: "مساهمة 10 مجموع مرات غير موثقة العدد؛ درجة الورقة تدريبية" },
      short: { avail: "training", contribution: 30, note: "مساهمة الاختبارات القصيرة 30؛ درجة الورقة الواحدة غير موثقة فهي تدريبية", levelWeights: ED_W70, levelMapped: true },
      final: { none: "لا امتحان نهائي في 1-4 (الوثيقة العامة ص22-23)" } },
    { lo: 5, hi: 9, source: { title: "وثيقة تقويم تعلم الطلبة في الرياضيات (سبتمبر 2026)", url: "https://home.moe.gov.om/images/library/file/Book598563.pdf" },
      levels: ["المعرفة", "التطبيق", "الاستدلال"], levelRaw: "معرفة 40% / تطبيق 40% / استدلال 20%",
      quiz: { avail: "official", marks: 5, contribution: 10, occ: "مرتان" },
      short: { avail: "official", marks: 10, contribution: 20, occ: "مرتان", levelWeights: ED_W442 },
      final: { avail: "official", marks: 40, contribution: 40, levelWeights: ED_W442 } },
    { lo: 10, hi: 10, source: { title: "وثيقة تقويم تعلم الطلبة في الرياضيات (سبتمبر 2026)", url: "https://home.moe.gov.om/images/library/file/Book598563.pdf" },
      levels: ["المعرفة", "التطبيق", "الاستدلال"], levelRaw: "معرفة 40% / تطبيق 40% / استدلال 20%",
      quiz: { avail: "official", marks: 5, contribution: 10, occ: "مرتان" },
      short: { avail: "official", marks: 10, contribution: 20, occ: "مرتان", levelWeights: ED_W442 },
      final: { avail: "official", marks: 60, contribution: 60, levelWeights: ED_W442 } },
    { lo: 11, hi: 11, source: { title: "وثيقة تقويم مواد الرياضيات 11-12 (PDF 2024؛ المكتبة تدرج سبتمبر 2026)", url: "https://home.moe.gov.om/images/library/file/mk023659874.pdf" },
      levels: ["المعرفة والفهم AO1", "التطبيق والاستدلال AO2"],
      levelRaw: "هدفان AO1/AO2 بلا نسبة أهداف؛ نسب الصعوبة 40/40/20 ليست أوزان مستويات",
      quiz: { avail: "official", marks: 5, contribution: 10, occ: "مرتان" },
      short: { avail: "official", marks: 10, contribution: 20, occ: "مرتان" },
      final: { avail: "official", marks: 60, contribution: 60 } },
    { lo: 12, hi: 12, source: { title: "وثيقة تقويم مواد الرياضيات 11-12 (PDF 2024؛ المكتبة تدرج سبتمبر 2026)", url: "https://home.moe.gov.om/images/library/file/mk023659874.pdf" },
      levels: ["المعرفة والفهم AO1", "التطبيق والاستدلال AO2"],
      levelRaw: "هدفان AO1/AO2 بلا نسبة أهداف مستخرجة",
      quiz: { avail: "official", marks: 5, contribution: 5, occ: "مرة واحدة" },
      short: { avail: "official", marks: 10, contribution: 20, occ: "مرتان" },
      final: { avail: "official", marks: 70, contribution: 70 } }
  ],
  science: [
    { lo: 1, hi: 2, source: { title: "وثيقة تقويم المجال الثاني 1-4 (رياضيات وعلوم)", url: "https://home.moe.gov.om/images/library/file/Book33970.pdf" },
      levelRaw: "معرفة وفهم 70 / استقصاء علمي 30",
      quiz: { avail: "training", contribution: 30, note: "مساهمة 30 مجموع مرات غير موثقة العدد؛ درجة الورقة تدريبية", levelWeights: ED_W70, levelMapped: true },
      short: { none: "لا اختبارات قصيرة في 1-2 بوثيقة المجال الثاني" },
      final: { none: "لا امتحان نهائي في 1-4 (الوثيقة العامة ص22-23)" } },
    { lo: 3, hi: 4, source: { title: "وثيقة تقويم المجال الثاني 1-4 (رياضيات وعلوم)", url: "https://home.moe.gov.om/images/library/file/Book33970.pdf" },
      levelRaw: "معرفة وفهم 70 / استقصاء علمي 30",
      quiz: { avail: "training", contribution: 10, note: "مساهمة 10 مجموع مرات غير موثقة العدد؛ درجة الورقة تدريبية" },
      short: { avail: "training", contribution: 30, note: "مساهمة الاختبارات القصيرة 30؛ درجة الورقة الواحدة غير موثقة فهي تدريبية", levelWeights: ED_W70, levelMapped: true },
      final: { none: "لا امتحان نهائي في 1-4 (الوثيقة العامة ص22-23)" } },
    { lo: 5, hi: 9, source: { title: "وثيقة تقويم تعلم الطلبة في مواد العلوم (2026/2027)", url: "https://home.moe.gov.om/images/library/file/Book995595.pdf" },
      levels: ["المعرفة", "التطبيق", "الاستدلال"], levelRaw: "معرفة 40% / تطبيق 40% / استدلال 20% (قصير 15: 6/6/3)",
      quiz: { avail: "training", note: "لا أسئلة قصيرة منفصلة في جدول درجات العلوم؛ نمط تدريبي" },
      short: { avail: "official", marks: 15, contribution: 30, occ: "مرتان", levelWeights: ED_W442 },
      final: { avail: "official", marks: 40, contribution: 40, levelWeights: ED_W442 } },
    { lo: 10, hi: 10, source: { title: "وثيقة تقويم تعلم الطلبة في مواد العلوم (2026/2027)", url: "https://home.moe.gov.om/images/library/file/Book995595.pdf" },
      levels: ["المعرفة", "التطبيق", "الاستدلال"], levelRaw: "معرفة 40% / تطبيق 40% / استدلال 20% (قصير 10: 4/4/2)",
      quiz: { avail: "training", note: "لا أسئلة قصيرة منفصلة في جدول الدرجات؛ نمط تدريبي" },
      short: { avail: "official", marks: 10, contribution: 20, occ: "مرتان", levelWeights: ED_W442 },
      final: { avail: "official", marks: 60, contribution: 60, levelWeights: ED_W442 } },
    { lo: 11, hi: 11, source: { title: "وثيقة تقويم مواد العلوم 11-12 (2026/2027)", url: "https://home.moe.gov.om/images/library/file/Book331821.pdf" },
      levelRaw: "نسبة أهداف غير مستخرجة بثقة من إصدار 2026/2027",
      quiz: { avail: "training", note: "لا أسئلة قصيرة منفصلة في جدول الدرجات؛ نمط تدريبي" },
      short: { avail: "official", marks: 10, contribution: 20, occ: "مرتان" },
      final: { avail: "official", marks: 60, contribution: 60 } },
    { lo: 12, hi: 12, source: { title: "وثيقة تقويم مواد العلوم 11-12 (2026/2027)", url: "https://home.moe.gov.om/images/library/file/Book331821.pdf" },
      levelRaw: "نسبة أهداف غير مستخرجة بثقة",
      quiz: { avail: "training", note: "لا أسئلة قصيرة منفصلة في جدول الدرجات؛ نمط تدريبي" },
      short: { avail: "official", marks: 10, contribution: 10, occ: "مرتان يؤخذ متوسطهما" },
      final: { avail: "official", marks: 70, contribution: 70 } }
  ],
  english: [
    { lo: 1, hi: 2, source: { title: "وثيقة تقويم الإنجليزية 1-4 (جدولها غير مستخرج) + الوثيقة العامة ص22-23", url: "https://home.moe.gov.om/ar/topics/1/show/9910" },
      quiz: { avail: "training", note: "جدول الأدوات غير مستخرج؛ نمط تدريبي" },
      short: { none: "لا اختبارات قصيرة في 1-2 (الوثيقة العامة ص17-18)" },
      final: { none: "لا امتحان نهائي في 1-4 (الوثيقة العامة ص22-23)" } },
    { lo: 3, hi: 4, source: { title: "وثيقة تقويم الإنجليزية 3-4 المستحدثة رسمياً (جدولها غير مستخرج)", url: "https://home.moe.gov.om/ar/topics/1/show/9910" },
      quiz: { avail: "training", note: "جدول الأدوات غير مستخرج؛ نمط تدريبي" },
      short: { avail: "training", note: "جدول الأدوات غير مستخرج؛ نمط تدريبي" },
      final: { none: "لا امتحان نهائي في 1-4 (الوثيقة العامة ص22-23)" } },
    { lo: 5, hi: 9, source: { title: "وثيقة تقويم اللغة الإنجليزية 5-10 (جدول سبتمبر 2019؛ إصدار 2026 مدرج بالمكتبة دون PDF مستخرج)", url: "https://home.moe.gov.om/file/ggg/wtheqa/1818/6.pdf" },
      levels: ["Listening", "Speaking", "Reading", "Writing", "Grammar & Vocabulary"],
      levelRaw: "توزيع بعناصر اللغة لا بمعرفة/تطبيق؛ نسب العناصر غير مستخرجة لهذه الحلقة",
      quiz: { avail: "training", note: "الأسئلة القصيرة داخل التقويم المستمر 40 بلا درجة منفصلة مستخرجة؛ نمط تدريبي" },
      short: { avail: "training", contribution: 20, note: "مساهمة الاختبارات الصفية/القصيرة 20؛ درجة الورقة الواحدة غير موثقة فهي تدريبية" },
      final: { avail: "official", marks: 40, contribution: 40, note: "الورقة المكتوبة هنا تغطي القراءة والكتابة والقواعد والمفردات فقط؛ الاستماع والتحدث عنصران رسميان لا تقيسهما ورقة مكتوبة" } },
    { lo: 10, hi: 10, source: { title: "وثيقة تقويم اللغة الإنجليزية 5-10 (جدول سبتمبر 2019؛ إصدار 2026 مدرج دون PDF مستخرج)", url: "https://home.moe.gov.om/file/ggg/wtheqa/1818/6.pdf" },
      levels: ["Listening", "Speaking", "Reading", "Writing", "Grammar & Vocabulary"],
      levelRaw: "توزيع بعناصر اللغة؛ نسب العناصر غير مستخرجة",
      quiz: { avail: "training", note: "داخل المستمر 40 بلا درجة منفصلة؛ نمط تدريبي" },
      short: { avail: "training", note: "لا اختبارات قصيرة منفصلة في جدول الصف العاشر (مستمر 40 + نهائي 60)؛ نمط تدريبي" },
      final: { avail: "official", marks: 60, contribution: 60, note: "الورقة المكتوبة لا تقيس الاستماع والتحدث الرسميين" } },
    { lo: 11, hi: 11, source: { title: "وثيقة تقويم اللغة الإنجليزية 11-12 (سبتمبر 2026)", url: "https://home.moe.gov.om/images/library/file/Book654825.pdf" },
      levels: ["Listening", "Speaking", "Reading", "Writing", "Grammar & Vocabulary"],
      levelRaw: "عناصر Core: استماع 15 / تحدث 20 / قراءة 25 / كتابة 25 / قواعد ومفردات 15",
      quiz: { avail: "training", note: "داخل المستمر 40 بلا درجة منفصلة مستخرجة؛ نمط تدريبي" },
      short: { avail: "training", note: "لا أداة منفصلة مستخرجة داخل المستمر؛ نمط تدريبي" },
      final: { avail: "official", marks: 60, contribution: 60, note: "الورقة المكتوبة لا تقيس الاستماع (15) والتحدث (20) الرسميين" } },
    { lo: 12, hi: 12, source: { title: "وثيقة تقويم اللغة الإنجليزية 11-12 (سبتمبر 2026)", url: "https://home.moe.gov.om/images/library/file/Book654825.pdf" },
      levels: ["Listening", "Speaking", "Reading", "Writing", "Grammar & Vocabulary"],
      levelRaw: "عناصر Core: استماع 15 / تحدث 15 / قراءة 30 / كتابة 30 / قواعد ومفردات 10",
      quiz: { avail: "training", note: "داخل المستمر 30 بلا درجة منفصلة مستخرجة؛ نمط تدريبي" },
      short: { avail: "training", note: "لا أداة منفصلة مستخرجة داخل المستمر؛ نمط تدريبي" },
      final: { avail: "official", marks: 70, contribution: 70, note: "الورقة المكتوبة لا تقيس الاستماع (15) والتحدث (15) الرسميين" } }
  ],
  islamic: [
    { lo: 1, hi: 2, source: { title: "وثيقة تقويم مادتي المجال الأول 1-4 (جدولها غير مستخرج) + الوثيقة العامة ص22-23", url: "https://home.moe.gov.om/ar/library/171/show/1694/" },
      quiz: { avail: "training", note: "جدول المجال الأول غير مستخرج بثقة؛ نمط تدريبي" },
      short: { none: "لا اختبارات قصيرة في 1-2 (الوثيقة العامة ص17-18)" },
      final: { none: "لا امتحان نهائي في 1-4 (الوثيقة العامة ص22-23)" } },
    { lo: 3, hi: 4, source: { title: "وثيقة تقويم مادتي المجال الأول 1-4 (جدولها غير مستخرج) + الوثيقة العامة ص23", url: "https://home.moe.gov.om/ar/library/171/show/1694/" },
      quiz: { avail: "training", note: "جدول المجال الأول غير مستخرج بثقة؛ نمط تدريبي" },
      short: { avail: "training", contribution: 30, note: "مساهمة الاختبارات القصيرة 30 في الأساسية 3-4 (الوثيقة العامة ص23)؛ درجة الورقة تدريبية" },
      final: { none: "لا امتحان نهائي في 1-4 (الوثيقة العامة ص22-23)" } },
    { lo: 5, hi: 9, source: { title: "وثيقة تقويم تعلم الطلبة في التربية الإسلامية 5-12", url: "https://home.moe.gov.om/images/library/file/Book538076.pdf" },
      levels: ["التذكر", "الفهم", "التطبيق", "القدرات العليا"],
      levelRaw: "مستويات مسماة بلا نسبة موحدة",
      quiz: { avail: "training", contribution: 10, occ: "سؤالان: 4 ثم 6", note: "الرسمي سؤال قصير 4 وآخر 6؛ ورقة التدريب 5 وسطاً تدريبياً معلناً لا درجة رسمية واحدة" },
      short: { avail: "official", marks: 15, contribution: 30, occ: "مرتان" },
      final: { avail: "official", marks: 40, contribution: 40 } },
    { lo: 10, hi: 11, source: { title: "وثيقة تقويم تعلم الطلبة في التربية الإسلامية 5-12", url: "https://home.moe.gov.om/images/library/file/Book538076.pdf" },
      levels: ["التذكر", "الفهم", "التطبيق", "القدرات العليا"], levelRaw: "بلا نسبة موحدة",
      quiz: { avail: "official", marks: 5, contribution: 10, occ: "مرتان" },
      short: { avail: "official", marks: 10, contribution: 20, occ: "مرتان" },
      final: { avail: "official", marks: 60, contribution: 60 } },
    { lo: 12, hi: 12, source: { title: "وثيقة تقويم تعلم الطلبة في التربية الإسلامية 5-12", url: "https://home.moe.gov.om/images/library/file/Book538076.pdf" },
      levels: ["التذكر", "الفهم", "التطبيق", "القدرات العليا"], levelRaw: "بلا نسبة موحدة",
      quiz: { avail: "official", marks: 4, contribution: 4, occ: "مرة واحدة" },
      short: { avail: "official", marks: 10, contribution: 20, occ: "مرتان" },
      final: { avail: "official", marks: 70, contribution: 70 } }
  ],
  social: [
    { lo: 5, hi: 9, source: { title: "وثيقة تقويم تعلم الطلبة في الدراسات الاجتماعية 5-12 (سبتمبر 2025)", url: "https://home.moe.gov.om/images/library/file/Book123677.pdf" },
      levels: ["المعرفة", "الفهم والتطبيق", "القدرات العليا"],
      levelRaw: "الورقة النهائية: معرفة 40% / فهم وتطبيق 40% / قدرات عليا 20%، وموضوعي 20% / مقالي 80%",
      quiz: { avail: "official", marks: 5, contribution: 10, occ: "مرتان" },
      short: { avail: "official", marks: 15, contribution: 30, occ: "مرتان", note: "نسبة موضوعي/مقالي للاختبار القصير غير منصوصة في المستخرج؛ مزيجه تدريبي" },
      final: { avail: "official", marks: 40, contribution: 40, typeSplit: ED_SOCIAL_SPLIT, levelWeights: ED_W442 } },
    { lo: 10, hi: 11, source: { title: "وثيقة تقويم تعلم الطلبة في الدراسات الاجتماعية 5-12 (سبتمبر 2025)", url: "https://home.moe.gov.om/images/library/file/Book123677.pdf" },
      levels: ["المعرفة", "الفهم والتطبيق", "القدرات العليا"],
      levelRaw: "الورقة النهائية: معرفة 40% / فهم وتطبيق 40% / قدرات عليا 20%، وموضوعي 20% / مقالي 80%",
      quiz: { avail: "official", marks: 5, contribution: 10, occ: "مرتان" },
      short: { avail: "official", marks: 10, contribution: 20, occ: "مرتان", note: "نسبة موضوعي/مقالي للقصير غير منصوصة؛ مزيجه تدريبي" },
      final: { avail: "official", marks: 60, contribution: 60, typeSplit: ED_SOCIAL_SPLIT, levelWeights: ED_W442 } },
    { lo: 12, hi: 12, source: { title: "وثيقة تقويم تعلم الطلبة في الدراسات الاجتماعية 5-12 (سبتمبر 2025)", url: "https://home.moe.gov.om/images/library/file/Book123677.pdf" },
      levels: ["المعرفة", "الفهم والتطبيق", "القدرات العليا"],
      levelRaw: "الورقة النهائية: معرفة 40% / فهم وتطبيق 40% / قدرات عليا 20%، وموضوعي 20% / مقالي 80%، والزمن 3 ساعات",
      quiz: { avail: "official", marks: 5, contribution: 5, occ: "مرة واحدة" },
      short: { avail: "official", marks: 10, contribution: 20, occ: "مرتان", note: "نسبة موضوعي/مقالي للقصير غير منصوصة؛ مزيجه تدريبي" },
      final: { avail: "official", marks: 70, contribution: 70, minutes: 180, occ: "على مستوى الوزارة", typeSplit: ED_SOCIAL_SPLIT, levelWeights: ED_W442 } }
  ],
  it: [
    { lo: 1, hi: 2, source: { title: "وثيقة تقويم تقنية المعلومات 1-12 (جدول 1-4 غير مستخرج) + الوثيقة العامة", url: "https://home.moe.gov.om/images/library/file/Book71087.pdf" },
      quiz: { avail: "training", note: "جدول 1-4 غير مستخرج؛ نمط تدريبي" },
      short: { none: "لا اختبارات قصيرة في 1-2 (الوثيقة العامة ص17-18)" },
      final: { none: "لا امتحان نهائي في 1-4 ولا في المصاحبة (الوثيقة العامة ص23-24)" } },
    { lo: 3, hi: 4, source: { title: "وثيقة تقويم تقنية المعلومات 1-12 (جدول 1-4 غير مستخرج) + الوثيقة العامة ص23", url: "https://home.moe.gov.om/images/library/file/Book71087.pdf" },
      quiz: { avail: "training", note: "جدول 1-4 غير مستخرج؛ نمط تدريبي" },
      short: { avail: "training", note: "جدول 1-4 غير مستخرج؛ نمط تدريبي" },
      final: { none: "لا امتحان نهائي في 1-4 ولا في المصاحبة (الوثيقة العامة ص23-24)" } },
    { lo: 5, hi: 6, source: { title: "وثيقة تقويم تعلم الطلبة في تقنية المعلومات 1-12 (سبتمبر 2026)", url: "https://home.moe.gov.om/images/library/file/Book71087.pdf" },
      levels: ["التذكر والفهم", "التطبيق", "الاستدلال"], levelRaw: "أهداف مسماة بلا نسبة مستخرجة",
      quiz: { avail: "training", contribution: 20, note: "مساهمة الأسئلة القصيرة 20 مجموع مرات غير موثقة العدد؛ درجة الورقة تدريبية" },
      short: { avail: "training", note: "لا اختبارات قصيرة في جدول 5-6 (حوار/أسئلة قصيرة/أنشطة عملية/مشروع)؛ نمط تدريبي" },
      final: { none: "تقنية المعلومات 5-10 تقويم مستمر 100 بلا امتحان نهائي (وثيقتها والوثيقة العامة ص24)" } },
    { lo: 7, hi: 10, source: { title: "وثيقة تقويم تعلم الطلبة في تقنية المعلومات 1-12 (سبتمبر 2026)", url: "https://home.moe.gov.om/images/library/file/Book71087.pdf" },
      levels: ["التذكر والفهم", "التطبيق", "الاستدلال"], levelRaw: "أهداف مسماة بلا نسبة مستخرجة",
      quiz: { avail: "training", note: "لا أسئلة قصيرة في جدول 7-10؛ نمط تدريبي" },
      short: { avail: "training", contribution: 20, note: "مساهمة الاختبارات القصيرة 20؛ درجة الورقة الواحدة غير موثقة فهي تدريبية" },
      final: { none: "تقنية المعلومات 5-10 تقويم مستمر 100 بلا امتحان نهائي (وثيقتها والوثيقة العامة ص24)" } },
    { lo: 11, hi: 12, source: { title: "وثيقة تقويم تعلم الطلبة في تقنية المعلومات 1-12 (سبتمبر 2026)", url: "https://home.moe.gov.om/images/library/file/Book71087.pdf" },
      levels: ["التذكر والفهم", "التطبيق", "الاستدلال"], levelRaw: "أهداف مسماة بلا نسبة مستخرجة",
      quiz: { avail: "training", note: "لا أسئلة قصيرة في جدول 11-12؛ نمط تدريبي" },
      short: { avail: "training", contribution: 10, note: "مساهمة الاختبارات القصيرة 10؛ درجة الورقة الواحدة غير موثقة فهي تدريبية" },
      final: { avail: "official", marks: 40, contribution: 40, note: "مستمر 60 + نهائي 40 بوثيقة المادة، خلافاً لنمط 30+70 العام" } }
  ],
  other: [
    { lo: 1, hi: 12, source: { title: "جدول تقويم هذه المادة غير مستخرج بثقة من وثيقتها الرسمية؛ الوثيقة العامة ص23-24 للمصاحبة", url: ED_GENERAL_SOURCE.url },
      quiz: { avail: "training", note: "جدول المادة غير مستخرج بثقة؛ نمط تدريبي بلا ادعاء رسمي" },
      short: { avail: "training", note: "جدول المادة غير مستخرج بثقة؛ نمط تدريبي بلا ادعاء رسمي" },
      final: { none: "لا امتحان نهائي موثق لهذه المادة في البيانات المستخرجة (المصاحبة 5-10 مستمر 100 بلا نهائي، الوثيقة العامة ص24)" } }
  ]
};

/* ---------- حلّ مواصفة نمط لصف/مادة ---------- */
function edBand(family, g) {
  var bands = ED_TABLE[family] || ED_TABLE.other;
  for (var i = 0; i < bands.length; i++)
    if (g >= bands[i].lo && g <= bands[i].hi) return bands[i];
  return null;
}
/* زمن تدريبي موسوم حيث لم تنص الوثيقة: قصير دقيقتان/درجة، نهائي 1.5/درجة */
function edTrainingMinutes(pattern, marks) {
  if (pattern === "quiz") return 10;
  if (pattern === "short") return Math.max(10, marks * 2);
  return Math.max(30, Math.round(marks * 1.5 / 5) * 5);
}
function edTrainingMarks(pattern) { return pattern === "quiz" ? 5 : pattern === "short" ? 10 : 40; }

function edResolve(grade, subject, pattern) {
  var g = Math.max(1, Math.min(12, Math.round(+grade) || 5));
  var fam = edFamily(subject);
  if (!ED_PATTERN_NAME[pattern]) pattern = edDefaultPattern(g, subject);
  var band = edBand(fam, g);
  var base = {
    pattern: pattern, patternName: ED_PATTERN_NAME[pattern],
    grade: g, subject: String(subject || ""), family: fam,
    familyName: ED_FAMILY_NAME[fam], definition: ED_DEFINITION[pattern],
    available: false, availability: "none", reason: "",
    marks: null, marksOfficial: false, contribution: null, occurrences: "",
    minutes: null, minutesOfficial: false,
    typeSplit: null, levelWeights: null, levelMapped: false,
    levelNames: [], levelRaw: "", source: ED_GENERAL_SOURCE, notes: []
  };
  if (!band) {
    base.reason = fam === "social"
      ? "لا دراسات اجتماعية في الصفوف 1-4 في البيانات الموثقة (حُذفت من 3-4 رسمياً)"
      : "لا حزمة موثقة لهذه المادة في هذا الصف";
    return base;
  }
  base.source = band.source;
  base.levelNames = band.levels || [];
  base.levelRaw = band.levelRaw || "";
  var p = band[pattern] || { none: "النمط غير مذكور لهذه الحلقة" };
  if (p.none) { base.reason = p.none; return base; }
  base.available = true;
  base.availability = p.avail || "training";
  base.contribution = p.contribution != null ? p.contribution : null;
  base.occurrences = p.occ || "";
  if (p.marks != null) { base.marks = p.marks; base.marksOfficial = true; }
  else base.marks = edTrainingMarks(pattern);
  if (p.minutes != null) { base.minutes = p.minutes; base.minutesOfficial = true; }
  else if (pattern === "quiz") { base.minutes = 10; base.minutesOfficial = true; }
  else base.minutes = edTrainingMinutes(pattern, base.marks);
  base.typeSplit = p.typeSplit || null;
  /* الأسئلة القصيرة مخرج واحد: لا هدف مستويات ولو وثّقت نسب المادة */
  base.levelWeights = pattern === "quiz" ? null : (p.levelWeights || null);
  base.levelMapped = !!p.levelMapped && pattern !== "quiz";
  if (p.note) base.notes.push(p.note);
  if (pattern === "short" && !base.minutesOfficial)
    base.notes.push("الوثيقة تحدد الزمن بحصة دراسية واحدة دون دقائق منصوصة؛ المؤقّت هنا تدريبي");
  if (pattern === "final" && !base.minutesOfficial)
    base.notes.push("زمن النهائي غير منصوص في المستخرج الموثق لهذه المادة؛ المؤقّت هنا تدريبي");
  if (!base.typeSplit && pattern !== "quiz")
    base.notes.push("نسبة موضوعي/مقالي غير منصوصة في المستخرج الموثق لهذه المادة/النمط؛ مزيج الأسئلة تدريبي");
  if (!base.levelWeights && pattern !== "quiz")
    base.notes.push(base.levelRaw
      ? "المستويات في الوثيقة: " + base.levelRaw + "؛ لا هدف نسبي يُفرض على التجميع"
      : "لا نسبة مستويات مستخرجة بثقة لهذه المادة؛ لا هدف نسبي يُفرض على التجميع");
  if (base.levelMapped)
    base.notes.push("نسبة الوثيقة " + base.levelRaw + " بمستويين؛ رسمها على مستويات التطبيق الثلاثة (معرفة 70، تطبيق/قدرات عليا 15/15) تحويل تدريبي معلن");
  return base;
}
function edDefaultPattern(grade, subject) {
  var g = +grade || 5;
  if (g <= 2) return "quiz";
  if (g <= 4) return "short";
  var fin = edResolve(g, subject, "final");
  return fin.available ? "final" : "short";
}
function edPatternOptions(grade, subject) {
  return ED_PATTERNS.map(function (p) {
    var spec = edResolve(grade, subject, p.id);
    return { id: p.id, name: p.name, spec: spec, plan: spec.available ? edPlan(spec) : null };
  });
}

/* ---------- خطة التجميع من المواصفة ----------
   أهداف الدرجات لأنواع الأسئلة + أوزان المستويات + حدود النمط.
   كل جزء تدريبي موسوم في plan.labels حتى تعرضه الواجهة والورقة بصدق. */
function edPlan(spec) {
  var size = spec.marks;
  var targets, typeOfficial = false, labels = [];
  if (spec.pattern === "quiz") {
    /* سؤال أو سؤالان كتابيان لمخرج واحد (تعريف الوثيقة) */
    targets = { essay: size, mcq: 0, closed: 0 };
    labels.push("سؤال أو سؤالان كتابيان لمخرج واحد كما عرّفت الوثيقة الأسئلة القصيرة");
  } else if (spec.typeSplit) {
    var essay = Math.round(size * spec.typeSplit.essay / 100);
    var objective = size - essay;
    var mcq = Math.ceil(objective / 2);
    targets = { essay: essay, mcq: mcq, closed: objective - mcq };
    typeOfficial = true;
    labels.push("موضوعي " + edAr(spec.typeSplit.objective) + "٪ / مقالي " +
      edAr(spec.typeSplit.essay) + "٪ وفق وثيقة المادة");
    labels.push("تقسيم الموضوعي بين اختيار من متعدد ومغلق تقسيم تدريبي (غير منصوص)");
  } else {
    var e2 = Math.round(size * 0.5), m2 = Math.round(size * 0.35);
    targets = { essay: e2, mcq: m2, closed: Math.max(0, size - e2 - m2) };
    labels.push("مزيج تدريبي: مقالي ٥٠٪ / اختيار من متعدد ٣٥٪ / مغلق ١٥٪ (الوثيقة بلا نسبة منصوصة هنا)");
  }
  if (!spec.marksOfficial) labels.push("درجة الورقة تدريبية (غير موثقة كدرجة ورقة واحدة)");
  if (!spec.minutesOfficial) labels.push("الزمن تدريبي (غير منصوص بالدقائق)");
  else if (spec.pattern === "quiz") labels.push("الزمن ≤١٠ دقائق وفق الوثيقة العامة");
  else labels.push("الزمن منصوص في وثيقة المادة");
  if (spec.levelWeights && !spec.levelMapped)
    labels.push("مستويات " + edAr(spec.levelWeights["معرفة"]) + "/" +
      edAr(spec.levelWeights["تطبيق"]) + "/" + edAr(spec.levelWeights["قدرات عليا"]) +
      " وفق وثيقة المادة");
  else if (spec.levelMapped)
    labels.push("مستويات الوثيقة " + spec.levelRaw + " بتحويل تدريبي معلن على ثلاثة مستويات");
  else if (spec.pattern !== "quiz")
    labels.push("لا هدف مستويات رسمياً؛ توازن تدريبي فقط");
  return {
    pattern: spec.pattern, size: size, minutes: spec.minutes,
    minutesOfficial: spec.minutesOfficial, marksOfficial: spec.marksOfficial,
    targets: targets, typeSplitOfficial: typeOfficial,
    typeSplit: spec.typeSplit,
    levelWeights: spec.levelWeights, levelMapped: spec.levelMapped,
    levelOfficial: !!spec.levelWeights && !spec.levelMapped,
    maxItems: spec.pattern === "quiz" ? 2 : null,
    labels: labels
  };
}

/* ---------- التوزيع الفعلي والانحراف عن الهدف ---------- */
var ED_LEVELS = ["معرفة", "تطبيق", "قدرات عليا"];
var ED_TYPE_NAME = { mcq: "اختيار من متعدد", tf: "صح / خطأ", tfj: "صح / خطأ مع التعليل",
  fill: "إكمال الفراغ", match: "مطابقة", order: "ترتيب", essay: "سؤال مقالي" };
function edDistribution(items) {
  var byLevel = {}, byType = {}, total = 0, objective = 0, essay = 0;
  ED_LEVELS.forEach(function (l) { byLevel[l] = { marks: 0, n: 0 }; });
  Object.keys(ED_TYPE_NAME).forEach(function (t) { byType[t] = { marks: 0, n: 0 }; });
  (items || []).forEach(function (x) {
    total += x.marks;
    if (byLevel[x.lv]) { byLevel[x.lv].marks += x.marks; byLevel[x.lv].n++; }
    if (byType[x.type]) { byType[x.type].marks += x.marks; byType[x.type].n++; }
    if (x.type === "essay") essay += x.marks;
    else if (x.type === "tfj") { objective += x.autoMarks || 0; essay += x.justifyMarks || 0; }
    else objective += x.marks;
  });
  function pct(v) { return total ? Math.round(v / total * 100) : 0; }
  return { total: total, n: (items || []).length, byLevel: byLevel, byType: byType,
    objective: objective, essay: essay, objectivePct: pct(objective), essayPct: pct(essay) };
}
function edAssessActual(spec, plan, items) {
  var d = edDistribution(items), warnings = [];
  if (d.total < plan.size)
    warnings.push("بنك المادة يكفي الآن لـ" + window.arN(d.total,"درجة")+" من " + edAr(plan.size) +
      " دون تكرار أسئلة؛ هذا اختبارك الفعلي كما هو موضح");
  if (spec.typeSplit && Math.abs(d.essayPct - spec.typeSplit.essay) > 5)
    warnings.push("نسبة المقالي الفعلية " + edAr(d.essayPct) + "٪ مقابل هدف الوثيقة " +
      edAr(spec.typeSplit.essay) + "٪؛ بنك المقالي لهذه المادة لا يبلغ الهدف بعد، وعُوّض النقص بأسئلة موضوعية");
  if (!d.byType.essay.n && spec.pattern !== "quiz")
    warnings.push("لا أسئلة مقالية في هذا الاختبار لأن بنك المقالي لهذه المادة لم يصل بعد؛ الاختبار موضوعي فقط هذه المرة");
  if (spec.pattern === "quiz" && d.n > 2)
    warnings.push("تجاوز الاختبار سؤالين خلافاً لتعريف الأسئلة القصيرة في الوثيقة");
  return { dist: d, warnings: warnings };
}

/* ---------- معاينة صادقة بمرجع النمط (HTML للواجهة) ---------- */
function edSpecReference(spec) {
  var bits = [spec.patternName + " — " + spec.subject + "، الصف " + edAr(spec.grade)];
  bits.push(window.arN(spec.marks,"درجة")+"" + (spec.marksOfficial ? " (وثيقة المادة)" : " (تدريبي)"));
  bits.push(window.arN(spec.minutes,"دقيقة")+"" + (spec.minutesOfficial ? " (منصوص)" : " (تدريبي)"));
  if (spec.contribution != null)
    bits.push("مساهمة الأداة في المادة " + edAr(spec.contribution) + " من ١٠٠" +
      (spec.occurrences ? " (" + spec.occurrences + ")" : ""));
  return bits.join(" · ");
}
function edPreviewHtml(spec, plan, items) {
  var a = edAssessActual(spec, plan, items), d = a.dist;
  var h = '<div class="ed-spec" dir="rtl">';
  h += '<p class="sub" style="margin:0 0 6px"><b>' + edEsc(edSpecReference(spec)) + '</b></p>';
  h += '<p class="sub" style="margin:0 0 6px">المرجع: ' + edEsc(spec.source.title) + '</p>';
  h += '<p class="sub" style="margin:0 0 6px">' + edEsc(spec.definition) + '</p>';
  h += '<ul class="sub" style="margin:0 0 8px;padding-inline-start:20px">' +
    plan.labels.map(function (l) { return "<li>" + edEsc(l) + "</li>"; }).join("") + "</ul>";
  h += '<table class="tbl"><tr><th>القسم</th><th>الأسئلة</th><th>الدرجات الفعلية</th><th>الهدف</th></tr>';
  var objN = d.n - d.byType.essay.n;
  h += "<tr><td>الموضوعي</td><td>" + edAr(objN) + "</td><td>" + edAr(d.objective) +
    " (" + edAr(d.objectivePct) + "٪)</td><td>" +
    (spec.typeSplit ? edAr(spec.typeSplit.objective) + "٪ وفق الوثيقة" : "مزيج تدريبي") + "</td></tr>";
  h += "<tr><td>المقالي والتعليل</td><td>" + edAr(d.byType.essay.n) + "</td><td>" + edAr(d.essay) +
    " (" + edAr(d.essayPct) + "٪)</td><td>" +
    (spec.typeSplit ? edAr(spec.typeSplit.essay) + "٪ وفق الوثيقة" : "مزيج تدريبي") + "</td></tr></table>";
  if (spec.pattern !== "quiz") {
    h += '<table class="tbl" style="margin-top:10px"><tr><th>المستوى</th><th>درجاته الفعلية</th>' +
      "<th>نسبته الفعلية</th><th>" +
      (plan.levelOfficial ? "هدف وثيقة المادة" : plan.levelMapped ? "هدف محوَّل تدريبياً" : "الهدف") +
      "</th></tr>";
    ED_LEVELS.forEach(function (l) {
      var m = d.byLevel[l].marks, p = d.total ? Math.round(m / d.total * 100) : 0;
      var target = plan.levelWeights ? edAr(plan.levelWeights[l]) + "٪"
        : "لا نسبة في الوثيقة";
      h += "<tr><td>" + l + "</td><td>" + edAr(m) + "</td><td>" + edAr(p) + "٪</td><td>" +
        target + "</td></tr>";
    });
    h += "</table>";
  }
  spec.notes.forEach(function (n) {
    h += '<p class="sub" style="margin:8px 0 0">' + edEsc(n) + "</p>";
  });
  a.warnings.forEach(function (w) {
    h += '<div class="banner warn" style="margin-top:10px"><span>ℹ️</span><div>' +
      edEsc(w) + "</div></div>";
  });
  return h + "</div>";
}

/* ---------- ورقة اختبار جاهزة للتحميل (HTML مستقل) ----------
   variant: "paper" أسئلة فارغة للكتابة بلا أي إجابة،
            "answers" نسخة إجابة نموذجية منفصلة.
   صفر موارد خارجية: الخط يمرَّر مضمّناً base64 من نفس الأصل (fontCss)،
   والمرجع يُذكر باسم الوثيقة نصاً دون رابط. */
var ED_PAPER_CSS = [
  "*{box-sizing:border-box}body{margin:0;background:#EEF1F8;color:#14213D;",
  "font-family:'Tajawal',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;line-height:1.75}",
  ".paper{max-width:820px;margin:0 auto;background:#FEFDF8;padding:26px 26px 20px}",
  ".p-head{background:linear-gradient(135deg,#1B3870,#0D1E49);color:#fff;border-radius:16px;",
  "padding:20px 22px;border-bottom:5px solid #D7A649}",
  ".p-brand{font-size:29px;font-weight:800;line-height:1.2}.p-brand i{color:#D7A649;font-style:normal}",
  ".p-title{font-size:21px;font-weight:800;margin:6px 0 2px}.p-head small{color:#C9D6F2}",
  ".p-meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin:16px 0 6px}",
  ".p-meta div{background:#F3F5FA;border:1px solid #E3E7F1;border-radius:12px;padding:9px 12px}",
  ".p-meta small{display:block;color:#5B6785;font-size:12.5px}.p-meta b{font-size:16px}",
  ".p-blank{display:inline-block;min-width:150px;border-bottom:2px dotted #8A94AD;color:transparent}",
  ".p-scorebox{border:2px solid #D7A649;background:#FFF6E3;border-radius:12px;padding:9px 14px;",
  "font-weight:800;text-align:center}",
  ".p-inst{background:#FFF6DD;border:1px solid #EBD38A;border-radius:12px;padding:11px 15px;margin:14px 0}",
  ".p-inst h3{margin:0 0 4px;font-size:16px;color:#0C1B3A}.p-inst ul{margin:4px 0;padding-inline-start:22px}",
  ".p-sec{margin:22px 0 4px;color:#0C1B3A;font-size:19px;font-weight:800;",
  "border-inline-start:5px solid #D7A649;padding-inline-start:9px}",
  ".p-q{border:1px solid #E3E7F1;border-radius:14px;padding:13px 16px;margin:0 0 12px;background:#fff}",
  ".p-qh{display:flex;flex-wrap:wrap;gap:7px;align-items:center;margin-bottom:5px}",
  ".p-pill{font-size:12px;border-radius:99px;padding:2px 10px;background:#F5EAD0;color:#7a5a12;font-weight:700}",
  ".p-pill.lv{background:#E9EFFB;color:#142A5B}",
  ".p-mark{margin-inline-start:auto;font-weight:800;color:#0C1B3A}",
  ".p-qt{font-weight:700;font-size:16.5px;margin:4px 0 8px;white-space:pre-wrap;word-break:break-word}",
  ".p-opts{list-style:none;margin:6px 0;padding:0;display:grid;gap:7px}",
  ".p-opts li{display:flex;gap:9px;align-items:flex-start}",
  ".p-circle{flex:none;width:21px;height:21px;border:2px solid #142A5B;border-radius:50%;",
  "text-align:center;line-height:19px;font-size:12.5px;font-weight:800;color:#142A5B;margin-top:3px}",
  ".p-tf{display:flex;gap:26px;margin:8px 0}.p-tf span{display:flex;gap:8px;align-items:center;font-weight:700}",
  ".p-box{flex:none;width:21px;height:21px;border:2px solid #142A5B;border-radius:5px;display:inline-block}",
  ".p-lines{margin:8px 0 2px;background-image:repeating-linear-gradient(to bottom,transparent 0,transparent 33px,#C9D2E6 33px,#C9D2E6 34px)}",
  ".p-blankline{border-bottom:2px dotted #8A94AD;min-height:34px;margin:6px 0}",
  ".p-match{width:100%;border-collapse:collapse;font-size:15.5px}",
  ".p-match td{border:1px solid #E3E7F1;padding:8px 10px;vertical-align:top;width:50%}",
  ".p-order{list-style:none;margin:6px 0;padding:0;display:grid;gap:7px}",
  ".p-order li{display:flex;gap:9px;align-items:center}",
  ".p-numbox{flex:none;width:30px;height:30px;border:2px solid #142A5B;border-radius:8px}",
  ".p-ans{background:#E4F4EA;border-radius:10px;padding:9px 12px;margin:6px 0;white-space:pre-wrap;word-break:break-word}",
  ".p-ans b{color:#1E7B3C}.p-why{color:#5B6785;font-size:14px;white-space:pre-wrap}",
  ".p-rubric{margin:6px 0;padding-inline-start:22px}",
  ".p-foot{margin-top:22px;border-top:2px solid #D7A649;padding-top:12px;color:#5B6785;",
  "font-size:13.5px;text-align:center}",
  ".p-printbtn{display:block;margin:16px auto 4px;padding:13px 30px;font:inherit;font-weight:800;",
  "background:#D7A649;color:#0C1B3A;border:0;border-radius:12px;cursor:pointer;min-height:48px}",
  "@page{size:A4;margin:14mm}",
  "@media print{body{background:#fff}.paper{max-width:none;padding:0}.p-printbtn{display:none}",
  ".p-q,.p-meta div,.p-inst{break-inside:avoid}.p-sec{break-after:avoid}",
  ".p-head{-webkit-print-color-adjust:exact;print-color-adjust:exact}}"
].join("");

function edRuledLines(marks) {
  var n = Math.max(3, Math.min(16, Math.round(marks * 2)));
  return '<div class="p-lines" style="height:' + (n * 34) + 'px" aria-hidden="true"></div>';
}
function edItemOrder(item) {
  if (item.type === "mcq")
    return (item.order && item.order.length === item.o.length)
      ? item.order : item.o.map(function (_, i) { return i; });
  return null;
}
function edPaperQuestion(item, idx, variant) {
  var answers = variant === "answers";
  var h = '<div class="p-q"><div class="p-qh">' +
    '<span class="p-pill">السؤال ' + edAr(idx + 1) + "</span>" +
    '<span class="p-pill">' + ED_TYPE_NAME[item.type] + "</span>" +
    (item.lv ? '<span class="p-pill lv">' + edEsc(item.lv) + "</span>" : "") +
    (item.unit ? '<span class="p-pill lv">' + edEsc(item.unit) + "</span>" : "") +
    '<span class="p-mark">(' + edMarksWord(item.marks) + ")</span></div>" +
    '<p class="p-qt">' + edEsc(item.q) + "</p>";
  if (item.type === "mcq") {
    var letters = "أبجدھوزح";
    h += '<ul class="p-opts">' + edItemOrder(item).map(function (oi, k) {
      var mark = answers && oi === 0 ? " ✓" : "";
      return "<li><span class=\"p-circle\">" + letters[k] + "</span><span>" +
        edEsc(item.o[oi]) + mark + "</span></li>";
    }).join("") + "</ul>";
    if (answers) h += '<div class="p-ans"><b>الإجابة الصحيحة:</b> ' + edEsc(item.o[0]) + "</div>";
  } else if (item.type === "tf" || item.type === "tfj") {
    h += '<div class="p-tf"><span><span class="p-box"></span>صح</span>' +
      '<span><span class="p-box"></span>خطأ</span></div>';
    if (item.type === "tfj") {
      h += "<p style=\"margin:6px 0 0\"><b>التعليل:</b></p>" +
        (answers ? "" : edRuledLines(item.justifyMarks || 1));
    }
    if (answers) {
      h += '<div class="p-ans"><b>الإجابة الصحيحة:</b> ' + (item.a ? "صح" : "خطأ") +
        (item.type === "tfj" && item.model ? "<br><b>التعليل النموذجي:</b> " + edEsc(item.model) : "") +
        "</div>";
    }
  } else if (item.type === "fill") {
    if (!answers) h += '<div class="p-blankline" aria-hidden="true"></div>';
    else h += '<div class="p-ans"><b>الإجابة المقبولة:</b> ' +
      edEsc((item.accept || []).join(" / ")) + "</div>";
  } else if (item.type === "match") {
    var rightOrder = (item.rightOrder && item.rightOrder.length === item.pairs.length)
      ? item.rightOrder : item.pairs.map(function (_, i) { return i; }).reverse();
    h += '<table class="p-match"><tr><td><b>العمود الأول</b></td><td><b>العمود الثاني</b></td></tr>';
    item.pairs.forEach(function (pr, i) {
      h += "<tr><td>" + edAr(i + 1) + ". " + edEsc(pr.left) +
        (answers ? ' <b>← ' + edEsc(pr.right) + "</b>" : ' <span class="p-blank">....</span>') +
        "</td><td>" + "أبجدھوزح"[i] + ". " + edEsc(item.pairs[rightOrder[i]].right) + "</td></tr>";
    });
    h += "</table>";
    if (!answers) h += '<p class="p-why">اكتب حرف الإجابة المناسبة من العمود الثاني بجانب كل عنصر في العمود الأول.</p>';
  } else if (item.type === "order") {
    var present = (item.presentOrder && item.presentOrder.length === item.items.length)
      ? item.presentOrder : item.items.map(function (_, i) { return i; });
    h += '<ul class="p-order">' + present.map(function (ii) {
      var pos = answers ? item.correctOrder.indexOf(item.items[ii]) + 1 : null;
      return '<li><span class="p-numbox">' +
        (answers ? '<b style="display:block;text-align:center;line-height:28px">' + edAr(pos) + "</b>" : "") +
        "</span><span>" + edEsc(item.items[ii]) + "</span></li>";
    }).join("") + "</ul>";
    if (!answers) h += '<p class="p-why">اكتب رقم الترتيب الصحيح في المربع بجانب كل عنصر.</p>';
    else h += '<div class="p-ans"><b>الترتيب الصحيح:</b> ' +
      item.correctOrder.map(function (t, i) { return edAr(i + 1) + ". " + edEsc(t); }).join(" ← ") + "</div>";
  } else if (item.type === "essay") {
    if (!answers) h += edRuledLines(item.marks);
    else {
      if (item.model) h += '<div class="p-ans"><b>الإجابة النموذجية:</b> ' + edEsc(item.model) + "</div>";
      if (item.rubric && item.rubric.length)
        h += '<p style="margin:8px 0 2px"><b>سلّم عناصر الإجابة:</b></p><ul class="p-rubric">' +
          item.rubric.map(function (r) {
            return "<li>" + edEsc(r.t) + " <small>(" + edMarksWord(r.m) + ")</small></li>";
          }).join("") + "</ul>";
    }
  }
  if (answers && item.why) h += '<p class="p-why">' + edEsc(item.why) + "</p>";
  if (answers && item.src) h += '<p class="p-why">المصدر: ' + edEsc(item.src) + "</p>";
  return h + "</div>";
}

function edPaperBody(exam, variant) {
  /* exam: {spec, plan, items, name, gradeName, dateText} */
  var spec = exam.spec, plan = exam.plan, items = exam.items || [];
  var answers = variant === "answers";
  var d = edDistribution(items);
  var objItems = items.filter(function (x) { return x.type !== "essay"; });
  var essItems = items.filter(function (x) { return x.type === "essay"; });
  var title = spec.patternName + (answers ? " — نسخة الإجابة النموذجية" : " — ورقة أسئلة");
  var h = '<div class="paper" dir="rtl" lang="ar">';
  h += '<div class="p-head"><div class="p-brand">منهج<i>.</i></div>' +
    '<div class="p-title">' + edEsc(title) + "</div>" +
    "<small>" + edEsc(spec.subject) + " · الصف " + edAr(spec.grade) +
    " · وفق وثيقة تقويم تعلم الطلبة، وزارة التعليم بسلطنة عُمان</small></div>";
  h += '<div class="p-meta">' +
    "<div><small>اسم الطالب</small><b>" +
      (exam.name ? edEsc(exam.name) : '<span class="p-blank">....................</span>') + "</b></div>" +
    "<div><small>الصف</small><b>" + edEsc(exam.gradeName || ("الصف " + edAr(spec.grade))) + "</b></div>" +
    "<div><small>المادة</small><b>" + edEsc(spec.subject) + "</b></div>" +
    "<div><small>التاريخ</small><b>" +
      (exam.dateText ? edEsc(exam.dateText) : '<span class="p-blank">....................</span>') + "</b></div>" +
    "<div><small>زمن الاختبار</small><b>" + window.arN(spec.minutes,"دقيقة")+"" +
      (spec.minutesOfficial ? "" : " (تدريبي)") + "</b></div>" +
    "<div><small>الدرجة الكلية</small><b>" + window.arN(d.total,"درجة")+"" +
      (d.total !== plan.size ? " من " + edAr(plan.size) + " مستهدفة" : "") + "</b></div>" +
    '<div class="p-scorebox">درجة الطالب: ______ / ' + edAr(d.total) + "</div></div>";
  h += '<div class="p-inst"><h3>تعليمات الاختبار</h3><ul>' +
    "<li>" + edEsc(spec.definition) + "</li>" +
    "<li>المرجع: " + edEsc(spec.source.title) + ".</li>" +
    plan.labels.map(function (l) { return "<li>" + edEsc(l) + "</li>"; }).join("") +
    (answers
      ? "<li>هذه نسخة الإجابة النموذجية منفصلة عن ورقة الأسئلة؛ قارن بها إجابتك بعد الانتهاء، ودرجة المقالي تقدير ذاتي موجّه بسلّم العناصر لا تصحيح معلم ولا ذكاء اصطناعي.</li>"
      : "<li>أجب في الورقة نفسها: ضع علامة على اختيارك، واكتب إجابتك المقالية بأسلوبك في السطور المخصصة.</li>") +
    "<li>عدد الأسئلة " + edAr(items.length) + "، ودرجة كل سؤال مكتوبة بجانبه.</li>" +
    "</ul></div>";
  var idx = 0;
  function section(list, heading, marks) {
    if (!list.length) return "";
    var s = '<h2 class="p-sec">' + heading + " (" + edMarksWord(marks) + ")</h2>";
    list.forEach(function (item) { s += edPaperQuestion(item, idx++, variant); });
    return s;
  }
  if (objItems.length && essItems.length) {
    h += section(objItems, "القسم الأول: الأسئلة الموضوعية", d.objective);
    h += section(essItems, "القسم الثاني: الأسئلة المقالية — اكتب بأسلوبك", d.essay);
  } else {
    h += section(items, spec.patternName, d.total);
  }
  h += '<div class="p-foot">تطبيق «منهج» · إعداد أ. أيمن البلوشي · وفق مناهج وزارة التعليم بسلطنة عُمان<br>' +
    (answers ? "نسخة إجابة نموذجية تدريبية وُلّدت على جهازك دون إرسال أي بيانات."
             : "ورقة اختبار تدريبية ذاتية وُلّدت على جهازك دون إرسال أي بيانات؛ لا تدخل في نتيجتك المدرسية.") +
    "</div></div>";
  return h;
}
function edPaperStandalone(exam, fontCss, variant) {
  variant = variant === "answers" ? "answers" : "paper";
  return "<!doctype html>\n<html lang=\"ar\" dir=\"rtl\">\n<head>\n<meta charset=\"utf-8\">\n" +
    "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n" +
    "<title>" + edEsc(exam.spec.patternName) + " — " + edEsc(exam.spec.subject) +
    " — الصف " + edAr(exam.spec.grade) +
    (variant === "answers" ? " — الإجابة النموذجية" : " — ورقة أسئلة") + "</title>\n" +
    "<style>" + (fontCss || "") + ED_PAPER_CSS + "</style>\n</head>\n<body>\n" +
    edPaperBody(exam, variant) +
    '<button class="p-printbtn" onclick="window.print()">اطبع / احفظ PDF</button>' +
    "\n</body>\n</html>\n";
}
function edPaperFilename(spec, dateISO, variant) {
  var d = new Date(dateISO || Date.now());
  var iso = isNaN(d) ? "exam" : d.getFullYear() + "-" +
    ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  return "manhaj-" + (variant === "answers" ? "answers" : "paper") + "-" +
    spec.pattern + "-g" + spec.grade + "-" + iso + ".html";
}

/* تصدير للاختبارات الآلية (Node) وللاستخدام داخل exam.js في المتصفح */
var MANHAJ_EXAMDOC = {
  ED_PATTERNS: ED_PATTERNS, ED_DEFINITION: ED_DEFINITION, ED_TABLE: ED_TABLE,
  edEsc: edEsc, edAr: edAr, edMarksWord: edMarksWord, edFamily: edFamily,
  edResolve: edResolve, edDefaultPattern: edDefaultPattern,
  edPatternOptions: edPatternOptions, edPlan: edPlan,
  edDistribution: edDistribution, edAssessActual: edAssessActual,
  edSpecReference: edSpecReference, edPreviewHtml: edPreviewHtml,
  edPaperBody: edPaperBody, edPaperStandalone: edPaperStandalone,
  edPaperFilename: edPaperFilename, ED_PAPER_CSS: ED_PAPER_CSS
};
if (typeof window !== "undefined") window.MANHAJ_EXAMDOC = MANHAJ_EXAMDOC;
if (typeof module !== "undefined" && module.exports) module.exports = MANHAJ_EXAMDOC;
