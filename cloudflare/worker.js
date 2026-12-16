const H="https://home.moe.gov.om/",CH=262144,OK="https://manhaj-sigma.vercel.app";
const D={manaheg:"files/manaheg/",zawity:"files/zawity/",library:"images/library/file/"};
export default{async fetch(q,env,ctx){
const u=new URL(q.url),d=D[u.searchParams.get("d")||"manaheg"],f=u.searchParams.get("f")||"";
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
