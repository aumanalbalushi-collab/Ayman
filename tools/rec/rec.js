const {chromium,devices}=require('playwright');const B='https://manhaj-sigma.vercel.app';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],hasTouch:false,isMobile:false,recordVideo:{dir:'vid',size:{width:390,height:844}}});
await c.route(/manhaj-books\.aumanalbalushi\.workers\.dev/,async r=>{const h={...r.request().headers(),origin:'https://manhaj-sigma.vercel.app',referer:'https://manhaj-sigma.vercel.app/'};const res=await r.fetch({headers:h});await r.fulfill({response:res,headers:{...res.headers(),'access-control-allow-origin':'*','access-control-expose-headers':'*'}});});
const p=await c.newPage();p.setDefaultTimeout(20000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(B+'/');await p.waitForTimeout(2500);await p.goto(B+'/#/pdf/'+encodeURIComponent('12|الفيزياء - كتاب الطالب - الصف الثاني عشر - الفصل الأول'));await p.waitForTimeout(9000);await shot('load0');await p.locator('input[type=number]').first().waitFor({timeout:60000}).catch(async()=>{await shot('load1');});
const inp=p.locator('input[type=number]').first();
async function openAt(pg){await inp.fill(String(pg));await inp.press('Enter');await p.waitForTimeout(4500);const fb=p.locator('[data-p="'+pg+'"] .f3-btn').first();await fb.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(1200);await fb.click();await p.waitForTimeout(1200);}
async function tap(t){await p.locator('.lb-ctl button',{hasText:t}).first().click();await p.waitForTimeout(1300);}
async function shot(n){await p.screenshot({path:'out/'+n+'.png'});}
async function back(){await p.locator('.f3-back').click();await p.waitForTimeout(800);}
async function labs(book,pages){await p.goto(B+'/#/pdf/'+encodeURIComponent(book));await p.locator('input[type=number]').first().waitFor({timeout:90000});await p.waitForTimeout(4000);
 for(const pg of pages){try{const e0=errs.length;await openAt(pg);const t=await p.evaluate(()=>{const b=document.querySelector('.f3-tt b');return b?b.textContent:'NONE'});const nb=await p.locator('.lb-ctl button').count();if(nb)await p.locator('.lb-ctl button').first().click();await p.waitForTimeout(1200);const say=await p.evaluate(()=>{const s=document.querySelector('.f3-say,.lb-say,[class*=say]');return s?s.textContent.slice(0,60):''});console.log('LAB',pg,t,'btns',nb,'errs',errs.length-e0,'|',say);await back();}catch(x){console.log('LAB',pg,'FAIL',x.message.slice(0,80));try{await back();}catch(y){}}}}
await openAt(25);await p.waitForTimeout(1500);console.log('FONT',JSON.stringify(await p.evaluate(async()=>{await document.fonts.ready;const r={};r.check800=document.fonts.check('800 14px Tajawal','مهمتك');r.check700=document.fonts.check('700 14px Tajawal','مهمتك');r.loaded=[...document.fonts].filter(f=>f.family.replace(/"/g,'')==='Tajawal').map(f=>f.weight+':'+f.status).join(' ');const el=document.querySelector('.f3-ov');r.ov=el?getComputedStyle(el).fontFamily:'none';const btn=document.querySelector('.lb-ctl button');r.btn=btn?getComputedStyle(btn).fontFamily:'none';r.body=getComputedStyle(document.body).fontFamily;return r;})));await shot('font');await back();
await labs('12|الفيزياء - كتاب الطالب - الصف الثاني عشر - الفصل الأول',[25,35,49,52,55,84,88,90,94,98]);
await labs('12|الكيمياء - كتاب الطالب - الصف الثاني عشر - الفصل الأول',[23,24,32,40,46,54,70,73,83,85,88,94,101,119,124,126,142,144,145,149,150,151,153,155]);
await p.goto(B+'/#/zwi/627/934');await p.waitForTimeout(8000);await shot('zwi');console.log('ZWI',await p.evaluate(()=>document.body.innerText.slice(0,200).replace(/\s+/g,' ')));
console.log('errs',JSON.stringify(errs));for(const o of [{a:'read'}]){const x=await fetch('https://manhaj-sigma.vercel.app/api/stats',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)});console.log('API',o.a,x.status,(await x.text()).slice(0,80));}await c.close();await b.close();})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
// rerun
// retry
// rerun
// retry
// rerun
// live
