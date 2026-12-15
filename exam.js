if(!window.arN){window.arN=function(n,w){var F={"درجة":["درجة واحدة","درجتان","درجات","درجة"],"دقيقة":["دقيقة واحدة","دقيقتان","دقائق","دقيقة"],"كتاب":["كتاب واحد","كتابان","كتب","كتاباً"],"سؤال":["سؤال واحد","سؤالان","أسئلة","سؤالاً"],"ملف":["ملف واحد","ملفان","ملفات","ملفاً"]};w=w==="ملفاً"?"ملف":w;w=w==="سؤالاً"||w==="أسئلة"?"سؤال":w;var f=F[w],x=Number(n),d=function(v){return String(v).replace(/\d/g,function(c){return "٠١٢٣٤٥٦٧٨٩"[c]}).replace(".","٫")};if(!f||isNaN(x))return d(n)+" "+w;if(x!==Math.floor(x))return d(x)+" "+f[3];if(x===1)return f[0];if(x===2)return f[1];var r=x%100;return d(x)+" "+(r>=3&&r<=10?f[2]:f[3])}}
/* =====================================================================
   «منهج» — اختبر نفسك: اختبار كامل + ورقة تقرير (المرحلة السابعة)
   ---------------------------------------------------------------------
   ملف مستقل يُحمَّل كسولاً عند أول دخول إلى #/full أو #/report فقط،
   فلا يثقل التحميل الأولي. يعتمد على دوال app.js القائمة (frame/esc/AR/
   GN/tile/ico/svg/crumb/S/save/toast/sheet/closeSheet/bank/loadInteractive/
   loadGradeData/loadScriptOnce/shuffle/qLevel/iqLevel/markQ/touchStreak)
   ولا يعدّل أيّاً منها. لا تتبع ولا جمع بيانات: كل شيء على جهاز الطالب
   (localStorage داخل S: studentName / fullDraft / fullLast + hist).
   لا ذكاء اصطناعي يصحح المقالي: تصحيح آلي للموضوعي المغلق فقط،
   والمقالي بتقييم ذاتي موجّه بسلّم عناصر وإجابة نموذجية، ومؤشر كلمات
   مفتاحية مساعد لا حكماً. خطوات الدمج الدقيقة في report.md.
   ===================================================================== */
"use strict";

/* ---------- ثوابت ---------- */
var FE_LEVELS = ["معرفة", "تطبيق", "قدرات عليا"];
var FE_LEVEL_TARGET = { "معرفة": 40, "تطبيق": 40, "قدرات عليا": 20 }; /* ٪ من الدرجات، نمط وثيقة التقويم */
var FE_SIZES = [
  { marks: 20, min: 30, t: "اختبار كامل قصير" },
  { marks: 30, min: 45, t: "اختبار كامل" },
  { marks: 40, min: 60, t: "اختبار كامل شامل" }
];
var FE_TYPE_T = { mcq: "اختيار من متعدد", tf: "صح / خطأ", tfj: "صح / خطأ مع التعليل",
  fill: "إكمال الفراغ", match: "مطابقة", order: "ترتيب", essay: "سؤال مقالي" };
var FE_CLOSED = ["tf", "tfj", "fill", "match", "order"];
var FE_SOCIAL = "الدراسات الاجتماعية";

