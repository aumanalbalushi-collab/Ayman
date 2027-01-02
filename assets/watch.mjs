import { ASSETS, candles, quote } from "./data.mjs";
import { analyzeTimeframe, formatPrice } from "./analyst.mjs?v=gt-v33";
import { filterAssets, toggleFav, sortByFav, changePct, linePath, tvUrl, aiPrompt, tradeLinks, analysisLinks, newsWarning, verdict } from "./watch-core.mjs";
import { chips } from "./chips.mjs";
import { fundamentals } from "./fund.mjs";
import { drawCandles } from "./chart.mjs";
import { goldVerdict } from "./gold-verdict.mjs";
import { suggestPlan } from "./lab-core.mjs";

const $ = (id) => document.getElementById(id);
const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text ?? "", className: cls ?? "" });
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* التخزين محجوب */ } },
};
const saved = store.get("watch:favs", []);
let prompt = "";
const trade = el("div", "", "actions links trade"), tradeNote = el("p", "", "note"), tradeTitle = el("h3", "تداول في");
const study = el("div", "", "actions links trade");
$("linknote").before(el("h3", "الأساسي والأخبار (بالإنجليزية)"), study, tradeTitle, trade, tradeNote);
const anchor = (l) => Object.assign(el("a", l.name), { href: l.url, target: "_blank", rel: "noopener" });
const live = el("p", "", "live"), news = el("p", "", "block");
$("price").before(news, live);
let events = [], newsRead = false, goldLast = [];
function paintNews() {
  const w = newsWarning(events);
  news.hidden = !w;
  if (w) news.textContent = w.near
    ? `⚠️ خبر قوي الآن أو خلال دقائق: ${w.title}. الأفضل ألا تدخل صفقة.`
    : `⚠️ خبر قوي خلال ${w.hours} ساعة تقريباً: ${w.title} (${new Date(w.at).toLocaleString("ar-OM", { dateStyle: "short", timeStyle: "short" })})`;
}
const loadNews = () => fetch("/api/market?kind=calendar").then((r) => r.json()).then((j) => { events = j.events; newsRead = Array.isArray(j.events); }).catch(() => {}).then(paintNews);
paintNews();
loadNews();
setInterval(loadNews, 30 * 60000);
setInterval(paintNews, 60000);
chips($("tf"));
let shown = ""; // الأصل والفريم المعروضان، للتحديث دون وميض
let favs = Array.isArray(saved) ? saved : [], group = "all", open = null;
const quotes = new Map(); // id → {price, change, at} أو {error}
const cells = new Map(); // id → خانتا السعر والتغير، تُحدَّثان دون إعادة بناء القائمة
const sparks = new Map(); // id → مسار رسم آخر 30 يوماً
const SVG = "http://www.w3.org/2000/svg";
const movers = el("div", "", "movers");
$("search").before(movers);

function spark(a) {
  const svg = document.createElementNS(SVG, "svg"), path = document.createElementNS(SVG, "path");
  svg.setAttribute("viewBox", "0 0 64 28");
  svg.setAttribute("class", "spark");
  svg.setAttribute("aria-hidden", "true");
  svg.append(path);
  if (!sparks.has(a.id)) sparks.set(a.id, candles(a, "1d").then((c) => {
    const closes = c.slice(-30).map((k) => k.c);
    return { d: linePath(closes, 64, 28), up: closes.at(-1) >= closes[0] };
  }).catch(() => null));
  sparks.get(a.id).then((r) => { if (r) { path.setAttribute("d", r.d); svg.classList.add(r.up ? "up" : "down"); } });
  return svg;
}

// أكثر ثلاثة أصول حركة الآن
function paintMovers() {
  const top = ASSETS.map((a) => [a, quotes.get(a.id)]).filter(([, q]) => q && !q.error && q.change != null)
    .sort((x, y) => Math.abs(y[1].change) - Math.abs(x[1].change)).slice(0, 3);
  movers.replaceChildren(...top.map(([a, q]) => {
    const b = el("button", "", "mover");
    b.type = "button";
    b.append(el("span", a.id), el("bdi", signed(q.change), tone(q.change)));
    b.onclick = () => { location.hash = a.id; };
    return b;
  }));
}

