import test from "node:test";
import assert from "node:assert/strict";
import { goldVerdict, goldClosed } from "../assets/gold-verdict.mjs";

const monday = Date.UTC(2027, 0, 4, 12); // الاثنين 12:00 UTC
const up = { h1: "long", h4: "long", d1: "neutral", now: monday };

test("agreeing frames inside the session give a side", () => {
  assert.equal(goldVerdict(up).side, "long");
});

test("every blocker says wait with its reason", () => {
  const cases = [
    [{ now: Date.UTC(2027, 0, 2, 12) }, /مغلق/],
    [{ news: { near: true, title: "CPI" } }, /CPI/],
    [{ now: Date.UTC(2027, 0, 4, 3) }, /السيولة/],
    [{ h4: null }, /تعذرت/],
    [{ h4: "short" }, /غير متفقين/],
    [{ d1: "short" }, /اليومي/],
  ];
  for (const [change, why] of cases) {
    const v = goldVerdict({ ...up, ...change });
    assert.equal(v.side, null);
    assert.match(v.why, why);
  }
});

test("weekend edges", () => {
  assert.equal(goldClosed(Date.UTC(2027, 0, 1, 22)), true); // الجمعة ليلاً
  assert.equal(goldClosed(Date.UTC(2027, 0, 3, 21)), true); // الأحد قبل الفتح
  assert.equal(goldClosed(Date.UTC(2027, 0, 3, 23)), false);
});
