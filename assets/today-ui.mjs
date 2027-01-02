// تبويبات «اليوم»: الموجز والأسواق الساخنة والأخبار. التبويبان الآخران يعيدان استعمال قائمة الأصول نفسها.
import { ASSETS, candles, quote } from "./data.mjs";
import { analyzeTimeframe, formatPrice } from "./analyst.mjs?v=gt-v33";
import { rankHot, briefText } from "./today.mjs";

const $ = (id) => document.getElementById(id);
const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text ?? "", className: cls ?? "" });
const main = document.querySelector("main");
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const time = (t) => new Date(t).toLocaleTimeString("ar-OM", { hour: "2-digit", minute: "2-digit" });

const TABS = ["today", "hot", "markets", "fav", "news"];
const TITLE = { today: "اليوم", hot: "الأسواق الساخنة", markets: "الأسواق", fav: "قائمتي", news: "الأخبار" };
let tab = "today";
try { tab = sessionStorage.getItem("watch:tab") || tab; } catch { /* محجوب */ }
// التبويب يأتي من العنوان (#markets)؛ وعند فتح أصل يبقى آخر تبويب للرجوع إليه
function route() {
  const hash = location.hash.slice(1);
  if (TABS.includes(hash)) tab = hash;
  main.dataset.tab = tab;
  try { sessionStorage.setItem("watch:tab", tab); } catch { /* محجوب */ }
  const here = hash && !TABS.includes(hash) ? "analysis" : tab;
  for (const a of document.querySelectorAll(".bottom a")) a.toggleAttribute("aria-current", a.dataset.nav === (here === "hot" ? "today" : here));
  for (const a of $("pills").children) a.toggleAttribute("aria-current", a.hash === `#${tab}`);
  $("pagetitle").textContent = $("crumb").textContent = TITLE[tab];
  if (tab === "news") loadNews();
}
addEventListener("hashchange", route);

async function brief() {
  const favs = read("watch:favs", []);
  const a = ASSETS.find((x) => x.id === favs[0]) ?? ASSETS.find((x) => x.id === "XAU");
  try {
    const [q, h1, d1] = await Promise.all([quote(a).catch(() => null), candles(a, "1h"), candles(a, "1d").catch(() => null)]);
    const r = analyzeTimeframe(h1);
    const price = q?.price ?? h1.at(-1).c;
    const head = el("button", "", "brief-head");
    head.type = "button";
    head.onclick = () => { location.hash = a.id; };
    head.append(el("strong", `${a.name} · ${a.id}`), el("bdi", formatPrice(price)), el("bdi", q ? `${q.change > 0 ? "+" : ""}${q.change.toFixed(2)}%` : "", q?.change < 0 ? "block" : "pass"));
    $("brief").replaceChildren(
      el("p", `✦ موجزك اليومي · ${time(Date.now())}`, "note"), head,
      el("p", briefText({ name: a.name, price: formatPrice(price), change: q?.change, rsi: r?.indicators.rsi, macd: r?.indicators.macd?.hist, prevHigh: d1?.at(-1).h, prevLow: d1?.at(-1).l, last: price, direction: r?.direction ?? "neutral" })),
    );
  } catch {
    $("brief").replaceChildren(el("p", "تعذر تجهيز الموجز الآن؛ يعاد عند تحديث الصفحة.", "note"));
  }
}

const FRAMES = ["15m", "1h", "4h", "1d"];
const prices = new Map(); // سعر كل صف يُطلب مرة واحدة
function priceCell(a) {
  const cell = el("span", "", "cell");
  if (!prices.has(a.id)) prices.set(a.id, quote(a).catch(() => null));
  prices.get(a.id).then((q) => { if (q) cell.replaceChildren(el("bdi", formatPrice(q.price)), el("bdi", `${q.change > 0 ? "+" : ""}${q.change.toFixed(2)}%`, q.change < 0 ? "block" : "pass")); });
  return cell;
}
function paintHot(hot, done, at) {
  $("hotnote").textContent = done < ASSETS.length ? `يفحص ${done} من ${ASSETS.length}…` : `● ${ASSETS.length} سوقاً تُفحص مباشرة · حُدّث ${time(at)}`;
  const rows = hot.slice(0, 7).map((h, i) => {
    const a = ASSETS.find((x) => x.id === h.id), li = el("li"), b = el("button", "", "hot");
    b.type = "button";
    b.onclick = () => { location.hash = h.id; };
    const name = el("span");
    name.append(el("strong", `${a.name} · ${a.id}`), el("small", `توافق ${h.side === "long" ? "صاعد" : "هابط"} عبر ${h.frames} أطر زمنية`, h.side === "long" ? "pass" : "block"));
    const power = el("span", "", `power ${h.side}`);
    const bar = el("span", "", "meter"), fill = el("span");
    fill.style.width = `${Math.min(h.strength, 10) * 10}%`;
    bar.append(fill);
    power.append(el("bdi", h.strength.toFixed(1)), bar, el("small", "القوة"));
    const icon = el("b", a.id === "XAU" ? "Au" : a.id.slice(0, 2), `icon ${a.group}`);
    b.append(el("i", String(i + 1)), icon, name, priceCell(a), power);
    li.append(b);
    return li;
  });
  $("hot").replaceChildren(...(rows.length ? rows : [el("li", done < ASSETS.length ? "…" : "لا يوجد سوق بتوافق 3 أطر الآن. الانتظار قرار سليم.", "note")]));
}

async function scan() {
  const saved = read("watch:hot", null);
  if (saved && Date.now() - saved.at < 10 * 60000) return paintHot(saved.hot, ASSETS.length, saved.at);
  const items = [];
  let next = 0, done = 0, ok = 0;
  const worker = async () => {
    while (next < ASSETS.length) {
      const a = ASSETS[next++];
      const reads = await Promise.all(FRAMES.map((tf) => candles(a, tf).then((c) => (c.stale ? null : analyzeTimeframe(c))).catch(() => null)));
      if (reads.some(Boolean)) ok++;
      items.push({ id: a.id, reads: reads.map((r) => r && { direction: r.direction, score: r.score }) });
      done++;
      paintHot(rankHot(items), done, Date.now());
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  if (!ok) { $("hotnote").textContent = "تعذر الوصول للمصادر الآن."; return; }
  try { localStorage.setItem("watch:hot", JSON.stringify({ at: Date.now(), hot: rankHot(items) })); } catch { /* ممتلئ */ }
}

let newsAt = 0;
async function loadNews() {
  if (Date.now() - newsAt < 10 * 60000) return;
  try {
    const { events } = await (await fetch("/api/market?kind=calendar")).json();
    const next = events.filter((e) => e.startsAt > Date.now() - 36e5).sort((a, b) => a.startsAt - b.startsAt).slice(0, 20);
    newsAt = Date.now();
    $("events").replaceChildren(...(next.length ? next.map((e) => {
      const li = el("li");
      li.append(el("strong", e.title), el("small", `${new Date(e.startsAt).toLocaleString("ar-OM", { dateStyle: "medium", timeStyle: "short" })}${e.impact === "high" ? " · تأثير قوي" : ""}`, e.impact === "high" ? "block" : "note"));
      return li;
    }) : [el("li", "لا أخبار قادمة في التقويم.", "note")]));
  } catch {
    $("events").replaceChildren(el("li", "تعذر جلب التقويم الآن.", "note"));
  }
}

$("date").textContent = new Date().toLocaleDateString("ar-OM", { weekday: "long", day: "numeric", month: "long" });
route();
brief();
scan();
