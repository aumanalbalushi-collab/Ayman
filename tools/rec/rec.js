// live v76 final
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
await p.getByText('الرياضيات التطبيقية').first().click();await W(4000);await p.locator('#sublabs').scrollIntoViewIfNeeded();await W(1500);await S('M0');
await lab(0);for(let i=0;i<5;i++)await tap('س أكبر');await S('e1');await tap('أضف منحنى');await S('e2');await tap('إلى السؤال');await S('e3');await opt();await back();
await lab(1);for(let i=0;i<6;i++)await tap('س أكبر');await tap('ما القاعدة');await tap('إلى السؤال');await opt();await S('t3');await back();
await p.evaluate(()=>window.__openLab('capd'));await W(2500);await tap('ابدأ التفريغ');await W(6000);await S('c1');
const bad=await p.evaluate(()=>[...document.querySelectorAll('.f3-msg,.f3-cap p,.f3-opts button,.lb-ctl button')].map(e=>e.textContent).filter(t=>t.includes('^')));console.log('CARET',JSON.stringify(bad));
await p.evaluate(()=>document.querySelectorAll('.f3-ov').forEach(o=>o.remove()));
const ids=(await (await fetch(B+'/pdfview.js')).text()).match(/id: "(\w+)", x:/g).map(x=>x.slice(5,-5));const U=[...new Set(ids)];let ok=0;
for(const id of U){const e0=errs.length;try{await p.evaluate(i=>window.__openLab(i),id);await W(1000);const o=await p.evaluate(()=>!!document.querySelector('.f3-ov canvas'));const bt=p.locator('.lb-ctl button').first();if(await bt.count()){await bt.click();await W(900);}
const c=await p.evaluate(()=>[...document.querySelectorAll('.f3-ov')].map(o=>o.textContent).join(' ').includes('^'));if(c)console.log('CARET_IN',id);
await p.locator('.f3-ov button',{hasText:'العودة إلى الكتاب'}).first().click();await W(400);if(o&&errs.length===e0)ok++;else console.log('LAB_BAD',id);}catch(e){console.log('LAB_BAD',id,e.message.slice(0,80));}}
console.log('LABS',U.length,'ok',ok);console.log('LIVE caches',await p.evaluate(async()=>JSON.stringify(await caches.keys())));
console.log('errs',JSON.stringify(errs));await c.close();await b.close();})();
