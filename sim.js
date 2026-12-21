/* محاكاة علمية تفاعلية لكتب العلوم (تعمل بلا نت، من ملفات التطبيق نفسه).
   كل محاكاة تُبنى من بيانات الكتاب في sx-src (الحقل x)، ثم شرح خطوة بخطوة، ثم سؤال تدريب بتغذية راجعة. */
(function () {
  "use strict";
  function ar(n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fx(s) { /* صيغة كيميائية: أرقام سفلية، و^ للشحنة */
    return '<span class="sm-f" dir="ltr">' + esc(s).replace(/\^([0-9]*[+-])/g, "<sup>$1</sup>").replace(/([A-Za-z)\]])(\d+)/g, "$1<sub>$2</sub>") + "</span>";
  }
  function num(v) { var r = Math.round(v * 1000) / 1000; return ar(String(r)); }
  function pts(n) { if (window.dayT) try { dayT("q", n); if (window.save) save(); } catch (e) {} }

  /* ===== الخاتمة المشتركة: شرح خطوة بخطوة ثم سؤال تدريب ===== */
  function finish(box, c, done) {
    var w = el("div", "sm-end");
    if (c.ex && c.ex.length) {
      var k = 0, ex = el("div", "sm-ex"); w.appendChild(ex);
      var drawEx = function () {
        ex.innerHTML = '<h5>الشرح خطوة بخطوة</h5><ol>' + c.ex.slice(0, k + 1).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>" +
          (k < c.ex.length - 1 ? '<button type="button" class="btn ghost sm" data-nx>الخطوة التالية</button>' : "");
        var b = ex.querySelector("[data-nx]"); if (b) b.onclick = function () { k++; drawEx(); };
        if (k >= c.ex.length - 1) qz();
      };
      drawEx();
    } else qz();
    function qz() {
      if (!c.q || w.querySelector(".sm-q")) { if (!c.q) done(); return; }
      var q = c.q, ops = shuf(q.o.map(function (t, j) { return [t, j === 0]; })), d = el("div", "sm-q");
      d.innerHTML = "<h5>تدرّب</h5><p>" + esc(q.q) + '</p><div class="px-o">' + ops.map(function (x) { return '<button type="button" data-ok="' + (x[1] ? 1 : 0) + '">' + esc(x[0]) + "</button>"; }).join("") + '</div><p class="px-why" hidden></p>';
      d.querySelectorAll("[data-ok]").forEach(function (b) {
        b.onclick = function () {
          var ok = b.getAttribute("data-ok") === "1", why = d.querySelector(".px-why");
          b.classList.add(ok ? "ok" : "no"); why.hidden = false;
          if (!ok) { b.disabled = true; why.textContent = "حاول مرة ثانية" + (q.h ? ": " + q.h : "."); return; }
          d.querySelectorAll("[data-ok]").forEach(function (x) { x.disabled = true; });
          why.textContent = q.ex || ("الإجابة الصحيحة: " + b.textContent); done(10);
        };
      });
      w.appendChild(d);
    }
    box.appendChild(w);
    try { w.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (e) {}
  }
  function head(box, c, hint) { box.innerHTML = "<h4>🧪 " + esc(c.ti) + "</h4>" + (hint ? '<p class="px-m">' + esc(hint) + "</p>" : ""); }

  /* ===== ١) مزج مواد وتفاعل كيميائي ===== */
  function react(box, c, done) {
    head(box, c, c.h || "اختر المواد المتفاعلة وضعها في الكأس، ثم اضغط امزج.");
    var all = shuf((c.r || []).concat(c.d || [])), inn = [], st = el("div", "sm-react");
    st.innerHTML = '<div class="sm-shelf"></div><div class="sm-bk"><div class="sm-liq"></div><div class="sm-fxl"></div></div><div class="sm-in"></div>' +
      '<div class="sm-row"><button type="button" class="btn sm" data-mix disabled>امزج</button><button type="button" class="btn ghost sm" data-clr>أفرغ الكأس</button></div><div class="sm-out" hidden></div>';
    box.appendChild(st);
    var shelf = st.querySelector(".sm-shelf"), bk = st.querySelector(".sm-bk"), liq = st.querySelector(".sm-liq"), fxl = st.querySelector(".sm-fxl"),
      lst = st.querySelector(".sm-in"), mix = st.querySelector("[data-mix]"), out = st.querySelector(".sm-out");
    function draw() {
      shelf.innerHTML = all.map(function (m, i) { return '<button type="button" class="sm-chip' + (inn.indexOf(m) > -1 ? " used" : "") + '" data-i="' + i + '">' + esc(m.n) + (m.f ? " " + fx(m.f) : "") + "</button>"; }).join("");
      lst.innerHTML = inn.length ? "في الكأس: " + inn.map(function (m) { return esc(m.n); }).join(" + ") : "الكأس فارغة";
      liq.style.height = (20 + inn.length * 18) + "%";
      liq.style.background = inn.length ? (inn[inn.length - 1].c || "#9fd3f5") : "transparent";
      mix.disabled = inn.length < 1;
      shelf.querySelectorAll("[data-i]").forEach(function (b) {
        b.onclick = function () { var m = all[+b.getAttribute("data-i")]; if (inn.indexOf(m) < 0 && inn.length < 4) { inn.push(m); draw(); } };
      });
    }
    st.querySelector("[data-clr]").onclick = function () { inn = []; out.hidden = true; fxl.innerHTML = ""; bk.className = "sm-bk"; draw(); };
    mix.onclick = function () {
      var need = c.r || [], ok = inn.length === need.length && need.every(function (m) { return inn.indexOf(m) > -1; });
      out.hidden = false;
      if (!ok) {
        bk.classList.add("sm-shake"); setTimeout(function () { bk.classList.remove("sm-shake"); }, 600);
        var wrong = inn.filter(function (m) { return need.indexOf(m) < 0; });
        out.innerHTML = '<p class="sm-no">' + (wrong.length && wrong[0].why ? esc(wrong[0].why) : "لا يحدث التفاعل المطلوب بهذه المواد. راجع المواد المتفاعلة في الكتاب وجرّب مرة ثانية.") + "</p>";
        return;
      }
      mix.disabled = true; shelf.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
      (c.fx || []).forEach(function (f) {
        var p = String(f).split(":");
        if (p[0] === "gas" || p[0] === "fizz") { for (var i = 0; i < 14; i++) { var b = el("i", "sm-bub"); b.style.left = (8 + Math.random() * 84) + "%"; b.style.animationDelay = (Math.random() * 1.6) + "s"; fxl.appendChild(b); } }
        if (p[0] === "ppt") { var s = el("i", "sm-ppt"); s.style.background = p[1] || "#fff"; fxl.appendChild(s); }
        if (p[0] === "color") setTimeout(function () { liq.style.background = p[1]; }, 500);
        if (p[0] === "heat") bk.classList.add("sm-hot");
        if (p[0] === "cold") bk.classList.add("sm-cold");
        if (p[0] === "light") bk.classList.add("sm-glow");
        if (p[0] === "flame") { var fl = el("i", "sm-flame"); fxl.appendChild(fl); }
      });
      setTimeout(function () {
        out.innerHTML = (c.ob ? '<p><b>الملاحظة:</b> ' + esc(c.ob) + "</p>" : "") +
          '<p><b>النواتج:</b> ' + (c.p || []).map(function (m) { return esc(m.n) + (m.f ? " " + fx(m.f) : ""); }).join(" + ") + "</p>" +
          (c.w ? '<p class="sm-eq">' + esc(c.w) + "</p>" : "") + (c.e ? '<p class="sm-eq" dir="ltr">' + fxEq(c.e) + "</p>" : "");
        finish(box, c, done);
      }, 1700);
    };
    draw();
  }
  function fxEq(s) { return String(s).split(/(\s+|→|⟶|\+|\(\w+\))/).map(function (t) { return /^[A-Z(]/.test(t) && !/^\((s|l|g|aq)\)$/.test(t) ? fx(t) : esc(t); }).join(""); }

  /* ===== ٢) موازنة معادلة كيميائية ===== */
  function bal(box, c, done) {
    head(box, c, c.h || "غيّر المعاملات أمام كل مادة حتى يتساوى عدد ذرات كل عنصر في الطرفين.");
    var L = c.l, R = c.r, S = L.concat(R), k = S.map(function () { return 1; }), d = el("div", "sm-bal"); box.appendChild(d);
    var els = []; S.forEach(function (s) { for (var e in s.a) if (els.indexOf(e) < 0) els.push(e); });
    function cnt(side, e) { var t = 0; side.forEach(function (s) { t += (s.a[e] || 0) * k[S.indexOf(s)]; }); return t; }
    function draw(fin) {
      var term = function (s) { var i = S.indexOf(s); return '<span class="sm-term"><span class="sm-k"><button type="button" data-u="' + i + '" aria-label="زد">▲</button><b>' + k[i] + '</b><button type="button" data-d="' + i + '" aria-label="أنقص">▼</button></span>' + fx(s.f) + "</span>"; };
      var ok = els.every(function (e) { return cnt(L, e) === cnt(R, e); });
      d.innerHTML = '<div class="sm-eqr" dir="ltr">' + L.map(term).join('<span class="sm-op">+</span>') + '<span class="sm-op">→</span>' + R.map(term).join('<span class="sm-op">+</span>') + "</div>" +
        '<table class="sm-tb"><tr><th>العنصر</th><th>المتفاعلات</th><th>النواتج</th></tr>' + els.map(function (e) { var a = cnt(L, e), b = cnt(R, e); return "<tr" + (a === b ? ' class="eq"' : "") + '><td dir="ltr">' + esc(e) + "</td><td>" + ar(a) + "</td><td>" + ar(b) + "</td></tr>"; }).join("") + "</table>" +
        (fin ? "" : '<div class="sm-row"><button type="button" class="btn sm" data-ck>تحقّق</button></div><p class="sm-msg"></p>');
      if (fin) return;
      d.querySelectorAll("[data-u],[data-d]").forEach(function (b) {
        b.onclick = function () { var i = +(b.getAttribute("data-u") || b.getAttribute("data-d")); k[i] = Math.max(1, Math.min(9, k[i] + (b.hasAttribute("data-u") ? 1 : -1))); draw(); };
      });
      d.querySelector("[data-ck]").onclick = function () {
        var m = d.querySelector(".sm-msg"), g = k.reduce(function (a, b) { while (b) { var t = b; b = a % b; a = t; } return a; });
        if (!ok) { var bad = els.filter(function (e) { return cnt(L, e) !== cnt(R, e); }); m.className = "sm-msg sm-no"; m.textContent = "لم تتوازن بعد: عدد ذرات " + bad.join("، ") + " غير متساوٍ في الطرفين."; return; }
        if (g > 1) { m.className = "sm-msg sm-no"; m.textContent = "متوازنة، لكن اكتبها بأصغر أعداد صحيحة (اقسم كل المعاملات على " + ar(g) + ")."; return; }
        draw(true); pts(5); finish(box, c, done);
      };
    }
    draw();
  }

  /* ===== ٣) حالات المادة: نموذج الجسيمات ===== */
  function states(box, c, done) {
    head(box, c, c.h || "حرّك مؤشر درجة الحرارة وراقب حركة الجسيمات وحالة المادة.");
    var mp = c.mp, bp = c.bp, lo = mp - Math.max(20, (bp - mp) * 0.4), hi = bp + Math.max(20, (bp - mp) * 0.4), T = lo, seen = {};
    var d = el("div", "sm-st"); d.innerHTML = '<canvas width="320" height="200"></canvas><input dir="ltr" type="range" min="' + Math.floor(lo) + '" max="' + Math.ceil(hi) + '" value="' + Math.floor(lo) + '" aria-label="درجة الحرارة"><p class="sm-big"></p>';
    box.appendChild(d);
    var cv = d.querySelector("canvas"), g = cv.getContext("2d"), rg = d.querySelector("input"), lab = d.querySelector(".sm-big"), P = [], N = 36, raf = 0, ended = 0;
    for (var i = 0; i < N; i++) { var cx = 70 + (i % 6) * 22, cy = 60 + Math.floor(i / 6) * 22; P.push({ hx: cx, hy: cy, x: cx, y: cy, vx: 0, vy: 0 }); }
    function phase() { return T < mp ? 0 : T < bp ? 1 : 2; }
    function tick() {
      if (!document.body.contains(cv)) { cancelAnimationFrame(raf); return; }
      var ph = phase(), sp = ph === 0 ? 0.6 : ph === 1 ? 1.6 : 4;
      g.clearRect(0, 0, 320, 200); g.strokeStyle = "#9bb"; g.strokeRect(1, 1, 318, 198);
      P.forEach(function (p) {
        if (ph === 0) { p.x = p.hx + (Math.random() - 0.5) * 3; p.y = p.hy + (Math.random() - 0.5) * 3; }
        else {
          p.vx += (Math.random() - 0.5) * sp * 0.5; p.vy += (Math.random() - 0.5) * sp * 0.5 + (ph === 1 ? 0.15 : 0);
          var m = Math.hypot(p.vx, p.vy) || 1; if (m > sp) { p.vx *= sp / m; p.vy *= sp / m; }
          p.x += p.vx; p.y += p.vy;
          var top = ph === 1 ? 95 : 8;
          if (p.x < 8 || p.x > 312) { p.vx *= -1; p.x = Math.max(8, Math.min(312, p.x)); }
          if (p.y < top || p.y > 192) { p.vy *= -1; p.y = Math.max(top, Math.min(192, p.y)); }
        }
        g.beginPath(); g.arc(p.x, p.y, 7, 0, 7); g.fillStyle = ph === 0 ? "#3b6ea8" : ph === 1 ? "#2a9d8f" : "#e76f51"; g.fill();
      });
      raf = requestAnimationFrame(tick);
    }
    function upd() {
      T = +rg.value; var ph = phase(), nm = ["صلبة", "سائلة", "غازية"][ph]; seen[ph] = 1;
      lab.innerHTML = esc(c.n || "المادة") + ' عند <span dir="ltr">' + ar(T) + " " + esc(c.u || "°C") + "</span>: الحالة <b>" + nm + "</b>" +
        '<small>' + ["الجسيمات متراصة وتهتز في أماكنها فقط.", "الجسيمات متقاربة وتنزلق بعضها فوق بعض.", "الجسيمات متباعدة وتتحرك بسرعة في كل الاتجاهات."][ph] + "</small>" +
        '<small>درجة الانصهار ' + ar(mp) + "، ودرجة الغليان " + ar(bp) + "</small>";
      if (!ended && seen[0] && seen[1] && seen[2]) { ended = 1; pts(5); finish(box, c, done); }
    }
    rg.oninput = upd;
    P.forEach(function (p) { p.vx = Math.random() - 0.5; p.vy = Math.random() - 0.5; });
    upd(); tick();
  }

  /* ===== ٤) دائرة كهربائية: توالٍ وتوازٍ ===== */
  function circ(box, c, done) {
    head(box, c, c.h || "افتح المفاتيح وأغلقها وراقب المصابيح وقراءة الأميتر.");
    var par = c.mode === "parallel", R = c.R || [3, 3], V = c.V || 6, on = R.map(function () { return true; }), main = true, tries = 0;
    var d = el("div", "sm-ci"); box.appendChild(d);
    function I() {
      if (!main) return { t: 0, b: R.map(function () { return 0; }) };
      if (par) { var b = R.map(function (r, i) { return on[i] ? V / r : 0; }); return { t: b.reduce(function (a, x) { return a + x; }, 0), b: b }; }
      var all = on.every(Boolean), s = R.reduce(function (a, x) { return a + x; }, 0), t = all ? V / s : 0; return { t: t, b: R.map(function () { return t; }) };
    }
    function draw() {
      var i = I();
      d.innerHTML = '<div class="sm-cbox ' + (par ? "par" : "ser") + '"><div class="sm-bat">' + ar(V) + " فولت</div>" +
        '<button type="button" class="sm-sw' + (main ? " on" : "") + '" data-m>المفتاح الرئيس ' + (main ? "مغلق" : "مفتوح") + "</button>" +
        '<div class="sm-amm">الأميتر: <b>' + num(i.t) + " أمبير</b></div><div class=\"sm-bulbs\">" +
        R.map(function (r, j) { var br = Math.min(1, i.b[j] / (V / Math.min.apply(0, R))); return '<div class="sm-bl"><i class="sm-bulb" style="opacity:' + (0.25 + br * 0.75) + ";box-shadow:0 0 " + Math.round(br * 26) + 'px #ffd166"></i><small>' + ar(r) + " أوم</small>" +
          '<button type="button" class="sm-sw sm' + (on[j] ? " on" : "") + '" data-s="' + j + '">' + (on[j] ? "مغلق" : "مفتوح") + "</button>" + (par ? "<small>" + num(i.b[j]) + " أمبير</small>" : "") + "</div>"; }).join("") +
        "</div></div><p class=\"sm-m2\">" + (par ? "في التوازي: كل فرع مستقل، وتيار المصدر = مجموع تيارات الفروع." : "في التوالي: مسار واحد للتيار، فإذا فُتح أي مفتاح انطفأت كل المصابيح.") + "</p>";
      d.querySelector("[data-m]").onclick = function () { main = !main; step(); };
      d.querySelectorAll("[data-s]").forEach(function (b) { b.onclick = function () { var j = +b.getAttribute("data-s"); on[j] = !on[j]; step(); }; });
    }
    function step() { tries++; draw(); if (tries === 3) { pts(5); finish(box, c, done); } }
    draw();
  }

  /* ===== ٥) مستكشف القوانين: غيّر القيم وشاهد الناتج والتعويض ===== */
  function parse(expr) { /* + - * / ^ وأقواس ومتغيرات: يُحوَّل لدالة بلا eval */
    var tk = expr.match(/\d+\.?\d*|[A-Za-z_]\w*|[-+*/^()]/g) || [], p = 0;
    function E() { var v = T(); while (tk[p] === "+" || tk[p] === "-") { var o = tk[p++], r = T(), l = v; v = o === "+" ? function (s) { return l(s) + r(s); } : function (s) { return l(s) - r(s); }; } return v; }
    function T() { var v = F(); while (tk[p] === "*" || tk[p] === "/") { var o = tk[p++], r = F(), l = v; v = o === "*" ? function (s) { return l(s) * r(s); } : function (s) { return l(s) / r(s); }; } return v; }
    function F() { var b = U(); if (tk[p] === "^") { p++; var e = F(); return function (s) { return Math.pow(b(s), e(s)); }; } return b; }
    function U() { if (tk[p] === "-") { p++; var u = U(); return function (s) { return -u(s); }; } var t = tk[p++]; if (t === "(") { var v = E(); p++; return v; } if (/^\d/.test(t)) { var n = +t; return function () { return n; }; } return function (s) { return s[t]; }; }
    return E();
  }
  function calc(box, c, done) {
    head(box, c, c.h || "حرّك المؤشرات وشاهد كيف يتغير الناتج حسب القانون.");
    var f = parse(c.expr), s = {}, moved = {}, ended = 0, d = el("div", "sm-calc"); box.appendChild(d);
    c.vars.forEach(function (v) { s[v.k] = v.v; });
    d.innerHTML = '<p class="sm-law">' + esc(c.law || "") + "</p>" + c.vars.map(function (v, i) {
      return '<label class="sm-sl"><span>' + esc(v.n) + ' = <b data-v="' + i + '"></b> ' + esc(v.u || "") + '</span><input type="range" min="' + v.min + '" max="' + v.max + '" step="' + (v.st || 1) + '" value="' + v.v + '" data-i="' + i + '"></label>';
    }).join("") + '<div class="sm-res"></div><div class="sm-vis"></div>';
    function upd() {
      c.vars.forEach(function (v, i) { d.querySelector('[data-v="' + i + '"]').textContent = num(s[v.k]); });
      var r = f(s), o = c.out;
      d.querySelector(".sm-res").innerHTML = esc(o.n) + " = " + (c.sub ? esc(c.sub.replace(/[A-Za-z_]\w*/g, function (k) { return k in s ? String(Math.round(s[k] * 1000) / 1000) : k; }).replace(/\//g, "÷").replace(/\*/g, "×")).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }) + " = " : "") + "<b>" + (isFinite(r) ? num(r) : "—") + "</b> " + esc(o.u || "");
      var vis = d.querySelector(".sm-vis");
      if (c.sink != null && isFinite(r)) { var fl = r < c.sink; vis.innerHTML = '<div class="sm-tank"><i class="sm-obj ' + (fl ? "fl" : "sk") + '"></i></div><p>' + (fl ? "كثافة الجسم أقل من كثافة السائل (" + num(c.sink) + ")، فيطفو." : "كثافة الجسم أكبر من كثافة السائل (" + num(c.sink) + ")، فيغوص.") + "</p>"; }
      else if (c.bar && isFinite(r)) { vis.innerHTML = '<div class="sm-barv"><i style="width:' + Math.max(2, Math.min(100, r / c.bar * 100)) + '%"></i></div>'; }
    }
    d.querySelectorAll("[data-i]").forEach(function (x) {
      x.oninput = function () { var v = c.vars[+x.getAttribute("data-i")]; s[v.k] = +x.value; moved[v.k] = 1; upd();
        if (!ended && Object.keys(moved).length >= Math.min(2, c.vars.length)) { ended = 1; pts(5); finish(box, c, done); } };
    });
    upd();
  }

  /* ===== ٦) الرقم الهيدروجيني والكاشف العام ===== */
  var PHC = ["#d62828", "#e63946", "#f3722c", "#f8961e", "#f9c74f", "#e9d73a", "#90be6d", "#43aa8b", "#4d908e", "#277da1", "#3a5ba0", "#4b3f9e", "#5a189a", "#6a0dad", "#3c096c"];
  function ph(box, c, done) {
    head(box, c, c.h || "اختر مادة وأضف إليها الكاشف العام، ثم لاحظ اللون والرقم الهيدروجيني.");
    var d = el("div", "sm-ph"), seen = 0, ended = 0; box.appendChild(d);
    d.innerHTML = '<div class="sm-shelf">' + c.items.map(function (m, i) { return '<button type="button" class="sm-chip" data-i="' + i + '">' + esc(m.n) + "</button>"; }).join("") + "</div>" +
      '<div class="sm-tube"><i></i></div><div class="sm-scale">' + PHC.map(function (col, i) { return '<span style="background:' + col + '">' + ar(i) + "</span>"; }).join("") + '</div><p class="sm-big"></p>';
    d.querySelectorAll("[data-i]").forEach(function (b) {
      b.onclick = function () {
        var m = c.items[+b.getAttribute("data-i")], v = Math.max(0, Math.min(14, Math.round(m.v)));
        b.classList.add("used"); d.querySelector(".sm-tube i").style.background = PHC[v];
        d.querySelectorAll(".sm-scale span").forEach(function (s, i) { s.classList.toggle("on", i === v); });
        var kind = m.v < 7 ? (m.v <= 3 ? "حمضي قوي" : "حمضي ضعيف") : m.v > 7 ? (m.v >= 11 ? "قاعدي قوي" : "قاعدي ضعيف") : "متعادل";
        d.querySelector(".sm-big").innerHTML = esc(m.n) + ": الرقم الهيدروجيني <b>" + ar(m.v) + "</b>، والمحلول <b>" + kind + "</b>" + (m.why ? "<small>" + esc(m.why) + "</small>" : "");
        seen++; if (!ended && seen >= Math.min(3, c.items.length)) { ended = 1; pts(5); finish(box, c, done); }
      };
    });
  }

  /* ===== ٧) توصيل: مصطلح بمعناه ===== */
  function match(box, c, done) {
    head(box, c, c.h || "اضغط على عنصر من اليمين ثم على ما يناسبه من اليسار.");
    var A = c.pairs, L = shuf(A.map(function (p, i) { return i; })), Rr = shuf(A.map(function (p, i) { return i; })), sel = -1, got = {}, miss = 0, d = el("div", "sm-mt"); box.appendChild(d);
    function draw() {
      d.innerHTML = '<div class="sm-cols"><div>' + L.map(function (i) { return '<button type="button" class="sm-chip' + (got[i] ? " ok" : sel === i ? " sel" : "") + '" data-l="' + i + '"' + (got[i] ? " disabled" : "") + ">" + esc(A[i][0]) + "</button>"; }).join("") +
        "</div><div>" + Rr.map(function (i) { return '<button type="button" class="sm-chip' + (got[i] ? " ok" : "") + '" data-r="' + i + '"' + (got[i] ? " disabled" : "") + ">" + esc(A[i][1]) + "</button>"; }).join("") + "</div></div>";
      d.querySelectorAll("[data-l]").forEach(function (b) { b.onclick = function () { sel = +b.getAttribute("data-l"); draw(); }; });
      d.querySelectorAll("[data-r]").forEach(function (b) {
        b.onclick = function () {
          if (sel < 0) return; var j = +b.getAttribute("data-r");
          if (j === sel) { got[j] = 1; sel = -1; draw(); if (Object.keys(got).length === A.length) { pts(miss ? 3 : 5); finish(box, c, done); } }
          else { miss++; b.classList.add("no"); setTimeout(function () { b.classList.remove("no"); }, 500); }
        };
      });
    }
    draw();
  }

  /* ===== ٨) الحركة: المسافة والزمن مع رسم بياني يُرسم أثناء الحركة ===== */
  function motion(box, c, done) {
    head(box, c, c.h || "اضغط تشغيل وراقب الجسم والرسم البياني للمسافة مع الزمن.");
    var S = c.segs, Tt = S.reduce(function (a, s) { return a + s.t; }, 0), Dt = S.reduce(function (a, s) { return a + s.v * s.t; }, 0);
    var d = el("div", "sm-mo"); box.appendChild(d);
    d.innerHTML = '<div class="sm-road"><i class="sm-car">🚗</i></div><canvas width="320" height="180"></canvas><div class="sm-row"><button type="button" class="btn sm" data-go>تشغيل</button></div><p class="sm-big"></p>';
    var cv = d.querySelector("canvas"), g = cv.getContext("2d"), car = d.querySelector(".sm-car"), ran = 0;
    function pos(t) { var x = 0, tt = 0; for (var i = 0; i < S.length; i++) { var dt = Math.min(S[i].t, Math.max(0, t - tt)); x += S[i].v * dt; tt += S[i].t; } return x; }
    function axes() {
      g.clearRect(0, 0, 320, 180); g.strokeStyle = "#789"; g.beginPath(); g.moveTo(30, 10); g.lineTo(30, 160); g.lineTo(310, 160); g.stroke();
      g.fillStyle = "#567"; g.font = "12px sans-serif"; g.direction = "rtl"; g.textAlign = "center"; g.fillText("المسافة (" + (c.du || "م") + ")", 110, 14); g.fillText("الزمن (" + (c.tu || "ث") + ")", 250, 176);
    }
    axes();
    d.querySelector("[data-go]").onclick = function () {
      var t0 = performance.now(), dur = 4000; axes(); g.strokeStyle = "#e76f51"; g.lineWidth = 2; g.beginPath(); g.moveTo(30, 160);
      (function fr(now) {
        var k = Math.min(1, (now - t0) / dur), t = k * Tt, x = pos(t);
        g.lineTo(30 + 280 * t / Tt, 160 - 150 * (Dt ? x / Dt : 0)); g.stroke();
        car.style.insetInlineStart = (90 * (Dt ? x / Dt : 0)) + "%";
        d.querySelector(".sm-big").innerHTML = "الزمن " + num(t) + " " + esc(c.tu || "ث") + "، المسافة " + num(x) + " " + esc(c.du || "م");
        if (k < 1) requestAnimationFrame(fr);
        else { g.lineWidth = 1; d.querySelector(".sm-big").innerHTML += "<small>السرعة المتوسطة = المسافة الكلية ÷ الزمن الكلي = " + num(Dt) + " ÷ " + num(Tt) + " = <b>" + num(Dt / Tt) + "</b> " + esc(c.vu || "م/ث") + "</small>"; if (!ran) { ran = 1; pts(5); finish(box, c, done); } }
      })(t0);
    };
  }

  var T = { react: react, bal: bal, states: states, circ: circ, calc: calc, ph: ph, match: match, motion: motion };
  window.__SIM = { types: T, run: function (box, c, done) { box.innerHTML = ""; try { T[c.t](box, c, done || function () {}); } catch (e) { box.innerHTML = '<p class="sm-no">تعذّر تشغيل التجربة على هذا الجهاز.</p>'; } }, parse: parse };
})();