const signed = (v) => (v == null ? "—" : `${v > 0 ? "+" : ""}${v.toFixed(2)}%`);
const tone = (v) => (v > 0 ? "pass" : v < 0 ? "block" : "");

function render() {
  const rows = sortByFav(filterAssets(ASSETS, $("search").value, group), favs).map((a) => {
    const li = el("li"), star = el("button", favs.includes(a.id) ? "★" : "☆", "star"), btn = el("button", "", "asset");
    star.type = btn.type = "button";
    star.setAttribute("aria-label", `تثبيت ${a.name}`);
    star.setAttribute("aria-pressed", favs.includes(a.id));
    star.onclick = () => { favs = toggleFav(favs, a.id); store.set("watch:favs", favs); render(); };
    const price = el("bdi"), change = el("bdi");
    cells.set(a.id, [price, change]);
    paint(a.id);
    const name = el("span", a.name);
    name.dir = "auto";
    name.append(el("small", a.id));
    const quoteBox = el("span", "", "quote");
    quoteBox.append(price, change);
    const icon = el("i", a.id === "XAU" ? "Au" : a.id.slice(0, a.group === "stocks" ? 2 : 1), `icon ${a.group}`);
    icon.setAttribute("aria-hidden", "true");
    btn.append(icon, name, spark(a), quoteBox);
    btn.onclick = () => { location.hash = a.id; };
    li.append(star, btn);
    return li;
  });
  $("list").replaceChildren(...(rows.length ? rows : [el("li", "لا نتائج.")]));
}

function paint(id) {
  const q = quotes.get(id), [price, change] = cells.get(id) ?? [];
  if (price) {
    price.textContent = !q ? "…" : q.error ? "تعذر" : formatPrice(q.price) + (q.stale ? " 🕓" : "");
    change.textContent = q && !q.error ? signed(q.change) : "";
    change.className = tone(q?.change);
  }
  if (open?.id !== id) return;
  const at = (t) => new Date(t).toLocaleString("ar-OM", { dateStyle: "short", timeStyle: "medium" });
  if (!q || q.error) return void (live.textContent = q ? "السعر اللحظي متعذر الآن." : "السعر اللحظي…");
  live.replaceChildren(
    "السعر الآن ", el("strong", formatPrice(q.price)), " ", el("bdi", signed(q.change), tone(q.change)),
    open.group === "stocks" && Date.now() - q.at > 20 * 60000 ? el("span", "السوق الأمريكي مغلق الآن (أو السعر متأخر)", "block") : "",
    el("span", `${at(q.at)}${q.note ? ` · ${q.note}` : ""}${q.stale ? " · 🕓 سعر محفوظ لتعذر المصدر" : ""}`, q.stale ? "block" : "note"),
  );
}

const busy = new Set();
function loadQuotes(list = ASSETS) {
  for (const a of list) {
    if (busy.has(a.id)) continue;
    busy.add(a.id);
    quote(a).then((q) => quotes.set(a.id, q), () => quotes.set(a.id, { error: true }))
      .then(() => { busy.delete(a.id); paint(a.id); paintMovers(); });
  }
}
// الكريبتو والذهب كل 5 ثوانٍ، والأسهم كل دقيقة، والسهم المفتوح كل 10 ثوانٍ
const due = (stocks) => (open ? [open] : ASSETS).filter((a) => (a.group === "stocks") === stocks);

