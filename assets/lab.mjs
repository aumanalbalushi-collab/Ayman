import { suggestPlan, validatePlan, positionSize, riskCheck, simulate, scanSetup, replaySetup, ticketText, SETUPS } from "./lab-core.mjs";
import { ASSETS, candles, quote } from "./data.mjs";
import { goldLots, rankHits } from "./watch-core.mjs";
import { analyzeTimeframe } from "./analyst.mjs?v=gt-v33";
import { chips } from "./chips.mjs";

const $ = (id) => document.getElementById(id);

const asset = () => ASSETS[$("symbol").value];
const plan = () => ({ side: $("side").value, entry: +$("entry").value, stop: +$("stop").value, target: +$("target").value });
const round = (v) => Number(v.toPrecision(7));
const say = (t) => { $("status").textContent = t; };
const pct = (v) => `${(v * 100).toFixed(1)}%`;
const when = (c) => new Date(c.at(-1).t).toLocaleString("ar-OM", { dateStyle: "medium", timeStyle: "short" })
  + (c.stale ? " (تنبيه: بيانات محفوظة قديمة لأن المصدر متعذر)" : "")
  + (c.note ? ` (${c.note})` : "");

async function suggest() {
  say("جارٍ جلب البيانات…");
  $("result").hidden = true;
  const c = await candles(asset(), $("tf").value);
  const p = suggestPlan(c, $("side").value);
  // الخطة تُبنى حول السعر اللحظي إن توفر، والمسافات من تذبذب الشموع المغلقة
  const now = await quote(asset()).catch(() => null);
  const live = now && !now.stale && !now.note === !c.note ? now.price : null;
  if (live) { const shift = live - p.entry; for (const k of ["entry", "stop", "target"]) p[k] += shift; }
  for (const k of ["entry", "stop", "target"]) $(k).value = round(p[k]);
  say(`خطة مقترحة (وقف 1.5×ATR، هدف ضعف المخاطرة) ${live ? "حول السعر اللحظي؛ التذبذب من شموع حتى" : "من إغلاق شمعة"} ${when(c)}.`);
}

function bar(cls, label, v) {
  const row = document.createElement("div");
  row.className = `row ${cls}`;
  const a = document.createElement("span"), p = document.createElement("progress"), b = document.createElement("strong");
  a.textContent = label; p.max = 1; p.value = v; b.textContent = pct(v);
  row.append(a, p, b);
  return row;
}

async function run() {
  const p = plan(), bad = validatePlan(p);
  $("result").hidden = true;
  if (bad) return say(bad);
  say("تعمل آلة الزمن…");
  const c = await candles(asset(), $("tf").value);
  const riskPct = +$("risk").value;
  const check = riskCheck({ plan: p, riskPct, lossesToday: +$("lost").value });
  const size = positionSize({ capital: +$("capital").value, riskPct, entry: p.entry, stop: p.stop });
  $("verdict").className = check.pass ? "pass" : "block";
  $("verdict").textContent = check.pass ? "✓ ضمن حدودك" : `✗ مرفوضة: ${check.reasons.join(" ")}`;
  $("size").textContent = size
    ? `الكمية: ${round(size.units)}\nالقيمة: $${size.value.toFixed(2)}${size.capped ? " (بلا رافعة)" : ""}\nأقصى خسارة عند الوقف: $${size.maxLoss.toFixed(2)}`
    : "أدخل رأس المال والمخاطرة لحساب الكمية.";
  if (size && asset().id === "XAU") {
    const g = goldLots(size.units, Math.abs(p.entry - p.stop));
    $("size").textContent += g.tooBig
      ? `\n\nتنبيه: أصغر صفقة في XM و Exness (0.01 لوت) خسارتها $${g.loss}، أكبر من مخاطرتك.`
      : `\n\nفي MT5 (حساب عادي لا سنت): ${g.lots} لوت\nالخسارة عند الوقف: $${g.loss} قبل السبريد والعمولة\nانقل المسافات لا الأسعار.`;
  }
  const r = simulate(c, p);
  $("odds").replaceChildren(bar("target", "الهدف أولاً", r.target), bar("stop", "الوقف أولاً", r.stop), bar("open", "لم يصل لأي منهما", r.open));
  // أقرب نمط لاتجاه الصفقة ظهر على آخر شمعة
  const id = scanSetup(c);
  let history = "لا يوجد نمط معروف على آخر شمعة، فلا سجل مشابه يُعرض.";
  if (id && SETUPS[id].side === p.side) {
    const h = replaySetup(c, id);
    history = h.n
      ? `سجل نمط «${SETUPS[id].label}» في هذه البيانات (وقف 1.5×ATR وهدف ضعفه): ظهر ${h.n} مرة، الهدف ${h.target}، الوقف ${h.stop}، دون نتيجة ${h.open}.${h.n < 30 ? " العينة صغيرة ولا يُبنى عليها." : ""}`
      : `نمط «${SETUPS[id].label}» حاضر، ولم يسبق له مثيل مكتمل في هذه البيانات.`;
  }
  $("history").textContent = history;
  $("ticket").textContent = check.pass ? ticketText({ symbol: asset().id, plan: p, size }) : "لا تذكرة لصفقة مرفوضة.";
  $("copy").hidden = !check.pass;
  $("result").hidden = false;
  say(`${r.paths.toLocaleString("en")} مسار، كل مسار ${r.horizon} شمعة، من ${c.length} شمعة حتى ${when(c)}.`);
}

