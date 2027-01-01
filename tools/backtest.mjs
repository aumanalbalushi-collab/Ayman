// اختبار قاعدة «اختر لي الفريم» على شموع سابقة. التشغيل: node tools/backtest.mjs <مجلد-البيانات>
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { analyzeTimeframe } from "../assets/analyst.mjs";
import { atr } from "../assets/lab-core.mjs";
import { fourHours } from "../assets/data.mjs";

// صفقة تبدأ عند افتتاح الشمعة i. النتيجة بوحدة R (المخاطرة = 1). cost = تكلفة الذهاب والإياب كنسبة من السعر.
export function trade(c, i, side, risk, cost, rr = 2, horizon = 48) {
  const d = side === "long" ? 1 : -1, entry = c[i].o, stop = entry - d * risk, target = entry + d * risk * rr;
  const fee = (cost * entry) / risk, end = Math.min(c.length, i + horizon);
  for (let j = i; j < end; j++) {
    // فجوة تتجاوز الوقف: الخروج عند الافتتاح، والخسارة أكبر من 1R
    if ((c[j].o - stop) * d < 0) return ((c[j].o - entry) * d) / risk - fee;
    if (d > 0 ? c[j].l <= stop : c[j].h >= stop) return -1 - fee;
    if (d > 0 ? c[j].h >= target : c[j].l <= target) return rr - fee;
  }
  return ((c[end - 1].c - entry) * d) / risk - fee;
}

export function closedBefore(c, span, now) {
  let lo = 0, hi = c.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (c[m].t + span <= now) lo = m + 1; else hi = m; }
  return lo;
}

const MS = { "5m": 3e5, "15m": 9e5, "30m": 18e5, "1h": 36e5, "4h": 144e5 };
const PAIRS = [["5m", "1h"], ["15m", "1h"], ["30m", "4h"], ["1h", "4h"]];
const HORIZON = 48;

function run(frames, tf, up, cost) {
  const c = frames[tf], high = frames[up], out = [], memo = new Map();
  const read = (n) => memo.get(n) ?? memo.set(n, analyzeTimeframe(high.slice(Math.max(0, n - 500), n)) ?? null).get(n);
  for (let i = 200; i < c.length - HORIZON; i++) { // فقط صفقات لها 48 شمعة كاملة بعدها
    const now = c[i - 1].t + MS[tf];
    const above = read(closedBefore(high, MS[up], now));
    if (!above || above.direction === "neutral") continue;
    const own = analyzeTimeframe(c.slice(Math.max(0, i - 500), i));
    if (!own || own.direction !== above.direction) continue;
    const risk = atr(c.slice(i - 15, i)) * 1.5;
    if (!(risk > 0)) continue;
    const other = own.direction === "long" ? "short" : "long";
    const r = trade(c, i, own.direction, risk, cost, 2, HORIZON);
    out.push({ r, gross: trade(c, i, own.direction, risk, 0, 2, HORIZON), flip: trade(c, i, other, risk, cost, 2, HORIZON), at: c[i].t, win: r > 0 });
    let j = i; // لا صفقات متداخلة: انتظر حتى تنتهي هذه
    const d = own.direction === "long" ? 1 : -1, stop = c[i].o - d * risk, target = c[i].o + d * risk * 2;
    while (j < i + HORIZON - 1 && !(d > 0 ? c[j].l <= stop || c[j].h >= target : c[j].h >= stop || c[j].l <= target)) j++;
    i = j;
  }
  return out;
}

const bucket4h = (c) => {
  const m = new Map();
  for (const k of c) {
    const t = k.t - (k.t % MS["4h"]), x = m.get(t);
    if (!x) m.set(t, { ...k, t }); else Object.assign(x, { h: Math.max(x.h, k.h), l: Math.min(x.l, k.l), c: k.c });
  }
  return [...m.values()];
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2];
  // افتراض تكلفة الذهاب والإياب (سبريد وعمولة)
  const GROUPS = { crypto: { ids: ["BTC-USD", "ETH-USD"], cost: 0.0006 }, stocks: { ids: "AAPL MSFT NVDA TSLA AMZN GOOGL META AMD NFLX AVGO PLTR INTC COIN JPM V DIS BA SPY QQQ DIA".split(" "), cost: 0.0004 } };
  for (const [group, { ids, cost }] of Object.entries(GROUPS)) {
    const all = Object.fromEntries(PAIRS.map(([tf]) => [tf, []]));
    for (const id of ids) {
      const load = (i) => (existsSync(`${dir}/${id}.${i}.json`) ? JSON.parse(readFileSync(`${dir}/${id}.${i}.json`)).candles.filter((k) => [k.o, k.h, k.l, k.c].every((v) => v > 0)) : []);
      const frames = { "5m": load("5m"), "15m": load("15m"), "30m": load("30m"), "1h": load("60m") };
      frames["4h"] = group === "crypto" ? bucket4h(frames["1h"]) : fourHours(frames["1h"]);
      for (const [tf, up] of PAIRS) all[tf].push(...run(frames, tf, up, cost));
    }
    for (const [tf] of PAIRS) {
      const t = all[tf], n = t.length, avg = (f) => t.reduce((s, x) => s + f(x), 0) / n;
      if (!n) { console.log(group, tf, "no trades"); continue; }
      const mean = avg((x) => x.r), se = Math.sqrt(avg((x) => (x.r - mean) ** 2) / n);
      const days = new Set(t.map((x) => new Date(x.at).toISOString().slice(0, 10))).size;
      const sorted = t.map((x) => x.at).sort((a, b) => a - b), mid = sorted[n >> 1];
      const half = (f) => { const h = t.filter(f); return +(h.reduce((s, x) => s + x.r, 0) / h.length).toFixed(3); };
      console.log(group, tf, JSON.stringify({ firstHalfR: half((x) => x.at < mid), secondHalfR: half((x) => x.at >= mid), trades: n, days, winPct: +(100 * avg((x) => +x.win)).toFixed(1), netR: +mean.toFixed(3), grossR: +avg((x) => x.gross).toFixed(3), oppositeR: +avg((x) => x.flip).toFixed(3), se: +se.toFixed(3) }));
    }
  }
}
