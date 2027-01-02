// يعمل وقت البناء: يضيف روابط «أسواقي» والمختبر ويطوي الشروح الطويلة في الصفحة الرئيسية.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { navy } from "./navy.mjs";
// أيقونة التطبيق تُجلب وقت البناء من المستودع (نسخة محددة) وتُطابق ببصمتها
const ICONS = {"favicon.svg": "29430953f16ffc264eaa013a6439408e26dd1654", "icon-192.png": "04a14cae8dcf217dda78cb704f26181f65bc7596", "icon-512.png": "d0baf0ce46e743b5eb03bb972043099a77be3e33", "icon-maskable-512.png": "20ffbe7894e7fb1b1b42df1da1492cbe46125a5f"};
for (const [name, sha] of Object.entries(ICONS)) {
  const r = await fetch(`https://raw.githubusercontent.com/aumanalbalushi-collab/Ayman/48c507367c5a4c356c9d912c3a6ad0f8e14b106d/icons/${name}`);
  const data = Buffer.from(await r.arrayBuffer());
  if (!r.ok || createHash("sha1").update(data).digest("hex") !== sha) throw new Error("أيقونة غير مطابقة: " + name);
  writeFileSync(`icons/${name}`, data);
}
const HIDE = "\n/* بلا تكرار: دعوة تثبيت واحدة، والأقسام من الشريط فقط */\n#installBanner,.scope-chips,.hero-copy>h1+p,.hero-cta [data-goto=\"analyst\"],.hero-cta .btn-ghost,nav.quick-tiles{display:none!important}\n";
const CSS = "\n/* النصوص الطويلة مطوية ويبقى عنوان التحذير ظاهراً */\ndetails.more{margin:10px 0}\ndetails.more>summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center;color:var(--muted)}\ndetails.more>p{margin-top:4px}\na.btn{text-decoration:none}\n.lab-link{flex:0 0 auto;display:flex;align-items:center;gap:6px;min-height:46px;padding:9px 13px;border-radius:999px;border:1px solid var(--line);background:#fff;color:var(--muted);font-weight:700;text-decoration:none}\n.lab-link.sheet-tab{min-height:58px;border-radius:16px}\np.eyebrow:has(.design-badge){display:none}\n:root{--font-ar:\"IBM Plex Sans Arabic\",system-ui,sans-serif;--fs-body:13.5px}\nbody{font-family:var(--font-ar);font-size:13.5px}\n";
const TIDY = "\n/* ترتيب الرئيسية: أحجام أصغر، والشرح الطويل سطران ويُفتح بالضغط */\n#heroBtc:empty{display:none!important}\nbody .card h2{font-size:14.5px!important}\nbody .card-head>span{font-size:11.5px!important}\nbody .btn{font-size:13px!important}\nbody .btn-small{font-size:12px!important;min-height:40px}\nbody .muted.small,body .field>span,body #institutionsHomeBox p,body .deriv-row p{font-size:12px!important}\nbody .hero-note{font-size:12.5px!important;line-height:1.7}\n.card p.muted:not([hidden]),.footer p:not([hidden]),#institutionsHomeBox p:not([hidden]){display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;cursor:pointer}\n.card p.open,.footer p.open,#institutionsHomeBox p.open{-webkit-line-clamp:unset!important}\n";
const NAVY = "\nbody .btn-gold,body .btn-gold:is(:hover,:focus){background:#2563eb!important;color:#fff!important}\nbody a.touch-link,body .tool-out b,body .tradingview-widget-copyright a{color:#7cc4ff!important}\nbody .brand-text span,body .plan-price span{color:#9dabd6!important}\nbody .plan-badge,body a.skip{color:#06122b!important}\nbody .card,body .tab,body .icon-btn,body input,body select,body .btn-ghost,body .conn,body .clock{border-color:#27366a!important}\n";
let s = readFileSync("index.html", "utf8");
if (s.includes("lab-link")) process.exit(0);
s = s.replace(/<p\b([^>]*)>([\s\S]*?)<\/p>/g, (all, attrs, body) => {
  const text = body.replace(/<[^>]+>/g, "").trim();
  if ([...text].length <= 220 || !/class="(disclaimer|muted|muted small)"/.test(attrs)) return all;
  if (attrs.includes('id="') || text.includes("تنبيه إشارة")) return all;
  const label = attrs.includes("disclaimer") || text.includes("⚠️") ? "⚠️ ليس توصية ولا ضمان ربح — التفاصيل" : "التفاصيل";
  return `<details class="more"><summary>${label}</summary>${all}</details>`;
});
const before = (re, add) => {
  if (!re.test(s)) throw new Error("موضع الإدراج غير موجود: " + re);
  s = s.replace(re, (m) => add + m);
};
before(/<button class="tab" data-view="tools">/, '<a class="lab-link" href="watch.html">★ أسواقي</a>\n  <a class="lab-link" href="lab.html"><span aria-hidden="true">⏳</span> المختبر</a>\n      ');
before(/<button class="btn btn-gold" data-goto="analyst">/, '<a class="btn btn-gold" href="lab.html">⏳ مختبر الصفقة وآلة الزمن</a>\n          ');
before(/<button class="tab sheet-tab" data-view="tools"/, '<a class="lab-link sheet-tab" href="watch.html">★ أسواقي</a>\n      <a class="lab-link sheet-tab" href="lab.html">⏳ مختبر الصفقة</a>\n      ');
before(/<\/head>/, '<script src="assets/start.js"></script>\n');
before(/<\/body>/, '<script src="assets/watchdog.js"></script>\n');
const font = /family=Tajawal:wght@[0-9;]+/;
if (!font.test(s)) throw new Error("رابط الخط غير موجود");
s = s.replace(font, "family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600");
s = s.replace('name="theme-color" content="#052419"', 'name="theme-color" content="#0b1128"');
// اسم التطبيق: Abu Alina
const rename = (t) => t.replace(/غرفة التداول( — Ayman Al-Balushi)?/g, "Abu Alina");
s = rename(s).replace("<span>Ayman Al-Balushi</span>", "");
for (const f of ["app.js", "integrations.mjs", "market-context.mjs"]) writeFileSync(`assets/${f}`, rename(readFileSync(`assets/${f}`, "utf8")));
writeFileSync("index.html", s);
writeFileSync("assets/app.css", navy(readFileSync("assets/app.css", "utf8") + CSS + HIDE + TIDY) + NAVY);
