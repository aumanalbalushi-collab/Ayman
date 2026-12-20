if(!window.arN){window.arN=function(n,w){var F={"درجة":["درجة واحدة","درجتان","درجات","درجة"],"دقيقة":["دقيقة واحدة","دقيقتان","دقائق","دقيقة"],"كتاب":["كتاب واحد","كتابان","كتب","كتاباً"],"سؤال":["سؤال واحد","سؤالان","أسئلة","سؤالاً"],"ملف":["ملف واحد","ملفان","ملفات","ملفاً"]};w=w==="ملفاً"?"ملف":w;w=w==="سؤالاً"||w==="أسئلة"?"سؤال":w;var f=F[w],x=Number(n),d=function(v){return String(v).replace(/\d/g,function(c){return "٠١٢٣٤٥٦٧٨٩"[c]}).replace(".","٫")};if(!f||isNaN(x))return d(n)+" "+w;if(x!==Math.floor(x))return d(x)+" "+f[3];if(x===1)return f[0];if(x===2)return f[1];var r=x%100;return d(x)+" "+(r>=3&&r<=10?f[2]:f[3])}}
/* ============================================================
   منهج — المرحلة الثامنة / فريق ٢
   «امتحانات سابقة واستماع» + «ملف أعمالي Portfolio» + «قوالب بمعايير رسمية»
   ------------------------------------------------------------
   - روابط الامتحانات السابقة: مكتبة «زاويتي» الرسمية لوزارة التعليم
     (home.moe.gov.om) فقط. كل رابط هنا فُتح وتُحقق منه فعلياً
     2026-12-15 بجولات متباعدة (انظر links-verified.md).
     لا إعادة استضافة ولا سحب ملفات: روابط لصفحات التصنيف الرسمية،
     والطالب يرشّح المادة/العام/الفصل بمرشحات الموقع الرسمي نفسه.
   - Portfolio والقوالب: محلية ١٠٠٪ في S.pp داخل حالة التطبيق.
     لا حسابات، لا تتبع، لا شبكة (لا fetch/XHR/beacon) إطلاقاً.
   - التمييز الصريح: كل معيار موسوم «رسمي» (من وثيقة تقويم رسمية
     بمصدرها وصفحتها) أو «تنظيمي» (مساعدة ترتيب من التطبيق،
     ليست نصاً رسمياً). تعليمات معلم الطالب هي المرجع دائماً.
   - تُحمَّل كسولاً عند فتح مساراتها فقط (انظر INTEGRATION.md).
   المنطق النقي قابل للاختبار في Node: test-pastpapers.js
   ============================================================ */