/* ---------- أدوات نقية (قابلة للاختبار في Node) ---------- */
function feEsc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function feAr(n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); }
function feLevel(lv, qtext) {
  var s = String(lv == null ? "" : lv).trim();
  if (s === "معرفة" || s === "1") return "معرفة";
  if (s === "تطبيق" || s === "فهم وتطبيق" || s === "2") return "تطبيق";
  if (s === "قدرات عليا" || s === "قدرات" || s === "استدلال" || s === "3") return "قدرات عليا";
  /* بلا مستوى صريح: نفس استدلال qLevel القائم في app.js، ويُوسم تقريبياً في الواجهة */
  var t = String(qtext || "");
  if (/لماذا|علّل|علل|فسّر|فسر|قارن|استنتج|ما العلاقة|ما النتيجة|دلّل|دلل|برهن|ما رأيك|قيّم|حلل|حلّل/.test(t)) return "قدرات عليا";
  if (/^(ما|من|متى|أين|كم|عرّف|عرف|اذكر|سمِّ|سمّ|ما اسم|ما المقصود)/.test(t.trim())) return "معرفة";
  return "تطبيق";
}
/* تطبيع عربي للمقارنة (إكمال الفراغ + الكلمات المفتاحية): لا يُعرض للطالب */
function feNorm(s) {
  return String(s == null ? "" : s)
    .replace(/[ً-ٰٟ]/g, "")                 /* تشكيل */
    .replace(/ـ/g, "")                        /* تطويل */
    .replace(/[إأآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
    .replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); })
    .toLowerCase()
    .replace(/[.,;:!?؟،؛«»"“”'‘’()\[\]{}|/\\_-]+/g, " ")
    .replace(/\s+/g, " ").trim();
}
function feNormNoAl(s) { var n = feNorm(s); return n.replace(/(^| )ال/g, "$1").trim(); }
function feFillOk(ans, accept) {
  if (!ans || !String(ans).trim() || !accept || !accept.length) return false;
  var a = feNorm(ans), a2 = feNormNoAl(ans);
  return accept.some(function (x) {
    var b = feNorm(x);
    return a === b || a2 === feNormNoAl(x) || (b.length >= 2 && a === b.replace(/^ال/, ""));
  });
}
function feKwHits(text, rubric, kw) {
  /* مؤشر مساعد فقط: هل ظهرت كلمة مفتاحية لأي عنصر في نص الطالب؟ ليس حكماً بالصحة */
  var n = " " + feNorm(text) + " ";
  function hit(list) {
    return (list || []).some(function (k) {
      var nk = feNorm(k);
      return nk.length >= 3 && n.indexOf(nk) > -1;
    });
  }
  return {
    perElement: (rubric || []).map(function (r) { return hit(r.kw); }),
    overall: hit(kw)
  };
}
function feGradeLabel(pct) {
  /* على نمط مستويات وثيقة التقويم (٩٠/٨٠/٦٥/٥٠) بصياغة تدريبية مشجعة دون ٥٠ */
  if (pct >= 90) return "ممتاز";
  if (pct >= 80) return "جيد جداً";
  if (pct >= 65) return "جيد";
  if (pct >= 50) return "مقبول";
  return "يحتاج إلى مراجعة";
}
function feFmtClock(sec) {
  sec = Math.max(0, Math.round(sec));
  var m = Math.floor(sec / 60), s = sec % 60;
  return feAr((m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s);
}
var FE_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
function feFmtDate(iso) {
  var d = new Date(iso);
  if (isNaN(d)) return "";
  var hh = d.getHours(), mm = ("0" + d.getMinutes()).slice(-2);
  var ap = hh < 12 ? "صباحاً" : "مساءً", h12 = hh % 12 || 12;
  return feAr(d.getDate()) + " " + FE_MONTHS[d.getMonth()] + " " + feAr(d.getFullYear()) +
    " · " + feAr(h12) + ":" + feAr(mm) + " " + ap;
}

/* ---------- تطبيع بنك المقالي/الموضوعي المغلق ----------
   الصيغة الرسمية المتوقعة (ملف essay-g<الصف>.js):
     window.__ESSAY_GRADE(5, {
       "5|الدراسات الاجتماعية": {
         "essay": [{"id":"...","q":"...","lv":"تطبيق","marks":5,"unit":"...",
                    "model":"الإجابة النموذجية...",
                    "rubric":[{"t":"عنصر الإجابة","m":2,"kw":["كلمة","مرادف"]}],
                    "kw":["..."],"src":"..."}],
         "tf":    [{"id":"...","q":"عبارة","a":true,"lv":"معرفة","why":"...","unit":"..."}],
         "fill":  [{"id":"...","q":"أكمل: ... ______","accept":["إجابة","بديل"],"lv":"معرفة","why":"..."}]
       }});
   تُقبل أيضاً أسماء بديلة شائعة (question/prompt, modelAnswer/answer,
   elements/criteria, keywords, correct) حتى لا يتعطل الدمج إن اختلفت تسمية
   عامل البنك، لكن الصيغة أعلاه هي الموثقة المطلوبة. */
function fePick(o, keys) { for (var i = 0; i < keys.length; i++) if (o && o[keys[i]] != null) return o[keys[i]]; return null; }
function feNormRubric(raw, marks) {
  var arr = Array.isArray(raw) ? raw : [];
  var out = arr.map(function (r) {
    if (typeof r === "string") return { t: r, m: 1, kw: [] };
    return {
      t: String(fePick(r, ["t", "text", "title", "element"]) || ""),
      m: Math.max(0.5, +fePick(r, ["m", "marks", "mark", "score"]) || 1),
      kw: [].concat(fePick(r, ["kw", "keywords", "keys"]) || []).map(String)
    };
  }).filter(function (r) { return r.t; });
  if (!out.length) out = [{ t: "غطّيت عناصر الإجابة النموذجية الأساسية", m: marks, kw: [] }];
  /* مجموع عناصر السلّم = درجة السؤال دائماً (توزيع متناسب عند الاختلاف) */
  var sum = out.reduce(function (a, r) { return a + r.m; }, 0);
  if (Math.abs(sum - marks) > 0.001) {
    var acc = 0;
    out.forEach(function (r, i) {
      if (i === out.length - 1) r.m = Math.round((marks - acc) * 2) / 2;
      else { r.m = Math.max(0.5, Math.round(r.m / sum * marks * 2) / 2); acc += r.m; }
    });
  }
  return out;
}
function feNormBankItem(raw, type, fallbackId) {
  if (!raw || typeof raw !== "object") return null;
  var q = String(fePick(raw, ["q", "question", "prompt", "text"]) || "").trim();
  if (!q) return null;
  /* طلب المعلم: لا أسئلة صح/خطأ في الاختبارات؛ الموضوعي اختيار من متعدد وإكمال ومطابقة وترتيب */
  if (type === "tf" || type === "tfj") return null;
  var lv = feLevel(fePick(raw, ["lv", "level"]), q);
  var base = {
    id: String(raw.id || fallbackId), type: type, q: q, lv: lv,
    unit: String(fePick(raw, ["unit", "u", "lesson"]) || ""),
    src: String(raw.src || ""), why: String(fePick(raw, ["why", "explain", "explanation"]) || "")
  };
  if (type === "essay") {
    var marks = Math.max(1, Math.round(+fePick(raw, ["marks", "m", "score"]) || 4));
    base.marks = marks;
    base.model = String(fePick(raw, ["model", "modelAnswer", "answer", "sample"]) || "");
    base.rubric = feNormRubric(fePick(raw, ["rubric", "elements", "criteria", "scale"]), marks);
    base.kw = [].concat(fePick(raw, ["kw", "keywords", "keys"]) || []).map(String);
    if (!base.model && !base.rubric.length) return null;
  } else if (type === "tf") {
    var a = fePick(raw, ["a", "answer", "correct", "isTrue"]);
    if (typeof a !== "boolean") return null;
    base.marks = Math.max(1, Math.round(+raw.marks || 1)); base.a = a;
  } else if (type === "tfj") {
    /* صح/خطأ مع تعليل (بنك objective.json): جزء مغلق آلي + تعليل ذاتي موجّه */
    var a2 = fePick(raw, ["a", "answer", "correct", "isTrue"]);
    if (typeof a2 !== "boolean") return null;
    base.q = String(raw.statement || q);
    base.a = a2;
    base.autoMarks = Math.max(0.5, +raw.autoMarks || 1);
    base.justifyMarks = Math.max(0.5, +raw.justifyMarks || 1);
    base.marks = base.autoMarks + base.justifyMarks;
    base.model = String(fePick(raw, ["modelJustification", "model", "modelAnswer"]) || "");
    base.kw = [].concat(fePick(raw, ["justifyKeywords", "kw", "keywords"]) || []).map(String);
    base.rubric = [{ t: "علّلت إجابتك تعليلاً صحيحاً يطابق التعليل النموذجي", m: base.justifyMarks, kw: base.kw }];
  } else if (type === "fill") {
    var acc = [].concat(fePick(raw, ["accept", "acceptedAnswers", "answers", "answer", "a"]) || []).map(String).filter(Boolean);
    if (!acc.length) return null;
    base.marks = Math.max(1, Math.round(+raw.marks || 1)); base.accept = acc;
  } else if (type === "match") {
    var pairs = (Array.isArray(raw.pairs) ? raw.pairs : []).map(function (pr) {
      return { left: String(pr.left || ""), right: String(pr.right || "") };
    }).filter(function (pr) { return pr.left && pr.right; });
    if (pairs.length < 2) return null;
    base.pairs = pairs;
    base.marks = Math.max(1, Math.round(+raw.marks || pairs.length));
  } else if (type === "order") {
    var items = (Array.isArray(raw.items) ? raw.items : []).map(String).filter(Boolean);
    var correct = (Array.isArray(raw.correctOrder) ? raw.correctOrder : []).map(String).filter(Boolean);
    if (items.length < 3 || correct.length !== items.length) return null;
    if (items.slice().sort().join("|") !== correct.slice().sort().join("|")) return null;
    base.items = items; base.correctOrder = correct;
    base.marks = Math.max(1, Math.round(+raw.marks || items.length - 1));
  }
  return base;
}
function feNormBankPayload(payload) {
  /* يقبل {"g|مادة":{essay,tf,fill}} أو {"g|مادة":[...عناصر بـtype]} */
  var out = {};
  if (!payload || typeof payload !== "object") return out;
  Object.keys(payload).forEach(function (key) {
    var v = payload[key], bag = { essay: [], tf: [], tfj: [], fill: [], match: [], order: [] };
    if (Array.isArray(v)) {
      v.forEach(function (raw, i) {
        var t = String((raw && raw.type) || "essay");
        if (t === "truefalse" || t === "true_false") t = "tf";
        if (t === "true_false_justify") t = "tfj";
        if (t === "complete" || t === "blank" || t === "fill_blank") t = "fill";
        if (t === "matching") t = "match";
        if (t === "ordering") t = "order";
        if (!bag[t]) return;
        var it = feNormBankItem(raw, t, key + ":" + t + ":" + i);
        if (it) bag[t].push(it);
      });
    } else if (v && typeof v === "object") {
      ["essay", "tf", "tfj", "fill", "match", "order"].forEach(function (t) {
        (Array.isArray(v[t]) ? v[t] : []).forEach(function (raw, i) {
          var it = feNormBankItem(raw, t, key + ":" + t + ":" + i);
          if (it) bag[t].push(it);
        });
      });
    }
    out[key] = bag;
  });
  return out;
}

/* ---------- تجميع الاختبار ----------
   الهدف بالدرجات: مقالي ٥٠٪ · اختيار من متعدد ٣٥٪ · إكمال ١٥٪،
   وداخلها مستويات معرفة/تطبيق/قدرات عليا ٤٠/٤٠/٢٠ قدر الإمكان.
   عند نقص أي بنك يُعوَّض من البنوك الأخرى، وإن نقص المجموع يُعرض
   التوزيع الفعلي بصدق قبل البدء — لا أسئلة مكررة ولا حشو. */
function feTargets(size, plan) {
  /* plan من examdoc.js (edPlan): أهداف وثيقة المادة حيث وثّقت، وإلا مزيج تدريبي موسوم */
  if (plan && plan.targets) return { essay: plan.targets.essay, mcq: plan.targets.mcq, closed: plan.targets.closed };
  var essay = Math.round(size * 0.5), mcq = Math.round(size * 0.35);
  return { essay: essay, mcq: mcq, closed: Math.max(0, size - essay - mcq) };
}
function feShuffle(arr, rng) {
  var a = arr.slice(), r = rng || Math.random;
  for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
/* اشتقاق موضوعي مغلق من سؤال اختيار قائم عند غياب بنك المغلق:
   تحويل صريح لا معلومة جديدة، ومصدره لا يظهر أيضاً كاختيار من متعدد. */
function feDeriveTf(src, rng) {
  var wrong = src.o.slice(1);
  var useCorrect = (rng || Math.random)() < 0.5 || !wrong.length;
  var shown = useCorrect ? src.o[0] : wrong[Math.floor((rng || Math.random)() * wrong.length)];
  return {
    id: "dtf:" + src.id, type: "tf", lv: src.lv, marks: 1, unit: src.unit || "", src: src.src || "",
    q: "الإجابة الصحيحة عن السؤال: «" + src.q + "» هي: «" + shown + "».",
    a: useCorrect, why: "الإجابة الصحيحة: " + src.o[0] + (src.why ? " — " + src.why : ""),
    derived: true, srcId: src.id
  };
}
function feFillEligible(src) {
  var a = String(src.o && src.o[0] || "").trim();
  /* الإكمال يصلح فقط لجذع ينتهي بنقطتين (جملة تُكمَل)، لا لسؤال استفهامي */
  return a.length >= 2 && a.length <= 30 && a.split(/\s+/).length <= 4 && /[:：]\s*$/.test(String(src.q || ""));
}
function feDeriveFill(src) {
  return {
    id: "dfill:" + src.id, type: "fill", lv: src.lv, marks: 1, unit: src.unit || "", src: src.src || "",
    q: "أكمل الفراغ بما يناسب: " + String(src.q).replace(/[:：]\s*$/, "") + " ______.",
    accept: [src.o[0]], why: src.why || "", derived: true, srcId: src.id,
    hint: "عدد كلمات الإجابة: " + feAr(String(src.o[0]).trim().split(/\s+/).length)
  };
}
function feAssemble(pools, size, rng, plan) {
  /* pools: {mcq:[...], essay:[...], closed:[tf/tfj/fill/match/order]} أو tf/fill منفصلة */
  rng = rng || Math.random;
  var tg = feTargets(size, plan);
  var mcqPool = feShuffle(pools.mcq || [], rng);
  var closedPool = feShuffle([].concat(pools.closed || [], pools.tf || [], pools.tfj || [],
    pools.fill || [], pools.match || [], pools.order || []), rng);
  var essayPool = feShuffle(pools.essay || [], rng);
  var usedSrc = {};
  /* حجز مصادر الاشتقاق أولاً حتى لا يتكرر المصدر بصيغتين */
  var closedMarksAvail = closedPool.reduce(function (a, x) { return a + x.marks; }, 0);
  if (closedMarksAvail < tg.closed) {
    var rest = [];
    mcqPool.forEach(function (src) {
      if (closedMarksAvail < tg.closed && feFillEligible(src) && !usedSrc[src.id]) {
        closedPool.push(feDeriveFill(src)); usedSrc[src.id] = 1; closedMarksAvail += 1;
      } else rest.push(src);
    });
    mcqPool = [];
    /* لا اشتقاق صح/خطأ (طلب المعلم)؛ ما تبقى يبقى اختياراً من متعدد */
    mcqPool = rest;
  }
  var levelGot = { "معرفة": 0, "تطبيق": 0, "قدرات عليا": 0 };
  var levelWant = {};
  FE_LEVELS.forEach(function (l) {
    /* أوزان مستويات الوثيقة حيث وثّقت (plan.levelWeights)؛ وإلا توازن تدريبي بلا ادعاء رسمي */
    levelWant[l] = plan && plan.levelWeights ? size * plan.levelWeights[l] / 100 : size / 3;
  });
  var picked = { mcq: [], closed: [], essay: [] };
  var pickedIds = {};
  function pickFrom(pool, type, targetMarks, hardCap) {
    var got = picked[type].reduce(function (a, x) { return a + x.marks; }, 0);
    while (got < targetMarks) {
      /* الأسئلة القصيرة سؤال أو سؤالان كما عرّفتها الوثيقة */
      if (plan && plan.maxItems &&
          picked.mcq.length + picked.closed.length + picked.essay.length >= plan.maxItems) break;
      var avail = pool.filter(function (x) { return !pickedIds[x.id]; });
      if (!avail.length) break;
      var lvOrder = FE_LEVELS.slice().sort(function (a, b) {
        return (levelWant[b] - levelGot[b]) - (levelWant[a] - levelGot[a]);
      });
      var chosen = null;
      for (var li = 0; li < lvOrder.length && !chosen; li++) {
        var cands = avail.filter(function (x) { return x.lv === lvOrder[li]; });
        if (!cands.length) continue;
        /* تنويع الأنواع داخل المغلق: النوع الأقل حضوراً أولاً، ثم الأنسب حجماً */
        if (type === "closed") {
          var typeCount = {};
          picked.closed.forEach(function (x) { typeCount[x.type] = (typeCount[x.type] || 0) + 1; });
          cands = cands.slice().sort(function (a, b) {
            return (typeCount[a.type] || 0) - (typeCount[b.type] || 0);
          });
        }
        var fit = cands.filter(function (x) { return got + x.marks <= targetMarks; });
        chosen = (fit.length ? fit : cands)[0];
        if (!fit.length && got + chosen.marks > targetMarks + 2) {
          var alt = avail.filter(function (x) { return got + x.marks <= targetMarks; })[0];
          if (alt) chosen = alt;
        }
      }
      if (!chosen) chosen = avail[0];
      /* لا تجاوز لهدف النوع بأكثر من درجتين بعد أول سؤال؛ النقص يُعوَّض لاحقاً.
         وفي التعويض/المغلق حدّ صارم: المجموع لا يتجاوز الحجم المطلوب أبداً. */
      if (got > 0 && got + chosen.marks > targetMarks + (hardCap ? 0 : 2)) break;
      if (hardCap && got === 0 && chosen.marks > targetMarks + 2) {
        var smaller = avail.filter(function (x) { return x.marks <= targetMarks + 2; })[0];
        if (smaller) chosen = smaller; else break;
      }
      picked[type].push(chosen); pickedIds[chosen.id] = 1;
      got += chosen.marks; levelGot[chosen.lv] += chosen.marks;
    }
    return got;
  }
  /* المقالي أولاً (الأندر)، ثم المغلق بحد صارم، ثم الاختيار حشواً دقيقاً
     بدرجة واحدة حتى يبلغ المجموع الحجم المطلوب بالضبط متى أمكن. */
  var essayGot = pickFrom(essayPool, "essay", tg.essay, !!plan); /* بلا تجاوز هدف المقالي عند وجود خطة وثيقة */
  var closedCap = Math.max(0, Math.min(tg.closed, size - essayGot));
  /* ضمان تنوع المغلق: صح/خطأ (أو مع تعليل) وإكمال أولاً إن توفرا،
     حتى لا يبتلع سؤال مطابقة واحد القسم كله */
  if (closedCap >= 3 && !(plan && plan.maxItems)) {
    pickFrom(closedPool.filter(function (x) { return x.type === "tf" || x.type === "tfj"; }),
      "closed", Math.min(2, closedCap), true);
    pickFrom(closedPool.filter(function (x) { return x.type === "fill"; }),
      "closed", Math.min(3, closedCap), true);
  }
  var closedGot = pickFrom(closedPool, "closed", closedCap, true);
  var mcqGot = pickFrom(mcqPool, "mcq", Math.max(0, size - essayGot - closedGot), true);
  var total = essayGot + closedGot + mcqGot;
  if (total < size) {
    var extraPools = [[closedPool, "closed"], [essayPool, "essay"], [mcqPool, "mcq"]];
    for (var ei = 0; ei < extraPools.length && total < size; ei++) {
      var before = picked[extraPools[ei][1]].reduce(function (a, x) { return a + x.marks; }, 0);
      var now = pickFrom(extraPools[ei][0], extraPools[ei][1], before + (size - total), true);
      total += now - before;
    }
  }
  /* ترتيب ورقة اختبار حقيقية: موضوعي بأنواعه ثم مقالي، وداخل كل قسم مخلوط */
  var items = [];
  feShuffle(picked.mcq, rng).forEach(function (x) { items.push(x); });
  FE_CLOSED.forEach(function (t) {
    feShuffle(picked.closed.filter(function (x) { return x.type === t; }), rng)
      .forEach(function (x) { items.push(x); });
  });
  feShuffle(picked.essay, rng).forEach(function (x) { items.push(x); });
  items.forEach(function (x) {
    if (x.type === "mcq") x.order = feShuffle(x.o.map(function (_, i) { return i; }), rng);
    if (x.type === "match") {
      x.rightOrder = feShuffle(x.pairs.map(function (_, i) { return i; }), rng);
      if (x.pairs.length > 2 && x.rightOrder.every(function (v, i) { return v === i; }))
        x.rightOrder = x.rightOrder.slice(1).concat(x.rightOrder[0]);
    }
    if (x.type === "order") {
      x.presentOrder = feShuffle(x.items.map(function (_, i) { return i; }), rng);
      var correctSeq = x.correctOrder.map(function (t) { return x.items.indexOf(t); });
      if (x.presentOrder.join(",") === correctSeq.join(","))
        x.presentOrder = x.presentOrder.slice(1).concat(x.presentOrder[0]);
    }
  });
  return { items: items, targets: tg, totalMarks: total, plan: plan || null };
}
function feDistribution(items) {
  var byLevel = {}, byType = {}, total = 0;
  FE_LEVELS.forEach(function (l) { byLevel[l] = { marks: 0, n: 0 }; });
  Object.keys(FE_TYPE_T).forEach(function (t) { byType[t] = { marks: 0, n: 0 }; });
  items.forEach(function (x) {
    total += x.marks;
    byLevel[x.lv].marks += x.marks; byLevel[x.lv].n++;
    byType[x.type].marks += x.marks; byType[x.type].n++;
  });
  return { total: total, byLevel: byLevel, byType: byType };
}

/* ---------- التصحيح والحساب ---------- */
function feGradeObjective(item, ans) {
  /* الدرجة الآلية فقط؛ المقالي وتعليل صح/خطأ تقييم ذاتي (null/جزء آلي) */
  if (item.type === "mcq") return ans === 0 ? item.marks : 0; /* o[0] هي الصحيحة في بنوك منهج */
  if (item.type === "tf") return ans === item.a ? item.marks : 0;
  if (item.type === "tfj") return ans && ans.v === item.a ? item.autoMarks : 0;
  if (item.type === "fill") return feFillOk(ans, item.accept) ? item.marks : 0;
  if (item.type === "match") {
    if (!Array.isArray(ans)) return 0;
    var correct = item.pairs.filter(function (_, i) { return ans[i] === i; }).length;
    return Math.round(correct / item.pairs.length * item.marks * 2) / 2;
  }
  if (item.type === "order") {
    if (!Array.isArray(ans) || ans.length !== item.items.length) return 0;
    var pos = {};
    item.correctOrder.forEach(function (t, i) { pos[t] = i; });
    var adj = 0;
    for (var i = 0; i + 1 < ans.length; i++) {
      if (pos[item.items[ans[i + 1]]] === pos[item.items[ans[i]]] + 1) adj++;
    }
    return Math.round(adj / (item.items.length - 1) * item.marks * 2) / 2;
  }
  return null;
}
function feScore(items, ans, selfTicks) {
  /* selfTicks: {index: [bool لكل عنصر سلّم]} — تقدير ذاتي موجّه */
  var rows = items.map(function (item, i) {
    var earned, kw = null;
    if (item.type === "essay" || item.type === "tfj") {
      var ticks = (selfTicks && selfTicks[i]) || [];
      var selfPart = item.rubric.reduce(function (a, r, ri) { return a + (ticks[ri] ? r.m : 0); }, 0);
      var text = item.type === "essay" ? (ans[i] || "") : ((ans[i] && ans[i].text) || "");
      kw = feKwHits(text, item.rubric, item.kw);
      earned = selfPart + (item.type === "tfj" ? feGradeObjective(item, ans[i]) : 0);
    } else {
      earned = feGradeObjective(item, ans[i]);
    }
    return { item: item, ans: ans[i], earned: Math.round(earned * 2) / 2, kw: kw };
  });
  var total = 0, earnedT = 0, objT = 0, objE = 0, essT = 0, essE = 0;
  var levels = {}, types = {}, units = {};
  FE_LEVELS.forEach(function (l) { levels[l] = { earned: 0, total: 0 }; });
  Object.keys(FE_TYPE_T).forEach(function (t) { types[t] = { earned: 0, total: 0, n: 0 }; });
  rows.forEach(function (r) {
    total += r.item.marks; earnedT += r.earned;
    levels[r.item.lv].total += r.item.marks; levels[r.item.lv].earned += r.earned;
    types[r.item.type].total += r.item.marks; types[r.item.type].earned += r.earned; types[r.item.type].n++;
    if (r.item.type === "essay") { essT += r.item.marks; essE += r.earned; }
    else if (r.item.type === "tfj") {
      objT += r.item.autoMarks; objE += feGradeObjective(r.item, r.ans);
      essT += r.item.justifyMarks; essE += r.earned - feGradeObjective(r.item, r.ans);
    } else { objT += r.item.marks; objE += r.earned; }
    var u = r.item.unit || "";
    if (u) { units[u] = units[u] || { earned: 0, total: 0 }; units[u].total += r.item.marks; units[u].earned += r.earned; }
  });
  var pct = total ? Math.round(earnedT / total * 100) : 0;
  function pctOf(e, t) { return t ? Math.round(e / t * 100) : null; }
  var strengths = [], review = [];
  FE_LEVELS.forEach(function (l) {
    var p = pctOf(levels[l].earned, levels[l].total);
    if (p == null || levels[l].total < 2) return;
    if (p >= 80) strengths.push("مستوى «" + l + "»: " + feAr(p) + "٪");
    else if (p < 50) review.push("مستوى «" + l + "»: " + feAr(p) + "٪ — راجع أسئلته أدناه");
  });
  Object.keys(units).forEach(function (u) {
    var p = pctOf(units[u].earned, units[u].total);
    if (units[u].total < 2) return;
    if (p >= 80) strengths.push(u + ": " + feAr(p) + "٪");
    else if (p < 50) review.push(u + ": " + feAr(p) + "٪");
  });
  var wrongUnits = {};
  rows.forEach(function (r) {
    if (r.item.type !== "essay" && r.item.type !== "tfj" && r.earned < r.item.marks && r.item.unit) wrongUnits[r.item.unit] = 1;
  });
  Object.keys(wrongUnits).forEach(function (u) {
    if (!review.some(function (x) { return x.indexOf(u) === 0; })) review.push("أعد قراءة: " + u);
  });
  if (!strengths.length) strengths.push("أكملت الاختبار كاملاً — هذه أول خطوة، وراجع ما أدناه ثم أعد المحاولة");
  if (!review.length) review.push("لا نقاط ضعف واضحة في هذا الاختبار — جرّب حجماً أكبر أو مادة أخرى");
  return {
    rows: rows, total: total, earned: Math.round(earnedT * 2) / 2, pct: pct,
    grade: feGradeLabel(pct),
    objective: { earned: objE, total: objT, pct: pctOf(objE, objT) },
    essay: { earned: Math.round(essE * 2) / 2, total: essT, pct: pctOf(essE, essT) },
    levels: levels, types: types, units: units,
    strengths: strengths.slice(0, 6), review: review.slice(0, 6)
  };
}
function feAnswerText(row) {
  var item = row.item, ans = row.ans;
  if (item.type === "mcq") return ans == null ? "لم تجب" : item.o[ans];
  if (item.type === "tf") return ans == null ? "لم تجب" : ans ? "صح" : "خطأ";
  if (item.type === "tfj") {
    var v = !ans || ans.v == null ? "لم تجب" : ans.v ? "صح" : "خطأ";
    return v + " — تعليلك: " + (ans && ans.text && String(ans.text).trim() ? ans.text : "لم تكتب تعليلاً");
  }
  if (item.type === "fill") return ans && String(ans).trim() ? String(ans) : "لم تجب";
  if (item.type === "match") {
    if (!Array.isArray(ans)) return "لم تجب";
    return item.pairs.map(function (pr, i) {
      return pr.left + " ← " + (ans[i] == null ? "لم تختر" : item.pairs[ans[i]].right) +
        (ans[i] === i ? " ✓" : " ✗");
    }).join("\n");
  }
  if (item.type === "order") {
    if (!Array.isArray(ans)) return "لم ترتّب العناصر";
    return ans.map(function (idx, i) { return feAr(i + 1) + ". " + item.items[idx]; }).join("\n");
  }
  return ans && String(ans).trim() ? String(ans) : "لم تكتب إجابة";
}
function feCorrectText(row) {
  var item = row.item;
  if (item.type === "mcq") return item.o[0];
  if (item.type === "tf") return item.a ? "صح" : "خطأ";
  if (item.type === "tfj") return (item.a ? "صح" : "خطأ") + (item.model ? " — التعليل النموذجي: " + item.model : "");
  if (item.type === "fill") return item.accept.join(" / ");
  if (item.type === "match") return item.pairs.map(function (pr) { return pr.left + " ← " + pr.right; }).join("\n");
  if (item.type === "order") return item.correctOrder.map(function (t, i) { return feAr(i + 1) + ". " + t; }).join("\n");
  return item.model || "";
}

/* ---------- ورقة التقرير ----------
   نفس البنية تُعرض داخل التطبيق (أنماط .rpt-* في exam.css) وتُولَّد ملف
   HTML مستقلاً للتنزيل (أنماط مضمّنة أدناه + خط Tajawal مضمّن عند توفره).
   لا روابط خارجية في الملف المولّد إطلاقاً. */
var FE_REPORT_CSS = [
  "*{box-sizing:border-box}body{margin:0;background:#EEF1F8;color:#14213D;",
  "font-family:'Tajawal',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;line-height:1.7}",
  ".rpt{max-width:820px;margin:0 auto;background:#FEFDF8;padding:28px 26px 22px}",
  ".rpt-head{background:linear-gradient(135deg,#1B3870,#0D1E49);color:#fff;border-radius:18px;",
  "padding:22px;border-bottom:5px solid #D7A649}",
  ".rpt-brand{font-size:30px;font-weight:800;line-height:1.2}.rpt-brand i{color:#D7A649;font-style:normal}",
  ".rpt-title{font-size:21px;font-weight:800;margin:6px 0 2px}",
  ".rpt-head small{color:#C9D6F2}",
  ".rpt-meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:16px 0}",
  ".rpt-meta div{background:#F3F5FA;border:1px solid #E3E7F1;border-radius:12px;padding:10px 12px}",
  ".rpt-meta small{display:block;color:#5B6785;font-size:12.5px}.rpt-meta b{font-size:16.5px}",
  ".rpt-score{display:flex;flex-wrap:wrap;gap:16px;align-items:center;background:#FFF6E3;",
  "border:1.5px solid #D7A649;border-radius:16px;padding:16px 18px;margin:6px 0 16px}",
  ".rpt-score .big{font-size:44px;font-weight:800;color:#0C1B3A;line-height:1.1}",
  ".rpt-score .gr{font-size:19px;font-weight:800;color:#7a5a12}",
  ".rpt h3{color:#0C1B3A;font-size:18px;margin:22px 0 8px;border-inline-start:5px solid #D7A649;padding-inline-start:9px}",
  ".rpt table{width:100%;border-collapse:collapse;font-size:15px}",
  ".rpt th,.rpt td{border:1px solid #E3E7F1;padding:8px 10px;text-align:right;vertical-align:top}",
  ".rpt th{background:#142A5B;color:#fff;font-weight:700}",
  ".rpt .bar{height:9px;background:#E3E7F1;border-radius:9px;overflow:hidden;min-width:90px}",
  ".rpt .bar i{display:block;height:100%;background:linear-gradient(90deg,#D7A649,#E8C26F)}",
  ".rpt ul{margin:6px 0;padding-inline-start:22px}",
  ".rpt-q{border:1px solid #E3E7F1;border-radius:14px;padding:14px 16px;margin:0 0 12px;background:#fff}",
  ".rpt-q.ok{border-inline-start:6px solid #1E7B3C}.rpt-q.part{border-inline-start:6px solid #D7A649}",
  ".rpt-q.no{border-inline-start:6px solid #B3261E}",
  ".rpt-q .qh{display:flex;flex-wrap:wrap;gap:7px;align-items:center;margin-bottom:6px}",
  ".rpt-pill{font-size:12px;border-radius:99px;padding:2px 10px;background:#F5EAD0;color:#7a5a12;font-weight:700}",
  ".rpt-pill.lv{background:#E9EFFB;color:#142A5B}",
  ".rpt-q .mark{margin-inline-start:auto;font-weight:800;color:#0C1B3A}",
  ".rpt-q .qt{font-weight:700;font-size:16.5px;margin:4px 0 8px;white-space:pre-wrap}",
  ".rpt-ans{background:#F3F5FA;border-radius:10px;padding:9px 12px;margin:6px 0;white-space:pre-wrap;word-break:break-word}",
  ".rpt-ans b{color:#142A5B}.rpt-model{background:#E4F4EA;border-radius:10px;padding:9px 12px;margin:6px 0;white-space:pre-wrap}",
  ".rpt-model b{color:#1E7B3C}.rpt-why{color:#5B6785;font-size:14px}",
  ".rpt-rubric{margin:6px 0;padding-inline-start:4px;list-style:none}",
  ".rpt-rubric li{padding:3px 0}.rpt-rubric .tick{font-weight:800}",
  ".rpt-note{background:#FFF6DD;border:1px solid #EBD38A;border-radius:12px;padding:11px 14px;font-size:14.5px;margin:14px 0}",
  ".rpt-foot{margin-top:22px;border-top:2px solid #D7A649;padding-top:12px;color:#5B6785;font-size:13.5px;text-align:center}",
  ".rpt-printbtn{display:block;margin:16px auto 4px;padding:13px 30px;font:inherit;font-weight:800;",
  "background:#D7A649;color:#0C1B3A;border:0;border-radius:12px;cursor:pointer;min-height:48px}",
  "@page{size:A4;margin:14mm}",
  "@media print{body{background:#fff}.rpt{max-width:none;padding:0}.rpt-printbtn{display:none}",
  ".rpt-q,.rpt-score,.rpt-meta div{break-inside:avoid}h3{break-after:avoid}}"
].join("");
function feReportBody(res) {
  /* res: نتيجة محفوظة {name,g,subject,dateISO,durSec,score:{...feScore},rows} */
  var sc = res.score, gn = res.gradeName || ("الصف " + feAr(res.g));
  function bar(p) { return '<div class="bar" role="img" aria-label="' + feAr(p == null ? 0 : p) + ' بالمئة"><i style="width:' + (p || 0) + '%"></i></div>'; }
  function pctCell(e, t) { return t ? feAr(Math.round(e / t * 100)) + "٪" : "—"; }
  var h = '<div class="rpt" dir="rtl" lang="ar">';
  h += '<div class="rpt-head"><div class="rpt-brand">منهج<i>.</i></div>' +
    '<div class="rpt-title">ورقة تقرير — اختبار كامل</div>' +
    '<small>موضوعي ومقالي · تصحيح فوري للموضوعي وتقييم ذاتي موجّه للمقالي</small></div>';
  h += '<div class="rpt-meta">' +
    '<div><small>اسم الطالب</small><b>' + feEsc(res.name || "—") + '</b></div>' +
    '<div><small>الصف</small><b>' + feEsc(gn) + '</b></div>' +
    '<div><small>المادة</small><b>' + feEsc(res.subject) + '</b></div>' +
    '<div><small>التاريخ</small><b>' + feEsc(feFmtDate(res.dateISO)) + '</b></div>' +
    (res.durSec ? '<div><small>زمن الإنجاز</small><b>' + feFmtClock(res.durSec) + '</b></div>' : "") +
    '</div>';
  h += '<div class="rpt-score"><div class="big">' + feAr(sc.earned) + ' / ' + feAr(sc.total) + '</div>' +
    '<div><div class="gr">' + feAr(sc.pct) + '٪ · ' + feEsc(sc.grade) + '</div>' +
    '<div>الموضوعي (تصحيح آلي): <b>' + feAr(sc.objective.earned) + ' / ' + feAr(sc.objective.total) + '</b>' +
    (sc.essay.total ? ' · المقالي والتعليل (تقديرك الذاتي): <b>' + feAr(sc.essay.earned) + ' / ' + feAr(sc.essay.total) + '</b>' : "") +
    '</div></div></div>';
  if (sc.essay.total) {
    h += '<div class="rpt-note"><b>تنبيه صادق:</b> درجة الأسئلة المقالية تقدير ذاتي موجّه وضعتَه أنت بمقارنة إجابتك ' +
      'بالإجابة النموذجية وسلّم العناصر، وليست تصحيحاً من معلم ولا من ذكاء اصطناعي. ' +
      'الموضوعي وحده صُحّح آلياً. هذا تقرير تدريبي ذاتي لا يدخل في نتيجتك المدرسية.</div>';
  }
  var lvlW = res.plan && res.plan.levelWeights ? res.plan.levelWeights : null;
  var lvlHead = res.plan ? (res.plan.levelOfficial ? "هدف وثيقة المادة"
    : res.plan.levelMapped ? "هدف محوَّل تدريبياً" : "الهدف") : "الهدف (وثيقة التقويم)";
  if (res.spec) {
    h += '<div class="rpt-note"><b>نمط الاختبار ومرجعه:</b> ' + feEsc(res.spec.patternName) +
      " · " + window.arN(res.spec.marks,"درجة")+"" +
      " · " + window.arN(res.spec.minutes,"دقيقة")+"" +
      "<br>المرجع: " + feEsc(res.spec.source.title) +
      "</div>";
  }
  h += '<h3>نتيجتك حسب مستوى السؤال</h3><table><tr><th>المستوى</th><th>درجتك</th><th>النسبة</th><th>وزنه في اختبارك</th><th>' + lvlHead + '</th><th></th></tr>';
  FE_LEVELS.forEach(function (l) {
    var a = sc.levels[l], p = a.total ? Math.round(a.earned / a.total * 100) : null;
    var w = sc.total ? Math.round(a.total / sc.total * 100) : 0;
    h += '<tr><td><b>' + l + '</b></td><td>' + feAr(a.earned) + ' / ' + feAr(a.total) + '</td><td>' +
      (p == null ? "—" : feAr(p) + "٪") + '</td><td>' + feAr(w) + '٪</td><td>' +
      (res.plan ? (lvlW ? feAr(lvlW[l]) + "٪" : "لا نسبة في الوثيقة") : feAr(FE_LEVEL_TARGET[l]) + "٪") +
      '</td><td>' + bar(p) + '</td></tr>';
  });
  h += '</table><p class="rpt-why">التوزيع الفعلي قد يختلف عن الهدف بحسب ما يتوفر في بنك المادة؛ ' +
    'نعرضه كما هو دون تجميل. نسبة ٤٠/٤٠/٢٠ هدف رسمي فقط حيث نصّت عليها وثيقة المادة.</p>';
  h += '<h3>نتيجتك حسب نوع السؤال</h3><table><tr><th>النوع</th><th>عدد الأسئلة</th><th>درجتك</th><th>النسبة</th></tr>';
  Object.keys(FE_TYPE_T).forEach(function (t) {
    var a = sc.types[t]; if (!a.n) return;
    h += '<tr><td>' + FE_TYPE_T[t] + (t === "essay" ? " (تقدير ذاتي)" : t === "tfj" ? " (التعليل ذاتي)" : "") + '</td><td>' + feAr(a.n) +
      '</td><td>' + feAr(a.earned) + ' / ' + feAr(a.total) + '</td><td>' + pctCell(a.earned, a.total) + '</td></tr>';
  });
  h += '</table>';
  h += '<h3>نقاط قوتك</h3><ul>' + sc.strengths.map(function (x) { return "<li>" + feEsc(x) + "</li>"; }).join("") + '</ul>';
  h += '<h3>ما يحتاج مراجعة</h3><ul>' + sc.review.map(function (x) { return "<li>" + feEsc(x) + "</li>"; }).join("") + '</ul>';
  h += '<h3>أسئلتك وإجاباتك</h3>';
  res.rows.forEach(function (row, i) {
    var item = row.item;
    var cls = row.earned >= item.marks ? "ok" : row.earned > 0 ? "part" : "no";
    h += '<div class="rpt-q ' + cls + '"><div class="qh">' +
      '<span class="rpt-pill">السؤال ' + feAr(i + 1) + '</span>' +
      '<span class="rpt-pill">' + FE_TYPE_T[item.type] + '</span>' +
      '<span class="rpt-pill lv">' + item.lv + '</span>' +
      (item.unit ? '<span class="rpt-pill lv">' + feEsc(item.unit) + '</span>' : "") +
      '<span class="mark">' + feAr(row.earned) + ' / ' + feAr(item.marks) + '</span></div>' +
      '<p class="qt">' + feEsc(item.q) + '</p>' +
      '<div class="rpt-ans"><b>إجابتك:</b> ' + feEsc(feAnswerText(row)) + '</div>';
    if (item.type === "essay" || item.type === "tfj") {
      if (item.model) h += '<div class="rpt-model"><b>' +
        (item.type === "tfj" ? "التعليل النموذجي" : "الإجابة النموذجية") + ':</b> ' + feEsc(item.model) + '</div>';
      var ticks = row.selfTicks || [];
      h += '<ul class="rpt-rubric">' + item.rubric.map(function (r, ri) {
        return '<li><span class="tick">' + (ticks[ri] ? "✓" : "✗") + '</span> ' + feEsc(r.t) +
          ' <small>(' + feAr(r.m) + (r.m === 1 ? " درجة" : " درجات") + (ticks[ri] ? " — علّمتَ أنك كتبته" : " — لم تعلّمه") + ')</small></li>';
      }).join("") + '</ul>';
    } else if (row.earned < item.marks) {
      h += '<div class="rpt-model"><b>الإجابة الصحيحة:</b> ' + feEsc(feCorrectText(row)) + '</div>';
    }
    if (item.why) h += '<p class="rpt-why">' + feEsc(item.why) + '</p>';
    if (item.src) h += '<p class="rpt-why">المصدر: ' + feEsc(item.src) + '</p>';
    h += '</div>';
  });
  h += '<div class="rpt-foot">تطبيق «منهج» · إعداد أ. أيمن البلوشي · وفق مناهج وزارة التعليم بسلطنة عُمان<br>' +
    'تقرير تدريبي ذاتي وُلّد على جهازك دون إرسال أي بيانات.</div></div>';
  return h;
}
function feReportStandalone(res, fontCss) {
  return "<!doctype html>\n<html lang=\"ar\" dir=\"rtl\">\n<head>\n<meta charset=\"utf-8\">\n" +
    "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n" +
    "<title>ورقة تقرير منهج — " + feEsc(res.subject) + " — " + feEsc(res.gradeName || "") + "</title>\n" +
    "<style>" + (fontCss || "") + FE_REPORT_CSS + "</style>\n</head>\n<body>\n" +
    feReportBody(res) +
    '<button class="rpt-printbtn" onclick="window.print()">اطبع / احفظ PDF</button>' +
    "\n</body>\n</html>\n";
}
function feReportFilename(res) {
  var d = new Date(res.dateISO);
  var iso = isNaN(d) ? "report" : d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  return "manhaj-report-" + iso + "-g" + res.g + ".html";
}

/* =====================================================================
   واجهة المتصفح (تُستخدم داخل app.js القائم؛ لا تعمل في Node)
   ===================================================================== */
var ESSAY_BANK = {}, FE_ESSAY_MISSING = {};
if (typeof window !== "undefined") {
  window.__ESSAY_GRADE = function (g, payload) {
    var norm = feNormBankPayload(payload);
    Object.keys(norm).forEach(function (k) { ESSAY_BANK[k] = norm[k]; });
    if (window.MANHAJ_LOADED) {
      window.MANHAJ_LOADED.essay = window.MANHAJ_LOADED.essay || {};
      window.MANHAJ_LOADED.essay[g] = 1;
    }
  };
}
function feLoadEssay(g) {
  /* تحميل كسول: essay-g<الصف>.js ثم essay.js احتياطاً؛ الغياب لا يكسر الاختبار */
  if (window.MANHAJ_LOADED && window.MANHAJ_LOADED.essay && window.MANHAJ_LOADED.essay[g]) return Promise.resolve(true);
  if (FE_ESSAY_MISSING[g]) return Promise.resolve(false);
  return loadScriptOnce("essay-g" + g + ".js").then(function () {
    if (window.MANHAJ_LOADED && window.MANHAJ_LOADED.essay && window.MANHAJ_LOADED.essay[g]) return true;
    throw new Error("empty:essay-g" + g);
  }).catch(function () {
    return loadScriptOnce("essay.js").then(function () {
      if (window.MANHAJ_LOADED && window.MANHAJ_LOADED.essay && window.MANHAJ_LOADED.essay[g]) return true;
      throw new Error("empty:essay");
    });
  }).catch(function () { FE_ESSAY_MISSING[g] = 1; return false; });
}
function feSubjects(g) {
  var out = [];
  if (typeof INTERACTIVE !== "undefined" && INTERACTIVE) {
    Object.keys(INTERACTIVE).forEach(function (k) {
      var p = k.split("|");
      if (+p[0] === g && INTERACTIVE[k] && INTERACTIVE[k].units) out.push(p.slice(1).join("|"));
    });
  }
  if (g >= 5 && typeof bank === "function" && bank(g).length && out.indexOf(FE_SOCIAL) < 0) out.push(FE_SOCIAL);
  return out;
}
var FE_FIG_RE = /(الشكل|الجدول|الخريطة|الصورة|النشاط \()/;
function feMcqPool(g, subject) {
  var out = [];
  if (subject === FE_SOCIAL && g >= 5) {
    bank(g).forEach(function (q) {
      if (!q.o || q.o.length < 2 || q.f || FE_FIG_RE.test(q.q)) return; /* أسئلة الأشكال تبقى في تدريب الصفحات */
      var unit = (typeof D !== "undefined" && D.units && D.units[g] && D.units[g][q.u - 1]) || ("الوحدة " + feAr(q.u || 1));
      out.push({
        id: q.id, type: "mcq", q: q.q, o: q.o, lv: feLevel(q.lv, q.q), marks: 1,
        unit: unit, why: q.why || "", src: q.p ? "الكتاب المدرسي، صفحة " + q.p : "", social: true
      });
    });
  } else if (typeof INTERACTIVE !== "undefined" && INTERACTIVE && INTERACTIVE[g + "|" + subject]) {
    INTERACTIVE[g + "|" + subject].units.forEach(function (u, ui) {
      (u.q || []).forEach(function (q, qi) {
        if (!q.o || q.o.length < 2 || q.f || FE_FIG_RE.test(q.q)) return;
        out.push({
          id: g + "|" + subject + "|" + ui + "|" + qi, type: "mcq", q: q.q, o: q.o,
          lv: feLevel(q.lv, q.q), marks: 1, unit: u.t || "", why: q.why || "", src: q.src || ""
        });
      });
    });
  }
  return out;
}
function fePools(g, subject) {
  var bag = ESSAY_BANK[g + "|" + subject] || {};
  return {
    mcq: feMcqPool(g, subject), essay: bag.essay || [],
    closed: [].concat(bag.tf || [], bag.tfj || [], bag.fill || [], bag.match || [], bag.order || [])
  };
}

var FE = null;            /* حالة الاختبار الجاري/المراجعة */
var FE_SETUP = null;      /* اختيارات شاشة الإعداد */
var FE_TIMER = null, FE_DRAFT_T = null, FE_FONT_P = null;

function feSaveDraft() {
  if (!FE || FE.phase !== "run") return;
  S.fullDraft = {
    g: FE.g, subject: FE.subject, size: FE.size, items: FE.items, ans: FE.ans,
    pattern: FE.pattern || null, spec: FE.spec || null, plan: FE.plan || null, min: FE.min,
    i: FE.i, startedAt: FE.startedAt, endsAt: FE.endsAt, name: FE.name || ""
  };
  save();
}
function feSaveDraftSoon() {
  clearTimeout(FE_DRAFT_T);
  FE_DRAFT_T = setTimeout(feSaveDraft, 700);
}
function feClearTimer() { if (FE_TIMER) { clearInterval(FE_TIMER); FE_TIMER = null; } }
function feRemaining() { return FE && FE.endsAt ? Math.max(0, Math.round((FE.endsAt - Date.now()) / 1000)) : 0; }
function feStartTimer() {
  feClearTimer();
  var announced = {};
  FE_TIMER = setInterval(function () {
    if (!FE || FE.phase !== "run") { feClearTimer(); return; }
    if (location.hash.indexOf("#/full") !== 0) { feSaveDraft(); feClearTimer(); return; }
    var left = feRemaining(), el = document.querySelector("#fe-timer");
    if (el) {
      el.textContent = feFmtClock(left);
      el.classList.toggle("warn", left <= 300);
      el.setAttribute("aria-label", "الوقت المتبقي " + window.arN(Math.floor(left / 60),"دقيقة")+" و" + feAr(left % 60) + " ثانية");
    }
    [600, 300, 60].forEach(function (t) {
      if (left <= t && !announced[t]) {
        announced[t] = 1;
        var live = document.querySelector("#fe-live");
        if (live) live.textContent = "تبقّى " + feAr(t / 60) + (t === 60 ? " دقيقة واحدة" : " دقائق") + " على نهاية الاختبار";
      }
    });
    if (left <= 0) { feClearTimer(); toast("انتهى الوقت — سُلّم اختبارك"); feSubmit(true); }
  }, 1000);
}

/* ---------- شاشة الإعداد: اختيار صف/مادة ---------- */
function vFull(g, subjectParam) {
  g = +g || S.g || 5;
  if (!GN[g]) g = 5;
  feClearTimer();
  frame(crumb([["الصف " + GN[g], "#/g/" + g], ["اختبر نفسك — اختبار كامل"]]) +
    '<h2 class="pt">اختبر نفسك — اختبار كامل</h2>' +
    '<p class="sub">اختبار واحد يجمع اختياراً من متعدد وإكمال فراغ وأسئلة مقالية تكتبها بنفسك، ' +
    'بمؤقّت وتوزيع معرفة/تطبيق/قدرات عليا، ثم ورقة تقرير تحمّلها.</p>' +
    '<div id="fe-body"><div class="skel"></div><div class="skel"></div></div>');
  var need = [loadInteractive(g).catch(function () { return null; }), feLoadEssay(g)];
  if (g >= 5 && typeof loadGradeData === "function") need.push(loadGradeData(g).catch(function () { return null; }));
  Promise.all(need).then(function () {
    if (location.hash.indexOf("#/full") !== 0) return;
    var subs = feSubjects(g);
    var subject = subjectParam && subs.indexOf(subjectParam) > -1 ? subjectParam
      : subs.indexOf(FE_SOCIAL) > -1 ? FE_SOCIAL : subs[0] || "";
    FE_SETUP = { g: g, subject: subject, size: 30, name: S.studentName || "",
      pattern: window.MANHAJ_EXAMDOC ? MANHAJ_EXAMDOC.edDefaultPattern(g, subject) : "final" };
    feRenderSetup();
  });
}
function feRenderSetup() {
  var w = document.querySelector("#fe-body"); if (!w || !FE_SETUP) return;
  var g = FE_SETUP.g, subs = feSubjects(g);
  var h = "";
  if (S.fullDraft && S.fullDraft.items && S.fullDraft.items.length) {
    var d = S.fullDraft, left = Math.max(0, Math.round((d.endsAt - Date.now()) / 1000));
    h += '<div class="banner info"><span>⏳</span><div><b>لديك اختبار كامل لم تُسلّمه</b> — ' +
      feEsc(d.subject) + ' · الصف ' + GN[d.g] +
      (left > 0 ? ' · تبقّى ' + feFmtClock(left) : ' · انتهى وقته، سلّمه لترى نتيجتك') +
      '</div><button class="btn sm gold" data-fx="resume">أكمل اختبارك</button>' +
      '<button class="btn sm ghost" data-fx="discard">تجاهله</button></div>';
  }
  h += '<div class="sec">اختر صفك</div><div class="fe-grades" role="group" aria-label="اختيار الصف">' +
    GRADES.map(function (x) {
      return '<a class="fe-grade' + (x === g ? " on" : "") + '" href="#/full/' + x + '"' +
        (x === g ? ' aria-current="true"' : "") + '>' + feAr(x) + '<small>' + GN[x] + '</small></a>';
    }).join("") + '</div>';
  h += '<div class="sec">اختر المادة — الصف ' + GN[g] + '</div>';
  if (!subs.length) {
    h += '<div class="card empty">لا مواد بأسئلة جاهزة لهذا الصف بعد. تُبنى مرحلياً وستظهر هنا.</div>';
  } else {
    h += '<div class="fe-subs" role="group" aria-label="اختيار المادة">' + subs.map(function (s) {
      var pools = fePools(g, s);
      var ess = pools.essay.length
        ? "مقالي: " + feAr(pools.essay.length) + (pools.closed.length ? " · إكمال ومطابقة: " + feAr(pools.closed.length) : "")
        : "بدون أسئلة مقالية حالياً";
      return '<button type="button" class="fe-sub' + (s === FE_SETUP.subject ? " on" : "") +
        '" data-fx="subject" data-arg="' + feEsc(s) + '" aria-pressed="' + (s === FE_SETUP.subject) + '">' +
        '<b>' + feEsc(s) + '</b><small>اختيار من متعدد: ' + feAr(pools.mcq.length) + ' · ' + ess + '</small></button>';
    }).join("") + '</div>';
  }
  if (window.MANHAJ_EXAMDOC && FE_SETUP.subject) {
    /* أنماط وثيقة التقويم لهذه المادة/الحلقة: درجة وزمن ومرجع، والتدريبي موسوم */
    h += '<div class="sec">نمط الاختبار وفق وثيقة التقويم</div>' +
      '<div class="fe-sizes" role="group" aria-label="نمط الاختبار">' +
      MANHAJ_EXAMDOC.edPatternOptions(g, FE_SETUP.subject).map(function (o) {
        if (!o.spec.available)
          return '<button type="button" class="fe-size" disabled aria-disabled="true">' +
            '<b>' + o.name + '</b><small>' + feEsc(o.spec.reason) + '</small></button>';
        var on = o.id === FE_SETUP.pattern;
        return '<button type="button" class="fe-size' + (on ? " on" : "") +
          '" data-fx="pattern" data-arg="' + o.id + '" aria-pressed="' + on + '">' +
          '<b>' + o.name + '</b><small>' + window.arN(o.spec.marks,"درجة")+'' +
          "" + ' · ' + window.arN(o.spec.minutes,"دقيقة")+'' +
          "" +
          (o.spec.availability === "training" ? ' · نمط تدريبي' : "") + '</small></button>';
      }).join("") + '</div>';
    var curSpec = MANHAJ_EXAMDOC.edResolve(g, FE_SETUP.subject, FE_SETUP.pattern);
    /* نص قصير للطالب بدل تفاصيل الوثيقة الفنية */
    h += '<p class="sub" style="margin:8px 0 0">' + (curSpec && curSpec.available ? 'مبني على مواصفات وثيقة تقويم تعلّم الطلبة' : '') + '</p>';
  } else {
    h += '<div class="sec">حجم الاختبار</div><div class="fe-sizes" role="group" aria-label="حجم الاختبار">' +
      FE_SIZES.map(function (z) {
        return '<button type="button" class="fe-size' + (z.marks === FE_SETUP.size ? " on" : "") +
          '" data-fx="size" data-arg="' + z.marks + '" aria-pressed="' + (z.marks === FE_SETUP.size) + '">' +
          '<b>' + z.t + '</b><small>' + window.arN(z.marks,"درجة")+' · ' + window.arN(z.min,"دقيقة")+'</small></button>';
      }).join("") + '</div>';
  }
  h += '<div class="card fe-name"><label for="fe-name"><b>اسمك في ورقة الاختبار والتقرير</b> <small>(اختياري، يبقى على جهازك فقط)</small></label>' +
    '<input id="fe-name" type="text" autocomplete="name" maxlength="60" value="' + feEsc(FE_SETUP.name) +
    '" placeholder="مثال: أحمد بن سالم"></div>';
  var selPools = FE_SETUP.subject ? fePools(g, FE_SETUP.subject) : null;
  if (selPools && !selPools.essay.length) {
    h += '<div class="banner warn"><span>ℹ️</span><div>الأسئلة المقالية لمادة <b>' + feEsc(FE_SETUP.subject) +
      '</b> في الصف ' + GN[g] + ' تُبنى مرحلياً ولم تصل بعد، فسيكون هذا الاختبار موضوعياً فقط ' +
      '(اختيار من متعدد + إكمال). اختر مادة وصلها المقالي لاختبار كامل بمقالي.</div></div>';
  }
  h += '<div class="row" style="margin-top:16px">' +
    '<button type="button" class="btn gold fe-big" data-fx="preview"' + (FE_SETUP.subject ? "" : " disabled") +
    '>جهّز ورقة الاختبار</button>' +
    (S.fullLast ? '<a class="btn ghost fe-big" href="#/report">ورقة تقريري الأخيرة</a>' : "") + '</div>' +
    '<p class="sub" style="margin-top:12px">الموضوعي يُصحَّح آلياً فور التسليم. المقالي تقيّمه بنفسك مقارنة ' +
    'بالإجابة النموذجية وسلّم العناصر — لا ذكاء اصطناعي يصححه، ودرجته تقدير ذاتي تقريبي. ' +
    'لا تُرسل أي بيانات؛ كل شيء على جهازك ويعمل دون نت بعد تحميل بيانات المادة.</p>';
  w.innerHTML = h;
}

/* ---------- معاينة ورقة الاختبار قبل بدء المؤقّت ---------- */
function fePreview() {
  var g = FE_SETUP.g, subject = FE_SETUP.subject, size = FE_SETUP.size;
  var spec = null, plan = null;
  if (window.MANHAJ_EXAMDOC) {
    spec = MANHAJ_EXAMDOC.edResolve(g, subject, FE_SETUP.pattern);
    if (!spec.available) {
      sheet('<h3>هذا النمط غير موجود لهذه المادة</h3><p>' + feEsc(spec.reason) +
        '</p><div class="row"><button class="btn" data-fx="close-sheet">حسناً</button></div>');
      return;
    }
    plan = MANHAJ_EXAMDOC.edPlan(spec);
    size = plan.size;
  }
  var nameEl = document.querySelector("#fe-name");
  FE_SETUP.name = nameEl ? nameEl.value.trim().slice(0, 60) : FE_SETUP.name;
  if (FE_SETUP.name) { S.studentName = FE_SETUP.name; save(); }
  var pools = fePools(g, subject);
  var built = feAssemble(pools, size, null, plan);
  if (spec && spec.pattern === "quiz" ? !built.items.length : (built.items.length < 5 || built.totalMarks < 10)) {
    sheet('<h3>لا أسئلة كافية بعد</h3><p>بنك مادة <b>' + feEsc(subject) + '</b> في الصف ' + GN[g] +
      ' لا يكفي لاختبار كامل الآن (' + window.arN(built.items.length,"أسئلة")+' فقط). جرّب مادة أخرى، ' +
      'وستُبنى أسئلة هذه المادة مرحلياً.</p><div class="row"><button class="btn" data-fx="close-sheet">حسناً</button></div>');
    return;
  }
  var z = FE_SIZES.filter(function (x) { return x.marks === size; })[0] || { min: 45 };
  FE = {
    phase: "preview", g: g, subject: subject, size: size, min: plan ? plan.minutes : z.min,
    pattern: spec ? spec.pattern : null, spec: spec, plan: plan,
    items: built.items, targets: built.targets, name: FE_SETUP.name,
    ans: built.items.map(function (x) {
      if (x.type === "essay" || x.type === "fill") return "";
      if (x.type === "tfj") return { v: null, text: "" };
      if (x.type === "match") return x.pairs.map(function () { return null; });
      return null;
    }),
    i: 0, selfTicks: {}
  };
  feRenderPreview();
}
function feRenderPreview() {
  var w = document.querySelector("#fe-body"); if (!w || !FE) return;
  var dist = feDistribution(FE.items);
  var derived = FE.items.filter(function (x) { return x.derived; }).length;
  var h = '<div class="card"><h3 style="margin:0 0 4px">ورقة اختبارك جاهزة</h3>' +
    '<p class="sub" style="margin:0">' + feEsc(FE.subject) + ' · الصف ' + GN[FE.g] + ' · ' +
    window.arN(FE.items.length,"سؤالاً")+' · ' + window.arN(dist.total,"درجة")+' · ' + window.arN(FE.min,"دقيقة")+' بمؤقّت</p>' +
    /* ملخص فني الوثيقة (edPreviewHtml) أُزيل من شاشة الطالب؛ يبقى جدول واحد واضح */
    '<table class="tbl" style="margin-top:12px"><tr><th>القسم</th><th>الأسئلة</th><th>الدرجات</th></tr>' +
    Object.keys(FE_TYPE_T).filter(function (t) { return dist.byType[t].n; }).map(function (t) {
      return '<tr><td>' + FE_TYPE_T[t] + '</td><td>' + feAr(dist.byType[t].n) + '</td><td>' + feAr(dist.byType[t].marks) + '</td></tr>';
    }).join("") + '</table>' +
    '<table class="tbl" style="margin-top:10px"><tr><th>المستوى</th><th>الدرجات</th></tr>' +
    FE_LEVELS.map(function (l) {
      return '<tr><td>' + l + '</td><td>' + feAr(dist.byLevel[l].marks) + '</td></tr>';
    }).join("") + '</table>';
  if (dist.total < FE.size) {
    h += '<div class="banner warn" style="margin-top:12px"><span>ℹ️</span><div>طلبتَ ' + window.arN(FE.size,"درجة")+'، وبنك هذه المادة يكفي الآن لـ<b>' + window.arN(dist.total,"درجة")+'</b> فقط دون تكرار أسئلة. ' +
      'هذا اختبارك الفعلي كما هو موضح أعلاه.</div></div>';
  }
  if (!dist.byType.essay.n) {
    h += '<div class="banner warn" style="margin-top:12px"><span>ℹ️</span><div>لا أسئلة مقالية في هذا الاختبار ' +
      'لأن بنك المقالي لهذه المادة لم يصل بعد؛ الاختبار موضوعي فقط هذه المرة.</div></div>';
  }
  if (derived) {
    h += '<p class="sub" style="margin:10px 0 0">' + feAr(derived) + ' من أسئلة إكمال الفراغ ' +
      'محوّلة من أسئلة بنك المادة نفسها حتى يصلك بنكها المغلق الخاص.</p>';
  }
  h += '<p class="sub" style="margin:10px 0 0">يمكنك التنقل بين الأسئلة وتغيير إجاباتك قبل التسليم. ' +
    'يُحفظ اختبارك على جهازك أثناء الحل، فلو أُغلقت الصفحة تكمله من حيث توقفت والوقت يمضي.</p>' +
    '<div class="row" style="margin-top:14px"><button type="button" class="btn gold fe-big" data-fx="begin">ابدأ الاختبار</button>' +
    (FE.spec ? '<button type="button" class="btn fe-big" data-fx="dl-paper">تنزيل ورقة الاختبار</button>' +
      '<button type="button" class="btn ghost fe-big" data-fx="dl-key">تنزيل نسخة الإجابة النموذجية</button>' : "") +
    '<button type="button" class="btn ghost fe-big" data-fx="back-setup">رجوع</button></div>' +
    (FE.spec ? '<p class="sub" style="margin:10px 0 0">تقدر تطبع ورقة الاختبار أو تحفظها PDF وتحلّها على الورق، ونسخة الإجابة النموذجية في ملف منفصل.</p>' : "") +
    '</div>';
  w.innerHTML = h;
  var hd = w.querySelector("h3"); if (hd) { hd.setAttribute("tabindex", "-1"); hd.focus(); }
}

/* ---------- شاشة الحل ---------- */
function feBegin() {
  if (!FE || FE.phase !== "preview") return;
  FE.phase = "run";
  FE.startedAt = Date.now();
  FE.endsAt = FE.startedAt + FE.min * 60000;
  FE.i = 0;
  feSaveDraft();
  feRenderRun(true);
  feStartTimer();
}
function feAnswered(idx) {
  var a = FE.ans[idx], item = FE.items[idx];
  if (a === null || a === undefined) return false;
  if (item.type === "tfj") return a.v !== null && a.v !== undefined && String(a.text || "").trim() !== "";
  if (item.type === "match") return Array.isArray(a) && a.every(function (v) { return v !== null && v !== undefined; });
  if (item.type === "order") return Array.isArray(a);
  return String(a).trim() !== "";
}
function feRenderRun(focusQ) {
  var w = document.querySelector("#fe-body"); if (!w || !FE) return;
  var item = FE.items[FE.i], tot = FE.items.length;
  var answered = FE.items.filter(function (_, i) { return feAnswered(i); }).length;
  var section = item.type === "essay" ? "القسم الثاني: الأسئلة المقالية — اكتب بأسلوبك"
    : "القسم الأول: الأسئلة الموضوعية";
  var h = '<div class="qwrap"><div class="qhead"><b>' + feAr(FE.i + 1) + '/' + feAr(tot) + '</b>' +
    '<div class="prog"><i style="width:' + Math.round(answered / tot * 100) + '%"></i></div>' +
    '<span class="qtimer" id="fe-timer" role="timer">' + feFmtClock(feRemaining()) + '</span></div>' +
    '<div id="fe-live" class="fe-sr" aria-live="polite"></div>' +
    '<p class="sub" style="margin:0 0 8px">' + section + ' · أجبت عن ' + feAr(answered) + ' من ' + feAr(tot) + '</p>' +
    '<nav class="fe-nav" aria-label="التنقل بين الأسئلة">' + FE.items.map(function (x, i) {
      return '<button type="button" class="fe-navb' + (i === FE.i ? " cur" : "") + (feAnswered(i) ? " done" : "") +
        '" data-fx="goto" data-arg="' + i + '" aria-label="السؤال ' + feAr(i + 1) + ' ' + FE_TYPE_T[x.type] +
        (feAnswered(i) ? "، أجبت عنه" : "، لم تجب عنه") + '"' + (i === FE.i ? ' aria-current="true"' : "") + '>' +
        feAr(i + 1) + '</button>';
    }).join("") + '</nav>' +
    '<div class="qcard"><div class="row" style="gap:7px"><span class="pill">' + FE_TYPE_T[item.type] + '</span>' +
    '<span class="pill" title="هدف التقويم (تصنيف تدريبي)">' + item.lv + '</span>' +
    '<span class="pill">' + feAr(item.marks) + (item.marks === 1 ? " درجة" : " درجات") + '</span>' +
    (item.unit ? '<span class="pill">' + feEsc(item.unit) + '</span>' : "") + '</div>' +
    '<h3 id="fe-q" tabindex="-1" style="margin:10px 0 12px;line-height:1.7">' + feEsc(item.q) + '</h3>';
  if (item.type === "mcq") {
    h += '<div role="group" aria-label="خيارات الإجابة">' + item.order.map(function (oi, k) {
      var sel = FE.ans[FE.i] === oi;
      return '<button type="button" class="opt' + (sel ? " sel" : "") + '" data-fx="pick" data-arg="' + oi +
        '" aria-pressed="' + sel + '"><span class="k">' + "أبجد"[k] + '</span><span>' + feEsc(item.o[oi]) + '</span></button>';
    }).join("") + '</div>';
  } else if (item.type === "tf") {
    h += '<div class="fe-tf" role="group" aria-label="صح أم خطأ">' +
      [[true, "صح ✓"], [false, "خطأ ✗"]].map(function (p) {
        var sel = FE.ans[FE.i] === p[0];
        return '<button type="button" class="fe-tfb' + (sel ? " sel" : "") + '" data-fx="tf" data-arg="' + p[0] +
          '" aria-pressed="' + sel + '">' + p[1] + '</button>';
      }).join("") + '</div>';
  } else if (item.type === "fill") {
    h += '<label class="fe-lab" for="fe-fill">اكتب الإجابة في الفراغ</label>' +
      '<input id="fe-fill" class="fe-input" type="text" autocomplete="off" maxlength="120" value="' +
      feEsc(FE.ans[FE.i] || "") + '" placeholder="إجابتك هنا">' +
      (item.hint ? '<p class="sub" style="margin:8px 0 0">' + feEsc(item.hint) + '</p>' : "");
  } else if (item.type === "tfj") {
    var cur = FE.ans[FE.i] || { v: null, text: "" };
    h += '<div class="fe-tf" role="group" aria-label="صح أم خطأ">' +
      [[true, "صح ✓"], [false, "خطأ ✗"]].map(function (p) {
        var sel = cur.v === p[0];
        return '<button type="button" class="fe-tfb' + (sel ? " sel" : "") + '" data-fx="tf" data-arg="' + p[0] +
          '" aria-pressed="' + sel + '">' + p[1] + '</button>';
      }).join("") + '</div>' +
      '<label class="fe-lab" style="margin-top:14px" for="fe-justify">علّل إجابتك في سطر أو سطرين</label>' +
      '<textarea id="fe-justify" class="fe-textarea" rows="3" maxlength="1200" ' +
      'placeholder="اكتب تعليلك هنا…">' + feEsc(cur.text || "") + '</textarea>' +
      '<p class="sub" style="margin:8px 0 0">صح/خطأ تُصحَّح آلياً، والتعليل تقيّمه بنفسك بعد التسليم مقارنة بالتعليل النموذجي.</p>';
  } else if (item.type === "match") {
    var mans = FE.ans[FE.i] || [];
    h += '<p class="sub" style="margin:0 0 10px">اختر المقابل الصحيح لكل عنصر:</p>' +
      item.pairs.map(function (pr, li) {
        return '<div class="fe-matchrow"><label for="fe-match-' + li + '"><b>' + feEsc(pr.left) + '</b></label>' +
          '<select id="fe-match-' + li + '" class="fe-select" data-fx-change="match" data-arg="' + li + '">' +
          '<option value="">اختر المقابل…</option>' +
          item.rightOrder.map(function (ri) {
            return '<option value="' + ri + '"' + (mans[li] === ri ? " selected" : "") + '>' +
              feEsc(item.pairs[ri].right) + '</option>';
          }).join("") + '</select></div>';
      }).join("");
  } else if (item.type === "order") {
    var seq = Array.isArray(FE.ans[FE.i]) ? FE.ans[FE.i] : item.presentOrder;
    h += '<p class="sub" style="margin:0 0 10px">رتّب العناصر بالأسهم من الأول إلى الأخير:</p>' +
      '<ol class="fe-order">' + seq.map(function (idx, pos) {
        return '<li><span class="fe-ordn">' + feAr(pos + 1) + '</span><span class="fe-ordt">' + feEsc(item.items[idx]) + '</span>' +
          '<button type="button" class="fe-ordb" data-fx="ord-up" data-arg="' + pos + '"' +
          (pos === 0 ? " disabled" : "") + ' aria-label="نقل «' + feEsc(item.items[idx]) + '» إلى أعلى">▲</button>' +
          '<button type="button" class="fe-ordb" data-fx="ord-down" data-arg="' + pos + '"' +
          (pos === seq.length - 1 ? " disabled" : "") + ' aria-label="نقل «' + feEsc(item.items[idx]) + '» إلى أسفل">▼</button></li>';
      }).join("") + '</ol>';
  } else if (item.type === "essay") {
    var words = String(FE.ans[FE.i] || "").trim() ? String(FE.ans[FE.i]).trim().split(/\s+/).length : 0;
    h += '<label class="fe-lab" for="fe-essay">اكتب إجابتك بنفسك (' + feAr(item.marks) + ' درجات)</label>' +
      '<textarea id="fe-essay" class="fe-textarea" rows="8" maxlength="6000" ' +
      'placeholder="اكتب إجابتك هنا بأسلوبك، عنصراً بعد عنصر…">' + feEsc(FE.ans[FE.i] || "") + '</textarea>' +
      '<p class="sub" style="margin:8px 0 0">كتبتَ <b id="fe-words">' + feAr(words) + '</b> كلمة. ' +
      'بعد التسليم تقارن إجابتك بالإجابة النموذجية وسلّم العناصر وتقيّم نفسك.</p>';
  }
  h += '</div><div class="row" style="justify-content:space-between;margin-top:12px">' +
    '<button type="button" class="btn ghost fe-big" data-fx="prev"' + (FE.i === 0 ? " disabled" : "") + '>السابق</button>' +
    (FE.i === tot - 1
      ? '<button type="button" class="btn gold fe-big" data-fx="submit">سلّم الاختبار</button>'
      : '<button type="button" class="btn fe-big" data-fx="next">التالي</button>') +
    '</div><div class="row" style="justify-content:space-between;margin-top:10px">' +
    '<button type="button" class="btn ghost sm" data-fx="exit">احفظ واخرج مؤقتاً</button>' +
    (FE.i !== tot - 1 ? '<button type="button" class="btn gold sm" data-fx="submit">سلّم الاختبار الآن</button>' : "") +
    '</div></div>';
  w.innerHTML = h;
  enhanceA11y(w);
  if (focusQ) { var q = document.querySelector("#fe-q"); if (q) q.focus(); }
}
function fePickInPlace() {
  /* تحديث الاختيار دون إعادة رسم حتى لا يضيع تركيز لوحة المفاتيح/قارئ الشاشة */
  var item = FE.items[FE.i];
  document.querySelectorAll("[data-fx='pick'],[data-fx='tf']").forEach(function (b) {
    var v = b.getAttribute("data-fx") === "pick" ? +b.getAttribute("data-arg") : b.getAttribute("data-arg") === "true";
    var curAns = item.type === "tfj" ? (FE.ans[FE.i] || {}).v : FE.ans[FE.i];
    var sel = curAns === v;
    b.classList.toggle("sel", sel);
    b.setAttribute("aria-pressed", String(sel));
  });
  var nav = document.querySelectorAll(".fe-navb")[FE.i];
  if (nav) nav.classList.toggle("done", feAnswered(FE.i));
  void item;
}

/* ---------- التسليم والتقييم الذاتي للمقالي ---------- */
function feSubmit(auto) {
  if (!FE || FE.phase !== "run") return;
  var un = FE.items.filter(function (_, i) { return !feAnswered(i); }).length;
  if (!auto && un > 0) {
    sheet('<h3>لم تجب عن ' + feAr(un) + (un === 1 ? " سؤال" : " أسئلة") + '</h3>' +
      '<p>هل تريد تسليم الاختبار الآن؟ الأسئلة بلا إجابة درجتها صفر.</p>' +
      '<div class="row"><button type="button" class="btn gold" data-fx="submit-force">نعم، سلّم الاختبار</button>' +
      '<button type="button" class="btn ghost" data-fx="close-sheet">أكمل الإجابة</button></div>');
    return;
  }
  feClearTimer();
  FE.phase = "review";
  FE.submittedAt = Date.now();
  FE.selfTicks = {};
  FE.items.forEach(function (x, i) {
    if (x.type === "essay" || x.type === "tfj") FE.selfTicks[i] = x.rubric.map(function () { return false; });
  });
  feRenderReview();
}
function feLiveScore() { return feScore(FE.items, FE.ans, FE.selfTicks); }
function feRenderReview() {
  var w = document.querySelector("#fe-body"); if (!w || !FE) return;
  var sc = feLiveScore();
  var essays = FE.items.map(function (x, i) { return { x: x, i: i }; }).filter(function (p) { return p.x.type === "essay" || p.x.type === "tfj"; });
  var h = '<div class="card res"><h3 style="margin:0 0 6px" tabindex="-1" id="fe-rev-h">سُلّم اختبارك — صُحّح الموضوعي فوراً</h3>' +
    '<div style="font-size:34px;font-weight:800;color:var(--navy2)">' + feAr(sc.objective.earned) + ' / ' + feAr(sc.objective.total) +
    '</div><p class="sub" style="margin:4px 0 0">درجتك في الأسئلة الموضوعية (اختيار من متعدد + إكمال)، بتصحيح آلي فوري.</p>' +
    (essays.length
      ? '<p style="margin:12px 0 0">درجتك الكاملة التقديرية الآن: <b id="fe-live-total">' + feAr(sc.earned) + ' / ' + feAr(sc.total) +
        ' (' + feAr(sc.pct) + '٪)</b></p>'
      : '<p style="margin:12px 0 0">درجتك الكاملة: <b>' + feAr(sc.earned) + ' / ' + feAr(sc.total) + ' (' + feAr(sc.pct) + '٪ · ' + feEsc(sc.grade) + ')</b></p>') +
    '</div>';
  if (essays.length) {
    h += '<div class="banner warn" style="margin-top:14px"><span>✍️</span><div><b>قيّم إجابتك المقالية بنفسك:</b> ' +
      'قارن ما كتبتَه بالإجابة النموذجية، وعلّم كل عنصر من سلّم العناصر كتبتَه فعلاً في إجابتك. ' +
      'كن صادقاً مع نفسك — هذا تقدير ذاتي تقريبي، ولا ذكاء اصطناعي يصحح إجابتك. ' +
      'مؤشر الكلمات المفتاحية مساعد فقط: ظهور كلمة لا يعني أن العنصر صحيح.</div></div>';
    essays.forEach(function (p) {
      var item = p.x, text = item.type === "tfj" ? String((FE.ans[p.i] || {}).text || "") : String(FE.ans[p.i] || "");
      var kw = feKwHits(text, item.rubric, item.kw);
      var kwCount = kw.perElement.filter(Boolean).length;
      h += '<div class="qcard fe-essay-rev"><div class="row" style="gap:7px">' +
        '<span class="pill">' + (item.type === "tfj" ? "تعليل صح/خطأ " : "سؤال مقالي ") + feAr(p.i + 1) + '</span><span class="pill">' + item.lv + '</span>' +
        '<span class="pill">' + feAr(item.marks) + ' درجات</span>' +
        (item.unit ? '<span class="pill">' + feEsc(item.unit) + '</span>' : "") + '</div>' +
        '<h3 style="margin:10px 0 8px;line-height:1.7">' + feEsc(item.q) + '</h3>' +
        '<div class="rpt-ans"><b>إجابتك كما كتبتها:</b> ' + feEsc(text.trim() ? text : item.type === "tfj" ? "لم تكتب تعليلاً" : "لم تكتب إجابة") + '</div>' +
        (item.model ? '<div class="rpt-model"><b>' + (item.type === "tfj" ? "التعليل النموذجي" : "الإجابة النموذجية") + ':</b> ' + feEsc(item.model) + '</div>' : "") +
        '<p class="sub" style="margin:10px 0 4px">مؤشر مساعد: وجدنا كلمات مفتاحية لـ<b>' + feAr(kwCount) +
        ' من ' + feAr(item.rubric.length) + '</b> عناصر في نصك — لا يعني ذلك أن إجابتك صحيحة، الحكم لك بالمقارنة.</p>' +
        '<fieldset class="fe-rubric"><legend>علّم العناصر التي كتبتها فعلاً</legend>' +
        item.rubric.map(function (r, ri) {
          return '<label class="fe-rub"><input type="checkbox" data-fx-change="tick" data-arg="' + p.i + ":" + ri + '"' +
            (FE.selfTicks[p.i][ri] ? " checked" : "") + '><span><b>' + feEsc(r.t) + '</b> ' +
            '<small>(' + feAr(r.m) + (r.m === 1 ? " درجة" : " درجات") + ')</small>' +
            (kw.perElement[ri] ? ' <span class="pill green">ظهرت كلمة مفتاحية</span>' : ' <span class="pill">لم تظهر كلمة مفتاحية</span>') +
            '</span></label>';
        }).join("") + '</fieldset>' +
        '<p class="sub" style="margin:8px 0 0">تقديرك لهذا السؤال: <b id="fe-essay-score-' + p.i + '">' +
        feAr(sc.rows[p.i].earned) + ' / ' + feAr(item.marks) + '</b></p></div>';
    });
  }
  h += '<div class="row" style="margin-top:16px;justify-content:center">' +
    '<button type="button" class="btn gold fe-big" data-fx="finalize">اعتماد النتيجة وإصدار ورقة التقرير</button></div>';
  w.innerHTML = h;
  var hd = document.querySelector("#fe-rev-h"); if (hd) hd.focus();
  window.scrollTo(0, 0);
}
function feFinalize(force) {
  if (!FE || FE.phase !== "review") return;
  var unticked = FE.items.some(function (x, i) {
    var text = x.type === "essay" ? String(FE.ans[i] || "")
      : x.type === "tfj" ? String((FE.ans[i] || {}).text || "") : "";
    return (x.type === "essay" || x.type === "tfj") && text.trim() &&
      !(FE.selfTicks[i] || []).some(Boolean);
  });
  if (!force && unticked) {
    sheet('<h3>لم تعلّم أي عنصر مقالي</h3><p>كتبتَ إجابة مقالية لكنك لم تعلّم أي عنصر من سلّم العناصر، ' +
      'فستكون درجة المقالي صفراً. هل هذا قصدك؟</p><div class="row">' +
      '<button type="button" class="btn gold" data-fx="finalize-force">نعم، اعتمد كما هو</button>' +
      '<button type="button" class="btn ghost" data-fx="close-sheet">أراجع تقييمي</button></div>');
    return;
  }
  var sc = feLiveScore();
  var res = {
    v: 1, name: FE.name || S.studentName || "", g: FE.g, gradeName: "الصف " + GN[FE.g],
    subject: FE.subject, dateISO: new Date(FE.submittedAt || Date.now()).toISOString(),
    durSec: FE.startedAt ? Math.max(0, Math.round(((FE.submittedAt || Date.now()) - FE.startedAt) / 1000)) : 0,
    size: FE.size, pattern: FE.pattern || null, spec: FE.spec || null, plan: FE.plan || null,
    score: {
      earned: sc.earned, total: sc.total, pct: sc.pct, grade: sc.grade,
      objective: sc.objective, essay: sc.essay, levels: sc.levels, types: sc.types,
      strengths: sc.strengths, review: sc.review
    },
    rows: sc.rows.map(function (r, i) {
      return { item: r.item, ans: r.ans, earned: r.earned, selfTicks: FE.selfTicks[i] || null };
    })
  };
  S.fullLast = res;
  delete S.fullDraft;
  if (res.name) S.studentName = res.name;
  var dt = new Date(res.dateISO);
  S.hist.push({
    g: FE.g, m: "اختبار كامل: " + FE.subject, s: sc.earned, t: sc.total,
    d: dt.toLocaleDateString("ar-OM-u-nu-latn", { day: "numeric", month: "short" }) + " · " +
      dt.toLocaleTimeString("ar-OM-u-nu-latn", { hour: "2-digit", minute: "2-digit" })
  });
  if (S.hist.length > 60) S.hist = S.hist.slice(-60);
  /* تحديث إتقان بنك الاجتماعيات ونقاط الموضوعي فقط (المقالي ذاتي فلا نقاط له) */
  var objCorrect = 0;
  FE.items.forEach(function (x, i) {
    if (x.type === "essay") return;
    if (feGradeObjective(x, FE.ans[i]) > 0) objCorrect++;
    if (x.social && x.type === "mcq" && typeof markQ === "function") markQ(FE.g, x.id, FE.ans[i] === 0);
  });
  if (typeof dayT === "function" && objCorrect) dayT("q", objCorrect * 10);
  touchStreak();
  save();
  FE = null;
  if (location.hash !== "#/report") location.hash = "#/report";
  else vReport();
}

/* ---------- ورقة التقرير داخل التطبيق + التنزيل ---------- */
function vReport() {
  feClearTimer();
  var res = S.fullLast;
  if (!res || !res.rows) {
    frame(crumb([["ورقة التقرير"]]) + '<h2 class="pt">ورقة التقرير</h2>' +
      '<div class="card empty">لا ورقة تقرير بعد. اختبر نفسك باختبار كامل أولاً، وستصدر ورقة تقريرك هنا لتحمّلها.' +
      '<br><a class="btn gold" style="margin-top:14px" href="#/full/' + (S.g || 5) + '">اختبر نفسك — اختبار كامل</a></div>');
    return;
  }
  var canShare = !!(navigator.share && navigator.canShare);
  frame(crumb([["الصف " + GN[res.g], "#/g/" + res.g], ["ورقة التقرير"]]) +
    '<h2 class="pt">ورقة التقرير</h2>' +
    '<p class="sub">آخر اختبار كامل لك — ' + feEsc(res.subject) + ' · ' + feEsc(feFmtDate(res.dateISO)) +
    '. حمّلها ملفاً يبقى معك، أو اطبعها PDF.</p>' +
    '<div class="row fe-actions no-print">' +
    '<button type="button" class="btn gold fe-big" data-fx="download">' + svg("dl") + ' تنزيل ورقة التقرير</button>' +
    '<button type="button" class="btn fe-big" data-fx="print">اطبع / احفظ PDF</button>' +
    (canShare ? '<button type="button" class="btn ghost fe-big" data-fx="share">مشاركة التقرير</button>' : "") +
    '<a class="btn ghost fe-big" href="#/full/' + res.g + '">اختبار كامل جديد</a></div>' +
    '<div class="card fe-name no-print"><label for="fe-rname"><b>اسمك في الورقة</b> <small>(اختياري، على جهازك فقط)</small></label>' +
    '<div class="row" style="margin-top:8px"><input id="fe-rname" class="fe-input" type="text" maxlength="60" value="' +
    feEsc(res.name || "") + '" placeholder="مثال: أحمد بن سالم" style="flex:1;min-width:180px">' +
    '<button type="button" class="btn sm" data-fx="save-name">حفظ الاسم</button></div></div>' +
    '<div id="fe-report">' + feReportBody(res) + '</div>' +
    '<p class="sub no-print" style="margin-top:12px">الملف المنزَّل صفحة HTML أنيقة تعمل دون نت، ' +
    'وفيها زر «اطبع / احفظ PDF». لا تُرسل بياناتك لأي جهة.</p>');
}
function feFontCss() {
  /* تضمين Tajawal (٤٠٠/٨٠٠ عربي) في الملف المنزَّل من نفس الأصل؛ عند الفشل خط نظام */
  if (FE_FONT_P) return FE_FONT_P;
  function one(weight, subset) {
    return fetch("fonts/tajawal-" + subset + "-" + weight + "-v1.woff2").then(function (r) {
      if (!r.ok) throw new Error("font " + r.status);
      return r.arrayBuffer();
    }).then(function (buf) {
      var bytes = new Uint8Array(buf), bin = "";
      for (var i = 0; i < bytes.length; i += 0x8000) {
        bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      }
      return "@font-face{font-family:'Tajawal';src:url(data:font/woff2;base64," + btoa(bin) +
        ") format('woff2');font-weight:" + weight + ";font-display:swap}";
    });
  }
  FE_FONT_P = Promise.all([one(400, "arabic"), one(800, "arabic"), one(400, "latin"), one(800, "latin")])
    .then(function (a) { return a.join(""); })
    .catch(function () { return ""; });
  return FE_FONT_P;
}
function feReportFile() {
  var res = S.fullLast;
  return feFontCss().then(function (fontCss) {
    var html = feReportStandalone(res, fontCss);
    return { html: html, name: feReportFilename(res) };
  });
}
function feDownload() {
  if (!S.fullLast) return;
  toast("جارٍ تجهيز ورقة التقرير…");
  feReportFile().then(function (f) {
    var blob = new Blob([f.html], { type: "text/html;charset=utf-8" });
    var u = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = u; a.download = f.name; a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
    toast("تم تنزيل ورقة التقرير");
  }).catch(function () {
    toast("تعذّر التنزيل على هذا الجهاز — جرّب «اطبع / احفظ PDF»");
  });
}
function feDownloadPaper(variant) {
  /* ورقة اختبار جاهزة للتحميل من المعاينة: أسئلة فارغة أو إجابة نموذجية منفصلة */
  if (!FE || !FE.spec || !window.MANHAJ_EXAMDOC) return;
  toast(variant === "answers" ? "جارٍ تجهيز نسخة الإجابة النموذجية…" : "جارٍ تجهيز ورقة الاختبار…");
  feFontCss().then(function (fontCss) {
    var exam = { spec: FE.spec, plan: FE.plan, items: FE.items,
      name: FE.name || "", gradeName: "الصف " + GN[FE.g], dateText: "" };
    var html = MANHAJ_EXAMDOC.edPaperStandalone(exam, fontCss, variant);
    var blob = new Blob([html], { type: "text/html;charset=utf-8" });
    var u = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = u; a.download = MANHAJ_EXAMDOC.edPaperFilename(FE.spec, new Date().toISOString(), variant);
    a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
    toast(variant === "answers" ? "تم تنزيل نسخة الإجابة النموذجية" : "تم تنزيل ورقة الاختبار");
  }).catch(function () {
    toast("تعذّر التنزيل على هذا الجهاز — جرّب متصفحاً آخر");
  });
}
function feShare() {
  if (!S.fullLast) return;
  feReportFile().then(function (f) {
    var file = new File([f.html], f.name, { type: "text/html" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      return navigator.share({ files: [file], title: "ورقة تقرير منهج" });
    }
    feDownload();
  }).catch(function () { /* ألغى الطالب المشاركة */ });
}

/* ---------- أفعال الواجهة (تفويض أحداث واحد، بلا معالجات inline) ---------- */
function feAction(act, arg) {
  if (act === "close-sheet") { closeSheet(); return; }
  if (act === "subject") {
    FE_SETUP.subject = arg;
    if (window.MANHAJ_EXAMDOC) FE_SETUP.pattern = MANHAJ_EXAMDOC.edDefaultPattern(FE_SETUP.g, arg);
    feRenderSetup(); return;
  }
  if (act === "pattern") { FE_SETUP.pattern = arg; feRenderSetup(); return; }
  if (act === "dl-paper") { feDownloadPaper("paper"); return; }
  if (act === "dl-key") { feDownloadPaper("answers"); return; }
  if (act === "size") { FE_SETUP.size = +arg; feRenderSetup(); return; }
  if (act === "preview") { fePreview(); return; }
  if (act === "back-setup") { FE = null; feRenderSetup(); return; }
  if (act === "begin") { feBegin(); return; }
  if (act === "resume") {
    var d = S.fullDraft; if (!d) return;
    FE = {
      phase: "run", g: d.g, subject: d.subject, size: d.size, items: d.items, ans: d.ans,
      pattern: d.pattern || null, spec: d.spec || null, plan: d.plan || null, min: d.min || 45,
      i: Math.min(d.i || 0, d.items.length - 1), startedAt: d.startedAt, endsAt: d.endsAt,
      name: d.name || "", selfTicks: {}
    };
    FE_SETUP = { g: d.g, subject: d.subject, size: d.size, name: d.name || "", pattern: d.pattern || "final" };
    if (location.hash.indexOf("#/full") !== 0) { location.hash = "#/full/" + d.g; return; }
    var w = document.querySelector("#fe-body");
    if (!w) { vFull(d.g, d.subject); return; }
    if (feRemaining() <= 0) { feSubmit(true); return; }
    feRenderRun(true); feStartTimer();
    return;
  }
  if (act === "discard") {
    sheet('<h3>تجاهل الاختبار الجاري؟</h3><p>سيُحذف اختبارك غير المسلَّم وإجاباته من هذا الجهاز.</p>' +
      '<div class="row"><button type="button" class="btn" style="background:var(--bad)" data-fx="discard-force">نعم، تجاهله</button>' +
      '<button type="button" class="btn ghost" data-fx="close-sheet">إلغاء</button></div>');
    return;
  }
  if (act === "discard-force") { delete S.fullDraft; save(); closeSheet(); feRenderSetup(); return; }
  if (!FE && ["download", "print", "share", "save-name"].indexOf(act) < 0) return;
  if (act === "goto") { FE.i = +arg; feSaveDraftSoon(); feRenderRun(true); return; }
  if (act === "prev") { if (FE.i > 0) { FE.i--; feSaveDraftSoon(); feRenderRun(true); } return; }
  if (act === "next") { if (FE.i < FE.items.length - 1) { FE.i++; feSaveDraftSoon(); feRenderRun(true); } return; }
  if (act === "pick") { FE.ans[FE.i] = +arg; fePickInPlace(); feSaveDraftSoon(); return; }
  if (act === "tf") {
    if (FE.items[FE.i].type === "tfj") {
      FE.ans[FE.i] = FE.ans[FE.i] || { v: null, text: "" };
      FE.ans[FE.i].v = arg === "true";
    } else FE.ans[FE.i] = arg === "true";
    fePickInPlace(); feSaveDraftSoon(); return;
  }
  if (act === "ord-up" || act === "ord-down") {
    var item = FE.items[FE.i], pos = +arg;
    var seq = Array.isArray(FE.ans[FE.i]) ? FE.ans[FE.i].slice() : item.presentOrder.slice();
    var swap = act === "ord-up" ? pos - 1 : pos + 1;
    if (swap < 0 || swap >= seq.length) return;
    var tmp = seq[pos]; seq[pos] = seq[swap]; seq[swap] = tmp;
    FE.ans[FE.i] = seq;
    feSaveDraftSoon(); feRenderRun(false);
    var btn = document.querySelectorAll("[data-fx='" + act + "']")[swap];
    if (btn && !btn.disabled) btn.focus();
    return;
  }
  if (act === "exit") {
    feSaveDraft(); feClearTimer();
    var g = FE.g; FE = null;
    if (location.hash !== "#/full/" + g) location.hash = "#/full/" + g; else vFull(g);
    return;
  }
  if (act === "submit") { feSubmit(false); return; }
  if (act === "submit-force") { closeSheet(); feSubmit(true); return; }
  if (act === "finalize") { feFinalize(false); return; }
  if (act === "finalize-force") { closeSheet(); feFinalize(true); return; }
  if (act === "download") { feDownload(); return; }
  if (act === "print") { window.print(); return; }
  if (act === "share") { feShare(); return; }
  if (act === "save-name") {
    var el = document.querySelector("#fe-rname");
    if (el && S.fullLast) {
      S.fullLast.name = el.value.trim().slice(0, 60);
      if (S.fullLast.name) S.studentName = S.fullLast.name;
      save(); vReport(); toast("حُفظ الاسم في ورقة التقرير");
    }
    return;
  }
}
if (typeof document !== "undefined" && typeof window !== "undefined" && !window.__FE_BOUND) {
  window.__FE_BOUND = 1;
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-fx]") : null;
    if (!b || b.disabled) return;
    feAction(b.getAttribute("data-fx"), b.getAttribute("data-arg"));
  });
  document.addEventListener("input", function (e) {
    if (!FE || FE.phase !== "run") return;
    if (e.target.id === "fe-justify") {
      FE.ans[FE.i] = FE.ans[FE.i] || { v: null, text: "" };
      FE.ans[FE.i].text = e.target.value;
      var navJ = document.querySelectorAll(".fe-navb")[FE.i];
      if (navJ) navJ.classList.toggle("done", feAnswered(FE.i));
      feSaveDraftSoon();
    }
    if (e.target.id === "fe-fill" || e.target.id === "fe-essay") {
      FE.ans[FE.i] = e.target.value;
      var wc = document.querySelector("#fe-words");
      if (wc) wc.textContent = feAr(e.target.value.trim() ? e.target.value.trim().split(/\s+/).length : 0);
      var nav = document.querySelectorAll(".fe-navb")[FE.i];
      if (nav) nav.classList.toggle("done", feAnswered(FE.i));
      feSaveDraftSoon();
    }
  });
  document.addEventListener("change", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-fx-change]") : null;
    if (!b || !FE) return;
    if (b.getAttribute("data-fx-change") === "match" && FE.phase === "run") {
      var li = +b.getAttribute("data-arg");
      if (!Array.isArray(FE.ans[FE.i])) FE.ans[FE.i] = FE.items[FE.i].pairs.map(function () { return null; });
      FE.ans[FE.i][li] = b.value === "" ? null : +b.value;
      var navM = document.querySelectorAll(".fe-navb")[FE.i];
      if (navM) navM.classList.toggle("done", feAnswered(FE.i));
      feSaveDraftSoon();
      return;
    }
    if (FE.phase !== "review") return;
    if (b.getAttribute("data-fx-change") === "tick") {
      var p = b.getAttribute("data-arg").split(":"), qi = +p[0], ri = +p[1];
      FE.selfTicks[qi][ri] = b.checked;
      var sc = feLiveScore();
      var live = document.querySelector("#fe-live-total");
      if (live) live.textContent = feAr(sc.earned) + " / " + feAr(sc.total) + " (" + feAr(sc.pct) + "٪)";
      var one = document.querySelector("#fe-essay-score-" + qi);
      if (one) one.textContent = feAr(sc.rows[qi].earned) + " / " + feAr(FE.items[qi].marks);
    }
  });
  window.addEventListener("beforeunload", function () { feSaveDraft(); });
  window.vFull = vFull;
  window.vReport = vReport;
}
/* تصدير للاختبارات الآلية (Node) دون أثر في المتصفح */
var MANHAJ_EXAM = {
  FE_LEVELS: FE_LEVELS, FE_LEVEL_TARGET: FE_LEVEL_TARGET, FE_SIZES: FE_SIZES,
  feEsc: feEsc, feAr: feAr, feLevel: feLevel, feNorm: feNorm, feFillOk: feFillOk,
  feKwHits: feKwHits, feGradeLabel: feGradeLabel, feFmtClock: feFmtClock, feFmtDate: feFmtDate,
  feNormBankItem: feNormBankItem, feNormBankPayload: feNormBankPayload, feNormRubric: feNormRubric,
  feTargets: feTargets, feDeriveTf: feDeriveTf, feDeriveFill: feDeriveFill, feFillEligible: feFillEligible,
  feAssemble: feAssemble, feDistribution: feDistribution, feGradeObjective: feGradeObjective,
  feScore: feScore, feAnswerText: feAnswerText, feCorrectText: feCorrectText,
  feReportBody: feReportBody, feReportStandalone: feReportStandalone, feReportFilename: feReportFilename,
  FE_REPORT_CSS: FE_REPORT_CSS
};
if (typeof window !== "undefined") window.MANHAJ_EXAM = MANHAJ_EXAM;
if (typeof module !== "undefined" && module.exports) module.exports = MANHAJ_EXAM;
