import test from "node:test";
import assert from "node:assert/strict";
import { candleShapes } from "../assets/chart.mjs";

const k = (o, h, l, c) => ({ o, h, l, c });

test("candles split by direction and stay inside the box", () => {
  const s = candleShapes([k(1, 3, 0, 2), k(2, 4, 1, 1)], 100, 108, [2, 99]);
  assert.match(s.up, /^M25 /);
  assert.match(s.down, /^M75 /);
  assert.equal(s.lines, "M0 54H100"); // المستوى خارج المدى لا يُرسم
  const numbers = (s.up + s.down).match(/-?\d+(\.\d+)?/g).map(Number);
  assert.ok(numbers.every(Number.isFinite));
});

test("flat market does not divide by zero", () => {
  assert.ok(!/NaN|Infinity/.test(candleShapes([k(5, 5, 5, 5)], 10, 20).up));
});