"use strict";
var PP = (function () {
var W = (typeof window !== "undefined") ? window : globalThis;

/* ================= بيانات رسمية موثقة ================= */
/* مصدر كل ما يلي: مكتبة زاويتي الرسمية، تحقق 2026-12-15.
   الأعداد كما عرضها الموقع الرسمي وقت التحقق؛ قد تتغير بإضافة ملفات. */
var ZAWITY = {
  root: "https://home.moe.gov.om/ar/zawity/0/page/8",
  totalFiles: 1330,
  verifiedOn: "2026-12-15",
  filters: ["الصف", "العام الدراسي", "الفصل الدراسي", "المادة"],
  /* years: أعداد الملفات لكل عام كما ظهرت في صفحة الصف الرسمية.
     yearUrl فقط حيث فُتح الرابط فعلياً وتُحقق منه؛ غيره null عمداً
     (لا روابط مخترعة) ويُختار العام من داخل صفحة الصف الرسمية.
     مرحلة ٩ (2026-12-15): فُتحت صفحات أعوام ٥/٦/٨/٩/١٠/١١ كاملة
     وتطابقت أعدادها. مرحلة ١٠ (2026-12-20): فُتحت صفحتا السابع
     والثاني عشر وأعوامهما الخمسة الباقية فاكتملت روابط الأعوام
     ٢٤/٢٤ بلا أي null — كلها مفتوحة فعلياً لا مستنتجة. */
  grades: [
    { g:5,  name:"الخامس",       url:"https://home.moe.gov.om/ar/zawity/4", files:142,
      years:[["2025-2026",9,"https://home.moe.gov.om/ar/zawity/20"],["2024-2025",12,"https://home.moe.gov.om/ar/zawity/19"],["2023-2024",121,"https://home.moe.gov.om/ar/zawity/18"]],
      subjects:["اللغة العربية","التربية الإسلامية","اللغة الإنجليزية","الرياضيات","العلوم","الدراسات الاجتماعية"],
      listening:"في 2025-2026: تسجيلات استماع إنجليزية (دور أول صباحية/مسائية ودور ثانٍ) بجانب الامتحان؛ وفي قوائم الأعوام الأقدم نص الاستماع (ملف) بجانب الأسئلة ونموذج الإجابة مصنفاً بالمحافظة والدور/الفترة" },
    { g:6,  name:"السادس",       url:"https://home.moe.gov.om/ar/zawity/5", files:131,
      years:[["2025-2026",9,"https://home.moe.gov.om/ar/zawity/23"],["2024-2025",12,"https://home.moe.gov.om/ar/zawity/22"],["2023-2024",110,"https://home.moe.gov.om/ar/zawity/21"]],
      subjects:["اللغة العربية","التربية الإسلامية","اللغة الإنجليزية","الرياضيات","العلوم","الدراسات الاجتماعية"],
      listening:"نص الاستماع (ملف قابل للتحميل) ضمن ملفات اللغة الإنجليزية، بجانب الأسئلة ونموذج الإجابة، مصنفة بالمحافظة والدور/الفترة" },
    { g:7,  name:"السابع",       url:"https://home.moe.gov.om/ar/zawity/6", files:149,
      years:[["2025-2026",9,"https://home.moe.gov.om/ar/zawity/26"],["2024-2025",14,"https://home.moe.gov.om/ar/zawity/25"],["2023-2024",126,"https://home.moe.gov.om/ar/zawity/24"]],
      subjects:["اللغة العربية","التربية الإسلامية","اللغة الإنجليزية","الرياضيات","العلوم","الدراسات الاجتماعية"],
      listening:"في 2025-2026: تسجيلات استماع إنجليزية (دور أول صباحية/مسائية ودور ثانٍ) بجانب الامتحان؛ وفي قوائم الأعوام الأقدم نص الاستماع (ملف) بجانب الأسئلة ونموذج الإجابة مصنفاً بالمحافظة والدور/الفترة" },
    { g:8,  name:"الثامن",       url:"https://home.moe.gov.om/ar/zawity/7", files:156,
      years:[["2025-2026",9,"https://home.moe.gov.om/ar/zawity/29"],["2024-2025",15,"https://home.moe.gov.om/ar/zawity/28"],["2023-2024",132,"https://home.moe.gov.om/ar/zawity/27"]],
      subjects:["اللغة العربية","التربية الإسلامية","اللغة الإنجليزية","الرياضيات","العلوم","الدراسات الاجتماعية"],
      listening:"نص الاستماع (ملف قابل للتحميل) ضمن ملفات اللغة الإنجليزية، بجانب الأسئلة ونموذج الإجابة، مصنفة بالمحافظة والدور/الفترة" },
    { g:9,  name:"التاسع",       url:"https://home.moe.gov.om/ar/zawity/8", files:208,
      years:[["2025-2026",10,"https://home.moe.gov.om/ar/zawity/32"],["2024-2025",19,"https://home.moe.gov.om/ar/zawity/31"],["2023-2024",179,"https://home.moe.gov.om/ar/zawity/30"]],
      subjects:["اللغة العربية","التربية الإسلامية","اللغة الإنجليزية","الرياضيات","الفيزياء","الكيمياء","الأحياء","الدراسات الاجتماعية"],
      listening:"تسجيلات استماع للغة الإنجليزية (دور أول — فترتان صباحية ومسائية في 2025-2026 فصل أول) ونصوص استماع في ملفات الأعوام/المحافظات، بجانب الأسئلة ونموذج الإجابة" },
    { g:10, name:"العاشر",       url:"https://home.moe.gov.om/ar/zawity/1", files:52,
      years:[["2025-2026",10,"https://home.moe.gov.om/ar/zawity/11"],["2024-2025",18,"https://home.moe.gov.om/ar/zawity/10"],["2023-2024",24,"https://home.moe.gov.om/ar/zawity/9"]],
      subjects:["اللغة العربية","التربية الإسلامية","اللغة الإنجليزية","الرياضيات","الفيزياء","الكيمياء","الأحياء","الدراسات الاجتماعية"],
      listening:"تسجيل الاستماع للغة الإنجليزية (دور أول ودور ثانٍ) بجانب الأسئلة ونموذج الإجابة" },
    { g:11, name:"الحادي عشر",   url:"https://home.moe.gov.om/ar/zawity/2", files:92,
      years:[["2025-2026",24,"https://home.moe.gov.om/ar/zawity/14"],["2024-2025",32,"https://home.moe.gov.om/ar/zawity/13"],["2023-2024",36,"https://home.moe.gov.om/ar/zawity/12"]],
      subjects:["اللغة العربية","التربية الإسلامية","اللغة الإنجليزية","مهارات اللغة الإنجليزية","الرياضيات الأساسية","الرياضيات المتقدمة","الفيزياء","الكيمياء","الأحياء","العلوم البيئية","الدراسات الاجتماعية","الحضارة الإسلامية","الجغرافيا الاقتصادية","هذا وطني","اللغة الألمانية","اللغة الصينية"],
      listening:"تسجيل الاستماع للغة الإنجليزية ولمهارات اللغة الإنجليزية (دور أول ودور ثانٍ) بجانب الأسئلة ونموذج الإجابة" },
    { g:12, name:"الثاني عشر",   url:"https://home.moe.gov.om/ar/zawity/3", files:400,
      years:[["2025-2026",99,"https://home.moe.gov.om/ar/zawity/17"],["2024-2025",117,"https://home.moe.gov.om/ar/zawity/16"],["2023-2024",184,"https://home.moe.gov.om/ar/zawity/15"]],
      subjects:["اللغة العربية","التربية الإسلامية","اللغة الإنجليزية","مهارات اللغة الإنجليزية","الرياضيات الأساسية","الرياضيات المتقدمة","الفيزياء","الكيمياء","الأحياء","العلوم البيئية","هذا وطني","التاريخ (العالم من حولي)","الجغرافيا والتقنيات الحديثة","تقنية المعلومات","دراسات الأعمال","الاقتصاد","الفنون التشكيلية","المهارات الموسيقية","الرياضة المدرسية","اللغة الفرنسية","اللغة الألمانية"],
      listening:"تسجيلات استماع مصنفة بالفصل والدور والعام (إنجليزية أساسية/اختيارية ومهارات، وفرنسية وألمانية) بجانب الامتحانات؛ وصفحة 2025-2026 فصل أول الرسمية: https://home.moe.gov.om/ar/zawity/47" }
  ],
  /* روابط عميقة إضافية فُتحت وتُحقق منها فعلياً */
  deepLinks: [
    { label:"الصف التاسع — عام 2025-2026 (١٠ ملفات، فصل أول، فيه تسجيلا استماع إنجليزية)",
      url:"https://home.moe.gov.om/ar/zawity/32", g:9, year:"2025-2026", sem:1 },
    { label:"الصف الثاني عشر — عام 2025-2026 (٩٩ ملفاً)",
      url:"https://home.moe.gov.om/ar/zawity/17", g:12, year:"2025-2026", sem:0 },
    { label:"الصف الثاني عشر — 2025-2026 فصل أول (٩٩ ملفاً، مسارات منها دبلوم التعليم العام)",
      url:"https://home.moe.gov.om/ar/zawity/47", g:12, year:"2025-2026", sem:1 }
  ],
  notes: [
    "المكتبة الرسمية للصفوف ٥–١٢ فقط؛ لا امتحانات سابقة رسمية فيها للصفوف ١–٤ (وهي بلا امتحان نهاية فصل أصلاً بنظام العام الدراسي).",
    "المواد المذكورة لكل صف هي ما ظهر في قوائم الصف الرسمية وقت التحقق، وليست حصراً رسمياً؛ اختر المادة من قائمة العام والفصل.",
    "ملفات ٥–٩ مصنفة غالباً بالمحافظة والدور الأول/الثاني والفترة الصباحية/المسائية؛ اختر محافظتك إن وُجدت.",
    "الامتحانات تُفتح داخل التطبيق وتحتاج إنترنت؛ التطبيق لا يجمع عنك شيئاً عند فتحها."
  ]
};
var DOC_GENERAL = "https://home.moe.gov.om/images/library/file/Book383808.pdf";

/* قوالب بمعايير: official = مستمد من تعريف/جدول وثيقة رسمية (بمصدره)،
   org = خطوات تنظيمية من التطبيق ليست نصاً رسمياً. */
var TEMPLATES = [
 { id:"project", label:"مشروع", icon:"مشروع",
   officialDef:"عمل إجرائي مهاري واستقصاء: دراسة ظاهرة/مشكلة وجمع معلومات من مصادر مختلفة للوصول إلى نتائج/فكرة/حل/خطة/توصيات؛ يسأل المعلم الطالب عن مشروعه للتأكد أنه من عمله؛ من خامات البيئة وغير مكلف.",
   source:"الوثيقة العامة لتقويم تعلم الطلبة 2025، ص18", sourceUrl:DOC_GENERAL,
   applies:"رياضيات ١–٩ (١٥ درجة في ١–٤؛ ١٠ درجات في ٥–٩) · تقنية معلومات (٢٠ درجة) · إنجليزية (أداة تقويم مستمر)",
   fields:[["سؤال المشروع / المشكلة","ما الظاهرة أو المشكلة التي أدرسها؟"],["مصادري","من أين جمعت المعلومات؟ (كتاب، ملاحظة، قياس…)"],
     ["ما جمعته ووجدته","البيانات والنتائج بترتيب"],["الحل / الخطة / التوصيات","إلى ماذا وصلت؟"],["خاماتي","من بيئتي ودون تكلفة — ماذا استخدمت؟"]],
   criteria:[
     ["رسمي","أستطيع شرح مشروعي والإجابة عن أسئلة المعلم عنه بنفسي (تحقق أنه عملي)"],
     ["رسمي","جمعت معلومات من مصادر مختلفة لا مصدراً واحداً"],
     ["رسمي","وصلت إلى نتائج أو حل أو خطة أو توصيات واضحة"],
     ["رسمي","الخامات من البيئة والمشروع غير مكلف"],
     ["تنظيمي","عرضي مرتب: مشكلة ← جمع ← نتائج ← توصيات"],
     ["تنظيمي","راجعت اللغة والأرقام قبل التسليم"]] },
 { id:"report", label:"تقرير دراسات اجتماعية", icon:"تقرير",
   officialDef:"نص مكتوب بحيادية في حدود صفحتين إلى ثلاث: وصف مشاهدة/مكان/تجربة أو تلخيص موضوع، وقد يتضمن جداول ورسوماً وتوصيات ومصادر؛ يسأل المعلم الطالب عنه للتأكد أنه من عمله.",
   source:"الوثيقة العامة لتقويم تعلم الطلبة 2025، ص18", sourceUrl:DOC_GENERAL,
   applies:"الدراسات الاجتماعية ٥–١٢ (١٠ درجات في ٥–١١؛ ٥ درجات في ١٢)",
   fields:[["الموضوع / المكان / التجربة","ماذا أصف أو ألخص؟"],["الوصف أو التلخيص","بحيادية: حقائق دون رأي شخصي"],
     ["جداول ورسوم","أرقام أو خريطة/رسم يوضح"],["التوصيات","ماذا أقترح بناءً على ما وجدت؟"],["المصادر","الكتب/المواقع الرسمية التي رجعت إليها"]],
   criteria:[
     ["رسمي","طول التقرير صفحتان إلى ثلاث صفحات"],
     ["رسمي","الكتابة محايدة: وصف وتلخيص لا انطباعات شخصية"],
     ["رسمي","فيه جداول أو رسوم عند الحاجة، وتوصيات، ومصادر مذكورة"],
     ["رسمي","أستطيع مناقشة تقريري مع المعلم والإجابة عنه بنفسي"],
     ["تنظيمي","عناوين فرعية واضحة وفقرات قصيرة"],
     ["تنظيمي","ربطت الموضوع بدرس من وحدات الكتاب"]] },
 { id:"oral", label:"عرض شفوي وحوار", icon:"عرض",
   officialDef:"العرض الشفوي: عرض أمام الزملاء في موضوع مرتبط بأهداف المنهج ومخرجاته، ويمكن استخدام أدوات معينة. الحوار الشفوي: استجابات شفوية حول قضية/موضوع مرتبط بالأهداف والمخرجات، بين المعلم والطالب أو مجموعة طلبة أو طالب وزميله.",
   source:"الوثيقة العامة لتقويم تعلم الطلبة 2025، ص17", sourceUrl:DOC_GENERAL,
   applies:"عربية (ضمن أدوات المستمر؛ عرض شفوي ٥ درجات في ١٢) · دراسات اجتماعية ٥–٩ (١٠ درجات) · رياضيات/علوم ١–٤ وغيرها حسب وثيقة المادة",
   fields:[["موضوعي وهدفه","بأي درس/مخرج يرتبط؟"],["نقاطي الرئيسة","بترتيب العرض"],["أمثلتي وأدواتي","وسيلة إيضاح إن سمح المعلم"],
     ["أسئلة متوقعة","ماذا قد يسألني المعلم أو الزملاء؟ وإجاباتي"]],
   criteria:[
     ["رسمي","الموضوع مرتبط بأهداف المنهج ومخرجاته لا موضوعاً حراً منقطعاً"],
     ["رسمي","أعرض أمام الزملاء بنفسي وأتحاور حول الموضوع"],
     ["تنظيمي","تدرّبت بصوت مسموع وضبطت الوقت الذي حدده المعلم"],
     ["تنظيمي","صوت واضح وتواصل بصري ووقفة هادئة"],
     ["تنظيمي","خاتمة تلخص الفكرة الرئيسة"]] },
 { id:"essay", label:"تعبير كتابي (عربية)", icon:"تعبير",
   officialDef:"اختبار التعبير الكتابي أداة رسمية في اللغة العربية: ١٠ درجات في ٥–٩، و٥ درجات في ١٠–١٢ (من مجموع المادة ١٠٠). عناصر تصحيحه التفصيلية في وثيقة المادة/تعليمات المعلم، فلا تُخترع هنا أوزان لها.",
   source:"وثيقة تقويم تعلم الطلبة في اللغة العربية ٥–١٢ (جداول الدرجات)", sourceUrl:"https://home.moe.gov.om/images/library/file/Book848332.pdf",
   applies:"اللغة العربية ٥–١٢",
   fields:[["الموضوع ونوعه","وصفي/قصصي/إقناعي… كما طلبه المعلم"],["أفكاري قبل الكتابة","عصف سريع: أفكار وشواهد"],
     ["مسودتي","مقدمة وعرض وخاتمة"],["مراجعتي","أخطاء إملائية/نحوية وجدتها وصححتها"]],
   criteria:[
     ["رسمي","التزمت بالموضوع والحدود التي حددها المعلم للاختبار"],
     ["تنظيمي","مقدمة تشد القارئ وخاتمة تلخص وتترك أثراً"],
     ["تنظيمي","أفكار مرتبة بفقرات، وكل فقرة فكرة رئيسة"],
     ["تنظيمي","شواهد وأمثلة تدعم الأفكار لا حشو"],
     ["تنظيمي","راجعت الإملاء والنحو وعلامات الترقيم قبل التسليم"]] },
 { id:"practical", label:"عملي / استقصاء علمي", icon:"عملي",
   officialDef:"الأنشطة العملية: تطبيق المعرفة في سياقات واقعية عملياً، وحده أو بالتعاون، في الحصة أو خارجها. الاختبار العملي/الاستقصاء: تقويم مهارات تطبيق المعرفة النظرية في سياقات عملية مرتبطة بالمخرجات (علوم ١١–١٢: استقصاء ومهارات عملية ١٠ درجات؛ تقنية ١١–١٢: اختبار عملي ١٠ درجات).",
   source:"الوثيقة العامة 2025، ص18 + جداول وثائق المواد", sourceUrl:DOC_GENERAL,
   applies:"علوم (نشاط عملي ١٠ درجات في ٥–١٠؛ استقصاء ١٠ في ١١–١٢) · تقنية معلومات (أنشطة عملية ٤٠ في ٥–١٠؛ ٢٠ + اختبار عملي ١٠ في ١١–١٢)",
   fields:[["سؤال الاستقصاء / هدف النشاط","ماذا أختبر أو أطبق؟"],["فرضيتي / توقعي","قبل البدء"],["الأدوات والسلامة","وما احتياطات السلامة؟"],
     ["خطواتي وقياساتي","بالترتيب، والأرقام في جدول"],["استنتاجي","هل وافق توقعي؟ ولماذا؟"]],
   criteria:[
     ["رسمي","طبّقت معرفة نظرية من الدرس في سياق عملي واقعي"],
     ["رسمي","العمل مرتبط بمخرجات/مهارات المادة لا نشاطاً منقطعاً"],
     ["تنظيمي","فرضية قبل التجربة واستنتاج يقارن بها بعدها"],
     ["تنظيمي","قياسات مسجلة بجدول ووحدات صحيحة"],
     ["تنظيمي","التزمت بقواعد السلامة وتعليمات المعلم"]] },
 { id:"recite", label:"حفظ وتلاوة وتسميع", icon:"حفظ",
   officialDef:"الملاحظة أداة رسمية: متابعة تقدم تعلم الطالب بصورة منتظمة وتسجيلها لاتخاذ قرار تعليمي؛ ومنها التلاوة والحفظ في التربية الإسلامية (١٢ درجة في ٥–٩؛ ١٠ في ١٠–١١؛ ٦ في ١٢) والتسميع في اللغة العربية ضمن أدوات المستمر.",
   source:"الوثيقة العامة 2025، ص17 + جداول وثائق المواد", sourceUrl:DOC_GENERAL,
   applies:"تربية إسلامية ٥–١٢ · لغة عربية (تسميع)",
   fields:[["المقطع المطلوب","السورة/الآيات أو النص وصفحته في الكتاب"],["خطتي للحفظ","أجزاء يومية ومواعيد مراجعة"],
     ["أخطائي المتكررة","مواضع أتعثر فيها وأركز عليها"],["تسميعي الذاتي","سمعت لنفسي/لأهلي دون نظر: النتيجة"]],
   criteria:[
     ["رسمي","أتلو/أسمّع المقطع المطلوب من الكتاب كما حدده المعلم"],
     ["تنظيمي","حفظت بفهم المعنى العام لا ترديداً فقط"],
     ["تنظيمي","راجعت المحفوظ القديم قبل إضافة جديد"],
     ["تنظيمي","سمّعت دون نظر وسجلت مواضع التعثر"],
     ["تنظيمي","انتبهت لأحكام التجويد/النطق التي درّسها المعلم"]] }
];

var PORTFOLIO_TYPES = ["مشروع","تقرير","عرض شفوي","تعبير كتابي","عملي / استقصاء","حفظ وتلاوة",
  "اختبار قصير","امتحان سابق محلول","واجب منزلي","نشاط","عمل فني/مهاري","أخرى"];
var OFFICIAL_PORTFOLIO = "ملف أعمال الطالب (Portfolio) رسمياً: ملف توثيقي لجميع إنجازات الطالب التعليمية خلال الفصل/العام وفق نظام تقويم صفه، قيّمها المعلم لتشير إلى مستوى أدائه واكتسابه للمعارف والمهارات بمخرجات/أهداف التعلم؛ مرجع للمعلم ومدير المدرسة وولي الأمر ولجان الفحص والتدقيق (الوثيقة العامة 2025 ص10 و18–19). ملفك هنا نسختك المحلية للتنظيم والطباعة، ولا يغني عن ملف المدرسة الرسمي.";

/* ================= منطق نقي ================= */
function pad(n){return (n<10?"0":"")+n}
function todayStr(now){var d=now||new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function parseDate(s){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||""));if(!m)return null;
  var d=new Date(+m[1],+m[2]-1,+m[3],12,0,0);
  return (d.getFullYear()===+m[1]&&d.getMonth()===+m[2]-1&&d.getDate()===+m[3])?d:null}
function clean(s,max){return String(s==null?"":s).replace(/\s+/g," ").trim().slice(0,max||160)}
function cleanLong(s,max){return String(s==null?"":s).replace(/\r\n/g,"\n").trim().slice(0,max||4000)}
function parseNum(v){if(v==null||v==="")return null;
  var s=String(v).replace(/[٠-٩]/g,function(c){return "٠١٢٣٤٥٦٧٨٩".indexOf(c)})
    .replace(/[٫,]/g,".").replace(/[^0-9.\-]/g,"");
  var n=parseFloat(s);return isFinite(n)?n:null}
function clamp(n,lo,hi){return Math.max(lo,Math.min(hi,n))}
function uid(){return "p"+Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function escHtml(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function gradeInfo(g){for(var i=0;i<ZAWITY.grades.length;i++)if(ZAWITY.grades[i].g===+g)return ZAWITY.grades[i];return null}
function templateInfo(id){for(var i=0;i<TEMPLATES.length;i++)if(TEMPLATES[i].id===id)return TEMPLATES[i];return null}

function emptyState(){return {v:1,items:[],drafts:{},name:"",school:""}}
function sanitizeItem(x){
  if(!x||typeof x!=="object"||!clean(x.title,160))return null;
  var score=parseNum(x.score),max=parseNum(x.max);
  return {id:clean(x.id,40)||uid(),title:clean(x.title,160),
    subj:clean(x.subj,60),grade:clamp(parseNum(x.grade)||0,0,12),
    sem:(x.sem===2||x.sem==="2")?2:1,
    type:PORTFOLIO_TYPES.indexOf(x.type)>-1?x.type:"أخرى",
    date:parseDate(x.date)?x.date:todayStr(),
    score:(score==null?null:clamp(score,0,1000)),
    max:(max==null||max<=0?null:clamp(max,0,1000)),
    notes:cleanLong(x.notes,2000),reflection:cleanLong(x.reflection,2000),
    starred:!!x.starred};
}
function sanitizeState(raw){
  var st=emptyState();if(!raw||typeof raw!=="object")return st;
  st.name=clean(raw.name,80);st.school=clean(raw.school,120);
  st.items=(Array.isArray(raw.items)?raw.items:[]).slice(-600).map(sanitizeItem).filter(Boolean);
  if(raw.drafts&&typeof raw.drafts==="object"){
    TEMPLATES.forEach(function(t){
      var d=raw.drafts[t.id];if(!d||typeof d!=="object")return;
      var fields={},check={};
      t.fields.forEach(function(f){fields[f[0]]=cleanLong(d.fields&&d.fields[f[0]],4000)});
      t.criteria.forEach(function(c){check[c[1]]=!!(d.check&&d.check[c[1]])});
      st.drafts[t.id]={fields:fields,check:check,title:clean(d.title,160),
        subj:clean(d.subj,60),updated:parseDate(d.updated)?d.updated:""};
    });
  }
  return st;
}
function addItem(st,o){var it=sanitizeItem(o);if(!it)return null;
  st.items.push(it);st.items=st.items.slice(-600);return it}
function filterItems(items,f){
  f=f||{};
  return (items||[]).filter(function(x){
    if(f.subj&&x.subj!==f.subj)return false;
    if(f.type&&x.type!==f.type)return false;
    if(f.sem&&x.sem!==+f.sem)return false;
    if(f.starred&&!x.starred)return false;
    if(f.q){var q=String(f.q).trim();if(q&&(x.title+" "+x.subj+" "+x.notes).indexOf(q)<0)return false}
    return true;
  }).slice().sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:0});
}
function portfolioStats(items){
  var bySubj={},byType={},scored=0,pctSum=0,starred=0;
  (items||[]).forEach(function(x){
    if(x.subj)bySubj[x.subj]=(bySubj[x.subj]||0)+1;
    byType[x.type]=(byType[x.type]||0)+1;
    if(x.starred)starred++;
    if(x.score!=null&&x.max){scored++;pctSum+=x.score/x.max*100}
  });
  return {total:(items||[]).length,subjects:Object.keys(bySubj).length,bySubj:bySubj,
    byType:byType,starred:starred,scored:scored,
    avgPct:scored?Math.round(pctSum/scored*10)/10:null};
}
function templateProgress(t,draft){
  if(!t)return null;var done=0,offDone=0,offTotal=0;
  t.criteria.forEach(function(c){
    if(c[0]==="رسمي")offTotal++;
    if(draft&&draft.check&&draft.check[c[1]]){done++;if(c[0]==="رسمي")offDone++}
  });
  return {done:done,total:t.criteria.length,offDone:offDone,offTotal:offTotal,
    pct:t.criteria.length?Math.round(done/t.criteria.length*100):0};
}
function exportJSON(st){return JSON.stringify({app:"manhaj-portfolio",v:1,
  exportedAt:todayStr(),state:sanitizeState(st)},null,2)}
function importJSON(txt){
  var d=JSON.parse(txt);
  if(!d||d.app!=="manhaj-portfolio"||!d.state)throw new Error("bad-file");
  return sanitizeState(d.state);
}
/* ورقة ملف أعمال قابلة للطباعة/التنزيل — HTML مستقل بخط Tajawal إن توفر،
   وإلا خط النظام؛ لا موارد خارجية إطلاقاً. */
function portfolioHTML(st,opts){
  opts=opts||{};st=sanitizeState(st);
  var items=filterItems(st.items,opts.filter||{});
  var stats=portfolioStats(items);
  var rows=items.map(function(x){
    var sc=(x.score!=null&&x.max)?(x.score+" / "+x.max+" ("+Math.round(x.score/x.max*100)+"٪)")
      :(x.score!=null?String(x.score):"—");
    return "<tr><td>"+escHtml(x.date)+"</td><td><b>"+escHtml(x.title)+"</b>"+
      (x.starred?" ★":"")+(x.notes?"<br><small>"+escHtml(x.notes)+"</small>":"")+
      (x.reflection?"<br><small>تأملي: "+escHtml(x.reflection)+"</small>":"")+
      "</td><td>"+escHtml(x.subj||"—")+"</td><td>"+escHtml(x.type)+"</td><td>"+
      (x.sem===2?"الثاني":"الأول")+"</td><td>"+escHtml(sc)+"</td></tr>";
  }).join("");
  return "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\">"+
   "<title>ملف أعمالي — منهج</title><style>"+
   "body{font-family:Tajawal,'Segoe UI',Tahoma,sans-serif;color:#131E36;margin:24px;line-height:1.7}"+
   "h1{color:#142A5B;border-bottom:3px solid #D7A649;padding-bottom:8px}"+
   "table{width:100%;border-collapse:collapse}th{background:#142A5B;color:#fff;padding:8px;text-align:right}"+
   "td{border-bottom:1px solid #DCE2EF;padding:8px;vertical-align:top}small{color:#4E5B7A}"+
   ".meta{color:#4E5B7A}@media print{body{margin:10mm}}</style></head><body>"+
   "<h1>ملف أعمالي (Portfolio)</h1>"+
   "<p class=\"meta\">الاسم: "+escHtml(st.name||"—")+" · المدرسة: "+escHtml(st.school||"—")+
   (opts.grade?" · الصف: "+escHtml(opts.grade):"")+" · تاريخ الإصدار: "+todayStr()+"</p>"+
   "<p class=\"meta\">"+escHtml(OFFICIAL_PORTFOLIO)+"</p>"+
   "<p>أعمال موثقة: <b>"+stats.total+"</b> · مواد: <b>"+stats.subjects+"</b>"+
   (stats.avgPct!=null?" · متوسط الأعمال المقيمة: <b>"+stats.avgPct+"٪</b> ("+stats.scored+" عملاً)":"")+"</p>"+
   (items.length?"<table><thead><tr><th>التاريخ</th><th>العمل</th><th>المادة</th><th>النوع</th><th>الفصل</th><th>الدرجة</th></tr></thead><tbody>"+
     rows+"</tbody></table>":"<p>لا أعمال موثقة بعد.</p>")+
   "<p class=\"meta\">أُنشئ محلياً بتطبيق «منهج» — بيانات الطالب لا تغادر جهازه.</p>"+
   "<button onclick=\"window.print()\" style=\"font:inherit;font-weight:800;padding:12px 28px;border:0;border-radius:12px;background:#142A5B;color:#fff;cursor:pointer\">اطبع / احفظ PDF</button>"+
   "</body></html>";
}
function draftHTML(t,draft,opts){
  opts=opts||{};draft=draft||{fields:{},check:{}};
  var prog=templateProgress(t,draft);
  var body=t.fields.map(function(f){
    var v=draft.fields&&draft.fields[f[0]];
    return "<h2>"+escHtml(f[0])+"</h2><p>"+(v?escHtml(v).replace(/\n/g,"<br>"):"—")+"</p>";
  }).join("");
  var crit=t.criteria.map(function(c){
    var on=draft.check&&draft.check[c[1]];
    return "<li>"+(on?"☑":"☐")+" <b>["+escHtml(c[0])+"]</b> "+escHtml(c[1])+"</li>";
  }).join("");
  return "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\">"+
   "<title>"+escHtml(t.label)+" — منهج</title><style>"+
   "body{font-family:Tajawal,'Segoe UI',Tahoma,sans-serif;color:#131E36;margin:24px;line-height:1.8}"+
   "h1{color:#142A5B;border-bottom:3px solid #D7A649;padding-bottom:8px}h2{color:#142A5B;font-size:18px}"+
   ".meta{color:#4E5B7A}@media print{body{margin:10mm}}</style></head><body>"+
   "<h1>"+escHtml(draft.title||t.label)+"</h1>"+
   "<p class=\"meta\">"+escHtml(t.label)+(draft.subj?" · "+escHtml(draft.subj):"")+
   (opts.name?" · "+escHtml(opts.name):"")+" · "+todayStr()+"</p>"+
   "<p class=\"meta\"><b>التعريف الرسمي:</b> "+escHtml(t.officialDef)+" ("+escHtml(t.source)+")</p>"+
   body+"<h2>قائمة التحقق ("+prog.done+"/"+prog.total+")</h2><ul>"+crit+"</ul>"+
   "<p class=\"meta\">المعايير الموسومة «رسمي» مستمدة من وثيقة تقويم رسمية، والموسومة «تنظيمي» مساعدة ترتيب من التطبيق ليست نصاً رسمياً. تعليمات معلمك هي المرجع.</p>"+
   "<button onclick=\"window.print()\" style=\"font:inherit;font-weight:800;padding:12px 28px;border:0;border-radius:12px;background:#142A5B;color:#fff;cursor:pointer\">اطبع / احفظ PDF</button>"+
   "</body></html>";
}

/* ================= واجهة (متصفح فقط) ================= */
function esc(s){return W.esc?W.esc(s):escHtml(s)}
function AR(n){return W.AR?W.AR(n):String(n).replace(/[0-9]/g,function(c){return "٠١٢٣٤٥٦٧٨٩"[+c]})}
function toast(m){if(W.toast)W.toast(m)}
function frame(h){if(W.frame)W.frame(h);else document.getElementById("app").innerHTML=h}
function crumbHome(label){return W.crumb?W.crumb([["الرئيسية","#/home"],[label]]):""}
function grade(){return (W.S&&W.S.g)||5}
function state(){
  if(!W.S)W.S={};
  if(!W.S.pp||W.S.pp.__ok!==1){W.S.pp=sanitizeState(W.S.pp);W.S.pp.__ok=1}
  return W.S.pp;
}
function persist(){if(W.save)W.save();
  else try{localStorage.setItem("manhaj.pp",JSON.stringify(state()))}catch(e){}}
function download(name,content,type){
  var blob=new Blob([content],{type:type||"text/html;charset=utf-8"});
  var u=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(u)},4000);
}
function inApp(url){
  var m=String(url||"").match(/^https:\/\/home\.moe\.gov\.om\/ar\/zawity\/(\d+)(?:\/page\/(\d+))?$/);
  return m?"#/zw/"+m[1]+(m[2]?"/page/"+m[2]:""):null;
}
function extLink(url,label,cls){
  var a=inApp(url);
  if(a)return '<a class="'+(cls||"btn")+'" href="'+a+'">'+esc(label)+'</a>';
  return '<a class="'+(cls||"btn")+'" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>';
}

