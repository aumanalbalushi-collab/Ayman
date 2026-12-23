const {chromium,devices}=require('playwright');const B='http://localhost:8080';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],hasTouch:false,isMobile:false,recordVideo:{dir:'vid',size:{width:390,height:844}}});
await c.route(/manhaj-books\.aumanalbalushi\.workers\.dev/,async r=>{const h={...r.request().headers(),origin:'https://manhaj-sigma.vercel.app',referer:'https://manhaj-sigma.vercel.app/'};const res=await r.fetch({headers:h});await r.fulfill({response:res,headers:{...res.headers(),'access-control-allow-origin':'*','access-control-expose-headers':'*'}});});
const p=await c.newPage();p.setDefaultTimeout(30000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(B+'/');await p.waitForTimeout(2500);await p.goto(B+'/#/pdf/'+encodeURIComponent('12|الكيمياء - كتاب الطالب - الصف الثاني عشر - الفصل الأول'));await p.waitForTimeout(9000);
const inp=p.locator('input[type=number]').first();await inp.fill('124');await inp.press('Enter');await p.waitForTimeout(6000);
const fb=p.locator('.f3-btn').first();await fb.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(2000);await fb.click();await p.waitForTimeout(2500);
async function target(k){return await p.evaluate(()=>0)}
// اسحب جزيئًا إلى أقرب أيون مضيء: نجد موقعه من شكل الإضاءة بقراءة الإطار
async function drag(toKey,oxy){
  await p.locator(oxy?'.f3-seg button[data-o="1"]':'.f3-seg button[data-o="0"]').click();await p.waitForTimeout(400);
  const w=await p.locator('.f3-tray .f3-w').first().boundingBox();
  const t=await p.evaluate(k=>window.__F3T&&window.__F3T(k),toKey);
  await p.mouse.move(w.x+w.width/2,w.y+w.height/2);await p.mouse.down();
  for(let i=1;i<=14;i++){await p.mouse.move(w.x+w.width/2+(t.x-w.x-w.width/2)*i/14,w.y+w.height/2+(t.y-w.y-w.height/2)*i/14);await p.waitForTimeout(35);}
  await p.mouse.up();await p.waitForTimeout(1500);
}
await drag('C',false);await p.screenshot({path:'out/s1.png'});await p.waitForTimeout(800);
for(let i=0;i<4;i++)await drag('C',true);await p.screenshot({path:'out/s2.png'});await p.waitForTimeout(1500);
await drag('A',true);await p.waitForTimeout(500);
for(let i=0;i<4;i++)await drag('A',false);await p.waitForTimeout(3500);await p.screenshot({path:'out/s3.png'});
await p.locator('.f3-opts button').nth(1).click();await p.waitForTimeout(1200);await p.locator('.f3-opts button').nth(0).click();await p.waitForTimeout(3500);await p.screenshot({path:'out/s4.png'});
await p.locator('.f3-back').click();await p.waitForTimeout(2000);
console.log('errs',JSON.stringify(errs));await c.close();await b.close();})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
