/* =====================================================================
   «منهج» — العمل دون نت (المرحلة السابعة): زر «حمّل صفّي للعمل دون نت»
   ---------------------------------------------------------------------
   ملف مستقل يُحمَّل كسولاً (loadScriptOnce) عند عرض بطاقة الأوفلاين في
   الرئيسية/حسابي، فلا يثقل التحميل الأولي. يعتمد على دوال app.js القائمة
   (S/save/GN/AR/esc/svg/toast/sheet/closeSheet/booksOf/$) ولا يعدّلها.
   لا تتبع ولا جمع بيانات: كل شيء على جهاز الطالب.

   ما تحمّله الحزمة فعلاً (من نفس الأصل فقط):
   واجهة التطبيق (index/app.css/app.js/data-core/manifest) + خط Tajawal
   الذاتي (عربي/لاتيني × ٤ أوزان) + catalog/assess + بيانات الصف
   (data-g للصفوف ٥–١٢، inter-g لكل الصفوف، ix-* لكتب الدراسات) +
   exam.js (الاختبار الكامل + ورقة التقرير) + student-tools.js
   (القوالب/المخطط/الأدوات) + بنك المقالي essay-g<صف>.js (أو essay.js).
   تُحفظ في كاش مستقل manhaj-grade-v1 لا يمسحه تحديث SW (انظر sw.js v19).

   ما لا تحمّله — بصراحة داخل الواجهة نفسها:
   - كتب وزارة التعليم الخارجية PDF وروابطها (home.moe.gov.om وغيرها):
     تحتاج نتاً عند فتحها ما لم يحفظها الطالب بنفسه عند الاتصال.
   - صور صفحات الكتاب التفاعلي: تُحفظ لكل كتاب بزر «احفظ للقراءة بدون
     نت» القائم (saveOffline) — الحزمة لا تدّعي شمولها.
   المنطق النقي (قائمة الحزمة/التقدم/التحميل بحقن بيئة) قابل للاختبار
   في Node: test-offline.js.
   ===================================================================== */
"use strict";

var OFF_CACHE = "manhaj-grade-v1";
var OFF_FONTS = [];
["arabic", "latin"].forEach(function (s) {
  [400, 500, 700, 800].forEach(function (w) {
    OFF_FONTS.push("fonts/tajawal-" + s + "-" + w + "-v1.woff2");
  });
});
/* اختياري: غيابه لا يُفشل الحزمة (الأيقونات قد لا تكون في كل نشر) */
var OFF_OPTIONAL = { "icon-192.png": 1, "icon-512.png": 1, "emblem.png": 1 };

/* قائمة ملفات حزمة صف g. bookIds: معرّفات كتب الدراسات للصف (booksOf).
   كل عنصر {u:رابط نسبي, k:نوع للعرض, opt:اختياري, alt:بديل إن فشل} */
