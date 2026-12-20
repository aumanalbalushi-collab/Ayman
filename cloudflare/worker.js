/* وسيط كتب منهج المجاني على Cloudflare.
   ١) ?d=&f=&c= / &sz=1 : أجزاء ملفات الوزارة (كما كان).
   ٢) ?r=2|3&p=index.json أو p=m/<ملف>.pdf[.000] : نسخ الكتب في المستودعين الخاصين manhaj-books-2/3.
      المفتاح GH_BOOKS_TOKEN سرّ في إعدادات العامل فقط (قراءة فقط)، لا يصل للمتصفح أبداً،
      والمسارات محصورة في ملف الفهرس وملفات الكتب، فلا يمكن قراءة أي شيء آخر به. */
const H="https://home.moe.gov.om/",CH=262144,OK="https://manhaj-sigma.vercel.app";
const D={manaheg:"files/manaheg/",zawity:"files/zawity/",library:"images/library/file/"};
const GH="https://raw.githubusercontent.com/aumanalbalushi-collab/",R={"2":"manhaj-books-2","3":"manhaj-books-3"};
const BP=/^(index\.json|m\/[A-Za-z0-9._-]{1,160}\.pdf(\.\d{3})?)$/i;
const XH={"Access-Control-Allow-Origin":OK,"Access-Control-Expose-Headers":"Content-Range, Content-Length, Accept-Ranges","Vary":"Origin","X-Content-Type-Options":"nosniff"};
function withH(r,extra){const h=new Headers(r.headers);for(const k in XH)h.set(k,XH[k]);for(const k in extra||{})h.set(k,extra[k]);return new Response(r.body,{status:r.status,headers:h});}
async function books(q,u,env,ctx){
if(q.method==="OPTIONS")return new Response(null,{status:204,headers:{...XH,"Access-Control-Allow-Methods":"GET, HEAD","Access-Control-Allow-Headers":"Range","Access-Control-Max-Age":"86400"}});
if(q.method!=="GET"&&q.method!=="HEAD")return new Response("bad",{status:405,headers:XH});
const repo=R[u.searchParams.get("r")],p=u.searchParams.get("p")||"";
if(!repo||!BP.test(p))return new Response("bad",{status:400,headers:XH});
if(!env.GH_BOOKS_TOKEN)return new Response("err",{status:503,headers:XH});
const idx=p==="index.json",rg=q.headers.get("Range"),c=caches.default,key="https://manhaj-books.cache/"+repo+"/"+p;
if(rg&&!/^bytes=\d{1,12}-\d{0,12}$/.test(rg))return new Response("bad",{status:416,headers:XH});
if(!idx){const hit=await c.match(new Request(key,{headers:rg?{Range:rg}:{}}));if(hit)return withH(hit);}
const auth={Authorization:"Bearer "+env.GH_BOOKS_TOKEN,"User-Agent":"manhaj-books-worker"};
const x=await fetch(GH+repo+"/main/"+p,{headers:rg?{...auth,Range:rg}:auth});
if(x.status!==200&&x.status!==206)return new Response("err",{status:x.status===404?404:502,headers:XH});
const h=new Headers(XH);for(const k of["Content-Length","Content-Range","Accept-Ranges"]){const v=x.headers.get(k);if(v)h.set(k,v);}
h.set("Content-Type",idx?"application/json; charset=utf-8":"application/octet-stream");
h.set("Cache-Control",idx?"no-cache":"public, max-age=604800");
if(idx)return new Response(x.body,{status:x.status,headers:h});
if(x.status===200){const[a,b]=x.body.tee();ctx.waitUntil(c.put(key,new Response(b,{headers:h})));return new Response(a,{status:200,headers:h});}
/* أول طلب لبداية الملف: نخزّن الجزء كاملاً في ذاكرة Cloudflare ليُخدم منها بعد ذلك */
if(/^bytes=0-/.test(rg))ctx.waitUntil(fetch(GH+repo+"/main/"+p,{headers:auth}).then(f=>{if(f.status!==200)return;const hh=new Headers(h);hh.delete("Content-Range");const n=f.headers.get("Content-Length");if(n)hh.set("Content-Length",n);return c.put(key,new Response(f.body,{headers:hh}));}).catch(()=>{}));
return new Response(x.body,{status:206,headers:h});}
export default{async fetch(q,env,ctx){
const u=new URL(q.url);
if(u.searchParams.has("r"))return books(q,u,env,ctx);
const d=D[u.searchParams.get("d")||"manaheg"],f=u.searchParams.get("f")||"";
const hd={"Access-Control-Allow-Origin":OK,"Cache-Control":"public, max-age=604800"};
if(!d||!/^[A-Za-z0-9._-]{1,160}\.pdf$/i.test(f))return new Response("bad",{status:400,headers:hd});
const c=caches.default,k=new Request(u.toString()),hit=await c.match(k);if(hit)return hit;
let r;
if(u.searchParams.get("sz")){
const x=await fetch(H+d+f,{headers:{Range:"bytes=0-0"}});
const n=+((x.headers.get("content-range")||"").split("/")[1]||0);
if(!n)return new Response("err",{status:502,headers:hd});
r=Response.json({size:n},{headers:hd});
}else{
const i=parseInt(u.searchParams.get("c"),10);
if(!(i>=0&&i<4000))return new Response("bad",{status:400,headers:hd});
const x=await fetch(H+d+f,{headers:{Range:"bytes="+i*CH+"-"+(i*CH+CH-1)}});
if(x.status!==206)return new Response("err",{status:502,headers:hd});
r=new Response(await x.arrayBuffer(),{headers:{...hd,"Content-Type":"application/octet-stream"}});
}
ctx.waitUntil(c.put(k,r.clone()));return r;}};