async function scan() {
  const tf = $("tf").value, list = $("hits");
  list.replaceChildren();
  $("scan").disabled = true;
  const results = await Promise.allSettled(ASSETS.map((a) => candles(a, tf)));
  let failed = 0;
  const found = [];
  results.forEach((r, i) => {
    if (r.status === "rejected") return void failed++;
    const id = scanSetup(r.value);
    if (id) found.push({ id, i, side: SETUPS[id].side });
  });
  // اتجاه الساعة لكل أصل ظهر فيه نمط (لا معنى له على الساعة وما فوق)
  if (["1m", "5m", "15m", "30m"].includes(tf)) {
    await Promise.all(found.map((h) => candles(ASSETS[h.i], "1h").then((c) => { h.trend = analyzeTimeframe(c)?.direction; }, () => {})));
  }
  const FIT = { with: " · ✓ مع اتجاه الساعة", against: " · ✗ عكس اتجاه الساعة", none: "" };
  rankHits(found).forEach(({ id, i, fit }) => {
    const li = document.createElement("li"), btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = `${ASSETS[i].name} — ${SETUPS[id].label}${FIT[fit]}`;
    btn.onclick = () => { $("symbol").value = i; $("side").value = SETUPS[id].side; guard(suggest); scrollTo({ top: 0, behavior: "smooth" }); };
    li.append(btn);
    list.append(li);
  });
  if (!list.children.length) list.append(Object.assign(document.createElement("li"), { textContent: failed === ASSETS.length ? "تعذر جلب البيانات." : "لا أنماط الآن." }));
  if (failed) list.append(Object.assign(document.createElement("li"), { textContent: `تعذر فحص ${failed} من ${ASSETS.length} أصول.` }));
  $("scan").disabled = false;
}

const guard = (fn) => fn().catch((e) => say(`تعذر التنفيذ: ${e.message}`));

ASSETS.forEach((a, i) => $("symbol").add(new Option(a.name, i)));
// القادم من صفحة «أسواقي»: ?symbol=BTC&tf=1d
const q = new URLSearchParams(location.search), from = ASSETS.findIndex((a) => a.id === q.get("symbol"));
if (["1m", "5m", "15m", "30m", "1h", "4h", "1d"].includes(q.get("tf"))) $("tf").value = q.get("tf");
chips($("tf"));
if (from >= 0) { $("symbol").value = from; guard(suggest); }
$("load").onclick = () => guard(suggest);
$("run").onclick = () => guard(run);
$("scan").onclick = () => guard(scan);
$("copy").onclick = () => navigator.clipboard.writeText($("ticket").textContent).then(() => say("نُسخت التذكرة."), () => say("تعذر النسخ؛ انسخها يدوياً."));
// تغيير الأصل أو الفريم أو الاتجاه يبطل الأسعار القديمة
for (const id of ["symbol", "tf", "side"]) $(id).onchange = () => { for (const k of ["entry", "stop", "target"]) $(k).value = ""; $("result").hidden = true; };
