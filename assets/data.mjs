// مصادر الشموع المشتركة بين صفحة «أسواقي» والمختبر.
import { closedOnly } from "./lab-core.mjs";

const stock = (id, name, ar) => ({ id, name, ar, group: "stocks", source: "yahoo", symbol: id });
export const ASSETS = [
  { id: "BTC", name: "Bitcoin", ar: "بيتكوين", group: "crypto", source: "binance", symbol: "BTCUSDT" },
  { id: "ETH", name: "Ethereum", ar: "إيثيريوم", group: "crypto", source: "binance", symbol: "ETHUSDT" },
  { id: "XAU", name: "Gold", ar: "الذهب", group: "gold", source: "okx", symbol: "XAU-USDT-SWAP" },
  stock("AAPL", "Apple", "آبل"), stock("MSFT", "Microsoft", "مايكروسوفت"), stock("NVDA", "Nvidia", "إنفيديا"), stock("TSLA", "Tesla", "تسلا"),
  stock("AMZN", "Amazon", "أمازون"), stock("GOOGL", "Google", "قوقل"), stock("META", "Meta", "ميتا"),
  stock("AMD", "AMD", "اي ام دي"), stock("NFLX", "Netflix", "نتفلكس"), stock("AVGO", "Broadcom", "برودكوم"), stock("PLTR", "Palantir", "بالانتير"),
  stock("INTC", "Intel", "انتل"), stock("COIN", "Coinbase", "كوينبيس"), stock("JPM", "JPMorgan", "جي بي مورغان"), stock("V", "Visa", "فيزا"),
  stock("DIS", "Disney", "ديزني"), stock("BA", "Boeing", "بوينغ"),
  stock("SPY", "S&P 500", "مؤشر"), stock("QQQ", "Nasdaq 100", "مؤشر ناسداك"), stock("DIA", "Dow Jones", "مؤشر داو"),
];
export const MS = { "1m": 6e4, "5m": 3e5, "15m": 9e5, "30m": 18e5, "1h": 36e5, "4h": 144e5, "1d": 864e5 };

async function getJSON(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error(`المصدر رد بالخطأ ${r.status}`);
  return r.json();
}

const rows = (list) => list.map((r) => ({ t: +r[0], o: +r[1], h: +r[2], l: +r[3], c: +r[4], v: +r[5] }));
const binance = (host) => async (symbol, tf) => rows(await getJSON(`https://${host}/api/v3/klines?symbol=${symbol}&interval=${tf}&limit=1000`));
async function okx(symbol, tf) {
  const bar = { "1m": "1m", "5m": "5m", "15m": "15m", "30m": "30m", "1h": "1H", "4h": "4H", "1d": "1Dutc" }[tf];
  return rows((await getJSON(`https://www.okx.com/api/v5/market/candles?instId=${symbol}&bar=${bar}&limit=300`)).data).reverse();
}
// رموز يخدمها /api/us؛ البقية من /api/market
const EXTRA = new Set(["AMD", "NFLX", "AVGO", "PLTR", "INTC", "COIN", "JPM", "V", "DIS", "BA", "GC=F"]);
const path = (symbol) => (EXTRA.has(symbol) ? "/api/us?" : "/api/market?kind=chart&") + `symbol=${encodeURIComponent(symbol)}`;

// ياهو بلا فريم 4 ساعات: تُجمع كل 4 شموع ساعة من اليوم نفسه
export function fourHours(hourly) {
  const out = [];
  let day = "", n = 0;
  for (const k of hourly) {
    const d = new Date(k.t).toISOString().slice(0, 10), last = out.at(-1);
    if (d !== day || n === 4) { out.push({ ...k }); day = d; n = 1; continue; }
    Object.assign(last, { h: Math.max(last.h, k.h), l: Math.min(last.l, k.l), c: k.c, v: last.v + k.v });
    n++;
  }
  return out;
}

async function server(symbol, tf) { // خادم التطبيق نفسه (ياهو)
  const [range, interval] = { "1m": ["5d", "1m"], "5m": ["5d", "5m"], "15m": ["1mo", "15m"], "30m": ["1mo", "30m"], "1h": ["1mo", "60m"], "4h": ["6mo", "60m"], "1d": ["1y", "1d"] }[tf];
  const list = (await getJSON(`${path(symbol)}&range=${range}&interval=${interval}`)).candles;
  return tf === "4h" ? fourHours(list) : list;
}

