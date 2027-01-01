import { suggestPlan, validatePlan, positionSize, riskCheck, simulate, scanSetup, replaySetup, ticketText, closedOnly, SETUPS } from "./lab-core.mjs";

const $ = (id) => document.getElementById(id);
const MS = { "1h": 36e5, "4h": 144e5, "1d": 864e5 };
const ASSETS = [
  ["BTC", "binance", "BTCUSDT"], ["ETH", "binance", "ETHUSDT"], ["الذهب", "okx", "XAU-USDT-SWAP"],
  ...["AAPL", "MSFT", "NVDA", "TSLA", "AMZN", "GOOGL", "META", "SPY", "QQQ"].map((s) => [s, "yahoo", s]),
];

async function getJSON(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error(`المصدر رد بالخطأ ${r.status}`);
  return r.json();
}

const cache = new Map();
async function candles([name, source, symbol], tf) {
  const key = symbol + tf, old = cache.get(key);
  if (old && Date.now() - old.at < 60000) return old.data;
  let data;
  if (source === "binance") {
    const rows = await getJSON(`https://data-api.binance.vision/api/v3/klines?symbol=${symbol}&interval=${tf}&limit=1000`);
    data = rows.map((r) => ({ t: +r[0], o: +r[1], h: +r[2], l: +r[3], c: +r[4] }));
  } else if (source === "okx") {
    const bar = { "1h": "1H", "4h": "4H", "1d": "1Dutc" }[tf];
    const j = await getJSON(`https://www.okx.com/api/v5/market/candles?instId=${symbol}&bar=${bar}&limit=300`);
    data = j.data.map((r) => ({ t: +r[0], o: +r[1], h: +r[2], l: +r[3], c: +r[4] })).reverse();
  } else {
    if (tf === "4h") throw new Error("فريم 4 ساعات غير متاح للأسهم؛ اختر ساعة أو يومي.");
    const [range, interval] = tf === "1h" ? ["1mo", "60m"] : ["1y", "1d"];
    const j = await getJSON(`/api/market?kind=chart&symbol=${symbol}&range=${range}&interval=${interval}`);
    data = j.candles;
  }
  data = closedOnly(data.filter((k) => [k.o, k.h, k.l, k.c].every((v) => v > 0)), MS[tf]);
  if (data.length < 50) throw new Error(`لا توجد بيانات كافية لـ ${name}.`);
  cache.set(key, { at: Date.now(), data });
  return data;
}

const asset = () => ASSETS[$("symbol").value];
const plan = () => ({ side: $("side").value, entry: +$("entry").value, stop: +$("stop").value, target: +$("target").value });
const round = (v) => Number(v.toPrecision(7));
const say = (t) => { $("status").textContent = t; };
const pct = (v) => `${(v * 100).toFixed(1)}%`;
const when = (c) => new Date(c.at(-1).t).toLocaleString("ar-OM", { dateStyle: "medium", timeStyle: "short" });

async function suggest() {
  say("جارٍ جلب البيانات…");
  $("result").hidden = true;
  const c = await candles(asset(), $("tf").value);
  const p = suggestPlan(c, $("side").value);
  for (const k of ["entry", "stop", "target"]) $(k).value = round(p[k]);
  say(`خطة مقترحة (وقف 1.5×ATR، هدف ضعف المخاطرة) من إغلاق شمعة ${when(c)}.`);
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
    ? `الكمية ${round(size.units)} بقيمة $${size.value.toFixed(2)}، وأقصى خسارة عند الوقف $${size.maxLoss.toFixed(2)}${size.capped ? " (حُدَّت برأس المال: بلا رافعة)" : ""}.`
    : "أدخل رأس المال والمخاطرة لحساب الكمية.";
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
  $("ticket").textContent = check.pass ? ticketText({ symbol: asset()[0], plan: p, size }) : "لا تذكرة لصفقة مرفوضة.";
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
  results.forEach((r, i) => {
    if (r.status === "rejected") return void failed++;
    const id = scanSetup(r.value);
    if (!id) return;
    const li = document.createElement("li"), btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = `${ASSETS[i][0]} — ${SETUPS[id].label}`;
    btn.onclick = () => { $("symbol").value = i; $("side").value = SETUPS[id].side; guard(suggest); scrollTo({ top: 0, behavior: "smooth" }); };
    li.append(btn);
    list.append(li);
  });
  if (!list.children.length) list.append(Object.assign(document.createElement("li"), { textContent: failed === ASSETS.length ? "تعذر جلب البيانات." : "لا أنماط الآن." }));
  if (failed) list.append(Object.assign(document.createElement("li"), { textContent: `تعذر فحص ${failed} من ${ASSETS.length} أصول.` }));
  $("scan").disabled = false;
}

const guard = (fn) => fn().catch((e) => say(`تعذر التنفيذ: ${e.message}`));

ASSETS.forEach(([name], i) => $("symbol").add(new Option(name, i)));
$("load").onclick = () => guard(suggest);
$("run").onclick = () => guard(run);
$("scan").onclick = () => guard(scan);
$("copy").onclick = () => navigator.clipboard.writeText($("ticket").textContent).then(() => say("نُسخت التذكرة."), () => say("تعذر النسخ؛ انسخها يدوياً."));
// تغيير الأصل أو الفريم أو الاتجاه يبطل الأسعار القديمة
for (const id of ["symbol", "tf", "side"]) $(id).onchange = () => { for (const k of ["entry", "stop", "target"]) $(k).value = ""; $("result").hidden = true; };
