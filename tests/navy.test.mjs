import test from "node:test";
import assert from "node:assert/strict";
import { navy } from "../navy.mjs";

const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
const colors = (css) => css.match(/#[0-9a-f]{6}/gi);

test("light surfaces turn dark and dark text turns light", () => {
  const [bg, fg] = colors(navy(".a{background:#ffffff;color:#10231a}"));
  assert.ok(lum(bg) < 0.25 && lum(fg) > 0.75);
});

test("up and down colors keep their meaning", () => {
  const [g, r] = colors(navy(":root{--green:#087a4b;--red:#c81e2b}"));
  assert.ok(parseInt(g.slice(3, 5), 16) > parseInt(g.slice(1, 3), 16), g);
  assert.ok(parseInt(r.slice(1, 3), 16) > parseInt(r.slice(3, 5), 16), r);
});

test("white text on buttons and shadows stay", () => {
  assert.equal(navy(".b{color:#fff;box-shadow:0 0 2px rgba(0,0,0,.4)}"), ".b{color:#ffffff;box-shadow:0 0 2px rgba(0,0,0,.4)}");
});

test("selectors that look like hex are untouched", () => {
  assert.equal(navy("#add{margin:0}#bad:hover{gap:1px}"), "#add{margin:0}#bad:hover{gap:1px}");
});

test("variables with digits and headings using a dark brand variable are converted", () => {
  const out = navy(":root{--ink-2:#365244;--surface-2:#f4f8f2}h2{color:var(--emerald-deep)}");
  const [fg, bg] = colors(out);
  assert.ok(lum(fg) > 0.6 && lum(bg) < 0.25);
  assert.match(out, /h2\{color:var\(--text\)\}/);
});

test("colors with alpha are converted, faint overlays stay", () => {
  const out = navy(".tabs{background:#eef2ece6}.o{background:#ffffff17}");
  assert.ok(lum(colors(out)[0]) < 0.25);
  assert.match(out, /e6}/);
  assert.match(out, /#ffffff17/);
});
