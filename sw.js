const V="manhaj-shell-v16",RT="manhaj-rt-v1",PG="manhaj-pages-v1",DATA="manhaj-data-v1";
const SHELL=["./","index.html","data-core.js","manifest.json","icon-192.png","icon-512.png","emblem.png"];
const CHUNK=/\/(data-g\d+|ix-[a-z0-9]+|inter-g\d+|catalog|assess)\.js$/;
// تثبيت متسامح: غياب ملف واحد (أيقونة مثلاً) لا يُفشل الـSW كله (كان addAll ذرّياً)
// precache للهيكل الأساسي فقط؛ أجزاء البيانات تُخزّن runtime عند أول فتح (DATA)
// وتبقى عبر تحديثات الهيكل حتى يعمل دون اتصال ما سبق فتحه.
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>Promise.allSettled(SHELL.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==RT&&k!==PG&&k!==DATA).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
async function trim(name,max){const c=await caches.open(name);const ks=await c.keys();if(ks.length>max)for(const k of ks.slice(0,ks.length-max))await c.delete(k)}
const OFFLINE_HTML="<!doctype html><html lang=\"ar\" dir=\"rtl\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>منهج — بدون اتصال</title><body style=\"font-family:sans-serif;text-align:center;padding:48px 20px;background:#0C1B3A;color:#fff\"><h1>منهج</h1><p>أنت بدون اتصال الآن، ولم يُحفظ التطبيق على هذا الجهاز بعد.</p><p>اتصل بالإنترنت مرة واحدة لفتح «منهج»، وبعدها سيعمل ما حفظته بدون نت.</p><button onclick=\"location.reload()\" style=\"padding:14px 28px;font-size:17px;border-radius:12px;border:0;background:#D7A649;color:#0C1B3A;font-weight:800\">حاول مجدداً</button>";
function fetchTimeout(r,ms){return Promise.race([fetch(r,{cache:"no-cache"}),new Promise((_,rej)=>setTimeout(()=>rej(new Error("timeout")),ms))])}
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!=="GET")return;
 const u=new URL(r.url);
 if(u.origin===location.origin){
  const cacheName=CHUNK.test(u.pathname)?DATA:V;
  // الشبكة أولاً (لتصل التحديثات) مع مهلة: شبكة بطيئة/مقطوعة ترجع للكاش بدل تعليق الطالب
  e.respondWith(fetchTimeout(r,3500).then(res=>{if(res.ok){const cp=res.clone();caches.open(cacheName).then(c=>c.put(r,cp)).then(()=>{if(cacheName===DATA)trim(DATA,80)})}return res}).catch(async()=>{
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
  // صور الكتب والأشكال والخط: الكاش أولاً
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
});
