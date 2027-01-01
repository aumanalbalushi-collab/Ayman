import test from "node:test";
import assert from "node:assert/strict";

const { pickFrame } = await import("../assets/frame.mjs");
const r = (direction, score) => ({ direction, score });

test("picks the strongest frame that agrees with the frame above it", () => {
  const out = pickFrame({ "5m": r("long", 80), "15m": r("long", 40), "1h": r("short", -30), "4h": r("short", -50) });
  assert.equal(out.best.tf, "1h");
  assert.equal(out.best.direction, "short");
  assert.deepEqual(out.rows.map((x) => x.why), ["against", "against", "ok"]);
});
test("a tie goes to 15 minutes; stocks use the daily when there is no 4h", () => {
  assert.equal(pickFrame({ "5m": r("long", 50), "15m": r("long", 50), "1h": r("long", 50), "1d": r("long", 60) }).best.tf, "15m");
});
test("no frame fits: say so instead of forcing one", () => {
  const out = pickFrame({ "5m": r("neutral", 5), "15m": r("long", 40), "1h": r("neutral", 0) });
  assert.equal(out.best, null);
  assert.deepEqual(out.rows.map((x) => x.why), ["neutral", "against", "neutral"]);
  assert.deepEqual(pickFrame({}).rows.map((x) => x.why), ["nodata", "nodata", "nodata"]);
});
