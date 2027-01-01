/* قارئ كتب الوزارة داخل التطبيق: صفحات الكتاب فقط (PDF) بدون واجهة موقع الوزارة.
   يجلب الملف عبر /api/moe (وسيط مقيّد بمكتبة المناهج) ويرسمه بـ pdf.js محلياً. */
(function () {
  var LIB = null;
  function loadLib() {
    if (LIB) return LIB;
    LIB = import("/pdfjs/pdf.min.mjs").then(function (m) {
      m.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
      return m;
    });
    LIB.catch(function () { LIB = null; });
    return LIB;
  }
  var MOE = "https://home.moe.gov.om/", DIRP = { manaheg: "files/manaheg/", zawity: "files/zawity/", library: "images/library/file/" };
  /* رابط الملف نفسه عند الوزارة: للتحميل وللاحتياط إذا تعطل العرض داخل التطبيق (لا يستهلك من حساب التطبيق) */
  var CF = "https://manhaj-books.aumanalbalushi.workers.dev/";
  /* نسخة الكتب الخاصة بالتطبيق على GitHub (مجانية): تفتح الكتب دون الاعتماد على موقع الوزارة */
  /* الكتب موزعة على ٣ مستودعات (حد GitHub للمستودع الواحد)، والكتاب الأكبر من 90 ميجا محفوظ أجزاء متتالية تجميعها = الملف نفسه */
  var RAW = "https://raw.githubusercontent.com/aumanalbalushi-collab/";
  /* الجزء ١ عام على GitHub مباشرة، والجزآن ٢ و٣ خاصّان يُقرآن عبر وسيط Cloudflare (المفتاح عنده هو فقط) */
  var IDX = [RAW + "Ayman/books/index.json", CF + "?r=2&p=index.json", CF + "?r=3&p=index.json", RAW + "Ayman/zaudio/z/index.json"], bkIdx = null;
  function merge(list) {
    var o = { pages: {}, files: {} };
    list.forEach(function (ix, k) {
      if (!ix) return;
      for (var p in ix.pages || {}) o.pages[p] = ix.pages[p];
      for (var f in ix.files || {}) { var v = ix.files[f]; if (v && v.sha) o.files[f] = { n: v.n, parts: v.parts || null, b: k }; }
    });
    return o;
  }
  function loadIdx() {
    if (bkIdx) return Promise.resolve(bkIdx);
    var t = null; try { t = JSON.parse(localStorage.getItem("manhaj-bk3") || "null"); } catch (e) {}
    var p = Promise.all(IDX.map(function (b) {
      return fetch(b, { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    })).then(function (a) { var o = merge(a); bkIdx = o; try { localStorage.setItem("manhaj-bk3", JSON.stringify(o)); } catch (e) {} return o; });
    if (t && t.files) { bkIdx = t; p.catch(function () {}); return Promise.resolve(t); }
    var to = new Promise(function (r) { setTimeout(function () { r({ pages: {}, files: {} }); }, 6000); });
    return Promise.race([p, to]).catch(function () { return { pages: {}, files: {} }; });
  }
  window.pvLoadIdx = loadIdx;
  function ent(dir, f) { return (dir === "manaheg" || dir === "zawity") && bkIdx && bkIdx.files && bkIdx.files[f] || null; }
  function purl(e, f, i) {
    var sfx = e.parts ? "." + ("00" + i).slice(-3) : "";
    if (e.b === 3) return RAW + "Ayman/zaudio/z/" + encodeURIComponent(f);
    return e.b ? CF + "?r=" + (e.b + 1) + "&p=" + encodeURIComponent("m/" + f + sfx) : RAW + "Ayman/books/m/" + encodeURIComponent(f) + sfx;
  }
  function mirror(dir, f) { var e = ent(dir, f); return e ? purl(e, f, 0) : ""; }
  /* بايتات [begin,end) من نسختنا، عبر الأجزاء إن وُجدت */
  function rangeGet(e, f, begin, end) {
    var segs = [], P = e.parts || [e.n], off = 0;
    P.forEach(function (sz, i) {
      var a = Math.max(begin, off), b = Math.min(end, off + sz);
      if (a < b) segs.push(fetch(purl(e, f, i), { headers: { Range: "bytes=" + (a - off) + "-" + (b - off - 1) } })
        .then(function (r) { if (r.status !== 206) throw 0; return r.arrayBuffer(); }));
      off += sz;
    });
    return Promise.all(segs).then(function (bufs) {
      var out = new Uint8Array(end - begin), o = 0;
      bufs.forEach(function (x) { out.set(new Uint8Array(x), o); o += x.byteLength; });
      if (o !== end - begin) throw 0;
      return out;
    });
  }
  function wholeGet(e, f) {
    var P = e.parts || [e.n];
    return Promise.all(P.map(function (sz, i) { return fetch(purl(e, f, i)).then(function (r) { if (!r.ok) throw 0; return r.blob(); }); }))
      .then(function (bs) { var b = new Blob(bs, { type: "application/pdf" }); if (b.size !== e.n) throw 0; return b; });
  }
  function direct(dir, f) { return MOE + (DIRP[dir] || DIRP.manaheg) + encodeURIComponent(f); }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }

  /* ===== تحميل حقيقي للملف داخل التطبيق: يُجمَّع من أجزاء الوسيط ويُحفظ على الجهاز باسم واضح ===== */
  var SAVE_MAX = 25 * 1048576; /* الملفات الأكبر (بعض الكتب) تُفتح من رابط الوزارة لتُحفظ منه، حفاظاً على حدود الوسيط المجاني */
  function isIOS() { return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }
  function safeName(t) { return (String(t || "ملف").replace(/[\\/:*?"<>|#%]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 90) || "ملف") + ".pdf"; }
  window.pvSave = function (dir, f, title, btn) {
    if (!f) return;
    var link = direct(dir, f);
    if (btn && btn.__busy) return;
    if (navigator.onLine === false) { alert("التحميل يحتاج اتصالاً بالإنترنت."); return; }
    var lab = btn ? btn.innerHTML : "", qs = "?d=" + dir + "&f=" + encodeURIComponent(f), bases = [CF + qs, "/api/moe" + qs], bi = 0;
    function say(t) { if (btn) btn.textContent = t; }
    function done() { if (btn) { btn.__busy = 0; btn.innerHTML = lab; } }
    function openLink() { done(); var w = null; try { w = window.open(link, "_blank", "noopener"); } catch (e) {} if (!w) location.href = link; }
    if (btn) btn.__busy = 1;
    say("جارٍ التجهيز…");
    function deliver(blob) {
      var name = safeName(title), file = null;
      try { file = new File([blob], name, { type: "application/pdf" }); } catch (e) {}
      if (isIOS() && file && navigator.canShare && navigator.canShare({ files: [file] })) {
        done();
        return navigator.share({ files: [file], title: name }).catch(function () {});
      }
      var u = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
      done(); if (window.toast) toast("تم تحميل الملف على جهازك");
    }
    loadIdx().then(function () {
      var e = ent(dir, f); if (!e) throw 0;
      say("جارٍ التحميل…");
      return wholeGet(e, f).then(deliver);
    }).catch(viaProxy);
    function viaProxy() {
    function size() {
      return fetch(bases[bi] + "&sz=1").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (o) { return o.size; })
        .catch(function (e) { if (bi < 1) { bi = 1; return size(); } throw e; });
    }
    size().then(function (n) {
      if (!(n > 0)) throw 0;
      if (n > SAVE_MAX) { openLink(); return; }
      var CH = 262144, N = Math.ceil(n / CH), parts = new Array(N), next = 0, got = 0;
      function one(c) {
        return fetch(bases[bi] + "&c=" + c).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
          .catch(function (e) { if (bi < 1) { bi = 1; return one(c); } throw e; })
          .then(function (b) { parts[c] = b; got++; say("جارٍ التحميل " + ar(Math.round(got / N * 100)) + "٪"); });
      }
      function worker() { if (next >= N) return Promise.resolve(); var c = next++; return one(c).then(worker); }
      return Promise.all([worker(), worker(), worker(), worker()]).then(function () {
        return deliver(new Blob(parts, { type: "application/pdf" }));
      });
    }).catch(openLink);
    }
  };
  /* يحوّل أي رابط «تحميل» يحمل data-pvd/data-pvf إلى تحميل داخل التطبيق */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-pvf]"); if (!a) return;
    e.preventDefault(); window.pvSave(a.getAttribute("data-pvd") || "manaheg", a.getAttribute("data-pvf"), a.getAttribute("data-pvn"), a);
  });

  /* ===== الكتاب التفاعلي لكتب الوزارة (العلوم وغيرها): مصطلحات وأسئلة من الكتاب نفسه لكل صفحة ===== */
  var SXI = null, SXD = {};
  window.__SX_BOOK = function (f, o) { SXD[f] = o; };
  function sxIndex() {
    if (SXI) return SXI;
    SXI = new Promise(function (ok) {
      if (window.__SX_INDEX) return ok(window.__SX_INDEX);
      var sc = document.createElement("script"); sc.src = "/sx/index.js";
      sc.onload = function () { ok(window.__SX_INDEX || {}); }; sc.onerror = function () { SXI = null; ok({}); };
      document.head.appendChild(sc);
    });
    return SXI;
  }
  function loadSX(f) {
    var k = String(f).replace(/\.pdf$/i, "");
    return sxIndex().then(function (ix) {
      if (!ix[k]) return null; if (SXD[k]) return SXD[k];
      return new Promise(function (ok) {
        var sc = document.createElement("script"); sc.src = "/sx/" + k + ".js?v=" + ix[k];
        sc.onload = function () { ok(SXD[k] || null); }; sc.onerror = function () { ok(null); };
        document.head.appendChild(sc);
      });
    });
  }
  /* محاكاة العلوم: تُحمَّل عند أول تجربة فقط (وتبقى في ذاكرة التطبيق بلا نت) */
  var SIMT = { react: 1, bal: 1, states: 1, circ: 1, calc: 1, ph: 1, match: 1, motion: 1 }, SIMP = null;
  function loadSim() {
    if (window.__SIM) return Promise.resolve(window.__SIM);
    if (SIMP) return SIMP;
    SIMP = new Promise(function (ok) { var sc = document.createElement("script"); sc.src = "/sim.js?v=2"; sc.onload = function () { ok(window.__SIM || null); }; sc.onerror = function () { SIMP = null; ok(null); }; document.head.appendChild(sc); });
    return SIMP;
  }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function sxStore(k) { try { return JSON.parse(localStorage.getItem("sx:" + k) || "{}") || {}; } catch (e) { return {}; } }
  function sxSave(k, o) { try { localStorage.setItem("sx:" + k, JSON.stringify(o)); } catch (e) {} }
  function addPins(R, slot, n, onFS) {
    R.forEach(function (r) {
      var b = document.createElement("button"); b.type = "button"; b.className = "pv-pin";
      b.style.left = r[0] + "%"; b.style.top = r[1] + "%"; b.setAttribute("aria-label", "كبّر الشكل"); b.textContent = "⤢";
      b.onclick = function (e) { e.stopPropagation(); onFS(n, [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2]); };
      slot.appendChild(b);
    });
  }
  /* يكتشف صور وأشكال الصفحة نفسها من ملف الكتاب ويضع عليها زرّ تكبير (لكل الكتب بلا بيانات إضافية) */
  function autoPins(pg, vp0, slot, n, onFS) {
    if (!LIB || slot.__pins) return;
    LIB.then(function (lib) {
      var O = lib.OPS; return pg.getOperatorList().then(function (ol) {
        if (slot.__pins || !slot.querySelector("canvas")) return;
        var st = [], m = [1, 0, 0, 1, 0, 0], R = [], W = vp0.width, H = vp0.height;
        function mul(a, b) { return [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]; }
        for (var i = 0; i < ol.fnArray.length; i++) {
          var f = ol.fnArray[i], a = ol.argsArray[i];
          if (f === O.save) st.push(m); else if (f === O.restore) m = st.pop() || m;
          else if (f === O.transform) m = mul(m, a);
          else if (f === O.paintFormXObjectBegin) { st.push(m); if (a && a[0]) m = mul(m, a[0]); }
          else if (f === O.paintFormXObjectEnd) m = st.pop() || m;
          else if (f === O.paintImageXObject || f === O.paintInlineImageXObject) {
            var xs = [], ys = [];
            [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (p) {
              var v = vp0.convertToViewportPoint(m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]); xs.push(v[0]); ys.push(v[1]);
            });
            var r = [Math.max(0, Math.min.apply(0, xs) / W * 100), Math.max(0, Math.min.apply(0, ys) / H * 100), Math.min(100, Math.max.apply(0, xs) / W * 100), Math.min(100, Math.max.apply(0, ys) / H * 100)];
            var w = r[2] - r[0], h = r[3] - r[1];
            if (w >= 12 && h >= 6 && w * h >= 250 && w * h < 7000) R.push(r);
          }
        }
        for (var k = 0; k < R.length; k++) for (var j = k + 1; j < R.length; j++) {
          var A = R[k], B = R[j];
          if (A[0] < B[2] + 1 && B[0] < A[2] + 1 && A[1] < B[3] + 1 && B[1] < A[3] + 1) { R[k] = [Math.min(A[0], B[0]), Math.min(A[1], B[1]), Math.max(A[2], B[2]), Math.max(A[3], B[3])]; R.splice(j, 1); j = k; }
        }
        R = R.filter(function (r) { return (r[2] - r[0]) * (r[3] - r[1]) < 7000; }).slice(0, 6);
        if (R.length && !slot.__pins) { slot.__pins = 1; addPins(R, slot, n, onFS); }
      });
    }).catch(function () {});
  }
  /* شريط تحت الصفحة: مصطلحات الصفحة + أسئلتها؛ ودبابيس على الأشكال تفتحها مكبّرة */
  function quizPool(sx, n) {
    var out = [], seen = {}, P = sx.p || {}, keys = Object.keys(P).map(Number).sort(function (a, b) { return a - b; });
    var i0 = keys.indexOf(n); if (i0 < 0) return out;
    function addPg(k) {
      var pd = P[k]; if (!pd) return;
      (pd.q || []).forEach(function (q) { if (!seen[q.q]) { seen[q.q] = 1; out.push(q); } });
      (pd.x || []).forEach(function (x) { if (x.q && x.q.q && !seen[x.q.q]) { seen[x.q.q] = 1; out.push(x.q); } });
    }
    addPg(keys[i0]);
    for (var d = 1; out.length < 10 && d < keys.length; d++) { if (keys[i0 + d] != null) addPg(keys[i0 + d]); if (out.length < 10 && keys[i0 - d] != null) addPg(keys[i0 - d]); }
    return out.slice(0, 10);
  }
  function runQuiz(pool) {
    var c = document.querySelector(".px-card");
    if (!c) { c = document.createElement("div"); c.className = "px-card"; c.setAttribute("role", "dialog"); document.body.appendChild(c); }
    c.classList.remove("sim");
    var k = 0, ok = 0;
    function close() { c.remove(); }
    function step() {
      if (k >= pool.length) {
        c.innerHTML = '<button type="button" class="px-x" aria-label="إغلاق">×</button><div class="px-done"><div class="big">' + (ok === pool.length ? "🏆" : "🎉") + "</div><h4>نتيجتك " + ar(ok) + " من " + ar(pool.length) + '</h4><p class="px-m">' + (ok === pool.length ? "ممتاز، أتقنت هذا الجزء." : "راجع صفحات هذا الجزء ثم أعد الاختبار.") + '</p><div class="px-nv"><button type="button" class="btn sm" data-r>أعد الاختبار</button></div></div>';
        c.querySelector(".px-x").onclick = close; c.querySelector("[data-r]").onclick = function () { k = 0; ok = 0; step(); };
        return;
      }
      var q = pool[k], ops = shuf(q.o.map(function (t, j) { return [t, j === 0]; }));
      c.innerHTML = '<button type="button" class="px-x" aria-label="إغلاق">×</button><h4>اختبر فهمك</h4><small class="px-m">' + ar(k + 1) + " من " + ar(pool.length) + "</small><p>" + esc(q.q) + '</p><div class="px-o">' + ops.map(function (x) { return '<button type="button" data-ok="' + (x[1] ? 1 : 0) + '">' + esc(x[0]) + "</button>"; }).join("") + '</div><div class="px-why" hidden></div><div class="px-nv" hidden><button type="button" class="btn sm" data-n>' + (k < pool.length - 1 ? "التالي" : "النتيجة") + "</button></div>";
      c.querySelector(".px-x").onclick = close;
      c.querySelectorAll("[data-ok]").forEach(function (b) {
        b.onclick = function () {
          var good = b.getAttribute("data-ok") === "1";
          c.querySelectorAll("[data-ok]").forEach(function (y) { y.disabled = true; if (y.getAttribute("data-ok") === "1") y.classList.add("ok"); });
          if (good) { ok++; if (window.dayT) try { dayT("q", 10); if (window.save) save(); } catch (e) {} } else b.classList.add("no");
          var w = c.querySelector(".px-why"); w.hidden = false; w.textContent = q.ex || ("الإجابة الصحيحة: " + q.o[0]);
          c.querySelector(".px-nv").hidden = false;
        };
      });
      c.querySelector("[data-n]").onclick = function () { k++; step(); };
    }
    step();
  }
  /* أشكال الكتاب ثلاثية الأبعاد: زر على الشكل نفسه يفتح محاكاة بخطوات (fig3d.js يُحمَّل عند الضغط) */
  var FIG3 = { "ict-g12-cls12-mathadvancestd-p1": { "21": [{ id: "radian", x: 30, y: 40, t: "جرّب: ما هو الراديان؟" }], "22": [{ id: "radian", x: 30, y: 30, t: "جرّب: ما هو الراديان؟" }], "25": [{ id: "arc", x: 30, y: 40, t: "جرّب: طول القوس" }], "26": [{ id: "arc", x: 30, y: 30, t: "جرّب: طول القوس" }], "29": [{ id: "sector", x: 30, y: 40, t: "جرّب: مساحة القطاع الدائري" }], "30": [{ id: "sector", x: 30, y: 30, t: "جرّب: مساحة القطاع الدائري" }], "55": [{ id: "sincos", x: 30, y: 60, t: "جرّب: منحنى الجيب وجيب التمام" }], "56": [{ id: "sincos", x: 30, y: 30, t: "جرّب: منحنى الجيب وجيب التمام" }], "98": [{ id: "limit", x: 30, y: 45, t: "جرّب: نهاية الدالة عند نقطة" }], "99": [{ id: "limit", x: 30, y: 30, t: "جرّب: نهاية الدالة عند نقطة" }], "140": [{ id: "chord", x: 30, y: 45, t: "جرّب: من ميل الوتر إلى ميل المماس" }], "141": [{ id: "chord", x: 30, y: 30, t: "جرّب: من ميل الوتر إلى ميل المماس" }], "160": [{ id: "tn", x: 30, y: 45, t: "جرّب: المماس والعمودي" }], "169": [{ id: "stat", x: 30, y: 45, t: "جرّب: النقاط الحرجة" }], "170": [{ id: "stat", x: 30, y: 30, t: "جرّب: النقاط الحرجة" }], "44": [{ id: "ref", x: 30, y: 45, t: "جرّب: زاوية الأساس" }], "45": [{ id: "ref", x: 30, y: 30, t: "جرّب: زاوية الأساس" }], "165": [{ id: "incdec", x: 30, y: 45, t: "جرّب: الدوال المتزايدة والمتناقصة" }], "166": [{ id: "incdec", x: 30, y: 30, t: "جرّب: الدوال المتزايدة والمتناقصة" }] },
    "ict-g12-cls12-mathbasicstd-p1": { "21": [{ id: "expe", x: 30, y: 45, t: "جرّب: الدالة الأسية للأساس هـ" }], "24": [{ id: "expe", x: 30, y: 30, t: "جرّب: الدالة الأسية للأساس هـ" }], "46": [{ id: "tangent", x: 30, y: 45, t: "جرّب: ميل المماس على ص = س²" }], "47": [{ id: "tangent", x: 30, y: 60, t: "جرّب: ميل المماس على ص = س²" }] },
    "ict-g11-cls11-phys-p1": { "71": [{ id: "brake", x: 30, y: 60, t: "جرّب: دراجة تتوقف قبل الجدار" }], "78": [{ id: "gtimer", x: 30, y: 35, t: "جرّب: قياس g بالمؤقت الإلكتروني" }], "83": [{ id: "throwup", x: 30, y: 30, t: "جرّب: حجر يُقذف إلى أعلى" }], "97": [{ id: "fma", x: 30, y: 35, t: "جرّب: القوة والكتلة والتسارع" }] },
    "ict-g12-cls12-scistd-p1": { "33": [{ id: "mag", x: 30, y: 50, t: "جرّب: الطول الحقيقي من صورة مجهرية" }], "43": [{ id: "sav", x: 30, y: 75, t: "جرّب: نسبة مساحة السطح إلى الحجم" }], "63": [{ id: "wpot", x: 30, y: 22, t: "جرّب: اتجاه حركة الماء" }, { id: "kup", x: 30, y: 70, t: "جرّب: النقل النشط والسيانيد" }], "72": [{ id: "chrom", x: 30, y: 40, t: "جرّب: الكروماتوجرافيا" }], "73": [{ id: "chrom", x: 30, y: 30, t: "جرّب: الكروماتوجرافيا" }], "75": [{ id: "photom", x: 30, y: 25, t: "جرّب: مقياس التمثيل الضوئي" }], "79": [{ id: "engel", x: 30, y: 70, t: "جرّب: تجربة إنجلمان" }], "101": [{ id: "aciddep", x: 30, y: 25, t: "جرّب: الترسيب الحمضي" }] },
    "ict-g12-cls12-bio-p1": { "24": [{ id: "pair", x: 30, y: 45, t: "جرّب: ازدواج القواعد في DNA" }], "30": [{ id: "trans", x: 30, y: 60, t: "جرّب: النسخ إلى mRNA" }], "172": [{ id: "axon", x: 30, y: 45, t: "جرّب: جهد الراحة وجهد الفعل" }], "173": [{ id: "axon", x: 30, y: 55, t: "جرّب: جهد الراحة وجهد الفعل" }], "57": [{ id: "cross", x: 30, y: 60, t: "جرّب: مربع بانيت" }], "97": [{ id: "pcr", x: 30, y: 30, t: "جرّب: تفاعل PCR" }], "98": [{ id: "gel", x: 30, y: 50, t: "جرّب: الفصل الكهربائي الهلامي" }], "144": [{ id: "glu", x: 30, y: 70, t: "جرّب: فحص الجلوكوز" }], "145": [{ id: "glu", x: 30, y: 45, t: "جرّب: فحص الجلوكوز" }] },
    "ict-g12-cls12-phys-p1": {
    "25": [{ id: "grav", x: 70, y: 62, t: "جرّب: ابتعد عن الكوكب وراقب g" }], "35": [{ id: "orbit", x: 55, y: 30, t: "جرّب: ضع قمرًا صناعيًا ثابتًا" }],
    "49": [{ id: "plates", x: 40, y: 70, t: "جرّب: المجال بين لوحين" }], "52": [{ id: "beam", x: 30, y: 58, t: "جرّب: وجّه حزمة الإلكترونات" }], "55": [{ id: "coul", x: 30, y: 72, t: "جرّب: استقصِ قانون كولوم" }],
    "84": [{ id: "res", x: 50, y: 62, t: "جرّب: الطول والمقطع والمقاومة" }], "88": [{ id: "kir", x: 30, y: 60, t: "جرّب: قانونا كيرشوف" }], "90": [{ id: "kir", x: 25, y: 30, t: "جرّب: قانونا كيرشوف" }],
    "94": [{ id: "emf", x: 30, y: 25, t: "جرّب: القوة الدافعة والمقاومة الداخلية" }], "98": [{ id: "div", x: 30, y: 55, t: "جرّب: مجزّئ الجهد الكهربائي" }],
    "121": [{ id: "capq", x: 30, y: 40, t: "جرّب: اشحن المكثف" }], "124": [{ id: "capw", x: 30, y: 45, t: "جرّب: الطاقة المخزّنة في مكثف" }], "125": [{ id: "capc", x: 30, y: 70, t: "جرّب: وصّل المكثفين" }], "128": [{ id: "capc", x: 30, y: 40, t: "جرّب: وصّل المكثفين" }],
    "134": [{ id: "capd", x: 30, y: 20, t: "جرّب: فرّغ المكثف" }],
    "149": [{ id: "magf", x: 30, y: 25, t: "جرّب: القوة على سلك في مجال مغناطيسي" }], "152": [{ id: "motor", x: 30, y: 45, t: "جرّب: محرك كهربائي بسيط" }],
    "161": [{ id: "flux", x: 30, y: 45, t: "جرّب: الفيض المغناطيسي" }], "163": [{ id: "fara", x: 30, y: 40, t: "جرّب: قانون فاراداي" }] },
  "ict-g12-cls12-chem-p1": {
    "23": [{ id: "prot", x: 50, y: 82, t: "جرّب: من يمنح البروتون؟" }], "24": [{ id: "prot", x: 50, y: 33, t: "جرّب: من يمنح البروتون؟" }],
    "32": [{ id: "ph", x: 24, y: 20, t: "جرّب: قِس pH بنفسك" }], "40": [{ id: "titr", x: 25, y: 48, t: "جرّب المعايرة بنفسك" }],
    "46": [{ id: "agcl", x: 50, y: 70, t: "جرّب: محلول AgCl المشبع" }], "54": [{ id: "buf", x: 50, y: 25, t: "جرّب: المحلول المنظم" }],
    "70": [{ id: "galv", x: 50, y: 57, t: "جرّب: ابنِ خلية جلفانية" }], "73": [{ id: "she", x: 50, y: 62, t: "جرّب: قِس جهد القطب القياسي" }],
    "83": [{ id: "metal", x: 50, y: 22, t: "جرّب: هل يحدث التفاعل؟" }], "85": [{ id: "halo", x: 30, y: 20, t: "جرّب: إحلال الهالوجينات" }],
    "88": [{ id: "conc", x: 50, y: 45, t: "جرّب: غيّر التركيز وراقب الجهد" }], "94": [{ id: "elec", x: 70, y: 22, t: "جرّب: حلّل المصهور كهربائيًا" }],
    "101": [{ id: "avog", x: 30, y: 60, t: "جرّب: احسب ثابت أفوجادرو" }],
    "119": [{ id: "born", x: 50, y: 20, t: "جرّب: ابنِ حلقة بورن-هابر" }], "126": [{ id: "cal", x: 28, y: 30, t: "جرّب: قِس التغير في درجة الحرارة" }],
    "142": [{ id: "iodo", x: 30, y: 60, t: "جرّب: اختبار اليودوفورم" }], "144": [{ id: "ald", x: 30, y: 58, t: "جرّب: ألدهيد أم كيتون؟" }], "145": [{ id: "ald", x: 30, y: 22, t: "جرّب: ألدهيد أم كيتون؟" }],
    "149": [{ id: "etoh", x: 30, y: 62, t: "جرّب: تفاعلات الإيثانول" }], "150": [{ id: "etoh", x: 30, y: 60, t: "جرّب: تفاعلات الإيثانول" }], "151": [{ id: "etoh", x: 30, y: 62, t: "جرّب: تفاعلات الإيثانول" }], "153": [{ id: "cr", x: 60, y: 22, t: "جرّب: صنّف الكحول بالأكسدة" }], "155": [{ id: "dist", x: 50, y: 30, t: "جرّب: تقطير أم تسخين مرتد؟" }],
    "124": [{ id: "hyd", x: 50, y: 82, t: "جرّب: أذب المركب الأيوني بنفسك" }] } }, F3P = null;
  var FIG3OFF = { "ict-g12-cls12-phys-p1": -1, "ict-g12-cls12-chem-p1": -2, "ict-g12-cls12-bio-p1": 0, "ict-g12-cls12-scistd-p1": -2, "ict-g11-cls11-phys-p1": -2, "ict-g12-cls12-mathbasicstd-p1": 1, "ict-g12-cls12-mathadvancestd-p1": -1 };
  window.__F3LIST = function (stem) { var m = FIG3[stem], seen = {}, out = []; if (!m) return out;
    Object.keys(m).sort(function (a, b) { return a - b; }).forEach(function (pg) { m[pg].forEach(function (l) { if (seen[l.id]) return; seen[l.id] = 1; out.push({ id: l.id, t: l.t.replace(/^جرّب: /, ""), p: +pg + (FIG3OFF[stem] || 0) }); }); });
    return out; };
  window.__openLab = function (id) { return loadF3().then(function (F) { if (F) F.open(id); }); };
  function loadF3() {
    if (window.__FIG3D) return Promise.resolve(window.__FIG3D);
    if (!F3P) F3P = new Promise(function (ok) { var sc = document.createElement("script"); sc.src = "/fig3d.js?v=1"; sc.onload = function () { ok(window.__FIG3D || null); }; sc.onerror = function () { F3P = null; ok(null); }; document.head.appendChild(sc); });
    return F3P;
  }
  function figBtns(key, n, slot) {
    var L = FIG3[key] && FIG3[key][n]; if (!L || slot.__f3) return; slot.__f3 = 1;
    var lay = document.createElement("div"); lay.className = "px-l"; lay.style.zIndex = "4"; slot.appendChild(lay);
    L.forEach(function (f) {
      var b = document.createElement("button"); b.type = "button"; b.className = "f3-btn";
      b.style.left = f.x + "%"; b.style.top = f.y + "%"; b.innerHTML = '<span>▶</span>' + f.t;
      b.onclick = function (e) { e.stopPropagation(); b.disabled = true; loadF3().then(function (M) { b.disabled = false; if (M) M.open(f.id); else alert("تعذّر تحميل الشكل"); }); };
      lay.appendChild(b);
    });
  }
  function decorate(sx, key, n, slot, doc, onFS) {
    figBtns(key, n, slot);
    var pd = sx.p && sx.p[n]; if (!pd || slot.__sx) return; slot.__sx = 1;
    if (pd.f && pd.f.length && !slot.__pins) { slot.__pins = 1; addPins(pd.f, slot, n, onFS); }
    var K = pd.k || [], Q = pd.q || [], X = (pd.x || []);
    /* عناصر الصفحة بنفس أسلوب كتاب الدراسات: مصطلح يُكشف، سؤال على النص، نشاط تصنيف/ترتيب */
    var it = [];
    /* التجارب أولاً (هي ما يعلن عنه شريط الصفحة)، ثم المصطلحات والأسئلة والأنشطة */
    X.forEach(function (o, i) { if (SIMT[o.t]) it.push({ t: o.t, id: "x" + i, o: o }); });
    K.forEach(function (t, i) { it.push({ t: "r", id: "k" + i, ti: t[0], tx: t[1], b: t[2] }); });
    Q.forEach(function (q, i) { it.push({ t: "q", id: "q" + i, q: q, p: q.p }); });
    X.forEach(function (o, i) { if (!SIMT[o.t]) it.push({ t: o.t, id: "x" + i, o: o }); });
    if (!it.length) return;
    function st() { return sxStore(key); }
    function done(o) { return !!st()[n + "." + o.id]; }
    function mark(o, pts) { var s2 = st(), id = n + "." + o.id; if (s2[id]) return; s2[id] = 1; sxSave(key, s2); if (pts && window.dayT) { try { dayT("q", pts); if (window.save) save(); } catch (e) {} } upd(); }
    var lay = document.createElement("div"); lay.className = "px-l"; slot.appendChild(lay);
    it.forEach(function (o, i) {
      var el;
      if (o.t === "r" && o.b) {
        el = document.createElement("button"); el.type = "button"; el.className = "px-rv" + (done(o) ? " open" : "");
        el.style.left = o.b[0] + "%"; el.style.top = o.b[1] + "%"; el.style.width = (o.b[2] - o.b[0]) + "%"; el.style.height = Math.max(2.2, o.b[3] - o.b[1]) + "%";
        el.textContent = done(o) ? "" : "👁 فكّر ثم اكشف";
        el.onclick = function (e) { e.stopPropagation(); if (!el.classList.contains("open")) { el.classList.add("open"); el.textContent = ""; mark(o, 2); } show(i); };
      } else if (o.t === "q" && o.p) {
        el = document.createElement("button"); el.type = "button"; el.className = "px-hs" + (done(o) ? " ok" : "");
        el.style.left = o.p[0] + "%"; el.style.top = o.p[1] + "%"; el.textContent = "؟"; el.setAttribute("aria-label", "سؤال على هذا النص");
        el.onclick = function (e) { e.stopPropagation(); show(i); };
      }
      if (el) { o.el = el; lay.appendChild(el); }
    });
    var bar = document.createElement("div"); bar.className = "pv-sx";
    bar.innerHTML = '<button type="button" class="px-bar"></button>';
    slot.parentNode.insertBefore(bar, slot.nextSibling);
    var bb = bar.querySelector(".px-bar");
    /* مثل كتاب الدراسات: «اختبر فهمك» بأسئلة من هذه الصفحة وما حولها في الكتاب نفسه */
    var pool = quizPool(sx, n);
    if (pool.length >= 3) {
      var qb = document.createElement("button"); qb.type = "button"; qb.className = "px-bar px-qz";
      qb.innerHTML = '<b>✨</b>اختبر فهمك: ' + ar(pool.length) + " أسئلة من الكتاب، بتصحيح فوري";
      qb.onclick = function () { runQuiz(pool); };
      bar.appendChild(qb);
    }
    function upd() {
      var left = it.filter(function (o) { return !done(o); }).length;
      var nsim = it.filter(function (o) { return SIMT[o.t] && !done(o); }).length;
      bb.innerHTML = left ? '<b>' + ar(left) + '</b>' + (nsim ? '🧪 جرّب تجربة الصفحة، ثم المصطلحات والأسئلة' : 'استكشف الصفحة: مصطلحات وأسئلة وأنشطة من الكتاب') : '<b>✓</b>أنجزت تفاعلات هذه الصفحة';
      bb.classList.toggle("all", !left);
      it.forEach(function (o) { if (o.el && o.t === "q") o.el.classList.toggle("ok", done(o)); if (o.el && o.t === "r" && done(o)) { o.el.classList.add("open"); o.el.textContent = ""; } });
    }
    upd();
    bb.onclick = function () { var k = 0; for (var j = 0; j < it.length; j++) if (!done(it[j])) { k = j; break; } show(k); };
    function nav(i) {
      return '<div class="px-nv">' + (i > 0 ? '<button type="button" class="btn ghost sm" data-g="' + (i - 1) + '">السابق</button>' : "") +
        (i < it.length - 1 ? '<button type="button" class="btn sm" data-g="' + (i + 1) + '">التالي</button>' : '<button type="button" class="btn sm" data-x>تم</button>') +
        "<small>" + ar(i + 1) + " من " + ar(it.length) + "</small></div>";
    }
    function show(i) {
      var o = it[i], c = document.querySelector(".px-card");
      if (!c) { c = document.createElement("div"); c.className = "px-card"; c.setAttribute("role", "dialog"); document.body.appendChild(c); }
      if (o.el && o.el.scrollIntoView) try { o.el.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {}
      var h = '<button type="button" class="px-x" aria-label="إغلاق" data-x>×</button>';
      if (o.t === "r") {
        h += '<h4>' + esc(o.ti) + '</h4>' + (done(o) ? '<p>' + esc(o.tx) + '</p>' : '<p class="px-m">فكّر في معنى المصطلح أولاً، ثم اكشف.</p><button type="button" class="btn sm" data-rv>اكشف التعريف</button>');
      } else if (o.t === "q") {
        var q = o.q, ops = shuf(q.o.map(function (t, j) { return [t, j === 0]; }));
        h += '<h4>سؤال على هذا النص</h4><p>' + esc(q.q) + '</p><div class="px-o">' + ops.map(function (x) { return '<button type="button" data-ok="' + (x[1] ? 1 : 0) + '">' + esc(x[0]) + "</button>"; }).join("") + '</div><div class="px-why" hidden></div>';
      } else if (o.t === "s") {
        h += '<div data-act></div>';
      } else if (o.t === "o") {
        h += '<div data-act></div>';
      }
      if (SIMT[o.t]) h += '<div data-act></div>';
      c.innerHTML = h + nav(i);
      c.querySelectorAll("[data-x]").forEach(function (b) { b.onclick = function () { c.remove(); }; });
      c.querySelectorAll("[data-g]").forEach(function (b) { b.onclick = function () { show(+b.getAttribute("data-g")); }; });
      var rv = c.querySelector("[data-rv]");
      if (rv) rv.onclick = function () { if (o.el) { o.el.classList.add("open"); o.el.textContent = ""; } mark(o, 2); show(i); };
      if (o.t === "q") c.querySelectorAll(".px-o button").forEach(function (b) {
        b.onclick = function () {
          var ok = b.getAttribute("data-ok") === "1"; b.classList.add(ok ? "ok" : "no");
          if (!ok) { b.disabled = true; return; }
          c.querySelectorAll(".px-o button").forEach(function (x) { x.disabled = true; });
          var w = c.querySelector(".px-why"); w.hidden = false; w.textContent = o.q.ex ? o.q.ex : "الإجابة الصحيحة: " + b.textContent;
          if (!done(o)) { mark(o, 10); if (window.toast) try { toast("إجابة صحيحة! +١٠ نقاط"); } catch (e) {} }
        };
      });
      if (o.t === "s") sortAct(c.querySelector("[data-act]"), o, i);
      if (o.t === "o") ordAct(c.querySelector("[data-act]"), o, i);
      c.classList.toggle("sim", !!SIMT[o.t]);
      if (SIMT[o.t]) simAct(c.querySelector("[data-act]"), o);
    }
    function simAct(box, o) {
      box.innerHTML = '<p class="px-m">جارٍ تجهيز التجربة…</p>';
      loadSim().then(function (S) { if (!S) { box.innerHTML = '<p class="px-m">تعذّر تحميل التجربة.</p>'; return; } S.run(box, o.o, function (p) { mark(o, p || 0); }); });
    }
    function sortAct(box, o, i) {
      var A = o.o, k = 0, okc = 0, items = shuf(A.items);
      function step() {
        if (k >= items.length) { mark(o, 0); box.innerHTML = '<div class="px-done"><div class="big">🎉</div><h4>' + (okc === items.length ? "ممتاز! كل إجاباتك صحيحة" : "انتهى النشاط") + '</h4><p>أصبت ' + ar(okc) + " من " + ar(items.length) + "</p></div>"; return; }
        var x = items[k];
        box.innerHTML = '<h4>' + esc(A.ti) + '</h4><small class="px-m">' + ar(k + 1) + " من " + ar(items.length) + '</small><div class="px-it">' + esc(x[0]) + '</div><div class="px-bn">' + A.bins.map(function (t, j) { return '<button type="button" data-b="' + j + '">' + esc(t) + "</button>"; }).join("") + "</div>";
        box.querySelectorAll("[data-b]").forEach(function (b) {
          b.onclick = function () {
            var j = +b.getAttribute("data-b"); box.querySelectorAll("[data-b]").forEach(function (y) { y.disabled = true; });
            if (j === x[1]) { okc++; b.classList.add("ok"); if (window.dayT) try { dayT("q", 5); if (window.save) save(); } catch (e) {} } else { b.classList.add("no"); box.querySelector('[data-b="' + x[1] + '"]').classList.add("ok"); }
            setTimeout(function () { k++; step(); }, 850);
          };
        });
      }
      step();
    }
    function ordAct(box, o, i) {
      var A = o.o, got = [], sh = shuf(A.items);
      function step() {
        if (got.length === A.items.length) { mark(o, 10); box.innerHTML = '<div class="px-done"><div class="big">🎉</div><h4>رتّبتها صحيحاً</h4></div><ol class="px-ol">' + A.items.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ol>"; return; }
        box.innerHTML = '<h4>' + esc(A.ti) + '</h4><p class="px-m">اضغط على العناصر بالترتيب الصحيح.</p>' + (got.length ? '<ol class="px-ol">' + got.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ol>" : "") +
          '<div class="px-ch">' + sh.map(function (t, j) { return '<button type="button" data-j="' + j + '"' + (got.indexOf(t) > -1 ? ' class="used"' : "") + ">" + esc(t) + "</button>"; }).join("") + "</div>";
        box.querySelectorAll("[data-j]").forEach(function (b) {
          b.onclick = function () { var t = sh[+b.getAttribute("data-j")]; if (t === A.items[got.length]) { got.push(t); step(); } else { b.classList.add("no"); setTimeout(function () { b.classList.remove("no"); }, 500); } };
        });
      }
      step();
    }
  }

  /* ===== عرض الصفحة بملء الشاشة: تكبير الأشكال والصور والمعادلات بإصبعين أو ضغطتين ===== */
  function openFS(doc, n, onMove, focus) {
    var N = doc.numPages, z = 1, box = document.createElement("div");
    box.className = "pv-fs"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "عرض الصفحة مكبرة");
    box.innerHTML = '<div class="pv-fsbar"><button type="button" class="pv-fsb" data-x aria-label="إغلاق">✕</button><span class="pv-fsn"></span>' +
      '<span class="pv-fst"><button type="button" class="pv-fsb" data-z="-1" aria-label="تصغير">−</button><button type="button" class="pv-fsb" data-z="1" aria-label="تكبير">+</button>' +
      '<button type="button" class="pv-fsb" data-m="-1" aria-label="الصفحة السابقة">‹</button><button type="button" class="pv-fsb" data-m="1" aria-label="الصفحة التالية">›</button></span></div>' +
      '<div class="pv-fsc"><div class="pv-fsi"></div></div><div class="pv-fsh">قرّب بإصبعين أو اضغط مرتين على الشكل لتكبيره</div>';
    document.body.appendChild(box); document.documentElement.style.overflow = "hidden";
    var sc = box.querySelector(".pv-fsc"), inner = box.querySelector(".pv-fsi"), lab = box.querySelector(".pv-fsn"), tok = 0;
    function setZ(nz, cx, cy) {
      nz = Math.max(1, Math.min(4, nz)); if (nz === z) return;
      var r = sc.getBoundingClientRect(); cx = cx == null ? r.width / 2 : cx - r.left; cy = cy == null ? r.height / 2 : cy - r.top;
      var fx = (sc.scrollLeft + cx) / (inner.offsetWidth || 1), fy = (sc.scrollTop + cy) / (inner.offsetHeight || 1);
      z = nz; inner.style.width = (z * 100) + "%";
      sc.scrollLeft = fx * inner.offsetWidth - cx; sc.scrollTop = fy * inner.offsetHeight - cy;
    }
    function show(k) {
      n = Math.max(1, Math.min(N, k)); lab.textContent = "صفحة " + ar(n) + " من " + ar(N); var my = ++tok;
      inner.innerHTML = '<div class="pv-fsl">جارٍ التكبير…</div>'; z = 1; inner.style.width = "100%"; sc.scrollTop = 0;
      if (onMove) onMove(n);
      doc.getPage(n).then(function (pg) {
        if (my !== tok) return;
        var v0 = pg.getViewport({ scale: 1 }), want = Math.min(3200, Math.max(1600, (sc.clientWidth || 400) * Math.min(window.devicePixelRatio || 1, 2) * 2));
        var vp = pg.getViewport({ scale: want / v0.width }), c = document.createElement("canvas");
        c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
        return pg.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise.then(function () {
          if (my !== tok) return; inner.innerHTML = ""; inner.appendChild(c);
          if (focus) { var f0 = focus; focus = null; z = 2.5; inner.style.width = "250%";
            sc.scrollLeft = f0[0] / 100 * inner.offsetWidth - sc.clientWidth / 2; sc.scrollTop = f0[1] / 100 * inner.offsetHeight - sc.clientHeight / 2; }
        });
      }).catch(function () { if (my === tok) inner.innerHTML = '<div class="pv-fsl">تعذّر عرض الصفحة. أغلق وحاول مجدداً.</div>'; });
    }
    function close() { tok++; box.remove(); document.documentElement.style.overflow = ""; document.removeEventListener("keydown", key); }
    function key(e) { if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") show(n + 1); else if (e.key === "ArrowRight") show(n - 1); }
    document.addEventListener("keydown", key);
    box.querySelector("[data-x]").onclick = close;
    box.querySelectorAll("[data-z]").forEach(function (b) { b.onclick = function () { setZ(z + 0.75 * +b.getAttribute("data-z")); }; });
    box.querySelectorAll("[data-m]").forEach(function (b) { b.onclick = function () { show(n + +b.getAttribute("data-m")); }; });
    var lastT = 0, pd = 0, pz = 1;
    function dist(e) { var a = e.touches[0], b = e.touches[1]; return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); }
    sc.addEventListener("touchstart", function (e) { if (e.touches.length === 2) { pd = dist(e); pz = z; } }, { passive: true });
    sc.addEventListener("touchmove", function (e) {
      if (e.touches.length === 2 && pd) { e.preventDefault(); setZ(pz * dist(e) / pd, (e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2); }
    }, { passive: false });
    sc.addEventListener("touchend", function (e) {
      if (e.touches.length < 2) pd = 0;
      if (e.touches.length || e.changedTouches.length !== 1) return;
      var t = Date.now(), p = e.changedTouches[0];
      if (t - lastT < 320) { setZ(z > 1.2 ? 1 : 2.5, p.clientX, p.clientY); lastT = 0; } else lastT = t;
    }, { passive: true });
    sc.addEventListener("dblclick", function (e) { setZ(z > 1.2 ? 1 : 2.5, e.clientX, e.clientY); });
    show(n);
  }

  window.mountPdfViewer = function (root, opt) {
    var token = {}; root.__pdfTok = token;
    root.innerHTML =
      '<div class="pv-bar"><span class="pv-count" aria-live="polite">جارٍ الفتح…</span>' +
      '<div class="pv-tools"><button type="button" class="pv-btn" data-z="-1" aria-label="تصغير">−</button>' +
      '<button type="button" class="pv-btn" data-z="1" aria-label="تكبير">+</button>' +
      '<label class="pv-go">صفحة <input type="number" min="1" inputmode="numeric" aria-label="اذهب إلى صفحة"></label></div></div>' +
      '<div class="pv-hint">اضغط أي صفحة لعرضها بملء الشاشة وتكبير الأشكال والصور<span class="pv-res"></span></div>' +
      '<div class="pv-pages"><div class="card empty" role="status"><b>جارٍ تحميل الصفحات…</b><div class="skel" style="margin-top:12px"></div><div class="skel"></div></div></div>';
    var pagesEl = root.querySelector(".pv-pages"), countEl = root.querySelector(".pv-count");
    var zoom = 1, doc = null, ratio = 1.414, rendered = {}, io = null, cio = null, sx = null, sxKey = "";
    function fsAt(n, pt) { openFS(doc, n, seen, pt); }
    function deco(n) { if (!sx) return; var sl = pagesEl.querySelector('[data-p="' + n + '"]'); if (sl && sl.querySelector("canvas")) decorate(sx, sxKey, n, sl, doc, fsAt); }

    function fail() {
      if (root.__pdfTok !== token) return;
      /* إذا تعطل العرض داخل التطبيق (أو انتهى حد الخطة المجانية) يفتح الكتاب من رابط الوزارة تلقائياً كما كان */
      var to = opt.fileUrl || opt.fallback;
      if (to && navigator.onLine !== false && !opt.noAuto) {
        pagesEl.innerHTML = '<div class="card empty" role="status"><b>نفتحه من رابط الوزارة…</b></div>';
        countEl.textContent = "";
        setTimeout(function () { if (root.__pdfTok === token) location.href = to; }, 900);
        return;
      }
      pagesEl.innerHTML = '<div class="card empty" role="alert"><b>تعذّر العرض داخل التطبيق الآن.</b>' +
        '<p class="sub" style="margin:8px 0 0">تأكد من الاتصال ثم أعد المحاولة، أو حمّل الملف على جهازك.</p>' +
        '<div class="row" style="justify-content:center;margin-top:12px"><button class="btn" type="button" data-retry>إعادة المحاولة</button>' +
        (opt.fileUrl ? '<a class="btn ghost" href="' + opt.fileUrl + '" target="_blank" rel="noopener">فتح الملف</a>' :
          (opt.fallback ? '<a class="btn ghost" href="' + opt.fallback + '" target="_blank" rel="noopener">فتح الكتاب</a>' : "")) + "</div></div>";
      var r = pagesEl.querySelector("[data-retry]");
      if (r) r.onclick = function () { window.mountPdfViewer(root, opt); };
      countEl.textContent = "";
    }
    function renderPage(n) {
      if (rendered[n] || !doc) return;
      rendered[n] = 1;
      var slot = pagesEl.querySelector('[data-p="' + n + '"]');
      doc.getPage(n).then(function (pg) {
        if (root.__pdfTok !== token) return;
        var w = slot.clientWidth || pagesEl.clientWidth || 360;
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var vp0 = pg.getViewport({ scale: 1 });
        var vp = pg.getViewport({ scale: (w * dpr) / vp0.width });
        var c = document.createElement("canvas");
        c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
        c.setAttribute("aria-label", "صفحة " + ar(n));
        return pg.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise.then(function () {
          slot.style.aspectRatio = vp0.width + "/" + vp0.height;
          slot.innerHTML = ""; slot.__sx = 0; slot.__pins = 0; slot.appendChild(c); deco(n);
          setTimeout(function () { if (!(sx && sx.p && sx.p[n] && sx.p[n].f)) autoPins(pg, vp0, slot, n, fsAt); }, 400);
          /* روابط الكتاب نفسه (فيديوهات ومواقع وإحالات داخلية) تعمل بالضغط */
          return pg.getAnnotations({ intent: "display" }).then(function (an) {
            an.forEach(function (a) {
              if (a.subtype !== "Link" || !a.rect || !(a.url || a.dest)) return;
              var W = vp0.viewBox[2] - vp0.viewBox[0], H = vp0.viewBox[3] - vp0.viewBox[1];
              var x0 = Math.min(a.rect[0], a.rect[2]) - vp0.viewBox[0], x1 = Math.max(a.rect[0], a.rect[2]) - vp0.viewBox[0];
              var y0 = Math.min(a.rect[1], a.rect[3]) - vp0.viewBox[1], y1 = Math.max(a.rect[1], a.rect[3]) - vp0.viewBox[1];
              if (pg.rotate) return;
              var el = document.createElement("a"); el.className = "pv-lnk";
              el.style.left = (x0 / W * 100) + "%"; el.style.width = ((x1 - x0) / W * 100) + "%";
              el.style.top = ((H - y1) / H * 100) + "%"; el.style.height = ((y1 - y0) / H * 100) + "%";
              if (a.url && /^https?:\/\//i.test(a.url)) { el.href = a.url; el.target = "_blank"; el.rel = "noopener"; el.setAttribute("aria-label", "رابط في الكتاب"); }
              else if (a.dest) {
                el.href = "#"; el.setAttribute("aria-label", "انتقال داخل الكتاب");
                el.onclick = function (ev) {
                  ev.preventDefault(); ev.stopPropagation();
                  (typeof a.dest === "string" ? doc.getDestination(a.dest) : Promise.resolve(a.dest)).then(function (d) { return d && doc.getPageIndex(d[0]); })
                    .then(function (i) { if (i >= 0) jump(i + 1); }).catch(function () {});
                };
              } else return;
              el.addEventListener("click", function (ev) { ev.stopPropagation(); });
              slot.appendChild(el);
            });
          }).catch(function () {});
        });
      }).catch(function () { rendered[n] = 0; });
    }
    function layout() {
      var N = doc.numPages, h = "";
      for (var i = 1; i <= N; i++) h += '<div class="pv-page" data-p="' + i + '" style="aspect-ratio:1/' + ratio + '"><span>' + ar(i) + "</span></div>";
      pagesEl.innerHTML = '<div class="pv-inner" style="width:' + (zoom * 100) + '%">' + h + "</div>";
      rendered = {};
      if (io) io.disconnect();
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var n = +e.target.getAttribute("data-p");
          renderPage(n); if (n < N) renderPage(n + 1);
        });
      }, { root: null, rootMargin: "600px 0px" });
      if (cio) cio.disconnect();
      cio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var pn = +e.target.getAttribute("data-p");
          countEl.textContent = "صفحة " + ar(pn) + " من " + ar(N);
          clearTimeout(seenT); seenT = setTimeout(function () { if (root.__pdfTok === token) seen(pn); }, 1500);
        });
      }, { root: null, rootMargin: "-45% 0px -50% 0px" });
      pagesEl.querySelectorAll(".pv-page").forEach(function (el) { io.observe(el); cio.observe(el); });
    }
    root.querySelectorAll("[data-z]").forEach(function (b) {
      b.onclick = function () {
        if (!doc) return;
        zoom = Math.max(1, Math.min(3, zoom + 0.5 * +b.getAttribute("data-z")));
        layout();
      };
    });
    var go = root.querySelector(".pv-go input");
    function jump(n) {
      if (!doc) return;
      n = Math.max(1, Math.min(doc.numPages, n));
      var el = pagesEl.querySelector('[data-p="' + n + '"]');
      if (el) { var y = el.getBoundingClientRect().top + window.pageYOffset - 130; window.scrollTo({ top: y, behavior: "instant" }); }
    }
    go.onchange = function () { jump(parseInt(go.value, 10) || 1); };
    pagesEl.addEventListener("click", function (e) {
      var p = e.target.closest && e.target.closest(".pv-page"); if (!p || !doc || e.target.closest(".pv-lnk")) return;
      var n = +p.getAttribute("data-p"); openFS(doc, n, seen);
    });
    /* حفظ آخر صفحة لكل كتاب + نقاط هدف اليوم لكل صفحة جديدة */
    var KEY = opt.key ? "pv:" + opt.key : "", seenMap = {};
    try { if (KEY) seenMap = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { seenMap = {}; }
    function seen(n) {
      if (!KEY) return;
      seenMap.last = n; var s = seenMap.s || (seenMap.s = []);
      if (s.indexOf(n) < 0) { s.push(n); if (window.dayT) { try { dayT("pg", 2); if (window.save) save(); } catch (e) {} } }
      try { localStorage.setItem(KEY, JSON.stringify(seenMap)); } catch (e) {}
    }
    var seenT = 0;
    go.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); go.onchange(); go.blur(); } };

    var dir = opt.dir || "manaheg";
    (opt.file ? loadIdx().then(function () { return { f: opt.file }; }) : loadIdx().then(function (ix) {
      var f = opt.page && ix.pages && ix.pages[opt.page];
      if (f) return { f: f };
      return fetch("/api/moe?p=" + encodeURIComponent(opt.page)).then(function (r) { if (!r.ok) throw 0; return r.json(); });
    })).then(function (j) {
      var mu = mirror(dir, j.f);
      opt.fileUrl = mu || direct(dir, j.f);
      if (opt.onFile) opt.onFile(opt.fileUrl);
      sxKey = String(j.f).replace(/\.pdf$/i, "");
      loadSX(j.f).then(function (o) {
        if (!o || root.__pdfTok !== token) return; sx = o;
        if (opt.onSX) opt.onSX(o);
        for (var k in rendered) if (rendered[k]) deco(+k);
      });
      if (opt.dl) { opt.dl.href = opt.fileUrl; opt.dl.setAttribute("data-pvd", dir); opt.dl.setAttribute("data-pvf", j.f); opt.dl.setAttribute("data-pvn", opt.title || ""); opt.dl.style.display = ""; }
      /* القارئ الأساسي على Cloudflare المجاني؛ إذا تعطل نرجع لوسيط التطبيق (بسقفه الشهري) ثم لرابط الوزارة */
      if (mu) return loadLib().then(function (lib) { return viaMirror(lib, ent(dir, j.f), j.f); }).catch(function () { opt.fileUrl = direct(dir, j.f); return viaProxy(); });
      return viaProxy();
      /* من النسخة الخاصة: أجزاء بطلبات Range (حيث يسمح المتصفح)، وإلا الملف كاملاً تدريجياً */
      function viaMirror(lib, e, f) {
        var base = { rangeChunkSize: 262144, disableAutoFetch: true, isEvalSupported: false };
        return rangeGet(e, f, 0, Math.min(1024, e.n)).then(function () { return true; }, function () { return false; }).then(function (rg) {
          if (!rg) {
            if (!e.parts) return lib.getDocument(Object.assign({ url: purl(e, f, 0) }, base)).promise;
            return wholeGet(e, f).then(function (bl) { return bl.arrayBuffer(); }).then(function (ab) { return lib.getDocument(Object.assign({ data: new Uint8Array(ab) }, base)).promise; });
          }
          var tr = new lib.PDFDataRangeTransport(e.n, null);
          tr.requestDataRange = function (begin, end) {
            rangeGet(e, f, begin, end).then(function (u) { tr.onDataRange(begin, u); }).catch(function () { if (root.__pdfTok === token) fail(); });
          };
          return lib.getDocument(Object.assign({ range: tr, length: e.n, disableStream: true }, base)).promise;
        });
      }
      function viaProxy() {
      var qs = "?d=" + dir + "&f=" + encodeURIComponent(j.f), cf = CF + qs, vc = "/api/moe" + qs, q = cf;
      function getSize(base) { return fetch(base + "&sz=1").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (o) { return o.size; }); }
      return Promise.all([loadLib(), getSize(cf).catch(function () { q = vc; return j.size || getSize(vc); })]).then(function (a) {
        var lib = a[0], size = a[1], CH = 262144;
        if (!(size > 0)) throw 0;
        /* أجزاء ثابتة العنوان (٢٥٦ كيلوبايت) يحفظها المتصفح، فلا يُعاد تنزيل جزء سبق تنزيله */
        var tr = new lib.PDFDataRangeTransport(size, null);
        tr.requestDataRange = function (begin, end) {
          var a0 = Math.floor(begin / CH), a1 = Math.floor((end - 1) / CH), jobs = [];
          function part(c) {
            return fetch(q + "&c=" + c).then(function (r) { if (!r.ok) throw r.status; return r.arrayBuffer(); })
              .catch(function (e) { if (q === vc) throw e; q = vc; return part(c); });
          }
          for (var c = a0; c <= a1; c++) jobs.push(part(c));
          Promise.all(jobs).then(function (bufs) {
            var all = new Uint8Array(bufs.reduce(function (n, b) { return n + b.byteLength; }, 0)), o = 0;
            bufs.forEach(function (b) { all.set(new Uint8Array(b), o); o += b.byteLength; });
            var st = begin - a0 * CH;
            tr.onDataRange(begin, all.slice(st, st + (end - begin)));
          }).catch(function () { if (root.__pdfTok === token) fail(); });
        };
        return lib.getDocument({ range: tr, length: size, rangeChunkSize: CH,
          disableAutoFetch: true, disableStream: true, isEvalSupported: false }).promise;
      });
      }
    }).then(function (d) {
      if (root.__pdfTok !== token) return;
      doc = d;
      return d.getPage(1).then(function (p) {
        var v = p.getViewport({ scale: 1 }); ratio = v.height / v.width;
        go.max = d.numPages;
        countEl.textContent = "صفحة ١ من " + ar(d.numPages);
        layout();
        var last = +seenMap.last || 0, rs = root.querySelector(".pv-res");
        if (rs && last > 1 && last <= d.numPages) {
          rs.innerHTML = ' <button type="button" class="pv-cont">تابع من صفحة ' + ar(last) + "</button>";
          rs.querySelector("button").onclick = function () { jump(last); rs.innerHTML = ""; };
        }
      });
    }).catch(fail);
  };

  /* الامتحانات السابقة (زاويتي) داخل التطبيق: قوائم الوزارة بشكل التطبيق */
  function esc(x) { return String(x == null ? "" : x).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function errBox(root, retry, path) {
    if (path && navigator.onLine !== false) {
      root.innerHTML = '<div class="card empty" role="status"><b>نفتح الصفحة من موقع الوزارة…</b></div>';
      setTimeout(function () { location.href = MOE + path; }, 900);
      return;
    }
    root.innerHTML = '<div class="card empty" role="alert"><b>تعذّر تحميل القائمة الآن.</b><p class="sub" style="margin:8px 0 0">تأكد من الاتصال ثم أعد المحاولة.</p><div class="row" style="justify-content:center;margin-top:12px"><button class="btn" type="button">إعادة المحاولة</button></div></div>';
    root.querySelector("button").onclick = retry;
  }
  /* الفهرس المحلي (zx.js) أولاً: القوائم تفتح دون موقع الوزارة، والملفات من نسختنا المطابقة؛ وإلا القائمة الحية من الوزارة */
  /* ملاحظات المعلم على امتحانات بعينها (ملف الوزارة يبقى كما هو) */
  var ZNOTE = {
    "934": "السؤال ٢٤: الإجابة المظللة في نموذج الإجابة الرسمي (٠٫٨) غير صحيحة، والصحيح ٠٫٧. الحل بالراديان: ظا⁻¹(٥) = ١٫٣٧٣٤، فيكون ١٠ ظا⁻¹(٥) = ١٣٫٧٣٤، ومنها جا⁻¹ س = ١٣٫٧٣٤ − ١٣ = ٠٫٧٣٤، إذن س = جا(٠٫٧٣٤) ≈ ٠٫٦٧ ≈ ٠٫٧. (أ. أيمن البلوشي)"
  };
  var ZXP = null;
  function loadZX() {
    if (window.ZX) return Promise.resolve(window.ZX);
    if (ZXP) return ZXP;
    ZXP = new Promise(function (ok) { var sc = document.createElement("script"); sc.src = "/zx.js?v=3"; sc.onload = function () { ok(window.ZX || null); }; sc.onerror = function () { ZXP = null; ok(null); }; document.head.appendChild(sc); });
    return ZXP;
  }
  function zxCrumbs(Z, cid) {
    var out = [], seen = {}, cur = String(cid);
    while (cur && !seen[cur]) {
      seen[cur] = 1; var c = Z.c[cur]; if (!c) break; out.unshift({ id: +cur, t: c[0] });
      var par = null; for (var k in Z.c) if (Z.c[k][2].indexOf(+cur) >= 0) { par = k; break; }
      cur = par;
    }
    return out;
  }
  function zxSrc(e) { return MOE + (e[2] || DIRP.zawity + e[0]); }
  function zxUrl(e) { return mirror("zawity", e[0]) || zxSrc(e); }
  function liveZawity(root, path, setHead) {
    fetch("/api/moe?z=" + encodeURIComponent(path)).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      if (setHead) setHead(d);
      var h = "";
      if (d.cats.length) h += '<div class="list">' + d.cats.map(function (c) {
        return '<a class="doc" href="#/zw/' + c.id + '"><div class="tt"><b>' + esc(c.t) + "</b>" +
          (c.n != null ? "<small>" + ar(c.n) + " " + (c.n > 2 && c.n < 11 ? "ملفات" : "ملف") + "</small>" : "") + '</div><span class="btn sm open">فتح</span></a>';
      }).join("") + "</div>";
      if (d.items.length) h += '<div class="sec">الامتحانات</div><div class="list">' + d.items.map(function (it) {
        return '<a class="doc" href="#/zwi/' + it.c + "/" + it.id + '"><div class="tt"><b>' + esc(it.t) + "</b><small>" +
          (it.audio ? "تسجيل استماع" : "امتحان") + '</small></div><span class="btn sm open">' + (it.audio ? "استماع" : "فتح") + "</span></a>";
      }).join("") + "</div>";
      if (d.pages.length) h += '<div class="row" style="margin-top:12px;flex-wrap:wrap">' + d.pages.map(function (p) {
        var m = p.p.match(/^ar\/zawity\/(\d+)(?:\/page\/(\d+)|\?(?:page|p)=(\d+))$/);
        return m ? '<a class="btn ghost sm" href="#/zw/' + m[1] + "/page/" + (m[2] || m[3]) + '">' + esc(p.t || ar(m[2] || m[3])) + "</a>" : "";
      }).join("") + "</div>";
      root.innerHTML = h || '<div class="card empty">لا توجد ملفات في هذا القسم حالياً.</div>';
    }).catch(function () { errBox(root, function () { window.mountZawity(root, path, setHead); }, path); });
  }
  function nFiles(n) { return ar(n) + " " + (n > 2 && n < 11 ? "ملفات" : "ملف"); }
  function kindOf(t, fs) { return fs.length && fs.every(function (e) { return e[1] === "a"; }) ? "استماع" : (/إجاب|اجاب/.test(t) ? "نموذج الإجابة" : "امتحان"); }
  window.mountZawity = function (root, path, setHead) {
    root.innerHTML = '<div class="card empty" role="status">جارٍ تحميل الامتحانات…<div class="skel" style="margin-top:12px"></div><div class="skel"></div></div>';
    var cid = (String(path).match(/^ar\/zawity\/(\d+)/) || [])[1];
    loadZX().then(function (Z) {
      var c = Z && cid && Z.c[cid];
      if (!c) return liveZawity(root, path, setHead);
      var cr = zxCrumbs(Z, cid);
      if (setHead) setHead({ title: c[0], crumbs: cr.slice(0, -1) });
      var h = "";
      if (c[2].length) h += '<div class="list">' + c[2].map(function (x) {
        var s = Z.c[x]; if (!s) return "";
        return '<a class="doc" href="#/zw/' + x + '"><div class="tt"><b>' + esc(s[0]) + "</b><small>" + nFiles(s[4]) + '</small></div><span class="btn sm open">فتح</span></a>';
      }).join("") + "</div>";
      if (c[3].length) h += '<div class="sec">الامتحانات ونماذج الإجابة</div><div class="list">' + c[3].map(function (x) {
        var it = Z.i[x]; if (!it) return "";
        var k = kindOf(it[1], it[2]);
        return '<a class="doc" href="#/zwi/' + it[0] + "/" + x + '"><div class="tt"><b>' + esc(it[1]) + "</b><small>" + k + '</small></div><span class="btn sm open">' + (k === "استماع" ? "استماع" : "فتح") + "</span></a>";
      }).join("") + "</div>";
      root.innerHTML = h || '<div class="card empty">لا توجد ملفات في هذا القسم حالياً.</div>';
    });
  };
  function liveZShow(root, path, setHead) {
    fetch("/api/moe?zs=" + encodeURIComponent(path)).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      showFiles(root, d.title, d.files.map(function (x) { return [x.f, x.kind === "audio" ? "a" : "p", null, x.label]; }), setHead, d);
    }).catch(function () { errBox(root, function () { window.mountZShow(root, path, setHead); }, path); });
  }
  function showFiles(root, title, fs, setHead, d) {
    if (setHead) setHead(d);
    if (!fs.length) { root.innerHTML = '<div class="card empty">لا يوجد ملف لهذا الامتحان حالياً.</div>'; return; }
    loadIdx().then(function () {
      root.innerHTML = (d && d.note ? '<div class="card" role="note" style="margin-bottom:12px;border:2px solid #D7A649;background:rgba(215,166,73,.1)"><b>ملاحظة المعلم</b><p style="margin:6px 0 0;line-height:1.9">' + esc(d.note) + "</p></div>" : "") + fs.map(function (e, i) {
        var dl = zxUrl(e), lab = e[3];
        if (e[1] === "a") return '<div class="card" style="margin-bottom:12px"><b>' + esc(lab || "تسجيل الاستماع") + '</b><audio controls preload="none" style="width:100%;margin-top:10px" src="' + esc(dl) + '"></audio><div class="row" style="margin-top:8px"><a class="btn ghost sm" href="' + esc(dl) + '" target="_blank" rel="noopener" download>تحميل التسجيل</a></div></div>';
        return '<div class="card" style="margin-bottom:12px"><div class="row" style="justify-content:space-between;align-items:center"><b>' + esc(lab || (fs.length > 1 ? "الملف " + ar(i + 1) : "الملف")) + '</b><a class="btn sm" href="' + esc(dl) + '" target="_blank" rel="noopener" data-pvd="zawity" data-pvf="' + esc(e[0]) + '" data-pvn="' + esc((title || "امتحان") + (fs.length > 1 ? " " + (i + 1) : "")) + '">تحميل على جهازي</a></div>' + (e[4] ? '<p class="sub" style="margin:8px 0 0">✅ نموذج الإجابة الرسمي من الوزارة داخل هذا الملف، يبدأ من صفحة ' + ar(e[4]) + '. اكتب الرقم في خانة «صفحة» للانتقال إليه.</p>' : "") + '<div class="zwpdf" data-f="' + esc(e[0]) + '"></div></div>';
      }).join("");
      root.querySelectorAll(".zwpdf").forEach(function (el) { window.mountPdfViewer(el, { file: el.getAttribute("data-f"), dir: "zawity", key: "zw:" + el.getAttribute("data-f"), title: title }); });
    });
  }
  window.mountZShow = function (root, path, setHead) {
    root.innerHTML = '<div class="card empty" role="status">جارٍ فتح الامتحان…<div class="skel" style="margin-top:12px"></div></div>';
    var id = (String(path).match(/\/show\/(\d+)$/) || [])[1];
    loadZX().then(function (Z) {
      var it = Z && id && Z.i[id];
      if (!it || !it[2].length) return liveZShow(root, path, setHead);
      var cr = zxCrumbs(Z, it[0]);
      showFiles(root, it[1], it[2], setHead, { title: it[1], crumbs: cr, note: ZNOTE[id] });
    });
  };
})();