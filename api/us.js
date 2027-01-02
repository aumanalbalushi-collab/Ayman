// أسهم أمريكية إضافية من Yahoo Finance، بنفس شكل رد /api/market. قائمة مغلقة، بلا مفتاح.
const SYMBOLS = new Set(["AMD", "NFLX", "AVGO", "PLTR", "INTC", "COIN", "JPM", "V", "DIS", "BA", "GC=F"]);
const RANGES = new Set(["5d", "1mo", "6mo", "1y"]);
const INTERVALS = new Set(["1m", "5m", "15m", "30m", "60m", "1d"]);

export function parse(json) {
  const r = json?.chart?.result?.[0], q = r?.indicators?.quote?.[0];
  if (!r || !q) return null;
  const candles = (r.timestamp ?? [])
    .map((t, i) => ({ t: t * 1000, o: q.open[i], h: q.high[i], l: q.low[i], c: q.close[i], v: q.volume[i] ?? 0 }))
    .filter((k) => [k.o, k.h, k.l, k.c].every((x) => x > 0));
  return { candles, meta: { regularMarketPrice: r.meta.regularMarketPrice, regularMarketTime: r.meta.regularMarketTime } };
}

const yahoo = async (symbol, range, interval) => {
  const r = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=${interval}`, {
    headers: { "user-agent": "Mozilla/5.0 (compatible; TradingRoom/1.0)" },
    signal: AbortSignal.timeout(9000),
  });
  if (!r.ok) throw new Error(String(r.status));
  return parse(await r.json());
};

export default async function handler(req, res) {
  const { symbol, range = "1mo", interval = "60m" } = req.query;
  if (!SYMBOLS.has(symbol) || !RANGES.has(range) || !INTERVALS.has(interval)) return res.status(400).json({ error: "bad request" });
  try {
    // ياهو يرجع «5d» فارغة لعقود الذهب، فنطلب شهراً (الدقيقة لا تقبل أكثر من 5 أيام)
    const span = symbol === "GC=F" && range === "5d" && interval !== "1m" ? "1mo" : range;
    const [data, daily] = await Promise.all([yahoo(symbol, span, interval), yahoo(symbol, "1mo", "1d")]);
    const prev = daily?.candles.at(-2)?.c;
    if (!data) throw new Error("empty");
    if (prev) data.meta.regularMarketChangePercent = (data.meta.regularMarketPrice / prev - 1) * 100;
    res.setHeader("cache-control", "s-maxage=10, stale-while-revalidate=30");
    return res.status(200).json(data);
  } catch {
    return res.status(502).json({ error: "upstream" });
  }
}
