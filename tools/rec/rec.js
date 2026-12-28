const {chromium,devices}=require('playwright');const B='http://localhost:8080';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],hasTouch:false,isMobile:false,recordVideo:{dir:'vid',size:{width:390,height:844}}});
await c.route(/manhaj-books\.aumanalbalushi\.workers\.dev/,async r=>{const h={...r.request().headers(),origin:'https://manhaj-sigma.vercel.app',referer:'https://manhaj-sigma.vercel.app/'};const res=await r.fetch({headers:h});await r.fulfill({response:res,headers:{...res.headers(),'access-control-allow-origin':'*','access-control-expose-headers':'*'}});});
const p=await c.newPage();p.setDefaultTimeout(20000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(B+'/');await p.waitForTimeout(2500);await p.goto(B+'/#/pdf/'+encodeURIComponent('12|الفيزياء - كتاب الطالب - الصف الثاني عشر - الفصل الأول'));await p.waitForTimeout(9000);await shot('load0');await p.locator('input[type=number]').first().waitFor({timeout:60000}).catch(async()=>{await shot('load1');});
const inp=p.locator('input[type=number]').first();
async function openAt(pg){await inp.fill(String(pg));await inp.press('Enter');await p.waitForTimeout(4500);const fb=p.locator('[data-p="'+pg+'"] .f3-btn').first();await fb.waitFor({state:'attached',timeout:45000});await fb.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(1200);await fb.click();await p.waitForTimeout(1200);}
async function tap(t){await p.locator('.lb-ctl button',{hasText:t}).first().click();await p.waitForTimeout(1300);}
async function shot(n){await p.screenshot({path:'out/'+n+'.png'});}
async function back(){await p.locator('.f3-back').click();await p.waitForTimeout(800);}
const opt=async()=>{await p.locator('.f3-opts button').first().click();await p.waitForTimeout(1500);};
await openAt(121);await shot('h0');await tap('V = 3.0 V');await tap('V = 9.0 V');await shot('h1');await tap('V = 6.0 V');await tap('إلى السؤال');await opt();await shot('h1q');await back();
await openAt(124);for(let i=0;i<4;i++)await tap('أضف 1.0 mC');await shot('h2');await tap('إلى السؤال');await opt();await shot('h2q');await back();
await openAt(125);await tap('على التوازي');await shot('h3');await tap('على التوالي');await shot('h4');await tap('إلى السؤال');await opt();await shot('h4q');await back();
await openAt(134);await shot('h5');await tap('ابدأ التفريغ');await p.waitForTimeout(7000);await tap('اقرأ التيار عند t = τ');await shot('h6');await tap('كم يلزم ليصل التيار إلى 0.10 A؟');await tap('0.30 s');await tap('0.42 s');await shot('h7');await tap('إلى السؤال');await opt();await shot('h8');await back();
console.log('errs',JSON.stringify(errs));for(const o of [{a:'read'}]){const x=await fetch('https://manhaj-sigma.vercel.app/api/stats',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)});console.log('API',o.a,x.status,(await x.text()).slice(0,80));}await c.close();await b.close();})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
// rerun
// retry
// rerun
// retry
// rerun
// live
// rerun
// rerun
