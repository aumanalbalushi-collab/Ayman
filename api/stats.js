/* عدّاد مستخدمي التطبيق للمعلم فقط: يقرأ أرقام Vercel Web Analytics (بلا أسماء ولا بيانات شخصية).
   يُفتح بكود يضعه المعلم بنفسه في متغير STATS_CODE في إعدادات Vercel، ويُقارن هنا في الخادم.
   VERCEL_STATS_TOKEN: رمز قراءة ينشئه المعلم في حسابه على Vercel. لا يخرج أي منهما للمتصفح. */
const crypto = require("crypto");
const TEAM = "team_VPaWPIQWmowOqDghFvAPHtTs", PROJECT = "prj_xAQzMBn0HRRgGuFmCMA17LfQFl7Q";
const START = "2026-12-23T00:00:00.000Z";
function same(a, b) {
  const x = crypto.createHash("sha256").update(String(a)).digest(), y = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}
async function count(since, until, token) {
  const u = "https://api.vercel.com/v1/query/web-analytics/visits/count?projectId=" + PROJECT + "&teamId=" + TEAM +
    "&since=" + encodeURIComponent(since) + "&until=" + encodeURIComponent(until);
  const r = await fetch(u, { headers: { Authorization: "Bearer " + token } });
  if (!r.ok) throw new Error("analytics " + r.status);
  const j = await r.json(); const d = (j && j.data) || {};
  return { visitors: d.visitors || 0, pageviews: d.pageviews || 0 };
}
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method !== "POST") { res.statusCode = 405; return res.end("{}"); }
  const CODE = process.env.STATS_CODE, TOKEN = process.env.VERCEL_STATS_TOKEN;
  if (!CODE || CODE.length < 6 || !TOKEN) { res.statusCode = 503; return res.end(JSON.stringify({ e: "setup" })); }
  let body = "";
  for await (const ch of req) { body += ch; if (body.length > 2000) break; }
  let code = ""; try { code = String(JSON.parse(body).code || ""); } catch (e) {}
  if (!same(code, CODE)) { await new Promise(r => setTimeout(r, 1200)); res.statusCode = 403; return res.end(JSON.stringify({ e: "code" })); }
  try {
    const now = new Date(), iso = now.toISOString(), day = 864e5;
    const t0 = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString();
    const [today, week, month, all] = await Promise.all([
      count(t0, iso, TOKEN), count(new Date(now - 7 * day).toISOString(), iso, TOKEN),
      count(new Date(now - 30 * day).toISOString(), iso, TOKEN), count(START, iso, TOKEN)
    ]);
    res.end(JSON.stringify({ today, week, month, all, since: START, at: iso }));
  } catch (e) { res.statusCode = 502; res.end(JSON.stringify({ e: "analytics" })); }
};
