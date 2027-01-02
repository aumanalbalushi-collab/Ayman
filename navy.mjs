// يحوّل ألوان الصفحة الرئيسية (الفاتحة الخضراء) إلى الكحلي وقت البناء، دون تعديل قواعد التخطيط.
const hsl = (r, g, b) => {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  if (!d) return [0, 0, l];
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, d / (1 - Math.abs(2 * l - 1)), l];
};
const rgb = (h, s, l) => [0, 8, 4].map((n) => {
  const k = (n + h / 30) % 12;
  return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
});

const roleOf = (prop) => {
  if (prop.includes("shadow")) return "keep";
  if (prop === "color" || prop === "fill" || prop === "stroke" || prop.endsWith("text-fill-color") || /^--(text|muted|faint|ink)|-ink$/.test(prop)) return "text";
  if (/^(border|outline)|^--(line|edge)/.test(prop)) return "line";
  return "bg";
};

function shift(role, prop, [r, g, b]) {
  const [h, s, l] = hsl(r / 255, g / 255, b / 255);
  const isRed = s > 0.4 && (h < 20 || h > 340), isAmber = s > 0.5 && h >= 25 && h <= 55;
  if (/^--(green|red|ok|danger|warn)/.test(prop) && !prop.endsWith("bg")) return rgb(h, s, Math.max(l, 0.62));
  if (isRed || isAmber) return role === "text" ? rgb(h, s, Math.max(l, 0.7)) : l > 0.75 ? rgb(h, 0.35, 0.18) : [r, g, b];
  if (role === "text") return l > 0.55 ? (s > 0.5 && h > 60 && h < 110 ? rgb(208, 1, 0.74) : [r, g, b]) : rgb(222, 0.6, 0.92 - l * 0.5);
  if (role === "line") return l > 0.3 ? rgb(226, 0.45, 0.27) : rgb(226, 0.5, 0.2);
  if (s > 0.5 && l > 0.35 && l < 0.85 && h > 60 && h < 180) return rgb(212, 0.9, l > 0.6 ? 0.74 : 0.52); // الأخضر والليموني المميزان → أزرق
  return rgb(227, 0.48, l > 0.5 ? 0.14 + (1 - l) * 0.5 : 0.07 + l * 0.35);
}

const COLOR = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z_-])|rgba?\(([^)]+)\)/g;
export function navy(css) {
  // داخل الأقواس فقط (التصريحات)، فلا تُمس المعرّفات مثل #add
  return css.replace(/([{;])(\s*)([-a-zA-Z0-9]+)(\s*:)([^;{}]+)(?=[;}])/g, (all, open, space, prop, colon, value) => {
    const role = roleOf(prop);
    if (role === "keep") return all;
    // متغير أخضر داكن يُستعمل لوناً للعناوين أحياناً وخلفيةً أحياناً
    const fixed = role === "text" ? value.replace("var(--emerald-deep)", "var(--text)") : value.replace(/var\(--ink(-strong)?\)/, "var(--emerald-deep)");
    return open + space + prop + colon + fixed.replace(COLOR, (found, fn) => {
      let parts, alpha = null, suffix = "";
      if (fn != null) {
        const n = fn.split(/[,/]/).map((x) => x.trim());
        if (n.slice(0, 3).some((x) => !/^\d+$/.test(x))) return found;
        parts = n.slice(0, 3).map(Number);
        alpha = n[3] ?? null;
      } else {
        if (found.length === 9) {
          suffix = found.slice(7);
          if (role === "bg" && parseInt(suffix, 16) < 90) return found; // طبقة شفافة خفيفة تبقى كما هي
        }
        const x = found.length === 4 ? [...found.slice(1)].map((c) => c + c).join("") : found.slice(1);
        parts = [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16));
      }
      const out = shift(role, prop, parts);
      return alpha != null ? `rgba(${out.join(",")},${alpha})` : "#" + out.map((v) => v.toString(16).padStart(2, "0")).join("") + suffix;
    });
  });
}
