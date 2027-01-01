import test from "node:test";
import assert from "node:assert/strict";

const { pickFrame, isFresh } = await import("../assets/frame.mjs");
const r = (direction, score) => ({ direction, score });

test("quick trades: the strongest of 5m/15m that agrees with the hour", () => {
  const out = pickFrame({ "5m": r("long", 80), "15m": r("long", 40), "1h": r("long", 30) });
  assert.equal(out.best.tf, "5m");
  assert.deepEqual(out.rows.map((x) => x.tf), ["5m", "15m", "1h", "4h", "1d"]);
});
test("a tie goes to 15 minutes", () => {
  assert.equal(pickFrame({ "5m": r("short", -50), "15m": r("short", -50), "1h": r("short", -50) }).best.tf, "15m");
});
test("no frame fits: say so instead of forcing one", () => {
  const out = pickFrame({ "5m": r("neutral", 5), "15m": r("long", 40), "1h": r("neutral", 0) });
  assert.equal(out.best, null);
  assert.deepEqual(out.rows.map((x) => x.why), ["neutral", "against", "neutral", "nodata", "nodata"]);
  assert.deepEqual(pickFrame({}).rows.map((x) => x.why), ["nodata", "nodata", "nodata", "nodata", "nodata"]);
});
test("the hour can be chosen when 4h agrees; 4h and daily are never the entry", () => {
  const out = pickFrame({ "15m": r("long", 20), "1h": r("short", -60), "4h": r("short", -90), "1d": r("short", -90) });
  assert.equal(out.best.tf, "1h");
  assert.equal(out.rows.at(-1).why, "slow");
});
test("old candles (closed market) are not fresh", () => {
  assert.equal(isFresh([{ t: 0 }], 300000, 600000), true);
  assert.equal(isFresh([{ t: 0 }], 300000, 172800000), false);
});