/* ---- قسم الامتحانات السابقة والاستماع ---- */
var ppGrade=0;
function vPast(g){
  g=gradeInfo(g)?+g:(gradeInfo(grade())?grade():9);ppGrade=g;
  var info=gradeInfo(g);
  var chips=ZAWITY.grades.map(function(x){
    return '<button class="pp-chip'+(x.g===g?" on":"")+'" aria-pressed="'+(x.g===g)+
      '" onclick="PP.vPast('+x.g+')">الصف '+esc(x.name)+'</button>';
  }).join("");
  var years=info.years.map(function(y){
    var inner='<b>'+AR(y[0])+'</b><span>'+window.arN(y[1],"ملف")+'</span>';
    return y[2]?'<a class="pp-year" href="'+inApp(y[2])+'">'+inner+
        '<small>افتح امتحانات هذا العام</small></a>'
      :'<a class="pp-year" href="'+inApp(info.url)+'">'+inner+
        '<small>اختره من صفحة الصف</small></a>';
  }).join("");
  var deep=ZAWITY.deepLinks.filter(function(d){return d.g===g}).map(function(d){
    return '<li>'+extLink(d.url,d.label,"pp-deeplink")+'</li>';
  }).join("");
  frame(crumbHome("امتحانات سابقة واستماع")+
   '<h2 class="pt">امتحانات سابقة واستماع — رسمية</h2>'+
   '<p class="sub">من مكتبة «زاويتي» الرسمية لوزارة التعليم: '+
     window.arN(ZAWITY.totalFiles,"ملف")+' من الامتحانات للصفوف ٥–١٢ (أسئلة ونماذج إجابة وتسجيلات/نصوص استماع إنجليزية)، '+
     'مرتبة بالصف والعام الدراسي والفصل الدراسي والمادة. تُفتح داخل التطبيق وتحتاج إنترنت.</p>'+
   '<div class="pp-chips" role="group" aria-label="اختيار الصف">'+chips+'</div>'+
   '<div class="card pp-hero"><div><b>الصف '+esc(info.name)+' — '+window.arN(info.files,"ملف")+' من الامتحانات</b>'+
   '<p class="sub" style="margin:6px 0 0">مواد ظهرت في قوائم هذا الصف: '+esc(info.subjects.join("، "))+'.</p></div>'+
   extLink(info.url,"افتح امتحانات الصف "+info.name)+'</div>'+
   '<div class="sec">حسب العام الدراسي</div><div class="pp-years">'+years+'</div>'+
   (deep?'<div class="sec">اختصارات</div><ul class="pp-deep">'+deep+'</ul>':"")+
   '<div class="sec">استماع اللغة الإنجليزية</div><div class="card">'+
   '<p style="margin:0 0 8px">'+esc(info.listening)+'.</p>'+
   '<p class="sub" style="margin:0 0 10px">الاستماع عنصر رسمي في تقويم الإنجليزية (في الأساسية ١١: ١٥٪ و١٢: ١٥٪ من عناصر المادة). '+
   'طريقة تدريب تنظيمية: اسمع مرة للفكرة العامة، ثم أجب، ثم قارن بنص الاستماع/نموذج الإجابة، وسجّل الكلمات التي فاتتك.</p>'+
   extLink(info.url,"استماع وأسئلة الصف "+info.name,"btn ghost")+'</div>'+
   '<div class="sec">كيف تصل لامتحان مادتك؟</div><div class="card"><ol class="pp-steps">'+
   '<li>افتح امتحانات صفك أعلاه.</li>'+
   '<li>اختر العام الدراسي ثم الفصل الدراسي ثم المادة.</li>'+
   '<li>حمّل «الأسئلة» وحلّها بوقت الامتحان، ثم قارن بـ«نموذج الإجابة».</li>'+
   '<li>وثّق نتيجتك في <a href="#/portfolio/'+g+'">ملف أعمالي</a> لترى تقدمك.</li></ol></div>'+
   '<div class="card pp-note"><b>حدود صريحة</b><ul>'+
   ZAWITY.notes.map(function(n){return "<li>"+esc(n)+"</li>"}).join("")+"</ul></div>");
}

