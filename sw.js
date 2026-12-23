/* «منهج» service worker v21 — مرحلة ٧ (الأوفلاين الصريح)
   مبني على standards/proposed/sw.js v18 مع:
   ١) كاش حزمة الصف manhaj-grade-v1 مستقل ومُدرج في قائمة البقاء:
      تحديث الهيكل (v19→v20…) لا يمسح ما حمّله الطالب لصفّه.
   ٢) CHUNK يشمل وحدات مرحلة ٧: exam/student-tools/offline/essay*.
   ٣) أجزاء البيانات: الكاش أولاً + إعادة تحقق خلفية (تحديث صامت يظهر
      في الفتح التالي) — فتح فوري دون نت وبلا مهلة شبكة ٣٫٥ ثوانٍ.
      الهيكل يبقى الشبكة أولاً بمهلة لتصل التحديثات.
   ٤) طلبات تحميل الحزمة (ترويسة X-Manhaj-Offline) تمرّ للشبكة فقط:
      الصفحة تحفظها بنفسها في كاش الصف، فلا نسخة مكررة في كاش آخر.
   ٥) خط Tajawal اللاتيني precache أيضاً (أرقام/إنجليزية دون نت).
   ٦) صفحة أوفلاين صادقة: ما يعمل وما لا يعمل (PDF الوزارة الخارجي).
   لا تتبع ولا طلبات لغير ما يطلبه التطبيق أصلاً. */
const V="manhaj-shell-v55",RT="manhaj-rt-v1",PG="manhaj-pages-v1",DATA="manhaj-data-v1",GRADE="manhaj-grade-v1";
const KEEP=[V,RT,PG,DATA,GRADE];
const SHELL=["./","index.html","bip.js","app.css","app.js","data-core.js","manifest.json",
 "fonts/tajawal-arabic-400-v1.woff2","fonts/tajawal-arabic-500-v1.woff2","fonts/tajawal-arabic-700-v1.woff2","fonts/tajawal-arabic-800-v1.woff2",
 "fonts/tajawal-latin-400-v1.woff2","fonts/tajawal-latin-500-v1.woff2","fonts/tajawal-latin-700-v1.woff2","fonts/tajawal-latin-800-v1.woff2",
 "icon-192.png","emblem.png" /* icon-512 (214KB) خارج precache: أيقونة manifest/OG فقط، تبقى في حزمة الصف الاختيارية */];
