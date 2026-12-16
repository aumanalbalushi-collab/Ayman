/* وسيط ملفات وزارة التعليم: يجيب من home.moe.gov.om فقط ملفات الكتب (مكتبة المناهج)
   وقوائم وملفات الامتحانات السابقة (زاويتي)، لتُعرض داخل التطبيق بلا واجهة موقع الوزارة.
   لا يقبل أي موقع أو مسار آخر. */
const HOST = "https://home.moe.gov.om/";
const PAGE = /^\/ar\/manaheg\/\d{1,6}\/file\/\d{1,6}$/;
const ZLIST = /^ar\/zawity\/\d{1,6}(\/page\/\d{1,4})?(\?(page|p)=\d{1,4})?$/;
const ZSHOW = /^ar\/zawity\/\d{1,6}\/show\/\d{1,7}$/;
const FILE = /^[A-Za-z0-9._-]{1,160}\.(pdf|mp3|m4a|wav|ogg)$/i;
const DIRS = { manaheg: "files/manaheg/", zawity: "files/zawity/", library: "images/library/file/" };
const UA = { "User-Agent": "Mozilla/5.0 (Linux; Android 14) manhaj-reader" };
const memo = new Map(), sizes = new Map();

/* سقف شهري ذاتي حتى لا يقترب التطبيق أبداً من حدود خطة Vercel المجانية:
   كل بايت يمر عبر الوسيط يُحسب (لا تخزين مؤقت في CDN للأجزاء)، والعدّاد في ملف Blob صغير.
   عند بلوغ السقف يرد الوسيط 429، والتطبيق يفتح رابط الوزارة تلقائياً حتى بداية الشهر. */
const CAP = 6e9;              /* ٦ غيغا شهرياً: نحو ٦٠٪ من نقل الأصل المسموح (١٠ غيغا) */
const FLUSH = 64 * 1048576;   /* يُكتب العدّاد كل ٦٤ ميغا تقريباً */
const CH = 262144;            /* حجم الجزء: ٢٥٦ كيلوبايت */
let U = { m: "", total: 0, pend: 0, readAt: 0 };
function month() { return new Date().toISOString().slice(0, 7); }
function blobHost() {
  const t = process.env.BLOB_READ_WRITE_TOKEN || "", m = t.match(/^vercel_blob_rw_([A-Za-z0-9]+)_/);
  return m ? "https://" + m[1].toLowerCase() + ".public.blob.vercel-storage.com/" : null;
}
async function readUsage(force) {
  const m = month();
  if (U.m !== m) U = { m: m, total: 0, pend: 0, readAt: 0 };
  if (!force && Date.now() - U.readAt < 30 * 60000) return;
  U.readAt = Date.now();
  const h = blobHost(); if (!h) return;
  try {
    const r = await fetch(h + "usage/" + m + ".json?t=" + Date.now());
    if (r.ok) { const j = await r.json(); if (j.bytes > U.total) U.total = j.bytes; }
  } catch (e) {}
}
async function flush() {
  if (!process.env.BLOB_READ_WRITE_TOKEN || !U.pend) return;
  try {
    const { put } = require("@vercel/blob");
    await readUsage(true);
    const bytes = U.total + U.pend;
    await put("usage/" + U.m + ".json", JSON.stringify({ bytes: bytes, cap: CAP, at: new Date().toISOString() }),
      { access: "public", addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 60, contentType: "application/json" });
    U.total = bytes; U.pend = 0;
  } catch (e) {}
}
function over() { return U.total + U.pend >= CAP; }
async function sizeOf(dir, f) {
  const k = dir + f;
  if (sizes.has(k)) return sizes.get(k);
  const r = await fetch(HOST + dir + f, { headers: Object.assign({ Range: "bytes=0-0" }, UA) });
  const cr = r.headers.get("content-range") || "", n = +(cr.split("/")[1] || r.headers.get("content-length") || 0);
  if (r.body) try { await r.body.cancel(); } catch (e) {}
  if (!n) throw new Error("size");
  sizes.set(k, n); return n;
}

