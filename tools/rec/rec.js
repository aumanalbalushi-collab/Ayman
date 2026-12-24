const {chromium,devices}=require('playwright');const B='http://localhost:8080';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],hasTouch:false,isMobile:false,recordVideo:{dir:'vid',size:{width:390,height:844}}});
await c.route(/manhaj-books\.aumanalbalushi\.workers\.dev/,async r=>{const h={...r.request().headers(),origin:'https://manhaj-sigma.vercel.app',referer:'https://manhaj-sigma.vercel.app/'};const res=await r.fetch({headers:h});await r.fulfill({response:res,headers:{...res.headers(),'access-control-allow-origin':'*','access-control-expose-headers':'*'}});});
const p=await c.newPage();p.setDefaultTimeout(20000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(B+'/');await p.waitForTimeout(2500);await p.goto(B+'/#/pdf/'+encodeURIComponent('12|الكيمياء - كتاب الطالب - الصف الثاني عشر - الفصل الأول'));await p.waitForTimeout(9000);
const inp=p.locator('input[type=number]').first();
async function openAt(pg){await inp.fill(String(pg));await inp.press('Enter');await p.waitForTimeout(4500);const fb=p.locator('[data-p="'+pg+'"] .f3-btn').first();await fb.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(1200);await fb.click();await p.waitForTimeout(1200);}
async function tap(t){await p.locator('.lb-ctl button',{hasText:t}).first().click();await p.waitForTimeout(1300);}
async function shot(n){await p.screenshot({path:'out/'+n+'.png'});}
async function back(){await p.locator('.f3-back').click();await p.waitForTimeout(800);}
// 1 proton
await openAt(23);await tap('H₂O');await tap('HCl');await p.waitForTimeout(1200);await shot('l1a');await tap('التفاعل التالي');await tap('H₂O');await p.waitForTimeout(1200);await shot('l1b');await tap('إلى السؤال');await p.locator('.f3-opts button').first().click();await p.waitForTimeout(1500);await shot('l1c');await back();
// 2 pH
await openAt(32);for(const s of ['عصير الليمون','الماء النقي','ماء البحر','الخل','ماء صابوني']){await tap(s);await p.waitForTimeout(500);if(s==='عصير الليمون'){await shot('l2a');await tap('قاعدي');}const k=s==='الماء النقي'?'متعادل':(s==='ماء البحر'||s==='ماء صابوني')?'قاعدي':'حمضي';await tap(k);}await shot('l2b');await back();
// 3 titration
await openAt(40);await tap('البروموثايمول');for(let i=0;i<19;i++){await p.locator('.lb-ctl button',{hasText:'أضف 1 mL'}).click();await p.waitForTimeout(150);}await shot('l3a');await tap('أضف 0.5 mL');await tap('أضف 0.5 mL');await shot('l3b');await tap('توقّف');await shot('l3c');await back();
// 4 AgCl
await openAt(46);await tap('أضف AgCl');await shot('l4a');await tap('أضف محلول NaCl');await p.waitForTimeout(2000);await shot('l4b');await back();
// 5 buffer
await openAt(54);await tap('قطرة HCl');await tap('قطرة HCl');await tap('قطرة NaOH');await shot('l5a');await tap('إلى السؤال');await p.locator('.f3-opts button').first().click();await p.waitForTimeout(1200);await shot('l5b');await back();
console.log('errs',JSON.stringify(errs));for(const o of [{a:'hit',f:0},{a:'read'}]){const x=await fetch('https://manhaj-sigma.vercel.app/api/stats',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)});console.log('API',o.a,x.status,(await x.text()).slice(0,80));}await c.close();await b.close();})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
