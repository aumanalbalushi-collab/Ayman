/* أشكال الكتاب ثلاثية الأبعاد: تفتح من زر على الشكل نفسه، بخطوات، ثم العودة إلى الصفحة.
   كل شكل مبني على نص الكتاب وتسمياته فقط. يعمل بلا نت (Canvas بلا مكتبات). */
(function () {
  "use strict";
  var AR = function (n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); };

  /* ===== محرك صغير: كرات مظللة بمنظور، تدوير باللمس ===== */
  function engine(cv) {
    var g = cv.getContext("2d"); g.direction = "ltr"; var W = 0, H = 0, dpr = 1, rotY = -0.5, rotX = 0.35, drag = null, auto = 1;
    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function proj(p) {
      var cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx = Math.sin(rotX);
      var x = p[0] * cy - p[2] * sy, z = p[0] * sy + p[2] * cy;
      var y = p[1] * cx - z * sx; z = p[1] * sx + z * cx;
      var f = 9 / (9 + z), sc = Math.min(W, H) / 9.2;
      return { x: W / 2 + x * sc * f, y: H / 2 - y * sc * f, z: z, s: sc * f };
    }
    function down(e) { var t = e.touches ? e.touches[0] : e; drag = { x: t.clientX, y: t.clientY }; auto = 0; }
    function move(e) {
      if (!drag) return; var t = e.touches ? e.touches[0] : e;
      rotY -= (t.clientX - drag.x) * 0.01; rotX = Math.max(-1.2, Math.min(1.2, rotX + (t.clientY - drag.y) * 0.01));
      drag = { x: t.clientX, y: t.clientY }; if (e.cancelable) e.preventDefault();
    }
    function up() { drag = null; setTimeout(function () { if (!drag) auto = 1; }, 2500); }
    cv.addEventListener("mousedown", down); cv.addEventListener("touchstart", down, { passive: true });
    window.addEventListener("mousemove", move); cv.addEventListener("touchmove", move, { passive: false });
    window.addEventListener("mouseup", up); cv.addEventListener("touchend", up);
    return {
      size: size,
      frame: function (dt, items, lines) {
        if (auto) rotY += dt * 0.25;
        g.direction = "ltr"; g.clearRect(0, 0, W, H);
        var P = items.map(function (it) { var q = proj(it.p); q.it = it; return q; });
        (lines || []).forEach(function (l) {
          var a = proj(l.a), b = proj(l.b);
          g.save(); g.globalAlpha = l.al; g.strokeStyle = l.c; g.lineWidth = l.w * a.s / 40;
          if (l.d) g.setLineDash([5, 5]); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); g.restore();
        });
        P.sort(function (a, b) { return b.z - a.z; });
        P.forEach(function (q) {
          var it = q.it, r = it.r * q.s; if (it.al <= 0.01 || r < 0.5) return;
          g.save(); g.globalAlpha = it.al;
          var gr = g.createRadialGradient(q.x - r * 0.35, q.y - r * 0.4, r * 0.1, q.x, q.y, r);
          gr.addColorStop(0, it.c[0]); gr.addColorStop(0.55, it.c[1]); gr.addColorStop(1, it.c[2]);
          g.fillStyle = gr; g.beginPath(); g.arc(q.x, q.y, r, 0, 6.2832); g.fill();
          if (it.glow) { g.strokeStyle = "rgba(255,215,90," + it.glow + ")"; g.lineWidth = 3; g.stroke(); }
          if (it.t && r > 7) {
            g.fillStyle = it.tc || "#fff"; g.font = "800 " + Math.max(10, r * 0.95) + "px Tajawal,system-ui,sans-serif";
            g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(it.t, q.x, q.y + 1);
          }
          if (it.lab && it.labA > 0.05 && r > 4) {
            g.globalAlpha = it.al * it.labA; g.fillStyle = it.lc || "#FFE08A";
            g.font = "700 " + Math.max(10, r * 0.75) + "px Tajawal,system-ui,sans-serif"; g.textAlign = "center";
            g.fillText(it.lab, q.x, q.y - r - 5);
          }
          g.restore();
        });
        return P;
      },
      stop: function () { auto = 0; }
    };
  }

  /* ===== الشكل ٣-٩ كيمياء ١٢ ف١ ص١٢٢: الطالب يذيب مركبًا أيونيًا بنفسه =====
     يسحب جزيئات الماء إلى الأيونات ويختار أي طرف يقابل الأيون. كل نص هنا من صفحة الكتاب. */
  var CAT = ["#E9E2FF", "#8B6CF0", "#3E2A9C"], AN = ["#E2FFE9", "#4CC27A", "#1C6B3E"];
  var OX = ["#FFD9D9", "#E5484D", "#7A1418"], HC = ["#FFFFFF", "#D9E2EC", "#8A97A6"];
  function nrm(v) { var l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
  function add(a, b, m) { return [a[0] + b[0] * m, a[1] + b[1] * m, a[2] + b[2] * m]; }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function perp(n) { var a = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; return nrm([n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]]); }
  function mol(ion, n, oFirst) {            /* oFirst: الأكسجين يقابل الأيون */
    n = nrm(n); var p = perp(n), ca = Math.cos(0.9), sa = Math.sin(0.9), d = oFirst ? 0.95 : 1.2;
    var o = add(ion, n, d), sg = oFirst ? 1 : -1;
    var h1 = add(o, [sg * n[0] * ca + p[0] * sa, sg * n[1] * ca + p[1] * sa, sg * n[2] * ca + p[2] * sa], 0.42);
    var h2 = add(o, [sg * n[0] * ca - p[0] * sa, sg * n[1] * ca - p[1] * sa, sg * n[2] * ca - p[2] * sa], 0.42);
    return [o, h1, h2];
  }
  function hydLab(ui) {
    var s = 1.05, ions = [], i, j, k;
    for (i = -1; i <= 1; i++) for (j = -1; j <= 1; j++) for (k = -1; k <= 1; k++) {
      var cat = ((i + j + k) & 1) === 0;
      ions.push({ g: [i * s, j * s, k * s], cat: cat, r: cat ? 0.32 : 0.44, c: cat ? CAT : AN, t: cat ? "+" : "−" });
    }
    function find(a, b, c) { return ions.filter(function (o) { return o.g[0] === a * s && o.g[1] === b * s && o.g[2] === c * s; })[0]; }
    var C = find(1, 1, 0), A = find(-1, 1, 1);
    C.key = "C"; A.key = "A"; C.out = [2.6, 0.9, 0.3]; A.out = [-2.6, 0.9, 0.5];
    C.dirs = [[1, 0, 0], [0, 1, 0], [0.4, 0.3, 0.86], [0.4, 0.3, -0.86]];
    A.dirs = [[-1, 0, 0], [0, 1, 0], [-0.4, 0.3, 0.86], [-0.4, 0.3, -0.86]];
    C.w = []; A.w = []; C.t0 = A.t0 = -1;
    var NEED = 4, wrong = null, time = 0, done = false;
    function pos(io) { if (io.t0 < 0) return io.g; var e = Math.min(1, (time - io.t0) / 2.2); e = e < 0.5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2; return lerp(io.g, io.out, e); }
    return {
      title: "جرّب بنفسك: ذوبان مركب أيوني في الماء", ref: "الشكل ٣-٩ · كيمياء ١٢ ف١ · ص ١٢٢",
      drop: function (key, oFirst) {               /* الطالب أسقط جزيء ماء على أيون */
        var io = key === "C" ? C : key === "A" ? A : null; if (!io || io.t0 >= 0 || done) return;
        var ok = io.cat ? oFirst : !oFirst;
        if (!ok) {
          wrong = { io: io, oFirst: oFirst, t: time };
          ui.say("bad", "لم ترتبط. ذرات الأكسجين ذات الشحنة الجزئية السالبة (δ−) تنجذب نحو الأيونات الموجبة، وذرات الهيدروجين ذات الشحنة الجزئية الموجبة (δ+) تنجذب نحو الأيونات السالبة.");
          return;
        }
        io.w.push(io.w.length);
        ui.say("ok", io.cat ? "صحيح: ذرة الأكسجين (δ−) تنجذب نحو الأيون الموجب، فتتكوّن رابطة." : "صحيح: ذرات الهيدروجين (δ+) تنجذب نحو الأيون السالب، فتتكوّن رابطة.");
        if (io.w.length >= NEED) {
          io.t0 = time;
          ui.say("ok", "تضعف الروابط بين الأيونات، وتتكسر الشبكة البلورية فتنفصل الأيونات. تكوّنت روابط جديدة بين جزيئات الماء والأيونات تسمى روابط أيون-ثنائي القطب.");
          if (C.t0 >= 0 && A.t0 >= 0) { done = true; setTimeout(ui.finish, 2600); }
        }
        ui.count(C.w.length, A.w.length, NEED);
      },
      build: function (t) {
        time = t; var it = [], ln = [];
        ions.forEach(function (io) {
          var p = io.key ? pos(io) : io.g;
          if (io.key && io.t0 < 0 && io.w.length) { var j = Math.sin(t * 12) * 0.012 * io.w.length; p = add(p, [j, -j, j], 1); }
          it.push({ p: p, r: io.r, c: io.c, t: io.t, al: 1, key: io.key, glow: io.key && io.t0 < 0 ? 0.55 + 0.45 * Math.sin(t * 4) : 0 });
        });
        [C, A].forEach(function (io) {
          var ip = pos(io), weak = io.t0 >= 0 ? 0 : 1 - io.w.length / (NEED + 1);
          ions.forEach(function (o2) {
            if (o2 === io || o2.cat === io.cat) return;
            if (Math.hypot(o2.g[0] - io.g[0], o2.g[1] - io.g[1], o2.g[2] - io.g[2]) > s * 1.05) return;
            if (weak > 0.02) ln.push({ a: ip, b: o2.g, c: "#FFD45A", w: 3, al: 0.75 * weak, d: 1 });
          });
          io.w.forEach(function (n) {
            var m = mol(ip, io.dirs[n], io.cat);
            it.push({ p: m[0], r: 0.26, c: OX, al: 1, lab: "δ−", labA: 1, lc: "#FF9AA0" });
            it.push({ p: m[1], r: 0.16, c: HC, al: 1, lab: "δ+", labA: 0.9, lc: "#9FD3FF" });
            it.push({ p: m[2], r: 0.16, c: HC, al: 1 });
            ln.push({ a: m[0], b: m[1], c: "#E8EEF5", w: 4, al: 0.9 }); ln.push({ a: m[0], b: m[2], c: "#E8EEF5", w: 4, al: 0.9 });
            ln.push({ a: io.cat ? m[0] : m[1], b: ip, c: "#FFD45A", w: 2.5, al: 0.9, d: 1 });
          });
        });
        if (wrong && t - wrong.t < 1.6) {               /* جزيء خاطئ الاتجاه يقترب ثم يبتعد */
          var e = (t - wrong.t) / 1.6, d = e < 0.4 ? e / 0.4 : 1 - (e - 0.4) / 0.6, io = wrong.io, ip = pos(io);
          var m = mol(ip, io.dirs[io.w.length % 4], wrong.oFirst), far = nrm(io.dirs[io.w.length % 4]);
          m = m.map(function (q) { return add(q, far, 1.6 * (1 - d)); });
          it.push({ p: m[0], r: 0.26, c: OX, al: 1 - e * 0.5, lab: "δ−", labA: 1, lc: "#FF9AA0" });
          it.push({ p: m[1], r: 0.16, c: HC, al: 1 - e * 0.5, lab: "δ+", labA: 1, lc: "#9FD3FF" });
          it.push({ p: m[2], r: 0.16, c: HC, al: 1 - e * 0.5 });
          ln.push({ a: m[0], b: m[1], c: "#FF6B6B", w: 4, al: 0.8 }); ln.push({ a: m[0], b: m[2], c: "#FF6B6B", w: 4, al: 0.8 });
        }
        return { items: it, lines: ln };
      },
      quiz: { q: "ما اسم الروابط التي تتكوّن بين جزيئات الماء والأيونات عند ذوبان مركب أيوني؟", o: ["روابط أيون-ثنائي القطب", "الشبكة البلّورية", "حرارة الذوبان"], a: 0,
        ok: "صحيح. والطاقة المنطلقة عند تكوين روابط أيون-ثنائي القطب كافية لتعويض الطاقة اللازمة لفصل الأيونات في الشبكة البلّورية. وكمية الطاقة المنطلقة أو الممتصة عند إذابة كمية من مركب في كمية من المذيب تسمى حرارة الذوبان." }
    };
  }
  /* ===== مختبر ثنائي الأبعاد مشترك: الطالب يختار ويضيف ويقيس، وكل نص من صفحة الكتاب ===== */
  function shell(title, ref) {
    var ov = document.createElement("div"); ov.className = "f3-ov lb"; ov.setAttribute("role", "dialog");
    ov.innerHTML = '<div class="f3-top"><button type="button" class="f3-back">العودة إلى الكتاب</button><div class="f3-tt"><b></b><small></small></div></div>' +
      '<div class="f3-stage"><canvas class="f3-cv"></canvas></div><div class="f3-cap"><h4>مهمتك</h4><p class="f3-msg"></p></div><div class="lb-ctl"></div>';
    document.body.appendChild(ov); document.documentElement.classList.add("f3-lock");
    ov.querySelector(".f3-tt b").textContent = title; ov.querySelector(".f3-tt small").textContent = ref;
    var cv = ov.querySelector("canvas"), g = cv.getContext("2d"), W = 0, H = 0, alive = true, msg = ov.querySelector(".f3-msg"), ctl = ov.querySelector(".lb-ctl");
    function size() { var d = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
    function close() { alive = false; window.removeEventListener("resize", size); document.documentElement.classList.remove("f3-lock"); ov.remove(); }
    ov.querySelector(".f3-back").onclick = close; window.addEventListener("resize", size); size();
    var api = {
      g: g, W: function () { return W; }, H: function () { return H; },
      say: function (t, k) { msg.textContent = t; msg.className = "f3-msg " + (k || ""); },
      btns: function (list) {           /* [{t, f, cls}] */
        ctl.innerHTML = ""; list.forEach(function (b) { var e = document.createElement("button"); e.type = "button"; e.textContent = b.t; if (b.cls) e.className = b.cls; e.onclick = function () { b.f(e); }; ctl.appendChild(e); });
      },
      quiz: function (q) {
        var cap = ov.querySelector(".f3-cap"); ctl.innerHTML = "";
        cap.innerHTML = '<h4>سؤال من الكتاب</h4><p>' + q.q + '</p><div class="f3-opts"></div>';
        q.o.forEach(function (o, i) {
          var b = document.createElement("button"); b.type = "button"; b.textContent = o;
          b.onclick = function () { if (i === q.a) { b.className = "ok"; if (q.ok) cap.querySelector("p").textContent = q.ok; [].forEach.call(cap.querySelectorAll(".f3-opts button"), function (x) { x.disabled = true; }); } else { b.className = "no"; b.disabled = true; } };
          cap.querySelector(".f3-opts").appendChild(b);
        });
      },
      run: function (draw) { var t0 = 0; (function lp(ts) { if (!alive) return; t0 = t0 || ts; g.clearRect(0, 0, W, H); g.direction = "ltr"; draw((ts - t0) / 1000); requestAnimationFrame(lp); })(0); }
    };
    return api;
  }
  /* أدوات رسم بسيطة */
  function txt(g, s, x, y, sz, c, al) { g.fillStyle = c || "#fff"; g.font = "800 " + (sz || 14) + "px Tajawal,system-ui,sans-serif"; g.textAlign = al || "center"; g.textBaseline = "middle"; g.fillText(s, x, y); }
  function ball(g, x, y, r, cols, label, lc) {
    var gr = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); gr.addColorStop(0, cols[0]); gr.addColorStop(.55, cols[1]); gr.addColorStop(1, cols[2]);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); if (label) txt(g, label, x, y + 1, Math.max(10, r * .8), lc || "#fff");
  }
  function beaker(g, x, y, w, h, lev, col, lbl) {        /* x,y: أعلى اليسار */
    g.save(); g.fillStyle = col; g.globalAlpha = .85; g.fillRect(x + 3, y + h * (1 - lev), w - 6, h * lev - 3); g.restore();
    g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h); g.lineTo(x + w, y + h); g.lineTo(x + w, y); g.stroke();
    if (lbl) txt(g, lbl, x + w / 2, y + h + 16, 12, "#DDE6FF");
  }
  function meter(g, x, y, val, unit) {
    g.fillStyle = "#11203F"; g.strokeStyle = "#D7A649"; g.lineWidth = 2; g.beginPath(); g.roundRect ? g.roundRect(x, y, 96, 44, 8) : g.rect(x, y, 96, 44); g.fill(); g.stroke();
    txt(g, val, x + 48, y + 20, 20, "#7CFFB2"); txt(g, unit, x + 48, y + 37, 10, "#AFC2E8");
  }
  var CA = ["#E9E2FF", "#8B6CF0", "#3E2A9C"], CB = ["#E2FFE9", "#4CC27A", "#1C6B3E"], CO = ["#FFD9D9", "#E5484D", "#7A1418"], CH = ["#FFFFFF", "#D9E2EC", "#8A97A6"], CN = ["#DCE8FF", "#4C7BE5", "#1B3A8A"], CC = ["#E6F7E6", "#6CC46C", "#2F7A2F"];

  /* ١) الشكلان ١-١ و١-٢ ص ٢١–٢٢: منح البروتون وفق برونستد-لوري */
  function labProton() {
    var L = shell("جرّب بنفسك: من يمنح البروتون؟", "الشكلان ١-١ و١-٢ · كيمياء ١٢ ف١ · ص ٢١–٢٢");
    var R = [
      { a: "HCl", b: "H₂O", give: 0, pa: "Cl⁻", pb: "H₃O⁺", ca: CC, cb: CO, eq: "HCl(g) + H₂O(l) → Cl⁻(aq) + H₃O⁺(aq)", ok: "صحيح: كلوريد الهيدروجين يمنح بروتونًا (H⁺) فهو حمض، والماء يكتسب البروتون فهو قاعدة. يتكوّن أيون الكلوريد وأيون الهيدرونيوم." },
      { a: "NH₃", b: "H₂O", give: 1, pa: "NH₄⁺", pb: "OH⁻", ca: CN, cb: CO, eq: "NH₃(g) + H₂O(l) ⇌ NH₄⁺(aq) + OH⁻(aq)", ok: "صحيح: الماء يمنح بروتونًا فهو حمض، والأمونيا تكتسب البروتون فهي قاعدة. يتكوّن أيون الأمونيوم وأيون الهيدروكسيد." }
    ], k = 0, st = 0, t0 = 0, now = 0;
    function ask() {
      var r = R[k]; st = 0;
      L.say("حمض برونستد-لوري مادة تمنح البروتون، وقاعدة برونستد-لوري مادة تستقبل البروتون. أي الجزيئين يمنح البروتون (H⁺)؟");
      L.btns([{ t: r.a, f: function () { pick(0); } }, { t: r.b, f: function () { pick(1); } }]);
    }
    function pick(i) {
      var r = R[k];
      if (i !== r.give) { L.say("ليس هذا. الحمض هو المادة التي تمنح البروتون (H⁺)؛ جرّب الجزيء الآخر.", "bad"); return; }
      st = 1; t0 = now; L.say(r.ok, "ok");
      L.btns([k < R.length - 1 ? { t: "التفاعل التالي", f: function () { k++; ask(); } } : { t: "إلى السؤال", f: function () { L.quiz({ q: "الماء في التفاعلين: يكتسب البروتون من HCl ويمنحه للأمونيا. كيف توصف المواد التي يمكن أن تسلك إمّا كحمض أو كقاعدة؟", o: ["مترددة", "حمض فقط", "قاعدة فقط"], a: 0, ok: "صحيح. توصف المواد التي يمكن أن تسلك إمّا كحمض أو كقاعدة بأنها مترددة، ومثال ذلك الماء." }); } }]);
    }
    L.run(function (t) {
      now = t; var g = L.g, W = L.W(), H = L.H(), r = R[k], cy = H * .45, xa = W * .3, xb = W * .7, e = st ? Math.min(1, (t - t0) / 1.4) : 0;
      ball(g, xa, cy, 34, r.ca, st && e >= 1 ? r.pa : r.a); ball(g, xb, cy, 34, r.cb, st && e >= 1 ? r.pb : r.b);
      var from = r.give === 0 ? xa : xb, to = r.give === 0 ? xb : xa, px = st ? from + (to - from) * e : from;
      if (e < 1) ball(g, px, cy - 44 + Math.sin(t * 3) * 3, 14, CH, "H⁺", "#223");
      if (st && e >= 1) { txt(g, r.a + (r.give === 0 ? " حمض" : " قاعدة") + "   ·   " + r.b + (r.give === 0 ? " قاعدة" : " حمض"), W / 2, H * .14, 14, "#FFD45A"); txt(g, r.eq, W / 2, H * .85, 13, "#DDE6FF"); }
    });
    ask();
  }

  /* ٢) الصورة ١-٢ والجدول ١-٤ ص ٢٨–٣٠: قياس pH بالمجس */
  function labPH() {
    var L = shell("جرّب بنفسك: قِس pH بالمجس", "الصورة ١-٢ والجدول ١-٤ · كيمياء ١٢ ف١ · ص ٢٨–٣٠");
    var S = [["عصير الليمون", 2.3, "2.3", "#F5E663"], ["الخل", 3.0, "3.0", "#E8E1C8"], ["القهوة", 5.0, "5.0", "#6B4428"], ["الحليب الطازج", 6.5, "6.5", "#F4F1EA"], ["الماء النقي", 7.0, "7.0", "#9FD0FF"], ["ماء البحر", 8.5, "8.5", "#4FA3C7"], ["حليب الماغنيسيا", 10.0, "10.0", "#EDEDED"], ["ماء صابوني", 11.0, "11.0", "#CFE8FF"]];
    var cur = null, dip = 0, t0 = 0, now = 0, done = {};
    function menu() {
      L.btns(S.map(function (s, i) { return { t: s[0] + (done[i] ? " ✓" : ""), f: function () { cur = i; t0 = now; L.say("اقرأ قيمة pH على الجهاز، ثم صنّف المحلول.", ""); cls(); } }; }));
    }
    function cls() {
      L.btns([{ t: "حمضي", f: function () { ans(0); } }, { t: "متعادل", f: function () { ans(1); } }, { t: "قاعدي", f: function () { ans(2); } }, { t: "محلول آخر", cls: "alt", f: function () { cur = null; L.say("اختر محلولًا وضع فيه المجس."); menu(); } }]);
    }
    function ans(k) {
      var v = S[cur][1], right = v < 7 ? 0 : v === 7 ? 1 : 2;
      if (k !== right) { L.say("راجع القراءة: المحاليل التي pH لها أقل من 7 حمضية، و7 متعادلة، وأكبر من 7 قاعدية (قلوية).", "bad"); return; }
      done[cur] = 1; var n = Object.keys(done).length;
      L.say("صحيح: pH " + S[cur][0] + " = " + S[cur][2] + (n >= 5 ? ". أحسنت!" : ". قِس محلولًا آخر (" + n + " من ٥)."), "ok");
      cur = null;
      if (n >= 5) L.btns([{ t: "إلى السؤال", f: function () { L.quiz({ q: "لماذا يُستخدم مجس الرقم الهيدروجيني (pH-meter)؟", o: ["لتحديد قيمة pH بشكل دقيق", "لتسخين المحلول", "لقياس حجم المحلول"], a: 0, ok: "صحيح. يُستخدم مجس الرقم الهيدروجيني لتحديد قيمة pH بشكل دقيق." }); } }]);
      else menu();
    }
    L.run(function (t) {
      now = t; var g = L.g, W = L.W(), H = L.H(), bx = W / 2 - 70, by = H * .38, s = cur != null ? S[cur] : null;
      dip = s ? Math.min(1, (t - t0) / .9) : Math.max(0, dip - .05);
      beaker(g, bx, by, 140, H * .42, s ? .7 : .0, s ? s[3] : "#000", s ? s[0] : "اختر محلولًا");
      var py = by - 60 + dip * (H * .42 * .55);
      g.strokeStyle = "#CFD8E8"; g.lineWidth = 6; g.beginPath(); g.moveTo(W / 2 + 20, 10); g.lineTo(W / 2 + 20, py); g.stroke(); ball(g, W / 2 + 20, py + 8, 9, CH);
      meter(g, W - 116, 18, s && dip >= 1 ? s[2] : "--.-", "pH");
    });
    L.say("اختر محلولًا من الجدول ١-٤ وضع فيه مجس pH.");
    menu();
  }

  /* ٣) الشكل ١-٣ والأشكال ١-٥ و١-٦ ص ٣٨–٤١: معايرة قاعدة قوية مع حمض قوي */
  function labTitr() {
    var L = shell("جرّب بنفسك: معايرة NaOH بحمض HCl", "الأشكال ١-٣ و١-٥ و١-٦ · كيمياء ١٢ ف١ · ص ٣٨–٤١");
    var IND = [{ n: "البروموثايمول الأزرق", hi: 7.6, lo: 6.0, c: function (p) { return p >= 7.6 ? "#2F6BD8" : p <= 6.0 ? "#E8D23A" : "#3FA86B"; } },
               { n: "الفينولفثالين", hi: 10.0, lo: 8.2, c: function (p) { return p >= 10 ? "#E0368F" : p <= 8.2 ? "rgba(235,240,255,.35)" : "#F0A4C8"; } }];
    var ind = null, V = 0, pts = [[0, 13]], stopped = false;
    function pH(v) { var b = 2.0 - .1 * v, tot = (20 + v) / 1000; if (Math.abs(b) < 1e-9) return 7; if (b > 0) return 14 + Math.log10(b / 1000 / tot); return -Math.log10(-b / 1000 / tot); }
    function choose() {
      L.say("في الدورق 20 mL من NaOH تركيزه 0.1 mol/L، وفي السحاحة HCl تركيزه 0.1 mol/L. اختر الكاشف أولًا.");
      L.btns(IND.map(function (d, i) { return { t: d.n, f: function () { ind = i; go(); } }; }));
    }
    function go() {
      L.say("أضف الحمض ببطء وراقب pH ولون الكاشف. اضغط «توقّف» عندما يتغيّر اللون (نقطة النهاية).");
      L.btns([{ t: "أضف 1 mL", f: function () { add(1); } }, { t: "أضف 0.5 mL", f: function () { add(.5); } }, { t: "توقّف: تغيّر اللون", cls: "pri", f: stop }]);
    }
    function add(d) { if (stopped || V >= 32) return; V = Math.round((V + d) * 10) / 10; pts.push([V, pH(V)]); }
    function stop() {
      if (Math.abs(V - 20) <= 1) { stopped = true; L.say("ممتاز: توقفت عند " + V + " mL. نقطة التكافؤ عند 20 mL، وعندها يكون عدد مولات H⁺ مساويًا تمامًا لعدد مولات OH⁻. وتقع ضمن التغيّر الحاد في pH، لذلك يناسب هذا الكاشف المعايرة.", "ok");
        L.btns([{ t: "إلى السؤال", f: function () { L.quiz({ q: "بين أي قيمتين للـ pH يحدث التغيّر الحاد في معايرة قاعدة قوية مع حمض قوي؟", o: ["من 2 إلى 12 تقريبًا", "من 8 إلى 10", "من 4 إلى 6"], a: 0, ok: "صحيح. يتم التغيّر عبر مدى واسع من قيم pH من 2 إلى 12، لذلك يمكن استخدام كواشف مثل البروموثايمول الأزرق والفينولفثالين." }); } }]); }
      else L.say(V < 20 ? "لم تصل بعد: لون الكاشف لم يتغيّر نهائيًا. أضف مزيدًا من الحمض." : "تجاوزت نقطة النهاية. اضغط «أعد» وحاول التوقف عند تغيّر اللون.", "bad");
      if (V > 21 && !stopped) L.btns([{ t: "أعد المعايرة", f: function () { V = 0; pts = [[0, 13]]; go(); } }]);
    }
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), p = pH(V), col = ind == null ? "rgba(235,240,255,.35)" : IND[ind].c(p);
      g.fillStyle = "#CFD8E8"; g.fillRect(56, 8, 10, H * .38); txt(g, "HCl", 61, H * .4 + 8, 11, "#DDE6FF");
      g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(58, 10 + (H * .36) * Math.min(1, V / 32), 6, (H * .36) * (1 - Math.min(1, V / 32)));
      beaker(g, 26, H * .46, 70, H * .22, .45 + V / 120, col, "NaOH");
      meter(g, 16, H * .76, p.toFixed(2), "pH · " + V + " mL");
      var gx = 120, gy = 16, gw = W - gx - 14, gh = H * .78;   /* منحنى pH مقابل حجم HCl */
      g.strokeStyle = "rgba(255,255,255,.3)"; g.lineWidth = 1; g.strokeRect(gx, gy, gw, gh);
      for (var y = 0; y <= 14; y += 2) txt(g, String(y), gx - 9, gy + gh - gh * y / 14, 9, "#AFC2E8");
      for (var x = 0; x <= 32; x += 8) txt(g, String(x), gx + gw * x / 32, gy + gh + 10, 9, "#AFC2E8");
      txt(g, "حجم HCl المضاف (mL)", gx + gw / 2, gy + gh + 24, 10, "#AFC2E8");
      if (ind != null) { var d = IND[ind]; g.fillStyle = "rgba(215,166,73,.18)"; g.fillRect(gx, gy + gh - gh * d.hi / 14, gw, gh * (d.hi - d.lo) / 14); }
      g.strokeStyle = "#7CFFB2"; g.lineWidth = 2.5; g.beginPath();
      pts.forEach(function (q, i) { var X = gx + gw * q[0] / 32, Y = gy + gh - gh * q[1] / 14; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }); g.stroke();
    });
    choose();
  }

  /* ٤) الشكل ١-٩ ص ٤٤ وتأثير الأيون المشترك ص ٤٨: اتزان ذوبان كلوريد الفضة */
  function labAgCl() {
    var L = shell("جرّب بنفسك: محلول كلوريد الفضة المشبع", "الشكل ١-٩ وتأثير الأيون المشترك · كيمياء ١٢ ف١ · ص ٤٤–٤٨");
    var solid = 14, extra = 0, cl = 0, prec = 0, P = [], step = 0, i;
    for (i = 0; i < 12; i++) P.push({ k: i % 2, x: Math.random(), y: Math.random(), vx: (Math.random() - .5) * .2, vy: (Math.random() - .5) * .2 });
    L.say("محلول مشبع من كلوريد الفضة: AgCl(s) ⇌ Ag⁺(aq) + Cl⁻(aq). ماذا يحدث إذا أضفت مزيدًا من AgCl الصلب؟");
    L.btns([{ t: "أضف AgCl صلبًا", f: function () { extra += 3; L.say("لا يذوب: المحلول أصبح مشبعًا؛ أي لا يمكن إذابة أية كمية إضافية من المذاب فيه. يبقى معدل سرعة الذوبان مساويًا لمعدل سرعة الترسيب.", "ok"); step = 1; next(); } }]);
    function next() {
      L.btns([{ t: "أضف محلول NaCl", f: function () {
        cl += 6; for (var j = 0; j < 6; j++) P.push({ k: 1, x: Math.random(), y: Math.random() * .3, vx: (Math.random() - .5) * .2, vy: .1, nw: 1 });
        setTimeout(function () { var n = 0; P = P.filter(function (q) { if (q.k === 0 && n < 4) { n++; return false; } return true; }); var m = 0; P = P.filter(function (q) { if (q.k === 1 && m < 4) { m++; return false; } return true; }); prec += 4; }, 1500);
        L.say("أيون الكلوريد (Cl⁻) أيون مشترك بين كلوريد الصوديوم وكلوريد الفضة. زيادة Cl⁻ تزيح موضع الاتزان نحو اليسار وفق مبدأ لوشاتلييه، فيترسب كلوريد الفضة: أصبحت قيمة [Ag⁺][Cl⁻] أكبر من Ksp.", "ok");
        L.btns([{ t: "إلى السؤال", f: function () { L.quiz({ q: "ما الأيون المشترك عند إضافة كلوريد الصوديوم إلى محلول مشبع من كلوريد الفضة؟", o: ["Cl⁻", "Ag⁺", "Na⁺"], a: 0, ok: "صحيح. يعمل الأيون المشترك على تقليل ذوبانية الملح شحيح الذوبان، ويعرف ذلك بتأثير الأيون المشترك." }); } }]);
      } }]);
    }
    L.run(function (t) {
      var g = L.g, W = L.W(), H = L.H(), bx = W * .12, by = H * .12, bw = W * .76, bh = H * .7, lay = solid + extra + prec;
      beaker(g, bx, by, bw, bh, .92, "rgba(120,170,255,.18)", "");
      var rows = Math.ceil(lay / 12);
      for (var r = 0; r < rows; r++) for (var c = 0; c < 12 && r * 12 + c < lay; c++) ball(g, bx + 14 + c * (bw - 28) / 11, by + bh - 12 - r * 18, 8, (r + c) % 2 ? CB : CH, (r + c) % 2 ? "−" : "+", "#223");
      P.forEach(function (q) {
        q.x += q.vx * .01; q.y += q.vy * .01; if (q.x < .03 || q.x > .97) q.vx *= -1; if (q.y < .05 || q.y > .75) q.vy *= -1;
        ball(g, bx + q.x * bw, by + 20 + q.y * (bh - 70), 10, q.k ? CB : CH, q.k ? "Cl⁻" : "Ag⁺", "#223");
      });
      txt(g, "AgCl(s) ⇌ Ag⁺(aq) + Cl⁻(aq)", W / 2, by + bh + 22, 13, "#DDE6FF");
    });
  }

  /* ٥) الشكل ١-١٠ ص ٥٢ ومهارات عملية ١-٢ ص ٥٥: المحلول المنظم */
  function labBuffer() {
    var L = shell("جرّب بنفسك: المحلول المنظم", "الشكل ١-١٠ ومهارات عملية ١-٢ · كيمياء ١٢ ف١ · ص ٥٢–٥٥");
    var pKa = -Math.log10(1.74e-5), HA = 5e-3, A = 5e-3, wH = 0, wOH = 0, last = "";   /* 50 mL: CH3COOH وCH3COO⁻ بتراكيز متساوية 0.1 mol/L */
    var DROP = 5e-5;     /* قطرة ≈ 0.05 mL */
    function pB() { return pKa + Math.log10(A / HA); }
    function pW() { var n = wH - wOH; if (Math.abs(n) < 1e-12) return 7; var v = .05; return n > 0 ? -Math.log10(n / v) : 14 + Math.log10(-n / v); }
    function act(kind) {
      if (kind === "H") { HA += DROP; A -= DROP; wH += DROP; last = "بإضافة أيونات H⁺ ينزاح موضع الاتزان نحو الطرف الأيسر: تتحد مع CH₃COO⁻ فتتكوّن CH₃COOH، فتبقى قيمة pH للمحلول المنظم شبه ثابتة، بينما تتغيّر قيمة pH للماء كثيرًا."; }
      else { HA -= DROP * .1; A += DROP * .1; wOH += DROP * .1; last = "بإضافة أيونات OH⁻ ينزاح موضع الاتزان نحو الطرف الأيمن: يتفاعل الحمض مع OH⁻ فيتكوّن مزيد من CH₃COO⁻، فتبقى قيمة pH للمحلول المنظم شبه ثابتة."; }
      L.say(last, "ok"); n++;
      if (n >= 3) L.btns([{ t: "قطرة HCl", f: function () { act("H"); } }, { t: "قطرة NaOH", f: function () { act("OH"); } }, { t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "أي الكأسين يقاوم تغيّر قيمة pH عند إضافة كمية صغيرة من حمض قوي أو قاعدة قوية؟", o: ["المحلول المنظم", "الماء المقطر", "كلاهما بالقدر نفسه"], a: 0, ok: "صحيح. المحلول المنظم محلول يقاوم التغيرات في قيمة pH عند إضافة كمية صغيرة من حمض أو قاعدة." }); } }]);
    }
    var n = 0;
    L.say("كأسان: محلول منظم (CH₃COOH وCH₃COONa بتراكيز متساوية) وماء مقطر. أضف قطرة HCl (1.0 mol/L) أو NaOH (0.1 mol/L) إلى كل منهما وقارن قيمة pH.");
    L.btns([{ t: "قطرة HCl", f: function () { act("H"); } }, { t: "قطرة NaOH", f: function () { act("OH"); } }]);
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), bw = W * .34, by = H * .2, bh = H * .42;
      beaker(g, W * .08, by, bw, bh, .7, "rgba(170,140,255,.45)", "المحلول المنظم"); beaker(g, W * .58, by, bw, bh, .7, "rgba(120,190,255,.35)", "الماء المقطر");
      meter(g, W * .08 + bw / 2 - 48, by - 56, pB().toFixed(2), "pH تقريبي"); meter(g, W * .58 + bw / 2 - 48, by - 56, pW().toFixed(2), "pH تقريبي");
      var bx = W * .08 + bw * .22, base = by + bh - 6, sc = (bh * .55) / 1e-2;   /* عمودا الحمض وقاعدته المرافقة */
      g.fillStyle = "#E58C9A"; g.fillRect(bx, base - HA * sc, bw * .22, HA * sc); g.fillStyle = "#A78BDA"; g.fillRect(bx + bw * .3, base - A * sc, bw * .22, A * sc);
      txt(g, "CH₃COOH", bx + bw * .11, base - HA * sc - 10, 9, "#FFC9D1"); txt(g, "CH₃COO⁻", bx + bw * .41, base - A * sc - 10, 9, "#D9CBFF");
    });
  }
  var FIGS = { hyd: hydLab, prot: labProton, ph: labPH, titr: labTitr, agcl: labAgCl, buf: labBuffer };

  /* ===== الواجهة: الطالب يسحب الماء ويختار الطرف، ثم سؤال، ثم العودة ===== */
  function open(id) {
    if (id !== "hyd" && FIGS[id]) { FIGS[id](); return; }
    var ov = document.createElement("div"); ov.className = "f3-ov"; ov.setAttribute("role", "dialog");
    ov.innerHTML = '<div class="f3-top"><button type="button" class="f3-back">العودة إلى الكتاب</button><div class="f3-tt"><b></b><small></small></div></div>' +
      '<div class="f3-stage"><canvas class="f3-cv"></canvas><div class="f3-cnt"></div></div>' +
      '<div class="f3-cap"><h4>مهمتك</h4><p class="f3-msg">اسحب جزيء ماء إلى الأيون المضيء. اختر أولًا أي طرف من الجزيء يقابل الأيون.</p></div>' +
      '<div class="f3-tool"><div class="f3-seg" role="radiogroup" aria-label="الطرف الذي يقابل الأيون"><span>يقابل الأيون:</span>' +
      '<button type="button" data-o="1" class="on" role="radio" aria-checked="true">الأكسجين δ−</button><button type="button" data-o="0" role="radio" aria-checked="false">الهيدروجين δ+</button></div>' +
      '<div class="f3-tray"></div></div>';
    document.body.appendChild(ov); document.documentElement.classList.add("f3-lock");
    var msg = ov.querySelector(".f3-msg"), cnt = ov.querySelector(".f3-cnt"), oFirst = true, P = [], alive = true;
    var F = FIGS[id]({
      say: function (k, t) { msg.textContent = t; msg.className = "f3-msg " + k; },
      count: function (c, a, n) { cnt.innerHTML = '<span class="p">+ : ' + AR(c) + '/' + AR(n) + '</span><span class="m">− : ' + AR(a) + '/' + AR(n) + '</span>'; },
      finish: function () {
        var q = F.quiz, cap = ov.querySelector(".f3-cap");
        cap.innerHTML = '<h4>سؤال من الكتاب</h4><p>' + q.q + '</p><div class="f3-opts"></div>';
        ov.querySelector(".f3-tool").style.display = "none";
        q.o.forEach(function (o, i) {
          var b = document.createElement("button"); b.type = "button"; b.textContent = o;
          b.onclick = function () {
            if (i === q.a) { b.className = "ok"; cap.querySelector("p").textContent = q.ok; [].forEach.call(cap.querySelectorAll(".f3-opts button"), function (x) { x.disabled = true; }); }
            else { b.className = "no"; b.disabled = true; }
          };
          cap.querySelector(".f3-opts").appendChild(b);
        });
      }
    });
    if (!F) { ov.remove(); return; }
    ov.querySelector(".f3-tt b").textContent = F.title; ov.querySelector(".f3-tt small").textContent = F.ref;
    var cv = ov.querySelector("canvas"), E = engine(cv);
    [].forEach.call(ov.querySelectorAll(".f3-seg button"), function (b) {
      b.onclick = function () { oFirst = b.getAttribute("data-o") === "1"; [].forEach.call(ov.querySelectorAll(".f3-seg button"), function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b ? "true" : "false"); }); };
    });
    /* جزيء ماء يُسحب من الدرج إلى الأيون */
    var tray = ov.querySelector(".f3-tray");
    for (var i = 0; i < 4; i++) { var w = document.createElement("button"); w.type = "button"; w.className = "f3-w"; w.setAttribute("aria-label", "جزيء ماء"); w.innerHTML = '<i class="o">O</i><i class="h1">H</i><i class="h2">H</i>'; tray.appendChild(w); }
    var ghost = null;
    function pt(e) { var t = e.touches ? (e.touches[0] || e.changedTouches[0]) : e; return { x: t.clientX, y: t.clientY }; }
    function start(e) {
      var w = e.target.closest && e.target.closest(".f3-w"); if (!w) return;
      E.stop(); var p = pt(e); ghost = w.cloneNode(true); ghost.className = "f3-w f3-gh" + (oFirst ? "" : " flip"); document.body.appendChild(ghost);
      ghost.style.left = p.x + "px"; ghost.style.top = p.y + "px"; if (e.cancelable) e.preventDefault();
    }
    function mv(e) { if (!ghost) return; var p = pt(e); ghost.style.left = p.x + "px"; ghost.style.top = p.y + "px"; if (e.cancelable) e.preventDefault(); }
    function end(e) {
      if (!ghost) return; var p = pt(e), r = cv.getBoundingClientRect(), best = null, bd = 1e9;
      ghost.remove(); ghost = null;
      P.forEach(function (q) { if (!q.it.key) return; var d = Math.hypot(q.x + r.left - p.x, q.y + r.top - p.y); if (d < bd) { bd = d; best = q; } });
      if (best && bd < Math.max(60, best.it.r * best.s * 2.5)) F.drop(best.it.key, oFirst);
      else msg.textContent = "أفلت جزيء الماء فوق أحد الأيونين المضيئين.";
    }
    tray.addEventListener("mousedown", start); tray.addEventListener("touchstart", start, { passive: false });
    window.addEventListener("mousemove", mv); window.addEventListener("touchmove", mv, { passive: false });
    window.addEventListener("mouseup", end); window.addEventListener("touchend", end);
    function close() {
      alive = false; window.removeEventListener("resize", E.size); window.removeEventListener("keydown", key);
      window.removeEventListener("mousemove", mv); window.removeEventListener("touchmove", mv); window.removeEventListener("mouseup", end); window.removeEventListener("touchend", end);
      document.documentElement.classList.remove("f3-lock"); ov.remove();
    }
    function key(e) { if (e.key === "Escape") close(); }
    ov.querySelector(".f3-back").onclick = close; window.addEventListener("keydown", key);
    window.addEventListener("resize", E.size); E.size();
    window.__F3T = function (k) { var r = cv.getBoundingClientRect(), q = P.filter(function (x) { return x.it.key === k; })[0]; return q ? { x: q.x + r.left, y: q.y + r.top } : null; };
    var last = 0, time = 0;
    function loop(ts) {
      if (!alive) return; var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0; last = ts; time += dt;
      var sc = F.build(time); P = E.frame(dt, sc.items, sc.lines); requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }
  window.__FIG3D = { open: open };
})();
