import test from "node:test";
import assert from "node:assert/strict";
import { rankHot, briefText } from "../assets/today.mjs";

const r = (direction, score) => ({ direction, score });

test("hot markets need three agreeing frames and rank by strength", () => {
  const hot = rankHot([
    { id: "A", reads: [r("long", 40), r("long", 60), r("long", 50), r("neutral", 0)] },
    { id: "B", reads: [r("short", -80), r("short", -90), r("short", -88), r("short", -94)] },
    { id: "C", reads: [r("long", 90), r("long", 90), r("short", -90), null] },
  ]);
  assert.deepEqual(hot.map((h) => [h.id, h.side, h.frames, h.strength]), [["B", "short", 4, 8.8], ["A", "long", 3, 5]]);
});

test("brief states only what it was given", () => {
  const t = briefText({ name: "Gold", price: "100", change: -1.5, rsi: 42.9, macd: -0.2, prevHigh: 110, prevLow: 90, last: 95, direction: "short" });
  assert.match(t, /Gold/);
  assert.match(t, /1\.50%/);
  assert.match(t, /داخل نطاق الجلسة السابقة/);
  assert.match(t, /RSI عند 43/);
  assert.match(t, /هابط/);
  assert.doesNotMatch(briefText({ name: "X", price: "1", direction: "neutral" }), /undefined|NaN|RSI|نطاق/);
});