function txt(h) {
  return String(h || "").replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'")
    .replace(/\s+/g, " ").trim();
}
async function getHtml(path) {
  const r = await fetch(HOST + path, { headers: UA, redirect: "follow" });
  if (!r.ok) throw new Error("page " + r.status);
  const t = (await r.text()).replace(/<!--[\s\S]*?-->/g, " ");
  const i = t.indexOf("<main");
  return i >= 0 ? t.slice(i) : t;
}
function json(res, o, age) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", age === 0 ? "no-store" : "public, s-maxage=" + (age || 21600) + ", max-age=3600");
  res.end(JSON.stringify(o));
}
async function zList(path) {
  const h = await getHtml(path);
  const title = txt((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1]);
  const crumbs = [], cats = [], items = [], pages = [], seen = {};
  const re = /<a\b([^>]*)href="([^"]+)"([^>]*)>([\s\S]*?)<\/a>/g;
  let m;
  while ((m = re.exec(h))) {
    const href = m[2].replace(/^\//, ""), inner = m[4], cls = m[1] + m[3];
    let k;
    if ((k = href.match(/^ar\/zawity\/(\d+)\/show\/(\d+)$/))) {
      if (seen[href]) continue; seen[href] = 1;
      const t = txt((inner.match(/<h3[^>]*>([\s\S]*?)<\/h3>/) || [])[1]) || txt(inner).replace(/\s*(تحميل|استماع)\s*\d+\s*مشاهدة\s*$/, "");
      items.push({ c: +k[1], id: +k[2], t: t, audio: /استماع/.test(txt(inner)) && !/<h3/.test(inner) });
    } else if ((k = href.match(/^ar\/zawity\/(\d+)$/))) {
      const t = txt(inner);
      if (/breadcrumb|text-white/.test(cls) || !/ملف|ملفات/.test(t)) { if (/text-white/.test(cls)) crumbs.push({ id: +k[1], t: t }); continue; }
      if (seen[href]) continue; seen[href] = 1;
      const n = (t.match(/(\d+)\s*ملف/) || [])[1];
      cats.push({ id: +k[1], t: t.replace(/\s*\d+\s*ملف.*$/, "").trim(), n: n ? +n : null });
    } else if (/^ar\/zawity\/\d+(\/page\/\d+|\?(page|p)=\d+)$/.test(href)) {
      if (!seen[href]) { seen[href] = 1; pages.push({ p: href, t: txt(inner) }); }
    }
  }
  return { title: title, crumbs: crumbs.filter(function (c) { return c.id; }), cats: cats, items: items, pages: pages };
}
async function zShow(path) {
  const h = await getHtml(path);
  const title = txt((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1]);
  const files = [], seen = {};
  const re = /href="\/?files\/zawity\/([A-Za-z0-9._-]+\.(pdf|mp3|m4a|wav|ogg))"/gi;
  let m;
  while ((m = re.exec(h))) {
    if (seen[m[1]]) continue; seen[m[1]] = 1;
    files.push({ f: m[1], kind: /pdf$/i.test(m[1]) ? "pdf" : "audio", label: "" });
  }
  return { title: title, files: files };
}

module.exports = async (req, res) => {
  try {
    const u = new URL(req.url, "http://x");
    const p = u.searchParams.get("p"), f = u.searchParams.get("f");
    const z = u.searchParams.get("z"), zs = u.searchParams.get("zs");
    if (z) { if (!ZLIST.test(z)) { res.statusCode = 400; return res.end("bad"); } return json(res, await zList(z)); }
    if (u.searchParams.get("usage") === "1") {
      await readUsage(true);
      let lib = false; try { lib = typeof require("@vercel/blob").put === "function"; } catch (e) {}
      return json(res, { month: U.m, usedMB: Math.round((U.total + U.pend) / 1048576), capMB: Math.round(CAP / 1048576), counter: !!blobHost() && lib }, 0);
    }
    const lr = u.searchParams.get("lr");
    if (lr) {
      if (!/^ar\/library\/\d{1,6}\/show\/\d{1,7}\/?$/.test(lr)) { res.statusCode = 400; return res.end("bad"); }
      const h = await getHtml(lr.replace(/\/$/, ""));
      const m = h.match(/images\/library\/file\/([A-Za-z0-9._-]+\.pdf)/);
      if (!m) { res.statusCode = 404; return res.end("none"); }
      return json(res, { f: m[1], title: txt((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1]) }, 604800);
    }
    if (zs) { if (!ZSHOW.test(zs)) { res.statusCode = 400; return res.end("bad"); } return json(res, await zShow(zs), 86400); }
    if (p) {
      if (!PAGE.test(p)) { res.statusCode = 400; return res.end("bad"); }
      let name = memo.get(p);
      if (!name) {
        const h = await getHtml(p.slice(1));
        const m = h.match(/files\/manaheg\/([A-Za-z0-9._-]+\.pdf)/);
        if (!m) throw new Error("no pdf");
        name = m[1]; memo.set(p, name);
      }
      await readUsage(); if (over()) { res.statusCode = 429; return res.end("cap"); }
      return json(res, { f: name, url: HOST + "files/manaheg/" + name, size: await sizeOf("files/manaheg/", name) }, 86400);
    }
    const dir = DIRS[u.searchParams.get("d") || "manaheg"];
    if (!f || !FILE.test(f) || !dir || !/\.pdf$/i.test(f)) { res.statusCode = 400; return res.end("bad"); }
    await readUsage();
    if (over()) { res.statusCode = 429; return res.end("cap"); }
    if (u.searchParams.get("sz")) return json(res, { size: await sizeOf(dir, f) }, 86400);
    const c = parseInt(u.searchParams.get("c"), 10);
    if (!(c >= 0 && c < 4000)) { res.statusCode = 400; return res.end("bad"); }
    const r = await fetch(HOST + dir + f, { headers: Object.assign({ Range: "bytes=" + (c * CH) + "-" + (c * CH + CH - 1) }, UA) });
    if (r.status !== 206 && r.status !== 200) { res.statusCode = r.status === 404 ? 404 : 502; return res.end("upstream " + r.status); }
    const buf = Buffer.from(await r.arrayBuffer());
    if (r.status === 200 && buf.length > CH) { res.statusCode = 502; return res.end("no-range"); }
    U.pend += buf.length;
    if (U.pend >= FLUSH) await flush();
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/octet-stream");
    res.setHeader("Content-Length", buf.length);
    /* المتصفح يحفظ الجزء أسبوعاً (لا يُحسب)، و CDN لا يحفظه حتى يُحسب كل بايت يخرج */
    res.setHeader("Cache-Control", "private, max-age=604800");
    return res.end(buf);
  } catch (e) {
    res.statusCode = 502; res.end("error");
  }
};
