import test from "node:test";
import assert from "node:assert/strict";
import { filterAssets, toggleFav, sortByFav, changePct, linePath } from "../assets/watch-core.mjs";
const A = [{ id: "BTC", name: "بيتكوين", group: "crypto" }, { id: "AAPL", name: "آبل", group: "stocks" }];
test("filter by Arabic name, symbol and group", () => {
  assert.deepEqual(filterAssets(A, "آبل").map((a) => a.id), ["AAPL"]);
  assert.deepEqual(filterAssets(A, "ابل").map((a) => a.id), ["AAPL"]);
  assert.deepEqual(filterAssets(A, " btc ").map((a) => a.id), ["BTC"]);
  assert.deepEqual(filterAssets(A, "", "stocks").map((a) => a.id), ["AAPL"]);
});
test("toggleFav adds then removes without mutating", () => {
  const f = ["BTC"];
  assert.deepEqual(toggleFav(f, "AAPL"), ["BTC", "AAPL"]);
  assert.deepEqual(toggleFav(f, "BTC"), []);
  assert.deepEqual(f, ["BTC"]);
});
test("favorites come first, order otherwise kept", () => assert.deepEqual(sortByFav(A, ["AAPL"]).map((a) => a.id), ["AAPL", "BTC"]));
test("changePct against the previous candle", () => {
  assert.equal(changePct([{ c: 100 }, { c: 110 }]), 10);
  assert.equal(changePct([{ c: 100 }]), null);
});
test("linePath spans the box and survives a flat series", () => {
  assert.equal(linePath([1, 2], 100, 50), "M0.0 50.0L100.0 0.0");
  assert.equal(linePath([3, 3], 100, 50), "M0.0 25.0L100.0 25.0");
});

import { tvUrl, aiPrompt } from "../assets/watch-core.mjs";
test("tvUrl maps exchange symbols, stocks stay as they are", () => {
  assert.equal(tvUrl({ source: "binance", symbol: "BTCUSDT" }), "https://www.tradingview.com/chart/?symbol=BINANCE%3ABTCUSDT");
  assert.equal(tvUrl({ source: "okx", symbol: "XAU-USDT-SWAP" }), "https://www.tradingview.com/chart/?symbol=OKX%3AXAUUSDT.P");
  assert.equal(tvUrl({ source: "yahoo", symbol: "AAPL" }), "https://www.tradingview.com/chart/?symbol=AAPL");
});
test("aiPrompt carries the numbers and asks for the other side", () => {
  const t = aiPrompt({ name: "آبل", id: "AAPL" }, "يومي", { price: "337.33", change: "-0.78%", date: "31 ديسمبر", verdict: "محايد", supports: "330", resistances: "345", reasons: ["RSI 50"] });
  for (const part of ["آبل (AAPL)", "يومي", "337.33", "-0.78%", "31 ديسمبر", "330", "345", "RSI 50", "ضد"]) assert.ok(t.includes(part), part);
});

import { tradeLinks } from "../assets/watch-core.mjs";
test("tradeLinks opens the same asset on the platform; none for stocks", () => {
  assert.deepEqual(tradeLinks({ source: "binance", symbol: "BTCUSDT" }).map((l) => l.url), ["https://www.binance.com/ar/trade/BTC_USDT", "https://www.okx.com/trade-spot/btc-usdt"]);
  assert.deepEqual(tradeLinks({ source: "okx", symbol: "XAU-USDT-SWAP" }).map((l) => l.url), ["https://www.okx.com/trade-swap/xau-usdt-swap"]);
  assert.deepEqual(tradeLinks({ source: "yahoo", symbol: "AAPL" }), []);
});
