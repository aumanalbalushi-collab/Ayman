import test from "node:test";
import assert from "node:assert/strict";
import { chartModel } from "../assets/chart.mjs";

const k = (o, h, l, c) => ({ o, h, l, c });
const flat = Array.from({ length: 20 }, () => k(100, 101, 99, 100));

test("trend follows the slope of the closes", () => {
  const rise = Array.from({ length: 20 }, (_, i) => k(100 + i, 101 + i, 99 + i, 100 + i));
  assert.equal(chartModel(rise).trend.dir, "up");
  assert.equal(chartModel([...rise].reverse()).trend.dir, "down");
  assert.equal(chartModel(flat).trend.dir, "side");
});

test("zones surround each level and widen the price range to show them", () => {
  const m = chartModel(flat, { supports: [98.4], resistances: [101.6] });
  assert.deepEqual(m.zones.map((z) => [z.kind, z.level]), [["res", 101.6], ["sup", 98.4]]);
  assert.ok(m.zones.every((z) => z.lo < z.level && z.hi > z.level));
  assert.ok(m.top >= 101.6 && m.bottom <= 98.4);
});

test("a bounce is a touch of the zone that closes away from it", () => {
  const candles = [...flat, k(96, 98, 95, 97.5), k(104, 106, 103, 103.5), k(96, 96.5, 95, 95.2)];
  const m = chartModel(candles, { supports: [95], resistances: [106] });
  assert.deepEqual(m.bounces, [{ i: 20, kind: "sup" }, { i: 21, kind: "res" }]);
});

test("flat zero-range market stays finite", () => {
  const m = chartModel([k(5, 5, 5, 5), k(5, 5, 5, 5)]);
  assert.ok([m.top, m.bottom, m.trend.from, m.trend.to].every(Number.isFinite) && m.top > m.bottom);
});

test("a far level keeps its value but does not squash the candles", () => {
  const m = chartModel(flat, { supports: [99, 60], resistances: [101] });
  assert.deepEqual(m.zones.map((z) => z.show), [true, true, false]);
  assert.ok(m.bottom > 97);
});