function offBundleList(g, bookIds) {
  g = +g;
  var L = [];
  function add(u, k, extra) {
    var it = { u: u, k: k };
    if (extra) for (var x in extra) it[x] = extra[x];
    if (OFF_OPTIONAL[u]) it.opt = 1;
    L.push(it);
  }
  add("index.html", "واجهة التطبيق");
  add("app.css", "واجهة التطبيق");
  add("app.js", "واجهة التطبيق");
  add("data-core.js", "واجهة التطبيق");
  add("manifest.json", "واجهة التطبيق");
  OFF_FONTS.forEach(function (f) { add(f, "خط Tajawal"); });
  add("icon-192.png", "أيقونة التطبيق");
  add("icon-512.png", "أيقونة التطبيق");
  add("emblem.png", "أيقونة التطبيق");
  add("catalog.js", "مواد الصف وكتبه الرسمية (القائمة)");
  add("assess.js", "وثيقة التقويم وتوزيع الدرجات");
  add("inter-g" + g + ".js", "أسئلة مواد الصف التفاعلية");
  if (g >= 5) {
    add("data-g" + g + ".js", "بنك أسئلة الدراسات وملخصات الصف");
    (bookIds || []).forEach(function (id) {
      add("ix-" + id + ".js", "تفاعلات صفحات كتاب الدراسات");
    });
  }
  add("examdoc.js", "أنماط وثيقة التقويم وورقة الاختبار");
  add("exam.js", "الاختبار الكامل وورقة التقرير");
  add("student-tools.js", "أدوات الطالب: القوالب والمخطط");
  add("offline.js", "وحدة العمل دون نت");
  add("offline-sizes.js", "وحدة العمل دون نت");
  add("i3d.js", "خرائط ومجسّمات 3D");
  add("i3d.css", "خرائط ومجسّمات 3D");
  add("ibook-essay.js", "سؤال مقالي لكل جزئية في الكتاب");
  add("ibook-essay-ui.js", "سؤال مقالي لكل جزئية في الكتاب");
  add("ibook-essay.css", "سؤال مقالي لكل جزئية في الكتاب");
  add("pastpapers.js", "امتحانات سابقة وملف أعمالي وقوالب");
  add("pastpapers.css", "امتحانات سابقة وملف أعمالي وقوالب");
  add("outcomes-national.js", "بيانات الاختبارات الوطنية ومخرجات التعلم");
  add("national-exams-ui.js", "واجهة الاختبارات الوطنية ومخرجات التعلم");
  add("national-exams-ui.css", "واجهة الاختبارات الوطنية ومخرجات التعلم");
  add("book-status.js", "حالة كتب الوزارة وأحجامها");
  if (g >= 5) add("manual.js", "أسئلة مقالية يدوية لجزئيات الكتاب");
  /* المقالي: ملف لكل صف ١–١٢ (مرحلة ٨ شملت ١–٤) */
  add("essay-g" + g + ".js", "بنك الأسئلة المقالية", { alt: "essay.js" });
  /* الكتب التفاعلية للعلوم: القارئ والتجارب وطبقة كل كتاب من كتب الصف */
  add("pdfview.js", "قارئ الكتب والتجارب التفاعلية", { opt: 1 });
  add("sim.js", "التجارب التفاعلية", { opt: 1 });
  add("fig3d.js", "أشكال الكتاب ثلاثية الأبعاد", { opt: 1 });
  add("sx/index.js", "التجارب التفاعلية", { opt: 1 });
  var ix = window.__SX_INDEX, pre = "ict-g" + (g < 10 ? "0" : "") + g + "-";
  if (ix) Object.keys(ix).forEach(function (k) { if (k.indexOf(pre) === 0) add("sx/" + k + ".js", "تفاعل كتب العلوم", { opt: 1 }); });
  return L;
}

/* حجم تقريبي من OFF_SIZES (مولَّد من الملفات الفعلية بـbuild-manifest.py).
   الملفات مجهولة الحجم (null) تُعدّ وتُذكر، لا تُخمَّن. */
function offEstimate(list, sizes, g) {
  var gz = 0, raw = 0, unknown = [];
  list.forEach(function (it) {
    var s = null;
    if (sizes) {
      if (sizes.shell && sizes.shell[it.u]) s = sizes.shell[it.u];
      else if (sizes.grades && sizes.grades[g] && sizes.grades[g][it.u]) s = sizes.grades[g][it.u];
      else if (it.alt && sizes.grades && sizes.grades[g] && sizes.grades[g][it.alt]) s = sizes.grades[g][it.alt];
    }
    if (s) { gz += s.gz; raw += s.raw; }
    else if (!it.opt) unknown.push(it.u);
  });
  return { gz: gz, raw: raw, unknown: unknown };
}
function offFmtMB(bytes) { /* ميغا بعشر واحد، بأرقام عربية عند العرض */
  var mb = bytes / 1048576;
  return (mb < 0.1 ? Math.max(1, Math.round(bytes / 1024)) + " كيلوبايت"
                   : (Math.round(mb * 10) / 10) + " ميغا");
}

/* هل يُسمح بالتحميل الصريح؟ الزر فعل صريح من الطالب فيتجاوز save-data
   و2g (بعكس التدفئة التلقائية warmAllowed) لكن مع تنبيه واضح قبل البدء.
   بلا نت أو بلا Cache API أو بلا SW متحكّم: لا وعد كاذب — يُمنع ويُشرح. */
function offGate(env) {
  env = env || {};
  if (!env.hasCaches) return { ok: false, why: "no-caches" };
  if (!env.hasSW) return { ok: false, why: "no-sw" };
  if (!env.online) return { ok: false, why: "offline" };
  var warn = [];
  if (env.saveData) warn.push("save-data");
  if (/(^|-)2g$/.test(env.effectiveType || "")) warn.push("2g");
  return { ok: true, warn: warn };
}

