// رسم المحلل (gt-v31): شموع SVG بمحور سعر ومحور زمن واضحين على الجوال،
// مع دعم/مقاومة ومنطقة دخول ووقف وأهداف السيناريو التحليلي حيث تنطبق.
// عرض فقط: لا يغيّر قواعد BOS أو وسومها أو خطة الإثبات الحي، ولا يضيف
// ادعاءً جديدًا؛ السيناريو يبقى «مثالًا تحليليًا غير مختبر» كما هو موسوم.
const esc = (s) => String(s ?? "").replace(/[&<>\"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '\"': "&quot;", "'": "&#39;" }[c]));
const fin = (v) => typeof v === "number" && isFinite(v) && v > 0;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// خطوة محور «جميلة» (1/2/5 × قوة عشرة) حتى لا تكون التسميات كسورًا غريبة.
export function niceStep(span, target = 5) {
  if (!isFinite(span) || span <= 0) return 1;
  const raw = span / target;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  return (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10) * mag;
}

export function priceTicks(lo, hi, target = 5) {
  if (!fin(lo) || !fin(hi) || hi <= lo) return [];
  const step = niceStep(hi - lo, target);
  const ticks = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-9; v += step)
    ticks.push(+v.toFixed(10));
  return ticks.length >= 2 ? ticks : [lo, hi];
}

// صيغة زمن قصيرة (يوم/شهر رقمي) حتى لا تُقص أول/آخر تسمية على الجوال.
const timeFmt = (spanMs) => new Intl.DateTimeFormat("ar-OM-u-nu-latn", {
  timeZone: "Asia/Muscat",
  ...(spanMs <= 2 * 86400e3
    ? { hour: "2-digit", minute: "2-digit", hour12: false }
    : spanMs <= 90 * 86400e3
      ? { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }
      : { month: "numeric", year: "2-digit" }),
});
// تسمية محور السعر تُختصر أصفارها الأخيرة فقط (القيمة نفسها) لتتسع يمينًا؛
// مستويات الدعم/الوقف/الأهداف وشريحة آخر سعر تبقى بالدقة الكاملة.
const axisText = (format, v) => String(format(v)).replace(/\.(\d*?)0+$/, (m, d) => d ? "." + d : "");

// يرجع HTML جاهزًا (figure) أو "" إن لم تكفِ الشموع، فلا رسم مخترع.
export function analystChartHTML({
  candles, supports = [], resistances = [], scenario = null, price = null,
  format = (v) => String(v), title = "رسم المحلل", tfLabel = "", priceLabel = "آخر سعر",
  note = "", maxCandles = 56,
} = {}) {
  const cs = (candles || [])
    .filter((c) => c && isFinite(c.t) && [c.o, c.h, c.l, c.c].every(fin))
    .slice(-maxCandles);
  if (cs.length < 8) return "";

  const last = fin(price) ? price : cs[cs.length - 1].c;
  const levels = [];
  const add = (value, label, cls, dash = "5 4") => {
    if (fin(value)) levels.push({ value, label, cls, dash });
  };
  (supports || []).slice(0, 2).forEach((s, i) =>
    add(s?.level ?? s, `دعم ${i + 1}`, "sup"));
  (resistances || []).slice(0, 2).forEach((r, i) =>
    add(r?.level ?? r, `مقاومة ${i + 1}`, "res"));
  if (scenario) {
    add(scenario.stop, "وقف", "stop", "6 4");
    (Array.isArray(scenario.targets) ? scenario.targets : []).forEach((t, i) =>
      add(t, `هدف ${i + 1}${scenario.riskReward?.[i] ? ` ${scenario.riskReward[i]}R` : ""}`, "target", "6 4"));
  }

  // مجال السعر يشمل الشموع وكل المستويات المعروضة حتى لا يخرج خط عن الرسم.
  let lo = Math.min(...cs.map((c) => c.l), last, ...levels.map((l) => l.value));
  let hi = Math.max(...cs.map((c) => c.h), last, ...levels.map((l) => l.value));
  const entryZone = Array.isArray(scenario?.entryZone) && scenario.entryZone.length === 2
    && scenario.entryZone.every(fin) ? scenario.entryZone : null;
  if (entryZone) {
    lo = Math.min(lo, ...entryZone);
    hi = Math.max(hi, ...entryZone);
  }
  const pad = (hi - lo || hi * 0.01) * 0.06;
  lo -= pad; hi += pad;

  const W = 354, H = 300, L = 6, R = 88, T = 12, B = 38;
  const pw = W - L - R, ph = H - T - B;
  const y = (v) => T + (hi - v) / (hi - lo) * ph;
  const slot = pw / cs.length;
  const cx = (i) => L + slot * (i + 0.5);
  const bodyW = clamp(slot * 0.62, 2, 9);
  const ticks = priceTicks(lo, hi, 5);
  const span = cs[cs.length - 1].t - cs[0].t;
  const tf = timeFmt(span);
  // تسميات يوم/شهر+وقت عريضة: اثنتان فقط (بداية/نهاية) حتى لا تتراكب
  // الطرفية بعد تثبيتها داخل الرسم؛ الصيغ القصيرة تحتمل أربعًا.
  const timeFracs = span > 2 * 86400e3 && span <= 90 * 86400e3
    ? [0, 1] : [0, 1 / 3, 2 / 3, 1];
  const timeIdx = [...new Set(timeFracs
    .map((f) => Math.round(f * (cs.length - 1))))];

  // تسميات المستويات على اليسار مع إبعاد متصادمها دون تحريك الخط نفسه.
  const labelled = [...levels,
    ...(entryZone ? [{ value: Math.max(...entryZone), label: "دخول", cls: "entry", noLine: true, bare: true }] : [])]
    .map((l) => ({ ...l, ly: y(l.value) }))
    .sort((a, b) => a.ly - b.ly);
  // توزيع باتجاهين داخل منطقة الرسم: لا شريحة تُقصّ أعلى/أسفل مهما تكدّست
  const loY = T + 12, hiY = T + ph - 12, gap = 21.5;
  if (labelled.length) {
    labelled[0].ly = Math.max(labelled[0].ly, loY);
    for (let i = 1; i < labelled.length; i++)
      labelled[i].ly = Math.max(labelled[i].ly, labelled[i - 1].ly + gap);
    labelled[labelled.length - 1].ly = Math.min(labelled[labelled.length - 1].ly, hiY);
    for (let i = labelled.length - 2; i >= 0; i--)
      labelled[i].ly = Math.min(labelled[i].ly, labelled[i + 1].ly - gap);
    labelled[0].ly = Math.max(labelled[0].ly, loY);
    for (let i = 1; i < labelled.length; i++)
      labelled[i].ly = Math.max(labelled[i].ly, labelled[i - 1].ly + gap);
  }

  // بطاقات سعر على المحور الأيمن لكل مستوى + آخر سعر، موزعة بلا تراكب،
  // وتسميات المحور المتقاطعة معها تُخفى حتى لا تتزاحم الأرقام.
  const axisTags = [...levels.map((l) => ({ ...l, tag: format(l.value) })),
    { value: last, cls: "last", tag: format(last), isLast: true }]
    .map((l) => ({ ...l, ty: clamp(y(l.value), T + 10, T + ph - 10) }))
    .sort((a, b) => a.ty - b.ty);
  for (let i = 1; i < axisTags.length; i++)
    axisTags[i].ty = Math.max(axisTags[i].ty, axisTags[i - 1].ty + 19);
  axisTags[axisTags.length - 1].ty = Math.min(axisTags[axisTags.length - 1].ty, T + ph - 10);
  for (let i = axisTags.length - 2; i >= 0; i--)
    axisTags[i].ty = Math.min(axisTags[i].ty, axisTags[i + 1].ty - 19);
  axisTags[0].ty = Math.max(axisTags[0].ty, T + 10);
  for (let i = 1; i < axisTags.length; i++)
    axisTags[i].ty = Math.max(axisTags[i].ty, axisTags[i - 1].ty + 19);
  const visibleTicks = ticks.filter((v) => axisTags.every((t) => Math.abs(t.ty - y(v)) > 12));

  // تظليل مخاطرة/عائد خفيف حول منطقة الدخول حيث يوجد سيناريو باتجاه واضح.
  let riskRewardRects = "";
  if (entryZone && scenario && fin(scenario.stop) && Array.isArray(scenario.targets) && scenario.targets.length) {
    const mid = (entryZone[0] + entryZone[1]) / 2;
    const far = scenario.targets[scenario.targets.length - 1];
    const long = scenario.stop < mid && mid < far;
    const short = scenario.stop > mid && mid > far;
    if (long || short) {
      const band = (a, b, cls) => `<rect class="ac-rr ${cls}" x="${L}" width="${pw}"
        y="${y(Math.max(a, b)).toFixed(1)}" height="${Math.max(1, Math.abs(y(a) - y(b))).toFixed(1)}"/>`;
      riskRewardRects = band(scenario.stop, long ? Math.min(...entryZone) : Math.max(...entryZone), "risk")
        + band(long ? Math.max(...entryZone) : Math.min(...entryZone), far, "reward");
    }
  }

  const entryZoneRect = entryZone
    ? `<rect class="ac-entry-zone" x="${L}" y="${y(Math.max(...entryZone)).toFixed(1)}"
        width="${pw}" height="${Math.max(2, Math.abs(y(entryZone[0]) - y(entryZone[1]))).toFixed(1)}"/>
      <line class="ac-entry-edge" x1="${L}" x2="${L + pw}" y1="${y(Math.max(...entryZone)).toFixed(1)}" y2="${y(Math.max(...entryZone)).toFixed(1)}"/>
      <line class="ac-entry-edge" x1="${L}" x2="${L + pw}" y1="${y(Math.min(...entryZone)).toFixed(1)}" y2="${y(Math.min(...entryZone)).toFixed(1)}"/>`
    : "";

  const svg = `<svg class="ac-svg" viewBox="0 0 ${W} ${H}" role="img"
      aria-label="${esc(title)}${tfLabel ? ` فريم ${esc(tfLabel)}` : ""}: آخر ${cs.length} شمعة، محور السعر يمينًا ومحور الزمن أسفل بتوقيت مسقط، ${esc(priceLabel)} ${esc(format(last))}">
    <rect class="ac-bg" x="0" y="0" width="${W}" height="${H}"/>
    ${visibleTicks.map((v) => `<line class="ac-grid" x1="${L}" x2="${L + pw}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/>
      <text class="ac-axis ac-price" x="${L + pw + 5}" y="${(y(v) + 4).toFixed(1)}">${esc(axisText(format, v))}</text>`).join("")}
    ${riskRewardRects}
    ${entryZoneRect}
    ${cs.map((c, i) => {
      const up = c.c >= c.o, cls = up ? "up" : "down";
      const top = y(Math.max(c.o, c.c)), hgt = Math.max(1.5, Math.abs(y(c.o) - y(c.c)));
      return `<line class="ac-wick ${cls}" x1="${cx(i).toFixed(1)}" x2="${cx(i).toFixed(1)}" y1="${y(c.h).toFixed(1)}" y2="${y(c.l).toFixed(1)}"/>
        <rect class="ac-body ${cls}" x="${(cx(i) - bodyW / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${bodyW.toFixed(1)}" height="${hgt.toFixed(1)}" rx="1"/>`;
    }).join("")}
    ${labelled.map((l) => {
      const fw = Math.min(pw - 8, Math.max(60, [...l.label].reduce((a, c) => a + (/[\u0600-\u06FF]/.test(c) ? 9.8 : 7.2), 0) + 34));
      return `${l.noLine ? "" : `<line class="ac-level-halo" x1="${L}" x2="${L + pw}" y1="${y(l.value).toFixed(1)}" y2="${y(l.value).toFixed(1)}"/>
      <line class="ac-level ${l.cls}" x1="${L}" x2="${L + pw}" y1="${y(l.value).toFixed(1)}" y2="${y(l.value).toFixed(1)}" stroke-dasharray="${l.dash}"/>`}
      ${Math.abs(l.ly - y(l.value)) > 8 ? `<path class="ac-leader ${l.cls}" d="M ${L + 4} ${y(l.value).toFixed(1)} L ${L + 4} ${l.ly.toFixed(1)} L ${L + 10} ${l.ly.toFixed(1)}"/>` : ""}
      <g class="ac-flag ${l.cls}">
        <rect class="ac-level-chip ${l.cls}" x="${L + 8}" y="${(l.ly - 9.5).toFixed(1)}" width="${fw.toFixed(0)}" height="19" rx="9.5"/>
        <circle class="ac-flag-dot" cx="${(L + 8 + fw - 11).toFixed(1)}" cy="${l.ly.toFixed(1)}" r="3.2"/>
        <text class="ac-level-label ${l.cls}" x="${L + 16}" y="${(l.ly + 4.5).toFixed(1)}">${esc(l.label)}</text>
      </g>`;
    }).join("")}
    <line class="ac-last" x1="${L}" x2="${L + pw}" y1="${y(last).toFixed(1)}" y2="${y(last).toFixed(1)}"/>
    ${axisTags.map((t) => `<g class="ac-axis-tag ${t.cls}">
      <path class="ac-axis-tag-arrow ${t.cls}" d="M ${L + pw} ${y(t.value).toFixed(1)} L ${L + pw + 5} ${(t.ty - 4).toFixed(1)} L ${L + pw + 5} ${(t.ty + 4).toFixed(1)} Z"/>
      <rect class="${t.isLast ? "ac-last-chip" : `ac-tag-chip ${t.cls}`}" x="${L + pw + 5}" y="${(t.ty - (t.isLast ? 10 : 8.5)).toFixed(1)}" width="${R - 7}" height="${t.isLast ? 20 : 17}" rx="5"/>
      <text class="${t.isLast ? "ac-last-text" : `ac-tag-text ${t.cls}`}" x="${L + pw + 5 + (R - 7) / 2}" y="${(t.ty + (t.isLast ? 4.5 : 4)).toFixed(1)}">${esc(t.tag)}</text>
    </g>`).join("")}
    <line class="ac-axis-line" x1="${L}" x2="${L + pw}" y1="${T + ph}" y2="${T + ph}"/>
    <line class="ac-axis-line" x1="${L + pw}" x2="${L + pw}" y1="${T}" y2="${T + ph}"/>
    ${timeIdx.map((i) => `<line class="ac-grid ac-vgrid" x1="${cx(i).toFixed(1)}" x2="${cx(i).toFixed(1)}" y1="${T}" y2="${T + ph}"/>
      <text class="ac-axis ac-time" x="${clamp(cx(i), L + 42, L + pw - 42).toFixed(1)}" y="${T + ph + 18}">${esc(tf.format(cs[i].t))}</text>`).join("")}
    <text class="ac-axis-title" x="${L + pw + R / 2}" y="${T + ph + 18}">السعر</text>
    <text class="ac-axis-title" x="${L + pw / 2}" y="${H - 4}">الزمن · مسقط</text>
  </svg>`;

  const dist = (v) => {
    const d = (v - last) / last * 100;
    return `${d > 0 ? "+" : d < 0 ? "−" : ""}${Math.abs(d).toFixed(2)}%`;
  };
  const ladder = [
    ...levels.map((l) => ({ ...l, priceText: format(l.value), distText: dist(l.value) })),
    ...(entryZone ? [{ value: (entryZone[0] + entryZone[1]) / 2, cls: "entry",
      label: "دخول مثال غير مختبر",
      priceText: `${format(Math.min(...entryZone))} – ${format(Math.max(...entryZone))}`,
      distText: dist((entryZone[0] + entryZone[1]) / 2) }] : []),
    { value: last, cls: "last", label: priceLabel, priceText: format(last), distText: "الآن" },
  ].sort((a, b) => b.value - a.value);
  const legend = ladder.map((l) => `<div class="ac-level-card ${l.cls}">
      <span class="ac-card-name"><i></i>${esc(l.label)}</span>
      <b class="ac-card-price num">${esc(l.priceText)}</b>
      <span class="ac-card-dist num">${esc(l.distText)}</span>
    </div>`).join("");
  return `<figure class="analyst-chart">
    <figcaption class="ac-head"><b>${esc(title)}${tfLabel ? ` · فريم ${esc(tfLabel)}` : ""}</b>
      <span class="muted small">آخر ${cs.length} شمعة · محور السعر يمينًا · محور الزمن أسفل بتوقيت مسقط</span></figcaption>
    <div class="ac-scroll" dir="ltr">${svg}</div>
    <div class="ac-levels" aria-label="مستويات الدعم والمقاومة والدخول والوقف والأهداف">${legend}</div>
    ${note ? `<p class="muted small ac-note">${esc(note)}</p>` : ""}
  </figure>`;
}
