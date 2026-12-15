const V="manhaj-shell-v14",RT="manhaj-rt-v1",PG="manhaj-pages-v1";
const SHELL=["./","index.html","data.js","ix.js","catalog.js","assess.js","interactive.js","manifest.json","icon-192.png","icon-512.png","emblem.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==RT&&k!==PG).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
async function trim(name,max){const c=await caches.open(name);const ks=await c.keys();if(ks.length>max)for(const k of ks.slice(0,ks.length-max))await c.delete(k)}
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!=="GET")return;
 const u=new URL(r.url);
 if(u.origin===location.origin){
  // الصفحة: الشبكة أولاً ثم الكاش (لتصل التحديثات)
  e.respondWith(fetch(r,{cache:"no-cache"}).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match("index.html"))));
  return;
 }
 if(u.hostname==="cdn.jsdelivr.net"||u.hostname==="raw.githubusercontent.com"){
  if(r.destination==="document")return;
  // صور الكتب والأشكال: الكاش أولاً
  e.respondWith((async()=>{
   const hit=await caches.match(u.href,{ignoreVary:true});
   if(hit)return hit;
   try{
    const res=await fetch(u.href,{mode:"cors"});
    if(res.ok&&/\.(webp|jpg|png|ttf)$/.test(u.pathname)){const cp=res.clone();caches.open(RT).then(c=>c.put(u.href,cp).then(()=>trim(RT,260)))}
    return res;
   }catch(err){return Response.error()}
  })());
 }
});
