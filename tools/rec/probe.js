const H={origin:'https://manhaj-sigma.vercel.app',referer:'https://manhaj-sigma.vercel.app/','user-agent':'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1'};
const CF='https://manhaj-books.aumanalbalushi.workers.dev/';
(async()=>{for(const r of [2,3]){for(let t=0;t<3;t++){const x=await fetch(CF+'?r='+r+'&p=index.json',{headers:H});const b=await x.text();console.log('PROBE idx',r,x.status,b.slice(0,80).replace(/\s+/g,' '));await new Promise(z=>setTimeout(z,4000));}}
 const x=await fetch(CF+'?r=3&p=m/ict-g12-cls12-phys-p1.pdf.000',{headers:{...H,Range:'bytes=0-7'}});console.log('PROBE cachedphys',x.status);
})().catch(e=>console.log('PROBE ERR',e.message));
