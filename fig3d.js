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
  /* عزل المقاطع اللاتينية والرموز والأرقام داخل الجمل العربية حتى لا تنقلب الإشارات والوحدات */
  function bidi(t) {
    return String(t).replace(/[A-Za-z0-9\u2070-\u209F\u00B9\u00B2\u00B3\u00BD\u00B0%\u2296\u29B5\u00D7\u00F7\u2248\u00B7\u00A0+\u2212=\u2192\u21CC\u0370-\u03FF\u2126_^.\/()\[\]][A-Za-z0-9\u2070-\u209F\u00B9\u00B2\u00B3\u00BD\u00B0%\u2296\u29B5\u00D7\u00F7\u2248\u00B7\u00A0+\u2212=\u2192\u21CC\u0370-\u03FF\u2126_^.\/()\[\] ]*/g, function (m) {
      var pre = "", post = "";
      while (/^[\s)\].]/.test(m)) { pre += m[0]; m = m.slice(1); }
      while (/[\s(\[.,]$/.test(m)) { post = m.slice(-1) + post; m = m.slice(0, -1); }
      if ((m.match(/\(/g) || []).length !== (m.match(/\)/g) || []).length) return pre + m + post;
      return m && /[A-Za-z0-9]/.test(m) ? pre + "\u2066" + m + "\u2069" + post : pre + m + post;
    });
  }
  function rich(el, t) { var h = bidi(t); if (!/\^\(|\u27E8|\u27EA/.test(h)) { el.textContent = h; return; }
    h = h.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\^\(([^)]*)\)/g, "<sup>$1</sup>").replace(/\u27E8([^\u27E9]*)\u27E9/g, "<sup>$1</sup>").replace(/\u27EA([^|\u27EB]*)\|([^\u27EB]*)\u27EB/g, '<span style="display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.1;font-size:.9em;margin:0 2px"><span style="border-bottom:1.5px solid currentColor;padding:0 3px">$1</span><span>$2</span></span>');
    el.innerHTML = h.replace(/\u2066([^\u2069]*)\u2069/g, '<bdi dir="ltr" style="white-space:nowrap">$1</bdi>'); }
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
    if (window.ResizeObserver) new ResizeObserver(function () { if (alive) size(); }).observe(cv);
    var api = {
      g: g, W: function () { return W; }, H: function () { return H; },
      say: function (t, k) { rich(msg, t); msg.className = "f3-msg " + (k || ""); },
      btns: function (list) {           /* [{t, f, cls}] */
        ctl.innerHTML = ""; list.forEach(function (b) { var e = document.createElement("button"); e.type = "button"; if (/[\^\u27E8\u27EA]/.test(b.t)) rich(e, b.t); else e.textContent = b.t; if (b.cls) e.className = b.cls; e.onclick = function () { b.f(e); }; ctl.appendChild(e); });
      },
      quiz: function (q) {
        var cap = ov.querySelector(".f3-cap"); ctl.innerHTML = "";
        cap.innerHTML = '<h4>' + (q.h || "سؤال على الدرس") + '</h4><p></p><div class="f3-opts"></div>'; rich(cap.querySelector("p"), q.q);
        q.o.forEach(function (o, i) {
          var b = document.createElement("button"); b.type = "button"; rich(b, o);
          b.onclick = function () { if (i === q.a) { b.className = "ok"; if (q.ok) rich(cap.querySelector("p"), q.ok); [].forEach.call(cap.querySelectorAll(".f3-opts button"), function (x) { x.disabled = true; }); } else { b.className = "no"; b.disabled = true; } };
          cap.querySelector(".f3-opts").appendChild(b);
        });
      },
      run: function (draw) { var t0 = 0; (function lp(ts) { if (!alive) return; t0 = t0 || ts; g.clearRect(0, 0, W, H); g.direction = "ltr"; draw((ts - t0) / 1000); requestAnimationFrame(lp); })(0); }
    };
    return api;
  }
  /* أدوات رسم بسيطة */
  function rtxt(g, s, x, y, sz, c, al) { g.direction = "rtl"; txt(g, s, x, y, sz, c, al); g.direction = "ltr"; }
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
    var fm = /^(\u2212?)\u27EA([^|]*)\|(.*)\u27EB$/.exec(String(val));
    if (fm) { fm = [fm[0], fm[2], fm[3], fm[1]]; if (fm[3]) txt(g, "−", x + 48 + 22, y + 18, 16, "#7CFFB2"); g.direction = "rtl"; txt(g, fm[1], x + 48, y + 10, 13, "#7CFFB2"); txt(g, fm[2], x + 48, y + 27, 13, "#7CFFB2"); g.direction = "ltr";
      g.strokeStyle = "#7CFFB2"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 34, y + 18.5); g.lineTo(x + 62, y + 18.5); g.stroke(); txt(g, unit, x + 48, y + 38, 9, "#AFC2E8"); return; }
    if (/π/.test(val)) rtxt(g, val, x + 48, y + 20, 20, "#7CFFB2"); else txt(g, val, x + 48, y + 20, 20, "#7CFFB2"); txt(g, unit, x + 48, y + 37, 10, "#AFC2E8");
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
      txt(g, "CH₃COOH", bx + bw * .11, base - HA * sc - 10, 9, "#FFC9D1"); txt(g, "CH₃COO⁻", bx + bw * .41, base - A * sc - 24, 9, "#D9CBFF");
    });
  }
  /* ===== الدفعة الثانية: الكيمياء الكهربائية (كيمياء ١٢ ف١، الوحدة الثانية) ===== */
  function strip(g, x, y, w, h, c, lb) { g.fillStyle = c; g.fillRect(x, y, w, h); g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 1; g.strokeRect(x, y, w, h); if (lb) txt(g, lb, x + w / 2, y - 10, 12, "#fff"); }
  function wire(g, pts, on, t) {
    g.strokeStyle = "#D7A649"; g.lineWidth = 3; g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke();
    if (!on) return; var L = [], tot = 0, i; for (i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
    for (var k = 0; k < 6; k++) { var s = ((t * 60 + k * tot / 6) % tot); for (i = 0; i < L.length; i++) { if (s <= L[i]) { var f = s / L[i]; ball(g, pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f, 6, ["#E6F0FF", "#4C9BFF", "#1A4FA8"], "", ""); break; } s -= L[i]; } }
  }
  function bridge(g, x1, x2, y, d) { g.strokeStyle = "rgba(230,240,255,.85)"; g.lineWidth = 12; g.beginPath(); g.moveTo(x1, y + d); g.lineTo(x1, y); g.lineTo(x2, y); g.lineTo(x2, y + d); g.stroke(); txt(g, "قنطرة ملحية", (x1 + x2) / 2, y - 14, 11, "#DDE6FF"); }

  /* ٦) الشكل ٢-٣ ص ٦٨–٦٩: الخلية الجلفانية (خارصين ونحاس) */
  function labGalv() {
    var L = shell("جرّب بنفسك: ابنِ خلية جلفانية", "الشكل ٢-٣ · كيمياء ١٢ ف١ · ص ٦٨–٦٩");
    var S = { zn: 0, cu: 0, w: 0, sb: 0 }, phase = 0;
    function steps() {
      var b = [];
      if (!S.zn) b.push({ t: "ضع لوح الخارصين في ZnSO₄", f: function () { S.zn = 1; chk(); } });
      if (!S.cu) b.push({ t: "ضع لوح النحاس في CuSO₄", f: function () { S.cu = 1; chk(); } });
      if (!S.w && S.zn && S.cu) b.push({ t: "صل السلك والفولتميتر", f: function () { S.w = 1; chk(); } });
      if (!S.sb && S.zn && S.cu) b.push({ t: "ضع القنطرة الملحية", f: function () { S.sb = 1; chk(); } });
      L.btns(b);
    }
    function chk() {
      if (S.w && !S.sb) L.say("الفولتميتر يقرأ صفرًا: الدائرة غير مكتملة. وظيفة القنطرة الملحية إكمال الدائرة الكهربائية والمحافظة على الاتزان الأيوني في المحلولين.", "bad");
      else if (S.w && S.sb) { L.say("اكتملت الخلية: فرق الجهد الكهربائي الناتج +1.10 V. تتدفق الإلكترونات في السلك. أي القطبين هو المصعد (الأنود)؟", "ok"); phase = 1;
        L.btns([{ t: "الخارصين Zn", f: function () { ans(1); } }, { t: "النحاس Cu", f: function () { ans(0); } }]); return; }
      else L.say("أكمل بناء الخلية.");
      steps();
    }
    function ans(ok) {
      if (!ok) { L.say("ليس النحاس: عند النحاس تحدث عملية اختزال لأيونات النحاس (II)، ويسمى المهبط (الكاثود). جرّب مرة أخرى.", "bad"); return; }
      phase = 2; L.say("صحيح: عند الخارصين تحدث أكسدة Zn(s) → Zn²⁺(aq) + 2e⁻ فهو المصعد (−)، وعند النحاس يحدث اختزال Cu²⁺(aq) + 2e⁻ → Cu(s) فهو المهبط (+).", "ok");
      L.btns([{ t: "إلى السؤال", f: function () { L.quiz({ q: "ما وظيفة القنطرة الملحية في الخلية الجلفانية؟", o: ["إكمال الدائرة الكهربائية والمحافظة على الاتزان الأيوني في المحلولين", "نقل الإلكترونات بين الوعاءين", "زيادة تركيز أيونات النحاس"], a: 0, ok: "صحيح. القنطرة الملحية تكمل الدائرة وتحافظ على الاتزان الأيوني، ولا تسمح بحركة الإلكترونات بين محلولي الوعاءين." }); } }]);
    }
    L.run(function (t) {
      var g = L.g, W = L.W(), H = L.H(), bw = W * .3, bh = H * .34, by = H * .42, x1 = W * .1, x2 = W * .6, on = S.w && S.sb;
      beaker(g, x1, by, bw, bh, .75, "rgba(220,230,240,.35)", "محلول ZnSO₄"); beaker(g, x2, by, bw, bh, .75, "rgba(60,140,255,.55)", "محلول CuSO₄");
      var ex1 = x1 + bw * .35, ex2 = x2 + bw * .55;
      if (S.zn) strip(g, ex1, by - 30, 16, bh * .75, "#AEB6C2", "Zn"); if (S.cu) strip(g, ex2, by - 30, 16, bh * .75, "#C8743A", "Cu");
      if (S.sb) bridge(g, x1 + bw * .78, x2 + bw * .2, by - 6, bh * .4);
      if (S.w) { wire(g, [[ex1 + 8, by - 30], [ex1 + 8, H * .12], [ex2 + 8, H * .12], [ex2 + 8, by - 30]], on, t); meter(g, W / 2 - 48, H * .12 - 22, on ? "1.10" : "0.00", "V"); }
      if (on) { txt(g, "المصعد (−)", ex1 + 8, by + bh + 36, 12, "#FFD45A"); txt(g, "المهبط (+)", ex2 + 8, by + bh + 36, 12, "#FFD45A"); }
    });
    L.say("ابنِ الخلية الجلفانية: ضع كل لوح في محلول أيوناته، ثم صل السلك والقنطرة الملحية وراقب الفولتميتر."); steps();
  }

  /* ٧) الشكلان ٢-٥ و٢-٦ ص ٧١–٧٢: قياس جهد القطب القياسي بقطب الهيدروجين */
  function labSHE() {
    var L = shell("جرّب بنفسك: قِس جهد القطب القياسي", "الشكلان ٢-٥ و٢-٦ · كيمياء ١٢ ف١ · ص ٧١–٧٢");
    var H2 = [{ n: "Cu²⁺/Cu", m: "Cu", c: "#C8743A", sol: "rgba(60,140,255,.55)", v: "0.34", s: 1, ok: "صحيح: النحاس هو القطب الموجب (المهبط)، فتستقبل أيونات Cu²⁺ الإلكترونات بسهولة أكبر من أيونات H⁺. لذلك E⦵ = +0.34 V." },
              { n: "Zn²⁺/Zn", m: "Zn", c: "#AEB6C2", sol: "rgba(220,230,240,.35)", v: "0.76", s: -1, ok: "صحيح: الخارصين هو القطب السالب (المصعد)، فاختزال أيونات Zn²⁺ أصعب من اختزال أيونات H⁺. لذلك E⦵ = −0.76 V." }];
    var cur = null, done = {};
    function pick() { cur = null; L.say("قطب الهيدروجين القياسي جهده صفر بالاصطلاح. اختر نصف-خلية لتوصلها به في الظروف القياسية."); L.btns(H2.map(function (h, i) { return { t: "صل " + h.n + (done[i] ? " ✓" : ""), f: function () { cur = i; sign(); } }; })); }
    function sign() {
      var h = H2[cur]; L.say("الفولتميتر يقرأ " + h.v + " V. انظر أي القطبين موجب، ثم اختر قيمة E⦵ للنصف-خلية " + h.n + ".");
      L.btns([{ t: "+" + h.v + " V", f: function () { ans(1); } }, { t: "−" + h.v + " V", f: function () { ans(-1); } }]);
    }
    function ans(s) {
      var h = H2[cur]; if (s !== h.s) { L.say("راجع القطبية: إذا كان قطب الهيدروجين هو الموجب فقيمة E⦵ للنصف-خلية الأخرى سالبة، وإذا كان هو السالب فهي موجبة.", "bad"); return; }
      done[cur] = 1; L.say(h.ok, "ok");
      if (Object.keys(done).length === 2) L.btns([{ t: "إلى السؤال", f: function () { L.quiz({ q: "ما قيمة جهد قطب الهيدروجين القياسي؟", o: ["0.00 V", "+0.34 V", "−0.76 V"], a: 0, ok: "صحيح. اصطُلح على اعتبار جهد قطب الهيدروجين القياسي مساويًا للصفر، في ظروف قياسية: تركيز 1.00 mol/L، ودرجة حرارة 298 K، وضغط 1 atm." }); } }]);
      else L.btns([{ t: "النصف-خلية الأخرى", f: pick }]);
    }
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), bw = W * .3, bh = H * .34, by = H * .42, x1 = W * .1, x2 = W * .6, h = cur != null ? H2[cur] : null;
      beaker(g, x2, by, bw, bh, .75, "rgba(200,220,255,.25)", "H⁺ 1.00 mol/L"); strip(g, x2 + bw * .45, by + bh * .4, 18, 22, "#2A2D33", ""); txt(g, "H₂(g) 1 atm", x2 + bw * .5, by - 40, 11, "#DDE6FF");
      g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 2; g.strokeRect(x2 + bw * .4, by - 28, 26, bh * .55);
      txt(g, "298 K", W / 2, by + bh + 20, 11, "#AFC2E8");
      if (h) { beaker(g, x1, by, bw, bh, .75, h.sol, h.n.split("/")[0] + " 1.00 mol/L"); strip(g, x1 + bw * .4, by - 30, 16, bh * .75, h.c, h.m); bridge(g, x1 + bw * .78, x2 + bw * .2, by - 6, bh * .4);
        g.strokeStyle = "#D7A649"; g.lineWidth = 3; g.beginPath(); g.moveTo(x1 + bw * .4 + 8, by - 30); g.lineTo(x1 + bw * .4 + 8, H * .12); g.lineTo(x2 + bw * .4 + 13, H * .12); g.lineTo(x2 + bw * .4 + 13, by - 28); g.stroke();
        meter(g, W / 2 - 48, H * .12 - 22, h.v, "V"); txt(g, h.s > 0 ? "+" : "−", x1 + bw * .4 + 8, H * .12 + 16, 18, "#FFD45A"); txt(g, h.s > 0 ? "−" : "+", x2 + bw * .4 + 13, H * .12 + 16, 18, "#FFD45A"); }
      else txt(g, "قطب الهيدروجين القياسي", x2 + bw / 2, by + bh + 36, 12, "#FFD45A");
    });
    pick();
  }

  /* ٨) الصورة ٢-٣ ص ٨١: فلز في محلول أيونات فلز آخر */
  function labMetal() {
    var L = shell("جرّب بنفسك: هل يحدث التفاعل؟", "الصورة ٢-٣ · كيمياء ١٢ ف١ · ص ٨١");
    var C = [{ t: "الخارصين في محلول Cu²⁺", m: "#AEB6C2", sol: [60, 140, 255], go: 1, ok: "حدث تفاعل: Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s). قيمة جهد الخلية القياسي +1.10 V موجبة، فالتفاعل تلقائي (قابل للحدوث)." },
             { t: "النحاس في محلول Zn²⁺", m: "#C8743A", sol: [220, 230, 240], go: 0, ok: "لا يحدث تفاعل: قيمة جهد الخلية القياسي للتفاعل العكسي −1.10 V سالبة، فهو غير قابل للحدوث." }];
    var cur = null, t0 = 0, now = 0, done = {};
    function menu() { L.btns(C.map(function (c, i) { return { t: c.t + (done[i] ? " ✓" : ""), f: function () { cur = i; t0 = now; L.say("راقب اللوح والمحلول، ثم احكم: هل حدث تفاعل؟"); L.btns([{ t: "حدث تفاعل", f: function () { ans(1); } }, { t: "لا يحدث تفاعل", f: function () { ans(0); } }]); } }; })); }
    function ans(k) {
      var c = C[cur]; if (now - t0 < 2.5) { L.say("انتظر قليلًا وراقب ما يحدث."); return; }
      if (k !== c.go) { L.say("راقب من جديد: " + (c.go ? "لون المحلول الأزرق يبهت ويترسب النحاس على اللوح." : "لا يتغيّر شيء على اللوح ولا في المحلول."), "bad"); return; }
      done[cur] = 1; L.say(c.ok, "ok");
      if (Object.keys(done).length === 2) L.btns([{ t: "إلى السؤال", f: function () { L.quiz({ q: "متى يكون تفاعل الأكسدة والاختزال تلقائيًا (قابلًا للحدوث)؟", o: ["إذا كانت قيمة جهد الخلية القياسي E⦵cell موجبة", "إذا كانت قيمة E⦵cell سالبة", "إذا كانت قيمة E⦵cell صفرًا"], a: 0, ok: "صحيح. التفاعل التلقائي هو التفاعل الذي يمكن أن يحدث إذا كانت قيمة E⦵cell للخلية موجبة." }); } }]);
      else menu();
    }
    L.run(function (t) {
      now = t; var g = L.g, W = L.W(), H = L.H(), bw = W * .44, bh = H * .5, bx = W * .28, by = H * .3, c = cur != null ? C[cur] : null;
      if (!c) { txt(g, "اختر تجربة", W / 2, H * .45, 16, "#DDE6FF"); return; }
      var e = c.go ? Math.min(1, (t - t0) / 4) : 0, s = c.sol, a = c.go ? .55 - .4 * e : (s[0] > 200 ? .35 : .55);
      beaker(g, bx, by, bw, bh, .75, "rgba(" + s.join(",") + "," + a + ")", c.go ? "Cu²⁺ 1.00 mol/L" : "Zn²⁺ 1.00 mol/L");
      var sx = bx + bw * .42; strip(g, sx, by - 40, 30, bh * .85, c.m, c.go ? "Zn" : "Cu");
      if (c.go) { g.globalAlpha = e; g.fillStyle = "#8A4A22"; g.fillRect(sx, by + bh * .25 + 4, 30, bh * .6 - 10); g.globalAlpha = 1; if (e > .2) txt(g, "Cu", sx + 15, by + bh * .6, 12, "#FFE0C2"); }
    });
    L.say("اختر: ضع فلزًا في محلول أيونات فلز آخر."); menu();
  }

  /* ٩) الصورة ٢-٥ والجدول ٢-١ ص ٨٢–٨٣: إحلال الهالوجينات */
  function labHalo() {
    var L = shell("جرّب بنفسك: أي هالوجين يحل محل الآخر؟", "الصورة ٢-٥ والجدول ٢-١ · كيمياء ١٢ ف١ · ص ٨٢–٨٣");
    var X = [{ n: "Cl₂", y: "Cl⁻", E: 1.36, s: "KCl", c: "rgba(225,240,190,.6)" }, { n: "Br₂", y: "Br⁻", E: 1.07, s: "KBr", c: "rgba(240,160,60,.75)" }, { n: "I₂", y: "I⁻", E: 0.54, s: "KI", c: "rgba(140,70,30,.85)" }];
    var hx = null, tube = null, t0 = 0, now = 0, seen = {};
    function m1() { hx = null; tube = null; L.say("اختر ماء الهالوجين الذي ستضيفه."); L.btns(X.map(function (x, i) { return { t: "ماء " + (["الكلور", "البروم", "اليود"][i]) + " " + x.n, f: function () { hx = i; m2(); } }; })); }
    function m2() { L.say("أضفه إلى أي محلول؟"); L.btns(X.map(function (x, j) { return { t: "محلول " + x.s, cls: j === hx ? "alt" : "", f: function () { if (j === hx) { L.say("هذا المحلول يحتوي أيونات الهالوجين نفسه، اختر محلولًا آخر.", "bad"); return; } tube = j; t0 = now; res(); } }; })); }
    function res() {
      var a = X[hx], b = X[tube], go = a.E > b.E; seen[hx + "" + tube] = go;
      L.say(go ? "حدث تفاعل: " + a.n + " (E⦵ = +" + a.E.toFixed(2) + " V) عامل مؤكسد أقوى من " + b.n + " (E⦵ = +" + b.E.toFixed(2) + " V)، فيؤكسد أيونات " + b.y + " إلى " + b.n + " ويتحول هو إلى " + a.y + "."
              : "لا يحدث تفاعل: " + a.n + " (E⦵ = +" + a.E.toFixed(2) + " V) عامل مؤكسد أضعف من " + b.n + " (E⦵ = +" + b.E.toFixed(2) + " V)، فلا يستطيع أكسدة أيونات " + b.y + ".", "ok");
      var k = Object.keys(seen), r = k.filter(function (q) { return seen[q]; }).length;
      L.btns(k.length >= 3 && r >= 1 && r < k.length ? [{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "أي الهالوجينات الآتية أقوى عامل مؤكسد؟", o: ["F₂", "Cl₂", "Br₂", "I₂"], a: 0, ok: "صحيح. تقل القدرة المؤكسدة للهالوجينات كلما اتجهنا من الأعلى إلى الأسفل في المجموعة 17، من F₂ إلى I₂، فالفلور أقواها (E⦵ = +2.87 V)." }); } }, { t: "تجربة أخرى", f: m1 }] : [{ t: "تجربة أخرى (" + k.length + " من ٣)", f: m1 }]);
    }
    L.run(function (t) {
      now = t; var g = L.g, W = L.W(), H = L.H();
      if (H > 300) [["F₂ + 2e⁻ ⇌ 2F⁻", "+2.87"], ["Cl₂ + 2e⁻ ⇌ 2Cl⁻", "+1.36"], ["Br₂ + 2e⁻ ⇌ 2Br⁻", "+1.07"], ["I₂ + 2e⁻ ⇌ 2I⁻", "+0.54"]].forEach(function (r, i) { txt(g, r[0] + "    " + r[1] + " V", W / 2, 20 + i * 20, 12, "#DDE6FF"); });
      var tx = W / 2 - 26, ty = H * .3, tw = 52, th = H * .5;
      g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 3; g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx, ty + th - 26); g.arc(tx + 26, ty + th - 26, 26, Math.PI, 0, true); g.lineTo(tx + tw, ty); g.stroke();
      if (tube == null) { txt(g, hx == null ? "" : "ماء " + X[hx].n, W / 2, ty + th + 24, 12, "#FFD45A"); return; }
      var a = X[hx], b = X[tube], go = a.E > b.E, e = Math.min(1, (t - t0) / 2.5), col = go && e > .3 ? b.c : "rgba(240,245,255,.25)";
      g.save(); g.beginPath(); g.moveTo(tx + 3, ty + th * .35); g.lineTo(tx + 3, ty + th - 26); g.arc(tx + 26, ty + th - 26, 23, Math.PI, 0, true); g.lineTo(tx + tw - 3, ty + th * .35); g.closePath(); g.fillStyle = col; g.globalAlpha = go ? Math.max(.4, e) : 1; g.fill(); g.restore();
      txt(g, "محلول " + b.s + " + ماء " + a.n, W / 2, ty + th + 24, 12, "#FFD45A"); if (go && e >= 1) txt(g, "تكوّن " + b.n, W / 2, ty - 16, 13, "#7CFFB2");
    });
    m1();
  }
  /* ===== الدفعة الثالثة: التركيز، والتحليل الكهربائي، وثابت أفوجادرو ===== */
  /* ١٠) القسم ٢-٤ والشكل ٢-١٨ ص ٨٦–٨٨: تأثير التركيز في جهد الاختزال ومعادلة نيرنست */
  function labConc() {
    var L = shell("جرّب بنفسك: غيّر التركيز وراقب الجهد", "القسم ٢-٤ والشكل ٢-١٨ · كيمياء ١٢ ف١ · ص ٨٦–٨٨");
    var Q = [{ eq: "Zn²⁺(aq) + 2e⁻ ⇌ Zn(s)", e0: "−0.76", t: "أصبح [Zn²⁺] أكبر من 1.00 mol/L", up: 1, v: "−0.61", why: "زيادة تركيز Zn²⁺ تزيح موضع الاتزان نحو اليمين، فتزداد قيمة Er (مثلًا −0.61 V)." },
             { eq: "Zn²⁺(aq) + 2e⁻ ⇌ Zn(s)", e0: "−0.76", t: "أصبح [Zn²⁺] أقل من 1.00 mol/L", up: 0, v: "−0.80", why: "نقص تركيز Zn²⁺ يزيح موضع الاتزان نحو اليسار، فتقل قيمة Er (مثلًا −0.80 V)." },
             { eq: "Fe³⁺ + e⁻ ⇌ Fe²⁺", e0: "+0.77", t: "أصبح [Fe³⁺] أكبر من 1.00 mol/L مع ثبات [Fe²⁺]", up: 1, v: "+0.85", why: "زيادة تركيز Fe³⁺ (في الطرف الأيسر) تزيد قيمة Er (مثلًا +0.85 V)." },
             { eq: "Fe³⁺ + e⁻ ⇌ Fe²⁺", e0: "+0.77", t: "أصبح [Fe²⁺] أكبر من 1.00 mol/L مع ثبات [Fe³⁺]", up: 0, v: "+0.70", why: "زيادة تركيز Fe²⁺ (في الطرف الأيمن) تقلل قيمة Er (مثلًا +0.70 V)." }];
    var k = 0, shown = null, part = 1, lg = 0, pts = [];
    function ask() { shown = null; var q = Q[k]; L.say(q.eq + "   E⦵ = " + q.e0 + " V. " + q.t + ". ماذا يحدث لقيمة جهد الاختزال Er؟");
      L.btns([{ t: "تزداد", f: function () { ans(1); } }, { t: "تقل", f: function () { ans(0); } }]); }
    function ans(u) { var q = Q[k]; if (u !== q.up) { L.say("فكّر بمبدأ لوشاتلييه: إلى أي طرف يزيح هذا التغيير موضع الاتزان؟", "bad"); return; }
      shown = q.v; L.say("صحيح: " + q.why, "ok");
      L.btns([k < Q.length - 1 ? { t: "الحالة التالية", f: function () { k++; ask(); } } : { t: "إلى معادلة نيرنست", f: nern }]); }
    function nern() { part = 2; lg = 0; pts = [];
      L.say("الخلية Cu(s) + 2Ag⁺(aq) ⇌ Cu²⁺(aq) + 2Ag(s) و E⦵cell = +0.46 V، مع ثبات [Cu²⁺] عند 1.00 mol/L. قلّل تركيز أيونات الفضة وراقب Ecell.");
      L.btns([{ t: "قلّل [Ag⁺] عشر مرات", f: function () { if (lg > -8) { lg--; pts.push(lg); } if (lg <= -8) done(); } }, { t: "أعد", cls: "alt", f: function () { lg = 0; pts = []; } }]); }
    function ec(l) { return 0.46 + 0.059 * l; }
    function done() { L.say("عند log[Ag⁺] = −8 تصبح Ecell ≈ −0.012 V. كلما قلّ تركيز Ag⁺ قلّت قيمة Ecell، كما في الشكل ٢-١٨.", "ok");
      L.btns([{ t: "إلى السؤال", f: function () { L.quiz({ q: "ما الصيغة المتوقع منك معرفتها لمعادلة نيرنست؟", o: ["Er = E⦵ − (0.059/z) log₁₀ Q", "Er = E⦵ + (0.059/z) log₁₀ Q", "Er = E⦵ × z × Q"], a: 0, ok: "صحيح. Er = E⦵ − (0.059/z) log₁₀ Q، حيث z عدد الإلكترونات المتبادلة في التفاعل، وQ حاصل ضرب تراكيز المواد الناتجة مقسومًا على حاصل ضرب تراكيز المواد المتفاعلة." }); } }]); }
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H();
      if (part === 1) { var q = Q[k]; txt(g, q.eq, W / 2, H * .2, 16, "#DDE6FF"); meter(g, W / 2 - 48, H * .4, shown || q.e0, shown ? "Er (V)" : "E⦵ (V)"); if (shown) txt(g, (q.up ? "↑ تزداد" : "↓ تقل"), W / 2, H * .4 + 66, 15, "#FFD45A"); return; }
      var gx = 50, gy = 20, gw = W - 70, gh = H * .7, Y = function (v) { return gy + gh - gh * (v + .1) / .6; }, X = function (l) { return gx + gw * (l + 8) / 8; };
      g.strokeStyle = "rgba(255,255,255,.3)"; g.lineWidth = 1; g.strokeRect(gx, gy, gw, gh);
      for (var v = 0; v <= .5; v += .1) txt(g, v.toFixed(1), gx - 16, Y(v), 9, "#AFC2E8"); for (var l = -8; l <= 0; l += 2) txt(g, String(l), X(l), gy + gh + 10, 9, "#AFC2E8");
      txt(g, "log[Ag⁺]", gx + gw / 2, gy + gh + 24, 10, "#AFC2E8"); txt(g, "Ecell / V", gx + 30, gy + 10, 10, "#AFC2E8");
      g.strokeStyle = "#7CFFB2"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(0), Y(ec(0))); pts.forEach(function (p) { g.lineTo(X(p), Y(ec(p))); }); g.stroke();
      ball(g, X(lg), Y(ec(lg)), 7, CB); meter(g, W - 116, gy + gh + 34, ec(lg).toFixed(3), "Ecell (V)");
    });
    ask();
  }

  /* ١١) الشكل ٢-٢٠ والجدول ٢-٤ ص ٩٢: التحليل الكهربائي لمصاهير الأملاح */
  function labElec() {
    var L = shell("جرّب بنفسك: حلّل المصهور كهربائيًا", "الشكل ٢-٢٠ والجدول ٢-٤ · كيمياء ١٢ ف١ · ص ٩٢");
    var S = [{ n: "كلوريد الخارصين ZnCl₂", c: "Zn²⁺", a: "Cl⁻", pc: "خارصين Zn", pa: "كلور Cl₂", h: ["Zn²⁺ + 2e⁻ → Zn", "2Cl⁻ → Cl₂ + 2e⁻"] },
             { n: "بروميد الماغنيسيوم MgBr₂", c: "Mg²⁺", a: "Br⁻", pc: "ماغنيسيوم Mg", pa: "بروم Br₂" },
             { n: "كلوريد البوتاسيوم KCl", c: "K⁺", a: "Cl⁻", pc: "بوتاسيوم K", pa: "كلور Cl₂" },
             { n: "يوديد الخارصين ZnI₂", c: "Zn²⁺", a: "I⁻", pc: "خارصين Zn", pa: "يود I₂" }];
    var cur = null, on = false, t0 = 0, now = 0, done = {}, P = [];
    function menu() { on = false; cur = null; L.say("اختر مصهورًا وشغّل التيار."); L.btns(S.map(function (s, i) { return { t: s.n + (done[i] ? " ✓" : ""), f: function () { cur = i; mk(); L.btns([{ t: "شغّل التيار", cls: "pri", f: function () { on = true; t0 = now; setTimeout(askC, 1800); } }]); L.say("المصهور يحتوي أيونات " + s.c + " و" + s.a + " حرة الحركة."); } }; })); }
    function mk() { P = []; for (var i = 0; i < 12; i++) P.push({ k: i % 2, x: .2 + Math.random() * .6, y: .2 + Math.random() * .6 }); }
    function opts(right, other, next) { var o = [right, other]; if (Math.random() < .5) o.reverse(); L.btns(o.map(function (x) { return { t: x, f: function () { if (x === right) next(); else L.say("راقب اتجاه حركة الأيونات: الأيونات الموجبة تتجه نحو المهبط، والسالبة نحو المصعد.", "bad"); } }; })); }
    function askC() { var s = S[cur]; L.say("تحركت الأيونات الموجبة " + s.c + " نحو المهبط (الكاثود). ماذا يتكوّن عند المهبط؟"); opts(s.pc, s.pa, askA); }
    function askA() { var s = S[cur]; L.say("صحيح: عند المهبط تكتسب " + s.c + " إلكترونات (اختزال) فيتكوّن " + s.pc + ". ماذا يتكوّن عند المصعد (الأنود)؟", "ok"); opts(s.pa, s.pc, fin); }
    function fin() { var s = S[cur]; done[cur] = 1; L.say("صحيح: عند المصعد تفقد " + s.a + " إلكترونات (أكسدة) فيتكوّن " + s.pa + "." + (s.h ? " " + s.h[0] + " (المهبط)، " + s.h[1] + " (المصعد)." : ""), "ok");
      if (Object.keys(done).length >= 2) L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "أثناء التحليل الكهربائي، أين يحدث الاختزال؟", o: ["عند المهبط (الكاثود)", "عند المصعد (الأنود)", "في الإلكتروليت بعيدًا عن القطبين"], a: 0, ok: "صحيح. يحدث الاختزال عند الكاثود لأن الأيونات تكتسب إلكترونات من المهبط، وتحدث الأكسدة عند الأنود لأن الأيونات تفقد إلكترونات عند المصعد." }); } }, { t: "مصهور آخر", f: menu }]);
      else L.btns([{ t: "مصهور آخر", f: menu }]); }
    L.run(function (t) {
      now = t; var g = L.g, W = L.W(), H = L.H(), bx = W * .12, by = H * .3, bw = W * .76, bh = H * .5;
      beaker(g, bx, by, bw, bh, .8, "rgba(255,170,90,.28)", cur != null ? "مصهور " + S[cur].n : "");
      var cx = bx + bw * .25, ax = bx + bw * .75; strip(g, cx - 8, by - 30, 16, bh * .8, "#5A6472", "المهبط (−)"); strip(g, ax - 8, by - 30, 16, bh * .8, "#5A6472", "المصعد (+)");
      g.strokeStyle = "#D7A649"; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, by - 30); g.lineTo(cx, H * .1); g.lineTo(ax, H * .1); g.lineTo(ax, by - 30); g.stroke();
      g.fillStyle = "#11203F"; g.fillRect(W / 2 - 30, H * .1 - 14, 60, 28); txt(g, "بطارية", W / 2, H * .1, 11, "#fff");
      if (cur == null) return; var s = S[cur], e = on ? Math.min(1, (t - t0) / 1.6) : 0;
      P.forEach(function (q) { var tx = q.k ? .75 : .25, x = q.x + (tx - q.x) * e * .85; ball(g, bx + x * bw, by + bh * (q.y * .7 + .2), 11, q.k ? CB : CO, q.k ? s.a : s.c, "#fff"); });
    });
    menu();
  }

  /* ١٢) مهارات عملية ٢-١ ص ٩٩–١٠٠: حساب ثابت أفوجادرو بالتحليل الكهربائي */
  function labAvog() {
    var L = shell("جرّب بنفسك: احسب ثابت أفوجادرو", "مهارات عملية ٢-١ · كيمياء ١٢ ف١ · ص ٩٩–١٠٠");
    var st = 0, t0 = 0, now = 0, mass = "56.53";
    function step(q, o, a, ok, next) { L.say(q); L.btns(o.map(function (x, i) { return { t: x, f: function () { if (i === a) { L.say(ok, "ok"); L.btns([{ t: "التالي", f: next }]); } else L.say("راجع الحساب: " + q, "bad"); } }; })); }
    function s0() { L.say("قطبان من النحاس في محلول كبريتات النحاس (II). ابدأ بوزن المصعد (الأنود)."); L.btns([{ t: "زن المصعد", f: function () { mass = "56.53"; L.say("كتلة المصعد في بداية التجربة 56.53 g. مرّر تيارًا شدته 0.20 A لمدة 34 دقيقة."); L.btns([{ t: "مرّر التيار 34 دقيقة", cls: "pri", f: function () { st = 1; t0 = now; mass = "—"; L.btns([]); L.say("يذوب النحاس من المصعد ويترسب على المهبط..."); setTimeout(function () { st = 2; L.btns([{ t: "زن المصعد من جديد", f: function () { mass = "56.40"; s1(); } }]); L.say("انتهت 34 دقيقة. أخرج المصعد واغسله وجففه ثم زنه."); }, 3500); } }]); } }]); }
    function s1() { step("كتلة المصعد في نهاية التجربة 56.40 g. ما كتلة النحاس المتآكلة من المصعد؟", ["0.13 g", "1.13 g", "0.31 g"], 0, "صحيح: 56.53 − 56.40 = 0.13 g.", s2); }
    function s2() { step("ما كمية الشحنة التي مرت في الخلية؟ (Q = I × t)", ["408 C", "6.8 C", "4080 C"], 0, "صحيح: Q = 0.20 × 34 × 60 = 408 C.", s3); }
    function s3() { step("لترسيب 0.13 g من النحاس يلزم 408 C. كم كولوم يلزم لترسيب مول واحد من النحاس (63.5 g)؟", ["199292 C", "99646 C", "53 C"], 0, "صحيح: (63.5 ÷ 0.13) × 408 = 199292 C.", s4); }
    function s4() { step("Cu²⁺ + 2e⁻ → Cu: يلزم مولان من الإلكترونات لإنتاج مول واحد من النحاس. فما شحنة المول الواحد من الإلكترونات؟", ["99646 C", "199292 C", "398584 C"], 0, "صحيح: 199292 × ½ = 99646 C.", s5); }
    function s5() { step("شحنة الإلكترون الواحد 1.60 × 10⁻¹⁹ C. ما قيمة ثابت أفوجادرو NA؟", ["6.2 × 10²³ mol⁻¹", "1.6 × 10²³ mol⁻¹", "6.2 × 10¹⁹ mol⁻¹"], 0, "صحيح: NA = 99646 ÷ (1.60 × 10⁻¹⁹) = 6.2 × 10²³ mol⁻¹ (تقرّب إلى رقمين معنويين)، وتتفق بشكل جيد مع القيمة الدقيقة 6.02 × 10²³ mol⁻¹.", function () {
      L.quiz({ q: "ما العلاقة بين ثابت فارادي F وثابت أفوجادرو NA وشحنة الإلكترون e؟", o: ["F = NA × e", "F = NA ÷ e", "NA = F × e"], a: 0, ok: "صحيح. F = NA × e، ومنها NA = F ÷ e." }); }); }
    L.run(function (t) {
      now = t; var g = L.g, W = L.W(), H = L.H(), bx = W * .15, by = H * .32, bw = W * .7, bh = H * .46, e = st === 1 ? Math.min(1, (t - t0) / 3.5) : st === 2 ? 1 : 0;
      beaker(g, bx, by, bw, bh, .78, "rgba(60,140,255,.5)", "كبريتات النحاس (II)");
      var aw = 22 - 6 * e, cw = 22 + 6 * e; strip(g, bx + bw * .7 - aw / 2, by - 30, aw, bh * .8, "#C8743A", "المصعد (+)"); strip(g, bx + bw * .3 - cw / 2, by - 30, cw, bh * .8, "#C8743A", "المهبط (−)");
      if (st === 1) for (var i = 0; i < 5; i++) { var f = ((t * .6 + i / 5) % 1); ball(g, bx + bw * (.68 - .36 * f), by + bh * (.3 + .1 * i), 7, CN, "", ""); }
      meter(g, 14, 12, mass === "—" ? "--.--" : mass, "كتلة المصعد (g)"); meter(g, W - 110, 12, st ? "0.20" : "0.00", "A");
      if (st) txt(g, st === 1 ? "⏱ " + Math.round(e * 34) + " دقيقة" : "⏱ 34 دقيقة", W / 2, 34, 13, "#FFD45A");
    });
    s0();
  }
  /* ===== الدفعة الرابعة: الطاقة (الوحدة الثالثة) ===== */
  /* ١٣) الشكل ٣-٢ والمثال ١ ص ١١٧: حلقة بورن-هابر لفلوريد الليثيوم */
  function labBorn() {
    var L = shell("جرّب بنفسك: ابنِ حلقة بورن-هابر", "الشكل ٣-٢ والمثال ١ · كيمياء ١٢ ف١ · ص ١١٧");
    var ST = [{ t: "تذرير الليثيوم: Li(s) → Li(g)", v: 161, lb: "ΔH⦵at[Li] = +161", sp: "Li(g) + ½F₂(g)" },
              { t: "تأيّن الليثيوم: Li(g) → Li⁺(g) + e⁻", v: 520, lb: "IE₁[Li] = +520", sp: "Li⁺(g) + ½F₂(g) + e⁻" },
              { t: "تذرير الفلور: ½F₂(g) → F(g)", v: 79, lb: "ΔH⦵at[F] = +79", sp: "Li⁺(g) + F(g) + e⁻" },
              { t: "الألفة الإلكترونية للفلور: F(g) + e⁻ → F⁻(g)", v: -328, lb: "EA₁[F] = −328", sp: "Li⁺(g) + F⁻(g)" }], k = 0, fin = 0;
    function next() {
      if (k >= ST.length) return calc();
      var o = ST.slice(k).map(function (s) { return s; }); o.sort(function () { return Math.random() - .5; });
      L.say("ابدأ من العناصر في حالاتها القياسية Li(s) + ½F₂(g). ما الخطوة " + ["الأولى", "الثانية", "الثالثة", "الرابعة"][k] + "؟ (ذرّر الفلز ثم أيّنه، ثم ذرّر اللافلز ثم أيّنه)");
      L.btns(o.map(function (s) { return { t: s.t, f: function () { if (s === ST[k]) { k++; next(); } else L.say("ليس بعد. عند إنشاء الحلقة: تذرير الفلز ثم تأيّنه، ثم تذرير اللافلز ثم تأيّنه بالألفة الإلكترونية.", "bad"); } }; }));
    }
    function calc() {
      L.say("اكتملت الخطوات ١–٤. اجمعها لتحصل على ΔH₁: (+161) + (+520) + (+79) + (−328) = ؟");
      L.btns([{ t: "+432 kJ/mol", f: function () { fin = 1; lat(); } }, { t: "+1088 kJ/mol", f: bad }, { t: "−432 kJ/mol", f: bad }]);
    }
    function bad() { L.say("أعد الجمع مع الانتباه للإشارات.", "bad"); }
    function lat() {
      L.say("ΔH₁ = +432 kJ/mol. ΔH⦵f لفلوريد الليثيوم = −617 kJ/mol. وفق قانون هس: ΔH⦵latt = ΔH⦵f − ΔH₁ = ؟", "ok");
      L.btns([{ t: "−1049 kJ/mol", f: function () { fin = 2; L.say("صحيح: ΔH⦵latt = (−617) − (+432) = −1049 kJ/mol.", "ok"); L.btns([{ t: "إلى السؤال", f: function () { L.quiz({ h: "سؤال من الكتاب", q: "احسب طاقة الشبكة البلورية لكلوريد الصوديوم: ΔH⦵f = −411، ΔH⦵at[Na] = +107، ΔH⦵at[½Cl₂] = +122، IE₁[Na] = +496، EA₁[Cl] = −348 (kJ/mol)", o: ["−788 kJ/mol", "−34 kJ/mol", "+788 kJ/mol"], a: 0, ok: "صحيح: ΔH₁ = 107 + 496 + 122 − 348 = +377 kJ/mol، ومنها ΔH⦵latt = −411 − 377 = −788 kJ/mol." }); } }]); } },
                { t: "−185 kJ/mol", f: bad }, { t: "+1049 kJ/mol", f: bad }]);
    }
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), sc = H * .8 / 1400, y0 = H * .5, lx = W * .06, lw = W * .5, cum = 0, i;
      function lvl(y, t, c) { g.strokeStyle = c || "#DDE6FF"; g.lineWidth = 2; g.beginPath(); g.moveTo(lx, y); g.lineTo(lx + lw, y); g.stroke(); txt(g, t, lx + lw / 2, y - 9, 10, c || "#DDE6FF"); }
      lvl(y0, "Li(s) + ½F₂(g)");
      for (i = 0; i < k; i++) { var a = y0 - cum * sc; cum += ST[i].v; var b = y0 - cum * sc; lvl(b, ST[i].sp);
        g.strokeStyle = ST[i].v > 0 ? "#7CFFB2" : "#FF8A8A"; g.lineWidth = 2.5; var ax = lx + 14 + i * 22; g.beginPath(); g.moveTo(ax, a); g.lineTo(ax, b); g.stroke(); txt(g, ST[i].lb, lx + lw + 8, (a + b) / 2, 10, "#FFD45A", "left"); }
      if (fin >= 2) { var yf = y0 + 617 * sc; lvl(yf, "LiF(s)", "#7CFFB2"); g.setLineDash([5, 4]); g.strokeStyle = "#FF8A8A"; g.beginPath(); g.moveTo(lx + lw - 14, y0 - cum * sc); g.lineTo(lx + lw - 14, yf); g.stroke(); g.setLineDash([]); txt(g, "ΔH⦵latt = −1049", lx + lw + 8, (y0 - cum * sc + yf) / 2, 10, "#FF8A8A", "left"); }
      if (fin >= 1) txt(g, "ΔH₁ = +432 kJ/mol", W * .3, H * .96, 12, "#7CFFB2");
    });
    next();
  }

  /* ١٤) مهارات عملية ٣-١ والشكل ٣-١٠ ص ١٢٤: قياس التغير في درجة الحرارة والاستقراء */
  function labCal() {
    var L = shell("جرّب بنفسك: قِس التغير في درجة الحرارة", "مهارات عملية ٣-١ والشكل ٣-١٠ · كيمياء ١٢ ف١ · ص ١٢٤");
    var P = [], m = 0, added = 0, ex = 0;
    function y(t) { return t < 5 ? 0 : t === 5 ? null : 8 - .35 * (t - 5); }       /* شكل المنحنى فقط، بلا أرقام على محور الحرارة */
    function ctl() {
      if (m < 4) { L.btns([{ t: "سجّل درجة الحرارة (الدقيقة " + (m + 1) + ")", f: function () { m++; P.push([m, y(m) + (Math.random() - .5) * .15]); ctl(); } }]); L.say("سجّل درجة حرارة المحلول كل دقيقة لمدة أربع دقائق قبل إضافة المادة."); return; }
      if (!added) { L.btns([{ t: "أضف المادة X عند الدقيقة 5", cls: "pri", f: function () { added = 1; m = 5; ctl(); } }]); L.say("في الدقيقة الخامسة أضف المادة X وحرّك. لا تسجّل القراءة في هذه الدقيقة."); return; }
      if (m < 12) { L.btns([{ t: "سجّل درجة الحرارة (الدقيقة " + (m + 1) + ")", f: function () { m++; P.push([m, y(m) + (Math.random() - .5) * .15]); ctl(); } }]); L.say("استمر بتسجيل درجة الحرارة كل دقيقة من الدقيقة السادسة."); return; }
      if (!ex) { L.btns([{ t: "مدّ الخطين إلى الدقيقة 5", cls: "pri", f: function () { ex = 1; ctl(); } }]); L.say("ارتفعت درجة الحرارة ثم بدأت تنخفض تدريجيًا. كيف نعرف درجة الحرارة القصوى لو حدث التفاعل فورًا؟"); return; }
      L.say("هذا هو الاستقراء: مددنا الخطين إلى الدقيقة الخامسة، فالتغير في درجة الحرارة ΔT = T₂ − T₁. الآن: سُخّن 50 mL من الماء فارتفعت درجة حرارته 8 K. احسب q = m × c × ΔT (c = 4.18 J/g K، وكثافة الماء 1.00 g/mL).", "ok");
      L.btns([{ t: "1672 J", f: function () { L.say("صحيح: q = 50 × 4.18 × 8 = 1672 J = 1.67 kJ (تقريب إلى ثلاثة أرقام معنوية).", "ok"); L.btns([{ t: "إلى السؤال", f: function () { L.quiz({ q: "ما المقصود بالاستقراء (Extrapolation)؟", o: ["تقدير لقيمة تتجاوز المعطاة في البيانات الموجودة بالفعل", "تسجيل القراءة نفسها مرتين", "حساب متوسط القراءات"], a: 0, ok: "صحيح. يمكن مدّ الخط المستقيم في التمثيل البياني إلى ما بعد النقاط لتقدير قيمة أكبر (أو أقل)." }); } }]); } },
        { t: "418 J", f: function () { L.say("راجع: m = 50 g لأن كثافة الماء 1.00 g/mL، وΔT = 8 K.", "bad"); } }, { t: "209 J", f: function () { L.say("راجع الضرب: 50 × 4.18 × 8.", "bad"); } }]);
    }
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), gx = 40, gy = 16, gw = W - 60, gh = H * .72, X = function (t) { return gx + gw * t / 12; }, Y = function (v) { return gy + gh - gh * (v + 1) / 10; };
      g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 1; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx, gy + gh); g.lineTo(gx + gw, gy + gh); g.stroke();
      for (var t = 0; t <= 12; t++) txt(g, String(t), X(t), gy + gh + 10, 9, "#AFC2E8"); txt(g, "الزمن (min)", gx + gw / 2, gy + gh + 24, 10, "#AFC2E8"); txt(g, "درجة الحرارة", gx + 34, gy + 4, 10, "#AFC2E8");
      if (added) { g.setLineDash([3, 4]); g.strokeStyle = "rgba(255,212,90,.6)"; g.beginPath(); g.moveTo(X(5), gy); g.lineTo(X(5), gy + gh); g.stroke(); g.setLineDash([]); txt(g, "X", X(5), gy + gh - 8, 11, "#FFD45A"); }
      P.forEach(function (p) { ball(g, X(p[0]), Y(p[1]), 5, CB); });
      if (ex) { g.setLineDash([6, 4]); g.strokeStyle = "#FFD45A"; g.lineWidth = 2; g.beginPath(); g.moveTo(X(1), Y(0)); g.lineTo(X(5), Y(0)); g.moveTo(X(12), Y(y(12))); g.lineTo(X(5), Y(8)); g.stroke(); g.setLineDash([]);
        g.strokeStyle = "#FF8A8A"; g.beginPath(); g.moveTo(X(5) - 6, Y(0)); g.lineTo(X(5) - 6, Y(8)); g.stroke(); txt(g, "ΔT", X(5) - 22, Y(4), 13, "#FF8A8A"); txt(g, "T₁", X(5) + 12, Y(0) + 10, 11, "#FFD45A"); txt(g, "T₂", X(5) + 12, Y(8) - 10, 11, "#FFD45A"); }
    });
    ctl();
  }
  /* ===== الدفعة الخامسة: مشتقات الهيدروكربونات (الوحدة الرابعة) ===== */
  function tubeLab(o) {   /* مختبر أنابيب عام: o.title,o.ref,o.items[{n,lab,col,res,ok}],o.ask,o.choices,o.intro,o.quiz,o.need */
    var L = shell(o.title, o.ref), cur = null, t0 = 0, now = 0, done = {};
    function menu() { cur = null; L.say(o.intro); L.btns(o.items.map(function (it, i) { return { t: it.n + (done[i] ? " ✓" : ""), f: function () { cur = i; t0 = now; L.say(o.ask); L.btns(o.choices.map(function (c, j) { return { t: c, f: function () { ans(j); } }; })); } }; })); }
    function ans(j) { var it = o.items[cur]; if (now - t0 < 2.2) { L.say("انتظر قليلًا وراقب الأنبوب."); return; }
      if (j !== it.res) { L.say("راقب الأنبوب جيدًا: " + o.hint, "bad"); return; }
      done[cur] = 1; L.say(it.ok, "ok");
      if (Object.keys(done).length >= (o.need || o.items.length)) L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz(o.quiz); } }, { t: "عيّنة أخرى", f: menu }]);
      else L.btns([{ t: "عيّنة أخرى", f: menu }]); }
    L.run(function (t) {
      now = t; var g = L.g, W = L.W(), H = L.H(), tx = W / 2 - 28, ty = H * .2, tw = 56, th = H * .58;
      g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 3; g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx, ty + th - 28); g.arc(tx + 28, ty + th - 28, 28, Math.PI, 0, true); g.lineTo(tx + tw, ty); g.stroke();
      if (cur == null) { txt(g, "اختر عيّنة", W / 2, ty + th + 24, 13, "#DDE6FF"); return; }
      var it = o.items[cur], e = Math.min(1, (t - t0) / 2), c0 = o.c0, c1 = it.col || o.c1 || c0, k = it.res === o.yes ? e : 0, kc = o.c1 ? e : k;
      g.save(); g.beginPath(); g.moveTo(tx + 3, ty + th * .3); g.lineTo(tx + 3, ty + th - 28); g.arc(tx + 28, ty + th - 28, 25, Math.PI, 0, true); g.lineTo(tx + tw - 3, ty + th * .3); g.closePath(); g.clip();
      g.fillStyle = c0; g.fillRect(tx, ty + th * .3, tw, th); if (kc) { g.globalAlpha = kc; g.fillStyle = c1; g.fillRect(tx, ty + th * .3, tw, th); g.globalAlpha = 1; }
      if (k && o.mirror) { g.fillStyle = "rgba(220,225,235," + k + ")"; g.fillRect(tx + 3, ty + th * .3, 8, th * .7); g.fillRect(tx + tw - 11, ty + th * .3, 8, th * .7); }
      if (k && o.ppt) { g.fillStyle = o.ppt; g.globalAlpha = k; g.fillRect(tx, ty + th - 30, tw, 30); g.globalAlpha = 1; }
      g.restore(); txt(g, it.lab, W / 2, ty + th + 24, 12, "#FFD45A"); if (o.heat) txt(g, "🔥 تسخين", W / 2, ty + th + 46, 11, "#FFB27A");
    });
    menu();
  }
  /* ١٥) الصورة ٤-٢ ص ١٤٠: الكشف عن مجموعة CH₃CH(OH)– (اختبار اليودوفورم) */
  function labIodo() { tubeLab({ title: "جرّب بنفسك: اختبار اليودوفورم", ref: "الصورة ٤-٢ · كيمياء ١٢ ف١ · ص ١٤٠", c0: "rgba(150,90,170,.45)", c1: "rgba(225,230,245,.9)", ppt: "#F2E38A", yes: 0, need: 4,
    intro: "أضف محلول اليود إلى الكحول مع كمية كافية من محلول مخفف من هيدروكسيد الصوديوم لإزالة اللون الأرجواني لليود. اختر الكحول.", ask: "هل تكوّن راسب أصفر؟", choices: ["تكوّن راسب أصفر", "لا يتكوّن راسب"],
    hint: "الراسب الأصفر (CHI₃) يتكوّن فقط إذا احتوى الكحول على المجموعة CH₃CH(OH)–.",
    items: [{ n: "الإيثانول CH₃CH₂OH", lab: "الإيثانول", res: 0, ok: "تكوّن راسب أصفر من ثلاثي يودوميثان CHI₃، لأن الإيثانول يحتوي المجموعة CH₃CH(OH)– (وفيها R ذرة هيدروجين)." },
            { n: "بروبان-٢-أول CH₃CH(OH)CH₃", lab: "بروبان-٢-أول", res: 0, ok: "تكوّن راسب أصفر (CHI₃)، لأن بروبان-٢-أول كحول ثانوي يحتوي المجموعة CH₃CH(OH)–." },
            { n: "الميثانول CH₃OH", lab: "الميثانول", res: 1, ok: "لا يتكوّن راسب: الميثانول لا يحتوي المجموعة CH₃CH(OH)–." },
            { n: "بروبان-١-أول CH₃CH₂CH₂OH", lab: "بروبان-١-أول", res: 1, ok: "لا يتكوّن راسب: ذرة الكربون التي تحمل مجموعة OH في بروبان-١-أول غير مرتبطة بمجموعة ميثيل CH₃، فلا توجد المجموعة CH₃CH(OH)–." }],
    quiz: { q: "ما الراسب الأصفر الذي يتكوّن في اختبار اليودوفورم؟", o: ["ثلاثي يودوميثان CHI₃", "يوديد الصوديوم NaI", "اليود I₂"], a: 0, ok: "صحيح. ثلاثي يودوميثان CHI₃ راسب أصفر يدل على وجود المجموعة CH₃CH(OH)–، ويُعرف من رائحته الطبية الخفيفة (اليودوفورم)." } }); }

  /* ١٦) الصور ٤-٣ و٤-٤ ص ١٤٢–١٤٣: التمييز بين الألدهيدات والكيتونات */
  function labAld() {
    var L = shell("جرّب بنفسك: ألدهيد أم كيتون؟", "الصورتان ٤-٣ و٤-٤ · كيمياء ١٢ ف١ · ص ١٤٢–١٤٣");
    var R = [{ n: "كاشف تولن", c0: "rgba(235,240,255,.3)", mir: 1, eq: "2Ag⁺ + RCHO + 3OH⁻ → 2Ag + RCOO⁻ + 2H₂O", yes: "تكوّنت مرآة فضية: الألدهيد عامل مختزل اختزل أيونات Ag⁺ إلى فضة، وتأكسد هو إلى أيون كربوكسيلات.", no: "لا يُلاحظ أي تغير عند تسخين الكيتون مع كاشف تولن، لأن الكيتون لا يتأكسد." },
             { n: "محلول فهلنج", c0: "rgba(60,140,255,.6)", col: "rgba(225,110,50,.9)", eq: "2Cu²⁺ + RCHO + 5OH⁻ → Cu₂O + RCOO⁻ + 3H₂O", yes: "تغيّر لون فهلنج الأزرق إلى برتقالي محمر غير شفاف بسبب تكوّن راسب أكسيد النحاس (I) Cu₂O.", no: "الكيتونات لا تتأكسد في هذا الاختبار، لهذا لا يتكوّن راسب من أكسيد النحاس (I)، ويبقى محلول فهلنج أزرق." }];
    var S = [{ n: "الإيثانال CH₃CHO", ald: 1 }, { n: "البروبانون CH₃COCH₃", ald: 0 }], r = null, s = null, t0 = 0, now = 0, seen = {};
    function m1() { r = null; s = null; L.say("اختر الكاشف."); L.btns(R.map(function (x, i) { return { t: x.n, f: function () { r = i; m2(); } }; })); }
    function m2() { L.say("أضف إليه عيّنة وسخّن."); L.btns(S.map(function (x, j) { return { t: x.n, f: function () { s = j; t0 = now; seen[r + "" + j] = 1; var a = R[r], b = S[j]; setTimeout(function () { L.say((b.ald ? a.yes + " " + a.eq : a.no), "ok"); L.btns(Object.keys(seen).length >= 3 ? [{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "مركب مجهول يكوّن راسبًا برتقاليًا محمرًا عند تسخينه مع محلول فهلنج. هل يُعدّ هذا المركب ألدهيدًا أم كيتونًا؟", o: ["ألدهيد", "كيتون"], a: 0, ok: "صحيح. الألدهيد يختزل أيونات Cu²⁺ في محلول فهلنج إلى Cu₂O، أما الكيتون فلا يتفاعل." }); } }, { t: "تجربة أخرى", f: m1 }] : [{ t: "تجربة أخرى (" + Object.keys(seen).length + " من ٣)", f: m1 }]); }, 2300); } }; })); }
    L.run(function (t) {
      now = t; var g = L.g, W = L.W(), H = L.H(), tx = W / 2 - 28, ty = H * .2, tw = 56, th = H * .58;
      g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 3; g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx, ty + th - 28); g.arc(tx + 28, ty + th - 28, 28, Math.PI, 0, true); g.lineTo(tx + tw, ty); g.stroke();
      if (r == null) return; var a = R[r], e = s != null && S[s].ald ? Math.min(1, (t - t0) / 2) : 0;
      g.save(); g.beginPath(); g.moveTo(tx + 3, ty + th * .3); g.lineTo(tx + 3, ty + th - 28); g.arc(tx + 28, ty + th - 28, 25, Math.PI, 0, true); g.lineTo(tx + tw - 3, ty + th * .3); g.closePath(); g.clip();
      g.fillStyle = a.c0; g.fillRect(tx, ty + th * .3, tw, th); if (e && a.col) { g.globalAlpha = e; g.fillStyle = a.col; g.fillRect(tx, ty + th * .3, tw, th); g.globalAlpha = 1; }
      if (e && a.mir) { g.fillStyle = "rgba(215,222,232," + e + ")"; g.fillRect(tx, ty + th * .3, tw, th); } g.restore();
      txt(g, a.n + (s != null ? " + " + S[s].n.split(" ")[0] : ""), W / 2, ty + th + 24, 12, "#FFD45A");
    });
    m1();
  }

  /* ١٧) ص ١٤٧–١٤٩: تفاعلات الكحولات (الإيثانول) */
  function labEtOH() {
    var L = shell("جرّب بنفسك: تفاعلات الإيثانول", "مهارات عملية ٤-٣ والصورة ٤-٨ والشكل ٤-٤ · كيمياء ١٢ ف١ · ص ١٤٧–١٤٩");
    var X = [{ n: "قطعة صوديوم", pr: "إيثوكسيد الصوديوم والهيدروجين", eq: "2C₂H₅OH + 2Na → 2C₂H₅O⁻Na⁺ + H₂", ok: "تتصاعد فقاعات غاز الهيدروجين بشدة أقل من تفاعل الصوديوم مع الماء، ويتكوّن إيثوكسيد الصوديوم، وهو مركب أيوني قاعدي، فإذا أُضيفت إليه قطرات من الفينولفثالين تحوّل لونه إلى الوردي.", fx: "b" },
             { n: "بروميد الصوديوم + حمض الكبريتيك المركّز (تسخين مرتد)", pr: "بروموإيثان", eq: "C₂H₅OH + HBr → C₂H₅Br + H₂O", ok: "يتكوّن بروموإيثان: تُستبدل المجموعة OH بذرة البروم (استبدال نيوكليوفيلي)، ويتجمع كقطرات زيتية تحت الماء.", fx: "o" },
             { n: "تمرير البخار فوق أكسيد الألومنيوم الساخن", pr: "الإيثين والماء", eq: "C₂H₅OH → CH₂=CH₂ + H₂O", ok: "يفقد الإيثانول جزيء ماء (تفاعل إزالة الماء)، ويُجمع غاز الإيثين.", fx: "g" }];
    var P = ["إيثوكسيد الصوديوم والهيدروجين", "بروموإيثان", "الإيثين والماء"], cur = null, t0 = 0, now = 0, done = {};
    function menu() { cur = null; L.say("اختر ما تضيفه إلى الإيثانول C₂H₅OH."); L.btns(X.map(function (x, i) { return { t: x.n + (done[i] ? " ✓" : ""), f: function () { cur = i; t0 = now; L.say("ما الناتج؟"); L.btns(P.map(function (p) { return { t: p, f: function () { if (p !== x.pr) { L.say("راجع نوع التفاعل: صوديوم = تفاعل مع فلز، هاليد الهيدروجين = استبدال، أكسيد الألومنيوم الساخن = إزالة الماء.", "bad"); return; } done[i] = 1; L.say(x.ok + " " + x.eq, "ok");
      L.btns(Object.keys(done).length >= 3 ? [{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "يتفاعل الصوديوم مع الإيثانول بشدة أقل من تفاعله مع الماء. وكلما كانت السلسلة الهيدروكربونية في الكحول أطول:", o: ["قلّت شدة التفاعل مع فلز الصوديوم", "زادت شدة التفاعل مع فلز الصوديوم", "لا يتفاعل الكحول مع الصوديوم"], a: 0, ok: "صحيح. كلما كانت السلسلة الهيدروكربونية في الكحول أطول، قلّت شدة التفاعل مع فلز الصوديوم." }); } }] : [{ t: "إضافة أخرى", f: menu }]); } }; })); } }; })); }
    L.run(function (t) {
      now = t; var g = L.g, W = L.W(), H = L.H(), bx = W * .25, by = H * .3, bw = W * .5, bh = H * .45;
      beaker(g, bx, by, bw, bh, .6, "rgba(230,235,250,.25)", "الإيثانول");
      if (cur == null) return; var x = X[cur], e = Math.min(1, (t - t0) / 2);
      if (x.fx === "b") { g.fillStyle = "rgba(255,120,200," + .45 * e + ")"; g.fillRect(bx + 3, by + bh * .4, bw - 6, bh * .6 - 3); strip(g, bx + bw / 2 - 10, by + bh * .38, 20, 10, "#C9CED6", ""); for (var i = 0; i < 8; i++) ball(g, bx + bw / 2 + Math.sin(i * 7) * 18, by + bh * .38 - ((t * 40 + i * 17) % (bh * .35)), 4, CH); txt(g, "H₂", bx + bw / 2 + 40, by + 10, 13, "#7CFFB2"); }
      if (x.fx === "o") { for (var j = 0; j < 5; j++) ball(g, bx + 30 + j * (bw - 60) / 4, by + bh - 14, 8 * e + 1, ["#FFF3D6", "#E7B76A", "#8A5A1C"], ""); txt(g, "C₂H₅Br", W / 2, by + bh + 30, 13, "#7CFFB2"); }
      if (x.fx === "g") { g.fillStyle = "#8A8F99"; g.fillRect(bx, by - 30, bw, 14); txt(g, "Al₂O₃ ساخن", W / 2, by - 44, 11, "#FFB27A"); for (var k = 0; k < 6; k++) ball(g, bx + bw * ((k / 6 + t * .3) % 1), by - 60 - 10 * Math.sin(t * 3 + k), 6 * e + 1, CB, ""); txt(g, "CH₂=CH₂", W / 2, by - 84, 13, "#7CFFB2"); }
    });
    menu();
  }

  /* ١٨) مهارات عملية ٤-٤ والشكل ٤-٧ ص ١٥١–١٥٣: أكسدة الكحولات بثنائي كرومات البوتاسيوم */
  function labCr() { tubeLab({ title: "جرّب بنفسك: صنّف الكحول بالأكسدة", ref: "مهارات عملية ٤-٤ والصورة ٤-٩ · كيمياء ١٢ ف١ · ص ١٥١–١٥٣", c0: "rgba(240,140,40,.85)", heat: 1, yes: 0, need: 3,
    intro: "أضف محلول ثنائي كرومات البوتاسيوم (VI) المحمّض بحمض الكبريتيك إلى الكحول وسخّن. اختر الكحول.", ask: "هل تغيّر لون المحلول البرتقالي إلى الأخضر؟", choices: ["تغيّر إلى الأخضر", "بقي برتقاليًا"],
    hint: "الكحول الأولي والثانوي يختزلان Cr₂O₇²⁻ البرتقالية إلى Cr³⁺ الخضراء، أما الكحول الثالثي فلا يتأكسد.",
    items: [{ n: "كحول أولي (الإيثانول)", lab: "كحول أولي", col: "rgba(40,150,90,.9)", res: 0, ok: "تحوّل اللون إلى الأخضر: تأكسد الكحول الأولي إلى ألدهيد (ثم إلى حمض كربوكسيلي بالتسخين الإضافي)، واختُزلت Cr₂O₇²⁻ إلى Cr³⁺." },
            { n: "كحول ثانوي (بروبان-٢-أول)", lab: "كحول ثانوي", col: "rgba(40,150,90,.9)", res: 0, ok: "تحوّل اللون إلى الأخضر: تأكسد الكحول الثانوي إلى كيتون (البروبانون)." },
            { n: "كحول ثالثي (٢-ميثيل بروبان-٢-أول)", lab: "كحول ثالثي", res: 1, ok: "بقي اللون برتقاليًا: الكحول الثالثي لا يتأكسد في الظروف الاعتيادية." }],
    quiz: { q: "ما ناتج أكسدة الكحول الثانوي؟", o: ["كيتون", "ألدهيد", "حمض كربوكسيلي"], a: 0, ok: "صحيح. يتأكسد الكحول الثانوي إلى كيتون، والأولي إلى ألدهيد ثم إلى حمض كربوكسيلي، ولا يحدث تفاعل للكحول الثالثي في الظروف الاعتيادية." } }); }

  /* ١٩) مهارات عملية ٤-٥ والشكل ٤-٦ ص ١٥٣: تقطير الإيثانال أم التسخين المرتد؟ */
  function labDist() {
    var L = shell("جرّب بنفسك: تقطير أم تسخين مرتد؟", "مهارات عملية ٤-٥ والشكل ٤-٦ · كيمياء ١٢ ف١ · ص ١٥٣");
    var mode = null, t0 = 0, now = 0, done = {};
    function menu() { mode = null; L.say("نؤكسد الإيثانول بثنائي كرومات البوتاسيوم (VI) المحمّضة. ماذا تريد أن تحضّر؟");
      L.btns([{ t: "الإيثانال (ألدهيد)", f: function () { pick(0); } }, { t: "حمض الإيثانويك (حمض كربوكسيلي)", f: function () { pick(1); } }]); }
    function pick(goal) { L.say("اختر طريقة التسخين المناسبة."); L.btns([{ t: "التقطير الفوري", f: function () { run(goal, 0); } }, { t: "التسخين المرتد (الارتجاع)", f: function () { run(goal, 1); } }]); }
    function run(goal, m) {
      if (goal !== m) { L.say(goal === 0 ? "بالتسخين المرتد يبقى الألدهيد في الدورق ويتأكسد إلى حمض كربوكسيلي. نحتاج تقطير الألدهيد فور تكوّنه." : "بالتقطير الفوري يخرج الألدهيد قبل أن يتأكسد إلى حمض، فلا نحصل على حمض الإيثانويك.", "bad"); return; }
      mode = m; t0 = now; done[goal] = 1;
      L.say(goal === 0 ? "صحيح: درجة غليان الألدهيد دائمًا أقل من درجة غليان الكحول الأولي، فيُقطّر الإيثانال بمجرد تكوّنه قبل أن يتأكسد أكثر. وله رائحة شبيهة برائحة التفاح المتعفّن." : "صحيح: التسخين المرتد يعيد الألدهيد إلى الدورق فيتأكسد بالكامل إلى حمض الإيثانويك.", "ok");
      L.btns(Object.keys(done).length >= 2 ? [{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "لماذا يُقطّر الألدهيد فور تكوّنه عند أكسدة الكحول الأولي؟", o: ["لأن درجة غليانه أقل من الكحول، ويجب منعه من التأكسد إلى حمض كربوكسيلي", "لأن الألدهيد لا يذوب في الماء", "لأن الكحول لا يتأكسد بالتسخين"], a: 0, ok: "صحيح. التقطير الفوري يمنع أكسدة الألدهيد إلى حمض كربوكسيلي، ودرجة غليانه أقل من الكحول الأولي." }); } }] : [{ t: "الهدف الآخر", f: menu }]);
    }
    L.run(function (t) {
      var g = L.g, W = L.W(), H = L.H(), fx = W * .3, fy = H * .62, r = Math.min(W, H) * .13; now = t;
      g.fillStyle = "rgba(240,140,40,.75)"; g.beginPath(); g.arc(fx, fy, r, 0, 6.2832); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.arc(fx, fy, r, 0, 6.2832); g.stroke();
      txt(g, "🔥", fx, fy + r + 18, 18); txt(g, "إيثانول + ثنائي كرومات محمّض", fx, fy + r + 40, 10, "#DDE6FF");
      if (mode == null) return; var e = Math.min(1, (t - t0) / 2.5);
      g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 6;
      if (mode === 0) { g.beginPath(); g.moveTo(fx, fy - r); g.lineTo(fx, fy - r - 40); g.lineTo(W * .78, fy - r + 30); g.stroke(); txt(g, "مكثّف", W * .55, fy - r - 30, 11, "#DDE6FF"); beaker(g, W * .72, fy - r + 40, 60, 70, .5 * e, "rgba(230,235,250,.5)", "الإيثانال"); for (var i = 0; i < 4; i++) ball(g, fx + (W * .78 - fx) * ((t * .5 + i / 4) % 1), fy - r - 40 + 70 * ((t * .5 + i / 4) % 1), 4, CH); }
      else { g.beginPath(); g.moveTo(fx, fy - r); g.lineTo(fx, fy - r - H * .35); g.stroke(); txt(g, "مكثّف مرتد", fx + 50, fy - r - H * .2, 11, "#DDE6FF"); for (var j = 0; j < 4; j++) ball(g, fx, fy - r - H * .35 * Math.abs(Math.sin(t * 1.5 + j)), 4, CH); g.globalAlpha = e; txt(g, "CH₃COOH", fx, fy, 13, "#7CFFB2"); g.globalAlpha = 1; }
    });
    menu();
  }
  /* ===== الفيزياء ١٢ ف١ — الدفعة الأولى: الجاذبية والمجال الكهربائي ===== */
  /* ف١) الشكل ١-٤ ص ٢٤: قانون التربيع العكسي لشدة مجال الجاذبية */
  function labGrav() {
    var L = shell("جرّب بنفسك: ابتعد عن الكوكب وراقب g", "الشكل ١-٤ · فيزياء ١٢ ف١ · ص ٢٤–٢٥");
    var n = 1, seen = {};
    function ctl() { L.btns([{ t: "أبعد الجسم", f: function () { if (n < 4) { n++; ask(); } } }, { t: "أقرب الجسم", cls: "alt", f: function () { if (n > 1) { n--; ask(); } } }]); }
    function ask() {
      if (n === 1) { L.say("الجسم على سطح الكوكب (r = R): g ≈ 9.81 N kg⁻¹. أبعده إلى ضعف المسافة من المركز."); ctl(); return; }
      L.say("الجسم على بُعد r = " + n + "R من مركز الكوكب. كم تصبح g مقارنة بقيمتها على السطح؟");
      var right = "1/" + (n * n), o = ["1/" + n, right, "1/" + (n * n * n)];
      L.btns(o.map(function (x) { return { t: "g₀ × " + x, f: function () { if (x !== right) { L.say("تذكّر: g = GM/r²، فشدة المجال تتناسب عكسيًا مع مربع المسافة.", "bad"); return; } seen[n] = 1;
        L.say("صحيح: g = g₀ × " + right + " ≈ " + (9.81 / (n * n)).toFixed(2) + " N kg⁻¹. خطوط المجال انتشرت على مساحة أكبر بـ " + (n * n) + " أمثال، فصار المجال أضعف.", "ok");
        if (Object.keys(seen).length >= 2) L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "إذا تضاعفت المسافة من مركز كوكب، فإن شدة مجال الجاذبية:", o: ["تقل إلى الربع", "تقل إلى النصف", "تتضاعف"], a: 0, ok: "صحيح. هذا قانون التربيع العكسي: g = GM/r²، فإذا تضاعفت المسافة انتشرت الخطوط على مساحة أكبر بأربعة أمثال." }); } }, { t: "أبعد الجسم", f: function () { if (n < 4) { n++; ask(); } } }]); else ctl(); } }; }));
    }
    L.run(function (t) {
      var g = L.g, W = L.W(), H = L.H(), cx = W * .22, cy = H * .5, R = Math.min(W, H) * .12, x = cx + R * n * .95 + 8;
      var gr = g.createRadialGradient(cx - R * .3, cy - R * .3, 4, cx, cy, R); gr.addColorStop(0, "#9BD3FF"); gr.addColorStop(1, "#1F5FA8"); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, 6.2832); g.fill();
      g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 1; for (var a = 0; a < 16; a++) { var an = a * Math.PI / 8; g.beginPath(); g.moveTo(cx + Math.cos(an) * W, cy + Math.sin(an) * W); g.lineTo(cx + Math.cos(an) * R, cy + Math.sin(an) * R); g.stroke(); }
      for (var k = 1; k <= 4; k++) { g.setLineDash([3, 5]); g.strokeStyle = "rgba(255,212,90,.35)"; g.beginPath(); g.arc(cx, cy, R * k * .95, -.6, .6); g.stroke(); g.setLineDash([]); txt(g, k + "R", cx + R * k * .95, cy - R * .7 - 6, 10, "#FFD45A"); }
      ball(g, x, cy, 10, CO, "m"); var len = 60 / (n * n); g.strokeStyle = "#7CFFB2"; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 12, cy); g.lineTo(x - 12 - len, cy); g.stroke();
      meter(g, W - 116, 12, (9.81 / (n * n)).toFixed(2), "g (N kg⁻¹)");
    });
    ask();
  }

  /* ف٢) الشكل ١-٩ ص ٣٤–٣٥: مدار القمر الصناعي الثابت بالنسبة إلى الأرض */
  function labOrbit() {
    var L = shell("جرّب بنفسك: ضع قمرًا صناعيًا ثابتًا", "الشكل ١-٩ · فيزياء ١٢ ف١ · ص ٣٤–٣٥");
    var G = 6.67e-11, M = 6.0e24, r = 6800, tries = 0, ok = false;
    function T(rk) { return 2 * Math.PI * Math.sqrt(Math.pow(rk * 1e3, 3) / (G * M)) / 3600; }
    function ctl() { L.btns([{ t: "− 5000 km", f: function () { r = Math.max(6800, r - 5000); chk(); } }, { t: "− 500 km", f: function () { r = Math.max(6800, r - 500); chk(); } }, { t: "+ 500 km", f: function () { r += 500; chk(); } }, { t: "+ 5000 km", f: function () { r = Math.min(60000, r + 5000); chk(); } }]); }
    function chk() { var h = T(r); if (Math.abs(h - 24) < .15) { ok = true; L.say("ممتاز! عند r ≈ " + r + " km يكون الزمن الدوري ≈ 24 ساعة، فيبقى القمر فوق النقطة نفسها على خط الاستواء. نصف قطر المدار ≈ 6.6 مرة قدر نصف قطر الأرض (6400 km).", "ok");
        L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "ما نصف قطر مدار القمر الصناعي الثابت بالنسبة إلى الأرض (من مركز الأرض)؟", o: ["≈ 42300 km", "≈ 6400 km", "≈ 384000 km"], a: 0, ok: "صحيح. من T² = (4π²/GM) r³ مع T = 24 h = 86400 s نجد r ≈ 4.23 × 10⁷ m، أي ≈ 42300 km." }); } }]); return; }
      L.say("الزمن الدوري T = " + h.toFixed(1) + " ساعة. " + (h < 24 ? "القمر يدور أسرع من الأرض: زد نصف قطر المدار." : "القمر يدور أبطأ من الأرض: قلّل نصف قطر المدار."), ""); ctl(); }
    L.run(function (t) {
      var g = L.g, W = L.W(), H = L.H(), cx = W / 2, cy = H * .48, sc = Math.min(W, H) * .44 / 60000, Re = 6400 * sc, h = T(r);
      var gr = g.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, Re); gr.addColorStop(0, "#9BD3FF"); gr.addColorStop(1, "#1F5FA8"); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, Math.max(Re, 6), 0, 6.2832); g.fill();
      var ea = t * 2 * Math.PI / 12; g.fillStyle = "#FFD45A"; g.beginPath(); g.arc(cx + Math.cos(ea) * Math.max(Re, 6), cy + Math.sin(ea) * Math.max(Re, 6), 3, 0, 6.2832); g.fill();
      g.strokeStyle = "rgba(255,255,255,.35)"; g.setLineDash([4, 5]); g.beginPath(); g.arc(cx, cy, r * sc, 0, 6.2832); g.stroke(); g.setLineDash([]);
      var sa = t * 2 * Math.PI / 12 * (24 / h); ball(g, cx + Math.cos(sa) * r * sc, cy + Math.sin(sa) * r * sc, 7, ok ? CB : CO);
      meter(g, 12, 12, String(r), "r (km)"); meter(g, W - 108, 12, h.toFixed(1), "T (h)");
      txt(g, "النقطة الصفراء: مكان على خط الاستواء", W / 2, H * .93, 11, "#FFD45A");
    });
    L.say("الأرض تدور دورة كل 24 ساعة. غيّر نصف قطر المدار حتى يصبح الزمن الدوري للقمر الصناعي 24 ساعة."); ctl();
  }

  /* ف٣) الشكل ٢-٨ ص ٤٨–٥١: المجال الكهربائي المنتظم بين لوحين E = V/d */
  function labPlates() {
    var L = shell("جرّب بنفسك: المجال بين لوحين متوازيين", "الشكل ٢-٨ · فيزياء ١٢ ف١ · ص ٤٨–٤٩");
    var V = 2000, d = 4, step = 0;
    function E() { return V / (d / 100); }
    function show() { L.say("فرق الجهد V = " + V + " V، والمسافة d = " + d + " cm. شدة المجال E = V/d = " + E().toFixed(0) + " V m⁻¹."); }
    function ctl() { L.btns([{ t: "V + 1000", f: function () { V = Math.min(5000, V + 1000); show(); n(); } }, { t: "V − 1000", f: function () { V = Math.max(1000, V - 1000); show(); n(); } }, { t: "d × 2", f: function () { if (d * 2 <= 8) d *= 2; show(); n(); } }, { t: "d ÷ 2", f: function () { if (d / 2 >= 2) d /= 2; show(); n(); } }]); }
    var cnt = 0; function n() { cnt++; if (cnt === 4) L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "لوحان متوازيان بينهما فرق جهد ثابت. إذا ضاعفنا المسافة بينهما فإن شدة المجال الكهربائي بينهما:", o: ["تقل إلى النصف", "تتضاعف", "تقل إلى الربع"], a: 0, ok: "صحيح. شدة المجال المنتظم E = V/d، فمضاعفة d مع ثبات V تجعل E نصف قيمتها." }); } }, { t: "تابع التجربة", f: ctl }]); else ctl(); }
    L.run(function (t) {
      var g = L.g, W = L.W(), H = L.H(), gap = H * .1 * d, top = H * .45 - gap / 2, x0 = W * .15, x1 = W * .85;
      g.fillStyle = "#E5484D"; g.fillRect(x0, top - 8, x1 - x0, 8); g.fillStyle = "#4C7BE5"; g.fillRect(x0, top + gap, x1 - x0, 8); txt(g, "+", x0 - 12, top - 4, 18, "#FF8A8A"); txt(g, "−", x0 - 12, top + gap + 4, 18, "#8AB4FF");
      var k = Math.round(V / 500); g.strokeStyle = "rgba(255,212,90,.8)"; g.lineWidth = 1.5; for (var i = 0; i < k; i++) { var x = x0 + (i + .5) * (x1 - x0) / k; g.beginPath(); g.moveTo(x, top); g.lineTo(x, top + gap); g.stroke(); g.beginPath(); g.moveTo(x - 4, top + gap * .6 - 6); g.lineTo(x, top + gap * .6); g.lineTo(x + 4, top + gap * .6 - 6); g.stroke(); }
      txt(g, "d = " + d + " cm", x1 + 2, top + gap / 2, 11, "#DDE6FF", "left"); meter(g, W / 2 - 48, H * .86 - 22, E().toFixed(0), "E (V m⁻¹)"); meter(g, 12, 10, String(V), "V (V)");
    });
    show(); ctl();
  }

  /* ف٤) الشكل ٢-١٠ ص ٥١: حزمة إلكترونات بين لوحين مشحونين */
  function labBeam() {
    var L = shell("جرّب بنفسك: وجّه حزمة الإلكترونات", "الشكل ٢-١٠ · فيزياء ١٢ ف١ · ص ٥١");
    var pol = 0, on = false, V = 1, t0 = 0, now = 0, seen = {};
    function ctl() { L.btns([{ t: "اللوح العلوي موجب", f: function () { pol = 1; on = true; t0 = now; ask(); } }, { t: "اللوح العلوي سالب", f: function () { pol = -1; on = true; t0 = now; ask(); } }, { t: "ضاعف فرق الجهد", cls: "alt", f: function () { V = V === 1 ? 2 : 1; on = true; t0 = now; L.say("فرق الجهد الآن " + (V === 2 ? "مضاعف: القوة F = eV/d تضاعفت فانحرفت الحزمة أكثر." : "عاد كما كان."), "ok"); ctl(); } }]); }
    function ask() { seen[pol] = 1; L.say("الإلكترون سالب الشحنة، فتؤثر عليه قوة نحو اللوح الموجب (عكس اتجاه خطوط المجال). سرعته الأفقية ثابتة، وتتسارع حركته الرأسية، فيتبع مسار قطع مكافئ.", "ok");
      if (Object.keys(seen).length >= 2) L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "ما شكل مسار إلكترون يدخل عموديًا على خطوط مجال كهربائي منتظم بين لوحين؟", o: ["قطع مكافئ", "خط مستقيم", "دائرة"], a: 0, ok: "صحيح. القوة على الإلكترون ثابتة ورأسية، وسرعته الأفقية ثابتة، فيتبع مسار قطع مكافئ، مثل كرة مقذوفة أفقيًا في مجال الجاذبية الأرضية." }); } }, { t: "جرّب مرة أخرى", f: ctl }]); else ctl(); }
    L.run(function (t) {
      now = t; var g = L.g, W = L.W(), H = L.H(), top = H * .3, bot = H * .62, x0 = W * .25, x1 = W * .9, cy = (top + bot) / 2;
      g.fillStyle = pol > 0 ? "#E5484D" : pol < 0 ? "#4C7BE5" : "#777"; g.fillRect(x0, top - 8, x1 - x0, 8); g.fillStyle = pol > 0 ? "#4C7BE5" : pol < 0 ? "#E5484D" : "#777"; g.fillRect(x0, bot, x1 - x0, 8);
      if (pol) { txt(g, pol > 0 ? "+" : "−", x1 + 12, top - 4, 18, "#fff"); txt(g, pol > 0 ? "−" : "+", x1 + 12, bot + 4, 18, "#fff"); }
      g.fillStyle = "#5A6472"; g.fillRect(8, cy - 10, W * .12, 20); txt(g, "مدفع إلكترونات", 8 + W * .06, cy - 22, 10, "#DDE6FF");
      if (!on || !pol) { g.strokeStyle = "rgba(124,180,255,.7)"; g.lineWidth = 3; g.beginPath(); g.moveTo(8 + W * .12, cy); g.lineTo(W, cy); g.stroke(); return; }
      var a = -pol * V * (bot - top) * .45, pts = []; for (var x = 8 + W * .12; x < W; x += 4) { var u = Math.max(0, (x - x0) / (x1 - x0)); var y = x < x0 ? cy : cy + a * Math.min(u, 1) * Math.min(u, 1) + (u > 1 ? 2 * a * (u - 1) : 0); if (y < top || y > bot) { pts.push([x, Math.max(top, Math.min(bot, y))]); break; } pts.push([x, y]); }
      g.strokeStyle = "rgba(124,180,255,.9)"; g.lineWidth = 3; g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke();
      var f = ((t - t0) * .6) % 1, p = pts[Math.floor(f * (pts.length - 1))]; if (p) ball(g, p[0], p[1], 5, CN, "", "");
    });
    L.say("الحزمة تدخل بين اللوحين عموديًا على خطوط المجال. اختر شحنة اللوح العلوي وراقب مسار الإلكترونات."); ctl();
  }

  /* ف٥) الشكلان ٢-١٤ و٢-١٥ ومهارة عملية ٢-٢ ص ٥٤: قانون كولوم */
  function labCoul() {
    var L = shell("جرّب بنفسك: استقصِ قانون كولوم", "الشكلان ٢-١٤ و٢-١٥ ومهارة عملية ٢-٢ · فيزياء ١٢ ف١ · ص ٥٤");
    var r = 4, seen = {};
    function F() { return 16 / (r * r); }
    function lab(f) { return f === 1 ? "F" : f > 1 ? (f % 1 ? f.toFixed(2) : f) + "F" : "F/" + Math.round(1 / f); }
    function ctl() { L.btns([2, 4, 8].map(function (x) { return { t: "المسافة " + x + " cm", f: function () { r = x; seen[x] = 1; L.say("المسافة بين مركزي الكرتين " + x + " cm. قراءة الميزان (القوة) = " + lab(F()) + "، مقارنة بقراءتها F عند 4 cm.", "ok"); if (Object.keys(seen).length >= 3) L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "مضاعفة المسافة الفاصلة بين شحنتين نقطيتين تجعل القوة بينهما:", o: ["ربع ما كانت عليه", "نصف ما كانت عليه", "ضعف ما كانت عليه"], a: 0, ok: "صحيح. وفق قانون كولوم F = Q₁Q₂/(4πε₀r²)، القوة تتناسب عكسيًا مع مربع المسافة بين المركزين." }); } }, { t: "تابع", f: ctl }]); else ctl(); } }; })); }
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), cx = W / 2, by = H * .72, sc = H * .055, ay = by - 18 - r * sc;
      g.fillStyle = "#11203F"; g.strokeStyle = "#D7A649"; g.lineWidth = 2; g.fillRect(cx - 60, by, 120, 40); g.strokeRect(cx - 60, by, 120, 40); txt(g, lab(F()), cx, by + 20, 16, "#7CFFB2"); txt(g, "ميزان إلكتروني", cx, by + 54, 10, "#AFC2E8");
      ball(g, cx, by - 14, 14, ["#F4F6FA", "#C9D1DC", "#7C8796"], "+", "#223"); g.strokeStyle = "#DDE6FF"; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, 8); g.lineTo(cx, ay - 14); g.stroke();
      ball(g, cx, ay, 14, ["#F4F6FA", "#C9D1DC", "#7C8796"], "+", "#223"); txt(g, "r = " + r + " cm", cx + 60, (ay + by - 14) / 2, 12, "#FFD45A");
    });
    L.say("كرتان فلزيتان مشحونتان بشحنتين موجبتين. أنزل الكرة العلوية أو ارفعها وراقب قراءة الميزان (القوة التنافرية)."); ctl();
  }
  /* ===== الفيزياء ١٢ ف١ — الدفعة الثانية: الدوائر الكهربائية ===== */
  /* ف٦) القسم ٣-٣ ص ٨٣–٨٤: المقاومة النوعية R = ρL/A */
  function labRes() {
    var L = shell("جرّب بنفسك: الطول والمقطع والمقاومة", "القسم ٣-٣ · فيزياء ١٢ ف١ · ص ٨٣–٨٤");
    var l = 1, a = 1, n = 0;
    function lab(x) { return x === 1 ? "R" : x > 1 ? x + "R" : "R/" + Math.round(1 / x); }
    function act(dl, da, why) { var nl = l * dl, na = a * da; if (nl > 4 || nl < .25 || na > 4 || na < .25) return; l = nl; a = na; n++; L.say(why + " المقاومة الآن " + lab(l / a) + ".", "ok"); ctl(); }
    function ctl() {
      var b = [{ t: "ضاعف الطول", f: function () { act(2, 1, "المقاومة تتناسب طرديًا مع الطول:"); } }, { t: "نصّف الطول", f: function () { act(.5, 1, "المقاومة تتناسب طرديًا مع الطول:"); } },
               { t: "ضاعف مساحة المقطع", f: function () { act(1, 2, "المقاومة تتناسب عكسيًا مع مساحة المقطع العرضي:"); } }, { t: "نصّف مساحة المقطع", f: function () { act(1, .5, "المقاومة تتناسب عكسيًا مع مساحة المقطع العرضي:"); } }];
      if (n >= 3) b.push({ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "سلك ثانٍ من المادة نفسها طوله ضعف طول الأول، ومساحة مقطعه العرضي ضعف مساحة الأول. مقاومته مقارنة بالأول:", o: ["تساوي R", "تساوي 2R", "تساوي 4R"], a: 0, ok: "صحيح. R = ρL/A: مضاعفة الطول تضاعف المقاومة، ومضاعفة المساحة تنصّفها، فتبقى R." }); } });
      L.btns(b);
    }
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), x0 = W * .1, len = W * .8 * l / 4, th = 4 + 5 * a, y = H * .45;
      g.fillStyle = "#5A6472"; g.fillRect(x0 - 10, y - 20, 10, 40); g.fillRect(x0 + len, y - 20, 10, 40);
      g.fillStyle = "#C8743A"; g.fillRect(x0, y - th / 2, len, th); txt(g, "L = " + lab(l).replace("R", "L"), x0 + len / 2, y + 30, 12, "#FFD45A"); txt(g, "A = " + lab(a).replace("R", "A"), x0 + len / 2, y - 26, 12, "#FFD45A");
      meter(g, W / 2 - 48, H * .72, lab(l / a), "المقاومة");
    });
    L.say("سلك من مادة واحدة بين مشبكين، ودرجة حرارته ثابتة. غيّر الطول ومساحة المقطع العرضي وراقب المقاومة. العلاقة: R = ρL/A"); ctl();
  }

  /* ف٧) الشكلان ٣-٩ و٣-١٦ ص ٨٧–٨٩: قانونا كيرشوف */
  function labKir() {
    var L = shell("جرّب بنفسك: قانونا كيرشوف", "الشكلان ٣-١٢ و٣-١٦ والمثال ٥ · فيزياء ١٢ ف١ · ص ٨٧–٨٩");
    var part = 1;
    function bad(m) { return function () { L.say(m, "bad"); }; }
    function p1() { part = 1; L.say("الشكل ٣-١٢: ستة أسلاك تلتقي عند نقطة واحدة. الأسهم تبيّن اتجاه كل تيار. احسب مجموع التيارات الداخلة إلى النقطة:");
      L.btns([{ t: "6.5 A", f: function () { L.say("صحيح: 3.0 + 2.5 + 1.0 = 6.5 A. والتيارات الخارجة: 4.0 + 0.5 + 2.0 = 6.5 A. المجموعان متساويان، فيتحقق القانون الأول لكيرشوف: الشحنة الكهربائية محفوظة.", "ok"); L.btns([{ t: "إلى القانون الثاني", f: p2 }]); } }, { t: "13 A", f: bad("اجمع التيارات التي تتجه أسهمها نحو النقطة فقط.") }, { t: "3.0 A", f: bad("ثلاثة تيارات تتجه نحو النقطة: 3.0 A و 2.5 A و 1.0 A.") }]); }
    function p2() { part = 2; L.say("دائرة توالي بها بطاريتان متعاكستان (6.0 V و 2.0 V) ومقاومتان (10 Ω و 30 Ω). نسير مع اتجاه عقارب الساعة. ما مجموع القوى الدافعة الكهربائية Σε؟");
      L.btns([{ t: "4.0 V", f: p3 }, { t: "8.0 V", f: bad("البطاريتان متعاكستان: القوة الدافعة للبطارية المعاكسة لاتجاه المسار سالبة، Σε = 6.0 − 2.0.") }, { t: "−4.0 V", f: bad("نسير في اتجاه البطارية 6.0 V، فتكون موجبة.") }]); }
    function p3() { L.say("صحيح: Σε = 6.0 V − 2.0 V = 4.0 V. ومجموع فروق الجهد ΣV = (I × 10) + (I × 30) = 40I. ساوِ بينهما: ما شدة التيار I؟", "ok");
      L.btns([{ t: "0.10 A", f: function () { part = 3; L.say("صحيح: 4.0 = 40I، إذن I = 0.1 A. القانون الثاني لكيرشوف: مجموع القوى الدافعة الكهربائية في أي مسار مغلق يساوي مجموع فروق الجهد الكهربائي فيه.", "ok");
        L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "القانون الأول لكيرشوف تعبير عن:", o: ["حفظ الشحنة الكهربائية", "حفظ الكتلة", "حفظ الزخم"], a: 0, ok: "صحيح. القانون الأول لكيرشوف تعبير عن حفظ الشحنة الكهربائية: الشحنة لا يمكن استحداثها أو إفناؤها." }); } }]); } },
        { t: "0.20 A", f: bad("ΣV = 40I وليس 20I: اجمع المقاومتين 10 + 30.") }, { t: "0.40 A", f: bad("استخدم Σε = 4.0 V وقسّمها على 40 Ω.") }]); }
    L.run(function (t) {
      var g = L.g, W = L.W(), H = L.H();
      if (part === 1) { var cx = W / 2, cy = H * .45, R = Math.min(W, H) * .34; ball(g, cx, cy, 6, CH);
        [[165, "3.0 A", 1], [100, "4.0 A", 0], [45, "2.5 A", 1], [-10, "0.5 A", 0], [225, "2.0 A", 0], [285, "1.0 A", 1]].forEach(function (s) { var an = s[0] * Math.PI / 180, x = cx + Math.cos(an) * R, y = cy - Math.sin(an) * R; g.strokeStyle = "#D7A649"; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(x, y); g.stroke();
          var f = ((t * .5) % 1), px = s[2] ? x + (cx - x) * f : cx + (x - cx) * f, py = s[2] ? y + (cy - y) * f : cy + (y - cy) * f; ball(g, px, py, 4, s[2] ? CN : CO); txt(g, s[1], cx + Math.cos(an) * (R + 22), cy - Math.sin(an) * (R + 14), 12, "#FFD45A"); });
        txt(g, "داخل ●", W * .2, H * .88, 11, "#7FB2FF"); txt(g, "خارج ●", W * .8, H * .88, 11, "#FF9F7F"); return; }
      var x0 = W * .12, x1 = W * .88, y0 = H * .22, y1 = H * .7; g.strokeStyle = "#D7A649"; g.lineWidth = 3; g.strokeRect(x0, y0, x1 - x0, y1 - y0);
      function cell(x, y, lb) { g.fillStyle = "#0C1B3A"; g.fillRect(x - 12, y - 14, 24, 28); g.fillStyle = "#fff"; g.fillRect(x - 6, y - 14, 3, 28); g.fillRect(x + 3, y - 8, 3, 16); txt(g, lb, x, y - 26, 12, "#FFD45A"); }
      cell(W * .35, y0, "6.0 V"); cell(W * .65, y0, "2.0 V");
      function res(x, y, lb) { g.fillStyle = "#0C1B3A"; g.fillRect(x - 30, y - 10, 60, 20); g.strokeStyle = "#fff"; g.lineWidth = 2; g.strokeRect(x - 30, y - 10, 60, 20); txt(g, lb, x, y + 26, 12, "#FFD45A"); }
      res(W * .35, y1, "10 Ω"); res(W * .65, y1, "30 Ω");
      if (part === 3) { txt(g, "I = 0.1 A", W / 2, (y0 + y1) / 2, 16, "#7CFFB2"); var per = 2 * ((x1 - x0) + (y1 - y0)), s = (t * 80) % per, px, py; if (s < x1 - x0) { px = x0 + s; py = y0; } else if (s < x1 - x0 + y1 - y0) { px = x1; py = y0 + s - (x1 - x0); } else if (s < 2 * (x1 - x0) + y1 - y0) { px = x1 - (s - (x1 - x0) - (y1 - y0)); py = y1; } else { px = x0; py = y1 - (s - 2 * (x1 - x0) - (y1 - y0)); } ball(g, px, py, 5, CB); }
      else txt(g, "↻ مسار مغلق", W / 2, (y0 + y1) / 2, 14, "#AFC2E8");
    });
    p1();
  }

  /* ف٨) الشكل ٣-٢٢ والمثال ٧ ص ٩٣–٩٤: القوة الدافعة الكهربائية والمقاومة الداخلية */
  function labEmf() {
    var L = shell("جرّب بنفسك: القوة الدافعة والمقاومة الداخلية", "الشكل ٣-٢٢ والمثال ٧ · فيزياء ١٢ ف١ · ص ٩٣–٩٤");
    var E = 6.0, r = 1.5, Rs = [13.5, 7.5, 4.5, 2.5], k = -1, P = [];
    function step() { if (k < Rs.length - 1) { k++; var R = Rs[k], I = E / (R + r), V = I * R; P.push([I, V]); L.say("R = " + R + " Ω: الأميتر يقرأ I = " + I.toFixed(2) + " A، والفولتميتر يقرأ V = " + V.toFixed(2) + " V. فرق الجهد الطرفي أقل من ε بسبب المقاومة الداخلية.", "ok"); }
      if (P.length >= 4) { L.say("لاحظ: كلما زادت شدة التيار قلّ فرق الجهد الطرفي، لأن V = ε − Ir. احسب r من القراءة الأولى: I = 0.40 A، وR = 13.5 Ω، وε = 6.0 V.", ""); L.btns([{ t: "r = 1.5 Ω", f: done }, { t: "r = 13.5 Ω", f: no }, { t: "r = 15 Ω", f: no }]); }
      else L.btns([{ t: "قلّل المقاومة المتغيّرة", f: step }]); }
    function no() { L.say("ε = I(R + r): 6.0 = 0.40 × (13.5 + r)، إذن 15 = 13.5 + r.", "bad"); }
    function done() { L.say("صحيح: 6.0 = 0.40 × 13.5 + 0.40r = 5.4 + 0.40r، إذن r = 0.60 ÷ 0.40 = 1.5 Ω.", "ok");
      L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "ما العلاقة بين فرق الجهد الطرفي V والقوة الدافعة الكهربائية ε للمصدر؟", o: ["V = ε − Ir", "V = ε + Ir", "V = ε × Ir"], a: 0, ok: "صحيح. فرق الجهد الطرفي = القوة الدافعة الكهربائية للمصدر − فرق الجهد الكهربائي عبر المقاومة الداخلية، أي V = ε − Ir." }); } }]); }
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), gx = 50, gy = 20, gw = W - 70, gh = H * .62, X = function (i) { return gx + gw * i / 2; }, Y = function (v) { return gy + gh - gh * v / 7; };
      g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 1; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx, gy + gh); g.lineTo(gx + gw, gy + gh); g.stroke();
      for (var v = 0; v <= 6; v += 2) txt(g, String(v), gx - 12, Y(v), 9, "#AFC2E8"); for (var i = 0; i <= 2; i += .5) txt(g, i.toFixed(1), X(i), gy + gh + 10, 9, "#AFC2E8"); txt(g, "V (V)", gx + 18, gy + 4, 10, "#AFC2E8"); txt(g, "I (A)", gx + gw - 14, gy + gh + 24, 10, "#AFC2E8");
      P.forEach(function (p) { ball(g, X(p[0]), Y(p[1]), 5, CB); });
      if (P.length >= 4) { g.setLineDash([5, 4]); g.strokeStyle = "#FFD45A"; g.beginPath(); g.moveTo(X(0), Y(E)); g.lineTo(X(2), Y(E - 2 * r)); g.stroke(); g.setLineDash([]); txt(g, "ε = 6.0 V", X(0) + 40, Y(E) - 10, 11, "#FFD45A"); }
      if (k >= 0) { meter(g, W - 214, H * .78, P[k][0].toFixed(2), "I (A)"); meter(g, W - 110, H * .78, P[k][1].toFixed(2), "V (V)"); txt(g, "R = " + Rs[k] + " Ω", 60, H * .82, 13, "#DDE6FF"); }
    });
    L.say("خلية قوتها الدافعة الكهربائية ε = 6.0 V متصلة بمقاومة متغيّرة (ريوستات) وأميتر، والفولتميتر بين طرفيها. قلّل المقاومة وسجّل القراءات."); L.btns([{ t: "ابدأ: R = 13.5 Ω", f: step }]);
  }

  /* ف٩) الشكل ٣-٢٦ ص ٩٧: مجزّئ الجهد الكهربائي */
  function labDiv() {
    var L = shell("جرّب بنفسك: مجزّئ الجهد الكهربائي", "الشكل ٣-٢٦ · فيزياء ١٢ ف١ · ص ٩٧");
    var R1 = 200, R2 = 200, seen = {};
    function vo() { return R2 / (R1 + R2) * 6.0; }
    function ctl() { L.btns([100, 200, 400, 600].map(function (x) { return { t: "R₂ = " + x + " Ω", f: function () { R2 = x; seen[x] = 1; L.say("V_out = (R₂ / (R₁ + R₂)) × V_in = (" + x + " / " + (200 + x) + ") × 6.0 = " + vo().toFixed(1) + " V.", "ok");
      if (Object.keys(seen).length >= 3) L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ h: "سؤال من الكتاب", q: "في الدائرة (أ) من الشكل ٣-٢٦: V_in = 6.0 V، وR₁ = R₂ = 200 Ω. ما قيمة V_out؟", o: ["3.0 V", "6.0 V", "1.5 V"], a: 0, ok: "صحيح. المقاومتان متساويتان، فيتوزّع فرق الجهد بينهما بالتساوي: V_out = 3.0 V، وهو نصف الجهد الكلي." }); } }, { t: "قيمة أخرى", f: ctl }]); else ctl(); } }; })); }
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), xl = W * .1, x = W * .32, y0 = H * .14, y1 = H * .8, ym = (y0 + y1) / 2;
      g.strokeStyle = "#D7A649"; g.lineWidth = 3; g.beginPath(); g.moveTo(xl, y0); g.lineTo(x, y0); g.lineTo(x, y1); g.lineTo(xl, y1); g.lineTo(xl, y0); g.stroke();
      g.fillStyle = "#0C1B3A"; g.fillRect(xl - 14, ym - 12, 28, 24); g.fillStyle = "#fff"; g.fillRect(xl - 14, ym - 6, 28, 3); g.fillRect(xl - 8, ym + 3, 16, 3);
      txt(g, "V_in = 6.0 V", xl - 4, y0 - 14, 12, "#FFD45A", "left");
      function res(y, lb) { g.fillStyle = "#0C1B3A"; g.fillRect(x - 12, y - 30, 24, 60); g.strokeStyle = "#fff"; g.lineWidth = 2; g.strokeRect(x - 12, y - 30, 24, 60); txt(g, lb, x + 20, y, 12, "#DDE6FF", "left"); }
      res((y0 + ym) / 2, "R₁ = " + R1 + " Ω"); res((ym + y1) / 2, "R₂ = " + R2 + " Ω");
      g.strokeStyle = "#D7A649"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, ym); g.lineTo(W * .97, ym); g.moveTo(x, y1); g.lineTo(W * .97, y1); g.stroke();
      meter(g, W * .97 - 96, (ym + y1) / 2 - 22, vo().toFixed(1), "V_out (V)");
    });
    L.say("دائرة مجزّئ جهد: بطارية 6.0 V ومقاومتان على التوالي، R₁ = 200 Ω. غيّر R₂ وراقب فرق الجهد الخارج V_out عبرها."); ctl();
  }
  /* ===== الفيزياء ١٢ ف١ — الدفعة الثالثة: المكثفات ===== */
  /* ف١٠) المثال ١ ص ١٢٠: Q = CV */
  function labCapQ() {
    var L = shell("جرّب بنفسك: اشحن المكثف", "السعة الكهربائية والمثال ١ · فيزياء ١٢ ف١ · ص ١٢٠");
    var C = 5.0, V = 0, seen = {};
    function ctl() { L.btns([3.0, 6.0, 9.0].map(function (v) { return { t: "V = " + v.toFixed(1) + " V", f: function () { V = v; seen[v] = 1; L.say("الشحنة Q = CV = 5.0 mF × " + v.toFixed(1) + " V = " + (C * v).toFixed(0) + " mC. إذا ضاعفت فرق الجهد تضاعفت الشحنة.", "ok");
      if (Object.keys(seen).length >= 3) L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ h: "سؤال من الكتاب", q: "مكثف سعته 5.0 mF يخزّن شحنة مقدارها 45 mC. احسب فرق الجهد الكهربائي بين لوحيه:", o: ["9.0 V", "225 V", "0.11 V"], a: 0, ok: "صحيح. V = Q / C = (45 × 10⁻³) ÷ (5.0 × 10⁻³) = 9.0 V." }); } }]); else ctl(); } }; })); }
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), cx = W / 2, y0 = H * .14, h = H * .5, n = Math.round(V * 2), i;
      g.fillStyle = "#9AA7B8"; g.fillRect(cx - 50, y0, 10, h); g.fillRect(cx + 40, y0, 10, h);
      for (i = 0; i < n; i++) { var y = y0 + 10 + i * (h - 20) / Math.max(1, n - 1); txt(g, "+", cx - 58, y, 13, "#FF8A7A"); txt(g, "−", cx + 58, y, 13, "#7FB2FF"); }
      txt(g, "C = 5.0 mF", cx, y0 + h + 20, 13, "#FFD45A");
      meter(g, W * .08, H * .78, V.toFixed(1), "V (V)"); meter(g, W * .92 - 96, H * .78, (C * V).toFixed(0), "Q (mC)");
    });
    L.say("مكثف سعته 5.0 mF. اختر فرق الجهد الكهربائي بين لوحيه وراقب الشحنة الكهربائية المخزّنة عليه. العلاقة: Q = CV"); ctl();
  }

  /* ف١١) الشكل ٤-٦ والجدول ٤-٢ والمهارة العملية ٤-١ ص ١٢٣: W = ½QV */
  function labCapW() {
    var L = shell("جرّب بنفسك: الطاقة المخزّنة في مكثف", "الشكل ٤-٦ والمهارة العملية ٤-١ · فيزياء ١٢ ف١ · ص ١٢٣");
    var q = 0;
    function add() { if (q >= 4) return; q++; var dW = q - .5, Wt = q * q / 2; L.say("الشحنة Q = " + q + ".0 mC، وفرق الجهد V = " + q + ".0 V. مساحة العمود الجديد ΔW = " + dW.toFixed(1) + " mJ، والطاقة الكلية W = " + Wt.toFixed(1) + " mJ.", "ok");
      if (q < 4) L.btns([{ t: "أضف 1.0 mC", f: add }]); else L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "شُحن المكثف حتى صارت شحنته 4.0 mC وفرق الجهد بين لوحيه 4.0 V. الطاقة المخزّنة فيه:", o: ["8.0 mJ", "16 mJ", "4.0 mJ"], a: 0, ok: "صحيح. W = ½ QV = ½ × 4.0 mC × 4.0 V = 8.0 mJ، وهي المساحة تحت منحنى (V − Q)." }); } }]); }
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), gx = 50, gy = 24, gw = W - 80, gh = H * .62, X = function (x) { return gx + gw * x / 4; }, Y = function (v) { return gy + gh - gh * v / 4; }, k;
      for (k = 0; k < q; k++) { g.fillStyle = k % 2 ? "rgba(200,120,220,.55)" : "rgba(200,120,220,.3)"; g.beginPath(); g.moveTo(X(k), Y(0)); g.lineTo(X(k), Y(k)); g.lineTo(X(k + 1), Y(k + 1)); g.lineTo(X(k + 1), Y(0)); g.closePath(); g.fill(); }
      g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 1; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx, gy + gh); g.lineTo(gx + gw, gy + gh); g.stroke();
      for (k = 0; k <= 4; k++) { txt(g, k + ".0", gx - 14, Y(k), 9, "#AFC2E8"); txt(g, k + ".0", X(k), gy + gh + 10, 9, "#AFC2E8"); }
      txt(g, "V (V)", gx + 18, gy - 8, 10, "#AFC2E8"); txt(g, "Q (mC)", gx + gw - 20, gy + gh + 24, 10, "#AFC2E8");
      g.strokeStyle = "#FFD45A"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(X(q), Y(q)); g.stroke();
      meter(g, W - 110, H * .8, (q * q / 2).toFixed(1), "W (mJ)");
    });
    L.say("مكثف غير مشحون. أضف الشحنة الكهربائية على دفعات مقدار كل منها 1.0 mC، وراقب كيف تساوي الطاقة المخزّنة المساحة تحت منحنى فرق الجهد مقابل الشحنة."); L.btns([{ t: "أضف 1.0 mC", f: add }]);
  }

  /* ف١٢) القسمان ٤-٣ و٤-٤ ص ١٢٤–١٢٧: التوازي والتوالي */
  function labCapC() {
    var L = shell("جرّب بنفسك: وصّل المكثفين", "توصيل المكثفات على التوازي والتوالي · فيزياء ١٢ ف١ · ص ١٢٤–١٢٧");
    var mode = 0, seen = {};
    function pick(m) { mode = m; seen[m] = 1; if (m === 1) L.say("على التوازي: C = C₁ + C₂ = 300 + 600 = 900 μF. السعة المكافئة أكبر من أكبر سعة.", "ok"); else L.say("على التوالي: 1/C = 1/C₁ + 1/C₂ = 1/300 + 1/600 = 0.005 μF⁻¹، إذن C = 200 μF. السعة المكافئة أقل من أي من السعتين.", "ok"); ctl(); }
    function ctl() { var b = [{ t: "على التوازي", f: function () { pick(1); } }, { t: "على التوالي", f: function () { pick(2); } }];
      if (seen[1] && seen[2]) b.push({ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ h: "سؤال من الكتاب", q: "مكثفان سعتاهما 300 μF و 600 μF موصلان على التوالي. السعة المكافئة لهما:", o: ["200 μF", "900 μF", "450 μF"], a: 0, ok: "صحيح. 1/C = 1/300 + 1/600 = 0.005 μF⁻¹، فتكون C = 200 μF." }); } }); L.btns(b); }
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), cx = W / 2, cy = H * .38;
      function cap(x, y, lb) { g.fillStyle = "#0C1B3A"; g.fillRect(x - 14, y - 22, 28, 44); g.fillStyle = "#fff"; g.fillRect(x - 7, y - 20, 4, 40); g.fillRect(x + 3, y - 20, 4, 40); txt(g, lb, x, y - 34, 12, "#FFD45A"); }
      g.strokeStyle = "#D7A649"; g.lineWidth = 3; g.beginPath();
      if (mode === 2) { g.moveTo(W * .1, cy); g.lineTo(W * .9, cy); g.stroke(); cap(W * .36, cy, "C₁ = 300 μF"); cap(W * .64, cy, "C₂ = 600 μF"); }
      else { var x0 = W * .3, x1 = W * .7, ya = cy - 40, yb = cy + 40; g.moveTo(W * .1, cy); g.lineTo(x0, cy); g.moveTo(x0, ya); g.lineTo(x0, yb); g.moveTo(x1, ya); g.lineTo(x1, yb); g.moveTo(x1, cy); g.lineTo(W * .9, cy); g.moveTo(x0, ya); g.lineTo(x1, ya); g.moveTo(x0, yb); g.lineTo(x1, yb); g.stroke(); cap(cx, ya, "C₁ = 300 μF"); cap(cx, yb + 6, ""); txt(g, "C₂ = 600 μF", cx, yb + 40, 12, "#FFD45A"); }
      if (mode) meter(g, cx - 48, H * .74, mode === 1 ? "900" : "200", "C (μF)");
    });
    L.say("مكثفان سعتاهما 300 μF و 600 μF. وصّلهما على التوازي ثم على التوالي، وقارن السعة المكافئة في الحالتين."); ctl();
  }

  /* ف١٣) الثابت الزمني والمثال ص ١٣٢–١٣٣: تفريغ مكثف */
  function labCapD() {
    var L = shell("جرّب بنفسك: فرّغ المكثف", "الثابت الزمني τ = RC والمثال · فيزياء ١٢ ف١ · ص ١٣٢–١٣٣");
    var I0 = .4, tau = .3, T = 1.2, t = 0, run = false, mark = 0, st = -1, now = 0;
    function cur() { return I0 * Math.exp(-t / tau); }
    function bad(m) { return function () { L.say(m, "bad"); }; }
    function after() { L.say("انتهى التفريغ تقريبًا. لاحظ أن التيار يضمحل أسّيًا: I = I₀ e^(−t/RC).", "");
      L.btns([{ t: "اقرأ التيار عند t = τ", f: function () { mark = 1; L.say("الثابت الزمني τ = RC = 600 Ω × 500 μF = 0.30 s. عندها I = 0.40 × e⁻¹ ≈ 0.15 A، أي نحو 37% من التيار الابتدائي.", "ok");
        L.btns([{ t: "كم يلزم ليصل التيار إلى 0.10 A؟", f: function () { L.say("عوّض في I = I₀ e^(−t/RC): 0.10 = 0.40 e^(−t/0.30). اختر الزمن:");
          L.btns([{ t: "0.42 s", f: function () { mark = 2; L.say("صحيح: e^(−t/0.30) = 0.25، فيكون t/0.30 = ln 4 = 1.386، إذن t = 1.386 × 0.30 ≈ 0.42 s.", "ok"); L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "الثابت الزمني τ لدائرة تتكوّن من مكثف ومقاومة يساوي:", o: ["RC", "R/C", "C/R"], a: 0, ok: "صحيح. τ = RC، وهو الزمن الذي يستغرقه التيار لينخفض إلى 1/e من قيمته الابتدائية، أي نحو 37% منها." }); } }]); } },
            { t: "0.30 s", f: bad("عند t = 0.30 s يكون التيار 0.15 A تقريبًا، أي ما زال أكبر من 0.10 A.") }, { t: "1.2 s", f: bad("e^(−t/0.30) = 0.10/0.40 = 0.25. خذ ln للطرفين.") }]); } }]); } }]); }
    L.run(function (tt) { now = tt;
      var g = L.g, W = L.W(), H = L.H(), gx = 52, gy = 24, gw = W - 80, gh = H * .58, X = function (s) { return gx + gw * s / T; }, Y = function (i) { return gy + gh - gh * i / .45; };
      if (run) { if (st < 0) st = tt; t = (tt - st) * .2; if (t >= T) { t = T; run = false; after(); } }
      g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 1; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx, gy + gh); g.lineTo(gx + gw, gy + gh); g.stroke();
      [0, .1, .2, .3, .4].forEach(function (i) { txt(g, i.toFixed(2), gx - 22, Y(i), 9, "#AFC2E8"); }); [0, .3, .6, .9, 1.2].forEach(function (s) { txt(g, s.toFixed(1), X(s), gy + gh + 10, 9, "#AFC2E8"); });
      txt(g, "I (A)", gx + 16, gy - 10, 10, "#AFC2E8"); txt(g, "t (s)", gx + gw - 10, gy + gh + 24, 10, "#AFC2E8");
      g.strokeStyle = "#7CFFB2"; g.lineWidth = 2.5; g.beginPath(); for (var s = 0; s <= t + 1e-9; s += .01) { var y = Y(I0 * Math.exp(-s / tau)); s ? g.lineTo(X(s), y) : g.moveTo(X(s), y); } g.stroke();
      if (mark >= 1) { g.setLineDash([4, 4]); g.strokeStyle = "#FFD45A"; g.beginPath(); g.moveTo(X(.3), gy + gh); g.lineTo(X(.3), Y(.147)); g.lineTo(gx, Y(.147)); g.stroke(); g.setLineDash([]); txt(g, "τ", X(.3), gy + gh + 22, 12, "#FFD45A"); }
      if (mark >= 2) { var t2 = .3 * Math.log(4); ball(g, X(t2), Y(.1), 5, CO); txt(g, "0.42 s", X(t2) + 26, Y(.1) - 12, 11, "#FFD45A"); }
      meter(g, W - 110, H * .8, cur().toFixed(2), "I (A)"); txt(g, "t = " + t.toFixed(2) + " s", 70, H * .84, 13, "#DDE6FF");
    });
    L.say("مكثف سعته 500 μF مشحون إلى 240 V، يُفرَّغ عبر مقاومة 600 Ω. التيار الابتدائي I₀ = 240 ÷ 600 = 0.40 A. ابدأ التفريغ وراقب التيار.");
    L.btns([{ t: "ابدأ التفريغ", f: function () { t = 0; mark = 0; st = -1; run = true; L.btns([]); } }]);
  }
  /* ===== الفيزياء ١٢ ف١ — الدفعة الرابعة: المغناطيسية والحث ===== */
  /* ف١٤) ص ١٤٨–١٥١: F = BIL (السؤال ٥ والشكل ٥-١٧) */
  function labMagF() {
    var L = shell("جرّب بنفسك: القوة على سلك في مجال مغناطيسي", "F = BIL والشكل ٥-١٧ · فيزياء ١٢ ف١ · ص ١٤٨–١٥١");
    var I = 0, par = false, seen = {};
    function F() { return par ? 0 : .06 * I * 2.5; }
    function ctl() { var b = [0.10, 0.20, 0.40].map(function (x) { return { t: "I = " + x.toFixed(2) + " A", f: function () { I = x; par = false; seen[x] = 1; L.say("السلك بزاوية قائمة مع المجال: F = BIL = 0.060 T × " + x.toFixed(2) + " A × 2.50 m = " + F().toFixed(3) + " N. إذا ضاعفت التيار تضاعفت القوة.", "ok"); ctl(); } }; });
      b.push({ t: "ضع السلك موازيًا للمجال", f: function () { par = true; seen.p = 1; L.say("السلك موازٍ للمجال المغناطيسي: لا توجد قوة تؤثر عليه (الشكل ٥-١٧). المعادلة F = BIL تُستخدم فقط عندما يكون المجال بزاوية قائمة مع التيار.", "ok"); ctl(); } });
      if (seen.p && Object.keys(seen).length >= 3) b.push({ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ h: "سؤال من الكتاب", q: "يتدفق تيار كهربائي شدته 0.20 A في سلك طوله 2.50 m موضوع بزاوية قائمة مع مجال مغناطيسي كثافة فيضه 0.060 T. القوة المؤثرة على السلك:", o: ["0.030 N", "0.30 N", "0.0030 N"], a: 0, ok: "صحيح. F = BIL = 0.060 × 0.20 × 2.50 = 0.030 N." }); } });
      L.btns(b); }
    L.run(function (t) {
      var g = L.g, W = L.W(), H = L.H(), y, x;
      g.strokeStyle = "rgba(120,170,255,.6)"; g.lineWidth = 1.5;
      for (y = H * .12; y < H * .66; y += H * .09) { g.beginPath(); g.moveTo(W * .06, y); g.lineTo(W * .94, y); g.stroke(); txt(g, "›", W * .9, y, 16, "#7FB2FF"); }
      txt(g, "B = 0.060 T", W * .2, H * .06, 12, "#7FB2FF");
      var cx = W / 2, cy = H * .39, dx = par ? W * .3 : 0, dy = par ? 0 : H * .26;
      g.strokeStyle = "#E8A13A"; g.lineWidth = 6; g.beginPath(); g.moveTo(cx - dx, cy - dy); g.lineTo(cx + dx, cy + dy); g.stroke();
      if (I) txt(g, (par ? "I →  " : "I ↓  ") + I.toFixed(2) + " A", cx + (par ? 0 : 64), cy + (par ? 22 : 40), 12, "#FFD45A");
      if (F()) { var k = .7 + .3 * Math.sin(t * 4); g.fillStyle = "rgba(124,255,178," + k + ")"; g.beginPath(); g.arc(cx, cy, 13, 0, Math.PI * 2); g.fill(); g.fillStyle = "#0B1530"; g.beginPath(); g.arc(cx, cy, 4, 0, Math.PI * 2); g.fill(); txt(g, "F", cx - 26, cy - 14, 14, "#7CFFB2"); txt(g, "⊙ القوة عمودية على الشاشة نحو الخارج", cx, H * .7, 11, "#AFC2E8"); }
      meter(g, W / 2 - 48, H * .76, F().toFixed(3), "F (N)");
    });
    L.say("سلك طوله 2.50 m في مجال مغناطيسي منتظم كثافة فيضه 0.060 T. اختر شدة التيار، ثم ضع السلك موازيًا للمجال وقارن."); ctl();
  }

  /* ف١٥) المثال الإثرائي ١ ص ١٥١: عزم الازدواج على ملف محرك */
  function labMotor() {
    var L = shell("جرّب بنفسك: محرك كهربائي بسيط", "الشكل ٥-١٨ والمثال الإثرائي ١ · فيزياء ١٢ ف١ · ص ١٥١");
    var st = 0;
    function s1() { st = 1; L.say("القوة على أحد ضلعي الملف: F = BIL = 0.10 T × 2.0 A × 0.05 m = 0.010 N. والقوة على الضلع المقابل مساوية لها في المقدار ومعاكسة في الاتجاه.", "ok"); L.btns([{ t: "احسب عزم الازدواج", f: s2 }]); }
    function s2() { st = 2; L.say("القوتان تشكلان ازدواجًا. عزم الازدواج = القوة × المسافة العمودية بين القوتين، أي 0.010 N × 0.08 m = 8.0 × 10⁻⁴ N m.", "ok");
      L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "عزم الازدواج لزوج القوى المؤثرتين على ملف المحرك يساوي:", o: ["مقدار إحدى القوتين × المسافة العمودية الفاصلة بينهما", "مجموع القوتين", "مقدار إحدى القوتين ÷ المسافة بينهما"], a: 0, ok: "صحيح. عزم الازدواج = القوة × المسافة العمودية الفاصلة بين القوتين، وهنا 0.010 × 0.08 = 8.0 × 10⁻⁴ N m." }); } }]); }
    L.run(function (t) {
      var g = L.g, W = L.W(), H = L.H(), cx = W / 2, cy = H * .4, a = st === 2 ? Math.sin(t * 2) * .4 : 0, r = W * .24, y;
      g.strokeStyle = "rgba(120,170,255,.5)"; g.lineWidth = 1.5; for (y = H * .1; y < H * .72; y += H * .1) { g.beginPath(); g.moveTo(W * .05, y); g.lineTo(W * .95, y); g.stroke(); txt(g, "›", W * .92, y, 16, "#7FB2FF"); }
      txt(g, "B = 0.10 T", W * .2, H * .05, 12, "#7FB2FF");
      var x1 = cx - r * Math.cos(a), y1 = cy - r * Math.sin(a), x2 = cx + r * Math.cos(a), y2 = cy + r * Math.sin(a);
      g.strokeStyle = "#E8503A"; g.lineWidth = 4; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      txt(g, "⊙", x1, y1, 20, "#FFD45A"); txt(g, "⊗", x2, y2, 20, "#FFD45A"); txt(g, "0.08 m", cx, cy + 46, 11, "#FFD45A");
      if (st) { g.strokeStyle = "#7CFFB2"; g.lineWidth = 3; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1, y1 - 50); g.moveTo(x2, y2); g.lineTo(x2, y2 + 50); g.stroke(); txt(g, "F", x1 - 12, y1 - 54, 13, "#7CFFB2"); txt(g, "F", x2 + 12, y2 + 54, 13, "#7CFFB2"); }
      meter(g, W / 2 - 48, H * .8, st === 2 ? "8.0×10⁻⁴" : st ? "0.010" : "—", st === 2 ? "العزم (N m)" : "F (N)");
    });
    L.say("ملف مستطيل في محرك كهربائي، تراه من الجانب: ضلعاه الحاملان للتيار طول كل منهما 0.05 m وعموديان على الشاشة (⊙ و ⊗)، والمسافة بينهما 0.08 m. المجال 0.10 T، والتيار 2.0 A."); L.btns([{ t: "احسب القوة على الضلع", f: s1 }]);
  }

  /* ف١٦) المثال ٣ ص ١٦٠: الفيض المغناطيسي Φ = BA cos θ */
  function labFlux() {
    var L = shell("جرّب بنفسك: الفيض المغناطيسي", "المثال ٣ والشكل ٥-٣٢ · فيزياء ١٢ ف١ · ص ١٦٠");
    var th = 0, seen = {}, val = { 0: "2.0 × 10⁻⁴", 60: "1.0 × 10⁻⁴", 90: "0" };
    function ctl() { var b = [0, 60, 90].map(function (d) { return { t: "θ = " + d + "°", f: function () { th = d; seen[d] = 1; L.say("الفيض Φ = BA cos θ = 2.0 × 10⁻³ T × 0.10 m² × cos " + d + "° = " + val[d] + " Wb.", "ok"); ctl(); } }; });
      if (Object.keys(seen).length >= 3) b.push({ t: "احسب الفيض الكلي", cls: "pri", f: function () { th = 0; L.say("عند θ = 0°: الفيض المغناطيسي الكلي NΦ = 2.0 × 10⁻⁴ Wb × 250 = 5.0 × 10⁻² Wb.", "ok"); L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ h: "سؤال من الكتاب", q: "ملف حلزوني مساحة مقطعه 0.10 m²، وعدد لفاته 250، يخترقه عموديًا مجال كثافة فيضه 2.0 × 10⁻³ T. الفيض المغناطيسي الكلي:", o: ["5.0 × 10⁻² Wb", "2.0 × 10⁻⁴ Wb", "5.0 × 10⁻⁵ Wb"], a: 0, ok: "صحيح. Φ = BA = 2.0 × 10⁻⁴ Wb، والفيض الكلي NΦ = 2.0 × 10⁻⁴ × 250 = 5.0 × 10⁻² Wb." }); } }]); } });
      L.btns(b); }
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), cx = W / 2, cy = H * .4, y, r = Math.cos(th * Math.PI / 180);
      g.strokeStyle = "rgba(120,170,255,.6)"; g.lineWidth = 1.5; for (y = H * .12; y < H * .7; y += H * .08) { g.beginPath(); g.moveTo(W * .05, y); g.lineTo(W * .95, y); g.stroke(); txt(g, "›", W * .92, y, 16, "#7FB2FF"); }
      txt(g, "B = 2.0 × 10⁻³ T", W * .25, H * .06, 12, "#7FB2FF");
      g.strokeStyle = "#E8A13A"; g.lineWidth = 4; g.beginPath(); g.ellipse(cx, cy, Math.max(3, H * .16 * r), H * .24, 0, 0, Math.PI * 2); g.stroke();
      txt(g, "θ = " + th + "°", W * .82, cy, 13, "#FFD45A"); txt(g, "N = 250", W * .18, H * .74, 12, "#FFD45A"); txt(g, "A = 0.10 m²", W * .82, H * .74, 12, "#FFD45A");
      meter(g, W / 2 - 48, H * .8, val[th], "Φ (Wb)");
    });
    L.say("ملف مساحته 0.10 m² وعدد لفاته 250 في مجال 2.0 × 10⁻³ T. θ الزاوية بين خطوط المجال والعمودي على مستوى الملف. غيّر الزاوية وراقب الفيض."); ctl();
  }

  /* ف١٧) المثالان ٤ و٥ ص ١٦٢–١٦٣: قانون فاراداي */
  function labFaraday() {
    var L = shell("جرّب بنفسك: قانون فاراداي", "المثالان ٤ و٥ والشكل ٥-٣٥ · فيزياء ١٢ ف١ · ص ١٦٢–١٦٣");
    var v = 0, seen = {};
    function e() { return .1 * .2 * v; }
    function ctl() { var b = [1.5, 3.0, 6.0].map(function (x) { return { t: "v = " + x.toFixed(1) + " m s⁻¹", f: function () { v = x; seen[x] = 1; L.say("في ثانية واحدة يمسح السلك مساحة " + (x * .2).toFixed(2) + " m²، فيتغيّر الفيض بمعدّل " + e().toFixed(3) + " Wb s⁻¹. القوة الدافعة المستحثة ε = Δ(NΦ)/Δt = " + e().toFixed(3) + " V.", "ok"); ctl(); } }; });
      if (Object.keys(seen).length >= 3) b.push({ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ h: "سؤال من الكتاب", q: "ملف بحث عدد لفاته 2500 ومساحة مقطعه 1.2 cm²، سُحب من بين قطبي مغناطيس في 0.10 s، فكان متوسط القوة الدافعة المستحثة 1.5 V. كثافة الفيض المغناطيسي بين القطبين:", o: ["0.50 T", "0.15 T", "5.0 T"], a: 0, ok: "صحيح. Δ(NΦ) = εΔt = 1.5 × 0.10 = 0.15 Wb، و B = 0.15 ÷ (1.2 × 10⁻⁴ × 2500) = 0.50 T." }); } });
      L.btns(b); }
    L.run(function (t) {
      var g = L.g, W = L.W(), H = L.H(), x0 = W * .12, x1 = W * .88, y0 = H * .14, y1 = H * .56, sp = v ? ((t * v * 20) % (x1 - x0)) : 0, x = x0 + sp, i, j;
      g.fillStyle = "rgba(120,170,255,.12)"; g.fillRect(x0, y0, x1 - x0, y1 - y0);
      for (i = x0 + 16; i < x1; i += 34) for (j = y0 + 16; j < y1; j += 34) txt(g, "⊗", i, j, 12, "#7FB2FF");
      txt(g, "B = 0.10 T", x1 - 40, y0 - 10, 12, "#7FB2FF");
      g.fillStyle = "rgba(255,212,90,.25)"; g.fillRect(x0, y0, x - x0, y1 - y0);
      g.strokeStyle = "#C8743A"; g.lineWidth = 8; g.beginPath(); g.moveTo(x, y0 - 6); g.lineTo(x, y1 + 6); g.stroke();
      txt(g, "0.20 m", x0 - 2, (y0 + y1) / 2, 11, "#FFD45A", "right"); if (v) txt(g, v.toFixed(1) + " m s⁻¹ →", Math.min(x + 50, x1 - 20), y1 + 18, 11, "#FFD45A");
      meter(g, W / 2 - 48, H * .76, e().toFixed(3), "ε (V)");
    });
    L.say("سلك طوله 0.20 m يتحرك بزاوية قائمة مع مجال كثافة فيضه 0.10 T. اختر السرعة وراقب القوة الدافعة الكهربائية المستحثة بين طرفيه."); ctl();
  }
  /* ===== الأحياء ١٢ ف١ ===== */
  /* أ١) ص ٥٧: تزاوج أحادي الهجين في الأرانب (مربع بانيت) */
  function labCross() {
    var L = shell("جرّب بنفسك: مربع بانيت", "تزاوج أحادي الهجين · أحياء ١٢ ف١ · ص ٥٧");
    var P = null, seen = {};
    function cross(a, b) { var g = [], i, j; for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) { var s = [a[i], b[j]].sort().join(""); g.push(s); } return g; }
    function go(a, b) { P = [a, b]; seen[a + b] = 1; var g = cross(a, b), br = g.filter(function (x) { return x.indexOf("B") >= 0; }).length;
      L.say("الأبوان " + a + " × " + b + ". الأبناء: " + g.join("، ") + ". النسبة المتوقعة: " + br + " فراء بنّي : " + (4 - br) + " فراء أبيض.", "ok"); ctl(); }
    function ctl() { var b = [{ t: "Bb × Bb", f: function () { go("Bb", "Bb"); } }, { t: "Bb × bb", f: function () { go("Bb", "bb"); } }];
      if (seen.BbBb && seen.Bbbb) b.push({ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "تزاوج أرنبان غير متماثلي الأليلات (Bb × Bb)، والأليل B للفراء البنّي سائد. النسبة المتوقعة للطرز المظهرية للأبناء:", o: ["3 فراء بنّي : 1 فراء أبيض", "1 فراء بنّي : 1 فراء أبيض", "جميعها فراء بنّي"], a: 0, ok: "صحيح. الأبناء BB و Bb و Bb و bb: ثلاثة بفراء بنّي وواحد بفراء أبيض. وهذه نسبة متوقعة تعتمد على الاحتمال، وقد تختلف النتيجة الفعلية." }); } });
      L.btns(b); }
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), s = Math.min(W * .26, H * .24), x0 = W / 2 - s, y0 = H * .2, i, j;
      if (!P) { txt(g, "اختر الأبوين", W / 2, H * .4, 15, "#AFC2E8"); return; }
      var a = P[0], b = P[1], kids = cross(a, b);
      txt(g, "♂ " + a, W / 2, y0 - 34, 13, "#7FB2FF"); txt(g, "♀ " + b, x0 - 30, y0 + s, 13, "#FF9FB2");
      for (j = 0; j < 2; j++) txt(g, a[j], x0 + s * (j + .5), y0 - 12, 14, "#7FB2FF");
      for (i = 0; i < 2; i++) txt(g, b[i], x0 - 12, y0 + s * (i + .5), 14, "#FF9FB2");
      for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) { var k = kids[i * 2 + j] ; var kk = [b[i], a[j]].sort().join(""), brown = kk.indexOf("B") >= 0;
        g.fillStyle = brown ? "rgba(150,95,50,.75)" : "rgba(235,235,235,.85)"; g.fillRect(x0 + s * j + 3, y0 + s * i + 3, s - 6, s - 6);
        txt(g, kk, x0 + s * (j + .5), y0 + s * (i + .4), 16, brown ? "#fff" : "#223"); txt(g, brown ? "بنّي" : "أبيض", x0 + s * (j + .5), y0 + s * (i + .7), 11, brown ? "#FFE7C2" : "#445"); }
    });
    L.say("الأليل B (فراء بنّي) سائد على الأليل b (فراء أبيض). اختر الأبوين وراقب مربع بانيت والطرز المظهرية المتوقعة للأبناء."); ctl();
  }

  /* أ٢) ص ٩٦–٩٨: تفاعل البوليميريز المتسلسل PCR */
  function labPCR() {
    var L = shell("جرّب بنفسك: تفاعل البوليميريز المتسلسل", "PCR والشكل ٣-٦ · أحياء ١٢ ف١ · ص ٩٦–٩٨");
    var stage = 0, cyc = 0, T = 25, need = [95, 60, 72], name = ["التمسخ", "الالتصاق", "الإطالة"];
    function bad() { L.say("ليست درجة الحرارة المطلوبة لمرحلة " + name[stage] + ". حاول مرة أخرى.", "bad"); }
    function why(s) { return ["عند 95°C تقريبًا تنكسر الروابط الهيدروجينية بين أزواج القواعد، فينفصل شريطا DNA.", "عند 60°C تقريبًا ترتبط البادئات بتتابع القواعد على كلا الشريطين.", "عند 72°C تقريبًا يستخدم إنزيم Taq بوليميريز النيوكليوتيدات الحرة dNTPs لبناء أشرطة جديدة."][s]; }
    function ctl() { L.btns([95, 72, 60].map(function (t) { return { t: t + "°C", f: function () { if (t !== need[stage]) return bad(); T = t; L.say(why(stage), "ok"); stage++; if (stage === 3) { stage = 0; cyc++; L.say("انتهت الدورة " + cyc + ": عدد جزيئات DNA المزدوجة الآن " + Math.pow(2, cyc) + ". كل دورة تضاعف العدد.", "ok"); } if (cyc >= 3) return fin(); ctl(); } }; })); }
    function fin() { L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ h: "سؤال من الكتاب", q: "كم عدد جزيئات DNA التي يمكن تكوينها من جزيء DNA مزدوج واحد بعد 8 دورات من PCR؟", o: ["256", "16", "64"], a: 0, ok: "صحيح. كل دورة تضاعف العدد: 2⁸ = 256 جزيئًا." }); } }]); }
    L.run(function (t) {
      var g = L.g, W = L.W(), H = L.H(), n = Math.pow(2, cyc), i, y;
      txt(g, "درجة حرارة الجهاز", W / 2 + 40, H * .07, 13, "#DDE6FF"); txt(g, T + "°C", W / 2 - 60, H * .07, 15, T >= 90 ? "#FF8A7A" : T >= 70 ? "#FFD45A" : "#7FB2FF");
      for (i = 0; i < Math.min(n, 8); i++) { y = H * .17 + i * H * .065; var sep = stage === 1 || stage === 2 ? 6 : 0;
        g.strokeStyle = "#7CFFB2"; g.lineWidth = 3; g.beginPath(); g.moveTo(W * .2, y - 3 - sep); g.lineTo(W * .8, y - 3 - sep); g.stroke();
        g.strokeStyle = "#7FB2FF"; g.beginPath(); g.moveTo(W * .2, y + 3 + sep); g.lineTo(W * .8, y + 3 + sep); g.stroke(); }
      if (n > 8) txt(g, "… و" + (n - 8) + " جزيئات أخرى", W / 2, H * .72, 12, "#AFC2E8");
      meter(g, W / 2 - 48, H * .78, String(n), "جزيئات DNA");
      txt(g, "المرحلة التالية: " + name[stage], W / 2, H * .7 + (n > 8 ? 18 : 0), 12, "#DDE6FF");
    });
    L.say("جهاز PCR فيه عيّنة DNA وبادئات ونيوكليوتيدات حرة وإنزيم Taq بوليميريز. اضبط درجة الحرارة المناسبة لكل مرحلة بالترتيب: التمسخ، ثم الالتصاق، ثم الإطالة. نفّذ 3 دورات."); ctl();
  }

  /* أ٣) ص ٩٨: الفصل الكهربائي الهلامي */
  function labGel() {
    var L = shell("جرّب بنفسك: الفصل الكهربائي الهلامي", "الفصل الكهربائي الهلامي · أحياء ١٢ ف١ · ص ٩٨");
    var on = false, t0 = -1, prog = 0;
    L.run(function (t) {
      var g = L.g, W = L.W(), H = L.H(), x0 = W * .12, x1 = W * .88, y0 = H * .14, y1 = H * .64;
      if (on) { if (t0 < 0) t0 = t; prog = Math.min(1, (t - t0) / 5); if (prog >= 1 && on) { on = false; done(); } }
      g.fillStyle = "rgba(190,220,255,.16)"; g.fillRect(x0, y0, x1 - x0, y1 - y0);
      txt(g, "− القطب السالب", W / 2, y0 - 14, 12, "#7FB2FF"); txt(g, "+ القطب الموجب", W / 2, y1 + 16, 12, "#FF8A7A");
      var lanes = [W * .24, W * .4, W * .56], frag = [[1, .35], [.55], [1, .55, .2]];
      lanes.forEach(function (x, k) { g.fillStyle = "#0B1530"; g.fillRect(x - 18, y0 + 4, 36, 8);
        frag[k].forEach(function (sz) { var y = y0 + 16 + prog * (y1 - y0 - 30) * (1 - sz * .85); g.fillStyle = "rgba(124,255,178,.9)"; g.fillRect(x - 16, y, 32, 5); }); });
      txt(g, "الآبار", x0 + 26, y0 + 8, 10, "#AFC2E8");
      if (prog >= 1) { txt(g, "قطع قصيرة: أبعد", x1 - 42, y1 - 18, 10, "#FFD45A"); txt(g, "قطع طويلة: أقرب", x1 - 42, y0 + 34, 10, "#FFD45A"); }
    });
    function done() { L.say("انفصلت القطع: DNA سالب الشحنة بسبب مجموعات الفوسفات، فيتحرك نحو القطب الموجب. والقطع الأقصر تتحرك عبر الهلام أسرع من الأطول، فتقطع مسافة أطول.", "ok");
      L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "في الفصل الكهربائي الهلامي، أي قطع DNA تقطع أطول مسافة في الهلام؟", o: ["القطع الأقصر، وتتحرك نحو القطب الموجب", "القطع الأطول، وتتحرك نحو القطب الموجب", "القطع الأقصر، وتتحرك نحو القطب السالب"], a: 0, ok: "صحيح. DNA سالب الشحنة فيتجه إلى القطب الموجب، والقطع الأقصر أسرع حركة عبر الهلام." }); } }]); }
    L.say("وُضعت عيّنات من قطع DNA مختلفة الأطوال في آبار الهلام. شغّل التيار الكهربائي وراقب حركة القطع.");
    L.btns([{ t: "شغّل التيار الكهربائي", f: function () { on = true; t0 = -1; L.btns([]); } }]);
  }

  /* أ٤) ص ١٤٤–١٤٥: شرائط فحص الجلوكوز وجهاز الاستشعار الحيوي */
  function labGlu() {
    var L = shell("جرّب بنفسك: فحص الجلوكوز", "قياس الجلوكوز في البول والدم · أحياء ١٢ ف١ · ص ١٤٤–١٤٥");
    var tested = {}, col = null, lvl = 0;
    var S = [["جلوكوز", 1], ["فركتوز", 0], ["سكروز", 0], ["لاكتوز", 0]];
    function ctl() { var b = S.map(function (s) { return { t: "اغمس الشريط في محلول " + s[0], f: function () { tested[s[0]] = 1; col = s[1]; L.say(s[1] ? "تغيّر لون اللوحة: إنزيم جلوكوز أكسيديز يحفز تفاعل الجلوكوز، ثم يحفز البيروكسيديز تفاعلًا يغيّر اللون." : "لم يتغيّر اللون: جلوكوز أكسيديز خاص بالجلوكوز، فيعطي الفحص نتيجة سلبية مع " + s[0] + ".", s[1] ? "ok" : ""); ctl(); } }; });
      if (Object.keys(tested).length >= 4) b = [{ t: "إلى جهاز الاستشعار الحيوي", cls: "pri", f: bio }]; L.btns(b); }
    function bio() { col = null; L.say("جهاز الاستشعار الحيوي: جلوكوز أكسيديز مثبّت على طبقة التعرف. يتأكسد بيروكسيد الهيدروجين الناتج عند القطب، ويتناسب تدفق الإلكترونات مع عدد جزيئات الجلوكوز. ضع قطرة دم:");
      L.btns([{ t: "عيّنة فيها جلوكوز قليل", f: function () { lvl = 1; L.say("جزيئات جلوكوز قليلة: تيار ضعيف، فقراءة الجهاز منخفضة.", "ok"); q(); } }, { t: "عيّنة فيها جلوكوز كثير", f: function () { lvl = 3; L.say("جزيئات جلوكوز أكثر: تيار أكبر، فقراءة الجهاز أعلى.", "ok"); q(); } }]); }
    function q() { L.btns([{ t: "عيّنة أخرى", f: bio }, { t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "لماذا يعطي شريط فحص الجلوكوز نتيجة سلبية مع الفركتوز والسكروز واللاكتوز؟", o: ["لأن إنزيم جلوكوز أكسيديز خاص بالجلوكوز", "لأن هذه السكريات لا تذوب في البول", "لأن البيروكسيديز يحللها قبل وصولها"], a: 0, ok: "صحيح. جلوكوز أكسيديز خاص بالجلوكوز، وهذا مثال جيد على تخصص الإنزيم واستخدام الإنزيمات المثبتة." }); } }]); }
    L.run(function (t) {
      var g = L.g, W = L.W(), H = L.H(), cx = W / 2;
      if (lvl || (!col && Object.keys(tested).length >= 4)) { g.fillStyle = "#1E2A44"; g.fillRect(cx - 70, H * .12, 140, H * .4); g.fillStyle = "#AEE8C8"; g.fillRect(cx - 54, H * .17, 108, H * .14);
        txt(g, lvl ? "▮".repeat(lvl * 2) : "--", cx, H * .24, 18, "#0B1530"); txt(g, "جهاز الاستشعار الحيوي", cx, H * .58, 12, "#AFC2E8");
        if (lvl) { var k = (t * 2) % 1; for (var i = 0; i < lvl * 3; i++) ball(g, cx - 40 + ((i * 23 + k * 40) % 80), H * .44, 3, CB); } return; }
      g.fillStyle = "#EEE"; g.fillRect(cx - 12, H * .1, 24, H * .46); g.fillStyle = col === null ? "#E8E2C8" : col ? "#6B3FA0" : "#E8E2C8"; g.fillRect(cx - 12, H * .46, 24, H * .1);
      txt(g, "شريط فحص", cx + 50, H * .2, 12, "#AFC2E8"); txt(g, "لوحة الإنزيمين", cx + 62, H * .51, 11, "#FFD45A");
    });
    L.say("شريط فحص البول عليه لوحة فيها إنزيما جلوكوز أكسيديز والبيروكسيديز. اغمسه في محاليل سكريات مختلفة وراقب اللون."); ctl();
  }
  /* ===== العلوم البيئية ١٢ ف١ ===== */
  /* ب١) الشكل ١-٣٢ ص ٦١: جهد الماء */
  function labWaterPot() {
    var L = shell("جرّب بنفسك: اتجاه حركة الماء", "جهد الماء والشكل ١-٣٢ · العلوم البيئية ١٢ ف١ · ص ٦١");
    var C = [["أ", "−1200"], ["ب", "−600"], ["ج", "−800"]], pairs = [[1, 2], [1, 0], [2, 0]], k = 0, done = [];
    function ask() { if (k >= pairs.length) return fin(); var p = pairs[k], a = C[p[0]], b = C[p[1]];
      L.say("بين الخلية (" + a[0] + ") وجهد الماء فيها " + a[1] + " kPa، والخلية (" + b[0] + ") وجهد الماء فيها " + b[1] + " kPa: في أي اتجاه ينتقل الماء؟");
      L.btns([{ t: "من (" + a[0] + ") إلى (" + b[0] + ")", f: function () { done.push(p); k++; L.say("صحيح: ينتقل الماء بالأسموزية من جهد الماء الأعلى (الأقل سالبية) إلى جهد الماء الأقل.", "ok"); setTimeout(ask, 1400); } },
        { t: "من (" + b[0] + ") إلى (" + a[0] + ")", f: function () { L.say("انتبه: " + a[1] + " kPa أعلى من " + b[1] + " kPa لأنه أقل سالبية.", "bad"); } }]); }
    function fin() { L.say("الماء ينتقل من (ب) إلى (ج) وإلى (أ)، ومن (ج) إلى (أ). الخلية (أ) جهد الماء فيها هو الأقل.", "ok");
      L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "ينتقل الماء بالأسموزية:", o: ["من منطقة جهد ماء أعلى إلى منطقة جهد ماء أقل", "من منطقة جهد ماء أقل إلى منطقة جهد ماء أعلى", "بين أي منطقتين دون اتجاه محدد"], a: 0, ok: "صحيح. وجهد الماء النقي هو الأعلى ومقداره 0 kPa، وإضافة المذاب تجعله أكثر سالبية." }); } }]); }
    L.run(function (t) {
      var g = L.g, W = L.W(), H = L.H(), r = Math.min(W, H) * .17, P = [[W * .3, H * .22], [W * .7, H * .22], [W * .5, H * .55]];
      P.forEach(function (q, i) { g.beginPath(); for (var j = 0; j < 6; j++) { var an = Math.PI / 3 * j + Math.PI / 6; g.lineTo(q[0] + r * Math.cos(an), q[1] + r * Math.sin(an)); } g.closePath(); g.fillStyle = "rgba(124,255,178,.12)"; g.fill(); g.strokeStyle = "#7CFFB2"; g.lineWidth = 2; g.stroke();
        txt(g, "(" + C[i][0] + ")", q[0], q[1] - 12, 14, "#FFD45A"); txt(g, C[i][1] + " kPa", q[0], q[1] + 12, 13, "#DDE6FF"); });
      done.forEach(function (p) { var a = P[p[0]], b = P[p[1]], f = (t * .6) % 1, x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f; g.strokeStyle = "rgba(127,178,255,.8)"; g.lineWidth = 3; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); ball(g, x, y, 5, CN); });
    });
    ask();
  }

  /* ب٢) الشكل ١-٣٣ ص ٦١: امتصاص أيونات البوتاسيوم والسيانيد */
  function labKUptake() {
    var L = shell("جرّب بنفسك: النقل النشط والسيانيد", "الشكل ١-٣٣ · العلوم البيئية ١٢ ف١ · ص ٦١");
    var runs = {}, st = -1, cur = null;
    function go(m) { cur = m; st = -1; runs[m] = 0; L.btns([]); }
    function after() { L.say(cur ? "مع السيانيد: ارتفع تركيز أيونات البوتاسيوم قليلًا ثم توقف عند مستوى منخفض. السيانيد يثبّط التنفس، فلا يتوفر ATP للنقل النشط." : "دون سيانيد: يستمر تركيز أيونات البوتاسيوم داخل الخلايا في الارتفاع حتى مستوى أعلى بكثير، لأن الخلايا تنقلها بالنقل النشط مستخدمة ATP من التنفس.", "ok");
      var b = []; if (!(0 in runs)) b.push({ t: "دون سيانيد", f: function () { go(0); } }); if (!(1 in runs)) b.push({ t: "مع سيانيد", f: function () { go(1); } });
      if (!b.length) b.push({ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "لماذا قلّ امتصاص أيونات البوتاسيوم في خلايا جذور حشائش البحر بعد معالجتها بالسيانيد؟", o: ["لأن السيانيد يثبّط التنفس فيقل ATP اللازم للنقل النشط", "لأن السيانيد يزيد نفاذية الغشاء", "لأن أيونات البوتاسيوم تنتقل بالانتشار فقط"], a: 0, ok: "صحيح. امتصاص أيونات البوتاسيوم نقل نشط يحتاج ATP من التنفس، والسيانيد مثبط للتنفس." }); } });
      L.btns(b); }
    L.run(function (tt) {
      var g = L.g, W = L.W(), H = L.H(), gx = 40, gy = 24, gw = W - 70, gh = H * .6, X = function (s) { return gx + gw * s; }, Y = function (v) { return gy + gh - gh * v; };
      if (cur !== null) { if (st < 0) st = tt; runs[cur] = Math.min(1, (tt - st) / 4); if (runs[cur] >= 1 && st > 0) { st = 0; var c = cur; setTimeout(after, 50); cur = null; runs[c] = 1; } }
      g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 1; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx, gy + gh); g.lineTo(gx + gw, gy + gh); g.stroke();
      txt(g, "الزمن", gx + gw / 2, gy + gh + 16, 11, "#AFC2E8"); txt(g, "تركيز أيونات البوتاسيوم داخل الخلايا", gx + 110, gy - 10, 10, "#AFC2E8");
      function curve(m, col, lab) { if (!(m in runs)) return; var e = runs[m]; g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); for (var s = 0; s <= e + 1e-9; s += .01) { var v = m ? Math.min(s, .18) / .18 * .28 : Math.min(s, .55) / .55 * .85; s ? g.lineTo(X(s), Y(v)) : g.moveTo(X(s), Y(v)); } g.stroke(); if (e >= 1) txt(g, lab, X(.8), Y(m ? .28 : .85) - 12, 11, col); }
      curve(0, "#7FB2FF", "دون سيانيد"); curve(1, "#FF8A7A", "مع سيانيد");
    });
    L.say("وُضعت خلايا جذور حشائش البحر في محلول أيونات بوتاسيوم. سجّل حركة الأيونات إلى الخلايا، ثم كرّر التجربة بعد معالجة الخلايا بالسيانيد (مثبط للتنفس).");
    L.btns([{ t: "دون سيانيد", f: function () { go(0); } }, { t: "مع سيانيد", f: function () { go(1); } }]);
  }

  /* ب٣) المهارة العملية ٢-١ والجدول ٢-١ ص ٧٠–٧١: الكروماتوجرافيا */
  function labChrom() {
    var L = shell("جرّب بنفسك: فصل الصبغات بالكروماتوجرافيا", "المهارة العملية ٢-١ والجدول ٢-١ · العلوم البيئية ١٢ ف١ · ص ٧٠–٧١");
    var P = [["كاروتين", .95, "#F2A33A", "برتقالي مصفر"], ["فيوفيتين", .83, "#9A9A9A", "رمادي"], ["زانثوفيل", .71, "#C9A43C", "بنّي مصفر"], ["كلوروفيل (a)", .65, "#2E8B6E", "أخضر مزرق"], ["كلوروفيل (b)", .45, "#6CBF4A", "أخضر"]], prog = 0, st = -1, run = false, pick = -1;
    function ctl() { L.btns(P.map(function (p, i) { return { t: "قِس البقعة " + (i + 1), f: function () { pick = i; var d = Math.round(p[1] * 100); L.say("البقعة " + (i + 1) + ": قطعت " + d + " mm، والمذيب قطع 100 mm. نقسم " + d + " ÷ 100 فيكون Rf يساوي " + p[1].toFixed(2) + "، فهي " + p[0] + " (" + p[3] + ") حسب الجدول ٢-١.", "ok"); if (i === 4) L.btns([{ t: "إلى السؤال", cls: "pri", f: q }]); } }; })); }
    function q() { L.quiz({ q: "قطعت بقعة صبغة 71 mm وقطع المذيب 100 mm. حسب الجدول ٢-١ فإن الصبغة:", o: ["زانثوفيل", "كاروتين", "كلوروفيل (b)"], a: 0, ok: "صحيح. نقسم 71 ÷ 100 فيكون Rf يساوي 0.71، وهي قيمة الزانثوفيل (بنّي مصفر) في الجدول ٢-١." }); }
    L.run(function (tt) {
      var g = L.g, W = L.W(), H = L.H(), x = W * .35, w = W * .3, y0 = H * .72, top = H * .08, len = y0 - top - 10;
      if (run) { if (st < 0) st = tt; prog = Math.min(1, (tt - st) / 5); if (prog >= 1) { run = false; L.say("انفصلت الصبغات. الصبغات الأكثر قابلية للذوبان تتحرك أسرع وتقطع مسافة أطول. قِس كل بقعة من نقطة الأصل.", ""); ctl(); } }
      g.fillStyle = "#F3EFE2"; g.fillRect(x, top, w, y0 - top + 20);
      g.strokeStyle = "#555"; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + w, y0); g.stroke(); txt(g, "خط البداية (قلم جرافيت)", x + w + 4, y0, 10, "#AFC2E8", "left");
      g.fillStyle = "rgba(120,170,255,.25)"; g.fillRect(x, y0 - len * prog, w, len * prog + 20);
      if (prog > 0) { g.strokeStyle = "#7FB2FF"; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(x, y0 - len * prog); g.lineTo(x + w, y0 - len * prog); g.stroke(); g.setLineDash([]); if (prog >= 1) txt(g, "مقدمة المذيب 100 mm", x + w + 4, top + 10, 10, "#7FB2FF", "left"); }
      P.forEach(function (p, i) { var y = y0 - len * p[1] * prog; g.fillStyle = p[2]; g.beginPath(); g.ellipse(x + w / 2, y, 14, 6, 0, 0, Math.PI * 2); g.fill(); if (prog >= 1) txt(g, String(i + 1), x - 12, y, 11, i === pick ? "#FFD45A" : "#DDE6FF"); });
      if (pick >= 0) { var yy = y0 - len * P[pick][1]; g.strokeStyle = "#FFD45A"; g.lineWidth = 2; g.beginPath(); g.moveTo(x + w / 2 + 22, y0); g.lineTo(x + w / 2 + 22, yy); g.stroke(); }
    });
    L.say("مستخلص صبغات من طحالب بحرية على ورقة كروماتوجرافيا، وطرفها في المذيب. ابدأ وراقب انفصال الصبغات. Rf = المسافة التي قطعتها الصبغة ÷ المسافة التي قطعها المذيب.");
    L.btns([{ t: "ابدأ الفصل", f: function () { run = true; st = -1; L.btns([]); } }]);
  }

  /* ب٤) الشكل ٢-١٣ ص ٧٧: تجربة إنجلمان */
  function labEngel() {
    var L = shell("جرّب بنفسك: تجربة إنجلمان", "الشكل ٢-١٣ · العلوم البيئية ١٢ ف١ · ص ٧٧");
    var on = false, st = -1, prog = 0;
    function act(nm) { var dens = function (n) { return n < 500 ? 1 : n < 600 ? .15 : n < 640 ? .4 : n <= 700 ? 1 : .3; }; return dens(nm); }
    L.run(function (tt) {
      var g = L.g, W = L.W(), H = L.H(), x0 = W * .08, x1 = W * .92, yb = H * .5, i;
      if (on) { if (st < 0) st = tt; prog = Math.min(1, (tt - st) / 4); if (prog >= 1 && on) { on = false; fin(); } }
      for (i = 0; i < 60; i++) { var nm = 400 + i * 5, hue = 270 - (nm - 400) * .9; g.fillStyle = on || prog ? "hsla(" + hue + ",90%,55%,.55)" : "rgba(255,255,255,.08)"; g.fillRect(x0 + (x1 - x0) * i / 60, yb + 16, (x1 - x0) / 60 + 1, 18); }
      g.fillStyle = "#3FA34D"; g.fillRect(x0, yb, x1 - x0, 12); txt(g, "خيط طحلب سبيروجيرا", W / 2, yb + 52, 11, "#AFC2E8");
      [400, 500, 600, 700].forEach(function (n) { txt(g, n + " nm", x0 + (x1 - x0) * (n - 400) / 300, yb + 70, 10, "#AFC2E8"); });
      var seed = 7; for (i = 0; i < 160; i++) { seed = (seed * 9301 + 49297) % 233280; var r1 = seed / 233280; seed = (seed * 9301 + 49297) % 233280; var r2 = seed / 233280; var nm2 = 400 + r1 * 300, keep = r2 < act(nm2);
        var x = x0 + (x1 - x0) * (nm2 - 400) / 300, yr = H * .1 + r2 * H * .3, yt = yb - 6 - r2 * 40 * act(nm2), y = keep ? yr + (yt - yr) * prog : yr; ball(g, x, y, 2.5, CC); }
      txt(g, "البكتيريا الهوائية", x0 + 40, H * .06, 11, "#7CFFB2");
    });
    function fin() { L.say("تجمعت البكتيريا الهوائية عند أجزاء الطحلب التي أضاءها الضوء الأزرق والضوء الأحمر، لأن الطحلب أنتج هناك أكسجينًا أكثر، أي أن معدل التمثيل الضوئي كان أعلى. وقلّت البكتيريا في منطقة الضوء الأخضر.", "ok");
      L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "في تجربة إنجلمان، لماذا تجمعت البكتيريا الهوائية عند أجزاء معيّنة من خيط الطحلب؟", o: ["لأن تلك الأجزاء أنتجت أكسجينًا أكثر في الضوء الأزرق والأحمر", "لأن تلك الأجزاء كانت أكثر دفئًا", "لأن البكتيريا تنجذب إلى الضوء الأخضر"], a: 0, ok: "صحيح. البكتيريا الهوائية تتحرك نحو المناطق ذات التركيز الأعلى من الأكسجين، وهي حيث كان معدل التمثيل الضوئي أعلى." }); } }]); }
    L.say("خيط من طحلب سبيروجيرا على شريحة مجهرية مع بكتيريا هوائية تتحرك نحو المناطق الأعلى تركيزًا في الأكسجين. استخدم المنشور لإضاءة الخيط بألوان الطيف.");
    L.btns([{ t: "أضئ الخيط بالمنشور", f: function () { on = true; st = -1; L.btns([]); } }]);
  }
  /* ب٥) الصورة ١-١١ ص ٣١: حساب الطول الحقيقي بشريط القياس */
  function labMag() {
    var L = shell("جرّب بنفسك: الطول الحقيقي من صورة مجهرية", "الصورة ١-١١ · العلوم البيئية ١٢ ف١ · ص ٣١");
    var step = 0;
    L.run(function (tt) {
      var g = L.g, W = L.W(), H = L.H(), cx = W / 2, cy = H * .42, r = Math.min(W, H) * .3, i, sx = cx - r * .9, sy = cy + r + 26, sw = r * .36;
      g.fillStyle = "#6E9BD8"; g.beginPath(); g.arc(cx, cy, r, 0, 6.2832); g.fill();
      g.strokeStyle = "#2E5C9E"; g.lineWidth = 2; for (i = 0; i < 24; i++) { var a = i * 6.2832 / 24; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * .28, cy + Math.sin(a) * r * .28); g.lineTo(cx + Math.cos(a) * r * .95, cy + Math.sin(a) * r * .95); g.stroke(); }
      g.fillStyle = "#9CC4F0"; g.beginPath(); g.arc(cx, cy, r * .26, 0, 6.2832); g.fill();
      g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + sw, sy); g.stroke(); txt(g, "25 μm", sx + sw / 2, sy - 12, 11, "#fff");
      if (step >= 1) { g.strokeStyle = "#FFD45A"; g.lineWidth = 2; g.beginPath(); g.moveTo(sx, sy + 10); g.lineTo(sx + sw, sy + 10); g.stroke(); txt(g, "20 mm", sx + sw / 2, sy + 22, 11, "#FFD45A"); }
      if (step >= 2) { g.strokeStyle = "#FFD45A"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - r, cy); g.lineTo(cx + r, cy); g.stroke(); g.fillStyle = "rgba(6,18,40,.85)"; g.fillRect(cx + r * .62 - 30, cy - 26, 60, 18); txt(g, "100 mm", cx + r * .62, cy - 17, 12, "#FFD45A"); }
      txt(g, "صورة مجهرية لدياتوم", cx, H * .06, 12, "#AFC2E8");
    });
    L.say("صورة مجهرية لدياتوم، وعليها شريط قياس مكتوب فوقه طوله الحقيقي 25 μm. ابدأ بقياس شريط القياس بالمسطرة.");
    L.btns([{ t: "قِس شريط القياس", f: function () { step = 1;
      L.say("طول الشريط في الصورة 20 mm، أي 20000 μm، وطوله الحقيقي 25 μm. نقسم 20000 ÷ 25 فيكون مقدار التكبير ×800.", "ok");
      L.btns([{ t: "قِس الدياتوم", f: function () { step = 2;
        L.say("طول صورة الدياتوم 100 mm. الطول الحقيقي يساوي طول الصورة ÷ مقدار التكبير: نقسم 100 ÷ 800 فيكون 0.125 mm، أي 125 μm.", "ok");
        L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ h: "سؤال من الكتاب", q: "شريط قياس طوله في الصورة 20 mm وطوله الحقيقي 25 μm. مقدار التكبير:", o: ["×800", "×500", "×80"], a: 0, ok: "صحيح. نقسم 20000 ÷ 25 فيكون مقدار التكبير ×800." }); } }]); } }]); } }]);
  }

  /* ب٦) الشكل ١-٢٢ ص ٤١: نسبة مساحة السطح إلى الحجم */
  function labSAV() {
    var L = shell("جرّب بنفسك: نسبة مساحة السطح إلى الحجم", "الشكل ١-٢٢ · العلوم البيئية ١٢ ف١ · ص ٤١");
    var S = [[.2, "0.24", "0.008", 30], [.4, "0.96", "0.064", 15], [.8, "3.84", "0.512", 7.5], [1.6, "15.36", "4.096", 3.75]], cur = -1, done = {}, n = 0;
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), gx = W * .14, gy = H * .9, gw = W * .78, gh = H * .5, a;
      if (cur >= 0) { var s = 22 + S[cur][0] * 50, x = W / 2 - s / 2, y = H * .08 + (80 - s) / 2, d = s * .35;
        g.fillStyle = "#4C7BE5"; g.fillRect(x, y + d, s, s); g.fillStyle = "#7FA4F0"; g.beginPath(); g.moveTo(x, y + d); g.lineTo(x + d, y); g.lineTo(x + d + s, y); g.lineTo(x + s, y + d); g.fill();
        g.fillStyle = "#2F57B8"; g.beginPath(); g.moveTo(x + s, y + d); g.lineTo(x + s + d, y); g.lineTo(x + s + d, y + s); g.lineTo(x + s, y + s + d); g.fill(); }
      g.strokeStyle = "#AFC2E8"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(gx, gy - gh); g.lineTo(gx, gy); g.lineTo(gx + gw, gy); g.stroke();
      [0, .4, .8, 1.2, 1.6].forEach(function (v) { txt(g, String(v), gx + gw * v / 1.6, gy + 12, 10, "#AFC2E8"); });
      [0, 10, 20, 30].forEach(function (v) { txt(g, String(v), gx - 14, gy - gh * v / 30, 10, "#AFC2E8"); });
      txt(g, "طول الضلع", gx + gw / 2, gy + 26, 11, "#AFC2E8");
      g.strokeStyle = "rgba(124,255,178,.6)"; g.lineWidth = 2; g.beginPath(); for (a = .2; a <= 1.601; a += .01) { var px = gx + gw * a / 1.6, py = gy - gh * (6 / a) / 30; a < .205 ? g.moveTo(px, py) : g.lineTo(px, py); } g.stroke();
      S.forEach(function (p, i) { if (done[i]) ball(g, gx + gw * p[0] / 1.6, gy - gh * p[3] / 30, 6, i === cur ? CO : CB); });
    });
    L.say("مساحة سطح المكعب ستة أضعاف مربع طول الضلع، وحجمه مكعب طول الضلع. كبّر المكعب واحسب النسبة كل مرة.");
    L.btns(S.map(function (p, i) { return { t: "طول الضلع " + p[0], f: function () { cur = i; if (!done[i]) { done[i] = 1; n++; }
      L.say("طول الضلع " + p[0] + ": مساحة السطح " + p[1] + "، والحجم " + p[2] + "، فتكون نسبة مساحة السطح إلى الحجم " + p[3] + ".", "ok");
      if (n === 4) L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "عند زيادة طول ضلع المكعب، فإن نسبة مساحة السطح إلى الحجم:", o: ["تقل، فيقل معدل الانتشار", "تزيد، فيزيد معدل الانتشار", "لا تتغير"], a: 0, ok: "صحيح. مع زيادة حجم المكعب تقل نسبة مساحة السطح إلى الحجم، فتصبح معدلات انتشار المواد عبر السطح أقل." }); } }]); } }; }));
  }

  /* ب٧) الشكلان ٢-٧ و٢-٨ ص ٧٣: مقياس التمثيل الضوئي */
  function labPhotoM() {
    var L = shell("جرّب بنفسك: مقياس التمثيل الضوئي", "الشكلان ٢-٧ و٢-٨ · العلوم البيئية ١٢ ف١ · ص ٧٣");
    var C = [["الأزرق", "#4C7BE5", .85], ["الأخضر", "#3FBF5A", .25], ["الأحمر", "#E5484D", .8]], cur = -1, st = -1, prog = 0, done = {}, n = 0;
    var T = ["في الضوء الأزرق أنتج النبات أكسجينًا كثيرًا، فدفع مكبس المحقن مسافة طويلة.", "في الضوء الأخضر كانت المسافة قصيرة، لأن النبات يعكس الضوء الأخضر أو يسمح بانتقاله ولا يمتص منه إلا القليل.", "في الضوء الأحمر كانت المسافة طويلة أيضًا، لأن الكلوروفيل يمتص الضوء الأحمر."];
    L.run(function (tt) {
      var g = L.g, W = L.W(), H = L.H(), bx = W * .3, by = H * .3, bw = W * .2, bh = H * .4, tx = bx + bw * .35, sx = bx + bw * .7, sy = by - 30;
      if (cur >= 0 && prog < 1) { if (st < 0) st = tt; prog = Math.min(1, (tt - st) / 3); if (prog >= 1) fin(); }
      if (cur >= 0) { g.fillStyle = C[cur][1]; g.globalAlpha = .35; g.beginPath(); g.moveTo(W * .1, by + bh * .5); g.lineTo(bx, by); g.lineTo(bx, by + bh); g.fill(); g.globalAlpha = 1; ball(g, W * .08, by + bh * .5, 12, ["#FFF6C8", C[cur][1], "#333"]); }
      txt(g, "ضوء", W * .08, by + bh * .5 + 26, 11, "#AFC2E8");
      beaker(g, bx, by, bw, bh, .85, "rgba(120,170,255,.35)", "كأس ماء تحفظ الحرارة");
      g.strokeStyle = "#fff"; g.lineWidth = 2; g.strokeRect(tx - 9, by - 10, 18, bh * .9);
      g.strokeStyle = "#3FA34D"; g.lineWidth = 3; g.beginPath(); for (var i = 0; i < 6; i++) { g.moveTo(tx, by + bh * .8); g.lineTo(tx + (i % 2 ? 6 : -6), by + bh * (.75 - i * .1)); } g.stroke();
      g.strokeStyle = "#DDE6FF"; g.lineWidth = 2; g.beginPath(); g.moveTo(tx, by - 10); g.lineTo(tx, sy); g.lineTo(W * .88, sy); g.stroke();
      var ln = (W * .88 - sx) * (cur >= 0 ? C[cur][2] * prog : 0); g.strokeStyle = "#FFD45A"; g.lineWidth = 6; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + ln, sy); g.stroke();
      g.fillStyle = "#AFC2E8"; g.fillRect(sx + ln, sy - 12, 4, 24); txt(g, "مكبس المحقن", W * .8, sy - 22, 11, "#AFC2E8"); txt(g, "نبات مائي", tx, by + bh + 34, 11, "#AFC2E8");
      for (i = 0; i <= 10; i++) { g.fillStyle = "#AFC2E8"; g.fillRect(sx + (W * .88 - sx) * i / 10, sy + 8, 1, 6); }
      if (cur >= 0 && prog < 1) for (i = 0; i < 3; i++) ball(g, tx, by + bh * (.7 - ((tt * .6 + i / 3) % 1) * .65), 3, CH);
    });
    function fin() { L.say(T[cur], "ok"); if (!done[cur]) { done[cur] = 1; n++; } menu(); }
    function menu() { var b = C.map(function (c, i) { return { t: "ضوء " + c[0], f: function () { cur = i; st = -1; prog = 0; L.btns([]); L.say("يعمل الضوء " + c[0] + "، راقب حركة المكبس."); } }; });
      if (n === 3) b.push({ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "باستخدام مقياس التمثيل الضوئي، يكون معدل التمثيل الضوئي أعلى في الضوء:", o: ["الأزرق والأحمر", "الأخضر", "الأخضر والأحمر"], a: 0, ok: "صحيح. شكل طيف النشاط يشبه طيف الامتصاص، والكلوروفيل يمتص الضوء في المنطقتين الحمراء والزرقاء." }); } });
      L.btns(b); }
    L.say("نبات مائي في أنبوبة اختبار داخل كأس ماء تحفظ درجة الحرارة. الأكسجين الناتج يدفع مكبس المحقن مسافة يمكن قياسها: كلما زاد معدل التمثيل الضوئي كانت المسافة أطول. اختر لون الضوء.");
    menu();
  }

  /* ب٨) الشكل ٣-١ ص ٩٩: مقياس pH والترسيب الحمضي */
  function labAcidDep() {
    var L = shell("جرّب بنفسك: متى يصبح الماء ترسيبًا حمضيًا؟", "الشكل ٣-١ · العلوم البيئية ١٢ ف١ · ص ٩٩");
    var v = 7, shown = 7;
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), x0 = W * .08, x1 = W * .92, y = H * .55, i;
      shown += (v - shown) * .12;
      for (i = 0; i < 14; i++) { g.fillStyle = "hsl(" + (i < 7 ? i * 17 : 120 + (i - 7) * 22) + ",80%,50%)"; g.fillRect(x0 + (x1 - x0) * i / 14, y, (x1 - x0) / 14 + 1, 26); }
      for (i = 0; i <= 14; i += 2) txt(g, String(i), x0 + (x1 - x0) * i / 14, y + 40, 11, "#DDE6FF");
      txt(g, "حمضي", x0 + 20, y - 18, 11, "#FFB4B4"); txt(g, "متعادل", x0 + (x1 - x0) / 2, y - 18, 11, "#DDE6FF"); txt(g, "قاعدي", x1 - 20, y - 18, 11, "#AFC2E8");
      var bx = x0 + (x1 - x0) * 5.6 / 14; g.strokeStyle = "#fff"; g.setLineDash([4, 3]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(bx, y - 6); g.lineTo(bx, y + 32); g.stroke(); g.setLineDash([]); txt(g, "5.6", bx, y + 58, 11, "#FFD45A");
      var mx = x0 + (x1 - x0) * shown / 14; g.fillStyle = "#fff"; g.beginPath(); g.moveTo(mx, y - 2); g.lineTo(mx - 7, y - 14); g.lineTo(mx + 7, y - 14); g.fill();
      beaker(g, W / 2 - 40, H * .1, 80, H * .26, .7, v < 5.6 ? "rgba(229,72,77,.45)" : "rgba(120,170,255,.4)", "");
      meter(g, W / 2 + 56, H * .14, v.toFixed(1), "pH");
    });
    function msg() {
      if (v >= 7) return "ماء نقي قيمة pH له 7، فهو متعادل. أضف قطرة ملوّثات حمضية.";
      if (v <= 3) return "وصلت قيمة pH إلى 3، وهي مماثلة لقيمة pH الخل. سُجّل ترسيب حمضي رطب بقيمة pH منخفضة تصل إلى 3.";
      if (v >= 5.6) return "قيمة pH الآن " + v.toFixed(1) + "، أكبر من 5.6، فهو ليس ترسيبًا حمضيًا بعد.";
      return "قيمة pH الآن " + v.toFixed(1) + "، أقل من 5.6، فهذا ترسيب حمضي.";
    }
    function menu() { var b = [];
      if (v > 3) b.push({ t: "أضف قطرة ملوّثات حمضية", f: function () { v = Math.max(3, Math.round((v - .4) * 10) / 10); L.say(msg(), v < 5.6 ? "ok" : ""); menu(); } });
      b.push({ t: "ابدأ من جديد", f: function () { v = 7; L.say(msg()); menu(); } });
      if (v <= 3) b.push({ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "الترسيب الحمضي مزيج من ملوّثات الهواء الحمضية، وتكون قيمة pH له:", o: ["أقل من 5.6", "تساوي 7", "أكبر من 7"], a: 0, ok: "صحيح. الترسيب الحمضي قيمة pH له أقل من 5.6، وقد سُجّل ترسيب حمضي رطب بقيمة منخفضة تصل إلى 3." }); } });
      L.btns(b); }
    L.say(msg()); menu();
  }
  /* أحياء ب٥) الشكلان ١-٥ و١-٦ ص ٢٤: ازدواج القواعد المكملة */
  function labPair() {
    var L = shell("جرّب بنفسك: ازدواج القواعد في DNA", "الشكلان ١-٥ و١-٦ · أحياء ١٢ ف١ · ص ٢٤");
    var T = ["A", "T", "G", "C", "A", "G"], M = { A: "T", T: "A", G: "C", C: "G" }, K = { A: "#E5484D", T: "#4C7BE5", G: "#3FBF5A", C: "#F2C94C" }, got = [];
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), x1 = W * .3, x2 = W * .7, y0 = H * .08, dy = (H * .78) / T.length;
      g.strokeStyle = "#AFC2E8"; g.lineWidth = 3; g.beginPath(); g.moveTo(x1 - 22, y0); g.lineTo(x1 - 22, y0 + dy * T.length); g.moveTo(x2 + 22, y0); g.lineTo(x2 + 22, y0 + dy * T.length); g.stroke();
      txt(g, "سكر - فوسفات", x1 - 22, y0 + dy * T.length + 14, 10, "#AFC2E8"); txt(g, "سكر - فوسفات", x2 + 22, y0 + dy * T.length + 14, 10, "#AFC2E8");
      T.forEach(function (b, i) { var y = y0 + dy * (i + .5);
        g.fillStyle = K[b]; g.fillRect(x1 - 18, y - 12, (x2 - x1) / 2, 24); txt(g, b, x1 + 4, y, 15, "#0B1530");
        if (i < got.length) { var c = got[i]; g.fillStyle = K[c]; g.fillRect(W / 2 + 4, y - 12, x2 + 18 - W / 2 - 4, 24); txt(g, c, x2 - 4, y, 15, "#0B1530");
          var n = b === "A" || b === "T" ? 2 : 3; g.strokeStyle = "#fff"; g.setLineDash([3, 3]); g.lineWidth = 1.5; for (var k = 0; k < n; k++) { var yy = y - 6 + k * (12 / (n - 1)); g.beginPath(); g.moveTo(W / 2 - 14, yy); g.lineTo(W / 2 + 2, yy); g.stroke(); } g.setLineDash([]); }
        else if (i === got.length) { g.strokeStyle = "#FFD45A"; g.lineWidth = 2; g.strokeRect(W / 2 + 4, y - 12, x2 + 18 - W / 2 - 4, 24); } });
    });
    function menu() { L.btns(["A", "T", "C", "G"].map(function (b) { return { t: b, f: function () { var need = M[T[got.length]];
      if (b !== need) { L.say("ليست صحيحة. القاعدة " + T[got.length] + " ترتبط مع " + need + " فقط.", "bad"); return; }
      got.push(b); var bt = got[got.length - 1] === "T" || got[got.length - 1] === "A" ? "رابطتان هيدروجينيتان" : "ثلاث روابط هيدروجينية";
      if (got.length < T.length) { L.say("صحيح: " + T[got.length - 1] + " مع " + b + " (" + bt + "). أكمل القاعدة التالية.", "ok"); return; }
      L.say("اكتمل الشريط المكمل. ترتبط A مع T برابطتين هيدروجينيتين، وترتبط C مع G بثلاث روابط هيدروجينية، والشريطان متعاكسا الاتجاه.", "ok");
      L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "في جزيء DNA ترتبط القاعدة G مع:", o: ["القاعدة C بثلاث روابط هيدروجينية", "القاعدة T برابطتين هيدروجينيتين", "القاعدة A برابطتين هيدروجينيتين"], a: 0, ok: "صحيح. يرتبط G مع C بثلاث روابط هيدروجينية، ويرتبط A مع T برابطتين." }); } }]); } }; })); }
    L.say("هذا شريط من DNA. كوّن الشريط المكمل له: اختر القاعدة التي ترتبط مع كل قاعدة بالترتيب من الأعلى.");
    menu();
  }

  /* أحياء ب٦) الشكل ١-١١ ص ٢٩–٣٠: النسخ من DNA إلى mRNA */
  function labTrans() {
    var L = shell("جرّب بنفسك: نسخ ثلاثية DNA إلى mRNA", "الشكل ١-١١ · أحياء ١٢ ف١ · ص ٢٩–٣٠");
    var T = ["C", "A", "A"], M = { A: "U", T: "A", G: "C", C: "G" }, K = { A: "#E5484D", T: "#4C7BE5", U: "#B07CF0", G: "#3FBF5A", C: "#F2C94C" }, got = [], anti = false;
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), bw = W * .18, x0 = W / 2 - bw * 1.5;
      rtxt(g, "شريط القالب في DNA", W / 2, H * .1, 12, "#AFC2E8"); txt(g, "mRNA", W / 2, H * .5, 12, "#AFC2E8");
      T.forEach(function (b, i) { var x = x0 + bw * i; g.fillStyle = K[b]; g.fillRect(x + 4, H * .15, bw - 8, H * .12); txt(g, b, x + bw / 2, H * .21, 20, "#0B1530");
        if (i < got.length) { g.fillStyle = K[got[i]]; g.fillRect(x + 4, H * .32, bw - 8, H * .12); txt(g, got[i], x + bw / 2, H * .38, 20, "#0B1530"); }
        else if (i === got.length) { g.strokeStyle = "#FFD45A"; g.lineWidth = 2; g.strokeRect(x + 4, H * .32, bw - 8, H * .12); }
        if (anti) { g.fillStyle = K[T[i]]; g.fillRect(x + 4, H * .6, bw - 8, H * .1); txt(g, T[i], x + bw / 2, H * .65, 18, "#0B1530"); } });
      if (anti) rtxt(g, "الكودون المضاد في tRNA", W / 2, H * .76, 12, "#AFC2E8");
    });
    function menu() { L.btns(["A", "U", "C", "G"].map(function (b) { return { t: b, f: function () { var need = M[T[got.length]];
      if (b !== need) { L.say("ليست صحيحة. القاعدة " + T[got.length] + " في DNA تُنسخ إلى " + need + " في mRNA.", "bad"); return; }
      got.push(b); if (got.length < 3) { L.say("صحيح. أكمل القاعدة التالية.", "ok"); return; }
      L.say("الكودون في mRNA هو GUU. الثلاثية CAA في DNA شيفرة للحمض الأميني فالين (Val) كما في الصفحة ٣٠.", "ok");
      L.btns([{ t: "أظهر الكودون المضاد", f: function () { anti = true;
        L.say("الكودون المضاد في tRNA مكمل للكودون GUU، فهو CAA، ويحمل tRNA الحمض الأميني فالين إلى الرايبوسوم.", "ok");
        L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "أثناء النسخ، تُنسخ القاعدة A في شريط القالب في DNA إلى القاعدة في mRNA:", o: ["U (يوراسيل)", "T (ثايمين)", "G (جوانين)"], a: 0, ok: "صحيح. يحتوي RNA على القاعدة يوراسيل بدلًا من الثايمين." }); } }]); } }]); } }; })); }
    L.say("يرتبط إنزيم RNA بوليميريز بالجين وينسخ شريط القالب. كوّن mRNA المكمل للثلاثية CAA. تذكّر أن RNA يحتوي على يوراسيل (U) بدلًا من الثايمين.");
    menu();
  }

  /* أحياء ب٧) الشكلان ٥-٧ و٥-١٠ ص ١٧٢–١٧٣: جهد الراحة وجهد الفعل */
  function labAxon() {
    var L = shell("جرّب بنفسك: جهد الراحة وجهد الفعل", "الشكلان ٥-٧ و٥-١٠ · أحياء ١٢ ف١ · ص ١٧٢–١٧٣");
    var st = 0, v = 0, t0 = -1, tr = [];
    function ap(t) { if (t < .5) return -70; if (t < 1) return -70 + (t - .5) / .5 * 100; if (t < 1.8) return 30 - (t - 1) / .8 * 105; if (t < 3) return -75 + (t - 1.8) / 1.2 * 5; return -70; }
    L.run(function (tt) {
      var g = L.g, W = L.W(), H = L.H(), ay = H * .2, gx = W * .16, gy = H * .88, gw = W * .76, gh = H * .4;
      if (st === 3) { if (t0 < 0) t0 = tt; var ms = Math.min(4, (tt - t0) * 1.3); v = ap(ms); tr.push([ms, v]); if (ms >= 4) { st = 4; fin(); } }
      g.fillStyle = "#E8D27A"; g.fillRect(W * .08, ay, W * .84, H * .1); txt(g, "محور أسطواني", W * .5, ay + H * .05, 12, "#4A3B0A");
      g.strokeStyle = "#DDE6FF"; g.lineWidth = 2; g.beginPath(); g.moveTo(W * .3, ay - 30); g.lineTo(W * .3, st >= 2 ? ay + H * .05 : ay - 4); g.moveTo(W * .7, ay - 30); g.lineTo(W * .7, ay - 4); g.stroke();
      meter(g, W / 2 - 48, ay - 78, (st >= 1 ? (v > 0 ? "+" : v < 0 ? "\u2212" : "") + Math.abs(Math.round(v)) : "--"), "mV");
      g.strokeStyle = "#AFC2E8"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(gx, gy - gh); g.lineTo(gx, gy); g.lineTo(gx + gw, gy); g.stroke();
      [40, 0, -40, -80].forEach(function (y) { txt(g, (y > 0 ? "+" : y < 0 ? "\u2212" : "") + Math.abs(y), gx - 16, gy - gh * (y + 80) / 120, 10, "#AFC2E8"); });
      [0, 1, 2, 3, 4].forEach(function (x) { txt(g, String(x), gx + gw * x / 4, gy + 12, 10, "#AFC2E8"); }); rtxt(g, "الزمن (ms)", gx + gw / 2, gy + 26, 10, "#AFC2E8");
      if (tr.length) { g.strokeStyle = "#7CFFB2"; g.lineWidth = 2; g.beginPath(); tr.forEach(function (p, i) { var x = gx + gw * p[0] / 4, y = gy - gh * (p[1] + 80) / 120; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
    });
    function fin() { L.say("تغيّر فرق الجهد فجأة من −70 mV إلى +30 mV، ثم عاد بسرعة إلى طبيعته. تستغرق العملية بأكملها نحو 3 ms، وهذا هو جهد الفعل.", "ok");
      L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "عند تنبيه المحور الأسطواني يتغير فرق الجهد عبر غشائه فجأة من −70 mV إلى:", o: ["+30 mV", "0 mV", "−30 mV"], a: 0, ok: "صحيح. يتحول فرق الجهد من −70 mV إلى +30 mV، ثم يعود بسرعة إلى طبيعته." }); } }]); }
    L.say("جهاز قياس فرق الجهد موصول بقطبين كهربائيين بجوار محور أسطواني. ابدأ بلمس المحور من الخارج.");
    L.btns([{ t: "القطبان خارج المحور", f: function () { st = 1; v = 0; L.say("القطبان عند الجهد الكهربائي نفسه، لذا يُظهر الفولتميتر فرق جهد يساوي صفرًا.");
      L.btns([{ t: "اغرز قطبًا داخل المحور", f: function () { st = 2; v = -70; L.say("صار فرق الجهد نحو −70 mV في الداخل مقارنة بالخارج، وهذا جهد الراحة. تُخرج المضخة ثلاثة أيونات صوديوم وتُدخل أيوني بوتاسيوم باستخدام جزيء واحد من ATP.", "ok");
        L.btns([{ t: "نبّه المحور بتيار صغير", f: function () { st = 3; t0 = -1; tr = []; L.btns([]); } }]); } }]); } }]);
  }
  function nb(s) { return s.replace(/ /g, "\u00a0"); }
  /* فيزياء ١١) الشكل ٣-١١ ص ٦٩: تباطؤ الدراجة */
  function labBrake() {
    var L = shell("جرّب بنفسك: دراجة تتوقف قبل الجدار", "الشكل ٣-١١ · فيزياء ١١ ف١ · ص ٦٩");
    var st = 0, t0 = -1, s = 0, v = 15;
    L.run(function (tt) {
      var g = L.g, W = L.W(), H = L.H(), x0 = W * .08, xw = W * .86, y = H * .45, px;
      if (st === 1) { if (t0 < 0) t0 = tt; var t = Math.min(2.4, (tt - t0) * .8); v = Math.max(0, 15 - 6.25 * t); s = 15 * t - 3.125 * t * t; if (t >= 2.4) { st = 2; v = 0; s = 18; fin(); } }
      g.fillStyle = "#B5523B"; g.fillRect(xw, y - 60, 14, 90); g.fillStyle = "#555"; g.fillRect(x0, y + 30, xw - x0 + 14, 3);
      px = x0 + (xw - x0 - 30) * s / 18;
      g.strokeStyle = "#DDE6FF"; g.lineWidth = 3; g.beginPath(); g.arc(px, y + 18, 12, 0, 6.2832); g.arc(px + 30, y + 18, 12, 0, 6.2832); g.stroke();
      g.beginPath(); g.moveTo(px, y + 18); g.lineTo(px + 14, y - 4); g.lineTo(px + 30, y + 18); g.stroke(); ball(g, px + 12, y - 14, 7, CB);
      g.strokeStyle = "#FFD45A"; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(x0, y + 46); g.lineTo(xw, y + 46); g.stroke(); g.setLineDash([]); txt(g, "18 m", (x0 + xw) / 2, y + 58, 11, "#FFD45A");
      meter(g, W / 2 - 48, H * .1, v.toFixed(1), "m/s");
    });
    function fin() { L.say("السرعة الابتدائية 15 m/s، والنهائية صفر، والمسافة 18 m. من المعادلة " + nb("v² = u² + 2as") + " يكون " + nb("a = (0 − 15²) ÷ (2 × 18)") + "، أي " + nb("−6.25 m/s²") + "، ونحو " + nb("−6.3 m/s²") + ". الإشارة السالبة تعني أن الدراجة تتباطأ.", "ok");
      L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ h: "سؤال من الكتاب", q: "دراجة سرعتها 15 m/s توقفت تمامًا بعد أن قطعت 18 m. تسارعها:", o: ["−6.3 m/s²", "+6.3 m/s²", "−0.83 m/s²"], a: 0, ok: "صحيح. " + nb("a = −225 ÷ 36 = −6.25 m/s²") + "، أي نحو " + nb("−6.3 m/s²") + "." }); } }]); }
    L.say("سائق دراجة يتحرك بسرعة 15 m/s، ويضغط على المكابح ليتوقف قبل الجدار الذي يبعد عنه 18 m. اضغط المكابح وراقب السرعة.");
    L.btns([{ t: "اضغط المكابح", f: function () { st = 1; t0 = -1; L.btns([]); } }]);
  }

  /* فيزياء ١١) المهارة العملية ٣-٢ والجدول ٣-٤ ص ٧٦: قياس g بالمؤقت الإلكتروني */
  function labGTimer() {
    var L = shell("جرّب بنفسك: قياس تسارع السقوط الحر", "المهارة العملية ٣-٢ والجدول ٣-٤ · فيزياء ١١ ف١ · ص ٧٦");
    var D = [[.27, .25, .063], [.39, .30, .090], [.56, .36, .130], [.70, .41, .168], [.90, .46, .212]], done = {}, n = 0, cur = -1, t0 = -1, fall = 0;
    L.run(function (tt) {
      var g = L.g, W = L.W(), H = L.H(), cx = W * .2, top = H * .08, dh = H * .34, gx = W * .45, gy = H * .5, gw = W * .48, gh = H * .4;
      if (cur >= 0 && fall < 1) { if (t0 < 0) t0 = tt; fall = Math.min(1, (tt - t0) / (D[cur][1] * 3)); if (fall >= 1) shown(); }
      g.fillStyle = "#8A97A6"; g.fillRect(cx - 18, top, 36, 12); rtxt(g, "مغناطيس كهربائي", cx, top - 6, 10, "#AFC2E8");
      var h = cur >= 0 ? D[cur][0] : .9, yb = top + 20 + dh * (1 - h / .9), yd = top + 20 + dh;
      ball(g, cx, cur >= 0 ? yb + (yd - yb) * fall * fall : yb, 7, CH);
      g.fillStyle = "#D7A649"; g.fillRect(cx - 20, yd + 8, 40, 4); rtxt(g, "باب قلّاب", cx, yd + 22, 10, "#AFC2E8");
      meter(g, cx - 48, yd + 34, cur >= 0 ? (D[cur][1] * fall).toFixed(2) : "0.00", "t (s)");
      g.strokeStyle = "#AFC2E8"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(gx, gy - gh); g.lineTo(gx, gy); g.lineTo(gx + gw, gy); g.stroke();
      txt(g, "h (m)", gx, gy - gh - 10, 10, "#AFC2E8"); txt(g, "t² (s²)", gx + gw - 10, gy + 24, 10, "#AFC2E8");
      [0, .1, .2].forEach(function (v) { txt(g, String(v), gx + gw * v / .25, gy + 10, 9, "#AFC2E8"); }); [0, .5, 1].forEach(function (v) { txt(g, String(v), gx - 10, gy - gh * v, 9, "#AFC2E8"); });
      D.forEach(function (d, i) { if (done[i]) ball(g, gx + gw * d[2] / .25, gy - gh * d[0], 4, CO); });
      if (n === 5) { g.strokeStyle = "#7CFFB2"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + gw * .22 / .25, gy - gh * 4.2 * .22); g.stroke(); }
    });
    function shown() { var d = D[cur]; L.say("الارتفاع " + d[0].toFixed(2) + " m، والزمن المتوسط " + d[1].toFixed(2) + " s، ومربعه " + d[2].toFixed(3) + " s².", "ok"); if (!done[cur]) { done[cur] = 1; n++; } menu(); }
    function menu() { var b = D.map(function (d, i) { return { t: "أسقط من " + d[0].toFixed(2) + " m", f: function () { cur = i; t0 = -1; fall = 0; L.btns([]); } }; });
      if (n === 5) b = [{ t: "احسب g من الميل", cls: "pri", f: function () {
        L.say("ميل الخط المستقيم يساوي " + nb("0.84 ÷ 0.20 = 4.2") + "، والميل يساوي g ÷ 2، إذن " + nb("g = 2 × 4.2 = 8.4 m/s²") + ". القيمة أقل من 9.81 لأن المغناطيس قد يحتفظ ببعض مغناطيسيته فيتأخر سقوط الكرة ويكون الزمن المسجّل أطول.", "ok");
        L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "في تجربة المؤقت الإلكتروني، ميل منحنى h بدلالة t² يساوي 4.2، فيكون g:", o: ["8.4 m/s²", "2.1 m/s²", "4.2 m/s²"], a: 0, ok: "صحيح. من " + nb("h = ½gt²") + " يكون الميل " + nb("g ÷ 2") + "، إذن " + nb("g = 2 × 4.2 = 8.4 m/s²") + "." }); } }]); } }];
      L.btns(b); }
    L.say("كرة فولاذية معلّقة بمغناطيس كهربائي. عند فصل التيار تسقط الكرة ويبدأ المؤقت، ويتوقف عندما تصطدم بالباب القلّاب. أسقط الكرة من الارتفاعات الخمسة في الجدول ٣-٤.");
    menu();
  }

  /* فيزياء ١١) ص ٨١: حجر يُقذف إلى أعلى */
  function labThrow() {
    var L = shell("جرّب بنفسك: حجر يُقذف إلى أعلى", "الحركة الرأسية · فيزياء ١١ ف١ · ص ٨١");
    var st = 0, t0 = -1, t = 0;
    L.run(function (tt) {
      var g = L.g, W = L.W(), H = L.H(), base = H * .75, sc = H * .6 / 22, x = W * .5, y;
      if (st === 1) { if (t0 < 0) t0 = tt; t = Math.min(40 / 9.81, (tt - t0) * 1.2); if (t >= 40 / 9.81) { st = 2; fin(); } }
      var s = Math.max(0, 20 * t - 4.905 * t * t), v = 20 - 9.81 * t;
      g.fillStyle = "#6B5A45"; g.fillRect(x + 20, base, W * .4, H * .2); rtxt(g, "قمة الجرف", x + 20 + W * .2, base + 16, 11, "#F3EFE2");
      g.strokeStyle = "rgba(255,212,90,.5)"; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(x - 20, base - 20.4 * sc); g.lineTo(x + 90, base - 20.4 * sc); g.stroke(); g.setLineDash([]);
      if (st >= 1 && t > 2.03) txt(g, "20.4 m", x + 116, base - 20.4 * sc, 11, "#FFD45A");
      ball(g, x + 34, base - s * sc - 7, 7, CO);
      meter(g, W * .06, H * .1, s.toFixed(1), "s (m)"); meter(g, W * .06, H * .1 + 56, (v < -0.05 ? "\u2212" : "") + Math.abs(v).toFixed(1), "v (m/s)"); meter(g, W * .06, H * .1 + 112, t.toFixed(1), "t (s)");
    });
    function fin() { L.say("في أعلى نقطة صارت السرعة صفرًا. من " + nb("v² = u² + 2as") + ": نقسم " + nb("400 ÷ 19.62") + " فيكون الارتفاع " + nb("20.4 m") + "، أي نحو " + nb("20 m") + ". وعاد الحجر إلى نقطة الانطلاق بعد " + nb("4.1 s") + ".", "ok");
      L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "ما السرعة المتجهة للحجر عند أعلى نقطة يصل إليها؟", o: ["صفر", "20 m/s", "9.81 m/s"], a: 0, ok: "صحيح. عند أعلى نقطة تصبح السرعة المتجهة صفرًا، ثم يبدأ الحجر بالسقوط مرة أخرى." }); } }]); }
    L.say("شخص يقف على قمة جرف ويقذف حجرًا رأسيًا إلى أعلى بسرعة 20 m/s، والتسارع " + nb("−9.81 m/s²") + ". اقذف الحجر وراقب الإزاحة والسرعة.");
    L.btns([{ t: "اقذف الحجر", f: function () { st = 1; t0 = -1; L.btns([]); } }]);
  }

  /* فيزياء ١١) مثالا ص ٩٥: القوة المحصلة والتسارع */
  function labFma() {
    var L = shell("جرّب بنفسك: القوة تساوي الكتلة × التسارع", "مثال ١ ومثال ٢ · فيزياء ١١ ف١ · ص ٩٥");
    var cur = -1, t0 = -1, done = {}, n = 0;
    var C = [{ t: "الدراجة", a: 2.5, msg: "كتلة الدراجة وسائقها " + nb("20 + 60 = 80 kg") + "، والقوة 200 N. من " + nb("F = ma") + " يكون " + nb("a = 200 ÷ 80 = 2.5 m/s²") + "." },
             { t: "السيارة", a: -2, msg: "السيارة كتلتها 500 kg، وتتوقف من 20 m/s خلال 10 s، فتسارعها " + nb("−20 ÷ 10 = −2 m/s²") + ". قوة المكابح " + nb("F = 500 × (−2) = −1000 N") + "، والإشارة السالبة تعني أنها عكس الحركة." }];
    L.run(function (tt) {
      var g = L.g, W = L.W(), H = L.H(), y = H * .4, x0 = W * .1;
      if (cur >= 0) { if (t0 < 0) t0 = tt; var t = Math.min(2.2, tt - t0), c = C[cur], x = cur === 0 ? x0 + W * .3 * c.a * t * t / 6 : x0 + W * .6 * Math.min(1, (2 * t - .5 * t * t) / 2);
        g.fillStyle = cur === 0 ? "#4CC27A" : "#4C7BE5"; g.fillRect(x, y - 20, cur === 0 ? 40 : 70, 26); ball(g, x + 8, y + 10, 8, CH); ball(g, x + (cur === 0 ? 32 : 60), y + 10, 8, CH);
        g.strokeStyle = "#FFD45A"; g.lineWidth = 3; g.beginPath(); var ax = cur === 0 ? x + 44 : x - 4, dir = cur === 0 ? 1 : -1; g.moveTo(ax, y - 7); g.lineTo(ax + dir * 40, y - 7); g.stroke();
        txt(g, cur === 0 ? "200 N" : "1000 N", ax + dir * 20, y - 20, 11, "#FFD45A"); }
      g.fillStyle = "#555"; g.fillRect(x0 - 10, y + 19, W * .85, 3);
    });
    function menu() { var b = C.map(function (c, i) { return { t: c.t, f: function () { cur = i; t0 = -1; L.say(c.msg, "ok"); if (!done[i]) { done[i] = 1; n++; } menu(); } }; });
      if (n === 2) b.push({ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ h: "سؤال من الكتاب", q: "صاروخ كتلته 5000 kg، والقوة المحصلة المؤثرة عليه 200000 N. تسارعه:", o: ["40 m/s²", "0.025 m/s²", "25 m/s²"], a: 0, ok: "صحيح. " + nb("a = F ÷ m = 200000 ÷ 5000 = 40 m/s²") + "." }); } });
      L.btns(b); }
    L.say("القوة المحصلة تساوي الكتلة مضروبة في التسارع. جرّب مثالي الكتاب: دراجة تنطلق، وسيارة تتوقف عند الإشارة.");
    menu();
  }
  function ar(n) { return String(n).replace(/\./g, "٫").replace(/-/g, "−").replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); }
  function axes(g, ox, oy, sx, sy, x0, x1, y0, y1, step, ystep) {
    g.strokeStyle = "rgba(175,194,232,.25)"; g.lineWidth = 1;
    for (var x = x0; x <= x1; x += step) { g.beginPath(); g.moveTo(ox + x * sx, oy - y0 * sy); g.lineTo(ox + x * sx, oy - y1 * sy); g.stroke(); if (x) txt(g, ar(x), ox + x * sx, oy + 12, 10, "#AFC2E8"); }
    for (var y = y0; y <= y1; y += ystep) { g.beginPath(); g.moveTo(ox + x0 * sx, oy - y * sy); g.lineTo(ox + x1 * sx, oy - y * sy); g.stroke(); if (y) txt(g, ar(y), ox - 12, oy - y * sy, 10, "#AFC2E8"); }
    g.strokeStyle = "#DDE6FF"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ox + x0 * sx, oy); g.lineTo(ox + x1 * sx, oy); g.moveTo(ox, oy - y0 * sy); g.lineTo(ox, oy - y1 * sy); g.stroke();
    rtxt(g, "س", ox + x1 * sx + 10, oy, 12, "#DDE6FF"); rtxt(g, "ص", ox, oy - y1 * sy - 10, 12, "#DDE6FF");
  }
  /* رياضيات تطبيقية ١٢) ص ٤٧–٤٨: ميل المماس على ص = س² */
  function labTangent() {
    var L = shell("جرّب بنفسك: ميل المماس على منحنى ص = س²", "المشتقة الأولى · الرياضيات التطبيقية ١٢ ف١ · ص ٤٧–٤٨");
    var a = -3, seen = {}, n = 0;
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), ox = W / 2, oy = H * .85, sx = W * .13, sy = H * .075, x;
      axes(g, ox, oy, sx, sy, -3, 3, 0, 9, 1, 2);
      g.strokeStyle = "#B07CF0"; g.lineWidth = 2.5; g.beginPath(); for (x = -3.2; x <= 3.2; x += .05) { var px = ox + x * sx, py = oy - x * x * sy; x < -3.15 ? g.moveTo(px, py) : g.lineTo(px, py); } g.stroke();
      var m = 2 * a; g.strokeStyle = m > 0 ? "#4CC27A" : m < 0 ? "#E5484D" : "#FFD45A"; g.lineWidth = 2; g.beginPath();
      [-1.4, 1.4].forEach(function (d, i) { var xx = a + d, yy = a * a + m * d; i ? g.lineTo(ox + xx * sx, oy - yy * sy) : g.moveTo(ox + xx * sx, oy - yy * sy); }); g.stroke();
      ball(g, ox + a * sx, oy - a * a * sy, 7, CO);
      meter(g, W * .04, H * .05, ar(m), "الميل (م)");
    });
    function show() { var m = 2 * a; if (!seen[a]) { seen[a] = 1; n++; }
      L.say("عند س = " + ar(a) + " ميل المماس = " + ar(m) + "، " + (m > 0 ? "موجب لأن المماس يميل إلى الأعلى من اليسار إلى اليمين." : m < 0 ? "سالب لأن المماس يميل إلى الأسفل من اليسار إلى اليمين." : "صفر لأن المماس أفقي."), "ok");
      var b = [{ t: "◀ س أصغر", f: function () { if (a > -3) { a--; show(); } } }, { t: "س أكبر ▶", f: function () { if (a < 3) { a++; show(); } } }];
      if (n === 7) { b.push({ t: "ما القاعدة؟", cls: "pri", f: function () {
        L.say("قارن الجدول: الميل يساوي الإحداثي السيني مضروبًا في ٢، أي أن ميل منحنى ص = س² عند أي نقطة يساوي ٢س.", "ok");
        L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "ما ميل منحنى ص = س² عند النقطة التي إحداثيها السيني س = ٥؟", o: ["١٠", "٢٥", "٥"], a: 0, ok: "صحيح. الميل يساوي ٢س، أي ٢ × ٥ = ١٠." }); } }]); } }); }
      L.btns(b); }
    L.say("حرّك النقطة على منحنى ص = س² من س = −٣ إلى س = ٣، وشاهد المماس وميله عند كل نقطة.");
    show();
  }
  /* رياضيات متقدمة ١٢) ص ٢٠–٢١: الراديان */
  function labRadian() {
    var L = shell("جرّب بنفسك: ما هو الراديان؟", "الراديان · الرياضيات المتقدمة ١٢ ف١ · ص ٢٠–٢١");
    var k = 0, mode = 0, ti = -1, T = [[0, "٠"], [30, "⟪π|٦⟫"], [45, "⟪π|٤⟫"], [60, "⟪π|٣⟫"], [90, "⟪π|٢⟫"], [180, "π"], [270, "⟪٣π|٢⟫"], [360, "٢π"]];
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), cx = W / 2, cy = H * .45, R = Math.min(W, H) * .3, i;
      g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R, 0, 6.2832); g.stroke();
      g.strokeStyle = "#7FB2FF"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + R, cy); g.stroke();
      rtxt(g, "نق", cx + R / 2, cy + 14, 12, "#7FB2FF");
      if (mode === 0) {
        var cols = ["#FF8A7A", "#FFD45A", "#7CFFB2", "#B07CF0", "#7FB2FF", "#F2A33A"];
        for (i = 0; i < k; i++) { g.strokeStyle = cols[i]; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, R, -(i + 1), -i); g.stroke();
          g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + R * Math.cos(i + 1), cy - R * Math.sin(i + 1)); g.stroke();
          txt(g, ar(i + 1), cx + (R + 16) * Math.cos(i + .5), cy - (R + 16) * Math.sin(i + .5), 13, cols[i]); }
        meter(g, W * .04, H * .82, ar(k), "عدد الأقواس");
        meter(g, W * .96 - 96, H * .82, ar(Math.round(k * 57.3 * 10) / 10) + "°", "الزاوية");
      } else if (ti >= 0) {
        var a = T[ti][0] * Math.PI / 180;
        g.fillStyle = "rgba(255,212,90,.25)"; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, -a, 0); g.closePath(); g.fill();
        g.strokeStyle = "#FFD45A"; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + R * Math.cos(a), cy - R * Math.sin(a)); g.stroke();
        meter(g, W * .96 - 96, H * .82, ar(T[ti][0]) + "°", "بالدرجات");
        meter(g, W * .04, H * .82, T[ti][1], "بالراديان");
      }
      ball(g, cx, cy, 5, CO);
    });
    function step() { L.btns([{ t: "أضف قوسًا طوله نق", f: function () { if (k < 6) k++;
        if (k < 6) L.say("الأقواس = " + ar(k) + "، والزاوية المركزية = " + ar(k) + " راديان ≈ " + ar(Math.round(k * 57.3 * 10) / 10) + "°. القوس الذي طوله ١ نق يقابل زاوية مركزية قياسها ١ راديان ≈ ٥٧٫٣°.", "ok");
        else { L.say("٦ أقواس تقريبًا تملأ الدائرة، والباقي أقل من ثلث نق. المحيط طوله ٢π × نق، أي أن الدائرة كاملة = ٢π راديان = ٣٦٠°، ومنها π راديان = ١٨٠°.", "ok");
          L.btns([{ t: "حوّل زوايا الجدول", cls: "pri", f: function () { mode = 1; next(); } }]); return; }
        step(); } }]); }
    function next() { ti++; if (ti >= T.length) { ti = T.length - 1;
        L.say("للتحويل من الدرجات إلى الراديان نضرب في ⟪π|١٨٠⟫، وللتحويل من الراديان إلى الدرجات نضرب في ⟪١٨٠|π⟫.", "ok");
        L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ h: "سؤال من الكتاب", q: "حوّل ٦٠° إلى الراديان، واكتب الناتج بدلالة π:", o: ["⟪π|٣⟫", "⟪π|٦⟫", "٣π"], a: 0, ok: "صحيح. ٦٠ × ⟪π|١٨٠⟫ = ⟪π|٣⟫." }); } }]); return; }
      L.say(ar(T[ti][0]) + "° = " + T[ti][1] + " راديان.", "ok");
      L.btns([{ t: "الزاوية التالية ▶", f: next }]); }
    L.say("في دائرة نصف قطرها نق، أضف على المحيط أقواسًا طول كل منها يساوي نق، وراقب الزاوية المركزية التي يقابلها كل قوس.");
    step();
  }
  /* رياضيات متقدمة ١٢) ص ٢٤–٢٥: طول القوس */
  function labArc() {
    var L = shell("جرّب بنفسك: طول القوس", "طول القوس والمثالان ٣ و٤ · الرياضيات المتقدمة ١٢ ف١ · ص ٢٤–٢٥");
    var r = 15, th = 0, thl = "", part = 1, seen = {};
    var A = [[Math.PI / 6, "⟪π|٦⟫"], [Math.PI / 3, "⟪π|٣⟫"], [Math.PI / 2, "⟪π|٢⟫"]];
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), cx = W / 2, cy = H * .62, R = Math.min(W * .4, H * .42) * r / 15;
      if (!th) { txt(g, "اختر", cx, cy - 40, 14, "#AFC2E8"); return; }
      g.fillStyle = "rgba(127,178,255,.18)"; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, -Math.PI / 2 - th / 2, -Math.PI / 2 + th / 2); g.closePath(); g.fill();
      g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + R * Math.cos(-Math.PI / 2 - th / 2), cy + R * Math.sin(-Math.PI / 2 - th / 2)); g.lineTo(cx, cy); g.lineTo(cx + R * Math.cos(-Math.PI / 2 + th / 2), cy + R * Math.sin(-Math.PI / 2 + th / 2)); g.stroke();
      g.strokeStyle = "#FF8A7A"; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2 - th / 2, -Math.PI / 2 + th / 2); g.stroke();
      ball(g, cx, cy, 5, CO);
      meter(g, W * .04, H * .04, ar(r) + " سم", "نق");
      meter(g, W * .96 - 96, H * .04, thl, "هـ بالراديان");
      meter(g, W * .5 - 48, H * .04, part === 1 ? ar(Math.round(r * th * 100) / 100) : ar(r * th) + " سم", "طول القوس");
    });
    function p1() { L.btns(A.map(function (x) { return { t: "هـ = " + x[1], f: function () { th = x[0]; thl = x[1]; seen[x[1]] = 1;
        var c = { "⟪π|٦⟫": "⟪٥π|٢⟫", "⟪π|٣⟫": "٥π", "⟪π|٢⟫": "⟪١٥π|٢⟫" }[x[1]];
        L.say("طول القوس = نق × هـ = ١٥ × " + x[1] + " = " + c + " سم ≈ " + ar(Math.round(15 * x[0] * 100) / 100) + " سم.", "ok");
        if (Object.keys(seen).length === 3) L.btns([{ t: "إلى المثال ٤", cls: "pri", f: p2 }]); } }; })); }
    function p2() { part = 2; th = 1.5; thl = "١٫٥"; r = 6;
      L.say("المثال ٤: قطاع دائري زاويته ١٫٥ راديان يحصر قوسًا طوله ١٢ سم. جرّب أنصاف أقطار مختلفة حتى يصبح طول القوس ١٢ سم.");
      L.btns([6, 8, 10].map(function (v) { return { t: "نق = " + ar(v) + " سم", f: function () { r = v;
        if (v === 8) { L.say("صحيح: ١٢ = نق × ١٫٥، إذن نق = ١٢ ÷ ١٫٥ = ٨ سم.", "ok");
          L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ h: "سؤال من الكتاب", q: "أوجد طول القوس في قطاع دائري نصف قطره ٨ سم، وقياس زاويته ⟪π|٤⟫، بدلالة π:", o: ["٢π سم", "٣٢π سم", "⟪π|٢⟫ سم"], a: 0, ok: "صحيح. طول القوس = نق × هـ = ٨ × ⟪π|٤⟫ = ٢π سم." }); } }]); }
        else L.say("طول القوس = " + ar(v) + " × ١٫٥ = " + ar(v * 1.5) + " سم، وليس ١٢ سم. جرّب قيمة أخرى.", "bad"); } }; })); }
    L.say("قطاع دائري نصف قطره ١٥ سم. طول القوس = نق × هـ، حيث هـ قياس الزاوية المركزية بالراديان. اختر الزاوية وراقب طول القوس.");
    p1();
  }
  /* رياضيات متقدمة ١٢) ص ٢٨–٢٩: مساحة القطاع الدائري */
  function labSector() {
    var L = shell("جرّب بنفسك: مساحة القطاع الدائري", "مساحة القطاع والمثالان ٦ و٧ · الرياضيات المتقدمة ١٢ ف١ · ص ٢٨–٢٩");
    var part = 1, th = 0, thl = "", st = 0, seen = {};
    var A = [[Math.PI / 6, "⟪π|٦⟫", "⟪٢٧π|٤⟫"], [Math.PI / 3, "⟪π|٣⟫", "⟪٢٧π|٢⟫"], [Math.PI / 2, "⟪π|٢⟫", "⟪٨١π|٤⟫"]];
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), cx = W / 2, i;
      if (part === 1) {
        var cy = H * .66, R = Math.min(W * .4, H * .45);
        if (!th) { txt(g, "اختر الزاوية", cx, cy - 60, 14, "#AFC2E8"); return; }
        var a0 = -Math.PI / 2 - th / 2, a1 = -Math.PI / 2 + th / 2;
        g.fillStyle = "rgba(127,178,255,.3)"; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, a0, a1); g.closePath(); g.fill();
        g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 2; g.stroke(); ball(g, cx, cy, 5, CO);
        meter(g, W * .04, H * .04, "٩ سم", "نق"); meter(g, W * .96 - 96, H * .04, thl, "هـ بالراديان");
        meter(g, W * .5 - 48, H * .04, ar(Math.round(40.5 * th * 100) / 100), "المساحة (سم²)");
      } else {
        var cy2 = H * .5, R2 = Math.min(W * .36, H * .3), t = 1.2, b0 = -Math.PI / 2 - t / 2, b1 = -Math.PI / 2 + t / 2;
        var P0 = [cx + R2 * Math.cos(b0), cy2 + R2 * Math.sin(b0)], P1 = [cx + R2 * Math.cos(b1), cy2 + R2 * Math.sin(b1)];
        if (st === 4) { g.fillStyle = "rgba(255,138,122,.35)"; g.beginPath(); g.moveTo(P1[0], P1[1]); g.arc(cx, cy2, R2, b1, b0 + 6.2832, false); g.closePath(); g.fill(); }
        if (st === 1) { g.fillStyle = "rgba(127,178,255,.35)"; g.beginPath(); g.moveTo(cx, cy2); g.arc(cx, cy2, R2, b0, b1); g.closePath(); g.fill(); }
        if (st === 2) { g.fillStyle = "rgba(255,212,90,.35)"; g.beginPath(); g.moveTo(cx, cy2); g.lineTo(P0[0], P0[1]); g.lineTo(P1[0], P1[1]); g.closePath(); g.fill(); }
        if (st === 3) { g.fillStyle = "rgba(124,255,178,.4)"; g.beginPath(); g.moveTo(P0[0], P0[1]); g.arc(cx, cy2, R2, b0, b1); g.closePath(); g.fill(); }
        g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy2, R2, 0, 6.2832); g.stroke();
        g.beginPath(); g.moveTo(P0[0], P0[1]); g.lineTo(cx, cy2); g.lineTo(P1[0], P1[1]); g.lineTo(P0[0], P0[1]); g.stroke();
        ball(g, cx, cy2, 5, CO); rtxt(g, "أ", P0[0] - 12, P0[1] - 10, 14, "#fff"); rtxt(g, "ب", P1[0] + 12, P1[1] - 10, 14, "#fff"); rtxt(g, "م", cx, cy2 + 18, 14, "#fff");
        rtxt(g, "٦ سم", (cx + P1[0]) / 2 + 20, (cy2 + P1[1]) / 2 + 6, 12, "#7FB2FF"); txt(g, "١٫٢", cx, cy2 - 26, 12, "#FFD45A");
        if (st) meter(g, W * .5 - 48, H * .84, ["", "٢١٫٦", "١٦٫٨", "٤٫٨", "١٠٨٫٣"][st], "سم²");
      }
    });
    function p1() { L.btns(A.map(function (x) { return { t: "هـ = " + x[1], f: function () { th = x[0]; thl = x[1]; seen[x[1]] = 1;
        L.say("مساحة القطاع = ½ نق² هـ = ½ × ٩² × " + x[1] + " = " + x[2] + " سم² ≈ " + ar(Math.round(40.5 * x[0] * 100) / 100) + " سم².", "ok");
        if (Object.keys(seen).length === 3) L.btns([{ t: "إلى المثال ٧", cls: "pri", f: p2 }]); } }; })); }
    var S = [["مساحة القطاع أ م ب", "مساحة القطاع = ½ × ٦² × ١٫٢ = ٢١٫٦ سم²."], ["مساحة المثلث أ م ب", "مساحة المثلث = ½ × ٦ × ٦ × جا ١٫٢ ≈ ١٦٫٨ سم²."], ["القطعة الصغرى", "مساحة القطعة الدائرية الصغرى = مساحة القطاع − مساحة المثلث = ٢١٫٦ − ١٦٫٨ = ٤٫٨ سم²."], ["القطعة الكبرى", "مساحة القطعة الدائرية الكبرى = مساحة الدائرة − القطعة الصغرى = π × ٦² − ٤٫٨ ≈ ١٠٨٫٣ سم²."]];
    function p2() { part = 2; st = 0; L.say("المثال ٧: دائرة مركزها م ونصف قطرها ٦ سم، و أب وتر فيها، وقياس الزاوية أ م ب = ١٫٢ راديان. احسب المساحات بالترتيب.");
      nx(); }
    function nx() { if (st >= 4) { L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ h: "سؤال من الكتاب", q: "أوجد بدلالة π مساحة قطاع دائري نصف قطره ١٢ سم، وقياس زاويته ⟪π|٦⟫:", o: ["١٢π سم²", "٢٤π سم²", "٢π سم²"], a: 0, ok: "صحيح. المساحة = ½ × ١٢² × ⟪π|٦⟫ = ١٢π سم²." }); } }]); return; }
      L.btns([{ t: S[st][0], f: function () { L.say(S[st][1], "ok"); st++; nx(); } }]); }
    L.say("قطاع دائري نصف قطره ٩ سم. مساحة القطاع الدائري = ½ نق² هـ، حيث هـ قياس الزاوية بالراديان. اختر الزاوية وراقب المساحة.");
    p1();
  }
  /* رياضيات متقدمة ١٢) ص ٥٤–٥٥: التمثيلان البيانيان لـ ص = جا س، ص = جتا س */
  function labSinCos() {
    var L = shell("جرّب بنفسك: من دائرة الوحدة إلى منحنى الجيب وجيب التمام", "التمثيلان البيانيان لـ جا س وجتا س · الرياضيات المتقدمة ١٢ ف١ · ص ٥٤–٥٥");
    var d = 0, fn = 0, pts = [[0]], N = ["جا", "جتا"];
    function val(x, f) { var r = x * Math.PI / 180; return f ? Math.cos(r) : Math.sin(r); }
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), cx = W * .5, cy = H * .25, R = Math.min(W * .22, H * .16), i;
      g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - R - 14, cy); g.lineTo(cx + R + 14, cy); g.moveTo(cx, cy - R - 14); g.lineTo(cx, cy + R + 14); g.stroke();
      g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R, 0, 6.2832); g.stroke();
      var a = d * Math.PI / 180, lx = cx + R * Math.cos(a), ly = cy - R * Math.sin(a);
      g.strokeStyle = "#FFD45A"; g.beginPath(); g.moveTo(cx, cy); g.lineTo(lx, ly); g.stroke();
      g.strokeStyle = fn ? "#7FB2FF" : "#FF8A7A"; g.lineWidth = 3; g.beginPath(); if (fn) { g.moveTo(cx, ly); g.lineTo(lx, ly); } else { g.moveTo(lx, cy); g.lineTo(lx, ly); } g.stroke();
      ball(g, lx, ly, 6, CO); rtxt(g, "ل", lx + 12, ly - 10, 13, "#fff");
      var gx = W * .1, gw = W * .8, gy = H * .68, gh = H * .14;
      g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + gw, gy); g.moveTo(gx, gy - gh - 10); g.lineTo(gx, gy + gh + 10); g.stroke();
      for (i = 1; i <= 4; i++) { var tx = gx + gw * i / 4; g.beginPath(); g.moveTo(tx, gy - 4); g.lineTo(tx, gy + 4); g.stroke(); txt(g, ar(90 * i) + "°", tx, gy + 16, 10, "#AFC2E8"); }
      txt(g, "١", gx - 12, gy - gh, 10, "#AFC2E8"); txt(g, "−١", gx - 14, gy + gh, 10, "#AFC2E8");
      g.strokeStyle = fn ? "#7FB2FF" : "#FF8A7A"; g.lineWidth = 2.5; g.beginPath();
      for (var x = 0; x <= d; x += 2) { var px = gx + gw * x / 360, py = gy - gh * val(x, fn); x ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();
      ball(g, gx + gw * d / 360, gy - gh * val(d, fn), 5, CO);
      rtxt(g, "ص = " + N[fn] + " س", gx + gw - 30, gy - gh - 8, 12, fn ? "#7FB2FF" : "#FF8A7A");
      meter(g, W * .04, H * .04, ar(d) + "°", "س"); meter(g, W * .96 - 96, H * .04, ar(Math.round(val(d, fn) * 100) / 100 || 0), N[fn] + " س");
    });
    function msg() { var v = Math.round(val(d, fn) * 100) / 100 || 0, t = N[fn] + " " + ar(d) + "° = " + ar(v) + ". ";
      if (!fn) t += d === 90 ? "هذه أكبر قيمة للجيب." : d === 270 ? "هذه أصغر قيمة للجيب." : d === 180 || d === 360 ? "النقطة ل على المحور الأفقي." : "";
      else t += d === 0 || d === 360 ? "هذه أكبر قيمة لجيب التمام." : d === 180 ? "هذه أصغر قيمة لجيب التمام." : d === 90 || d === 270 ? "النقطة ل على المحور الرأسي." : "";
      return t; }
    function ctl() { if (d >= 360) { if (!fn) { L.say("اكتملت دورة كاملة. الجيب: يزداد من ٠ إلى ١، ثم يتناقص إلى −١، ثم يزداد إلى ٠. ارتفاع ل عن المحور الأفقي يساوي جا س.", "ok");
          L.btns([{ t: "ارسم ص = جتا س", cls: "pri", f: function () { fn = 1; d = 0; L.say("الآن إزاحة ل عن المحور الرأسي تساوي جتا س. أدر النقطة ل."); ctl(); } }]); }
        else { L.say("دالتا الجيب وجيب التمام دوريتان: تتكرران كل ٣٦٠° (أو ٢π)، وسعة كل منهما ١، ومداهما −١ ≤ ص ≤ ١.", "ok");
          L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "سعة الدالة ص = جا س تساوي:", o: ["١", "٢", "٣٦٠°"], a: 0, ok: "صحيح. السعة نصف الفرق بين القيمة العظمى ١ والقيمة الصغرى −١، أي ١." }); } }]); } return; }
      L.btns([{ t: "أدر ل بمقدار ٣٠° ▶", f: function () { d += 30; L.say(msg(), "ok"); ctl(); } }]); }
    L.say("النقطة ل تتحرك على دائرة الوحدة، وإحداثياتها (جتا س، جا س). أدرها وراقب كيف يرتسم منحنى ص = جا س.");
    ctl();
  }
  /* رياضيات متقدمة ١٢) ص ٩٧–٩٨: نهاية الدالة عند نقطة */
  function labLimit() {
    var L = shell("جرّب بنفسك: نهاية الدالة عند نقطة", "نهاية الدالة عند نقطة واستكشف ١ · الرياضيات المتقدمة ١٢ ف١ · ص ٩٧–٩٨");
    var R = ["٤٫١", "٤٫٠١", "٤٫٠٠١", "٤٫٠٠٠١"], RV = ["١٢٫٣", "١٢٫٠٣", "١٢٫٠٠٣", "١٢٫٠٠٠٣"], Lx = ["٣٫٩", "٣٫٩٩", "٣٫٩٩٩", "٣٫٩٩٩٩"], LV = ["١١٫٧", "١١٫٩٧", "١١٫٩٩٧", "١١٫٩٩٩٧"];
    var XR = [4.1, 4.01, 4.001, 4.0001], XL = [3.9, 3.99, 3.999, 3.9999], nr = 0, nl = 0, side = 0;
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), gx = W * .12, gw = W * .76, gy = H * .38, gh = H * .26, i;
      function X(x) { return gx + gw * (x - 3.8) / .4; } function Y(y) { return gy - gh * (y - 11.4) / 1.2; }
      g.strokeStyle = "rgba(255,255,255,.2)"; g.lineWidth = 1; g.beginPath(); g.moveTo(X(4), Y(11.4)); g.lineTo(X(4), Y(12)); g.lineTo(X(3.8), Y(12)); g.stroke();
      g.strokeStyle = "#B07CF0"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(3.8), Y(11.4)); g.lineTo(X(4.2), Y(12.6)); g.stroke();
      txt(g, "٤", X(4), Y(11.4) + 12, 11, "#AFC2E8"); txt(g, "١٢", X(3.8) - 14, Y(12), 11, "#AFC2E8"); rtxt(g, "د(س) = ٣س", X(4.12), Y(12.6) + 4, 12, "#B07CF0");
      for (i = 0; i < nr; i++) ball(g, X(XR[i]), Y(3 * XR[i]), 5, CO);
      for (i = 0; i < nl; i++) ball(g, X(XL[i]), Y(3 * XL[i]), 5, CN);
      var ty = H * .66, rh = Math.max(19, H * .045), c1 = W * .73, c2 = W * .52, c3 = W * .33, c4 = W * .12;
      rtxt(g, "من جهة اليمين", (c1 + c2) / 2, ty - rh, 12, "#FF8A7A"); rtxt(g, "من جهة اليسار", (c3 + c4) / 2, ty - rh, 12, "#7FB2FF");
      [[c1, "س"], [c2, "د(س)"], [c3, "س"], [c4, "د(س)"]].forEach(function (c) { rtxt(g, c[1], c[0], ty, 12, "#DDE6FF"); });
      for (i = 0; i < 4; i++) { var yy = ty + rh * (i + 1);
        txt(g, R[i], c1, yy, 13, "#fff"); txt(g, i < nr ? RV[i] : "…", c2, yy, 13, "#7CFFB2"); txt(g, Lx[i], c3, yy, 13, "#fff"); txt(g, i < nl ? LV[i] : "…", c4, yy, 13, "#7CFFB2"); }
    });
    function ctl() {
      if (nr < 4) { L.btns([{ t: "س تقترب من ٤ من اليمين ◀", f: function () { nr++; L.say("س = " + R[nr - 1] + " ⟵ د(س) = ٣ × " + R[nr - 1] + " = " + RV[nr - 1] + (nr === 4 ? ". قيم د(س) تقترب من ١٢ من جهة اليمين." : "."), "ok"); ctl(); } }]); return; }
      if (nl < 4) { L.btns([{ t: "▶ س تقترب من ٤ من اليسار", f: function () { nl++; L.say("س = " + Lx[nl - 1] + " ⟵ د(س) = ٣ × " + Lx[nl - 1] + " = " + LV[nl - 1] + (nl === 4 ? ". قيم د(س) تقترب من ١٢ من جهة اليسار." : "."), "ok"); ctl(); } }]); return; }
      L.say("النهاية من جهة اليمين = ١٢، والنهاية من جهة اليسار = ١٢. النهايتان متساويتان، إذن النهاية موجودة: نهاية د(س) عندما س تقترب من ٤ تساوي ١٢.", "ok");
      L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ h: "سؤال من الكتاب", q: "للدالة د(س) = ٣س: عندما تقترب س من ٤ من جهة اليمين، تقترب قيمة د(س) أكثر فأكثر من:", o: ["١٢", "٤", "١٢٫٣"], a: 0, ok: "صحيح. القيم ١٢٫٣ ثم ١٢٫٠٣ ثم ١٢٫٠٠٣ تقترب أكثر فأكثر من ١٢." }); } }]); }
    L.say("الدالة د(س) = ٣س. قرّب س من ٤ من جهة اليمين ثم من جهة اليسار، وأكمل الجدول كما في استكشف ١.");
    ctl();
  }
  /* رياضيات متقدمة ١٢) ص ١٣٩–١٤٠: ميل الوتر يقترب من ميل المماس */
  function labChord() {
    var L = shell("جرّب بنفسك: من ميل الوتر إلى ميل المماس", "المشتقة وعلاقتها بالميل واستكشف ١ · الرياضيات المتقدمة ١٢ ف١ · ص ١٣٩–١٤٠");
    var P = [["أ", 1.8, "١٫٨", "٣٫٨"], ["ب", 1.9, "١٫٩", "٣٫٩"], ["ج", 1.99, "١٫٩٩", "٣٫٩٩"], ["د", 1.999, "١٫٩٩٩", "٣٫٩٩٩"], ["هـ", 2.2, "٢٫٢", "٤٫٢"], ["و", 2.1, "٢٫١", "٤٫١"], ["ن", 2.01, "٢٫٠١", "٤٫٠١"], ["ع", 2.001, "٢٫٠٠١", "٤٫٠٠١"]], k = -1;
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), gx = W * .1, gw = W * .8, gy = H * .62, gh = H * .5, i, x;
      function X(v) { return gx + gw * (v - 1.2) / 1.6; } function Y(v) { return gy - gh * (v - 1) / 7; }
      g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + gw, gy); g.stroke();
      [1.4, 1.8, 2, 2.2, 2.6].forEach(function (v) { txt(g, ar(v), X(v), gy + 14, 10, "#AFC2E8"); });
      g.strokeStyle = "#B07CF0"; g.lineWidth = 2.5; g.beginPath(); for (x = 1.2; x <= 2.75; x += .01) { x < 1.205 ? g.moveTo(X(x), Y(x * x)) : g.lineTo(X(x), Y(x * x)); } g.stroke();
      rtxt(g, "ص = س²", X(2.45), Y(7.6), 13, "#B07CF0");
      if (k >= 0) { var p = P[k], px = p[1], m = (4 - px * px) / (2 - px);
        g.strokeStyle = "rgba(255,212,90,.35)"; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(X(1.35), Y(4 + 4 * (1.35 - 2))); g.lineTo(X(2.7), Y(4 + 4 * .7)); g.stroke(); g.setLineDash([]);
        g.strokeStyle = "#FF8A7A"; g.lineWidth = 2; g.beginPath(); g.moveTo(X(1.35), Y(4 + m * (1.35 - 2))); g.lineTo(X(2.7), Y(4 + m * .7)); g.stroke();
        ball(g, X(px), Y(px * px), 5, CN); rtxt(g, p[0], X(px) + (px < 2 ? -4 : 14), Y(px * px) + (px < 2 ? 14 : -12), 13, "#7FB2FF");
        meter(g, W * .04, H * .04, p[3], "ميل الوتر ل " + p[0]); }
      ball(g, X(2), Y(4), 6, CO); rtxt(g, "ل(٢، ٤)", X(2) - 34, Y(4) - 14, 13, "#fff");
    });
    function step() { if (k >= 7) { L.say("من الجهتين يقترب ميل الوتر من ٤. إذن ميل المماس (ميل المنحنى) عند النقطة ل(٢، ٤) يساوي ٤.", "ok");
        L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ h: "سؤال من الكتاب", q: "احسب نهاية ميل المنحنى ص = س² عند النقطة ن(−٣، ٩)، أي عند س = −٣:", o: ["−٦", "٦", "٩"], a: 0, ok: "صحيح. ميل المنحنى ص = س² عند أي نقطة يساوي ٢س، أي ٢ × (−٣) = −٦." }); } }]); return; }
      var lab = k < 3 ? "النقطة التالية من اليسار ▶" : "النقطة التالية من اليمين ◀";
      L.btns([{ t: k === 3 ? "ابدأ من جهة اليمين ◀" : lab, f: function () { k++; var p = P[k];
        L.say("ميل الوتر ل " + p[0] + " = (٤ − " + ar(Math.round(p[1] * p[1] * 1e6) / 1e6) + ") ÷ (٢ − " + p[2] + ") = " + p[3] + ".", "ok"); step(); } }]); }
    L.say("منحنى الدالة ص = س² والنقطة ل(٢، ٤). قرّب نقطة على المنحنى من ل من جهة اليسار ثم من جهة اليمين، وراقب ميل الوتر الواصل بينهما.");
    step();
  }
  /* رياضيات متقدمة ١٢) ص ١٥٩: المماس والعمودي */
  function labTN() {
    var L = shell("جرّب بنفسك: المماس والعمودي", "المماس والعمودي والمثال ١٤ · الرياضيات المتقدمة ١٢ ف١ · ص ١٥٩");
    function f(x) { return 2 * x * x + 8 / (x * x) - 9; } function d(x) { return 4 * x - 16 / (x * x * x); }
    var X0 = [1, 1.5, 2, 2.5], x0 = 0, seen = {};
    function r2(v) { return ar(Math.round(v * 100) / 100); }
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), gx = W * .08, gw = W * .84, gy = H * .06, gh = H * .52, cxp = gx + gw / 2, cyp = gy + gh / 2;
      if (!x0) { rtxt(g, "اختر قيمة س", cxp, cyp, 14, "#AFC2E8"); return; }
      var y0 = f(x0), m = d(x0), u = Math.min(gw / 3.2, gh / 4.4), x;
      function X(v) { return cxp + (v - x0) * u; } function Y(v) { return cyp - (v - y0) * u; }
      g.save(); g.beginPath(); g.rect(gx, gy, gw, gh); g.clip();
      g.strokeStyle = "#B07CF0"; g.lineWidth = 2.5; g.beginPath(); var st = 0;
      for (x = x0 - 1.8; x <= x0 + 1.8; x += .01) { if (x < .5) continue; var py = Y(f(x)); st ? g.lineTo(X(x), py) : g.moveTo(X(x), py); st = 1; } g.stroke();
      g.strokeStyle = "#4CC27A"; g.lineWidth = 2; g.beginPath(); g.moveTo(X(x0 - 3), Y(y0 - 3 * m)); g.lineTo(X(x0 + 3), Y(y0 + 3 * m)); g.stroke();
      if (Math.abs(m) > 1e-9) { g.strokeStyle = "#FFD45A"; g.beginPath(); g.moveTo(X(x0 - 3), Y(y0 + 3 / m)); g.lineTo(X(x0 + 3), Y(y0 - 3 / m)); g.stroke(); }
      g.restore();
      ball(g, X(x0), Y(y0), 6, CO);
      var ly = gy + gh + 14; rtxt(g, "المماس", gx + 40, ly, 12, "#4CC27A"); rtxt(g, "العمودي", gx + 110, ly, 12, "#FFD45A"); rtxt(g, "ص = ٢س² + ٨س⁻² − ٩", gx + gw - 70, ly, 12, "#B07CF0");
      meter(g, W * .04, ly + 14, r2(m), "ميل المماس (م)"); meter(g, W * .96 - 96, ly + 14, r2(-1 / m), "ميل العمودي");
    });
    function btns() { L.btns(X0.map(function (v) { return { t: "س = " + ar(v), f: function () { x0 = v; seen[v] = 1; var m = d(v), y = f(v);
        var t = "عند س = " + ar(v) + ": ص = " + r2(y) + "، وميل المماس م = ٤س − ١٦س⁻³ = " + r2(m) + "، وميل العمودي = −١ ÷ م = " + r2(-1 / m) + ". حاصل ضرب الميلين = −١.";
        if (v === 2) t = "المثال ١٤: عند س = ٢ النقطة (٢، ١)، وميل المماس ٦، فمعادلة المماس ص − ١ = ٦(س − ٢) أي ص = ٦س − ١١، وميل العمودي −⟪١|٦⟫، فمعادلته س + ٦ص = ٨.";
        L.say(t, "ok"); if (Object.keys(seen).length === 4) L.btns(X0.map(function (w) { return { t: "س = " + ar(w), f: function () { x0 = w; } }; }).concat([{ t: "إلى السؤال", cls: "pri", f: q }])); } }; })); }
    function q() { L.quiz({ q: "إذا كان ميل المماس لمنحنى عند نقطة يساوي ٦، فإن ميل العمودي عند النقطة نفسها:", o: ["−⟪١|٦⟫", "٦", "⟪١|٦⟫"], a: 0, ok: "صحيح. حاصل ضرب ميلي المستقيمين المتعامدين = −١، فميل العمودي = −⟪١|م⟫ = −⟪١|٦⟫." }); }
    L.say("منحنى الدالة ص = ٢س² + ⟪٨|س²⟫ − ٩ من المثال ١٤. اختر قيمة س وراقب المماس والعمودي عند النقطة وميل كل منهما.");
    btns();
  }
  /* رياضيات متقدمة ١٢) ص ١٦٨–١٦٩: النقاط الحرجة واختبار المشتقة الأولى */
  function labStat() {
    var L = shell("جرّب بنفسك: النقاط الحرجة", "النقاط الحرجة والمثال ١٩ · الرياضيات المتقدمة ١٢ ف١ · ص ١٦٨–١٦٩");
    function f(x) { return x * x * x - 12 * x + 5; } function d(x) { return 3 * x * x - 12; }
    var x0 = null, k = 0, T = [], mk = {};
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), gx = W * .08, gw = W * .84, gy = H * .08, gh = H * .56, x;
      function X(v) { return gx + gw * (v + 3.5) / 7; } function Y(v) { return gy + gh * (24 - v) / 38; }
      g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(gx, Y(0)); g.lineTo(gx + gw, Y(0)); g.moveTo(X(0), gy); g.lineTo(X(0), gy + gh); g.stroke();
      [-3, -2, -1, 1, 2, 3].forEach(function (v) { txt(g, ar(v), X(v), Y(0) + 12, 10, "#AFC2E8"); });
      g.strokeStyle = "#B07CF0"; g.lineWidth = 2.5; g.beginPath(); for (x = -3.5; x <= 3.5; x += .02) { x < -3.49 ? g.moveTo(X(x), Y(f(x))) : g.lineTo(X(x), Y(f(x))); } g.stroke();
      rtxt(g, "ص = س³ − ١٢س + ٥", X(2.3), Y(22), 12, "#B07CF0");
      if (mk[-2]) { ball(g, X(-2), Y(21), 6, CB); rtxt(g, "عظمى (−٢، ٢١)", X(-2), Y(21) - 16, 11, "#7CFFB2"); }
      if (mk[2]) { ball(g, X(2), Y(-11), 6, CN); rtxt(g, "صغرى (٢، −١١)", X(2), Y(-11) + 18, 11, "#7FB2FF"); }
      if (x0 !== null) { var m = d(x0), y0 = f(x0), sc = (gh / 38) / (gw / 7);
        g.strokeStyle = m > 0 ? "#4CC27A" : m < 0 ? "#E5484D" : "#FFD45A"; g.lineWidth = 2; g.beginPath();
        var dx = .6 / Math.sqrt(1 + m * m * sc * sc); g.moveTo(X(x0 - dx), Y(y0 - m * dx)); g.lineTo(X(x0 + dx), Y(y0 + m * dx)); g.stroke();
        ball(g, X(x0), Y(y0), 6, CO);
        meter(g, W * .04, H * .72, ar(Math.round(x0 * 10) / 10), "س"); meter(g, W * .96 - 96, H * .72, ar(Math.round(m * 100) / 100), "الميل"); }
    });
    var XS = [-3, -2, -1, 0, 1, 2, 3], ix = -1;
    function walk() { L.btns([{ t: "حرّك النقطة ▶", f: function () { ix++; x0 = XS[ix]; var m = d(x0);
        L.say("عند س = " + ar(x0) + ": الميل = ٣س² − ١٢ = " + ar(m) + (m === 0 ? "، الميل صفر، فهذه نقطة حرجة." : m > 0 ? "، موجب: الدالة متزايدة." : "، سالب: الدالة متناقصة."), "ok");
        if (ix === XS.length - 1) L.btns([{ t: "اختبار المشتقة الأولى", cls: "pri", f: test1 }]); else walk(); } }]); }
    function test1() { x0 = -2.1; L.say("عند س = −٢٫١: الميل = ٣(−٢٫١)² − ١٢ = ١٫٢٣ موجب. وعند س = −١٫٩: الميل = ٣(−١٫٩)² − ١٢ = −١٫١٧ سالب.");
      L.btns([{ t: "ما نوع النقطة (−٢، ٢١)؟", f: function () { mk[-2] = 1; x0 = -2; L.say("الميل يتغير من موجب إلى صفر إلى سالب، إذن (−٢، ٢١) نقطة عظمى.", "ok");
        L.btns([{ t: "النقطة الثانية", f: test2 }]); } }]); }
    function test2() { x0 = 1.9; L.say("عند س = ١٫٩: الميل = ٣(١٫٩)² − ١٢ = −١٫١٧ سالب. وعند س = ٢٫١: الميل = ٣(٢٫١)² − ١٢ = ١٫٢٣ موجب.");
      L.btns([{ t: "ما نوع النقطة (٢، −١١)؟", f: function () { mk[2] = 1; x0 = 2; L.say("الميل يتغير من سالب إلى صفر إلى موجب، إذن (٢، −١١) نقطة صغرى.", "ok");
        L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "عند النقطة العظمى يتغير ميل المماس للمنحنى:", o: ["من موجب إلى صفر إلى سالب", "من سالب إلى صفر إلى موجب", "من موجب إلى صفر إلى موجب"], a: 0, ok: "صحيح. يكون الميل موجبًا يسارها وسالبًا يمينها، أي أن الدالة متزايدة يسار النقطة ومتناقصة يمينها." }); } }]); } }]); }
    L.say("منحنى الدالة ص = س³ − ١٢س + ٥ من المثال ١٩. حرّك النقطة على المنحنى وراقب إشارة الميل = ٣س² − ١٢، ثم حدّد نوع كل نقطة حرجة.");
    walk();
  }
  /* رياضيات متقدمة ١٢) ص ٤٣–٤٥: زاوية الأساس (الزاوية المرجعية) */
  function labRef() {
    var L = shell("جرّب بنفسك: زاوية الأساس (الزاوية المرجعية)", "زاوية الأساس والمثال ٣ · الرياضيات المتقدمة ١٢ ف١ · ص ٤٣–٤٥");
    var A = [[120, "١٢٠°", "٦٠°", "دارت القطعة المستقيمة و ل بعكس اتجاه عقارب الساعة أقل من نصف دورة بمقدار ١٢٠°، فالزاوية الحادة = ١٨٠° − ١٢٠° = ٦٠°."],
      [430, "٤٣٠°", "٧٠°", "دارت دورة كاملة إضافة إلى ٤٣٠° − ٣٦٠° = ٧٠°، فالزاوية الحادة = ٧٠°."],
      [135, "⟪٣π|٤⟫", "⟪π|٤⟫", "دارت بعكس اتجاه عقارب الساعة أقل من نصف دورة بمقدار ⟪٣π|٤⟫، فالزاوية الحادة = π − ⟪٣π|٤⟫ = ⟪π|٤⟫."],
      [-120, "−⟪٢π|٣⟫", "⟪π|٣⟫", "زاوية سالبة: دارت باتجاه عقارب الساعة بمقدار ⟪٢π|٣⟫، فالزاوية الحادة = π − ⟪٢π|٣⟫ = ⟪π|٣⟫."],
      [-216, "−١٫٢π", "٠٫٢π", "زاوية سالبة: دارت باتجاه عقارب الساعة أكثر من نصف دورة بمقدار ١٫٢π، فالزاوية الحادة = ١٫٢π − π = ٠٫٢π."],
      [333, "٣٣٣°", "٢٧°", "دارت بعكس اتجاه عقارب الساعة أقل من دورة كاملة بمقدار ٣٣٣°، فالزاوية الحادة = ٣٦٠° − ٣٣٣° = ٢٧°."]], k = -1, t0 = 0, now = 0, seen = {};
    L.run(function (t) { now = t;
      var g = L.g, W = L.W(), H = L.H(), cx = W / 2, cy = H * .36, R = Math.min(W * .34, H * .26), i;
      g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx - R - 20, cy); g.lineTo(cx + R + 20, cy); g.moveTo(cx, cy - R - 20); g.lineTo(cx, cy + R + 20); g.stroke();
      rtxt(g, "الربع الأول", cx + R * .95, cy - R - 10, 11, "#AFC2E8"); rtxt(g, "الربع الثاني", cx - R * .95, cy - R - 10, 11, "#AFC2E8"); rtxt(g, "الربع الثالث", cx - R * .95, cy + R + 14, 11, "#AFC2E8"); rtxt(g, "الربع الرابع", cx + R * .95, cy + R + 14, 11, "#AFC2E8");
      if (k < 0) return;
      var a = A[k][0], e = Math.min(1, (t - t0) / 1.6), cur = a * e * Math.PI / 180, s = a < 0 ? -1 : 1;
      g.strokeStyle = a < 0 ? "#7FB2FF" : "#FFD45A"; g.lineWidth = 2; g.beginPath();
      var steps = 60; for (i = 0; i <= steps; i++) { var th = cur * i / steps, rr = R * .35 + Math.abs(th) * 4; i ? g.lineTo(cx + rr * Math.cos(th), cy - rr * Math.sin(th)) : g.moveTo(cx + rr, cy); } g.stroke();
      var ex = cx + R * Math.cos(cur), ey = cy - R * Math.sin(cur);
      if (e >= 1) { var ed = Math.atan2(Math.sin(cur), Math.cos(cur)), axs = Math.cos(ed) >= 0 ? 0 : Math.PI, scr = -ed, del = scr - axs;
        while (del > Math.PI) del -= 2 * Math.PI; while (del < -Math.PI) del += 2 * Math.PI;
        g.fillStyle = "rgba(229,72,77,.75)"; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R * .22, axs, axs + del, del < 0); g.closePath(); g.fill(); }
      g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(ex, ey); g.stroke(); ball(g, ex, ey, 6, CN); rtxt(g, "ل", ex + 12, ey - 10, 13, "#fff"); rtxt(g, "و", cx - 10, cy + 14, 12, "#fff");
      meter(g, W * .04, H * .72, A[k][1], "الزاوية"); if (e >= 1) meter(g, W * .96 - 96, H * .72, A[k][2], "الزاوية الحادة");
    });
    function btns() { L.btns(A.map(function (x, i) { return { t: x[1], f: function () { k = i; t0 = now; seen[i] = 1; L.say(x[3], "ok");
        if (Object.keys(seen).length === 6) setTimeout(function () { L.btns([{ t: "إلى السؤال", cls: "pri", f: q }]); }, 1800); } }; })); }
    function q() { L.quiz({ q: "قياس الزاوية الحادة التي تحصرها القطعة المستقيمة و ل مع محور السينات للزاوية ٢١٠°:", o: ["٣٠°", "٦٠°", "١٥٠°"], a: 0, ok: "صحيح. دارت أكثر من نصف دورة بمقدار ٢١٠° − ١٨٠° = ٣٠°." }); }
    L.say("اختر زاوية من المثال ٣، وراقب دوران القطعة المستقيمة و ل حول و، ثم الزاوية الحادة التي تحصرها مع محور السينات (زاوية الأساس).");
    btns();
  }
  /* رياضيات متقدمة ١٢) ص ١٦٤–١٦٥: الدوال المتزايدة والمتناقصة */
  function labIncDec() {
    var L = shell("جرّب بنفسك: الدوال المتزايدة والمتناقصة", "الدوال المتزايدة والمتناقصة والمثال ١٦ · الرياضيات المتقدمة ١٢ ف١ · ص ١٦٤–١٦٥");
    function f(x) { return 8 - 3 * x - x * x; } function d(x) { return -3 - 2 * x; }
    var XS = [-4, -3, -2, -1.5, -1, 0, 1], ix = -1, x0 = null, done = false;
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), gx = W * .08, gw = W * .84, gy = H * .06, gh = H * .5, x;
      function X(v) { return gx + gw * (v + 4.5) / 6; } function Y(v) { return gy + gh * (11 - v) / 15; }
      g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(gx, Y(0)); g.lineTo(gx + gw, Y(0)); g.moveTo(X(0), gy); g.lineTo(X(0), gy + gh); g.stroke();
      [-4, -3, -2, -1, 1].forEach(function (v) { txt(g, ar(v), X(v), Y(0) + 12, 10, "#AFC2E8"); });
      for (x = -4.5; x < 1.5; x += .02) { g.strokeStyle = done ? (x < -1.5 ? "#4CC27A" : "#E5484D") : "#B07CF0"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(x), Y(f(x))); g.lineTo(X(x + .02), Y(f(x + .02))); g.stroke(); }
      rtxt(g, "ص = ٨ − ٣س − س²", X(0.6), Y(10.3), 12, "#B07CF0");
      if (x0 !== null) { var m = d(x0), y0 = f(x0), sc = (gh / 15) / (gw / 6), dx = .5 / Math.sqrt(1 + m * m * sc * sc);
        g.strokeStyle = m > 0 ? "#4CC27A" : m < 0 ? "#E5484D" : "#FFD45A"; g.lineWidth = 2; g.beginPath(); g.moveTo(X(x0 - dx), Y(y0 - m * dx)); g.lineTo(X(x0 + dx), Y(y0 + m * dx)); g.stroke();
        ball(g, X(x0), Y(y0), 6, CO);
        var ly = gy + gh + 14; meter(g, W * .04, ly, ar(x0), "س"); meter(g, W * .96 - 96, ly, ar(m), "الميل"); }
    });
    function walk() { L.btns([{ t: "حرّك النقطة ▶", f: function () { ix++; x0 = XS[ix]; var m = d(x0);
        L.say("عند س = " + ar(x0) + ": الميل = −٣ − ٢س = " + ar(m) + (m > 0 ? "، موجب: الدالة متزايدة." : m < 0 ? "، سالب: الدالة متناقصة." : "، صفر: الدالة غير متزايدة وغير متناقصة عند هذه النقطة."), "ok");
        if (ix === XS.length - 1) L.btns([{ t: "حلّ المثال ١٦", cls: "pri", f: sol }]); else walk(); } }]); }
    function sol() { done = true; L.say("تكون الدالة متناقصة عندما يكون الميل سالبًا: −٣ − ٢س أصغر من الصفر، أي أن ٢س أكبر من −٣، إذن س أكبر من −⟪٣|٢⟫. وتكون متزايدة عندما تكون س أصغر من −⟪٣|٢⟫.", "ok");
      L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "تكون الدالة ص = د(س) متزايدة عندما تكون ⟪ءص|ءس⟫:".replace(/ء/g, "د"), o: ["أكبر من الصفر", "أصغر من الصفر", "تساوي الصفر"], a: 0, ok: "صحيح. إذا كان ميل المماس موجبًا تكون الدالة متزايدة، وإذا كان سالبًا تكون متناقصة." }); } }]); }
    L.say("منحنى الدالة ص = ٨ − ٣س − س² من المثال ١٦. حرّك النقطة وراقب إشارة ميل المماس = −٣ − ٢س.");
    walk();
  }
  /* رياضيات تطبيقية ١٢) ص ٢٢ و٢٥: الدالة الأسية الطبيعية */
  function labExpE() {
    var L = shell("جرّب بنفسك: الدالة الأسية للأساس الطبيعي هـ", "الدالة الأسية الطبيعية · الرياضيات التطبيقية ١٢ ف١ · ص ٢٢ و٢٥");
    var a = -2, both = false, seen = {}, n = 0;
    L.run(function () {
      var g = L.g, W = L.W(), H = L.H(), ox = W * .5, oy = H * .85, sx = W * .13, sy = H * .027, x;
      axes(g, ox, oy, sx, sy, -3, 3, 0, 25, 1, 5);
      function cur(sg, col) { g.strokeStyle = col; g.lineWidth = 2.5; g.beginPath(); for (x = -3; x <= 3.01; x += .05) { var y = Math.min(25.5, Math.exp(sg * x)); x < -2.99 ? g.moveTo(ox + x * sx, oy - y * sy) : g.lineTo(ox + x * sx, oy - y * sy); } g.stroke(); }
      cur(1, "#2E9E6B"); if (both) cur(-1, "#E5484D");
      rtxt(g, "ص = هـ", ox + 2.2 * sx, oy - 24 * sy, 12, "#7CFFB2"); txt(g, "س", ox + 2.2 * sx - 26, oy - 24 * sy - 8, 9, "#7CFFB2");
      if (both) { rtxt(g, "ص = هـ", ox - 2.2 * sx, oy - 24 * sy, 12, "#FFB4B4"); txt(g, "−س", ox - 2.2 * sx - 28, oy - 24 * sy - 8, 9, "#FFB4B4"); ball(g, ox, oy - sy, 6, CH); }
      else { var v = Math.exp(a); ball(g, ox + a * sx, oy - v * sy, 7, CO); meter(g, W * .04, H * .05, ar(v.toFixed(2)), "د(س)"); }
    });
    function show() { var v = Math.exp(a); if (!seen[a]) { seen[a] = 1; n++; }
      L.say("عند س = " + ar(a) + " تكون د(س) = هـ⟨" + ar(a) + "⟩ ≈ " + ar(v.toFixed(2)) + "، وهي موجبة.", "ok");
      var b = [{ t: "◀ س أصغر", f: function () { if (a > -2) { a--; show(); } } }, { t: "س أكبر ▶", f: function () { if (a < 3) { a++; show(); } } }];
      if (n === 6) { b.push({ t: "أضف منحنى هـ⟨−س⟩", cls: "pri", f: function () { both = true;
        L.say("المنحنى لا يلامس المحور السيني ولا يقطعه أبدًا، لأن قيمة د(س) أكبر من الصفر لكل قيم س. ويتقاطع منحنيا هـ⟨س⟩ و هـ⟨−س⟩ عند النقطة (٠، ١)، والتحويل بينهما انعكاس في المحور الصادي.", "ok");
        L.btns([{ t: "إلى السؤال", cls: "pri", f: function () { L.quiz({ q: "من منحنيي د(س) = هـ⟨س⟩ و ك(س) = هـ⟨−س⟩، قيمة س التي تكون عندها القيمتان متساويتين:", o: ["س = ٠", "س = ١", "س = −١"], a: 0, ok: "صحيح. يتقاطع المنحنيان عند س = ٠، وتكون القيمتان ١." }); } }]); } }); }
      L.btns(b); }
    L.say("الدالة الأسية الطبيعية د(س) = هـ⟨س⟩، حيث هـ عدد أويلر. حرّك النقطة وشاهد قيمة الدالة.");
    show();
  }
  var FIGS = { hyd: hydLab, prot: labProton, ph: labPH, titr: labTitr, agcl: labAgCl, buf: labBuffer, galv: labGalv, she: labSHE, metal: labMetal, halo: labHalo, conc: labConc, elec: labElec, avog: labAvog, born: labBorn, cal: labCal, iodo: labIodo, ald: labAld, etoh: labEtOH, cr: labCr, dist: labDist, grav: labGrav, orbit: labOrbit, plates: labPlates, beam: labBeam, coul: labCoul, res: labRes, kir: labKir, emf: labEmf, div: labDiv, capq: labCapQ, capw: labCapW, capc: labCapC, capd: labCapD, magf: labMagF, motor: labMotor, flux: labFlux, fara: labFaraday, cross: labCross, pcr: labPCR, gel: labGel, glu: labGlu, wpot: labWaterPot, kup: labKUptake, chrom: labChrom, engel: labEngel, mag: labMag, sav: labSAV, photom: labPhotoM, aciddep: labAcidDep, pair: labPair, trans: labTrans, axon: labAxon, brake: labBrake, gtimer: labGTimer, throwup: labThrow, fma: labFma, tangent: labTangent, expe: labExpE, radian: labRadian, arc: labArc, sector: labSector, sincos: labSinCos, limit: labLimit, chord: labChord, tn: labTN, stat: labStat, ref: labRef, incdec: labIncDec };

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
        cap.innerHTML = '<h4>' + (q.h || "سؤال على الدرس") + '</h4><p></p><div class="f3-opts"></div>'; rich(cap.querySelector("p"), q.q);
        ov.querySelector(".f3-tool").style.display = "none";
        q.o.forEach(function (o, i) {
          var b = document.createElement("button"); b.type = "button"; rich(b, o);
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
