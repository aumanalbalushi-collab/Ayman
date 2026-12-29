const {chromium,devices}=require('playwright');const B='https://manhaj-sigma.vercel.app';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],hasTouch:false,isMobile:false,recordVideo:{dir:'vid',size:{width:390,height:844}}});
await c.route(/manhaj-books\.aumanalbalushi\.workers\.dev/,async r=>{const h={...r.request().headers(),origin:'https://manhaj-sigma.vercel.app',referer:'https://manhaj-sigma.vercel.app/'};const res=await r.fetch({headers:h});await r.fulfill({response:res,headers:{...res.headers(),'access-control-allow-origin':'*','access-control-expose-headers':'*'}});});
const p=await c.newPage();p.setDefaultTimeout(20000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(B+'/');await p.waitForTimeout(2500);await p.goto(B+'/#/pdf/'+encodeURIComponent('12|الفيزياء - كتاب الطالب - الصف الثاني عشر - الفصل الأول'));await p.waitForTimeout(9000);await shot('load0');await p.locator('input[type=number]').first().waitFor({timeout:60000}).catch(async()=>{await shot('load1');});
const inp=p.locator('input[type=number]').first();
async function openAt(pg){await inp.fill(String(pg));await inp.press('Enter');await p.waitForTimeout(4500);const fb=p.locator('[data-p="'+pg+'"] .f3-btn').first();await fb.waitFor({state:'attached',timeout:45000});await fb.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(1200);await fb.click();await p.waitForTimeout(1200);}
async function tap(t){await p.locator('.lb-ctl button',{hasText:t}).first().click();await p.waitForTimeout(1300);}
async function shot(n){await p.screenshot({path:'out/'+n+'.png'});}
async function back(){await p.locator('.f3-back').click();await p.waitForTimeout(800);}
const S=async(l)=>{await p.waitForTimeout(400);const t=await p.evaluate(()=>{const c=document.querySelector('.f3-cap');return c?c.innerText.replace(/[\u2066\u2069]/g,'').replace(/\s+/g,' '):''});console.log('TXT',l,'|',t);};
const opt=async(l)=>{try{await p.locator('.f3-opts button').first().click({timeout:5000});}catch(e){console.log('TXT MISSING',l,'quiz');return;}await p.waitForTimeout(1200);await S(l+' quiz');};
const T=async(x,l)=>{try{await p.locator('.lb-ctl button',{hasText:x}).first().click({timeout:5000});await p.waitForTimeout(1300);await S(l+' '+x);}catch(e){console.log('TXT MISSING',l,x);}};
await openAt(25);await S('grav');await T('أبعد الجسم','grav');await T('1/4','grav');await T('أبعد الجسم','grav');await T('1/9','grav');await T('إلى السؤال','go');await S('grav Q');await opt('grav');await back();
await openAt(35);await S('orbit');for(let i=0;i<7;i++)await tap('+ 5000 km');await T('+ 500 km','orbit');await T('إلى السؤال','go');await S('orbit Q');await opt('orbit');await back();
await openAt(49);await S('plates');await T('V + 1000','plates');await T('d × 2','plates');await T('d ÷ 2','plates');await T('V − 1000','plates');await T('إلى السؤال','go');await S('plates Q');await opt('plates');await back();
await openAt(52);await S('beam');await T('اللوح العلوي موجب','beam');await T('ضاعف فرق الجهد','beam');await T('اللوح العلوي سالب','beam');await T('إلى السؤال','go');await S('beam Q');await opt('beam');await back();
await openAt(55);await S('coul');await T('المسافة 2 cm','coul');await T('المسافة 8 cm','coul');await T('إلى السؤال','go');await S('coul Q');await opt('coul');await back();
await openAt(84);await S('res');await T('ضاعف الطول','res');await T('ضاعف مساحة المقطع','res');await T('نصّف الطول','res');await T('إلى السؤال','go');await S('res Q');await opt('res');await back();
await openAt(88);await S('kir');await T('6.5 A','kir');await T('إلى القانون الثاني','kir');await T('4.0 V','kir');await T('0.10 A','kir');await T('إلى السؤال','go');await S('kir Q');await opt('kir');await back();
await openAt(94);await S('emf');await T('ابدأ: R = 13.5 Ω','emf');for(let i=0;i<3;i++)await T('قلّل المقاومة المتغيّرة','emf');await T('r = 1.5 Ω','emf');await T('إلى السؤال','go');await S('emf Q');await opt('emf');await back();
await openAt(98);await S('div');await T('R₂ = 100 Ω','div');await T('R₂ = 600 Ω','div');await T('R₂ = 200 Ω','div');await T('إلى السؤال','go');await S('div Q');await opt('div');await back();
await openAt(121);await S('capq');await T('V = 3.0 V','capq');await T('V = 6.0 V','capq');await T('V = 9.0 V','capq');await T('إلى السؤال','go');await S('capq Q');await opt('capq');await back();
await openAt(124);await S('capw');for(let i=0;i<4;i++)await T('أضف 1.0 mC','capw');await T('إلى السؤال','go');await S('capw Q');await opt('capw');await back();
await openAt(125);await S('capc');await T('على التوازي','capc');await T('على التوالي','capc');await T('إلى السؤال','go');await S('capc Q');await opt('capc');await back();
await openAt(134);await S('capd');await tap('ابدأ التفريغ');await p.waitForTimeout(7000);await S('capd end');await T('اقرأ التيار عند t = τ','capd');await T('كم يلزم ليصل التيار إلى 0.10 A؟','capd');await T('0.42 s','capd');await T('إلى السؤال','go');await S('capd Q');await opt('capd');await back();
await openAt(149);await S('magf');await T('I = 0.10 A','magf');await T('I = 0.20 A','magf');await T('ضع السلك موازيًا للمجال','magf');await T('إلى السؤال','go');await S('magf Q');await opt('magf');await back();
await openAt(152);await S('motor');await T('احسب القوة على الضلع','motor');await T('احسب عزم الازدواج','motor');await T('إلى السؤال','go');await S('motor Q');await opt('motor');await back();
await openAt(161);await S('flux');await T('θ = 0°','flux');await T('θ = 60°','flux');await T('θ = 90°','flux');await T('احسب الفيض الكلي','flux');await T('إلى السؤال','go');await S('flux Q');await opt('flux');await back();
await openAt(163);await S('fara');await T('v = 1.5 m s⁻¹','fara');await T('v = 3.0 m s⁻¹','fara');await T('v = 6.0 m s⁻¹','fara');await T('إلى السؤال','go');await S('fara Q');await opt('fara');await back();
for(const pg of [90,128]){await openAt(pg);const t=await p.evaluate(()=>{const b=document.querySelector('.f3-tt b');return b?b.textContent:'NONE'});console.log('LIVE',pg,t);await back();}
for(const r of ['630/937','633/940']){await p.goto(B+'/#/zwi/'+r);await p.waitForTimeout(12000);const st=await p.evaluate(()=>({audio:document.querySelectorAll('audio').length,canvas:document.querySelectorAll('canvas').length,txt:document.body.innerText.slice(0,220).replace(/\s+/g,' ')}));console.log('ZWI',r,JSON.stringify(st));await shot('zwi'+r.replace('/','_'));}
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
