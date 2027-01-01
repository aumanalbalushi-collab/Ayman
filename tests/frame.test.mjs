import test from "node:test";
import assert from "node:assert/strict";

const { pickFrame, isFresh } = await import("../assets/frame.mjs");
const r = (direction, score) => ({ direction, score });

test("quick trades: the strongest of 5m/15m that agrees with the hour", () => {
  const out = pickFrame({ "5m": r("long", 80), "15m": r("long", 40), "1h": r("long", 30) });
  assert.equal(out.best.tf, "5m");
  assert.deepEqual(out.rows.map((x) => x.tf), ["1m", "5m", "15m", "30m", "1h", "4h", "1d"]);
});
test("a tie goes to 15 minutes", () => {
  assert.equal(pickFrame({ "5m": r("short", -50), "15m": r("short", -50), "1h": r("short", -50) }).best.tf, "15m");
});
test("no frame fits: say so instead of forcing one", () => {
  const out = pickFrame({ "5m": r("neutral", 5), "15m": r("long", 40), "1h": r("neutral", 0) });
  assert.equal(out.best, null);
  assert.deepEqual(out.rows.map((x) => x.why), ["nodata", "neutral", "against", "nodata", "neutral", "nodata", "nodata"]);
  assert.ok(pickFrame({}).rows.every((x) => x.why === "nodata"));
});
test("the hour can be chosen when 4h agrees; 4h and daily are never the entry", () => {
  const out = pickFrame({ "15m": r("long", 20), "1h": r("short", -60), "4h": r("short", -90), "1d": r("short", -90) });
  assert.equal(out.best.tf, "1h");
  assert.equal(out.rows.at(-1).why, "slow");
});
test("one minute is chosen only when nothing else fits", () => {
  assert.equal(pickFrame({ "1m": r("long", 90), "5m": r("long", 20), "15m": r("long", 20), "1h": r("long", 20) }).best.tf, "15m");
  assert.equal(pickFrame({ "1m": r("short", -90), "15m": r("short", -20), "1h": r("long", 20) }).best.tf, "1m");
});
test("old candles (closed market) are not fresh", () => {
  assert.equal(isFresh([{ t: 0 }], 300000, 600000), true);
  assert.equal(isFresh([{ t: 0 }], 300000, 172800000), false);
});
test("the helper states the past result of the chosen frame, and says when it was not tested", async () => {
  const { testedNote } = await import("../assets/frame.mjs");
  assert.match(testedNote("crypto", "5m"), /خسرت.*0\.10/);
  assert.match(testedNote("stocks", "15m"), /غير ثابت/);
  assert.match(testedNote("gold", "15m"), /لم تُختبر/);
  assert.match(testedNote("stocks", "1m"), /لم تُختبر/);
  assert.match(testedNote("stocks", "30m"), /قليلة/);
});
