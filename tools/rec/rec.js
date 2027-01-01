// live v78
const {chromium,devices}=require('playwright');const B='https://manhaj-sigma.vercel.app';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],hasTouch:false,isMobile:false,recordVideo:{dir:'vid',size:{width:390,height:844}}});
await c.route(/manhaj-books\.aumanalbalushi\.workers\.dev/,async r=>{const h={...r.request().headers(),origin:'https://manhaj-sigma.vercel.app',referer:'https://manhaj-sigma.vercel.app/'};const res=await r.fetch({headers:h});await r.fulfill({response:res,headers:{...res.headers(),'access-control-allow-origin':'*','access-control-expose-headers':'*'}});});
const p=await c.newPage();p.setDefaultTimeout(30000);const errs=[];p.on('pageerror',e=>errs.push(e.message));require('fs').mkdirSync('out',{recursive:true});
const S=async n=>{await p.screenshot({path:'out/'+n+'.png'});};const W=ms=>p.waitForTimeout(ms);
const tap=async t=>{await p.locator('.lb-ctl button',{hasText:t}).first().click();await W(1300);};
const opt=async()=>{await p.locator('.f3-opts button').first().click();await W(1500);};
const back=async()=>{await p.locator('.f3-back').click();await W(800);};
const lab=async i=>{const bt=p.locator('#sublabs button').nth(i);await bt.scrollIntoViewIfNeeded();await W(600);await bt.click();await W(1500);};
await p.goto(B+'/');await W(3000);await p.getByText('الثاني عشر').first().click();await W(2500);
await p.getByText('الرياضيات التطبيقية').first().click();await W(4000);await p.locator('#sublabs').scrollIntoViewIfNeeded();await W(1500);
await lab(1);for(let i=0;i<6;i++)await tap('س أكبر');await tap('ما القاعدة');await tap('إلى السؤال');await W(800);
console.log('H4',await p.evaluate(()=>[...document.querySelectorAll('.f3-ov h4')].map(e=>e.textContent).join('|')));await opt();await back();
await lab(0);for(let i=0;i<5;i++)await tap('س أكبر');await tap('أضف منحنى');await tap('إلى السؤال');await W(800);await S('x1');
console.log('H4b',await p.evaluate(()=>[...document.querySelectorAll('.f3-ov h4')].map(e=>e.textContent).join('|')));await opt();await back();
const src=await (await p.request.get(B+'/fig3d.js')).text();console.log('SRC kitab',(src.match(/h: "سؤال من الكتاب"/g)||[]).length,'default',src.includes('(q.h || "سؤال على الدرس")'));
console.log('LIVE caches',await p.evaluate(async()=>JSON.stringify(await caches.keys())));
console.log('errs',JSON.stringify(errs));await c.close();await b.close();})();
