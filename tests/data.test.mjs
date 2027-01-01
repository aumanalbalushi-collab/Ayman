import test from "node:test";
import assert from "node:assert/strict";

const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
let up = () => false;
const calls = [];
const rows = Array.from({ length: 80 }, (_, i) => ({ t: Date.UTC(2026, 0, 1) + i * 864e5, o: 10, h: 11, l: 9, c: 10, v: 1 }));
globalThis.fetch = async (url) => {
  calls.push(url);
  if (!up(url)) throw new TypeError("Failed to fetch");
  const body = url.startsWith("/api/") ? { candles: rows }
    : url.includes("okx") ? { data: rows.map((r) => [r.t, r.o, r.h, r.l, r.c, r.v]).reverse() }
    : rows.map((r) => [r.t, r.o, r.h, r.l, r.c, r.v]);
  return { ok: true, json: async () => body };
};
const { ASSETS, candles } = await import("../assets/data.mjs");
const asset = (id) => ASSETS.find((a) => a.id === id);

test("crypto falls back to the next source, ending at our own server", async () => {
  up = (u) => u.startsWith("/api/");
  const c = await candles(asset("BTC"), "1d");
  assert.equal(c.length, 80);
  assert.equal(c.stale, undefined);
  assert.ok(calls.some((u) => u.includes("api.binance.com")) && calls.some((u) => u.includes("symbol=BTC-USD")));
});
test("when everything is down the last saved candles come back, marked stale", async () => {
  up = () => true;
  await candles(asset("XAU"), "1d");
  up = () => false;
  const later = Date.now() + 120000, real = Date.now;
  Date.now = () => later;
  try {
    const c = await candles(asset("XAU"), "1d");
    assert.equal(c.length, 80);
    assert.ok(c.stale > 0);
  } finally { Date.now = real; }
});
test("nothing saved: an Arabic error, not the browser's", async () => {
  up = () => false;
  await assert.rejects(candles(asset("ETH"), "1h"), /تعذر الوصول/);
});
test("gold falls back to the PAXG token and says so", async () => {
  mem.clear();
  up = (u) => u.includes("binance");
  const c = await candles(asset("XAU"), "4h");
  assert.match(c.note, /PAXG/);
  assert.ok(calls.some((u) => u.includes("symbol=PAXGUSDT")));
});
