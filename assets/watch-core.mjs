const norm = (s) => s.trim().toLowerCase().replace(/[أإآ]/g, "ا");
export const filterAssets = (list, query, group = "all") =>
  list.filter((a) => (group === "all" || a.group === group) && norm(`${a.id} ${a.name} ${a.ar ?? ""}`).includes(norm(query)));
export const toggleFav = (favs, id) => (favs.includes(id) ? favs.filter((f) => f !== id) : [...favs, id]);
export const sortByFav = (list, favs) => [...list].sort((a, b) => favs.includes(b.id) - favs.includes(a.id));
export const changePct = (c) => (c.length < 2 ? null : Math.round((c.at(-1).c / c.at(-2).c - 1) * 10000) / 100);
export function linePath(values, w, h) {
  const min = Math.min(...values), span = Math.max(...values) - min;
  return values
    .map((v, i) => `${i ? "L" : "M"}${((i / (values.length - 1)) * w).toFixed(1)} ${(span ? h - ((v - min) / span) * h : h / 2).toFixed(1)}`)
    .join("");
}

const TV_FRAME = { "1m": "1", "5m": "5", "15m": "15", "30m": "30", "1h": "60", "4h": "240", "1d": "D" };
// الصفقات الموافقة لاتجاه الساعة أولاً، والمعاكسة له آخراً
export function rankHits(hits) {
  const fit = (h) => (h.trend === h.side ? "with" : h.trend === "long" || h.trend === "short" ? "against" : "none");
  const order = { with: 0, none: 1, against: 2 };
  return hits.map((h) => ({ ...h, fit: fit(h) })).sort((a, b) => order[a.fit] - order[b.fit]);
}

export function tvUrl({ source, symbol }, tf) {
  const s = source === "binance" ? `BINANCE:${symbol}` : source === "okx" ? `OKX:${symbol.replace("-USDT-SWAP", "USDT.P")}` : symbol;
  return `https://www.tradingview.com/chart/?symbol=${encodeURIComponent(s)}${TV_FRAME[tf] ? `&interval=${TV_FRAME[tf]}` : ""}`;
}

export function aiPrompt(a, tfName, d) {
  return [
    `راجع معي ${a.name} (${a.id}) على فريم ${tfName}.`,
    `إغلاق ${d.date}: ${d.price} (${d.change}).`,
    `قراءة المحرك الفني: ${d.verdict}. الدعم: ${d.supports}. المقاومة: ${d.resistances}.`,
    `الأسباب: ${d.reasons.join("؛ ")}.`,
    "ناقش الرأي الذي ضد هذه القراءة، وما الذي يبطلها، والمخاطر. لا تفترض أسعاراً أحدث مما ذكرت.",
  ].join("\n");
}

// منصة الوسيط الرسمية؛ اسم الرمز قد يحمل لاحقة حسب نوع الحساب
const brokers = (symbol) => [
  { name: `XM · ${symbol}`, url: "https://mt5.xm.com/" },
  { name: `Exness · ${symbol}`, url: "https://www.exness.com/exness-terminal/" },
];

const FUNDS = new Set(["SPY", "QQQ", "DIA"]); // صناديق: رمزها عند الوسيط مختلف
export function tradeLinks({ source, symbol }) {
  if (source === "yahoo") return FUNDS.has(symbol) ? [] : brokers(symbol);
  if (source === "binance") {
    const pair = symbol.replace("USDT", "");
    return [
      ...brokers(`${pair}USD`),
      { name: "Binance", url: `https://www.binance.com/ar/trade/${pair}_USDT` },
      { name: "OKX", url: `https://www.okx.com/trade-spot/${pair.toLowerCase()}-usdt` },
    ];
  }
  return source === "okx" ? [...brokers("XAUUSD"), { name: "OKX", url: `https://www.okx.com/trade-swap/${symbol.toLowerCase()}` }] : [];
}

// مواقع تحليل مجانية: روابط فقط، بلا مفاتيح ولا ذكاء اصطناعي
const NYSE = new Set(["JPM", "V", "DIS", "BA"]), ARCA = new Set(["SPY", "DIA"]);
export function analysisLinks({ id, group, symbol }) {
  const exchange = NYSE.has(id) ? "NYSE" : ARCA.has(id) ? "AMEX" : "NASDAQ";
  const tv = group === "crypto" ? `BINANCE-${symbol}` : group === "gold" ? "XAUUSD" : `${exchange}-${id}`;
  const links = [{ name: "فني · TradingView", url: `https://www.tradingview.com/symbols/${tv}/technicals/` }];
  if (group === "stocks") {
    links.push({ name: "أساسي · StockAnalysis", url: `https://stockanalysis.com/${FUNDS.has(id) ? "etf" : "stocks"}/${id.toLowerCase()}/` });
    links.push({ name: "أساسي · Finviz", url: `https://finviz.com/quote.ashx?t=${id}` });
  } else if (group === "crypto") {
    links.push({ name: "أساسي · CoinGecko", url: `https://www.coingecko.com/en/coins/${id === "BTC" ? "bitcoin" : "ethereum"}` });
  }
  links.push({ name: "أخبار · ForexFactory", url: "https://www.forexfactory.com/calendar" });
  return links;
}

// عقد الذهب القياسي عند XM و Exness = 100 أونصة، وأصغر لوت 0.01 (أونصة واحدة)
export function goldLots(ounces, stopDistance) {
  const whole = Math.floor(ounces + 1e-9), lots = Math.max(whole, 1) / 100;
  return { lots, loss: Math.round(lots * 100 * stopDistance * 100) / 100, tooBig: whole < 1 };
}

// أقرب خبر قوي: near = خلال 30 دقيقة قبله أو بعده؛ وإلا يُعلن إن كان خلال 24 ساعة
export function newsWarning(events, now = Date.now()) {
  const next = (Array.isArray(events) ? events : [])
    .filter((e) => e.impact === "high" && e.startsAt >= now - 30 * 60000 && e.startsAt <= now + 24 * 36e5)
    .sort((a, b) => a.startsAt - b.startsAt)[0];
  if (!next) return null;
  const ms = next.startsAt - now;
  return { title: next.title, at: next.startsAt, near: ms <= 30 * 60000, hours: Math.round(ms / 36e5) };
}

// خلاصة مجمّعة: تتفق فقط إذا وافق الفني 4 مدارس على الأقل، دون شمعة معاكسة ولا خبر قريب
export function verdict({ direction, bulls, bears, patterns, news }) {
  const side = direction === "long" && bulls >= 4 ? "long" : direction === "short" && bears >= 4 ? "short" : null;
  const against = side && patterns.some((p) => p.bias !== "neutral" && p.bias !== side);
  const why = news?.near ? "خبر قوي قريب" : !side ? "الفني والمدارس غير متفقين" : against ? "الشمعة الأخيرة تعاكس" : null;
  return { side: why ? null : side, why };
}
