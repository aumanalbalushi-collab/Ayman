const {chromium,devices}=require('playwright');const B='http://localhost:8080';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],recordVideo:{dir:'vid',size:{width:390,height:844}}});
await c.route(/manhaj-books\.aumanalbalushi\.workers\.dev/,async r=>{const h={...r.request().headers(),origin:'https://manhaj-sigma.vercel.app',referer:'https://manhaj-sigma.vercel.app/'};const res=await r.fetch({headers:h});const rh={...res.headers(),'access-control-allow-origin':'*','access-control-expose-headers':'*'};await r.fulfill({response:res,headers:rh});});
const p=await c.newPage();p.setDefaultTimeout(30000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(B+'/');await p.waitForTimeout(2500);await p.goto(B+'/#/pdf/'+encodeURIComponent('12|الكيمياء - كتاب الطالب - الصف الثاني عشر - الفصل الأول'));await p.waitForTimeout(9000);await p.screenshot({path:'out/r.png'});
const inp=p.locator('input[type=number]').first();await inp.fill('124');await inp.press('Enter');await p.waitForTimeout(6000);
const fb=p.locator('.f3-btn').first();console.log('btn',await fb.count());await fb.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(2500);await p.screenshot({path:'out/page.png'});
await fb.click();await p.waitForTimeout(3500);await p.screenshot({path:'out/s1.png'});
for(let i=0;i<5;i++){await p.waitForTimeout(5900);await p.screenshot({path:'out/s'+(i+2)+'.png'});}
await p.waitForTimeout(1500);await p.locator('.f3-back').click();await p.waitForTimeout(2500);
console.log('errs',JSON.stringify(errs));await c.close();await b.close();})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
