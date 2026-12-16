/* وسيط ملفات وزارة التعليم: يجيب من home.moe.gov.om فقط ملفات الكتب (مكتبة المناهج)
   وقوائم وملفات الامتحانات السابقة (زاويتي)، لتُعرض داخل التطبيق بلا واجهة موقع الوزارة.
   لا يقبل أي موقع أو مسار آخر. */
const { Readable } = require("stream");
const HOST = "https://home.moe.gov.om/";
const PAGE = /^\/ar\/manaheg\/\d{1,6}\/file\/\d{1,6}$/;
const ZLIST = /^ar\/zawity\/\d{1,6}(\/page\/\d{1,4})?(\?(page|p)=\d{1,4})?$/;
const ZSHOW = /^ar\/zawity\/\d{1,6}\/show\/\d{1,7}$/;
const FILE = /^[A-Za-z0-9._-]{1,160}\.(pdf|mp3|m4a|wav|ogg)$/i;
const DIRS = { manaheg: "files/manaheg/", zawity: "files/zawity/", library: "images/library/file/" };
const TYPES = { pdf: "application/pdf", mp3: "audio/mpeg", m4a: "audio/mp4", wav: "audio/wav", ogg: "audio/ogg" };
const UA = { "User-Agent": "Mozilla/5.0 (Linux; Android 14) manhaj-reader" };
const memo = new Map();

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
  res.setHeader("Cache-Control", "public, s-maxage=" + (age || 21600) + ", max-age=3600");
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
    if (u.searchParams.get("cors") === "1") { /* مؤقت: هل ترسل الوزارة رؤوس CORS؟ */
      const r = await fetch(HOST + "files/manaheg/ict-g01-cls1-arabic-f1p1.pdf", { method: "GET", headers: Object.assign({ Origin: "https://manhaj-sigma.vercel.app", Range: "bytes=0-99" }, UA) });
      const o = {}; r.headers.forEach(function (v, k) { o[k] = v; }); o.status = r.status;
      return json(res, o, 1);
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
      return json(res, { f: name, url: HOST + "files/manaheg/" + name }, 604800);
    }
    const dir = DIRS[u.searchParams.get("d") || "manaheg"];
    if (!f || !FILE.test(f) || !dir) { res.statusCode = 400; return res.end("bad"); }
    const h = Object.assign({}, UA);
    if (req.headers.range && /^bytes=\d*-\d*$/.test(req.headers.range)) h.Range = req.headers.range;
    const r = await fetch(HOST + dir + f, { headers: h });
    if (!r.ok && r.status !== 206) { res.statusCode = r.status === 404 ? 404 : 502; return res.end("upstream " + r.status); }
    res.statusCode = r.status;
    res.setHeader("Content-Type", TYPES[f.split(".").pop().toLowerCase()] || "application/octet-stream");
    ["content-length", "content-range", "accept-ranges", "last-modified", "etag"].forEach(function (k) {
      const v = r.headers.get(k); if (v) res.setHeader(k, v);
    });
    res.setHeader("Cache-Control", "public, s-maxage=2592000, max-age=604800");
    res.setHeader("Content-Disposition", (u.searchParams.get("dl") ? "attachment" : "inline") + "; filename=\"" + f + "\"");
    if (req.method === "HEAD" || !r.body) return res.end();
    Readable.fromWeb(r.body).pipe(res);
  } catch (e) {
    res.statusCode = 502; res.end("error");
  }
};
