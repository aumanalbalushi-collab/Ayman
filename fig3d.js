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
      }
    };
  }

  /* ===== الشكل ٣-٩ كيمياء ١٢ ف١: ذوبان مركب أيوني في الماء (روابط أيون-ثنائي القطب) ===== */
  function hydration() {
    var s = 1.05, ions = [], waters = [], i, j, k;
    var CAT = ["#E9E2FF", "#8B6CF0", "#3E2A9C"], AN = ["#E2FFE9", "#4CC27A", "#1C6B3E"];
    var O = ["#FFD9D9", "#E5484D", "#7A1418"], HC = ["#FFFFFF", "#D9E2EC", "#8A97A6"];
    for (i = -1; i <= 1; i++) for (j = -1; j <= 1; j++) for (k = -1; k <= 1; k++) {
      var cat = ((i + j + k) & 1) === 0;
      ions.push({ g: [i * s, j * s, k * s], cat: cat, r: cat ? 0.32 : 0.44, c: cat ? CAT : AN, t: cat ? "+" : "−" });
    }
    function find(a, b, c) { for (var n = 0; n < ions.length; n++) { var p = ions[n].g; if (p[0] === a * s && p[1] === b * s && p[2] === c * s) return ions[n]; } }
    var C = find(1, 1, 0), A = find(-1, 1, 1);               /* كاتيون وأنيون على سطح الشبكة */
    C.out = [2.7, 0.9, 0.3]; A.out = [-2.7, 0.9, 0.5];        /* موقعهما بعد الذوبان */
    var dirsC = [[1, 0, 0], [0, 1, 0], [0.4, 0.3, 0.86], [0.4, 0.3, -0.86], [0, -1, 0], [-1, 0, 0]];
    var dirsA = [[-1, 0, 0], [0, 1, 0], [-0.4, 0.3, 0.86], [-0.4, 0.3, -0.86], [0, -1, 0], [1, 0, 0]];
    function nrm(v) { var l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
    function add(a, b, m) { return [a[0] + b[0] * m, a[1] + b[1] * m, a[2] + b[2] * m]; }
    function perp(n) { var a = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; var c = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]]; return nrm(c); }
    function mol(ion, n, d, toIon) {          /* جزيء ماء: O وذرتا H حول اتجاه n من الأيون */
      n = nrm(n); var o = add(ion, n, d), p = perp(n), ca = Math.cos(0.9), sa = Math.sin(0.9);
      var sgn = toIon ? -1 : 1;              /* H نحو الأيون السالب، وبعيدًا عن الموجب */
      var h1 = add(o, [sgn * n[0] * ca + p[0] * sa, sgn * n[1] * ca + p[1] * sa, sgn * n[2] * ca + p[2] * sa], 0.42);
      var h2 = add(o, [sgn * n[0] * ca - p[0] * sa, sgn * n[1] * ca - p[1] * sa, sgn * n[2] * ca - p[2] * sa], 0.42);
      if (toIon) { var sh = add([0, 0, 0], n, 0.25); o = add(o, sh, 1); h1 = add(h1, sh, 1); h2 = add(h2, sh, 1); }
      return [o, h1, h2];
    }
    function far(seed) { var a = seed * 2.4, b = seed * 1.3; return [Math.cos(a) * 3.6, Math.sin(b) * 2.2, Math.sin(a) * 3.6]; }
    function wfar(seed, d) { var c = far(seed); return mol(c, [Math.cos(seed), Math.sin(seed * 2), 0.3], 0, false).map(function (p, x) { return x ? add(c, [p[0] - c[0], p[1] - c[1], p[2] - c[2]], 1) : c; }).map(function (p) { return add(p, nrm(p), d); }); }
    for (i = 0; i < 6; i++) waters.push({ ion: C, dir: dirsC[i], toIon: false, seed: i + 0.5 });
    for (i = 0; i < 6; i++) waters.push({ ion: A, dir: dirsA[i], toIon: true, seed: i + 7.3 });
    /* مواقع كل خطوة */
    function wpos(w, step) {
      var base = step >= 4 ? w.ion.out : w.ion.g, idx = (w.ion === C ? dirsC : dirsA).indexOf(w.dir);
      if (step === 0) return wfar(w.seed, 6);
      if (step === 1) return wfar(w.seed, 0);
      if (step <= 3 && idx > 1) return wfar(w.seed, -0.6);                 /* ينتظر قريبًا */
      return mol(base, w.dir, step >= 4 ? 0.95 : 1.0, w.toIon);
    }
    var steps = [
      { h: "شبكة بلّورية من الأيونات", x: "المركب الأيوني الصلب شبكة بلّورية من أيونات موجبة (+) وأيونات سالبة (−) تجذب بعضها." },
      { h: "الماء جزيء قطبي", x: "يُعدّ الماء جزيئًا قطبيًا: على ذرة الأكسجين شحنة جزئية سالبة (δ−)، وعلى ذرتي الهيدروجين شحنة جزئية موجبة (δ+)." },
      { h: "تكوين رابطة", x: "تنجذب ذرات الأكسجين (δ−) نحو الأيونات الموجبة، وتنجذب ذرات الهيدروجين (δ+) نحو الأيونات السالبة." },
      { h: "تضعف الروابط بين الأيونات", x: "تتكسر الشبكة البلّورية فتنفصل أيوناتها." },
      { h: "أيونات مميّهة في المحلول", x: "تكوّنت روابط جديدة بين جزيئات الماء والأيونات تسمى روابط أيون-ثنائي القطب." },
      { h: "حرارة الذوبان", x: "الطاقة المنطلقة عند تكوين روابط أيون-ثنائي القطب كافية لتعويض الطاقة اللازمة لفصل الأيونات في الشبكة. وكمية الطاقة المنطلقة أو الممتصة عند إذابة كمية من مركب في كمية من المذيب تسمى حرارة الذوبان." }
    ];
    function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
    function ez(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
    return {
      title: "ذوبان مركب أيوني في الماء", ref: "الشكل ٣-٩ · كيمياء ١٢ ف١ · ص ١٢٢", steps: steps,
      build: function (from, to, t, time) {
        var e = ez(t), it = [], ln = [], step = to;
        ions.forEach(function (io) {
          var pf = from >= 4 && io.out ? io.out : io.g, pt = to >= 4 && io.out ? io.out : io.g, p = lerp(pf, pt, e);
          if (to === 3 && io.out) { var j = Math.sin(time * 14) * 0.05; p = add(p, [j, -j, j], 1); }
          it.push({ p: p, r: io.r, c: io.c, t: io.t, al: 1, glow: io.out && step >= 2 ? 0.9 : 0 });
        });
        /* خطوط التجاذب داخل الشبكة: تضعف في الخطوة ٣ */
        var lw = step >= 3 ? Math.max(0, 1 - (step === 3 ? e : 1)) : 1;
        [C, A].forEach(function (io) {
          ions.forEach(function (o2) {
            if (o2 === io || o2.cat === io.cat) return;
            var d = Math.hypot(o2.g[0] - io.g[0], o2.g[1] - io.g[1], o2.g[2] - io.g[2]); if (d > s * 1.05) return;
            var ip = lerp(from >= 4 ? io.out : io.g, to >= 4 ? io.out : io.g, e);
            ln.push({ a: ip, b: o2.g, c: "#FFD45A", w: 3, al: 0.7 * lw, d: 1 });
          });
        });
        waters.forEach(function (w) {
          var a = wpos(w, from), b = wpos(w, to), at = [lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e)];
          var vis = to === 0 ? 1 - e : from === 0 ? e : 1, lab = to >= 1 ? (from >= 1 ? 1 : e) : 0;
          it.push({ p: at[0], r: 0.26, c: O, al: vis, lab: "δ−", labA: lab, lc: "#FF9AA0" });
          it.push({ p: at[1], r: 0.16, c: HC, al: vis, lab: "δ+", labA: lab * 0.9, lc: "#9FD3FF" });
          it.push({ p: at[2], r: 0.16, c: HC, al: vis });
          ln.push({ a: at[0], b: at[1], c: "#E8EEF5", w: 4, al: vis * 0.9 }); ln.push({ a: at[0], b: at[2], c: "#E8EEF5", w: 4, al: vis * 0.9 });
          var near = (from >= 2 && to >= 2) ? 1 : (to >= 2 ? e : 0), ion = lerp(from >= 4 ? w.ion.out : w.ion.g, to >= 4 ? w.ion.out : w.ion.g, e);
          var idx = (w.ion === C ? dirsC : dirsA).indexOf(w.dir);
          if (near && (to >= 4 || idx <= 1)) ln.push({ a: w.toIon ? at[1] : at[0], b: ion, c: "#FFD45A", w: 2.5, al: near * (to >= 4 ? 1 : 0.85), d: 1 });
        });
        return { items: it, lines: ln };
      }
    };
  }

  var FIGS = { hyd: hydration };

  /* ===== الواجهة: ملء الشاشة، خطوات، تشغيل، رجوع ===== */
  function open(id) {
    var F = FIGS[id] && FIGS[id](); if (!F) return;
    var ov = document.createElement("div"); ov.className = "f3-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", F.title);
    ov.innerHTML = '<div class="f3-top"><button type="button" class="f3-back">العودة إلى الكتاب</button><div class="f3-tt"><b></b><small></small></div></div>' +
      '<canvas class="f3-cv"></canvas><div class="f3-hint">اسحب بإصبعك لتدوير الشكل</div>' +
      '<div class="f3-cap"><div class="f3-dots"></div><h4></h4><p></p></div>' +
      '<div class="f3-ctl"><button type="button" data-a="r" aria-label="من البداية">⟲</button><button type="button" data-a="b" aria-label="الخطوة السابقة">→</button>' +
      '<button type="button" data-a="p" class="f3-play" aria-label="تشغيل"></button><button type="button" data-a="n" aria-label="الخطوة التالية">←</button></div>';
    document.body.appendChild(ov); document.documentElement.classList.add("f3-lock");
    ov.querySelector(".f3-tt b").textContent = F.title; ov.querySelector(".f3-tt small").textContent = F.ref;
    var cv = ov.querySelector("canvas"), E = engine(cv), cur = 0, from = 0, t = 1, play = true, hold = 0, last = 0, time = 0, alive = true;
    var dots = ov.querySelector(".f3-dots");
    F.steps.forEach(function (s, i) { var d = document.createElement("button"); d.type = "button"; d.setAttribute("aria-label", "الخطوة " + AR(i + 1)); d.onclick = function () { go(i); play = false; ui(); }; dots.appendChild(d); });
    function ui() {
      ov.querySelector(".f3-cap h4").textContent = AR(cur + 1) + ". " + F.steps[cur].h;
      ov.querySelector(".f3-cap p").textContent = F.steps[cur].x;
      [].forEach.call(dots.children, function (d, i) { d.className = i === cur ? "on" : i < cur ? "dn" : ""; });
      var pb = ov.querySelector(".f3-play"); pb.textContent = play ? "❚❚" : "▶"; pb.setAttribute("aria-label", play ? "إيقاف" : "تشغيل");
    }
    function go(i) { if (i < 0 || i >= F.steps.length) return; from = cur; cur = i; t = 0; hold = 0; ui(); }
    ov.querySelector(".f3-ctl").onclick = function (e) {
      var a = e.target.getAttribute("data-a"); if (!a) return;
      if (a === "p") { play = !play; if (play && cur === F.steps.length - 1) go(0); ui(); }
      if (a === "n") { play = false; go(cur + 1); ui(); }
      if (a === "b") { play = false; go(cur - 1); ui(); }
      if (a === "r") { play = true; from = 0; cur = 0; t = 1; hold = 0; ui(); }
    };
    function close() { alive = false; window.removeEventListener("resize", E.size); window.removeEventListener("keydown", key); document.documentElement.classList.remove("f3-lock"); ov.remove(); }
    function key(e) { if (e.key === "Escape") close(); }
    ov.querySelector(".f3-back").onclick = close; window.addEventListener("keydown", key);
    window.addEventListener("resize", E.size); E.size(); ui();
    function loop(ts) {
      if (!alive) return; var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0; last = ts; time += dt;
      if (t < 1) t = Math.min(1, t + dt / 2.2); else if (play) { hold += dt; if (hold > 3.6) { if (cur < F.steps.length - 1) go(cur + 1); else { play = false; ui(); } } }
      var sc = F.build(from, cur, t, time); E.frame(dt, sc.items, sc.lines);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }
  window.__FIG3D = { open: open };
})();