/* ---- ملف الأعمال ---- */
var pfFilter={subj:"",type:"",sem:0,starred:false,q:""};
function vPortfolio(g){
  g=g||grade();var st=state(),stats=portfolioStats(st.items);
  var items=filterItems(st.items,pfFilter);
  var subjects=[];st.items.forEach(function(x){if(x.subj&&subjects.indexOf(x.subj)<0)subjects.push(x.subj)});
  function opts(list,sel,all){return '<option value="">'+all+'</option>'+list.map(function(s){
    return '<option'+(s===sel?" selected":"")+'>'+esc(s)+'</option>'}).join("")}
  var rows=items.map(function(x){
    var sc=(x.score!=null&&x.max)?AR(x.score)+"/"+AR(x.max)+" ("+AR(Math.round(x.score/x.max*100))+"٪)"
      :(x.score!=null?AR(x.score):"");
    return '<div class="card pp-item"><div class="pp-item-h"><b>'+esc(x.title)+'</b>'+
     '<button class="pp-star" aria-pressed="'+x.starred+'" aria-label="تمييز كأفضل عمل" data-id="'+x.id+
     '" onclick="PP.toggleStar(this)">'+(x.starred?"★":"☆")+'</button></div>'+
     '<small class="pp-meta">'+esc(x.subj||"بلا مادة")+" · "+esc(x.type)+" · الفصل "+
     (x.sem===2?"الثاني":"الأول")+" · "+AR(x.date)+(sc?" · "+sc:"")+'</small>'+
     (x.notes?'<p>'+esc(x.notes)+'</p>':"")+
     (x.reflection?'<p class="pp-refl">تأملي: '+esc(x.reflection)+'</p>':"")+
     '<button class="btn ghost sm" data-id="'+x.id+'" onclick="PP.delItem(this)">حذف</button></div>';
  }).join("");
  frame(crumbHome("ملف أعمالي")+
   '<h2 class="pt">ملف أعمالي Portfolio</h2>'+
   '<p class="sub">'+esc(OFFICIAL_PORTFOLIO)+'</p>'+
   '<p class="sub">كل شيء هنا على جهازك فقط: لا حساب ولا إرسال. صدّر نسخة أو اطبعها لولي أمرك/معلمك متى شئت.</p>'+
   '<div class="stat"><div><b>'+AR(stats.total)+'</b><small>عمل موثق</small></div>'+
   '<div><b>'+AR(stats.subjects)+'</b><small>مادة</small></div>'+
   '<div><b>'+(stats.avgPct!=null?AR(stats.avgPct)+"٪":"—")+'</b><small>متوسط المقيم</small></div>'+
   '<div><b>'+AR(stats.starred)+'</b><small>أفضل أعمالي ★</small></div></div>'+
   '<form class="card pp-form" onsubmit="return PP.submitItem(event)">'+
   '<div class="sec" style="margin-top:0">أضف عملاً</div>'+
   '<label>عنوان العمل<input id="pp-title" maxlength="160" required placeholder="مثال: مشروع قياس ظل المدرسة"></label>'+
   '<div class="pp-2col"><label>المادة<input id="pp-subj" maxlength="60" placeholder="مثال: الرياضيات"></label>'+
   '<label>النوع<select id="pp-type">'+PORTFOLIO_TYPES.map(function(t){
     return "<option>"+esc(t)+"</option>"}).join("")+'</select></label></div>'+
   '<div class="pp-2col"><label>الفصل<select id="pp-sem"><option value="1">الأول</option><option value="2">الثاني</option></select></label>'+
   '<label>التاريخ<input id="pp-date" type="date" value="'+todayStr()+'"></label></div>'+
   '<div class="pp-2col"><label>درجتي (اختياري)<input id="pp-score" inputmode="decimal" placeholder="مثال: ٩"></label>'+
   '<label>من (اختياري)<input id="pp-max" inputmode="decimal" placeholder="مثال: ١٠"></label></div>'+
   '<label>وصف العمل<textarea id="pp-notes" rows="2" maxlength="2000" placeholder="ماذا عملت؟ وما الدليل (ورقة، نموذج، عرض)؟"></textarea></label>'+
   '<label>تأملي: ما تعلمته وما سأحسّنه<textarea id="pp-refl" rows="2" maxlength="2000"></textarea></label>'+
   '<label class="pp-check"><input type="checkbox" id="pp-star"> من أفضل أعمالي ★</label>'+
   '<button class="btn" type="submit">وثّق في ملفي</button></form>'+
   '<div class="sec">أعمالي ('+AR(items.length)+')</div>'+
   '<div class="card pp-filters"><label>المادة<select id="pp-f-subj" onchange="PP.setFilter()">'+
     opts(subjects,pfFilter.subj,"كل المواد")+'</select></label>'+
   '<label>النوع<select id="pp-f-type" onchange="PP.setFilter()">'+
     opts(PORTFOLIO_TYPES,pfFilter.type,"كل الأنواع")+'</select></label>'+
   '<label>الفصل<select id="pp-f-sem" onchange="PP.setFilter()">'+
     '<option value="0">الكل</option><option value="1"'+(pfFilter.sem===1?" selected":"")+'>الأول</option>'+
     '<option value="2"'+(pfFilter.sem===2?" selected":"")+'>الثاني</option></select></label>'+
   '<label class="pp-check"><input type="checkbox" id="pp-f-star" onchange="PP.setFilter()"'+
     (pfFilter.starred?" checked":"")+'> أفضل أعمالي فقط</label></div>'+
   (rows||'<div class="card empty">لا أعمال مطابقة بعد. وثّق أول عمل من النموذج أعلاه.</div>')+
   '<div class="sec">تصدير وطباعة</div><div class="card">'+
   '<div class="pp-2col"><label>اسمي<input id="pp-name" maxlength="80" value="'+esc(st.name)+'" onchange="PP.saveProfile()"></label>'+
   '<label>مدرستي<input id="pp-school" maxlength="120" value="'+esc(st.school)+'" onchange="PP.saveProfile()"></label></div>'+
   '<div class="row pp-row">'+
   '<button class="btn" onclick="PP.printPortfolio()">طباعة / حفظ PDF</button>'+
   '<button class="btn ghost" onclick="PP.downloadPortfolio()">تنزيل ورقة الملف</button>'+
   '<button class="btn ghost" onclick="PP.exportData()">نسخة احتياطية JSON</button>'+
   '<label class="btn ghost pp-file">استعادة نسخة<input type="file" accept="application/json,.json" class="pp-vh" onchange="PP.importData(this)"></label>'+
   '</div><small class="pp-meta">الطباعة تشمل الأعمال المطابقة للمرشح الحالي.</small></div>');
}
function submitItem(ev){
  ev.preventDefault();
  var v=function(id){return document.getElementById(id).value};
  var it=addItem(state(),{title:v("pp-title"),subj:v("pp-subj"),type:v("pp-type"),
    sem:+v("pp-sem"),date:v("pp-date"),score:v("pp-score"),max:v("pp-max"),
    notes:v("pp-notes"),reflection:v("pp-refl"),grade:grade(),
    starred:document.getElementById("pp-star").checked});
  if(!it){toast("اكتب عنوان العمل أولاً");return false}
  persist();toast("وُثّق في ملف أعمالك");vPortfolio(grade());return false;
}
function setFilter(){
  pfFilter={subj:document.getElementById("pp-f-subj").value,
    type:document.getElementById("pp-f-type").value,
    sem:+document.getElementById("pp-f-sem").value,
    starred:document.getElementById("pp-f-star").checked,q:""};
  vPortfolio(grade());
}
function toggleStar(btn){var st=state();
  st.items.forEach(function(x){if(x.id===btn.getAttribute("data-id"))x.starred=!x.starred});
  persist();vPortfolio(grade());}
