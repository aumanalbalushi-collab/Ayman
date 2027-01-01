// nav probe
const {chromium,devices}=require('playwright');const B='https://manhaj-sigma.vercel.app';
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13']});const p=await c.newPage();require('fs').mkdirSync('out',{recursive:true});
const S=async n=>{await p.screenshot({path:'out/'+n+'.png'});};
const T=async n=>console.log('TX',n,JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('button,a,[role=button],.card,h1,h2,h3')].filter(e=>e.offsetParent).map(e=>e.textContent.trim().replace(/\s+/g,' ').slice(0,40)).filter(Boolean).slice(0,60))));
await p.goto(B+'/');await p.waitForTimeout(5000);await S('n0');await T('n0');console.log('URL',p.url());
const clk=async t=>{const l=p.getByText(t,{exact:false}).first();if(await l.count()){await l.click();await p.waitForTimeout(3000);return true}console.log('NOTFOUND',t);return false;};
if(await clk('الثاني عشر')){await S('n1');await T('n1');console.log('URL',p.url());}
if(await clk('الكيمياء')){await S('n2');await T('n2');console.log('URL',p.url());}
if(await clk('كتاب الطالب')){await p.waitForTimeout(8000);await S('n3');await T('n3');console.log('URL',p.url());}
await b.close();})();
