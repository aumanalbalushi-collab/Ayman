/* عدّاد مستخدمي التطبيق للمعلم فقط، بلا أسماء ولا بيانات شخصية، ومحفوظ في مخزن Blob الخاص بالمشروع.
   - كل فتحة للتطبيق ترسل {a:"hit", f:1 إن كانت أول فتحة لهذا الجهاز اليوم}.
   - العدّ يُجمع في الذاكرة ويُكتب كل ١٠ دقائق تقريبًا ليبقى ضمن حدود الخطة المجانية، فالأرقام تقريبية.
   - العرض لجهاز المعلم فقط: أول جهاز يضغط «سجّل هذا الجهاز» يأخذ مفتاحًا عشوائيًا يُحفظ عنده،
     ولا يُحفظ في الخادم إلا بصمته (sha256)، وبعدها لا يُقبل تسجيل جهاز آخر. */
const crypto = require("crypto");
const H = s => crypto.createHash("sha256").update(String(s)).digest("hex");
const TOK = () => process.env.BLOB_READ_WRITE_TOKEN || "";
function host() { const m = TOK().match(/^vercel_blob_rw_([A-Za-z0-9]+)_/); return m ? "https://" + m[1].toLowerCase() + ".public.blob.vercel-storage.com/" : null; }
const dir = () => "stats/" + H(TOK() + "|manhaj-stats").slice(0, 24) + "/";
/* تسجيل جهاز المعلم يبدأ من جديد: أي تسجيل قبل هذا الوقت يُلغى، فأول جهاز يسجّل بعده هو جهاز المعلم */
const RESET = "2026-12-27T09:43:55Z";
const SEED = { "2026-12-23": [80, 118], "2026-12-24": [43, 86] };       /* أرقام Vercel Analytics قبل تشغيل هذا العدّاد */
const day = (t) => new Date((t || Date.now()) + 4 * 36e5).toISOString().slice(0, 10);   /* يوم مسقط */
let P = {}, T = { n: 0, i: 0 }, last = Date.now();
async function get(name) { const h = host(); if (!h) return null; try { const r = await fetch(h + dir() + name + "?t=" + Date.now(), { cache: "no-store" }); return r.ok ? await r.json() : null; } catch (e) { return null; } }
async function save(name, obj) { const { put } = require("@vercel/blob"); await put(dir() + name, JSON.stringify(obj), { access: "public", addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 60, contentType: "application/json" }); }
async function flush() {
  if (!Object.keys(P).length && !T.n && !T.i) return; const add = P, t = T; P = {}; T = { n: 0, i: 0 }; last = Date.now();
  try {
    const all = (await get("all.json")) || { days: Object.assign({}, SEED) };
    for (const d in add) { const c = all.days[d] || [0, 0]; all.days[d] = [c[0] + add[d][0], c[1] + add[d][1]]; }
    all.dev = (all.dev || 0) + t.n; all.inst = (all.inst || 0) + t.i;
    await save("all.json", all);
  } catch (e) { T.n += t.n; T.i += t.i; for (const d in add) { const c = P[d] || [0, 0]; P[d] = [c[0] + add[d][0], c[1] + add[d][1]]; } }
}
function sum(days, from) { let v = 0, p = 0; for (const d in days) if (d >= from) { v += days[d][0]; p += days[d][1]; } return { visitors: v, pageviews: p }; }
const ok = (res, o, s) => { res.statusCode = s || 200; res.end(JSON.stringify(o)); };
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store"); res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method !== "POST") return ok(res, {}, 405);
  if (!host()) return ok(res, { e: "setup" }, 503);
  let body = ""; for await (const ch of req) { body += ch; if (body.length > 2000) break; }
  let b = {}; try { b = JSON.parse(body) || {}; } catch (e) {}
  if (b.a === "hit") {
    const d = day(), c = P[d] || [0, 0]; P[d] = [c[0] + (b.f ? 1 : 0), c[1] + 1]; if (b.n) T.n++; if (b.i) T.i++;
    if (Date.now() - last > 10 * 60000) await flush();
    return ok(res, { ok: 1 });
  }
  const o0 = await get("owner.json"), owner = o0 && o0.at && o0.at >= RESET ? o0 : null;
  if (b.a === "claim") {
    if (owner && owner.h) { await new Promise(r => setTimeout(r, 1200)); return ok(res, { e: "taken" }, 403); }
    const key = crypto.randomBytes(24).toString("hex");
    await save("owner.json", { h: H(key), at: new Date().toISOString() });
    return ok(res, { key });
  }
  if (!owner || !owner.h) return ok(res, { e: "unclaimed" }, 409);
  const x = Buffer.from(H(String(b.key || ""))), y = Buffer.from(owner.h);
  if (x.length !== y.length || !crypto.timingSafeEqual(x, y)) { await new Promise(r => setTimeout(r, 1200)); return ok(res, { e: "key" }, 403); }
  await flush();
  const all = (await get("all.json")) || { days: Object.assign({}, SEED) }, D = all.days, now = Date.now(), dd = 864e5;
  ok(res, { today: sum(D, day(now)), week: sum(D, day(now - 6 * dd)), month: sum(D, day(now - 29 * dd)), all: sum(D, "0"), dev: all.dev || 0, inst: all.inst || 0, since: "2026-12-23" });
};
