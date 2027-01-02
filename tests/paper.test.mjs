import test from "node:test";
import assert from "node:assert/strict";
const { resolve, closeAt, summary } = await import("../assets/paper.mjs");

const t = { at: 100, side: "long", entry: 100, stop: 98, target: 104, cost: 0 };
const k = (at, o, h, l) => ({ t: at, o, h, l, c: o });
test("candles before the entry are ignored; target wins, stop loses, both = loss", () => {
  assert.equal(resolve(t, [k(50, 100, 200, 1), k(160, 100, 101, 99)]), null);
  assert.equal(resolve(t, [k(160, 100, 104, 99)]).r, 2);
  assert.equal(resolve(t, [k(160, 100, 101, 98)]).r, -1);
  assert.equal(resolve(t, [k(160, 100, 105, 97)]).r, -1);
  assert.equal(resolve({ ...t, side: "short", stop: 102, target: 96 }, [k(160, 100, 101, 95)]).r, 2);
});
test("gap beyond the stop costs more than 1R; spread is subtracted", () => {
  assert.equal(resolve(t, [k(160, 96, 97, 95)]).r, -2);
  assert.equal(resolve({ ...t, cost: 0.001 }, [k(160, 100, 104, 99)]).r, 1.95);
});
test("manual close uses the current price", () => {
  assert.equal(closeAt(t, 101).r, 0.5);
});
test("summary counts closed trades and names the worst group only with 5 or more", () => {
  const done = (id, r) => ({ id, tf: "5m", at: new Date(2027, 0, 1, 9).getTime(), r });
  const s = summary([...Array(5).fill(done("XAU", -1)), done("BTC", 2), { id: "ETH", tf: "5m", at: 0 }]);
  assert.equal(s.count, 6);
  assert.equal(s.wins, 1);
  assert.equal(s.per100, -300);
  assert.equal(s.worst.asset.key, "XAU");
  assert.equal(summary([done("BTC", -1)]).worst.asset, null);
});
test("today's result adds only trades closed today", async () => {
  const { todayR } = await import("../assets/paper.mjs");
  const now = new Date(2027, 0, 5, 15).getTime(), yesterday = now - 864e5;
  assert.equal(todayR([{ r: -1, closed: now - 6e4 }, { r: -2, closed: now - 36e5 }, { r: -1, closed: yesterday }, { at: now }], now), -3);
});

import { blockers } from "../assets/paper.mjs";

test("pre-trade rules say why not to enter", () => {
  const plan = { side: "long", entry: 100, stop: 99, target: 102 };
  assert.deepEqual(blockers(plan, null, "long"), []);
  assert.equal(blockers({ ...plan, target: 101 }, { near: true, title: "CPI" }, "short").length, 3);
  assert.deepEqual(blockers(plan, { near: false, title: "CPI" }, "neutral"), []);
});

test("no paper trade while the market is shut", async () => {
  const { marketShut } = await import("../assets/paper.mjs");
  const saturday = Date.UTC(2027, 0, 2, 12), monday = Date.UTC(2027, 0, 4, 12);
  const fresh = (now) => ({ price: 1, at: now });
  assert.equal(marketShut({ group: "gold" }, fresh(saturday), saturday), true);
  assert.equal(marketShut({ group: "gold" }, fresh(monday), monday), false);
  assert.equal(marketShut({ group: "stocks" }, { price: 1, at: monday - 3600000 }, monday), true);
  assert.equal(marketShut({ group: "crypto" }, fresh(saturday), saturday), false);
  assert.equal(marketShut({ group: "crypto" }, { price: 1, at: monday, stale: 1 }, monday), true);
});

test("restore merges a backup without losing what is on the phone", async () => {
  const { backupText, restoreData } = await import("../assets/backup.mjs");
  const t = (at, extra) => ({ id: "XAU", at, side: "long", entry: 10, stop: 9, target: 12, ...extra });
  const file = backupText([t(1, { r: 2 }), t(2)], ["BTC"], 500);
  const out = restoreData(file, [t(2, { r: -1 }), t(3)], ["XAU"]);
  assert.deepEqual(out.trades.map((x) => x.at), [1, 2, 3]);
  assert.equal(out.trades[1].r, -1); // ما على الجهاز يبقى
  assert.deepEqual(out.favs, ["XAU", "BTC"]);
  assert.equal(out.capital, 500);
  assert.equal(out.added, 1);
  for (const bad of ["x", "{}", '{"app":"abu-alina","trades":5}']) assert.throws(() => restoreData(bad, [], []), /ليس نسخة/);
  assert.equal(restoreData('{"app":"abu-alina","trades":[null,{"at":"x"}],"favs":[3]}', [], []).trades.length, 0);
});
