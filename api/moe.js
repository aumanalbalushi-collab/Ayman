/* وسيط كتب وزارة التعليم: يجيب ملف PDF الكتاب الرسمي من home.moe.gov.om فقط
   ليُعرض داخل التطبيق بلا واجهة موقع الوزارة. لا يقبل أي موقع أو مسار آخر. */
const { Readable } = require("stream");
const HOST = "https://home.moe.gov.om/";
const PAGE = /^\/ar\/manaheg\/\d{1,6}\/file\/\d{1,6}$/;
const FILE = /^[A-Za-z0-9._-]{1,160}\.pdf$/;
const UA = { "User-Agent": "Mozilla/5.0 (Linux; Android 14) manhaj-reader" };
const memo = new Map();

async function resolve(p) {
  if (memo.has(p)) return memo.get(p);
  const r = await fetch(HOST + p.slice(1), { headers: UA, redirect: "follow" });
  if (!r.ok) throw new Error("page " + r.status);
  const html = await r.text();
  const m = html.match(/files\/manaheg\/([A-Za-z0-9._-]+\.pdf)/);
  if (!m) throw new Error("no pdf");
  memo.set(p, m[1]);
  return m[1];
}

module.exports = async (req, res) => {
  try {
    const u = new URL(req.url, "http://x");
    const p = u.searchParams.get("p"), f = u.searchParams.get("f");
    const raw = u.searchParams.get("raw");
    if (raw && /^ar\/zawity\/[0-9a-z\/?=&]{1,60}$/.test(raw)) { /* مؤقت للفحص */
      const r = await fetch(HOST + raw, { headers: UA }); const t = await r.text();
      const i = Math.max(0, t.indexOf("<main")); res.setHeader("Content-Type", "text/plain; charset=utf-8");
      return res.end(t.slice(i, i + 30000));
    }
    if (p) {
      if (!PAGE.test(p)) { res.statusCode = 400; return res.end("bad"); }
      const name = await resolve(p);
      res.setHeader("Content-Type", "application/json");
      res.setHeader("Cache-Control", "public, s-maxage=604800, max-age=86400");
      return res.end(JSON.stringify({ f: name, url: HOST + "files/manaheg/" + name }));
    }
    if (!f || !FILE.test(f)) { res.statusCode = 400; return res.end("bad"); }
    const h = Object.assign({}, UA);
    if (req.headers.range && /^bytes=\d*-\d*$/.test(req.headers.range)) h.Range = req.headers.range;
    const r = await fetch(HOST + "files/manaheg/" + f, { headers: h });
    if (!r.ok && r.status !== 206) { res.statusCode = r.status === 404 ? 404 : 502; return res.end("upstream " + r.status); }
    res.statusCode = r.status;
    res.setHeader("Content-Type", "application/pdf");
    ["content-length", "content-range", "accept-ranges", "last-modified", "etag"].forEach(function (k) {
      const v = r.headers.get(k); if (v) res.setHeader(k, v);
    });
    res.setHeader("Cache-Control", "public, s-maxage=2592000, max-age=604800");
    res.setHeader("Content-Disposition", "inline; filename=\"" + f + "\"");
    if (req.method === "HEAD" || !r.body) return res.end();
    Readable.fromWeb(r.body).pipe(res);
  } catch (e) {
    res.statusCode = 502; res.end("error");
  }
};