/* تحميل الحزمة بحقن بيئة (قابل للاختبار): env={fetch,caches,onProgress,
   cancelled:()=>bool}. يتخطى المحفوظ أصلاً، يجرب البديل عند فشل الأساسي،
   الاختياري الفاشل لا يُفشل الكل. النتيجة صريحة: complete فقط إن حُفظ كل
   مطلوب وتحقق وجوده في الكاش بعد التحميل. */
async function offDownload(list, env) {
  var cache = await env.caches.open(OFF_CACHE);
  var done = 0, bytes = 0, failed = [], skipped = 0, total = list.length;
  function prog(it, state) {
    if (env.onProgress) env.onProgress({ done: done, total: total, bytes: bytes,
      file: it ? it.u : "", state: state, failed: failed.slice() });
  }
  async function one(it) {
    if (await cache.match(it.u)) { skipped++; done++; prog(it, "cached"); return; }
    var urls = it.alt ? [it.u, it.alt] : [it.u], lastErr = null;
    for (var i = 0; i < urls.length; i++) {
      try {
        /* ترويسة تخبر sw.js ألا ينسخ الرد في كاش آخر (نحن نحفظه هنا) */
        var r = await env.fetch(urls[i], { cache: "reload",
          headers: { "X-Manhaj-Offline": "1" } });
        if (!r || !r.ok) throw new Error("http " + (r && r.status));
        var buf = await r.clone().arrayBuffer();
        await cache.put(it.u, r);
        bytes += buf.byteLength; done++; prog(it, "saved"); return;
      } catch (e) { lastErr = e; }
    }
    done++;
    if (!it.opt) failed.push({ u: it.u, k: it.k, err: String(lastErr && lastErr.message || lastErr) });
    prog(it, it.opt ? "optional-missing" : "failed");
  }
  var q = list.slice();
  async function worker() {
    while (q.length) {
      if (env.cancelled && env.cancelled()) return;
      await one(q.shift());
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  var cancelled = !!(env.cancelled && env.cancelled() && done < total);
  /* تحقق أخير من الكاش نفسه — لا اعتماد على عدّاد التحميل وحده */
  var missing = [];
  for (var j = 0; j < list.length; j++) {
    if (list[j].opt) continue;
    if (!(await cache.match(list[j].u))) missing.push(list[j].u);
  }
  return { complete: !cancelled && missing.length === 0,
           cancelled: cancelled, done: done, total: total, bytes: bytes,
           skipped: skipped, failed: failed, missing: missing };
}

/* حالة الحزمة من الكاش الفعلي (لا من علم محفوظ قد يكذب بعد مسح المتصفح) */
async function offStatus(list, cachesApi) {
  if (!cachesApi) return { have: 0, need: 0, complete: false, missing: [] };
  var cache = await cachesApi.open(OFF_CACHE);
  var have = 0, need = 0, missing = [];
  for (var i = 0; i < list.length; i++) {
    if (list[i].opt) continue;
    need++;
    if (await cache.match(list[i].u)) have++;
    else missing.push(list[i].u);
  }
  return { have: have, need: need, complete: have === need, missing: missing };
}

/* نصوص الصراحة — مصدر واحد تستعمله البطاقة والشريط وبانر الكتب الخارجية */
var OFF_TXT = {
  works: "يعمل دون نت بعد التحميل: واجهة التطبيق وخطه، مواد صفك وأسئلتها التفاعلية، بنك أسئلة الدراسات، الاختبار الكامل والمقالي وورقة الاختبار والتقرير، وأدوات الطالب وقوالبه ومخططه، والخرائط والمجسّمات، والسؤال المقالي على جزئيات الكتاب — وتقدّمك محفوظ على جهازك.",
  external: "ملفات الكتب والامتحانات (PDF) ليست داخل الحزمة لكبر حجمها: تحتاج نتاً عند فتحها، أو احفظ ما تريد منها على جهازك بزر «تحميل» أثناء الاتصال.",
  pages: "صور صفحات الكتاب التفاعلي أيضاً خارج الحزمة: احفظ كل كتاب بزر «احفظ للقراءة بدون نت» في صفحة الكتاب التفاعلي.",
  evict: "قد يحذف المتصفح الملفات المحفوظة إذا امتلأت مساحة الجهاز؛ عندها أعد التحميل عند توفر النت.",
  barOffline: "أنت دون نت الآن — يعمل ما حمّلته لصفك داخل التطبيق. ملفات الكتب PDF تحتاج نتاً ما لم تحفظها على جهازك.",
  barOnline: "عاد الاتصال بالإنترنت ✓"
};

var OFF_CORE = { OFF_CACHE: OFF_CACHE, offBundleList: offBundleList,
  offEstimate: offEstimate, offFmtMB: offFmtMB, offGate: offGate,
  offDownload: offDownload, offStatus: offStatus, OFF_TXT: OFF_TXT };
if (typeof module !== "undefined" && module.exports) module.exports = OFF_CORE;

/* ================= واجهة المتصفح (تعتمد دوال app.js) ================= */
if (typeof document !== "undefined" && typeof window !== "undefined") {
  var OFF_RUNNING = false, OFF_CANCEL = false;

  function offEnv() {
    var c = navigator.connection || {};
    return { hasCaches: "caches" in window,
             hasSW: "serviceWorker" in navigator && !!navigator.serviceWorker.controller,
             online: navigator.onLine, saveData: !!c.saveData,
             effectiveType: c.effectiveType || "" };
  }
  function offList(g) {
    if (!window.__SX_INDEX && !offList.sx) {
      offList.sx = 1; var sc = document.createElement("script"); sc.src = "/sx/index.js";
      sc.onload = function () { if (document.getElementById("offcard") && window.offCard) window.offCard(); };
      document.head.appendChild(sc);
    }
    return offBundleList(g, (typeof booksOf === "function" ? booksOf(g) : [])
      .map(function (b) { return b.id; }));
  }
  function offSizes() { return window.OFF_SIZES || null; }

  /* بطاقة تُزرع في الرئيسية وحسابي: <div id="offcard"></div> ثم offCard() */
  window.offCard = function () {
    var w = document.getElementById("offcard");
    if (!w || !S.g) return;
    var g = S.g, list = offList(g), est = offEstimate(list, offSizes(), g);
    var sizeTxt = "نحو " + AR(offFmtMB(est.gz)) + " تنزيلاً" +
      (est.unknown.length ? " (عدا بنك المقالي، حجمه يُعرف عند التحميل)" : "") +
      " · " + AR(offFmtMB(est.raw)) + " على الجهاز تقريباً";
    w.innerHTML =
      '<div class="card" style="margin-top:16px">' +
      '<b style="color:var(--navy2)">' + svg("offline") + ' العمل دون نت · الصف ' + GN[g] + '</b>' +
      '<p style="font-size:13.5px;color:var(--mut);margin:8px 0">' + OFF_TXT.works + '</p>' +
      '<p style="font-size:13.5px;color:var(--mut);margin:8px 0">' + OFF_TXT.external + ' ' + OFF_TXT.pages + '</p>' +
      '<div id="offstate" role="status" aria-live="polite" style="font-size:13.5px;margin:8px 0">جارٍ فحص ما هو محفوظ على جهازك…</div>' +
      '<div class="prog" id="offprog" hidden><i style="width:0"></i></div>' +
      '<div class="row" style="margin-top:10px">' +
      '<button class="btn gold sm" id="offbtn" onclick="offStart()">حمّل صفّي للعمل دون نت</button>' +
      '<button class="btn ghost sm" id="offdel" hidden onclick="offRemove()">حذف الحزمة من الجهاز</button>' +
      '</div><small id="offsize" style="color:var(--mut)">' + sizeTxt + '. ' + OFF_TXT.evict + '</small></div>';
    offRefresh(g, list);
  };

  async function offRefresh(g, list) {
    var st = document.getElementById("offstate");
    if (!st) return;
    var gate = offGate(offEnv());
    var s = await offStatus(list, "caches" in window ? caches : null);
    var btn = document.getElementById("offbtn"), del = document.getElementById("offdel");
    if (s.complete) {
      var at = S.offGrade && S.offGrade[g] && S.offGrade[g].at;
      st.innerHTML = '<span class="pill green">صفك محفوظ كاملاً على هذا الجهاز</span> ' +
        AR(s.have) + ' من ' + AR(s.need) + ' ملفاً' + (at ? ' · حُمّل ' + esc(at) : '') +
        ' — افتح التطبيق دون نت وستعمل أقسامه.';
      if (btn) btn.textContent = "تحديث الحزمة";
      if (del) del.hidden = false;
    } else if (s.have > 0) {
      st.innerHTML = '<span class="pill">محفوظ جزئياً</span> ' + AR(s.have) + ' من ' +
        AR(s.need) + ' ملفاً — أكمل التحميل عند توفر النت ليعمل صفك كاملاً دون نت.';
      if (btn) btn.textContent = "أكمل تحميل صفّي";
      if (del) del.hidden = false;
    } else {
      st.textContent = gate.why === "no-sw"
        ? "افتح التطبيق مرة متصلاً وحدّث الصفحة، ثم حمّل صفك من هنا."
        : "لم يُحمَّل صفك بعد. حمّله الآن وأنت متصل، ثم يعمل دون نت.";
    }
    if (gate.why === "offline" && !s.complete)
      st.textContent += " أنت دون نت الآن، فلا يمكن التحميل حتى يعود الاتصال.";
    /* الحجم المتبقي فعلاً بعد ما هو محفوظ أصلاً (تدفئة/تحميل سابق) */
    var sz = document.getElementById("offsize");
    if (sz && s.have > 0 && !s.complete) {
      var miss = list.filter(function (it) { return s.missing.indexOf(it.u) > -1; });
      var est = offEstimate(miss, offSizes(), g);
      sz.textContent = "المتبقي لتحميله: نحو " + AR(offFmtMB(est.gz)) + " تنزيلاً" +
        (est.unknown.length ? " (عدا بنك المقالي)" : "") + ". " + OFF_TXT.evict;
    } else if (sz && s.complete) {
      sz.textContent = "لا حاجة لتنزيل إضافي الآن. " + OFF_TXT.evict;
    }
  }

  window.offStart = function () {
    if (OFF_RUNNING || !S.g) return;
    var g = S.g, list = offList(g), gate = offGate(offEnv());
    if (!gate.ok) {
      toast(gate.why === "offline" ? "أنت دون نت — التحميل يحتاج اتصالاً أولاً"
        : gate.why === "no-sw" ? "حدّث الصفحة مرة وأنت متصل ثم أعد المحاولة"
        : "جهازك لا يدعم الحفظ دون نت");
      return;
    }
    var est = offEstimate(list, offSizes(), g);
    var warn = gate.warn.length
      ? '<p><b>تنبيه:</b> ' + (gate.warn.indexOf("save-data") > -1
          ? "وضع توفير البيانات مفعّل على جهازك، " : "") +
        (gate.warn.indexOf("2g") > -1 ? "واتصالك بطيء (2G)، " : "") +
        "والتحميل سيستهلك من باقتك. أكمل فقط إن كنت على واي فاي أو تقبل الحجم.</p>" : "";
    sheet('<h3>حمّل صفّي للعمل دون نت</h3>' +
      '<p>سيُحفظ الصف ' + GN[g] + ' كاملاً على جهازك: نحو <b>' + AR(offFmtMB(est.gz)) +
      '</b> تنزيلاً' + (est.unknown.length ? ' (عدا بنك المقالي)' : '') + '.</p>' +
      '<p style="font-size:13.5px;color:var(--mut)">' + OFF_TXT.external + '</p>' + warn +
      '<div class="row"><button class="btn gold" onclick="offGo()">ابدأ التحميل</button>' +
      '<button class="btn ghost" onclick="closeSheet()">لاحقاً</button></div>');
  };

  window.offGo = async function () {
    closeSheet();
    if (OFF_RUNNING || !S.g) return;
    var g = S.g, list = offList(g);
    OFF_RUNNING = true; OFF_CANCEL = false;
    /* طلب بقاء التخزين: أفضل جهد، نتيجته لا تُدَّعى إن رُفض */
    var persisted = false;
    try { if (navigator.storage && navigator.storage.persist)
      persisted = await navigator.storage.persist(); } catch (e) {}
    var btn = document.getElementById("offbtn"), prog = document.getElementById("offprog"),
        st = document.getElementById("offstate");
    if (btn) { btn.textContent = "إيقاف التحميل"; btn.onclick = function () { OFF_CANCEL = true; }; }
    if (prog) prog.hidden = false;
    var res;
    try {
      res = await offDownload(list, { fetch: fetch.bind(window), caches: caches,
        cancelled: function () { return OFF_CANCEL; },
        onProgress: function (p) {
          var bar = prog && prog.querySelector("i");
          if (bar) bar.style.width = Math.round(p.done / p.total * 100) + "%";
          if (st) st.textContent = "جارٍ تحميل صفك… " + AR(p.done) + " من " + AR(p.total) +
            " ملفاً · نُزّل " + AR(offFmtMB(p.bytes)) + " حتى الآن";
        } });
    } catch (e) { res = { complete: false, missing: ["?"], failed: [{ u: "?", err: String(e) }] }; }
    OFF_RUNNING = false;
    S.offGrade = S.offGrade || {};
    S.offGrade[g] = { at: new Date().toISOString().slice(0, 10),
                      complete: !!res.complete, missing: res.missing || [] };
    save();
    if (res.complete) toast("تم تحميل صفك — يعمل الآن دون نت" +
      (persisted ? "" : " (قد يحذفه المتصفح عند ضغط المساحة)"));
    else if (res.cancelled) toast("أُوقف التحميل — ما حُفظ يبقى، وأكمل متى شئت");
    else toast("لم يكتمل التحميل: تعذّر حفظ " + AR((res.missing || []).length) +
               " ملفاً. تأكد من الاتصال وأعد المحاولة");
    if (typeof route === "function") route(); else offCard();
  };

  window.offRemove = function () {
    sheet('<h3>حذف حزمة الصف من الجهاز؟</h3><p>سيُحذف ما حُمّل للعمل دون نت. تقدّمك وملاحظاتك لا تُمسّ، ويمكنك إعادة التحميل عند توفر النت.</p>' +
      '<div class="row"><button class="btn" style="background:var(--bad)" onclick="offRemoveGo()">نعم، احذف الحزمة</button>' +
      '<button class="btn ghost" onclick="closeSheet()">إلغاء</button></div>');
  };
  window.offRemoveGo = async function () {
    closeSheet();
    try { await caches.delete(OFF_CACHE); } catch (e) {}
    if (S.offGrade) { delete S.offGrade[S.g]; save(); }
    toast("حُذفت حزمة الصف من الجهاز");
    if (typeof route === "function") route();
  };

  /* حارس الروابط الخارجية (كتب الوزارة PDF): صراحة قبل فتحها دون نت،
     وبديل واضح عند الاتصال. يستعمله الدمج في openMoeBook/روابط PDF. */
  window.offGuardExternal = function (url, label) {
    if (navigator.onLine) { window.open(url, "_blank", "noopener"); return; }
    sheet('<h3>هذا الكتاب خارج التطبيق</h3><p>«' + esc(label || "الكتاب") +
      '» ملف PDF من موقع خارجي (وزارة التعليم)، وأنت دون نت الآن فلن يفتح غالباً. ' +
      'أقسام صفك المحمّلة داخل «منهج» تعمل دون نت، أما هذا الكتاب فافتحه عند عودة الاتصال واحفظه على جهازك إن أردته دون نت لاحقاً.</p>' +
      '<div class="row"><button class="btn ghost" onclick="closeSheet()">حسناً</button>' +
      '<a class="btn" href="' + esc(url) + '" target="_blank" rel="noopener">حاول فتحه رغم ذلك</a></div>');
  };
  window.offExternalBanner = function () {
    return '<div class="banner info" style="margin-top:14px"><span>ℹ️</span><div>' +
      OFF_TXT.external + ' داخل التطبيق تعمل أقسام صفك المحمّلة دون نت من زر «حمّل صفّي للعمل دون نت» في الرئيسية.</div></div>';
  };

  /* شريط حالة الاتصال: يظهر دون نت فقط، بنص يطابق ما يعمل فعلاً */
  function offBar() {
    var old = document.getElementById("offbar");
    if (navigator.onLine) { if (old) old.remove(); return; }
    if (old) return;
    var d = document.createElement("div");
    d.id = "offbar"; d.className = "offbar"; d.setAttribute("role", "status");
    d.textContent = OFF_TXT.barOffline;
    document.body.appendChild(d);
  }
  window.addEventListener("offline", offBar);
  window.addEventListener("online", function () {
    var had = !!document.getElementById("offbar"); offBar();
    if (had && typeof toast === "function") toast(OFF_TXT.barOnline);
  });
  if (document.body) offBar();
  else document.addEventListener("DOMContentLoaded", offBar);
}
