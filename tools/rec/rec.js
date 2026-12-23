const {chromium,devices}=require('playwright');const B='http://localhost:8080';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],recordVideo:{dir:'vid',size:{width:390,height:844}}});
const p=await c.newPage();p.setDefaultTimeout(30000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(B+'/#/subject/12/'+encodeURIComponent('الكيمياء'));await p.waitForTimeout(3000);
await p.locator('button:has-text("فتح الكتاب")').first().click();await p.waitForTimeout(1000);
await p.locator('button:has-text("اقرأ الآن داخل التطبيق")').click();await p.waitForTimeout(8000);
const inp=p.locator('input[type=number]').first();await inp.fill('124');await inp.press('Enter');await p.waitForTimeout(6000);
const fb=p.locator('.f3-btn').first();console.log('btn',await fb.count());await fb.scrollIntoViewIfNeeded();await p.waitForTimeout(2500);await p.screenshot({path:'out/page.png'});
await fb.click();await p.waitForTimeout(3500);await p.screenshot({path:'out/s1.png'});
for(let i=0;i<5;i++){await p.waitForTimeout(5900);await p.screenshot({path:'out/s'+(i+2)+'.png'});}
await p.waitForTimeout(1500);await p.locator('.f3-back').click();await p.waitForTimeout(2500);
console.log('errs',JSON.stringify(errs));await c.close();await b.close();})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
