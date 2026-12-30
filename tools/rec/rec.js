// live recheck v71
const {chromium,devices}=require('playwright');const B='https://manhaj-sigma.vercel.app';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],hasTouch:false,isMobile:false,recordVideo:{dir:'vid',size:{width:390,height:844}}});
await c.route(/manhaj-books\.aumanalbalushi\.workers\.dev/,async r=>{const h={...r.request().headers(),origin:'https://manhaj-sigma.vercel.app',referer:'https://manhaj-sigma.vercel.app/'};const res=await r.fetch({headers:h});await r.fulfill({response:res,headers:{...res.headers(),'access-control-allow-origin':'*','access-control-expose-headers':'*'}});});
const p=await c.newPage();p.setDefaultTimeout(20000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(B+'/');await p.waitForTimeout(2500);await p.goto(B+'/#/pdf/'+encodeURIComponent('12|العلوم البيئية - كتاب الطالب - الصف الثاني عشر - الفصل الأول'));await p.waitForTimeout(9000);await shot('load0');await p.locator('input[type=number]').first().waitFor({timeout:60000}).catch(async()=>{await shot('load1');});
const inp=p.locator('input[type=number]').first();
async function openAt(pg){await inp.fill(String(pg));await inp.press('Enter');await p.waitForTimeout(4500);const fb=p.locator('[data-p="'+pg+'"] .f3-btn').first();await fb.waitFor({state:'attached',timeout:45000});await fb.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(1200);await fb.click();await p.waitForTimeout(1200);}
async function tap(t){await p.locator('.lb-ctl button',{hasText:t}).first().click();await p.waitForTimeout(1300);}
async function shot(n){await p.screenshot({path:'out/'+n+'.png'});}
async function back(){await p.locator('.f3-back').click();await p.waitForTimeout(800);}
const opt=async()=>{await p.locator('.f3-opts button').first().click();await p.waitForTimeout(1500);};
await openAt(63);await shot('e0');await tap('من (ج) إلى (ب)');await shot('e1');await tap('من (ب) إلى (ج)');await p.waitForTimeout(1500);await tap('من (ب) إلى (أ)');await p.waitForTimeout(1500);await tap('من (ج) إلى (أ)');await p.waitForTimeout(1500);await shot('e2');await tap('إلى السؤال');await opt();await shot('e3');await back();
{const fb=p.locator('[data-p="63"] .f3-btn').nth(1);await fb.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(800);await fb.click();await p.waitForTimeout(1200);}
await tap('دون سيانيد');await p.waitForTimeout(4800);await shot('e4');await tap('مع سيانيد');await p.waitForTimeout(4800);await shot('e5');await tap('إلى السؤال');await opt();await shot('e6');await back();
await openAt(72);await tap('ابدأ الفصل');await p.waitForTimeout(5800);await shot('e7');for(let i=1;i<=5;i++){await tap('قِس البقعة '+i);}await shot('e8');await tap('إلى السؤال');await opt();await shot('e9');await back();
await openAt(79);await tap('أضئ الخيط بالمنشور');await p.waitForTimeout(5000);await shot('e10');await tap('إلى السؤال');await opt();await shot('e11');await back();
await p.goto(B+'/#/');await p.waitForTimeout(3000);console.log('HAS_ENV',await p.evaluate(()=>JSON.stringify((window.MOE_CATALOG||[]).filter(c=>/العلوم البيئية/.test(c.t)).map(c=>c.t))));
console.log('LIVE caches',await p.evaluate(async()=>JSON.stringify(await caches.keys())));
console.log('errs',JSON.stringify(errs));for(const o of [{a:'read'}]){const x=await fetch('https://manhaj-sigma.vercel.app/api/stats',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)});console.log('API',o.a,x.status,(await x.text()).slice(0,80));}await c.close();await b.close();})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
// rerun
// retry
// rerun
// retry
// rerun
// live
// rerun
// rerun
// live
// rerun
// retry
// live
// review
// rerun
// live
// rerun
