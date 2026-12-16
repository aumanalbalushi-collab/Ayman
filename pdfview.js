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
  function direct(dir, f) { return MOE + (DIRP[dir] || DIRP.manaheg) + encodeURIComponent(f); }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }

  window.mountPdfViewer = function (root, opt) {
    var token = {}; root.__pdfTok = token;
    root.innerHTML =
      '<div class="pv-bar"><span class="pv-count" aria-live="polite">جارٍ الفتح…</span>' +
      '<div class="pv-tools"><button type="button" class="pv-btn" data-z="-1" aria-label="تصغير">−</button>' +
      '<button type="button" class="pv-btn" data-z="1" aria-label="تكبير">+</button>' +
      '<label class="pv-go">صفحة <input type="number" min="1" inputmode="numeric" aria-label="اذهب إلى صفحة"></label></div></div>' +
      '<div class="pv-pages"><div class="card empty" role="status"><b>جارٍ تحميل الصفحات…</b><div class="skel" style="margin-top:12px"></div><div class="skel"></div></div></div>';
    var pagesEl = root.querySelector(".pv-pages"), countEl = root.querySelector(".pv-count");
    var zoom = 1, doc = null, ratio = 1.414, rendered = {}, io = null, cio = null;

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
          slot.innerHTML = ""; slot.appendChild(c);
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
          if (e.isIntersecting) countEl.textContent = "صفحة " + ar(+e.target.getAttribute("data-p")) + " من " + ar(N);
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
    go.onchange = function () {
      if (!doc) return;
      var n = Math.max(1, Math.min(doc.numPages, parseInt(go.value, 10) || 1));
      var el = pagesEl.querySelector('[data-p="' + n + '"]');
      if (el) { var y = el.getBoundingClientRect().top + window.pageYOffset - 130; window.scrollTo({ top: y, behavior: "instant" }); }
    };
    go.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); go.onchange(); go.blur(); } };

    var dir = opt.dir || "manaheg";
    (opt.file ? Promise.resolve({ f: opt.file }) : fetch("/api/moe?p=" + encodeURIComponent(opt.page)).then(function (r) {
      if (!r.ok) throw 0; return r.json();
    })).then(function (j) {
      opt.fileUrl = direct(dir, j.f);
      if (opt.onFile) opt.onFile(opt.fileUrl);
      /* القارئ الأساسي على Cloudflare المجاني؛ إذا تعطل نرجع لوسيط التطبيق (بسقفه الشهري) ثم لرابط الوزارة */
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
    }).then(function (d) {
      if (root.__pdfTok !== token) return;
      doc = d;
      return d.getPage(1).then(function (p) {
        var v = p.getViewport({ scale: 1 }); ratio = v.height / v.width;
        go.max = d.numPages;
        countEl.textContent = "صفحة ١ من " + ar(d.numPages);
        layout();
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
  window.mountZawity = function (root, path, setHead) {
    root.innerHTML = '<div class="card empty" role="status">جارٍ تحميل الامتحانات…<div class="skel" style="margin-top:12px"></div><div class="skel"></div></div>';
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
  };
  window.mountZShow = function (root, path, setHead) {
    root.innerHTML = '<div class="card empty" role="status">جارٍ فتح الامتحان…<div class="skel" style="margin-top:12px"></div></div>';
    fetch("/api/moe?zs=" + encodeURIComponent(path)).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      if (setHead) setHead(d);
      if (!d.files.length) { root.innerHTML = '<div class="card empty">لا يوجد ملف لهذا الامتحان حالياً.</div>'; return; }
      root.innerHTML = d.files.map(function (x, i) {
        var dl = direct("zawity", x.f);
        if (x.kind === "audio") return '<div class="card" style="margin-bottom:12px"><b>' + esc(x.label || "تسجيل الاستماع") + '</b><audio controls preload="none" style="width:100%;margin-top:10px" src="' + dl + '"></audio><div class="row" style="margin-top:8px"><a class="btn ghost sm" href="' + dl + '" target="_blank" rel="noopener">تحميل التسجيل</a></div></div>';
        return '<div class="card" style="margin-bottom:12px"><div class="row" style="justify-content:space-between;align-items:center"><b>' + esc(x.label || (d.files.length > 1 ? "الملف " + ar(i + 1) : "الامتحان")) + '</b><a class="btn ghost sm" href="' + dl + '" target="_blank" rel="noopener">تحميل</a></div><div class="zwpdf" data-f="' + esc(x.f) + '"></div></div>';
      }).join("");
      root.querySelectorAll(".zwpdf").forEach(function (el) { window.mountPdfViewer(el, { file: el.getAttribute("data-f"), dir: "zawity" }); });
    }).catch(function () { errBox(root, function () { window.mountZShow(root, path, setHead); }, path); });
  };
})();