const fs=require('fs');const H={origin:'https://manhaj-sigma.vercel.app',referer:'https://manhaj-sigma.vercel.app/'};
const RAW='https://raw.githubusercontent.com/aumanalbalushi-collab/',CF='https://manhaj-books.aumanalbalushi.workers.dev/';
const IDX=[RAW+'Ayman/books/index.json',CF+'?r=2&p=index.json',CF+'?r=3&p=index.json',RAW+'Ayman/zaudio/z/index.json'];
function ld(f){const w={};new Function('window',fs.readFileSync(f,'utf8'))(w);return w;}
function purl(e,f,i){const s=e.parts?'.'+('00'+i).slice(-3):'';if(e.b===3)return RAW+'Ayman/zaudio/z/'+encodeURIComponent(f);return e.b?CF+'?r='+(e.b+1)+'&p='+encodeURIComponent('m/'+f+s):RAW+'Ayman/books/m/'+encodeURIComponent(f)+s;}
async function pool(a,n,fn){let i=0;await Promise.all(Array.from({length:n},async()=>{while(i<a.length){const k=i++;await fn(a[k]);}}));}
async function chk(e,f){const last=(e.parts?e.parts.length:1)-1;const tot=e.parts?e.parts.reduce((x,y)=>x+y,0):e.n;
  for(let t=0;t<3;t++){try{const r=await fetch(purl(e,f,0),{headers:{...H,Range:'bytes=0-7'}});const b=Buffer.from(await r.arrayBuffer()).toString('latin1');
   const cr=r.headers.get('content-range')||'';const sz=+(cr.split('/')[1]||0);const want=e.parts?e.parts[0]:e.n;
   if(r.status!==206)return 'status '+r.status; if(sz&&sz!==want)return 'size '+sz+'!='+want;
   if(/\.pdf$/i.test(f)&&b.slice(0,4)!=='%PDF')return 'not pdf';
   if(last>0){const r2=await fetch(purl(e,f,last),{headers:{...H,Range:'bytes=0-0'}});if(r2.status!==206)return 'last part '+r2.status;}
   return '';}catch(x){await new Promise(z=>setTimeout(z,1500));}}return 'net';}
(async()=>{const ix=await Promise.all(IDX.map(async u=>{const r=await fetch(u,{headers:H});return r.ok?r.json():null;}));
 console.log('AUDIT idx',ix.map(x=>x?Object.keys(x.files||{}).length:'FAIL').join(','));
 const o={pages:{},files:{}};ix.forEach((j,k)=>{if(!j)return;Object.assign(o.pages,j.pages||{});for(const f in j.files||{}){const v=j.files[f];if(v&&v.sha)o.files[f]={n:v.n,parts:v.parts||null,b:k};}});
 const cat=ld('catalog.js').MOE_CATALOG;let miss=[],bad=[],ok=0;
 await pool(cat,10,async c=>{const p=new URL(c.u).pathname;const f=o.pages[p];if(!f||!o.files[f]){miss.push(c.g+'|'+c.t);return;}const e=await chk(o.files[f],f);if(e)bad.push(c.t+': '+e);else ok++;});
 console.log('AUDIT books total',cat.length,'ok',ok,'notmirrored',miss.length,'bad',bad.length);miss.slice(0,40).forEach(x=>console.log('AUDIT nm',x));bad.forEach(x=>console.log('AUDIT bad',x));
 const zx=ld('zx.js').ZX;const items=Object.entries(zx.i);let fl=[];const kinds={};items.forEach(([id,it])=>it[2].forEach(x=>{kinds[x[1]]=(kinds[x[1]]||0)+1;fl.push([id,x[0]]);}));
 console.log('AUDIT exam items',items.length,'files',fl.length,'kinds',JSON.stringify(kinds));
 let zok=0,zm=[],zb=[];await pool(fl,10,async([id,f])=>{const e=o.files[f];if(!e){zm.push(id+' '+f);return;}const r=await chk(e,f);if(r)zb.push(id+' '+f+': '+r);else zok++;});
 console.log('AUDIT examfiles ok',zok,'missing',zm.length,'bad',zb.length);zm.slice(0,30).forEach(x=>console.log('AUDIT zm',x));zb.slice(0,30).forEach(x=>console.log('AUDIT zb',x));
 const au=Object.keys((ix[3]||{}).files||{});let aok=0,ab=[];await pool(au,10,async f=>{const r=await chk(o.files[f],f);if(r)ab.push(f+': '+r);else aok++;});
 console.log('AUDIT audio total',au.length,'ok',aok,'bad',ab.length);ab.slice(0,20).forEach(x=>console.log('AUDIT ab',x));
})().catch(e=>{console.log('AUDIT ERR',e.message);});