// حكم الذهب من ساعة و4 ساعات ويومي، مع وقف وهدف إن اتفقت
function goldBox(a) {
  const box = el("div");
  box.append(...(goldLast.length ? goldLast : [el("h2", "حكم الذهب: أقرأ الفريمات…")])); // آخر حكم يبقى ظاهراً حتى يصل الجديد
  Promise.all(["1h", "4h", "1d"].map((tf) => candles(a, tf).catch(() => null))).then((sets) => {
    const [h1, h4, d1] = sets.map((c) => (c && !c.stale ? analyzeTimeframe(c)?.direction : null));
    const v = goldVerdict({ h1, h4, d1, news: newsWarning(events) });
    const side = { long: "شراء", short: "بيع" }[v.side];
    const lines = [el("h2", side ? `حكم الذهب: يميل لل${side}` : `حكم الذهب: انتظر — ${v.why}`, v.side === "long" ? "pass" : v.side ? "block" : ""), el("p", v.trends)];
    if (side) {
      const q = quotes.get(a.id), c = sets[0];
      if (!newsRead) lines.push(el("p", "⚠️ لم أستطع فحص الأخبار الآن؛ تأكد منها قبل الدخول.", "block"));
      const p = suggestPlan(q?.price > 0 && !q.stale ? [...c.slice(0, -1), { ...c.at(-1), c: q.price }] : c, v.side);
      lines.push(el("p", `دخول قرب ${formatPrice(p.entry)} · وقف ${formatPrice(p.stop)} · هدف ${formatPrice(p.target)}`), el("p", "قاعدة انضباط لم يثبت أنها تربح. اعتمد سعر منصتك.", "note"));
    }
    box.replaceChildren(...(goldLast = lines));
  });
  return box;
}

