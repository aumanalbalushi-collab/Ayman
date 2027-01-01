// pure math 12 b4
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
await p.getByText(/الرياضيات (البحتة|المتقدمة)/).first().click();await W(4000);await p.locator('#sublabs').scrollIntoViewIfNeeded();await W(1500);
await lab(6);await W(800);await S('t0');for(let i=0;i<4;i++){await p.locator('.lb-ctl button').nth(i).click();await W(1400);await S('t'+(i+1));}await p.locator('.lb-ctl button').nth(2).click();await W(900);await tap('إلى السؤال');await W(600);await opt();await S('t6');await back();
await lab(7);await W(800);for(let i=0;i<7;i++){await tap('حرّك النقطة');if(i==1||i==3)await S('s'+i);}await S('s6');await tap('اختبار المشتقة');await S('s7');await tap('ما نوع النقطة');await S('s8');await tap('النقطة الثانية');await tap('ما نوع النقطة');await S('s9');await tap('إلى السؤال');await W(600);await opt();await S('s10');await back();
console.log('errs',JSON.stringify(errs));await c.close();await b.close();})();
