import test from "node:test";
import assert from "node:assert/strict";
import handler, { parse } from "../api/us.js";
import { fourHours, ASSETS } from "../assets/data.mjs";
import { tradeLinks } from "../assets/watch-core.mjs";

const reply = () => ({ code: 0, body: null, setHeader() {}, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } });

test("parses yahoo candles and drops empty ones", () => {
  const out = parse({ chart: { result: [{ meta: { regularMarketPrice: 10, regularMarketTime: 5 }, timestamp: [1, 2], indicators: { quote: [{ open: [1, null], high: [2, null], low: [1, null], close: [2, null], volume: [7, null] }] } }] } });
  assert.deepEqual(out.candles, [{ t: 1000, o: 1, h: 2, l: 1, c: 2, v: 7 }]);
  assert.equal(parse({}), null);
});
test("only listed symbols are served", async () => {
  const res = reply();
  await handler({ query: { symbol: "../x" } }, res);
  assert.equal(res.code, 400);
});
test("four hour bars never cross a day", () => {
  const k = (t, c) => ({ t: Date.parse(t), o: c, h: c + 1, l: c - 1, c, v: 1 });
  const out = fourHours([1, 2, 3, 4, 5].map((n) => k(`2026-01-05T1${n}:30Z`, n)).concat(k("2026-01-06T14:30Z", 9)));
  assert.deepEqual(out.map((x) => [x.o, x.h, x.l, x.c, x.v]), [[1, 5, 0, 4, 4], [5, 6, 4, 5, 1], [9, 10, 8, 9, 1]]);
});
test("every extra stock is in the list; companies link to XM and Exness", () => {
  for (const id of ["AMD", "NFLX", "BA", "DIA"]) assert.ok(ASSETS.some((a) => a.id === id));
  assert.deepEqual(tradeLinks({ source: "yahoo", symbol: "AMD" }).map((l) => l.name), ["XM · AMD", "Exness · AMD"]);
  assert.deepEqual(tradeLinks({ source: "yahoo", symbol: "SPY" }), []);
});
