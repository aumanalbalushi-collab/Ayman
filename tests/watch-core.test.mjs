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
test("gold and crypto open XM and Exness first, then the exchanges; company stocks too", () => {
  const names = (a) => tradeLinks(a).map((l) => l.name);
  assert.deepEqual(names({ source: "binance", symbol: "BTCUSDT" }), ["XM · BTCUSD", "Exness · BTCUSD", "Binance", "OKX"]);
  assert.deepEqual(names({ source: "okx", symbol: "XAU-USDT-SWAP" }), ["XM · XAUUSD", "Exness · XAUUSD", "OKX"]);
  assert.deepEqual(names({ source: "yahoo", symbol: "AAPL" }), ["XM · AAPL", "Exness · AAPL"]);
});

import { goldLots, rankHits } from "../assets/watch-core.mjs";
test("tvUrl opens TradingView on the same timeframe", () => {
  assert.match(tvUrl({ source: "yahoo", symbol: "AAPL" }, "5m"), /symbol=AAPL&interval=5$/);
  assert.match(tvUrl({ source: "yahoo", symbol: "AAPL" }, "1d"), /interval=D$/);
});
test("hits that agree with the hourly trend come first, against it last", () => {
  const hits = [{ id: "a", side: "long", trend: "short" }, { id: "b", side: "long", trend: "neutral" }, { id: "c", side: "short", trend: "short" }];
  assert.deepEqual(rankHits(hits).map((h) => [h.id, h.fit]), [["c", "with"], ["b", "none"], ["a", "against"]]);
});
test("gold lots round down and admit when the smallest lot is too big", () => {
  assert.deepEqual(goldLots(25, 10), { lots: 0.25, loss: 250, tooBig: false });
  assert.deepEqual(goldLots(1.999, 10), { lots: 0.01, loss: 10, tooBig: false });
  assert.deepEqual(goldLots(0.4, 10), { lots: 0.01, loss: 10, tooBig: true });
});
test("news warning: near event blocks entry, same-day event is announced, otherwise silent", async () => {
  const { newsWarning } = await import("../assets/watch-core.mjs");
  const now = 1e12, ev = (min, impact = "high") => [{ title: "CPI", startsAt: now + min * 60000, impact }];
  assert.equal(newsWarning(ev(20), now).near, true);
  assert.equal(newsWarning(ev(-20), now).near, true);
  assert.equal(newsWarning(ev(300), now).near, false);
  assert.equal(newsWarning(ev(300), now).hours, 5);
  assert.equal(newsWarning(ev(-40), now), null);
  assert.equal(newsWarning(ev(2000), now), null);
  assert.equal(newsWarning(ev(20, "low"), now), null);
  assert.equal(newsWarning(undefined, now), null);
});

test("verdict agrees only when technical, schools and candle do not conflict and no news is near", async () => {
  const { verdict } = await import("../assets/watch-core.mjs");
  const base = { direction: "long", bulls: 4, bears: 0, patterns: [], news: null };
  assert.equal(verdict(base).side, "long");
  assert.equal(verdict({ ...base, bears: 4, bulls: 1, direction: "short" }).side, "short");
  assert.equal(verdict({ ...base, bulls: 2 }).side, null);
  assert.equal(verdict({ ...base, patterns: [{ bias: "short" }] }).side, null);
  assert.equal(verdict({ ...base, news: { near: true } }).side, null);
});

import { analysisLinks } from "../assets/watch-core.mjs";

test("analysis links match the asset type", () => {
  const urls = (a) => analysisLinks(a).map((l) => l.url).join(" ");
  assert.match(urls({ id: "JPM", group: "stocks", symbol: "JPM" }), /NYSE-JPM.*stocks\/jpm.*t=JPM/);
  assert.match(urls({ id: "SPY", group: "stocks", symbol: "SPY" }), /AMEX-SPY.*etf\/spy/);
  assert.match(urls({ id: "BTC", group: "crypto", symbol: "BTCUSDT" }), /BINANCE-BTCUSDT.*coins\/bitcoin/);
  assert.equal(analysisLinks({ id: "XAU", group: "gold", symbol: "XAU-USDT-SWAP" }).length, 2);
});
