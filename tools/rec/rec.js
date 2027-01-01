// pure math 12 v2
const {chromium,devices}=require('playwright');const B='http://localhost:8080';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],hasTouch:false,isMobile:false,recordVideo:{dir:'vid',size:{width:390,height:844}}});
await c.route(/manhaj-books\.aumanalbalushi\.workers\.dev/,async r=>{const h={...r.request().headers(),origin:'https://manhaj-sigma.vercel.app',referer:'https://manhaj-sigma.vercel.app/'};const res=await r.fetch({headers:h});await r.fulfill({response:res,headers:{...res.headers(),'access-control-allow-origin':'*','access-control-expose-headers':'*'}});});
const p=await c.newPage();p.setDefaultTimeout(30000);const errs=[];p.on('pageerror',e=>errs.push(e.message));require('fs').mkdirSync('out',{recursive:true});
const S=async n=>{await p.screenshot({path:'out/'+n+'.png'});};const W=ms=>p.waitForTimeout(ms);
const tap=async t=>{await p.locator('.lb-ctl button',{hasText:t}).first().click();await W(1300);};
const opt=async()=>{await p.locator('.f3-opts button').first().click();await W(1500);};
const back=async()=>{await p.locator('.f3-back').click();await W(800);};
const lab=async i=>{const bt=p.locator('#sublabs button').nth(i);await bt.scrollIntoViewIfNeeded();await W(600);await bt.click();await W(1500);};
await p.goto(B+'/');await W(3000);await p.getByText('الثاني عشر').first().click();await W(2500);
await p.getByText(/الرياضيات (البحتة|المتقدمة)/).first().click();await W(4000);await p.locator('#sublabs').scrollIntoViewIfNeeded();await W(1500);await S('M0');
await lab(0);await W(800);await S('r0');for(let i=0;i<3;i++)await tap('أضف قوسًا');await S('r1');for(let i=0;i<3;i++)await tap('أضف قوسًا');await S('r2');
await tap('حوّل زوايا');await S('r3');for(let i=0;i<3;i++)await tap('الزاوية التالية');await S('r4');for(let i=0;i<5;i++)await tap('الزاوية التالية');await S('r5');await tap('إلى السؤال');await W(600);await S('r6');await opt();await S('r7');await back();
await lab(1);await W(800);await S('a0');await p.locator('.lb-ctl button').nth(0).click();await W(1300);await p.locator('.lb-ctl button').nth(1).click();await W(1300);await S('a1');await p.locator('.lb-ctl button').nth(2).click();await W(1300);await S('a2');await tap('إلى المثال ٤');await S('a3');await tap('نق = ٦');await S('a4');await tap('نق = ٨');await S('a5');await tap('إلى السؤال');await W(600);await S('a6');await opt();await S('a7');await back();
console.log('errs',JSON.stringify(errs));await c.close();await b.close();})();
