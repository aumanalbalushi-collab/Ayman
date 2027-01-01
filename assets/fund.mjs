// قسم «التحليل الأساسي» المطوي في صفحة الأصل. يُجلب عند فتحه فقط.
const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text ?? "", className: cls ?? "" });
const COIN = { BTC: "bitcoin", ETH: "ethereum" };
const FUNDS = new Set(["SPY", "QQQ", "DIA"]);

export const big = (v) => {
  const [div, unit] = Math.abs(v) >= 1e12 ? [1e12, " تريليون"] : Math.abs(v) >= 1e9 ? [1e9, " مليار"] : Math.abs(v) >= 1e6 ? [1e6, " مليون"] : [1, ""];
  return `${+(v / div).toFixed(2)}${unit}`;
};
export const growth = (now, before) => (before > 0 ? `${now >= before ? "+" : ""}${(((now - before) / before) * 100).toFixed(1)}%` : "");

async function getJSON(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

async function stock(asset, price) {
  const d = await getJSON(`/api/fund?symbol=${asset.symbol}`);
  const line = (label, [now, before], money = true) => now && `${label}: ${money ? `${big(now.val)}$` : `${now.val}$`}${before && growth(now.val, before.val) ? ` (${growth(now.val, before.val)} عن السنة السابقة)` : ""}`;
  const eps = d.eps[0]?.val;
  const lines = [
    line("الإيرادات السنوية", d.revenue), line("صافي الربح", d.income), line("ربحية السهم", d.eps, false),
    eps > 0 && price > 0 && `مكرر الربحية: ${(price / eps).toFixed(1)} (السعر الحالي ÷ ربحية آخر سنة)`,
  ].filter(Boolean);
  const end = (d.income[0] ?? d.revenue[0])?.end;
  if (!lines.length) throw new Error("empty");
  return { lines, source: `المصدر: ملفات الشركة لدى SEC الأمريكية، السنة المنتهية ${end}.` };
}

async function coin(asset) {
  const [c] = await getJSON(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${COIN[asset.id]}`);
  const lines = [
    `القيمة السوقية: ${big(c.market_cap)}$ (الترتيب ${c.market_cap_rank})`,
    `حجم التداول خلال 24 ساعة: ${big(c.total_volume)}$`,
    `العرض المتداول: ${big(c.circulating_supply)}${c.max_supply ? ` من أقصى ${big(c.max_supply)}` : " (بلا حد أقصى)"}`,
    `البعد عن أعلى سعر تاريخي: ${c.ath_change_percentage.toFixed(1)}%`,
  ];
  return { lines, source: "المصدر: CoinGecko." };
}

// يعيد القسم المطوي، أو null للأصول التي لا أساسيات لها (الذهب وصناديق المؤشرات)
export function fundamentals(asset, price) {
  const load = asset.group === "stocks" && !FUNDS.has(asset.symbol) ? stock : COIN[asset.id] ? coin : null;
  if (!load) return null;
  const box = el("details"), body = el("div", "", "note");
  box.append(el("summary", "التحليل الأساسي"), body);
  let loaded = false;
  box.addEventListener("toggle", async () => {
    if (!box.open || loaded) return;
    loaded = true;
    body.textContent = "جارٍ التحميل…";
    try {
      const { lines, source } = await load(asset, price);
      const list = el("ul");
      list.append(...lines.map((t) => el("li", t)));
      body.replaceChildren(list, el("p", source));
    } catch {
      loaded = false;
      body.textContent = "تعذر جلب البيانات الأساسية الآن.";
    }
  });
  return box;
}
