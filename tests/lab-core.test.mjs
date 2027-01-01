import test from "node:test";
import assert from "node:assert/strict";
import { atr, suggestPlan, validatePlan, positionSize, riskCheck, simulate, scanSetup, replaySetup, ticketText, closedOnly } from "../assets/lab-core.mjs";

const bar = (o, h, l, c, t = 0) => ({ t, o, h, l, c });
const flat = (n, p = 100, w = 1) => Array.from({ length: n }, (_, i) => bar(p, p + w, p - w, p, i));

test("atr of constant range bars", () => assert.equal(atr(flat(30)), 2));
test("suggestPlan long and short", () => {
  assert.deepEqual(suggestPlan(flat(30), "long", 1, 2), { side: "long", entry: 100, stop: 98, target: 104 });
  assert.deepEqual(suggestPlan(flat(30), "short", 1, 2), { side: "short", entry: 100, stop: 102, target: 96 });
});
test("validatePlan rejects a stop on the wrong side", () => {
  assert.ok(validatePlan({ side: "long", entry: 100, stop: 101, target: 110 }));
  assert.ok(validatePlan({ side: "short", entry: 100, stop: 99, target: 90 }));
  assert.ok(validatePlan({ side: "long", entry: 100, stop: NaN, target: 110 }));
  assert.equal(validatePlan({ side: "long", entry: 100, stop: 99, target: 102 }), null);
});
test("positionSize risks the chosen percent", () => {
  const s = positionSize({ capital: 10000, riskPct: 1, entry: 100, stop: 95 });
  assert.equal(s.units, 20); assert.equal(s.maxLoss, 100); assert.equal(s.value, 2000);
});
test("positionSize is capped at capital (no leverage)", () => {
  const s = positionSize({ capital: 1000, riskPct: 2, entry: 100, stop: 99.9 });
  assert.equal(s.value, 1000); assert.equal(s.capped, true); assert.ok(s.maxLoss < 20);
});
test("riskCheck blocks risk, reward and daily limits", () => {
  const plan = { side: "long", entry: 100, stop: 95, target: 110 };
  assert.equal(riskCheck({ plan, riskPct: 1, lossesToday: 0, dailyLimitPct: 3 }).pass, true);
  assert.equal(riskCheck({ plan, riskPct: 5, lossesToday: 0, dailyLimitPct: 3 }).pass, false);
  assert.equal(riskCheck({ plan: { ...plan, target: 105 }, riskPct: 1, lossesToday: 0, dailyLimitPct: 3 }).pass, false);
  assert.equal(riskCheck({ plan, riskPct: 1, lossesToday: 2.5, dailyLimitPct: 3 }).pass, false);
});
test("simulate: flat market never reaches either level", () => {
  const r = simulate(flat(100, 100, 0.1), { side: "long", entry: 100, stop: 90, target: 110 }, { paths: 200, horizon: 10, seed: 1 });
  assert.equal(r.open, 1); assert.equal(r.target + r.stop, 0);
});
test("simulate: both levels in one bar counts as stop", () => {
  const r = simulate(flat(100, 100, 20), { side: "long", entry: 100, stop: 90, target: 110 }, { paths: 100, horizon: 5, seed: 1 });
  assert.equal(r.stop, 1);
});
test("simulate: steady uptrend hits target for long, stop for short", () => {
  const up = Array.from({ length: 100 }, (_, i) => { const o = 100 * 1.01 ** i; return bar(o, o * 1.01, o, o * 1.01, i); });
  const o = { paths: 100, horizon: 50, seed: 7 };
  assert.equal(simulate(up, { side: "long", entry: 100, stop: 95, target: 110 }, o).target, 1);
  assert.equal(simulate(up, { side: "short", entry: 100, stop: 105, target: 90 }, o).stop, 1);
});
test("simulate is repeatable with the same seed and needs enough bars", () => {
  const c = Array.from({ length: 80 }, (_, i) => { const p = 100 + Math.sin(i) * 3; return bar(p, p + 2, p - 2, p + Math.cos(i), i); });
  const plan = { side: "long", entry: 100, stop: 96, target: 108 };
  assert.deepEqual(simulate(c, plan, { paths: 500, seed: 3 }), simulate(c, plan, { paths: 500, seed: 3 }));
  assert.throws(() => simulate(flat(10), plan));
});
test("scanSetup finds breakout and quiet market", () => {
  assert.equal(scanSetup([...flat(30), bar(100, 106, 100, 105)]), "breakout");
  assert.equal(scanSetup(flat(31)), null);
  const down = Array.from({ length: 31 }, (_, i) => bar(200 - i, 201 - i, 199 - i, 199.5 - i, i));
  assert.ok(["breakdown", "oversold"].includes(scanSetup(down)));
});
test("replaySetup counts past signals without looking ahead", () => {
  const c = [...flat(30), bar(100, 106, 100, 105), bar(105, 130, 105, 125), ...flat(5, 125)];
  const r = replaySetup(c, "breakout", { stopAtr: 1, rr: 2, horizon: 10 });
  assert.equal(r.n, 1); assert.equal(r.target, 1); assert.equal(r.stop, 0);
});
test("closedOnly drops the still forming candle", () => {
  const c = [bar(1, 1, 1, 1, 0), bar(1, 1, 1, 1, 3600000)];
  assert.equal(closedOnly(c, 3600000, 3600000 + 10).length, 1);
});
test("ticketText lists every level and says it is not an order", () => {
  const t = ticketText({ symbol: "BTC", plan: { side: "long", entry: 100, stop: 95, target: 110 }, size: { units: 2, maxLoss: 10 } });
  for (const s of ["BTC", "100", "95", "110", "ليست أمراً"]) assert.ok(t.includes(s), s);
});
test("riskCheck tolerates price rounding on an exact 2R plan", () => {
  const plan = { side: "long", entry: 100.1234, stop: 98.7654, target: 102.8393 };
  assert.equal(riskCheck({ plan, riskPct: 1 }).pass, true);
});
