import test from "node:test";
import assert from "node:assert/strict";
const { annual } = await import("../api/fund.js");

const row = (start, end, val, filed = end, form = "10-K") => ({ start, end, val, filed, form });
test("keeps full-year 10-K figures, newest filing per period, across both revenue tags", () => {
  const years = annual([
    [row("2022-01-01", "2022-12-31", 10)],
    [row("2023-01-01", "2023-12-31", 20, "2024-02-01"), row("2023-01-01", "2023-12-31", 21, "2025-02-01"),
      row("2023-10-01", "2023-12-31", 6), row("2024-01-01", "2024-12-31", 30), row("2024-01-01", "2024-12-31", 99, "2025-01-01", "10-Q")],
  ]);
  assert.deepEqual(years.map((y) => [y.end, y.val]), [["2024-12-31", 30], ["2023-12-31", 21]]);
});
test("no data gives an empty list", () => {
  assert.deepEqual(annual([null, []]), []);
});
