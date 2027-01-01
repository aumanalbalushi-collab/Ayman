// full app check
const {chromium,devices}=require('playwright');const B='https://manhaj-sigma.vercel.app';
const IDS=process.env.IDS||'';
(async()=>{try{require('child_process').execSync('node tools/rec/audit.js',{stdio:'inherit',timeout:1500000});}catch(e){console.log('AUDIT_FAIL',e.message.slice(0,200));}
const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13']});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(B+'/');await p.waitForTimeout(4000);
if(!await p.evaluate(()=>!!window.__FIG3D)){await p.addScriptTag({url:B+'/fig3d.js'});await p.waitForTimeout(1500);}
const ids=(await (await fetch(B+'/pdfview.js')).text()).match(/id: "(\w+)", x:/g).map(s=>s.slice(5,-4));const U=[...new Set(ids)];
const res=[];for(const id of U){const e0=errs.length;try{await p.evaluate(i=>window.__FIG3D.open(i),id);await p.waitForTimeout(1200);
const ok=await p.evaluate(()=>{const o=document.querySelector('.f3-ov');if(!o)return 'noov';const cv=o.querySelector('canvas');return cv&&cv.width>0?'ok':'nocv';});
const bt=p.locator('.lb-ctl button').first();if(await bt.count()){await bt.click();await p.waitForTimeout(1500);}
const msg=await p.evaluate(()=>{const m=document.querySelector('.f3-msg');return m?m.textContent.slice(0,40):''});
await p.evaluate(()=>{document.querySelectorAll('.f3-ov').forEach(o=>{const b=o.querySelector('.f3-back');b?b.click():o.remove();});});await p.waitForTimeout(300);
res.push([id,ok,errs.length-e0]);if(ok!=='ok'||errs.length>e0)console.log('LAB_BAD',id,ok,errs.slice(e0).join(' | ').slice(0,200));}catch(e){res.push([id,'ERR',1]);console.log('LAB_BAD',id,e.message.slice(0,150));}}
console.log('LABS',U.length,'ok',res.filter(r=>r[1]==='ok'&&!r[2]).length);
console.log('LIVE caches',await p.evaluate(async()=>JSON.stringify(await caches.keys())));
console.log('errs',JSON.stringify(errs));require('fs').mkdirSync('out',{recursive:true});require('fs').writeFileSync('out/ok.txt','ok');await b.close();})();
