// «اختر لي الفريم»: قاعدة واضحة، وليست ضمان ربح.
// يعرض كل الفريمات. للصفقة السريعة: 1 د توافق 15 د، و5 و15 د توافقان الساعة، و30 د والساعة توافقان 4 ساعات أو اليومي.
// 4 ساعات واليومي بطيئان للدخول السريع، فيظهر اتجاههما فقط.
const ABOVE = { "1m": ["15m"], "5m": ["1h"], "15m": ["1h"], "30m": ["4h", "1d"], "1h": ["4h", "1d"] };
const NAME = { "1m": "دقيقة", "30m": "30 دقيقة", "5m": "5 دقائق", "15m": "15 دقيقة", "1h": "ساعة", "4h": "4 ساعات", "1d": "يومي" };
const TREND = { long: "صاعد", short: "هابط", neutral: "بلا اتجاه" };
const PREFER = ["15m", "5m", "30m", "1h"]; // عند التساوي
// فريم الدقيقة لا يُرشَّح إلا إذا لم يصلح غيره: السبريد فيه أثقل

// آخر شمعة مغلقة أقدم من 3 فترات = السوق مغلق أو البيانات متأخرة
export const isFresh = (candles, span, now = Date.now()) => now - candles.at(-1).t <= span * 3;

export function pickFrame(readings) {
  const rows = Object.keys(ABOVE).map((tf) => {
    const own = readings[tf], above = ABOVE[tf].map((k) => readings[k]).find(Boolean);
    const why = !own ? "nodata" : own.direction === "neutral" ? "neutral" : !above ? "nodata" : own.direction !== above.direction ? "against" : "ok";
    return { tf, why, direction: own?.direction, score: own?.score };
  });
  const best = rows.filter((x) => x.why === "ok")
    .sort((a, b) => (a.tf === "1m") - (b.tf === "1m") || Math.abs(b.score) - Math.abs(a.score) || PREFER.indexOf(a.tf) - PREFER.indexOf(b.tf))[0] ?? null;
  const slow = ["4h", "1d"].map((tf) => ({ tf, why: readings[tf] ? "slow" : "nodata", direction: readings[tf]?.direction }));
  return { best, rows: [...rows, ...slow] };
}

// من tools/backtest.mjs (يناير 2027): وقف 1.5 ATR وهدف ضعفه، بعد سبريد مفترض 0.06% للكريبتو و0.04% للأسهم
const lost = (r) => `خسرت في المتوسط ${r} من مبلغ المخاطرة في كل صفقة`;
const TESTED = {
  crypto: { "5m": lost("0.10"), "15m": "كانت قريبة من الصفر (خسارة 0.02 من مبلغ المخاطرة)", "30m": lost("0.27"), "1h": lost("0.09") },
  stocks: { "5m": lost("0.08"), "15m": "ربحت 0.08 لكن الربح غير ثابت: رابحة في نصف الفترة وخاسرة في النصف الآخر", "30m": "صفقاتها قليلة جداً ولا يُحكم عليها", "1h": lost("0.20") },
};
export const testedNote = (group, tf) => TESTED[group]?.[tf]
  ? `اختبار على بيانات سابقة: هذه القاعدة على هذا الفريم ${TESTED[group][tf]}. لم يثبت أي فريم أنه يربح.`
  : "هذه القاعدة لم تُختبر على بيانات سابقة لهذا الأصل أو الفريم، فلا تعتمد عليها.";

const WHY = { ok: "✓ يوافق الفريم الأكبر", against: "✗ لا يوافق الفريم الأكبر", slow: "للاتجاه فقط، بطيء للصفقة السريعة", neutral: "✗ بلا اتجاه واضح", nodata: "— غير متاح الآن (السوق مغلق أو المصدر لا يوفره)" };

if (typeof document !== "undefined") {
  const { ASSETS, MS, candles } = await import("./data.mjs");
  const { analyzeTimeframe } = await import("./analyst.mjs?v=gt-v33");
  const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text ?? "", className: cls ?? "" });
  const button = Object.assign(el("button", "اختر لي فريم الصفقة السريعة", "primary"), { type: "button" });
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
    await Promise.all(["1m", "5m", "15m", "30m", "1h", "4h", "1d"].map((tf) => candles(asset, tf).then((c) => {
      if (!c.stale && isFresh(c, tf === "1d" ? MS[tf] * 2 : MS[tf])) readings[tf] = analyzeTimeframe(c) ?? undefined; // البيانات القديمة لا يُبنى عليها
    }, () => {})));
    button.disabled = false;
    if (location.hash.slice(1) !== id) return;
    const { best, rows } = pickFrame(readings);
    const head = best
      ? el("p", `أنسب فريم للمتابعة: ${NAME[best.tf]} — الاتجاه ${TREND[best.direction]}`, best.direction === "long" ? "pass" : "block")
      : el("p", "لا يوجد فريم مناسب الآن. الأفضل أن تنتظر.", "block");
    const list = el("ul", "", "note");
    list.append(...rows.map((x) => el("li", `${NAME[x.tf]}: ${x.direction ? `${TREND[x.direction]} — ` : ""}${WHY[x.why]}`)));
    out.replaceChildren(head, ...(best ? [el("p", testedNote(asset.group, best.tf), "block")] : []), list, el("p", "اختيار آلي من اتجاه الشموع، وقد يخطئ. الصفقات السريعة يأكل السبريد جزءاً أكبر من ربحها، فضع وقف خسارة دائماً.", "note"));
    if (best) document.querySelector(`.chips button[value="${best.tf}"]`)?.click();
  };
}