const CHUNK=/\/(data-g\d+|ix-[a-z0-9]+|inter-g\d+|catalog|assess|examdoc|exam|student-tools|offline|offline-sizes|essay|essay-g\d+|i3d|ibook-essay|ibook-essay-ui|manual|pastpapers|outcomes-national|national-exams-ui|book-status|pdfview|sim|fig3d|zx)\.(js|css)$|\/pdfjs\/[a-z.]+\.mjs$|\/maps\/[a-z-]+\.webp$|\/sx\/[A-Za-z0-9._-]+\.js$/;
// تثبيت متسامح: غياب ملف واحد (أيقونة مثلاً) لا يُفشل الـSW كله
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>Promise.allSettled(SHELL.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
// التفعيل يمسح كاشات الهيكل القديمة فقط؛ كاش الصف والبيانات والصفحات يبقى
// ملفات تغيّرت في هذا الإصدار: تُحذف نسختها القديمة من كاش الصف والبيانات حتى لا تظهر مرة واحدة بعد التحديث
const STALE=/\/(i3d|pdfview|pastpapers|app|catalog|inter-g\d+|essay-g\d+|ix-[a-z0-9]+|offline|offline-sizes|national-exams-ui|book-status)\.(js|css)$|\/index\.html$/;
async function dropStale(){for(const n of [GRADE,DATA]){const c=await caches.open(n);for(const k of await c.keys())if(STALE.test(new URL(k.url).pathname))await c.delete(k)}}
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>KEEP.indexOf(k)<0).map(k=>caches.delete(k)))).then(dropStale).catch(()=>{}).then(()=>self.clients.claim()))});
async function trim(name,max){const c=await caches.open(name);const ks=await c.keys();if(ks.length>max)for(const k of ks.slice(0,ks.length-max))await c.delete(k)}
const OFFLINE_HTML="<!doctype html><html lang=\"ar\" dir=\"rtl\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>منهج — بدون اتصال</title><body style=\"font-family:sans-serif;text-align:center;padding:48px 20px;background:#0C1B3A;color:#fff;line-height:1.9\"><h1>منهج</h1><p>أنت بدون اتصال الآن، ولم يُحفظ التطبيق على هذا الجهاز بعد.</p><p>اتصل بالإنترنت مرة واحدة وافتح «منهج»، ثم اضغط «حمّل صفّي للعمل دون نت» في الرئيسية: بعدها تعمل واجهة التطبيق ومواد صفك وأسئلته واختباراته دون نت.</p><p>كتب وزارة التعليم الخارجية (PDF وروابطها) تحتاج نتاً عند فتحها ما لم تحفظها بنفسك على جهازك أثناء الاتصال.</p><a href=\"./\" style=\"display:inline-block;padding:14px 28px;font-size:17px;border-radius:12px;background:#D7A649;color:#0C1B3A;font-weight:800;text-decoration:none\">حاول مجدداً</a>";
function fetchTimeout(r,ms){return Promise.race([fetch(r,{cache:"no-cache"}),new Promise((_,rej)=>setTimeout(()=>rej(new Error("timeout")),ms))])}
async function chunkResponse(e,r){
 // ابحث في كاش الصف أولاً ثم كاش البيانات؛ أعد التحقق خلفياً في نفس الكاش
 for(const name of [GRADE,DATA]){
  const c=await caches.open(name);
  const hit=await c.match(r,{ignoreSearch:true});
  if(hit){
   e.waitUntil(fetch(r,{cache:"no-cache"}).then(res=>{if(res.ok)return c.put(r,res.clone())}).catch(()=>{}));
   return hit;
  }
 }
 const res=await fetch(r);
 if(res.ok){const cp=res.clone();caches.open(DATA).then(c=>c.put(r,cp)).then(()=>trim(DATA,80))}
 return res;
}
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!=="GET")return;
 const u=new URL(r.url);
 if(u.origin===location.origin){
  if(u.pathname.startsWith("/api/")||u.pathname.startsWith("/_vercel/"))return; // كتب الوزارة: الشبكة مباشرة (طلبات أجزاء الملف)
  // تحميل الحزمة الصريح: الشبكة فقط، والصفحة تحفظ في كاش الصف بنفسها
  if(r.headers.get("x-manhaj-offline")){e.respondWith(fetch(r,{cache:"reload"}));return}
  if(CHUNK.test(u.pathname)){e.respondWith(chunkResponse(e,r).catch(()=>Response.error()));return}
  // الهيكل: الشبكة أولاً (لتصل التحديثات) مع مهلة، ثم الكاش
  e.respondWith(fetchTimeout(r,3500).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(async()=>{
   const m=await caches.match(r,{ignoreSearch:true});
   if(m)return m;
   if(r.mode==="navigate"){const idx=await caches.match("index.html");if(idx)return idx;
    return new Response(OFFLINE_HTML,{headers:{"Content-Type":"text/html; charset=utf-8"}})}
   return Response.error();
  }));
  return;
 }
 if(u.hostname==="cdn.jsdelivr.net"||u.hostname==="raw.githubusercontent.com"){
  if(r.destination==="document")return;
  if(/\/(Ayman\/books|manhaj-books-[23]\/main)\//.test(u.pathname))return; // نسخة الكتب: طلبات أجزاء (Range) تمر للشبكة كما هي
  // صور الكتب والأشكال: الكاش أولاً (ما حُفظ بزر حفظ الكتاب يعمل دون نت)
  e.respondWith((async()=>{
   const hit=await caches.match(u.href,{ignoreVary:true});
   if(hit)return hit;
   try{
    const res=await fetch(u.href,{mode:"cors"});
    if(res.ok&&/\.(webp|jpg|jpeg|png|ttf|woff2)$/.test(u.pathname)){const cp=res.clone();caches.open(RT).then(c=>c.put(u.href,cp).then(()=>trim(RT,260)))}
    return res;
   }catch(err){return Response.error()}
  })());
 }
 // غير ذلك (كتب PDF الخارجية من الوزارة وغيرها): لا اعتراض — تحتاج نتاً
 // ما لم يحفظها الطالب بنفسه؛ الواجهة تقول ذلك صراحة قبل فتحها.
});
