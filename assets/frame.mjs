// «اختر لي الفريم»: قاعدة واضحة، وليست ضمان ربح.
// يصلح الفريم إذا كان له اتجاه يوافق اتجاه الفريم الأكبر منه.
const ABOVE = { "5m": ["1h"], "15m": ["1h"], "1h": ["4h", "1d"] };
const NAME = { "5m": "5 دقائق", "15m": "15 دقيقة", "1h": "ساعة" };
const PREFER = ["15m", "1h", "5m"]; // عند التساوي

export function pickFrame(readings) {
  const rows = Object.keys(ABOVE).map((tf) => {
    const own = readings[tf], above = ABOVE[tf].map((k) => readings[k]).find(Boolean);
    const why = !own ? "nodata" : own.direction === "neutral" ? "neutral" : !above ? "nodata" : own.direction !== above.direction ? "against" : "ok";
    return { tf, why, direction: own?.direction, score: own?.score };
  });
  const best = rows.filter((x) => x.why === "ok")
    .sort((a, b) => Math.abs(b.score) - Math.abs(a.score) || PREFER.indexOf(a.tf) - PREFER.indexOf(b.tf))[0] ?? null;
  return { best, rows };
}

const WHY = { ok: "✓ يوافق الفريم الأكبر", against: "✗ لا يوافق الفريم الأكبر", neutral: "✗ بلا اتجاه واضح", nodata: "— لا توجد بيانات حديثة" };

if (typeof document !== "undefined") {
  const { ASSETS, candles } = await import("./data.mjs");
  const { analyzeTimeframe } = await import("./analyst.mjs?v=gt-v33");
  const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text ?? "", className: cls ?? "" });
  const button = Object.assign(el("button", "اختر لي الفريم المناسب", "primary"), { type: "button" });
  const out = el("div");
  button.style.cssText = "width:100%;margin-top:8px";
  out.setAttribute("role", "status");
  document.querySelector("#detail .frames").after(button, out);
  addEventListener("hashchange", () => out.replaceChildren());

  button.onclick = async () => {
    const id = location.hash.slice(1), asset = ASSETS.find((a) => a.id === id);
    if (!asset) return;
    button.disabled = true;
    out.replaceChildren(el("p", "أفحص الفريمات…", "note"));
    const readings = {};
    await Promise.all(["5m", "15m", "1h", "4h", "1d"].map((tf) => candles(asset, tf).then((c) => {
      if (!c.stale) readings[tf] = analyzeTimeframe(c) ?? undefined; // البيانات القديمة لا يُبنى عليها
    }, () => {})));
    button.disabled = false;
    if (location.hash.slice(1) !== id) return;
    const { best, rows } = pickFrame(readings);
    const head = best
      ? el("p", `ادخل على فريم ${NAME[best.tf]} — ${best.direction === "long" ? "شراء" : "بيع"}`, best.direction === "long" ? "pass" : "block")
      : el("p", "لا يوجد فريم مناسب الآن. الأفضل أن تنتظر.", "block");
    const list = el("ul", "", "note");
    list.append(...rows.map((x) => el("li", `${NAME[x.tf]}: ${WHY[x.why]}`)));
    out.replaceChildren(head, list, el("p", "اختيار آلي من اتجاه الشموع، وقد يخطئ. ضع وقف خسارة دائماً.", "note"));
    if (best) document.querySelector(`.chips button[value="${best.tf}"]`)?.click();
  };
}
