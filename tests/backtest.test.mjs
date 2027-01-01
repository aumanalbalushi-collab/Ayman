import test from "node:test";
import assert from "node:assert/strict";
import { trade, closedBefore } from "../tools/backtest.mjs";

const k = (o, h, l, c) => ({ o, h, l, c });
test("target gives +2R, stop gives -1R, both in one candle counts as stop", () => {
  assert.equal(trade([k(100, 104.5, 99.5, 104)], 0, "long", 2, 0), 2);
  assert.equal(trade([k(100, 101, 97, 98)], 0, "long", 2, 0), -1);
  assert.equal(trade([k(100, 105, 97, 100)], 0, "long", 2, 0), -1);
  assert.equal(trade([k(100, 100.5, 95, 96)], 0, "short", 2, 0), 2);
});
test("neither hit: exits at last close; cost is taken in R", () => {
  assert.equal(trade([k(100, 101, 99.5, 101)], 0, "long", 2, 0), 0.5);
  assert.equal(trade([k(100, 101, 99.5, 101)], 0, "long", 2, 0.001), 0.45);
});
test("a higher-frame candle counts only after it has closed", () => {
  const c = [{ t: 0 }, { t: 60 }, { t: 120 }];
  assert.equal(closedBefore(c, 60, 119), 1);
  assert.equal(closedBefore(c, 60, 120), 2);
});
test("a gap beyond the stop loses more than 1R", () => {
  assert.equal(trade([k(100, 100.5, 99.5, 100), k(95, 96, 94, 95)], 0, "long", 2, 0), -2.5);
});
