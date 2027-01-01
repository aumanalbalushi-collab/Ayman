// مصادر الشموع المشتركة بين صفحة «أسواقي» والمختبر.
import { closedOnly } from "./lab-core.mjs";

const stock = (id, name) => ({ id, name, group: "stocks", source: "yahoo", symbol: id });
export const ASSETS = [
  { id: "BTC", name: "بيتكوين", group: "crypto", source: "binance", symbol: "BTCUSDT" },
  { id: "ETH", name: "إيثيريوم", group: "crypto", source: "binance", symbol: "ETHUSDT" },
  { id: "XAU", name: "الذهب", group: "gold", source: "okx", symbol: "XAU-USDT-SWAP" },
  stock("AAPL", "آبل"), stock("MSFT", "مايكروسوفت"), stock("NVDA", "إنفيديا"), stock("TSLA", "تسلا"),
  stock("AMZN", "أمازون"), stock("GOOGL", "قوقل"), stock("META", "ميتا"),
  stock("SPY", "مؤشر S&P 500"), stock("QQQ", "مؤشر ناسداك 100"),
];
export const MS = { "1h": 36e5, "4h": 144e5, "1d": 864e5 };

async function getJSON(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error(`المصدر رد بالخطأ ${r.status}`);
  return r.json();
}

const cache = new Map();
export async function candles({ name, source, symbol }, tf) {
  const key = symbol + tf, old = cache.get(key);
  if (old && Date.now() - old.at < 60000) return old.data;
  let data;
  if (source === "binance") {
    const rows = await getJSON(`https://data-api.binance.vision/api/v3/klines?symbol=${symbol}&interval=${tf}&limit=1000`);
    data = rows.map((r) => ({ t: +r[0], o: +r[1], h: +r[2], l: +r[3], c: +r[4], v: +r[5] }));
  } else if (source === "okx") {
    const bar = { "1h": "1H", "4h": "4H", "1d": "1Dutc" }[tf];
    const j = await getJSON(`https://www.okx.com/api/v5/market/candles?instId=${symbol}&bar=${bar}&limit=300`);
    data = j.data.map((r) => ({ t: +r[0], o: +r[1], h: +r[2], l: +r[3], c: +r[4], v: +r[5] })).reverse();
  } else {
    if (tf === "4h") throw new Error("فريم 4 ساعات غير متاح للأسهم؛ اختر ساعة أو يومي.");
    const [range, interval] = tf === "1h" ? ["1mo", "60m"] : ["1y", "1d"];
    data = (await getJSON(`/api/market?kind=chart&symbol=${symbol}&range=${range}&interval=${interval}`)).candles;
  }
  data = closedOnly(data.filter((k) => [k.o, k.h, k.l, k.c].every((v) => v > 0)), MS[tf]);
  if (data.length < 50) throw new Error(`لا توجد بيانات كافية لـ ${name}.`);
  cache.set(key, { at: Date.now(), data });
  return data;
}
