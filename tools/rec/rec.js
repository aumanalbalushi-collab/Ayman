// labs list + phys11 v2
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
await p.getByText('الكيمياء').first().click();await W(4000);await p.locator('#sublabs').scrollIntoViewIfNeeded();await W(1500);await S('L1');await lab(0);await S('L2');await back();
await p.goto(B+'/#/pick');await W(2500);await p.getByText('الحادي عشر').first().click();await W(2500);await p.getByText('الفيزياء').first().click();await W(4000);
await p.locator('#sublabs').scrollIntoViewIfNeeded();await W(1500);await S('P0');
await lab(0);await S('b0');await tap('اضغط المكابح');await W(3800);await S('b1');await tap('إلى السؤال');await opt();await S('b2');await back();
await lab(1);for(const h of ['0.27','0.39','0.56','0.70','0.90']){await tap('أسقط من '+h);await W(1800);}await S('g1');await tap('احسب g');await S('g2');await tap('إلى السؤال');await opt();await S('g3');await back();
await lab(2);await tap('اقذف الحجر');await W(4200);await S('t1');await tap('إلى السؤال');await opt();await S('t2');await back();
await lab(3);await tap('الدراجة');await W(2500);await S('f1');await tap('السيارة');await W(2500);await S('f2');await tap('إلى السؤال');await opt();await S('f3');await back();
console.log('errs',JSON.stringify(errs));await c.close();await b.close();})();
