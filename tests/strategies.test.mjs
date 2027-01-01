import test from "node:test";
import assert from "node:assert/strict";
import { SIGNALS } from "../tools/strategies.mjs";
const flat = (n, v = 100) => Array(n).fill(v);
test("each rule fires on its own case and stays quiet on a flat market", () => {
  for (const f of Object.values(SIGNALS)) assert.equal(f(flat(60), 59), null);
  const up = [...flat(59), 110], down = [...flat(59), 90];
  assert.equal(SIGNALS.sma(up, 59), "long");
  assert.equal(SIGNALS.macd(down, 59), "short");
  assert.equal(SIGNALS.bollinger(down, 59), "long");
  assert.equal(SIGNALS.momentum(up, 59), "long");
  assert.equal(SIGNALS.meanrev(up, 59), "short");
  const alt = Array.from({ length: 59 }, (_, i) => 100 + (i % 2));
  assert.equal(SIGNALS.rsi([...alt, 70], 59), "long");
});