async function show() {
  const id = decodeURIComponent(location.hash.slice(1));
  open = ASSETS.find((a) => a.id === id) ?? null;
  $("detail").hidden = !open;
  $("listing").hidden = !!open;
  if (!open) return void (shown = "");
  const a = open, tf = $("tf").value;
  if (shown !== a.id + tf) {
    shown = a.id + tf;
    $("title").textContent = `${a.name} (${a.id})`;
    paint(a.id);
    loadQuotes([a]);
    $("price").textContent = "جارٍ التحميل…";
    $("analysis").replaceChildren();
    $("chart").replaceChildren();
    $("levels").replaceChildren();
    $("tolab").href = `lab.html?symbol=${a.id}&tf=${tf}`;
    $("tv").href = tvUrl(a, tf);
    $("gpt").hidden = $("claude").hidden = $("share").hidden = true;
    $("linknote").textContent = "";
    const links = tradeLinks(a);
    trade.replaceChildren(...links.map(anchor));
    study.replaceChildren(...analysisLinks(a).map(anchor));
    tradeTitle.hidden = !links.length;
    tradeNote.textContent = links.length ? "المنصة تفتح وأنت تنفذ هناك. الرافعة قد تخسرك رأس مالك بسرعة." : "";
  }
  try {
    const c = await candles(a, tf);
    if (a !== open || tf !== $("tf").value) return; // اختار المستخدم غيره أثناء التحميل
    const when = new Date(c.at(-1).t).toLocaleString("ar-OM", tf === "1d" ? { dateStyle: "medium" } : { dateStyle: "short", timeStyle: "short" });
    const expanded = [...$("analysis").querySelectorAll("details")].map((d) => d.open);
    $("analysis").replaceChildren();
    $("price").replaceChildren("آخر شمعة مغلقة ", el("strong", formatPrice(c.at(-1).c)), ` · ${when}`, c.stale ? el("span", ` · 🕓 محفوظ منذ ${new Date(c.stale).toLocaleString("ar-OM")} لتعذر المصدر`, "block") : "", c.note && quotes.get(a.id)?.note !== c.note ? el("span", ` · ${c.note}`, "block") : "");
    const r = analyzeTimeframe(c);
    const drawn = drawCandles($("chart"), c.slice(-60), { supports: r?.supports.map((v) => v.level), resistances: r?.resistances.map((v) => v.level) }, formatPrice);
    const near = (kind) => { const z = drawn.zones.find((x) => x.kind === kind); return z ? formatPrice(z.level) : "—"; };
    const bounce = drawn.bounces.at(-1);
    const tile = (name, value, cls) => { const t = el("div"); t.append(el("span", name), el("strong", value, cls)); return t; };
    $("levels").replaceChildren(
      tile("المقاومة", near("res"), "block"),
      tile("الترند", { up: "صاعد ↗", down: "هابط ↘", side: "عرضي ↔" }[drawn.trend.dir], drawn.trend.dir === "up" ? "pass" : drawn.trend.dir === "down" ? "block" : ""),
      tile("الدعم", near("sup"), "pass"),
      tile("آخر ارتداد", bounce ? `${bounce.kind === "sup" ? "من الدعم" : "من المقاومة"} · قبل ${Math.min(c.length, 60) - 1 - bounce.i} شمعة` : "لا يوجد", ""),
    );
    if (!r) return void $("analysis").append(el("p", "الشموع المتاحة أقل من 60، فلا تحليل."));
    const dir = { long: "يميل للصعود", short: "يميل للهبوط", neutral: "محايد" }[r.direction];
    const levels = (list) => list.slice(0, 2).map((v) => formatPrice(v.level)).join(" · ") || "—";
    const fold = (title, ...nodes) => { const d = el("details"); d.append(el("summary", title), ...nodes); return d; };
    const list = (items) => { const u = el("ul"); u.append(...items.map((t) => el("li", t))); return u; };
    // كل معلومة تظهر مرة واحدة: الخلاصة ظاهرة، وما عداها داخل «التفاصيل»
    const v = verdict({ direction: r.direction, ...r.strategies, patterns: r.patterns, news: newsWarning(events) });
    const word = { long: "صعود", short: "هبوط" };
    const more = fold("التفاصيل: لماذا؟ والمدارس", list([...r.parts.map((p) => p.reason), ...r.strategies.strategies.map((x) => `${x.name}: ${x.verdict} — ${x.note}`)]));
    const rules = fold("قواعد قبل أي صفقة", list([
      "ضع وقف الخسارة مع الدخول ولا تبعده.",
      "خاطر بـ 1% من رصيدك، وتوقف بعد خسارة 3% في اليوم.",
      "اجعل الهدف ضعف الوقف على الأقل.",
      "لا تدخل عكس اتجاه فريم الساعة.",
      "انتظر إغلاق الشمعة قبل الحكم على نمطها.",
      "لا تدخل قبيل خبر قوي (الفائدة، الوظائف، التضخم).",
      "لا تضاعف الحجم لتعويض خسارة.",
    ]));
    [more, rules].forEach((d, i) => { d.open = !!expanded[i]; });
    $("analysis").append(
      a.group === "gold" ? goldBox(a) : el("h2", v.side ? `الخلاصة: الأدلة متفقة على ال${word[v.side]}` : `الخلاصة: انتظر — ${v.why}`, v.side === "long" ? "pass" : v.side === "short" ? "block" : ""),
      el("p", `${a.group === "gold" ? "على الفريم المختار · " : ""}الاتجاه: ${dir} — ${r.strength} (${r.score}) · المدارس: ${r.strategies.bulls} صعود و${r.strategies.bears} هبوط من ${r.strategies.total}`, tone(r.score)),
      el("p", `الشمعة: ${r.patterns.map((x) => x.name).join("، ") || "لا نمط واضح"}`),
      more, rules,
    );
    const basics = fundamentals(a, c.at(-1).c);
    if (basics) {
      $("analysis").append(basics);
      basics.open = !!expanded[2];
    }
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
setInterval(() => { if (!document.hidden) loadQuotes(due(false)); }, 5000);
setInterval(() => { if (!document.hidden && open?.group === "stocks") loadQuotes([open]); }, 10000); // السهم المفتوح أسرع
setInterval(() => { if (!document.hidden) { loadQuotes(due(true)); show(); } }, 60000); // والشموع الجديدة
addEventListener("online", refresh);
document.addEventListener("visibilitychange", refresh);
render();
loadQuotes();
show();
