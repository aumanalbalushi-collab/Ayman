const {chromium,devices}=require('playwright');const B='http://localhost:8080';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],hasTouch:false,isMobile:false,recordVideo:{dir:'vid',size:{width:390,height:844}}});
await c.route(/manhaj-books\.aumanalbalushi\.workers\.dev/,async r=>{const h={...r.request().headers(),origin:'https://manhaj-sigma.vercel.app',referer:'https://manhaj-sigma.vercel.app/'};const res=await r.fetch({headers:h});await r.fulfill({response:res,headers:{...res.headers(),'access-control-allow-origin':'*','access-control-expose-headers':'*'}});});
const p=await c.newPage();p.setDefaultTimeout(20000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(B+'/');await p.waitForTimeout(2500);await p.goto(B+'/#/pdf/'+encodeURIComponent('12|الفيزياء - كتاب الطالب - الصف الثاني عشر - الفصل الأول'));await p.waitForTimeout(9000);await shot('load0');await p.locator('input[type=number]').first().waitFor({timeout:60000}).catch(async()=>{await shot('load1');});
const inp=p.locator('input[type=number]').first();
async function openAt(pg){await inp.fill(String(pg));await inp.press('Enter');await p.waitForTimeout(4500);const fb=p.locator('[data-p="'+pg+'"] .f3-btn').first();await fb.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(1200);await fb.click();await p.waitForTimeout(1200);}
async function tap(t){await p.locator('.lb-ctl button',{hasText:t}).first().click();await p.waitForTimeout(1300);}
async function shot(n){await p.screenshot({path:'out/'+n+'.png'});}
async function back(){await p.locator('.f3-back').click();await p.waitForTimeout(800);}
const opt=async()=>{await p.locator('.f3-opts button').first().click();await p.waitForTimeout(1500);};
await openAt(25);await tap('أبعد الجسم');await tap('1/4');await shot('f1');await tap('أبعد الجسم');await tap('1/9');await tap('إلى السؤال');await opt();await back();
await openAt(35);for(let i=0;i<7;i++)await tap('+ 5000 km');await shot('f2');await tap('− 5000 km');await tap('+ 500 km');await tap('+ 500 km');await p.waitForTimeout(800);await shot('f3');await tap('إلى السؤال');await opt();await back();
await openAt(49);await tap('V + 1000');await tap('d × 2');await shot('f4');await tap('d ÷ 2');await tap('V − 1000');await tap('إلى السؤال');await opt();await back();
await openAt(52);await tap('اللوح العلوي موجب');await p.waitForTimeout(1500);await shot('f5');await tap('ضاعف فرق الجهد');await tap('اللوح العلوي سالب');await p.waitForTimeout(1500);await shot('f6');await tap('إلى السؤال');await opt();await back();
await openAt(55);await tap('المسافة 2 cm');await shot('f7');await tap('المسافة 8 cm');await tap('المسافة 4 cm');await tap('إلى السؤال');await opt();await shot('f8');await back();
console.log('errs',JSON.stringify(errs));for(const o of [{a:'read'}]){const x=await fetch('https://manhaj-sigma.vercel.app/api/stats',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)});console.log('API',o.a,x.status,(await x.text()).slice(0,80));}await c.close();await b.close();})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
// rerun
