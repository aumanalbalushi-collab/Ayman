// شارت صفحة الأصل: شموع، ومناطق دعم ومقاومة، وخط اتجاه، وعلامات ارتداد.
const round = (v) => Math.round(v * 10) / 10;

// الحسابات وحدها (بلا رسم): المناطق بعرض ربع متوسط المدى حول كل مستوى
export function chartModel(candles, { supports = [], resistances = [] } = {}) {
  const n = candles.length;
  const range = candles.reduce((s, k) => s + (k.h - k.l), 0) / n;
  const pad = range * 0.25;
  const zone = (kind) => (level) => ({ kind, level, lo: level - pad, hi: level + pad });
  // المستوى البعيد عن الشموع المعروضة يبقى رقمه ولا يُرسم، حتى لا تنضغط الشموع
  const high = Math.max(...candles.map((k) => k.h)), low = Math.min(...candles.map((k) => k.l)), reach = (high - low || 1) * 0.35;
  const zones = [...resistances.slice(0, 2).map(zone("res")), ...supports.slice(0, 2).map(zone("sup"))]
    .map((z) => ({ ...z, show: z.level <= high + reach && z.level >= low - reach }));
  // خط الاتجاه: أفضل خط مستقيم يمر بالإغلاقات
  const mx = (n - 1) / 2, my = candles.reduce((s, k) => s + k.c, 0) / n;
  const slope = candles.reduce((s, k, i) => s + (i - mx) * (k.c - my), 0) / (candles.reduce((s, _, i) => s + (i - mx) ** 2, 0) || 1);
  const from = my - slope * mx, to = my + slope * mx;
  const dir = to - from > range * 1.5 ? "up" : from - to > range * 1.5 ? "down" : "side";
  const bounces = [];
  candles.forEach((k, i) => {
    const hit = zones.find((z) => (z.kind === "sup" ? k.l <= z.hi && k.l >= z.lo - pad && k.c > z.hi && k.c > k.o : k.h >= z.lo && k.h <= z.hi + pad && k.c < z.lo && k.c < k.o));
    // لمسات متتالية للمنطقة ارتداد واحد
    if (hit && !bounces.some((b) => b.kind === hit.kind && i - b.i < 5)) bounces.push({ i, kind: hit.kind });
  });
  const shown = zones.filter((z) => z.show);
  let top = Math.max(high, ...shown.map((z) => z.hi));
  let bottom = Math.min(low, ...shown.map((z) => z.lo));
  if (top === bottom) { top += 1; bottom -= 1; }
  return { zones, trend: { from, to, dir }, bounces, top, bottom };
}

const AXIS = 58; // عرض خانة الأسعار على اليمين
const NS = "http://www.w3.org/2000/svg";

export function drawCandles(svg, candles, levels, format = String) {
  const width = svg.clientWidth || 360, height = svg.clientHeight || 340, plot = width - AXIS;
  const m = chartModel(candles, levels);
  const y = (v) => round(8 + ((m.top - v) / (m.top - m.bottom)) * (height - 16));
  const step = plot / candles.length, half = round(step * 0.34), x = (i) => round(step * (i + 0.5));
  const node = (tag, attrs, text) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (text != null) e.textContent = text;
    return e;
  };
  const color = { res: "var(--red)", sup: "var(--green)" };
  const out = [];
  for (const f of [0.25, 0.5, 0.75]) out.push(node("path", { d: `M0 ${round(height * f)}H${plot}`, style: "stroke:var(--line);fill:none" }));
  const shown = m.zones.filter((z) => z.show);
  for (const z of shown) out.push(node("rect", { x: 0, y: y(z.hi), width: plot, height: Math.max(3, round(y(z.lo) - y(z.hi))), style: `fill:${color[z.kind]};opacity:.16` }));
  candles.forEach((k, i) => {
    const c = k.c >= k.o ? "var(--green)" : "var(--red)", yo = y(k.o), yc = y(k.c);
    out.push(node("path", { d: `M${x(i)} ${y(k.h)}V${y(k.l)}`, style: `stroke:${c};stroke-width:1` }));
    out.push(node("rect", { x: round(x(i) - half), y: Math.min(yo, yc), width: half * 2, height: Math.max(1, round(Math.abs(yc - yo))), style: `fill:${c}` }));
  });
  out.push(node("path", { d: `M${x(0)} ${y(m.trend.from)}L${x(candles.length - 1)} ${y(m.trend.to)}`, style: "stroke:var(--trend);stroke-width:2;fill:none" }));
  for (const b of m.bounces) {
    const k = candles[b.i], up = b.kind === "sup", tip = up ? y(k.l) + 3 : y(k.h) - 3, d = up ? 7 : -7;
    out.push(node("path", { d: `M${x(b.i)} ${tip}l5 ${d}h-10Z`, style: `fill:${color[b.kind]}` }));
  }
  // بطاقات الأسعار على المحور، متباعدة حتى لا تتراكب
  const last = candles.at(-1).c;
  const tags = [...shown.map((z) => ({ v: z.level, fill: color[z.kind] })), { v: last, fill: "var(--text)" }].sort((a, b) => b.v - a.v);
  let floor = 0;
  for (const t of tags) { t.y = Math.max(y(t.v), floor + 9); floor = t.y + 9; }
  out.push(node("path", { d: `M0 ${y(last)}H${plot}`, style: "stroke:var(--muted);stroke-dasharray:3 4;fill:none" }));
  for (const t of tags) {
    out.push(node("rect", { x: plot + 3, y: t.y - 8, width: AXIS - 4, height: 16, rx: 4, style: `fill:${t.fill}` }));
    out.push(node("text", { x: plot + 3 + (AXIS - 4) / 2, y: t.y + 3.5, "text-anchor": "middle", style: "fill:var(--card);font-size:10px;font-weight:600" }, format(t.v)));
  }
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("aria-label", "رسم الشموع مع الدعم والمقاومة وخط الاتجاه");
  svg.replaceChildren(...out);
  return m;
}
