import test from "node:test";
import assert from "node:assert/strict";
import { filterAssets, toggleFav, sortByFav, changePct, linePath } from "../assets/watch-core.mjs";
const A = [{ id: "BTC", name: "بيتكوين", group: "crypto" }, { id: "AAPL", name: "آبل", group: "stocks" }];
test("filter by Arabic name, symbol and group", () => {
  assert.deepEqual(filterAssets(A, "آبل").map((a) => a.id), ["AAPL"]);
  assert.deepEqual(filterAssets(A, "ابل").map((a) => a.id), ["AAPL"]);
  assert.deepEqual(filterAssets(A, " btc ").map((a) => a.id), ["BTC"]);
  assert.deepEqual(filterAssets(A, "", "stocks").map((a) => a.id), ["AAPL"]);
});
test("toggleFav adds then removes without mutating", () => {
  const f = ["BTC"];
  assert.deepEqual(toggleFav(f, "AAPL"), ["BTC", "AAPL"]);
  assert.deepEqual(toggleFav(f, "BTC"), []);
  assert.deepEqual(f, ["BTC"]);
});
test("favorites come first, order otherwise kept", () => assert.deepEqual(sortByFav(A, ["AAPL"]).map((a) => a.id), ["AAPL", "BTC"]));
test("changePct against the previous candle", () => {
  assert.equal(changePct([{ c: 100 }, { c: 110 }]), 10);
  assert.equal(changePct([{ c: 100 }]), null);
});
test("linePath spans the box and survives a flat series", () => {
  assert.equal(linePath([1, 2], 100, 50), "M0.0 50.0L100.0 0.0");
  assert.equal(linePath([3, 3], 100, 50), "M0.0 25.0L100.0 25.0");
});
