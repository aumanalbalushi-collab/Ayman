// رسم الشموع في صفحة الأصل: أخضر للصاعدة وأحمر للهابطة، وخطوط متقطعة للدعم والمقاومة.
const round = (v) => Math.round(v * 10) / 10;

export function candleShapes(candles, width, height, levels = []) {
  const top = Math.max(...candles.map((k) => k.h)), bottom = Math.min(...candles.map((k) => k.l));
  const y = (v) => round(4 + ((top - v) / (top - bottom || 1)) * (height - 8));
  const step = width / candles.length, half = round(step * 0.32);
  let up = "", down = "";
  candles.forEach((k, i) => {
    const x = round(step * (i + 0.5)), yo = y(k.o), yc = y(k.c);
    const shape = `M${x} ${y(k.h)}V${y(k.l)}M${round(x - half)} ${Math.min(yo, yc)}h${round(half * 2)}v${Math.max(1, round(Math.abs(yc - yo)))}h${-round(half * 2)}Z`;
    if (k.c >= k.o) up += shape; else down += shape;
  });
  const lines = levels.filter((v) => v >= bottom && v <= top).map((v) => `M0 ${y(v)}H${width}`).join("");
  return { up, down, lines };
}

export function drawCandles(svg, candles, levels) {
  const shapes = candleShapes(candles, 600, 220, levels);
  const style = { up: "var(--green)", down: "var(--red)", lines: "var(--muted)" };
  svg.setAttribute("aria-label", "رسم الشموع");
  svg.replaceChildren(...Object.entries(style).map(([key, color]) => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", shapes[key]);
    path.setAttribute("vector-effect", "non-scaling-stroke");
    path.style.stroke = color;
    path.style.fill = key === "lines" ? "none" : color;
    if (key === "lines") path.setAttribute("stroke-dasharray", "5 5");
    return path;
  }));
}