const FUTURES = "مصدر بديل: عقود الذهب الآجلة، وسعرها يختلف قليلاً عن الفوري";

// مصادر كل أصل بالترتيب: إن تعطل أحدها جُرّب التالي.
function sources({ source, symbol }) {
  if (source === "binance") {
    const pair = symbol.replace("USDT", "");
    return [
      [binance("data-api.binance.vision"), symbol], [binance("api.binance.com"), symbol],
      [okx, `${pair}-USDT`], [server, `${pair}-USD`],
    ];
  }
  if (source !== "okx") return [[server, symbol]];
  // بديل الذهب رمز رقمي مغطى بالذهب، فسعره يختلف قليلاً ويُعلن ذلك
  const note = "مصدر بديل: رمز الذهب PAXG، وسعره يختلف قليلاً عن الذهب";
  return [[okx, symbol], [binance("data-api.binance.vision"), "PAXGUSDT", note], [server, "GC=F", FUTURES]];
}

const cache = new Map();
const disk = { // آخر بيانات ناجحة على الجهاز
  get(k) { try { return JSON.parse(localStorage.getItem(`candles:${k}`)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(`candles:${k}`, JSON.stringify(v)); } catch { /* ممتلئ أو محجوب */ } },
};

export async function candles(asset, tf) {
  const key = asset.symbol + tf, old = cache.get(key);
  if (old && Date.now() - old.at < 60000) return old.data;
  let failure = null;
  for (const [load, symbol, note] of sources(asset)) {
    try {
      const data = closedOnly((await load(symbol, tf)).filter((k) => [k.o, k.h, k.l, k.c].every((v) => v > 0)), MS[tf]);
      if (data.length < 50) throw new Error(`لا توجد بيانات كافية لـ ${asset.name}.`);
      if (note) data.note = note;
      cache.set(key, { at: Date.now(), data });
      disk.set(key, { at: Date.now(), data: data.slice(-300), note });
      return data;
    } catch (e) {
      failure = e;
    }
  }
  const saved = disk.get(key);
  // stale = وقت آخر جلب ناجح، وعلى الواجهة أن تعرضه
  if (saved?.data?.length >= 50) return Object.assign(saved.data, { stale: saved.at, note: saved.note });
  // رسائل المتصفح الإنجليزية لا تُعرض
  throw new Error(/[\u0600-\u06FF]/.test(failure?.message) ? failure.message : "تعذر الوصول إلى مصادر الأسعار؛ تأكد من الإنترنت وحاول بعد قليل.");
}

// ── السعر اللحظي ───────────────────────────────────────────────
const round2 = (v) => Math.round(v * 100) / 100;
const binanceQuote = async (symbol) => {
  const j = await getJSON(`https://data-api.binance.vision/api/v3/ticker/24hr?symbol=${symbol}`);
  return { price: +j.lastPrice, change: round2(+j.priceChangePercent), at: +j.closeTime };
};
const okxQuote = async (symbol) => {
  const d = (await getJSON(`https://www.okx.com/api/v5/market/ticker?instId=${symbol}`)).data[0];
  return { price: +d.last, change: round2((d.last / d.open24h - 1) * 100), at: +d.ts };
};
const serverQuote = async (symbol) => {
  const m = (await getJSON(`${path(symbol)}&range=1mo&interval=60m`)).meta;
  return { price: m.regularMarketPrice, change: round2(m.regularMarketChangePercent), at: m.regularMarketTime * 1000 };
};
function quoteSources({ source, symbol }) {
  if (source === "binance") {
    const pair = symbol.replace("USDT", "");
    return [[binanceQuote, symbol], [okxQuote, `${pair}-USDT`], [serverQuote, `${pair}-USD`]];
  }
  if (source === "okx") return [[okxQuote, symbol], [binanceQuote, "PAXGUSDT", "رمز الذهب PAXG"], [serverQuote, "GC=F", FUTURES]];
  return [[serverQuote, symbol]];
}
export async function quote(asset) {
  const key = `quote:${asset.symbol}`;
  for (const [load, symbol, note] of quoteSources(asset)) {
    try {
      const q = await load(symbol);
      if (!(q.price > 0)) continue;
      if (note) q.note = note;
      disk.set(key, { ...q, saved: Date.now() });
      return q;
    } catch { /* المصدر التالي */ }
  }
  const old = disk.get(key);
  if (old?.price > 0) return { ...old, stale: old.saved };
  throw new Error("تعذر جلب السعر اللحظي.");
}
