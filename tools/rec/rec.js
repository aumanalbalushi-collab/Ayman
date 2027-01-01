// bio b2 + page box
// bio b2 v2
// rec env b2 v4
// rec env b2 v3
// rec env b2 v2
const {chromium,devices}=require('playwright');const B='https://manhaj-sigma.vercel.app';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],hasTouch:false,isMobile:false,recordVideo:{dir:'vid',size:{width:390,height:844}}});
await c.route(/manhaj-books\.aumanalbalushi\.workers\.dev/,async r=>{const h={...r.request().headers(),origin:'https://manhaj-sigma.vercel.app',referer:'https://manhaj-sigma.vercel.app/'};const res=await r.fetch({headers:h});await r.fulfill({response:res,headers:{...res.headers(),'access-control-allow-origin':'*','access-control-expose-headers':'*'}});});
const p=await c.newPage();p.setDefaultTimeout(20000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(B+'/');await p.waitForTimeout(2500);await p.goto(B+'/#/pdf/'+encodeURIComponent('12|الأحياء - كتاب الطالب - الصف الثاني عشر - الفصل الأول (1)'));await p.waitForTimeout(9000);await shot('load0');await p.locator('input[type=number]').first().waitFor({timeout:60000}).catch(async()=>{await shot('load1');});
const inp=p.locator('input[type=number]').first();
async function openAt(pg){await inp.fill(String(pg));await inp.press('Enter');await p.waitForTimeout(4500);const fb=p.locator('[data-p="'+pg+'"] .f3-btn').first();await fb.waitFor({state:'attached',timeout:45000});await fb.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(1200);await fb.click();await p.waitForTimeout(1200);}
async function tap(t){await p.locator('.lb-ctl button',{hasText:t}).first().click();await p.waitForTimeout(1300);}
async function shot(n){await p.screenshot({path:'out/'+n+'.png'});}
async function back(){await p.locator('.f3-back').click();await p.waitForTimeout(800);}
const opt=async()=>{await p.locator('.f3-opts button').first().click();await p.waitForTimeout(1500);};
const X=async t=>{await p.getByRole('button',{name:t,exact:true}).click();await p.waitForTimeout(1200);};
await openAt(24);await shot('b0');await X('C');await shot('b0w');for(const b of ['T','A','C','G','T','C'])await X(b);await shot('b1');await tap('إلى السؤال');await opt();await shot('b2');await back();
await openAt(30);await X('G');await X('U');await X('U');await shot('t1');await tap('أظهر الكودون المضاد');await shot('t2');await tap('إلى السؤال');await opt();await shot('t3');await back();
await openAt(172);await back();await p.screenshot({path:'out/pg172.png',clip:{x:0,y:0,width:390,height:140}});await openAt(172);await tap('القطبان خارج المحور');await shot('x1');await tap('اغرز قطبًا');await shot('x2');await tap('نبّه المحور');await p.waitForTimeout(4500);await shot('x3');await tap('إلى السؤال');await opt();await shot('x4');await back();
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