function delItem(btn){
  if(!confirm("حذف هذا العمل من ملفك؟"))return;
  var st=state(),id=btn.getAttribute("data-id");
  st.items=st.items.filter(function(x){return x.id!==id});
  persist();vPortfolio(grade());}
function saveProfile(){var st=state();
  st.name=clean(document.getElementById("pp-name").value,80);
  st.school=clean(document.getElementById("pp-school").value,120);persist();}
function openPrintable(html,fallbackName){
  var u=URL.createObjectURL(new Blob([html],{type:"text/html;charset=utf-8"}));
  var w=W.open(u,"_blank");
  if(!w){download(fallbackName,html)}
  setTimeout(function(){URL.revokeObjectURL(u)},60000);
}
function printPortfolio(){
  openPrintable(portfolioHTML(state(),{filter:pfFilter,grade:grade()}),"manhaj-portfolio.html");
}
function downloadPortfolio(){download("manhaj-portfolio.html",
  portfolioHTML(state(),{filter:pfFilter,grade:grade()}));toast("نُزّلت ورقة ملف أعمالك")}
function exportData(){download("manhaj-portfolio.json",exportJSON(state()),"application/json");
  toast("نُزّلت نسختك الاحتياطية — احفظها عندك")}
function importData(input){
  var f=input.files&&input.files[0];if(!f)return;
  f.text().then(function(txt){
    var st;try{st=importJSON(txt)}catch(e){toast("هذا الملف ليس نسخة صالحة من ملف أعمال منهج");return}
    if(!confirm("استبدال ملف أعمالك الحالي بما في النسخة؟"))return;
    st.__ok=1;W.S.pp=st;persist();toast("استُعيد ملف أعمالك");vPortfolio(grade());
  }).catch(function(){toast("تعذّرت قراءة الملف")});
  input.value="";
}

