// قواعد الدخول الست من HKUDS/AI-Trader (quant_backtest)، معكوسة للبيع أيضاً، بوقف 1.5 ATR وهدف ضعفه.
// التشغيل: node tools/strategies.mjs <مجلد-البيانات>
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { atr } from "../assets/lab-core.mjs";
import { trade } from "./backtest.mjs";

const mean = (p, i, n) => { let s = 0; for (let j = i - n + 1; j <= i; j++) s += p[j]; return s / n; };
const cross = (a0, b0, a1, b1) => (a0 <= b0 && a1 > b1 ? "long" : a0 >= b0 && a1 < b1 ? "short" : null);
const rsi = (p, i) => {
  let up = 0, down = 0;
  for (let j = i - 13; j <= i; j++) { const d = p[j] - p[j - 1]; if (d > 0) up += d; else down -= d; }
  return up + down === 0 ? 50 : (100 * up) / (up + down);
};
const emaSeries = (p, n) => { const k = 2 / (n + 1); let e = p[0]; return p.map((v) => (e += k * (v - e))); };
const macdCache = new WeakMap();
const macd = (p) => {
  if (!macdCache.has(p)) {
    const slow = emaSeries(p, 26), line = emaSeries(p, 12).map((v, i) => v - slow[i]);
    macdCache.set(p, [line, emaSeries(line, 9)]);
  }
  return macdCache.get(p);
};
const band = (p, i) => { const m = mean(p, i, 20); let v = 0; for (let j = i - 19; j <= i; j++) v += (p[j] - m) ** 2; const s = 2 * Math.sqrt(v / 20); return [m - s, m + s]; };

// p = أسعار الإغلاق، i = آخر شمعة مغلقة
export const SIGNALS = {
  sma: (p, i) => cross(mean(p, i - 1, 10), mean(p, i - 1, 30), mean(p, i, 10), mean(p, i, 30)),
  rsi: (p, i) => { const a = rsi(p, i - 1), b = rsi(p, i); return a >= 30 && b < 30 ? "long" : a <= 70 && b > 70 ? "short" : null; },
  macd: (p, i) => { const [l, s] = macd(p); return cross(l[i - 1], s[i - 1], l[i], s[i]); },
  bollinger: (p, i) => { const [lo, hi] = band(p, i), [lo0, hi0] = band(p, i - 1); return p[i - 1] >= lo0 && p[i] < lo ? "long" : p[i - 1] <= hi0 && p[i] > hi ? "short" : null; },
  momentum: (p, i) => { const r = (p[i] / p[i - 20] - 1) * 100; return r > 5 ? "long" : r < -5 ? "short" : null; },
  meanrev: (p, i) => { const d = (p[i] / mean(p, i, 20) - 1) * 100; return d < -5 ? "long" : d > 5 ? "short" : null; },
};

function run(c, signal, cost) {
  const p = c.map((k) => k.c), out = [];
  for (let i = 40; i < c.length - 48; i++) {
    const side = signal(p, i - 1); // الإشارة من شمعة مغلقة، والدخول عند افتتاح التالية
    if (!side) continue;
    const risk = atr(c.slice(i - 15, i)) * 1.5;
    if (!(risk > 0)) continue;
    out.push({ r: trade(c, i, side, risk, cost), gross: trade(c, i, side, risk, 0), at: c[i].t });
    const d = side === "long" ? 1 : -1, stop = c[i].o - d * risk, target = c[i].o + d * risk * 2;
    let j = i;
    while (j < i + 47 && !(d > 0 ? c[j].l <= stop || c[j].h >= target : c[j].h >= stop || c[j].l <= target)) j++;
    i = j; // لا صفقات متداخلة
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2];
  const GROUPS = { crypto: { ids: ["BTC-USD", "ETH-USD"], cost: 0.0006 }, stocks: { ids: "AAPL MSFT NVDA TSLA AMZN GOOGL META AMD NFLX AVGO PLTR INTC COIN JPM V DIS BA SPY QQQ DIA".split(" "), cost: 0.0004 } };
  for (const [group, { ids, cost }] of Object.entries(GROUPS))
    for (const tf of ["5m", "15m", "60m"]) {
      const data = ids.filter((id) => existsSync(`${dir}/${id}.${tf}.json`))
        .map((id) => JSON.parse(readFileSync(`${dir}/${id}.${tf}.json`)).candles.filter((k) => [k.o, k.h, k.l, k.c].every((v) => v > 0)));
      const times = data.flatMap((c) => c.map((k) => k.t)).sort((a, b) => a - b);
      const cut = times[Math.floor(times.length * 0.6)]; // أول 60% للاختيار، وآخر 40% للتحقق
      for (const [name, signal] of Object.entries(SIGNALS)) {
        const t = data.flatMap((c) => run(c, signal, cost));
        const stat = (list, f = (x) => x.r) => (list.length ? +(list.reduce((s, x) => s + f(x), 0) / list.length).toFixed(3) : null);
        const a = t.filter((x) => x.at < cut), b = t.filter((x) => x.at >= cut);
        const pass = a.length >= 100 && b.length >= 100 && stat(a) > 0 && stat(b) > 0;
        console.log(group, tf, name.padEnd(9), "n", t.length, "net", stat(t), "gross", stat(t, (x) => x.gross), "first", stat(a), a.length, "check", stat(b), b.length, pass ? "PASS" : "");
      }
    }
}
