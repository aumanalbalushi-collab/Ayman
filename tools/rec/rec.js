const {chromium,devices}=require('playwright');const B='http://localhost:8080';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],hasTouch:false,isMobile:false,recordVideo:{dir:'vid',size:{width:390,height:844}}});
await c.route(/manhaj-books\.aumanalbalushi\.workers\.dev/,async r=>{const h={...r.request().headers(),origin:'https://manhaj-sigma.vercel.app',referer:'https://manhaj-sigma.vercel.app/'};const res=await r.fetch({headers:h});await r.fulfill({response:res,headers:{...res.headers(),'access-control-allow-origin':'*','access-control-expose-headers':'*'}});});
const p=await c.newPage();p.setDefaultTimeout(20000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(B+'/');await p.waitForTimeout(2500);await p.goto(B+'/#/pdf/'+encodeURIComponent('12|الأحياء - كتاب الطالب - الصف الثاني عشر - الفصل الأول (1)'));await p.waitForTimeout(9000);await shot('load0');await p.locator('input[type=number]').first().waitFor({timeout:60000}).catch(async()=>{await shot('load1');});
const inp=p.locator('input[type=number]').first();
async function openAt(pg){await inp.fill(String(pg));await inp.press('Enter');await p.waitForTimeout(4500);const fb=p.locator('[data-p="'+pg+'"] .f3-btn').first();await fb.waitFor({state:'attached',timeout:45000});await fb.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(1200);await fb.click();await p.waitForTimeout(1200);}
async function tap(t){await p.locator('.lb-ctl button',{hasText:t}).first().click();await p.waitForTimeout(1300);}
async function shot(n){await p.screenshot({path:'out/'+n+'.png'});}
async function back(){await p.locator('.f3-back').click();await p.waitForTimeout(800);}
const opt=async()=>{await p.locator('.f3-opts button').first().click();await p.waitForTimeout(1500);};
await openAt(57);await shot('b0');await tap('Bb × Bb');await shot('b1');await p.getByRole('button',{name:'Bb × bb',exact:true}).click();await p.waitForTimeout(1300);await shot('b2');await tap('إلى السؤال');await opt();await shot('b3');await back();
await openAt(97);await tap('72°C');await tap('95°C');await shot('b4');await tap('60°C');await tap('72°C');await shot('b5');for(let i=0;i<2;i++){await tap('95°C');await tap('60°C');await tap('72°C');}await shot('b6');await tap('إلى السؤال');await opt();await shot('b7');await back();
await openAt(98);await shot('b8');await tap('شغّل التيار الكهربائي');await p.waitForTimeout(6500);await shot('b9');await tap('إلى السؤال');await opt();await shot('b10');await back();
await openAt(144);await tap('اغمس الشريط في محلول جلوكوز');await shot('b11');await tap('اغمس الشريط في محلول فركتوز');await shot('b12');await tap('اغمس الشريط في محلول سكروز');await tap('اغمس الشريط في محلول لاكتوز');await tap('إلى جهاز الاستشعار الحيوي');await tap('عيّنة فيها جلوكوز كثير');await shot('b13');await tap('إلى السؤال');await opt();await shot('b14');await back();
console.log('errs',JSON.stringify(errs));for(const o of [{a:'read'}]){const x=await fetch('https://manhaj-sigma.vercel.app/api/stats',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)});console.log('API',o.a,x.status,(await x.text()).slice(0,80));}await c.close();await b.close();})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
// rerun
// retry
// rerun
// retry
// rerun
// live
// rerun
// rerun
// live
// rerun
// retry
// live
// review
// rerun
