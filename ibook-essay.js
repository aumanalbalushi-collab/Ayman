/* الكتاب التفاعلي: موضوعي + مقالي — محرك توليد السؤال المقالي المرتبط بنفس الجزئية المضغوطة.
   يعمل في المتصفح (window.IBookEssay) وفي Node للاختبارات. بلا شبكة، بلا تتبع.
   صدق التقييم: لا تصحيح ذكاء اصطناعي؛ الطالب يقيّم نفسه مقابل سلّم وإجابة نموذجية،
   ومسح الكلمات المفتاحية مجرد تنبيه («كلمات استخدمتها») وليس درجة. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.IBookEssay = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var STOP = {};
  ("في من إلى على عن أن إن ما لا لم لن هو هي كان كانت يكون تكون هذا هذه ذلك تلك الذي التي مع بعد قبل عند لدى بين غير كل أي أيضا كما قد لقد ثم أو أم بل لكن حتى إذا إذ لو لولا كي لكي حيث لدى نحو ضمن عبر خلال لدى منه منها فيه فيها عليه عليها به بها له لها وهو وهي فهو فهي وما ولا فلا أما إما ذات نفس بين لدى يكون كانت أصبح ظل بات ليس ليست").split(" ").forEach(function (w) { STOP[w] = 1; });

  function norm(s) {
    return String(s == null ? "" : s)
      .replace(/[ً-ٰٟ]/g, "").replace(/ـ/g, "")
      .replace(/[إأآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
      .toLowerCase().trim();
  }
  function clean(s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim(); }
  function words(s) { return clean(s).split(/[\s،؛.:()«»"﴿﴾؟!\/\\|+-]+/).filter(Boolean); }

  /* كلمات مفتاحية من نص: أطول الكلمات الدالة، بلا تكرار، بترتيب ورودها */
  function keywords(text, max) {
    max = max || 3;
    var seen = {}, out = [];
    words(text).forEach(function (w) {
      var n = norm(w);
      if (n.length < 4 || STOP[n] || seen[n] || /^\d+$/.test(n)) return;
      seen[n] = 1; out.push(w.replace(/^[«(]+|[»)]+$/g, ""));
    });
    out.sort(function (a, b) { return b.length - a.length; });
    var picked = out.slice(0, max);
    /* أعدها بترتيب الورود في النص */
    var src = clean(text);
    picked.sort(function (a, b) { return src.indexOf(a) - src.indexOf(b); });
    return picked;
  }

  /* تقسيم شرح العنصر إلى عبارات صالحة لعناصر سلّم */
  function clauses(tx) {
    var t = clean(tx);
    if (!t) return [];
    var parts = t.split(/(?<=[.؛؟!])\s+|؛\s*/).map(clean).filter(function (p) { return p.length >= 12; });
    if (parts.length <= 1) {
      parts = t.split(/،\s*(?=(?:و|كما|حيث|بينما|أما|ثم)\s)/).map(clean).filter(function (p) { return p.length >= 12; });
    }
    if (!parts.length) parts = [t];
    /* ادمج القصيرة جداً في سابقتها، واقتصر على 4 عناصر */
    var merged = [];
    parts.forEach(function (p) {
      if (merged.length && p.length < 25) merged[merged.length - 1] += "، " + p;
      else merged.push(p);
    });
    while (merged.length > 4) {
      var i = merged.reduce(function (bi, p, j) { return p.length < merged[bi].length ? j : bi; }, 0);
      var j = i === merged.length - 1 ? i - 1 : i;
      merged[j] = merged[j].replace(/[.؛]$/, "") + "؛ " + merged[j + 1];
      merged.splice(j + 1, 1);
    }
    return merged.map(function (p) { return p.replace(/[.؛]+$/, ""); });
  }

  /* تصنيف الجزئية المضغوطة */
  function classify(el) {
    if (!el || !el.t) return "text";
    if (el.t === "l") return "map-label";
    if (el.t === "s") return "sort";
    if (el.t === "o") return "order";
    if (el.t === "c") return "checklist";
    if (el.t === "q") return "question";
    var hay = clean((el.ti || "") + " " + (el.tx || ""));
    if (/خريط/.test(hay)) return "map";
    if (/شكل|صورة|رسم|جدول|مخطط|هرم/.test(hay)) return "figure";
    if (/نشاط|ابحث|ناقش|شارك|اقترح|تأمّل|تامل|حلّل|حلل|استنتج|قارن/.test(hay)) return "activity";
    if (/^[^:：]{2,40}[:：]/.test(clean(el.tx || "")) || /مفهوم|مصطلح|تعريف/.test(el.ti || "")) return "concept";
    return "text";
  }

  function topicOf(el, kind) {
    var ti = clean(el.ti || "");
    if (ti && !/^(الشكل|نشاط|تعلّم|تعلم|معلومة|نافذة المعرفة|قيمنا|أضف إلى معلوماتك|أتعلّم|اتعلم)/.test(ti)) return ti;
    var tx = clean(el.tx || "");
    var m = /^([^:：]{2,45})[:：]/.exec(tx);
    if (m) return m[1].trim();
    if (ti) return ti;
    if (el.t === "q") return "سؤال هذه الجزئية";
    return "هذه الجزئية";
  }

  var VERB_LEVEL = { "اشرح": "معرفة", "عرّف": "معرفة", "لخّص": "تطبيق", "علّل": "تطبيق", "دلّل": "تطبيق", "قارن": "قدرات عليا", "استنتج": "قدرات عليا", "حلّل": "قدرات عليا", "برّر": "قدرات عليا", "اقترح": "قدرات عليا", "صف": "معرفة", "اذكر": "معرفة" };

  function pickVerb(el, kind, tx) {
    if (kind === "map" || kind === "map-label" || kind === "figure") return "استنتج";
    if (kind === "activity") {
      if (/قارن|مقارن/.test(tx)) return "قارن";
      if (/اقترح|حلّ|حل |معالج/.test(tx)) return "اقترح";
      if (/حلّل|حلل|استنتج|دلالات/.test(tx)) return "حلّل";
      return "اشرح";
    }
    if (/لأن|بسبب|يؤدي|نتيجة|أدى إلى|ترتّب على|ترتب على|من أجل/.test(tx)) return "علّل";
    if (/بينما|أما |في حين|مقارنة|يختلف|تشابه/.test(tx)) return "قارن";
    if (kind === "concept") return "عرّف";
    if (tx.length > 420) return "لخّص";
    return "اشرح";
  }

  function rubricFromClauses(cls, marksEach) {
    return cls.map(function (c) {
      return { element: c, marks: marksEach || 1, keywords: keywords(c, 3) };
    });
  }

  /* توليد مقالي قالبي مرتبط بالجزئية نفسها — لا سؤال عام منفصل عنها */
  function deriveEssay(el, ctx) {
    ctx = ctx || {};
    if (!el || typeof el !== "object" || !el.t) return null;
    var kind = classify(el);
    var topic = topicOf(el, kind);
    var tx = clean(el.tx || "");
    var verb, prompt, rubric, level;

    if (kind === "question") {
      var correct = clean((el.o || [])[el.a] || "");
      verb = /لماذا|علّل|سبب/.test(el.q) ? "علّل" : /قارن|الفرق بين/.test(el.q) ? "قارن"
        : /استنتج|دلّ|يدل/.test(el.q) ? "استنتج" : "اشرح";
      prompt = "أجب كتابةً بأسلوبك: " + clean(el.q).replace(/[:：؟]\s*$/, "") +
        "؟ اذكر الإجابة الصحيحة ثم علّلها بدليل أو مثال من هذه الصفحة.";
      rubric = [{ element: "الإجابة الصحيحة: " + correct, marks: 1, keywords: keywords(correct, 3) },
                { element: "تعليل أو دليل من نص الصفحة يدعم الإجابة (لا إعادة صياغة للاختيارات)", marks: 1, keywords: keywords(clean(el.q), 2) }];
      level = "تطبيق";
    } else if (kind === "checklist") {
      var items = (el.items || []).map(clean).filter(Boolean).slice(0, 4);
      verb = "اشرح";
      prompt = "في «" + topic + "» اشرح كتابةً كل عنصر من العناصر الآتية بجملة من عندك: " +
        items.map(function (it, i) { return "(" + (i + 1) + ") " + it; }).join("؛ ") + ".";
      rubric = items.map(function (it) { return { element: "شرح: " + it, marks: 1, keywords: keywords(it, 3) }; });
      if (rubric.length === 1) rubric.push({ element: "مثال أو تطبيق يوضّح «" + items[0] + "» من الدرس أو حياتك", marks: 1, keywords: keywords(items[0], 2) });
      level = "تطبيق";
    } else if (kind === "sort") {
      verb = "برّر";
      var byBin = (el.bins || []).map(function (b, bi) {
        var its = (el.items || []).filter(function (it) { return it[1] === bi; }).map(function (it) { return clean(it[0]); });
        return { bin: clean(b), items: its };
      });
      prompt = "في نشاط «" + topic + "» اكتب فقرة تصنّف فيها العناصر على: " +
        byBin.map(function (x) { return "«" + x.bin + "»"; }).join(" و") + "، وبرّر تصنيف عنصر واحد على الأقل.";
      rubric = byBin.map(function (x) {
        return { element: "عناصر «" + x.bin + "»: " + x.items.join("، "), marks: 1, keywords: keywords(x.items.join(" "), 3) };
      });
      rubric.push({ element: "تبرير مكتوب لتصنيف عنصر واحد يربطه بمعنى فئته", marks: 1, keywords: keywords(topic, 2) });
      level = "قدرات عليا";
    } else if (kind === "order") {
      var its2 = (el.items || []).map(clean).filter(Boolean);
      verb = "علّل";
      prompt = "في «" + topic + "» اكتب الترتيب الصحيح من عندك، ثم علّل لماذا جاءت مرحلة قبل التي تليها في موضعين.";
      rubric = [{ element: "الترتيب الصحيح: " + its2.join(" ← "), marks: 2, keywords: keywords(its2.join(" "), 3) },
                { element: "تعليل تتابع مرحلتين متجاورتين (سبب/نتيجة أو زمن)", marks: 1, keywords: keywords(topic, 2) }];
      level = "تطبيق";
    } else if (kind === "map-label") {
      var labels = (el.s || []).map(function (s) { return clean(s.a); }).filter(Boolean);
      verb = "استنتج";
      prompt = "من خريطة «" + topic + "» اكتب فقرة تسمّي فيها المواقع المطلوبة وتصف موقع اثنين منها بالنسبة إلى ما حولهما (شمال/جنوب/شرق/غرب).";
      var half = Math.ceil(labels.length / 2);
      rubric = [{ element: "تسمية: " + labels.slice(0, half).join("، "), marks: 1, keywords: keywords(labels.slice(0, half).join(" "), 3) },
                { element: "تسمية: " + labels.slice(half).join("، "), marks: 1, keywords: keywords(labels.slice(half).join(" "), 3) },
                { element: "وصف موقع نسبي صحيح لموضعين باتجاهات أصلية", marks: 1, keywords: ["شمال", "جنوب", "شرق", "غرب"] }];
      level = "تطبيق";
    } else {
      /* i / r : نص، مفهوم، خريطة، شكل، نشاط */
      var cls = clauses(tx);
      if (!cls.length) return null;
      verb = pickVerb(el, kind, tx);
      var frames = {
        "map": "استنتج من خريطة «" + topic + "» في هذه الصفحة واكتب فقرة قصيرة تجيب: ماذا تُظهر الخريطة، وما أهم ما تستنتجه منها؟",
        "figure": "تأمّل «" + topic + "» في هذه الصفحة واكتب فقرة قصيرة: ماذا يوضّح الشكل، وما الاستنتاج الذي تخرج به منه؟",
        "activity": "نفّذ نشاط «" + topic + "» كتابةً في فقرة قصيرة من عندك، مستعيناً بنص النشاط في الصفحة.",
        "concept": "عرّف «" + topic + "» بأسلوبك، ثم اشرح أهم ما يميّزه أو مثالاً عليه من الدرس.",
        "text": null
      };
      prompt = frames[kind] || (verb + " كتابةً في فقرة قصيرة ما ورد في جزئية «" + topic + "» من هذه الصفحة، بأسلوبك لا بنسخ النص.");
      if (kind === "text" && verb === "علّل") prompt = "علّل كتابةً ما ورد في جزئية «" + topic + "»: اذكر الظاهرة أو الحكم ثم سببه ونتيجته كما في الصفحة.";
      if (kind === "text" && verb === "قارن") prompt = "قارن كتابةً بين طرفي جزئية «" + topic + "» في هذه الصفحة: أوجه الشبه والاختلاف كما وردت.";
      if (kind === "text" && verb === "لخّص") prompt = "لخّص كتابةً جزئية «" + topic + "» في فقرة قصيرة تحتفظ بأهم أفكارها دون نسخ عباراتها.";
      var useCls = cls.slice(0, kind === "activity" || kind === "map" || kind === "figure" ? 3 : 4);
      if (useCls.length === 1) {
        var subs = useCls[0].split(/،\s*/).map(clean).filter(function (p) { return p.length >= 15; });
        if (subs.length >= 2) useCls = subs.slice(0, 4);
      }
      rubric = rubricFromClauses(useCls);
      if (rubric.length === 1)
        rubric.push({ element: "مثال أو أثر يوضّح «" + topic + "» من الدرس أو حياتك اليومية", marks: 1, keywords: keywords(topic, 2) });
      /* عنصر أسلوب/استنتاج أخير للأنشطة والخرائط فقط، مربوط بالجزئية */
      if ((kind === "map" || kind === "figure") && rubric.length < 4)
        rubric.push({ element: "استنتاج مكتوب يربط ما في الشكل/الخريطة بدرس الصفحة", marks: 1, keywords: keywords(topic, 2) });
      level = VERB_LEVEL[verb] || "تطبيق";
    }

    if (!rubric || !rubric.length) return null;
    var marks = rubric.reduce(function (a, r) { return a + r.marks; }, 0);
    return {
      id: "ibe:" + (ctx.book || "?") + ":" + (ctx.page != null ? ctx.page : "?") + ":" + (ctx.index != null ? ctx.index : "?"),
      book: ctx.book || null, page: ctx.page != null ? ctx.page : null, index: ctx.index != null ? ctx.index : null,
      kind: kind, topic: topic, verb: verb, level: level,
      prompt: prompt, marks: marks, rubric: rubric,
      modelAnswer: rubric.map(function (r) { return r.element; }).join("؛ ") + ".",
      source: "template",
      sourceLabel: "سؤال مقالي مولّد من هذه الجزئية نفسها",
      minWords: Math.max(12, marks * 8)
    };
  }

  /* السجل اليدوي: {book:{page:{index:essay}}} — يتقدّم على القالب */
  var MANUAL = {};
  function registerManual(data) { MANUAL = data || {}; return countManual(); }
  function countManual() {
    var n = 0;
    Object.keys(MANUAL).forEach(function (b) {
      Object.keys(MANUAL[b] || {}).forEach(function (p) { n += Object.keys(MANUAL[b][p] || {}).length; });
    });
    return n;
  }
  function manualFor(ctx) {
    if (!ctx || !ctx.book) return null;
    var e = MANUAL[ctx.book] && MANUAL[ctx.book][String(ctx.page)] && MANUAL[ctx.book][String(ctx.page)][String(ctx.index)];
    if (!e) return null;
    var copy = JSON.parse(JSON.stringify(e));
    copy.id = "ibe:" + ctx.book + ":" + ctx.page + ":" + ctx.index;
    copy.book = ctx.book; copy.page = ctx.page; copy.index = ctx.index;
    copy.source = "manual";
    copy.sourceLabel = "سؤال مقالي مُعدّ خصيصاً لهذه الجزئية";
    if (!copy.minWords) copy.minWords = Math.max(12, (copy.marks || 3) * 8);
    if (!copy.modelAnswer) copy.modelAnswer = copy.rubric.map(function (r) { return r.element; }).join("؛ ") + ".";
    return copy;
  }

  /* نقطة الدخول: يدوي إن وُجد، وإلا قالبي من الجزئية نفسها */
  function essayFor(el, ctx) {
    var m = manualFor(ctx);
    if (m) { m.kind = classify(el); return m; }
    return deriveEssay(el, ctx);
  }

  function validateEssay(e) {
    var errs = [];
    if (!e) return ["null"];
    if (!clean(e.prompt)) errs.push("prompt فارغ");
    if (!Array.isArray(e.rubric) || e.rubric.length < 2) errs.push("روبرك أقل من عنصرين");
    var sum = 0;
    (e.rubric || []).forEach(function (r, i) {
      if (!clean(r.element)) errs.push("عنصر سلّم فارغ " + i);
      if (!(r.marks > 0)) errs.push("درجة غير موجبة " + i);
      sum += r.marks || 0;
    });
    if (sum !== e.marks) errs.push("مجموع السلّم " + sum + " ≠ marks " + e.marks);
    if (!clean(e.modelAnswer)) errs.push("إجابة نموذجية فارغة");
    if (["معرفة", "تطبيق", "قدرات عليا"].indexOf(e.level) < 0) errs.push("مستوى غير معروف: " + e.level);
    return errs;
  }

  /* مسح كلمات: تنبيه فقط، ليس درجة ولا تصحيحاً */
  function keywordScan(text, essay) {
    var hay = " " + norm(text) + " ";
    var used = [], missing = [];
    (essay.rubric || []).forEach(function (r) {
      (r.keywords || []).forEach(function (k) {
        (hay.indexOf(norm(k)) > -1 ? used : missing).push(k);
      });
    });
    return { used: used, missing: missing, note: "تنبيه بالكلمات فقط — ليس تصحيحاً ولا درجة؛ قيّم نفسك مقابل السلّم." };
  }

  /* تقييم ذاتي موجّه: الطالب يعلّم ما كتبه فعلاً */
  function selfAssess(essay, checks) {
    var score = 0, detail = [];
    essay.rubric.forEach(function (r, i) {
      var got = !!(checks && checks[i]);
      if (got) score += r.marks;
      detail.push({ element: r.element, marks: r.marks, got: got });
    });
    var pct = essay.marks ? Math.round(score / essay.marks * 100) : 0;
    var msg = pct === 100 ? "أحسنت! غطّيت عناصر السلّم كلها — قارن صياغتك بالإجابة النموذجية."
      : pct >= 67 ? "جيّد. راجع العناصر غير المعلّمة وأضفها إلى إجابتك ثم أعد التقييم."
      : pct > 0 ? "بداية طيبة. اقرأ الإجابة النموذجية، ثم أعد كتابة الفقرة مغطياً العناصر الناقصة."
      : "لا بأس — اقرأ الإجابة النموذجية عنصراً عنصراً، ثم اكتب الفقرة من جديد بأسلوبك.";
    return { score: score, marks: essay.marks, pct: pct, detail: detail, message: msg,
             honest: "هذه درجتك بتقييمك الذاتي مقابل السلّم، وليست تصحيحاً آلياً." };
  }

  /* حفظ محلي لتقدّم الجزئية: مسودة + تعليمات + أفضل درجة + نقاط لا تُكرَّر */
  function createStore(storage, key) {
    key = key || "manhaj-ibook-essay-v1";
    var mem = {};
    function load() {
      try { var raw = storage && storage.getItem(key); return raw ? JSON.parse(raw) : {}; }
      catch (e) { return mem; }
    }
    function saveAll(all) {
      mem = all;
      try { if (storage) storage.setItem(key, JSON.stringify(all)); return true; }
      catch (e) { return false; }
    }
    return {
      get: function (id) { return load()[id] || null; },
      saveDraft: function (id, text) {
        var all = load(), rec = all[id] || {};
        rec.draft = String(text || ""); rec.updated = Date.now(); all[id] = rec;
        return saveAll(all);
      },
      /* يعيد {record, pointsAwarded} — النقاط على التحسّن فقط حتى لا تُجمع بالتكرار */
      recordResult: function (id, essay, text, checks) {
        var res = selfAssess(essay, checks);
        var all = load(), rec = all[id] || {};
        var prevBest = rec.bestScore || 0;
        rec.draft = String(text || ""); rec.checks = (checks || []).map(Boolean);
        rec.lastScore = res.score; rec.marks = essay.marks;
        rec.bestScore = Math.max(prevBest, res.score);
        rec.attempts = (rec.attempts || 0) + 1;
        rec.done = rec.bestScore > 0; rec.updated = Date.now();
        all[id] = rec; saveAll(all);
        return { record: rec, result: res, pointsAwarded: Math.max(0, rec.bestScore - prevBest) * 5 };
      },
      summary: function () {
        var all = load(), ids = Object.keys(all);
        return { attempted: ids.filter(function (i) { return all[i].attempts; }).length,
                 totalBest: ids.reduce(function (a, i) { return a + (all[i].bestScore || 0); }, 0),
                 totalMarks: ids.reduce(function (a, i) { return a + (all[i].marks || 0); }, 0) };
      },
      _all: load
    };
  }

  return { norm: norm, keywords: keywords, clauses: clauses, classify: classify, topicOf: topicOf,
           deriveEssay: deriveEssay, essayFor: essayFor, registerManual: registerManual,
           countManual: countManual, manualFor: manualFor, validateEssay: validateEssay,
           keywordScan: keywordScan, selfAssess: selfAssess, createStore: createStore };
});
