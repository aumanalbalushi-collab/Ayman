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
const opt=async()=>{await p.locator('.f3-opts button').first().click();await p.waitForTimeout(1500);};
await openAt(70);await tap('لوح الخارصين');await tap('لوح النحاس');await tap('صل السلك');await shot('g1');await tap('القنطرة');await p.waitForTimeout(1500);await shot('g2');await tap('الخارصين Zn');await tap('إلى السؤال');await opt();await shot('g3');await back();
await openAt(73);await tap('Cu²⁺/Cu');await tap('+0.34');await shot('s1');await tap('النصف-خلية الأخرى');await tap('Zn²⁺/Zn');await tap('−0.76');await shot('s2');await tap('إلى السؤال');await opt();await back();
await openAt(83);await tap('الخارصين في');await p.waitForTimeout(4500);await shot('m1');await tap('حدث تفاعل');await tap('النحاس في');await p.waitForTimeout(3000);await tap('لا يحدث');await shot('m2');await tap('إلى السؤال');await opt();await back();
await openAt(85);await tap('ماء الكلور');await tap('محلول KBr');await p.waitForTimeout(3000);await shot('h1');await tap('تجربة أخرى');await tap('ماء اليود');await tap('محلول KBr');await p.waitForTimeout(2000);await shot('h2');await tap('تجربة أخرى');await tap('ماء البروم');await tap('محلول KI');await p.waitForTimeout(2500);await shot('h3');await tap('إلى السؤال');await opt();await shot('h4');await back();
console.log('errs',JSON.stringify(errs));for(const o of [{a:'read'}]){const x=await fetch('https://manhaj-sigma.vercel.app/api/stats',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)});console.log('API',o.a,x.status,(await x.text()).slice(0,80));}await c.close();await b.close();})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
// rerun 1798362374
// rerun 1798362701