/* ---- القوالب بمعايير رسمية ---- */
var tplId="project";
function vTemplates(g,id){
  g=g||grade();if(id&&templateInfo(id))tplId=id;
  var t=templateInfo(tplId),st=state();
  var draft=st.drafts[t.id]||{fields:{},check:{},title:"",subj:""};
  var prog=templateProgress(t,draft);
  var chips=TEMPLATES.map(function(x){
    return '<button class="pp-chip'+(x.id===t.id?" on":"")+'" aria-pressed="'+(x.id===t.id)+
      '" onclick="PP.vTemplates('+g+',\''+x.id+'\')">'+esc(x.label)+'</button>';
  }).join("");
  var fields=t.fields.map(function(f,i){
    return '<label>'+esc(f[0])+'<textarea rows="3" maxlength="4000" data-pp-field="'+esc(f[0])+
      '" placeholder="'+esc(f[1])+'" onchange="PP.saveDraft()">'+
      esc(draft.fields[f[0]]||"")+'</textarea></label>';
  }).join("");
  var crit=t.criteria.map(function(c){
    var on=!!draft.check[c[1]];
    return '<button class="pp-crit'+(on?" done":"")+'" aria-pressed="'+on+
      '" data-pp-crit="'+esc(c[1])+'" onclick="PP.toggleCrit(this)"><i>'+(on?"✓":"")+'</i>'+
      '<span><b class="pp-tag '+(c[0]==="رسمي"?"off":"org")+'">'+esc(c[0])+'</b> '+esc(c[1])+'</span></button>';
  }).join("");
  frame(crumbHome("قوالب بمعايير رسمية")+
   '<h2 class="pt">قوالب بمعايير رسمية</h2>'+
   '<p class="sub">كل قالب بتعريفه الرسمي من وثيقة التقويم ودرجاته حيث وُثقت، '+
   'ومعاييره موسومة: <b>رسمي</b> مستمد من الوثيقة، و<b>تنظيمي</b> مساعدة ترتيب من التطبيق ليست نصاً رسمياً. '+
   'مسودتك محفوظة على جهازك فقط، وتعليمات معلمك هي المرجع دائماً.</p>'+
   '<div class="pp-chips" role="group" aria-label="اختيار القالب">'+chips+'</div>'+
   '<div class="card pp-hero"><div><b>'+esc(t.label)+'</b>'+
   '<p class="sub" style="margin:6px 0 0"><b>التعريف الرسمي:</b> '+esc(t.officialDef)+'</p>'+
   '<p class="sub" style="margin:6px 0 0"><b>أين يُطلب ودرجاته:</b> '+esc(t.applies)+'</p>'+
   '<small class="pp-meta">المصدر: '+esc(t.source)+'</small></div>'+
   extLink(t.sourceUrl,"الوثيقة الرسمية ↗","btn ghost")+'</div>'+
   '<form class="card pp-form" onsubmit="return false">'+
   '<div class="pp-2col"><label>عنوان عملي<input id="pp-d-title" maxlength="160" value="'+esc(draft.title||"")+
     '" onchange="PP.saveDraft()" placeholder="عنوان '+esc(t.label)+'"></label>'+
   '<label>المادة<input id="pp-d-subj" maxlength="60" value="'+esc(draft.subj||"")+
     '" onchange="PP.saveDraft()"></label></div>'+fields+
   '<small class="pp-meta">تُحفظ المسودة تلقائياً على جهازك عند مغادرة كل حقل.</small></form>'+
   '<div class="sec">قائمة التحقق — '+AR(prog.done)+"/"+AR(prog.total)+
     ' (رسمي '+AR(prog.offDone)+"/"+AR(prog.offTotal)+')</div>'+
   '<div class="card"><div class="pp-prog" role="progressbar" aria-valuenow="'+prog.pct+
     '" aria-valuemin="0" aria-valuemax="100" aria-label="تقدم قائمة التحقق"><i style="width:'+prog.pct+'%"></i></div>'+
   crit+'</div>'+
   '<div class="row pp-row"><button class="btn" onclick="PP.printDraft()">طباعة / حفظ PDF</button>'+
   '<button class="btn ghost" onclick="PP.downloadDraft()">تنزيل المسودة</button>'+
   '<button class="btn ghost" onclick="PP.draftToPortfolio()">وثّقها في ملف أعمالي</button></div>');
}
function currentDraft(){
  var st=state(),t=templateInfo(tplId);
  if(!st.drafts[t.id])st.drafts[t.id]={fields:{},check:{},title:"",subj:""};
  return st.drafts[t.id];
}
function saveDraft(){
  var d=currentDraft(),t=templateInfo(tplId);
  var title=document.getElementById("pp-d-title"),subj=document.getElementById("pp-d-subj");
  if(title)d.title=clean(title.value,160);
  if(subj)d.subj=clean(subj.value,60);
  var areas=document.querySelectorAll("[data-pp-field]");
  for(var i=0;i<areas.length;i++)
    d.fields[areas[i].getAttribute("data-pp-field")]=cleanLong(areas[i].value,4000);
  d.updated=todayStr();persist();
}
function toggleCrit(btn){
  saveDraft();var d=currentDraft(),k=btn.getAttribute("data-pp-crit");
  d.check[k]=!d.check[k];persist();vTemplates(grade(),tplId);
}
function printDraft(){
  saveDraft();var t=templateInfo(tplId);
  openPrintable(draftHTML(t,currentDraft(),{name:state().name}),"manhaj-"+t.id+".html");
}
function downloadDraft(){saveDraft();var t=templateInfo(tplId);
  download("manhaj-"+t.id+".html",draftHTML(t,currentDraft(),{name:state().name}));
  toast("نُزّلت مسودتك")}
