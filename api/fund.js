// التحليل الأساسي للأسهم من ملفات الشركات لدى هيئة الأوراق المالية الأمريكية (SEC). مجاني وبلا مفتاح.
const CIK = {
  AAPL: 320193, MSFT: 789019, NVDA: 1045810, TSLA: 1318605, AMZN: 1018724, GOOGL: 1652044, META: 1326801,
  AMD: 2488, NFLX: 1065280, AVGO: 1730168, PLTR: 1321655, INTC: 50863, COIN: 1679788, JPM: 19617, V: 1403161, DIS: 1744489, BA: 12927,
};
// الشركات تسمي الإيرادات بأكثر من وسم
const TAGS = {
  revenue: ["RevenueFromContractWithCustomerExcludingAssessedTax", "Revenues"],
  income: ["NetIncomeLoss"],
  eps: ["EarningsPerShareDiluted"],
};

// أحدث سنتين ماليتين كاملتين، وأحدث إيداع لكل فترة
export function annual(lists) {
  const byEnd = new Map();
  for (const r of lists.flatMap((l) => l ?? [])) {
    const days = (Date.parse(r.end) - Date.parse(r.start)) / 864e5;
    if (!r.form?.startsWith("10-K") || !(days > 330 && days < 400)) continue;
    const old = byEnd.get(r.end);
    if (!old || r.filed > old.filed) byEnd.set(r.end, r);
  }
  return [...byEnd.values()].sort((a, b) => b.end.localeCompare(a.end)).slice(0, 2);
}

async function concept(cik, tag) {
  const r = await fetch(`https://data.sec.gov/api/xbrl/companyconcept/CIK${String(cik).padStart(10, "0")}/us-gaap/${tag}.json`, {
    headers: { "user-agent": "trading-room-app/1.0 (educational)" },
    signal: AbortSignal.timeout(9000),
  });
  if (r.status === 404) return []; // الشركة لا تستخدم هذا الوسم
  if (!r.ok) throw new Error(String(r.status));
  return Object.values((await r.json()).units ?? {})[0] ?? [];
}

export default async function handler(req, res) {
  const cik = Object.hasOwn(CIK, req.query.symbol) ? CIK[req.query.symbol] : null;
  if (!cik) return res.status(400).json({ error: "bad request" });
  try {
    const out = {};
    for (const [key, tags] of Object.entries(TAGS)) out[key] = annual(await Promise.all(tags.map((t) => concept(cik, t)))).map(({ end, val }) => ({ end, val }));
    res.setHeader("cache-control", "public, s-maxage=86400, stale-while-revalidate=604800");
    res.status(200).json(out);
  } catch {
    res.status(502).json({ error: "source unavailable" });
  }
}
