import { ASSETS, candles } from "./data.mjs";
import { analyzeTimeframe, formatPrice } from "./analyst.mjs?v=gt-v33";
import { filterAssets, toggleFav, sortByFav, changePct, linePath, tvUrl, aiPrompt, tradeLinks } from "./watch-core.mjs";

const $ = (id) => document.getElementById(id);
const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text ?? "", className: cls ?? "" });
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* التخزين محجوب */ } },
};
const saved = store.get("watch:favs", []);
let prompt = "";
const trade = el("div", "", "actions links"), tradeNote = el("p", "", "note");
$("linknote").before(trade, tradeNote);
let favs = Array.isArray(saved) ? saved : [], group = "all", open = null;
const quotes = new Map(); // id → {price, change} أو {error}

const signed = (v) => (v == null ? "—" : `${v > 0 ? "+" : ""}${v.toFixed(2)}%`);
const tone = (v) => (v > 0 ? "pass" : v < 0 ? "block" : "");

function render() {
  const rows = sortByFav(filterAssets(ASSETS, $("search").value, group), favs).map((a) => {
    const li = el("li"), star = el("button", favs.includes(a.id) ? "★" : "☆", "star"), btn = el("button", "", "asset"), q = quotes.get(a.id);
    star.type = btn.type = "button";
    star.setAttribute("aria-label", `تثبيت ${a.name}`);
    star.setAttribute("aria-pressed", favs.includes(a.id));
    star.onclick = () => { favs = toggleFav(favs, a.id); store.set("watch:favs", favs); render(); };
    const change = el("bdi", q?.error ? "" : signed(q?.change ?? null), tone(q?.change));
    btn.append(el("span", a.name), el("bdi", q ? (q.error ? "تعذر" : formatPrice(q.price) + (q.stale ? " 🕓" : "")) : "…"), change);
    btn.onclick = () => { location.hash = a.id; };
    li.append(star, btn);
    return li;
  });
  $("list").replaceChildren(...(rows.length ? rows : [el("li", "لا نتائج.")]));
}

function loadQuotes() {
  for (const a of ASSETS) {
    candles(a, "1d").then(
      // إغلاقات يومية مكتملة: السعر هو آخر إغلاق
      (c) => quotes.set(a.id, { price: c.at(-1).c, change: changePct(c), stale: c.stale }),
      () => quotes.set(a.id, { error: true }),
    ).then(render);
  }
}

async function show() {
  const id = decodeURIComponent(location.hash.slice(1));
  open = ASSETS.find((a) => a.id === id) ?? null;
  $("detail").hidden = !open;
  $("listing").hidden = !!open;
  if (!open) return;
  const a = open, tf = $("tf").value;
  $("title").textContent = `${a.name} (${a.id})`;
  $("price").textContent = "جارٍ التحميل…";
  $("analysis").replaceChildren();
  $("chart").querySelector("path").setAttribute("d", "");
  $("tolab").href = `lab.html?symbol=${a.id}&tf=${tf}`;
  $("tv").href = tvUrl(a);
  $("gpt").hidden = $("claude").hidden = $("share").hidden = true;
  $("linknote").textContent = "";
  const links = tradeLinks(a);
  trade.replaceChildren(...links.map((l) => Object.assign(el("a", `💱 تداول في ${l.name}`), { href: l.url, target: "_blank", rel: "noopener" })));
  tradeNote.textContent = links.length ? "يفتح الأصل في المنصة وتنفذ أنت هناك. انتبه: العقود والرافعة قد تخسرك أكثر وأسرع." : "";
  try {
    const c = await candles(a, tf);
    if (a !== open || tf !== $("tf").value) return; // اختار المستخدم غيره أثناء التحميل
    const when = new Date(c.at(-1).t).toLocaleDateString("ar-OM", { dateStyle: "medium" });
    $("price").replaceChildren(el("strong", formatPrice(c.at(-1).c)), " ", el("bdi", signed(changePct(c)), tone(changePct(c))), ` · إغلاق ${when}`, c.stale ? el("span", ` · 🕓 محفوظ منذ ${new Date(c.stale).toLocaleString("ar-OM")} لتعذر المصدر`, "block") : "", c.note ? el("span", ` · ${c.note}`, "block") : "");
    $("chart").querySelector("path").setAttribute("d", linePath(c.slice(-120).map((k) => k.c), 600, 220));
    const r = analyzeTimeframe(c);
    if (!r) return void $("analysis").append(el("p", "الشموع المتاحة أقل من 60، فلا تحليل."));
    const dir = { long: "يميل للصعود", short: "يميل للهبوط", neutral: "محايد" }[r.direction];
    const levels = (list) => list.slice(0, 2).map((v) => formatPrice(v.level)).join(" · ") || "—";
    const reasons = el("ul");
    reasons.append(...r.parts.map((p) => el("li", p.reason)));
    const more = el("details");
    more.append(el("summary", "لماذا؟"), reasons);
    $("analysis").append(
      el("h2", `${dir} — ${r.strength} (${r.score})`, tone(r.score)),
      el("p", `الدعم: ${levels(r.supports)}`), el("p", `المقاومة: ${levels(r.resistances)}`), more,
    );
    prompt = aiPrompt(a, $("tf").selectedOptions[0].text, {
      date: when, price: formatPrice(c.at(-1).c), change: signed(changePct(c)), verdict: `${dir} — ${r.strength}`,
      supports: levels(r.supports), resistances: levels(r.resistances), reasons: r.parts.map((p) => p.reason),
    });
    $("gpt").href = `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`;
    $("claude").href = `https://claude.ai/new?q=${encodeURIComponent(prompt)}`;
    $("gpt").hidden = $("claude").hidden = $("share").hidden = false;
  } catch (e) {
    if (a === open) $("price").textContent = `تعذر التحميل: ${e.message}`;
  }
}

$("search").oninput = render;
$("groups").onclick = (e) => {
  if (!e.target.dataset.g) return;
  group = e.target.dataset.g;
  for (const b of $("groups").children) b.setAttribute("aria-pressed", b.dataset.g === group);
  render();
};
$("back").onclick = () => { location.hash = ""; };
$("tf").onchange = show;
$("theme").onclick = () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  store.set("watch:theme", next);
};
// النص يُنسخ أيضاً: إن لم يظهر في المحادثة يلصقه المستخدم
const copy = () => navigator.clipboard?.writeText(prompt).then(() => { $("linknote").textContent = "نُسخ النص؛ إن لم يظهر في المحادثة الصقه."; }, () => {});
$("gpt").onclick = $("claude").onclick = copy;
$("share").onclick = () => {
  if (navigator.share) return navigator.share({ text: prompt }).catch(() => {});
  copy();
};
addEventListener("hashchange", show);
// يعيد المحاولة من نفسه: كل دقيقة، وعند رجوع الإنترنت أو العودة للصفحة
const refresh = () => { if (document.hidden) return; loadQuotes(); show(); };
setInterval(() => { if (!document.hidden) loadQuotes(); }, 60000);
addEventListener("online", refresh);
document.addEventListener("visibilitychange", refresh);
render();
loadQuotes();
show();