function draftToPortfolio(){
  saveDraft();var t=templateInfo(tplId),d=currentDraft();
  var typeMap={project:"مشروع",report:"تقرير",oral:"عرض شفوي",essay:"تعبير كتابي",
    practical:"عملي / استقصاء",recite:"حفظ وتلاوة"};
  var notes=t.fields.map(function(f){return d.fields[f[0]]?f[0]+": "+d.fields[f[0]]:""})
    .filter(Boolean).join("\n").slice(0,2000);
  var it=addItem(state(),{title:d.title||t.label,subj:d.subj,type:typeMap[t.id],
    grade:grade(),sem:1,date:todayStr(),notes:notes});
  if(!it){toast("اكتب عنوان عملك أولاً");return}
  persist();toast("وُثّقت في ملف أعمالك");vPortfolio(grade());
}

var api={ZAWITY:ZAWITY,TEMPLATES:TEMPLATES,PORTFOLIO_TYPES:PORTFOLIO_TYPES,
  OFFICIAL_PORTFOLIO:OFFICIAL_PORTFOLIO,gradeInfo:gradeInfo,templateInfo:templateInfo,
  emptyState:emptyState,sanitizeState:sanitizeState,sanitizeItem:sanitizeItem,
  addItem:addItem,filterItems:filterItems,portfolioStats:portfolioStats,
  templateProgress:templateProgress,exportJSON:exportJSON,importJSON:importJSON,
  portfolioHTML:portfolioHTML,draftHTML:draftHTML,
  vPast:vPast,vPortfolio:vPortfolio,vTemplates:vTemplates,
  submitItem:submitItem,setFilter:setFilter,toggleStar:toggleStar,delItem:delItem,
  saveProfile:saveProfile,printPortfolio:printPortfolio,downloadPortfolio:downloadPortfolio,
  exportData:exportData,importData:importData,saveDraft:saveDraft,toggleCrit:toggleCrit,
  printDraft:printDraft,downloadDraft:downloadDraft,draftToPortfolio:draftToPortfolio};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
W.PP=api;
return api;
})();
