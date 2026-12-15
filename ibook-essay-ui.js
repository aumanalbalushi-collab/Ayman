/* واجهة مقترحة لدمجها في قارئ الكتاب (standards/proposed/app.js):
   عند ضغط جزئية تظهر بطاقة بتبويبين: «سؤال موضوعي» و«سؤال مقالي — اكتب بنفسك».
   التبويب الموضوعي يستدعي العارض الحالي للعنصر (opts.renderObjective) دون تغييره،
   والمقالي يعرض سؤالاً مرتبطاً بنفس الجزئية (يدوي إن وُجد، وإلا مولّد منها مع تصريح بذلك)،
   مربع كتابة، حفظ مسودة محلياً، ثم إجابة نموذجية وسلّم لتقييم ذاتي موجّه بصراحة.
   Tajawal، أهداف لمس ≥44px، ARIA tabs، تنقّل بلوحة المفاتيح، بلا شبكة. */
(function () {
  "use strict";
  var E = window.IBookEssay;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); }

  /* opts: {book,page,index,element,store,onPoints(points,essay),renderObjective(el,ctx)->html,bindObjective(root)} */
  function mount(root, opts) {
    var el = opts.element, ctx = { book: opts.book, page: opts.page, index: opts.index };
    var essay = E.essayFor(el, ctx);
    var store = opts.store || E.createStore(window.localStorage);
    var rec = essay ? store.get(essay.id) : null;
    var uid = "ibe" + Math.random().toString(36).slice(2, 8);

    var objectiveHtml = opts.renderObjective
      ? opts.renderObjective(el, ctx)
      : '<p class="ibe-note">النشاط الموضوعي الحالي لهذه الجزئية يظهر هنا كما هو في القارئ.</p>';

    root.innerHTML =
      '<div class="ibe" dir="rtl">' +
        '<div class="ibe-tabs" role="tablist" aria-label="نوع السؤال على هذه الجزئية">' +
          '<button role="tab" id="' + uid + '-t1" aria-controls="' + uid + '-p1" aria-selected="true" class="ibe-tab on">سؤال موضوعي</button>' +
          '<button role="tab" id="' + uid + '-t2" aria-controls="' + uid + '-p2" aria-selected="false" tabindex="-1" class="ibe-tab">سؤال مقالي — اكتب بنفسك' +
            (rec && rec.done ? ' <span class="ibe-done" aria-label="أنجزته">✓</span>' : '') + '</button>' +
        '</div>' +
        '<section role="tabpanel" id="' + uid + '-p1" aria-labelledby="' + uid + '-t1" class="ibe-pane">' + objectiveHtml + '</section>' +
        '<section role="tabpanel" id="' + uid + '-p2" aria-labelledby="' + uid + '-t2" class="ibe-pane" hidden>' +
          (essay ? essayHtml(essay, rec, uid) : '<p class="ibe-note">لا سؤال مقالياً لهذه الجزئية بعد.</p>') +
        '</section>' +
      '</div>';

    var tabs = root.querySelectorAll(".ibe-tab"), panes = root.querySelectorAll(".ibe-pane");
    function select(k, focus) {
      tabs.forEach(function (t, i) {
        var on = i === k;
        t.classList.toggle("on", on); t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1; panes[i].hidden = !on;
      });
      if (focus) tabs[k].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(i); });
      t.addEventListener("keydown", function (ev) {
        if (ev.key === "ArrowLeft") { ev.preventDefault(); select((i + 1) % 2, true); }
        if (ev.key === "ArrowRight") { ev.preventDefault(); select((i + 1) % 2, true); }
      });
    });
    if (opts.bindObjective) opts.bindObjective(panes[0]);
    if (essay) bindEssay(panes[1], essay, store, opts, uid);
    return { essay: essay, selectTab: select };
  }

  function essayHtml(e, rec, uid) {
    var draft = rec && rec.draft ? rec.draft : "";
    var best = rec && rec.bestScore ? '<span class="ibe-pill">أفضل تقييم ذاتي: ' + ar(rec.bestScore) + '/' + ar(e.marks) + '</span>' : "";
    return '' +
      '<div class="ibe-meta"><span class="ibe-pill">' + esc(e.level) + '</span>' +
      '<span class="ibe-pill">' + ar(e.marks) + ' درجات</span>' + best +
      '<span class="ibe-src ' + e.source + '">' + esc(e.sourceLabel) + '</span></div>' +
      '<p class="ibe-prompt">' + esc(e.prompt) + '</p>' +
      '<label class="ibe-lab" for="' + uid + '-ta">اكتب إجابتك بأسلوبك (نحو ' + ar(e.minWords) + ' كلمة على الأقل)</label>' +
      '<textarea id="' + uid + '-ta" class="ibe-ta" rows="5" dir="rtl" placeholder="اكتب هنا… تُحفظ مسودتك على جهازك تلقائياً">' + esc(draft) + '</textarea>' +
      '<div class="ibe-row"><span class="ibe-count" aria-live="polite"></span>' +
      '<button type="button" class="ibe-btn" data-act="reveal">قارن بالإجابة النموذجية وقيّم نفسك</button></div>' +
      '<div class="ibe-review" hidden></div>';
  }

  function bindEssay(pane, e, store, opts, uid) {
    var ta = pane.querySelector(".ibe-ta"), count = pane.querySelector(".ibe-count"),
        revealBtn = pane.querySelector('[data-act="reveal"]'), review = pane.querySelector(".ibe-review");
    var timer = null;
    function words() { return ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0; }
    function refresh() {
      var w = words();
      count.textContent = ar(w) + " كلمة" + (w && w < e.minWords ? " — حاول أن تكتب أكثر قبل المقارنة" : "");
      revealBtn.disabled = w < 3;
      revealBtn.title = w < 3 ? "اكتب محاولتك أولاً (٣ كلمات على الأقل)" : "";
    }
    ta.addEventListener("input", function () {
      refresh();
      clearTimeout(timer);
      timer = setTimeout(function () { store.saveDraft(e.id, ta.value); }, 400);
    });
    refresh();

    revealBtn.addEventListener("click", function () {
      store.saveDraft(e.id, ta.value);
      var scan = E.keywordScan(ta.value, e);
      var rec = store.get(e.id), checks = (rec && rec.checks) || [];
      review.hidden = false;
      review.innerHTML =
        '<h4>الإجابة النموذجية</h4><p class="ibe-model">' + esc(e.modelAnswer) + '</p>' +
        (scan.used.length ? '<p class="ibe-note">كلمات مفتاحية استخدمتها فعلاً: ' + esc(scan.used.join("، ")) + '. ' + esc(scan.note) + '</p>'
                          : '<p class="ibe-note">' + esc(scan.note) + '</p>') +
        '<h4>سلّم التصحيح — علّم بصدق ما كتبته فعلاً في إجابتك</h4>' +
        '<div class="ibe-rubric">' + e.rubric.map(function (r, i) {
          return '<label class="ibe-rub"><input type="checkbox" data-i="' + i + '"' + (checks[i] ? " checked" : "") + '>' +
            '<span>' + esc(r.element) + '</span><b>' + ar(r.marks) + '</b></label>';
        }).join("") + '</div>' +
        '<div class="ibe-row"><button type="button" class="ibe-btn" data-act="score">احسب تقييمي الذاتي</button>' +
        '<span class="ibe-result" aria-live="polite"></span></div>' +
        '<p class="ibe-note">هذا تقييم ذاتي موجّه بالسلّم والإجابة النموذجية، وليس تصحيحاً بالذكاء الاصطناعي. درجتك أمانة عندك — وكلما صدقت، تعلّمت أكثر.</p>';
      review.querySelector('[data-act="score"]').addEventListener("click", function () {
        var ch = Array.prototype.map.call(review.querySelectorAll(".ibe-rub input"), function (c) { return c.checked; });
        var out = store.recordResult(e.id, e, ta.value, ch);
        review.querySelector(".ibe-result").innerHTML =
          '<b>' + ar(out.result.score) + '/' + ar(out.result.marks) + '</b> (' + ar(out.result.pct) + '٪) — ' +
          esc(out.result.message) + (out.pointsAwarded ? ' <b>+' + ar(out.pointsAwarded) + ' نقاط</b>' : '');
        if (out.pointsAwarded && opts.onPoints) opts.onPoints(out.pointsAwarded, e);
      });
      review.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  }

  window.IBookEssayUI = { mount: mount };
})();
