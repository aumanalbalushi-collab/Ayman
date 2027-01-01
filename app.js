if(!window.arN){window.arN=function(n,w){var F={"درجة":["درجة واحدة","درجتان","درجات","درجة"],"دقيقة":["دقيقة واحدة","دقيقتان","دقائق","دقيقة"],"كتاب":["كتاب واحد","كتابان","كتب","كتاباً"],"سؤال":["سؤال واحد","سؤالان","أسئلة","سؤالاً"],"ملف":["ملف واحد","ملفان","ملفات","ملفاً"]};w=w==="ملفاً"?"ملف":w;w=w==="سؤالاً"||w==="أسئلة"?"سؤال":w;var f=F[w],x=Number(n),d=function(v){return String(v).replace(/\d/g,function(c){return "٠١٢٣٤٥٦٧٨٩"[c]}).replace(".","٫")};if(!f||isNaN(x))return d(n)+" "+w;if(x!==Math.floor(x))return d(x)+" "+f[3];if(x===1)return f[0];if(x===2)return f[1];var r=x%100;return d(x)+" "+(r>=3&&r<=10?f[2]:f[3])}}
function QN(n){return AR(n)+' '+(n>2&&n<11?'أسئلة':'سؤالًا')}function UN(n){return n===1?'وحدة واحدة':n===2?'وحدتان':AR(n)+' '+(n>2&&n<11?'وحدات':'وحدة')}function PN(n){return AR(n)+' '+(n>2&&n<11?'صفحات':'صفحة')}
"use strict";
/* ================= الإعدادات ================= */
var CDN="https://raw.githubusercontent.com/aumanalbalushi-collab/Ayman/bc3c1bdfa640617dcde1a91bd7bb90797249d21c/";
var DIRS={g11hw:"g11-hw",g12hw:"g12-hw",g12world:"g12-world",g11hist:"g11-hist"};
var PAGE=function(id,n){return CDN+"pages/"+(DIRS[id]||id)+"/"+n+".webp"};
var $=function(s,r){return (r||document).querySelector(s)};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var AR=function(n){return String(n).replace(/\d/g,function(d){return"٠١٢٣٤٥٦٧٨٩"[d]})};
var GN={1:"الأول",2:"الثاني",3:"الثالث",4:"الرابع",5:"الخامس",6:"السادس",7:"السابع",8:"الثامن",9:"التاسع",10:"العاشر",11:"الحادي عشر",12:"الثاني عشر"};
var GRADES=[1,2,3,4,5,6,7,8,9,10,11,12];
var band=function(g){return g<=9?"a":g<=11?"b":"c"};
var IC={
 book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M9 8h7"/>',
 quiz:'<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="m8.5 9 1.5 1.5L13 7.5M8.5 15l1.5 1.5L13 13.5M15 9h2.5M15 15h2.5"/>',
 dl:'<path d="M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5M4 17v2.5A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5V17"/>',
 game:'<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7.5 10.5v4M5.5 12.5h4M15.5 11.5h.01M18 13.5h.01"/>',
 chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 spec:'<path d="M5 4h14v16H5zM9 9h6M9 13h6M9 17h3"/>',
 home:'<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
 back:'<path d="m9 6 6 6-6 6"/>',next:'<path d="m15 6-6 6 6 6"/>',
 star:'<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8L3.5 9.7l5.9-.8z"/>',
 note:'<path d="M5 4h11l3 3v13H5zM8 10h8M8 14h8M8 18h4"/>',
 menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
 zoom:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5M11 8v6M8 11h6"/>',
 inst:'<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M12 7v7m0 0-3-3m3 3 3-3M10 18.5h4"/>',
 share:'<circle cx="6" cy="12" r="2.3"/><circle cx="17.5" cy="6" r="2.3"/><circle cx="17.5" cy="18" r="2.3"/><path d="m8 11 7.5-4M8 13l7.5 4"/>',
 trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5c0 3 1 4.5 3.5 5M16 6h3.5c0 3-1 4.5-3.5 5M12 13v4m-3.5 3h7M10 17h4"/>',
 flash:'<rect x="3" y="6" width="14" height="12" rx="2.5"/><path d="M7 3h13a1 1 0 0 1 1 1v11"/>',
 clock:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4.5l3 1.5M9.5 3h5"/>',
 check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
 file:'<path d="M6 3h8l5 5v13H6zM14 3v5h5M9 14h6M9 17h4"/>',
 offline:'<path d="M12 4v10m0 0-3.5-3.5M12 14l3.5-3.5M5 18h14"/>',
 note2:'<path d="M5 3h14v18l-7-4-7 4z"/>',
 fire:'<path d="M12 21c-3.9 0-7-2.8-7-6.6 0-3.1 2-5.2 3.6-6.9.4 1.6 1.3 2.8 2.6 3.4C11 7.4 12.4 4.6 15 3c-.3 2.6.8 4.4 2.2 6 1.1 1.3 1.8 2.9 1.8 4.6C19 18 15.9 21 12 21z"/>',
 xp:'<path d="m12 2.8 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.6l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/>',
 logo:'<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z" stroke="#fff"/><path d="M12 6.5v13" stroke="#D7A649" stroke-width="2.4"/>',
 play:'<path d="M8 5.5v13l10.5-6.5z"/>',
 chev:'<path d="m6 9 6 6 6-6"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
 grid:'<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
 bolt:'<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>',
 aa:'<path d="M3 19 8 6l5 13"/><path d="M4.8 14.5h6.4"/><path d="M15 19l3.2-8 3.3 8"/><path d="M16 16.5h4.5"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>',
 full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
 pages:'<rect x="3" y="3" width="7.5" height="10" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="10" rx="1.5"/><path d="M3 17h18M3 21h12"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5 5l1.8 1.8M17.2 17.2 19 19M19 5l-1.8 1.8M6.8 17.2 5 19"/>',
 moon:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8h.01"/>',
 warn:'<path d="M12 4 2.8 20h18.4z"/><path d="M12 10v4.5M12 17.3h.01"/>',
 map:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>'
};
var ico=function(n,c){return'<span class="ic '+(c||"")+'" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+IC[n]+'</svg></span>'};
var svg=function(n){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+IC[n]+'</svg>'};

/* ================= الحالة المحفوظة ================= */
var KEY="manhaj.v1";
var S;
function load(){try{S=JSON.parse(localStorage.getItem(KEY)||"null")}catch(e){S=null}
 if(!S||typeof S!=="object")S={};
 S.read=S.read||{};S.bm=S.bm||{};S.notes=S.notes||{};S.hist=S.hist||[];S.wrong=S.wrong||{};S.streak=S.streak||{last:"",n:0};S.off=S.off||{};S.ok=S.ok||{};S.cp=S.cp||{};S.pm=S.pm||{};S.rm=S.rm||"day";S.rz=S.rz||100;S.fav=S.fav||[];S.recent=S.recent||[];/* مرحلة ١٠: هجرة مفاتيح عنواني إنجليزية ٩ بعد توحيدهما مع الوزارة */var REN={"9|English - Gold Experience Oman 9A Student Book - الصف التاسع - الفصل الأول":"9|English - Class Book - الصف التاسع - الفصل الأول (1)","9|English - Gold Experience Oman 9A Workbook - الصف التاسع - الفصل الأول":"9|English - Skills Book - الصف التاسع - الفصل الأول (1)"};S.fav=S.fav.map(function(k){return REN[k]||k});S.recent=S.recent.map(function(k){return REN[k]||k});S.tasks=S.tasks||[];S.theme=S.theme||"";S.iq=S.iq||{};}
var SAVE_WARNED=false;function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){if(!SAVE_WARNED){SAVE_WARNED=true;try{toast("تنبيه: تعذّر حفظ تقدّمك على هذا الجهاز (مساحة ممتلئة أو وضع خاص). أكمل، لكن قد لا يُحفظ التقدم بعد إغلاق الصفحة.")}catch(x){}}}}
load();
function applyTheme(){if(S.theme==="dark")document.documentElement.setAttribute("data-theme","dark");else document.documentElement.removeAttribute("data-theme")}
applyTheme();
function toggleTheme(){S.theme=S.theme==="dark"?"":"dark";save();applyTheme();route()}
function today(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function touchStreak(){var t=today();if(S.streak.last===t)return;var y=new Date();y.setDate(y.getDate()-1);var ys=y.getFullYear()+"-"+("0"+(y.getMonth()+1)).slice(-2)+"-"+("0"+y.getDate()).slice(-2);S.streak.n=(S.streak.last===ys)?S.streak.n+1:1;S.streak.last=t;save()}
function toast(m){var t=document.createElement("div");t.className="toast";t.setAttribute("role","status");t.setAttribute("aria-live","polite");t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove()},3600)}
function skipToMain(){var m=document.querySelector("main")||document.querySelector("#rdw")||$("#app");if(m){m.setAttribute("tabindex","-1");m.focus();m.scrollIntoView()}}
(function(){var b=document.getElementById("skipbtn");if(b)b.addEventListener("click",skipToMain)})();
function enhanceA11y(root){try{(root||document).querySelectorAll(".prog").forEach(function(el){if(el.getAttribute("role"))return;var i=el.querySelector("i");var w=i?parseFloat(i.style.width):NaN;el.setAttribute("role","progressbar");el.setAttribute("aria-label","التقدم");el.setAttribute("aria-valuemin","0");el.setAttribute("aria-valuemax","100");if(!isNaN(w))el.setAttribute("aria-valuenow",String(Math.max(0,Math.min(100,Math.round(w)))))});(root||document).querySelectorAll("img:not([loading])").forEach(function(im){if(im.id!=="pimg"){im.setAttribute("loading","lazy")}im.setAttribute("decoding","async")})}catch(e){}}
/* شريط حالة الاتصال في offline.js (يُحمَّل خاملاً) يحل محل توستي الاتصال */

/* ================= أدوات ================= */
var INAPP=/Instagram|FBAN|FBAV|FB_IAB|Line\/|Snapchat|TikTok|musical_ly|Telegram|WhatsApp/i.test(navigator.userAgent);
var IOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
var STANDALONE=(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true;
var deferred=window.__bip||null;
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();deferred=e;window.__bip=e});
window.addEventListener("appinstalled",function(){deferred=null;window.__bip=null;try{localStorage.setItem("manhaj_installed","1")}catch(x){}toast("تم تثبيت منهج على جهازك")});
/* تثبيت فوري حيث يسمح المتصفح (Chrome/Edge/Samsung على أندرويد والكمبيوتر)، وإرشاد دقيق حسب الجهاز حيث لا يوجد زر تثبيت برمجي (آيفون/آيباد ومتصفحات التطبيقات) */
function doInstall(){
 if(STANDALONE){toast("التطبيق مثبّت ويعمل الآن كتطبيق");return}
 var d=deferred||window.__bip;
 if(d&&!INAPP){deferred=null;window.__bip=null;d.prompt();if(d.userChoice)d.userChoice.then(function(c){if(c&&c.outcome==="dismissed")toast("ألغيت التثبيت، تقدر تثبّته في أي وقت من زر «تثبيت»")}).catch(function(){});return}
 var ua=navigator.userAgent,AND=/Android/i.test(ua),SAMS=/SamsungBrowser/i.test(ua),FF=/Firefox|FxiOS/i.test(ua),CRIOS=/CriOS|EdgiOS/i.test(ua),h='<h3>ثبّت «منهج» على جهازك</h3>';
 if(INAPP){
  var host=location.host+location.pathname;
  h+='<p>أنت فاتح الرابط من داخل تطبيق (مثل إنستغرام)، وهذا المتصفح ما يسمح بالتثبيت.</p>'+
   (AND?'<p><a class="btn gold" href="intent://'+host+'#Intent;scheme=https;package=com.android.chrome;end">افتح في Chrome</a></p><p>بعدها اضغط زر «تثبيت» مرة ثانية.</p>':
   '<ol><li>اضغط النقاط <b>⋯</b> أعلى الشاشة.</li><li>اختر «فتح في المتصفح» أو «فتح في Safari».</li><li>من Safari اضغط زر المشاركة <b>⎙</b> ثم «إضافة إلى الشاشة الرئيسية».</li></ol>');
 }else if(IOS){
  h+='<p>آبل ما تسمح بزر تثبيت مباشر على الآيفون والآيباد، فالتثبيت من '+(CRIOS?'Chrome':'Safari')+' بخطوتين:</p><ol><li>اضغط زر المشاركة <b>⎙</b> '+(CRIOS?'أعلى الشاشة بجانب الرابط':'أسفل الشاشة')+'.</li><li>اختر «إضافة إلى الشاشة الرئيسية» ثم «إضافة».</li></ol><p class="sub">'+(CRIOS?'إذا ما لقيت الخيار، حدّث Chrome أو افتح الرابط في Safari. ':'')+'بعدها يفتح «منهج» من أيقونته مثل أي تطبيق.</p>';
 }else if(SAMS){
  h+='<ol><li>اضغط القائمة <b>≡</b> أسفل الشاشة.</li><li>اختر «إضافة صفحة إلى» ثم «الشاشة الرئيسية».</li></ol>';
 }else if(FF){
  h+='<ol><li>اضغط القائمة <b>⋮</b>.</li><li>اختر «تثبيت» أو «إضافة إلى الشاشة الرئيسية».</li></ol>';
 }else if(AND){
  h+='<p>إذا ما ظهرت نافذة التثبيت:</p><ol><li>اضغط القائمة <b>⋮</b> أعلى Chrome.</li><li>اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</li></ol><p class="sub">لو كان التطبيق مثبّتاً من قبل، تلقاه في قائمة تطبيقاتك.</p>';
 }else{
  h+='<p>في Chrome أو Edge على الكمبيوتر: اضغط أيقونة التثبيت <b>⊕</b> في شريط العنوان، أو من القائمة <b>⋮</b> اختر «تثبيت منهج».</p><p class="sub">لو كان مثبّتاً من قبل، تلقاه في قائمة البرامج.</p>';
 }
 sheet(h+'<button class="btn" onclick="closeSheet()">حسناً</button>');
}
var SHEET_RETURN=null;
function sheet(html){closeSheet();SHEET_RETURN=document.activeElement;var s=document.createElement("div");s.className="sheet";s.id="sheet";s.innerHTML='<div class="box" role="dialog" aria-modal="true" aria-label="نافذة">'+html+'</div>';s.addEventListener("click",function(e){if(e.target===s)closeSheet()});s.addEventListener("keydown",function(e){if(e.key==="Escape"){e.preventDefault();closeSheet()}else if(e.key==="Tab"){var f=s.querySelectorAll("button,a[href],input,textarea,select,[tabindex]");f=Array.prototype.filter.call(f,function(x){return!x.disabled&&x.offsetParent!==null});if(!f.length)return;var first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});document.body.appendChild(s);enhanceA11y(s);var hd=s.querySelector("h3");if(hd){if(!hd.id)hd.id="sheet-title";s.querySelector(".box").setAttribute("aria-labelledby","sheet-title");s.querySelector(".box").removeAttribute("aria-label")}var foc=s.querySelector("input,textarea")||s.querySelector("button:not(.x),a[href]")||s.querySelector(".box");if(foc){if(foc.className==="box")foc.setAttribute("tabindex","-1");try{foc.focus()}catch(e){}}}
function closeSheet(){var s=$("#sheet");if(s)s.remove();if(SHEET_RETURN&&SHEET_RETURN.focus){try{SHEET_RETURN.focus()}catch(e){}SHEET_RETURN=null}}
function copyLink(){var u=location.href.split("#")[0];if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(function(){toast("تم نسخ الرابط")},function(){prompt("انسخ الرابط",u)})}else{try{prompt("انسخ الرابط",u)}catch(e){}}}
function shareApp(){var d={title:"منهج",text:"منهج: كتب كل المواد للصفوف ١–١٢ من مكتبة وزارة التعليم، وكتاب دراسات تفاعلي بأسئلة",url:location.href.split("#")[0]};if(navigator.share)navigator.share(d).catch(function(){});else copyLink()}

/* ============ التحميل المباشر للملفات ============ */
function fileURL(id){return CDN+"files/"+id+".pdf"}
var dlBusy={};
async function downloadFile(id,name){
 if(!navigator.onLine){toast("هذا الملف PDF خارج التطبيق ويحتاج نتاً لتحميله. حمّله عند الاتصال واحفظه على جهازك.");return}
 if(dlBusy[id])return;dlBusy[id]=1;
 var fname="Manhaj-"+String(id).replace(/[^A-Za-z0-9._-]+/g,"-")+".pdf",url=fileURL(id);
 toast("جارٍ تجهيز الملف…");
 try{
  var r=await fetch(url,{mode:"cors"});
  if(!r.ok)throw new Error("http "+r.status);
  var blob=await r.blob();
  blob=new Blob([blob],{type:"application/pdf"});
  var u=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=u;a.download=fname;a.rel="noopener";document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(u)},60000);
  toast("تم تحميل الملف");
 }catch(e){
  var w=null;try{w=window.open(url,"_blank","noopener")}catch(x){}
  if(!w){location.href=url}
  toast("فُتح الملف في صفحة جديدة، احفظه من هناك");
 }finally{dlBusy[id]=0}
}
function dlBtn(b){downloadFile(b.getAttribute("data-id"),b.getAttribute("data-n"))}
function srcURL(b){return b.src.indexOf("drive:")===0?"https://drive.google.com/uc?export=download&id="+b.src.slice(6):encodeURI(b.src)}

/* ================= البيانات ================= */
var BOOKS={};D.books.forEach(function(b){BOOKS[b.id]=b});
function booksOf(g){return D.books.filter(function(b){return b.g===g}).sort(function(a,b){return a.sem-b.sem})}
function bank(g){var a=D.bank[g]||[];return a.map(function(q,i){return Object.assign({},q,{id:g+":"+i})}).filter(function(q){return!q.x})}
function bankById(g){var m={};bank(g).forEach(function(q){m[q.id]=q});return m}
function pdfOf(b,printed){return printed+b.off}
function semName(b){return b.sem===1?"الفصل الأول":b.sem===2?"الفصل الثاني":""}
function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffle(arr,r){var a=arr.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor((r?r():Math.random())*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function hashStr(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}

/* ================= الهيكل العام ================= */
var app=$("#app");
function tabOf(){var k=(location.hash||"#/home").replace(/^#\/?/,"").split("/")[0]||"home";
 if(k==="books"||k==="read"||k==="ibook")return"books";
 if(k==="exam"||k==="quiz"||k==="smart"||k==="play"||k==="game"||k==="spec"||k==="assess"||k==="full"||k==="report")return"exam";
 if(k==="lib"||k==="notes"||k==="moe"||k==="subject")return"lib";
 if(k==="me"||k==="tools"||k==="plan"||k==="hw"||k==="grades")return"me";return"home"}
function gradeSheet(){var g=S.g;sheet('<button class="btn sm ghost x" onclick="closeSheet()">إغلاق</button><h3>اختر صفك</h3><p class="sub" style="margin:0 0 12px">يتغيّر محتوى التطبيق كله حسب صفك، ويمكنك تغييره في أي وقت.</p><div class="gpick">'+GRADES.map(function(x){return'<a class="'+(x===g?"on":"")+'" href="#/g/'+x+'"><b>'+AR(x)+'</b><small>'+GN[x]+'</small></a>'}).join("")+'</div>')}
function frame(inner,opts){
 opts=opts||{};
 var g=S.g,t=tabOf();
 document.documentElement.dataset.band=!g?"":g<=4?"junior":g>=10?"senior":"";
 var bn=(INAPP&&!opts.noBanner)?'<div class="banner warn"><span aria-hidden="true">'+svg("warn")+'</span><div>أنت داخل متصفح تطبيق آخر (مثل انستقرام). للتحميل والتثبيت بدون مشاكل افتح الرابط في Chrome أو Safari.</div><button class="btn sm gold" onclick="copyLink()">نسخ الرابط</button></div>':"";
 var gl=function(r){return g?"#/"+r+"/"+g:"#/pick"};
 var tabs=[["home","#/home","home","الرئيسية"],["books",gl("books"),"book","الكتاب"],["exam",gl("exam"),"quiz","التدريب"],["lib",gl("lib"),"dl","المكتبة"],["me","#/me","user","حسابي"]];
 var dx=(S.day&&S.day.d===today())?S.day.xp:0;
 app.innerHTML='<header class="top"><div class="ab"><a class="brand" href="#/home" aria-label="منهج"><span class="mark"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+IC.logo+'</svg></span><h1 class="wm" style="margin:0">منهج<i>.</i></h1></a><div class="sp"></div>'+
 '<button class="chipx themebtn" onclick="toggleTheme()" aria-label="الوضع الليلي" aria-pressed="'+(S.theme==="dark")+'">'+svg(S.theme==="dark"?"sun":"moon")+'</button>'+(g?'<span class="chipx fire" title="أيام متتالية" role="img" aria-label="أيام متتالية: '+AR(S.streak.n||0)+'">'+svg("fire")+AR(S.streak.n||0)+'</span><span class="chipx xp" title="نقاطك" role="img" aria-label="نقاطك: '+AR(S.xp||0)+'">'+svg("xp")+AR(S.xp||0)+'</span>'+(!STANDALONE?'<button class="chipx inst" onclick="doInstall()" aria-label="تثبيت التطبيق" title="تثبيت التطبيق">'+svg("dl")+'</button>':'')+'<button class="chipx gr" onclick="gradeSheet()" aria-label="تغيير الصف" aria-haspopup="dialog">'+AR(g)+'</button>':(!STANDALONE?'<button class="btn sm gold" onclick="doInstall()">تثبيت</button>':''))+
 '</div></header>'+
 '<main id="main" tabindex="-1"><div class="view">'+bn+inner+'</div></main>'+
 '<nav class="tabbar" aria-label="التنقل">'+tabs.map(function(x){return'<a href="'+x[1]+'" class="'+(t===x[0]?"on":"")+'"'+(t===x[0]?' aria-current="page"':'')+'><i>'+svg(x[2])+'</i>'+x[3]+'</a>'}).join("")+'</nav>';
 window.scrollTo(0,0);enhanceA11y(app);
 if(t==="lib")setTimeout(libSegs,0);
 scheduleOfflineBar();
}
function libSegs(){var m=$("main .view");if(!m)return;var ss=m.querySelectorAll(".sec");if(ss.length<3)return;var bar=document.createElement("div");bar.className="segs";ss.forEach(function(e,k){e.id="sec"+k;var b=document.createElement("button");b.textContent=e.textContent;b.onclick=function(){var y=e.getBoundingClientRect().top+window.scrollY-130;window.scrollTo({top:y,behavior:"smooth"})};bar.appendChild(b)});var sub=m.querySelector("p.sub");(sub||ss[0]).insertAdjacentElement(sub?"afterend":"beforebegin",bar)}

function crumb(parts){var bk=parts.length>1?parts[parts.length-2]:["الرئيسية","#/home"];if(!bk[1])bk=["الرئيسية","#/home"];return'<nav class="crumb"><a class="bk2" href="'+bk[1]+'">'+svg("back")+esc(bk[0])+'</a></nav>'}
function tile(href,icon,title,desc,extra){return'<a class="tile t-'+icon+'" href="'+href+'">'+ico(icon)+'<div><b>'+title+'</b><span class="d">'+desc+'</span>'+(extra||"")+'</div></a>'}

/* ================= الصفحة الرئيسية ================= */
function greet(){var h=new Date().getHours();return h<12?"صباح الخير":"مساء الخير"}
var MARK='<span class="mark"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+IC.logo+'</svg></span>';
function vPick(){
 frame('<div class="wel">'+MARK+'<div class="wm">منهج<i>.</i></div><p>كتب كل موادك من مكتبة وزارة التعليم، وكتاب دراسات اجتماعية يسألك بعد كل صفحة. تعلّم، واختبر نفسك، وتابع تقدّمك يوماً بيوم.</p>'+
 '<div class="feats"><span>كتب كل المواد</span><span>كتاب تفاعلي</span><span>اختبر نفسك</span><span>مكتبة PDF</span></div></div>'+
 '<div class="sech"><div class="sec">اختر صفك للبدء</div></div><div class="gpick">'+GRADES.map(function(x){return'<a class="'+(x===S.g?"on":"")+'" href="#/g/'+x+'"><b>'+AR(x)+'</b><small>'+GN[x]+'</small></a>'}).join("")+'</div>'+
 '<div class="credit"><img src="emblem.png" alt=""><div>وفق مناهج وزارة التعليم · سلطنة عُمان<br>إعداد المعلم <b>أ. أيمن البلوشي</b></div></div>');
}
var UCOL=[["#1D6FD1","#1E5BD0","#1846A3"],["#0B7A6B","#0E8577","#0A6B60"],["#6E59D9","#5642BC","#3F2F96"],["#C75109","#9E5500","#8F4C00"],["#D63A2F","#C23327","#A8342B"],["#12703E","#147A45","#0F6C3F"]]; /* محطات أغمق: نص أبيض ≥4.5:1 */
function lessonPath(b){
 var fl=flatLessons(b),seen=(S.read[b.id]&&S.read[b.id].seen)||[],h='',curSet=false,k=0;
 b.units.forEach(function(u,ui){
  var c=UCOL[ui%UCOL.length];
  h+='<div class="unit" style="--uc1:'+c[0]+';--uc2:'+c[1]+';--uc3:'+c[2]+'"><small>الوحدة '+AR(u.n)+'</small><b>'+esc(u.t)+'</b></div><div class="path">';
  u.l.forEach(function(l,li){
   if(!l.p)return;var idx=fl.findIndex(function(x){return x.l===l});
   var st=pdfOf(b,l.p),en=idx+1<fl.length?pdfOf(b,fl[idx+1].l.p)-1:b.n,tot=Math.max(1,en-st+1),rd=seen.filter(function(n){return n>=st&&n<=en}).length;
   var qs=lessonQs(b,idx,fl),m=qs.length?mastered(b.g,qs):0;
   var p=qs.length?Math.round((rd/tot*0.5+m/qs.length*0.5)*100):Math.round(rd/tot*100);
   var del=(b.del||[]).some(function(r){return l.p>=r[0]&&l.p<=r[1]});
   var cls=del?"del":p>=100||(qs.length&&m===qs.length)?"done":p>0?"":"new";
   if(!curSet&&!del&&cls!=="done"){cls+=" cur";curSet=true}
   var off=[0,60,0,-60][k%4];k++;
   h+='<a class="node '+cls+'" style="--nc:'+c[0]+';--p:'+Math.min(100,p)+';transform:translateX('+off+'px)" href="#/read/'+b.id+'/'+st+'"><span class="nb"><span>'+(cls.indexOf("done")>-1?svg("check"):l.e?svg("trophy"):AR(li+1))+'</span></span><em>'+esc(l.t)+'</em><small>'+(del?"محذوف من المقرر":qs.length?"أتقنت "+AR(m)+"/"+AR(qs.length):"قرأت "+AR(Math.round(rd/tot*100))+"٪")+'</small></a>';
  });
  h+='</div>';
 });
 return h;
}
function vHome(){
 var g=S.g;if(!g||!GN[g])return vPick();
 var hasBank=!!(D.bank[g]&&D.bank[g].length);
 var bks=booksOf(g);
 var dx=(S.day&&S.day.d===today())?S.day.xp:0,goal=50,gp=Math.min(100,Math.round(dx/goal*100));
 var wr=(S.wrong[g]||[]).length;
 var lb=null,pn=1;if(S.last&&S.last.h){var pr=S.last.h.split("/");lb=D.books.filter(function(b){return b.id===pr[2]})[0];if(lb&&lb.g!==g)lb=null;pn=parseInt(pr[3],10)||1}
 var cb=lb||bks[0];
 var cont='';
 if(cb){var r=S.read[cb.id],seen=r&&r.seen?r.seen.length:0,pct=Math.round(seen/cb.n*100),href=lb?S.last.h:"#/read/"+cb.id+"/"+((r&&r.last)||pdfOf(cb,cb.units[0].l[0].p||1)),inf=pageInfo(cb,lb?pn:pdfOf(cb,cb.units[0].l[0].p||1));
  cont='<div class="cont2"><span class="cv2" style="background-image:url(\''+PAGE(cb.id,1)+'\')"></span><div class="tx"><small>'+(lb?"أكمل من حيث توقفت":"ابدأ رحلتك")+' · '+(cb.sem?semName(cb):"الكتاب")+'</small><b>'+esc(inf.l?inf.l.t:cb.title)+'</b><div class="prog"><i style="width:'+pct+'%"></i></div><a class="btn sm" href="'+esc(href)+'" style="align-self:flex-start">'+svg("play")+(lb?"أكمل القراءة":"ابدأ القراءة")+'</a></div></div>'}
 var prac=hasBank?'<div class="sech"><div class="sec">تدرّب</div><a href="#/exam/'+g+'">الكل</a></div><div class="prac">'+
  '<a class="pc c1" href="#/quiz/'+g+'/daily"><span class="pi">'+svg("trophy")+'</span><div><b>تحدّي اليوم</b><br><small>٥ أسئلة جديدة</small></div></a>'+
  '<a class="pc c2" href="#/quiz/'+g+'/quick'+((D.groups&&D.groups[g]&&D.groups[g].length>1)?'/0':'')+'"><span class="pi">'+svg("quiz")+'</span><div><b>اختبار قصير</b><br><small>كما في الاختبار الحقيقي</small></div></a>'+
  '<a class="pc c3" href="#/quiz/'+g+'/final'+((D.groups&&D.groups[g]&&D.groups[g].length>1)?'/0':'')+'"><span class="pi">'+svg("clock")+'</span><div><b>محاكاة النهائي</b><br><small>بمؤقت وتصحيح فوري</small></div></a>'+
  '<a class="pc c4" href="#/smart/'+g+'">'+(wr?'<span class="cnt">'+AR(wr)+'</span>':'')+'<span class="pi">'+svg("flash")+'</span><div><b>مراجعة ذكية</b><br><small>'+(wr?"صفحات تحتاج مراجعة":"تظهر أخطاؤك هنا")+'</small></div></a></div>':'';
 if(bks.length&&(!S.pb||!bks.some(function(b){return b.id===S.pb})))S.pb=(cb||bks[0]).id;
 var pb=bks.filter(function(b){return b.id===S.pb})[0];
 var chips=bks.length>1?'<div class="bchips">'+bks.map(function(b){return'<button class="'+(b.id===S.pb?"on":"")+'" onclick="S.pb=\''+b.id+'\';save();vHome()">'+esc(b.sem?semName(b):b.title.split("—")[0].trim())+'</button>'}).join("")+'</div>':'';
 frame('<div class="goal"><div class="gt"><small>'+greet()+' · الصف '+GN[g]+'</small><h2>هدف اليوم: <span class="gl">'+AR(goal)+' نقطة</span></h2><small>كل صفحة جديدة ٢ نقطة، وكل إجابة صحيحة ١٠ نقاط</small></div><div class="gring" style="--p:'+gp+'"><span>'+AR(dx)+'<small>من '+AR(goal)+'</small></span></div></div>'+
 (bks.length?'<a class="ibk" href="#/books/'+g+'"><span class="ii">'+svg("book")+'</span><div><b>الكتاب التفاعلي · الدراسات الاجتماعية</b><small>اقرأ كتابك المدرسي، وبعد كل صفحة أسئلة تختبر فهمك</small></div><span class="ia">'+svg("play")+'</span></a>':'<a class="ibk" href="#/books/'+g+'"><span class="ii">'+svg("book")+'</span><div><b>الكتاب التفاعلي · مواد الصف '+GN[g]+'</b><small>اختر مادة: كتبها الرسمية من مكتبة الوزارة، وأسئلتها التفاعلية حسب ما يتوفر لصفك</small></div><span class="ia">'+svg("play")+'</span></a>')+
 cont+'<a class="abk" href="#/moe/'+g+'"><span class="ii">'+svg("grid")+'</span><div><b>كتب كل المواد</b><small>كتب الصف '+GN[g]+' الرسمية من مكتبة وزارة التعليم — ابحث وفلتر حسب المادة</small></div><span class="ia">'+svg("play")+'</span></a>'+(g>=5?'<a class="abk" href="#/past/'+g+'"><span class="ii">'+svg("quiz")+'</span><div><b>امتحانات الوزارة السابقة</b><small>امتحانات الصف '+GN[g]+' الرسمية مع نماذج الإجابة، حسب العام والفصل والمادة</small></div><span class="ia">'+svg("play")+'</span></a>':'')+'<a class="ibk" href="#/full/'+g+'"><span class="ii">'+svg("quiz")+'</span><div><b>اختبر نفسك — اختبار كامل</b><small>موضوعي ومقالي بمؤقّت، ثم ورقة تقرير تحمّلها</small></div><span class="ia">'+svg("play")+'</span></a>'+(S.fullLast?'<div class="row"><a class="btn ghost sm" href="#/report">ورقة تقريري الأخيرة</a></div>':'')+recentHome()+'<div class="sech"><div class="sec">مواد الصف '+GN[g]+'</div><a href="#/moe/'+g+'">كل الكتب</a></div><div id="homesubs"><div class="skel"></div></div>'+prac+'<div id="sthome"></div>'+tasksHome()+
 (bks.length?'<div class="sech"><div class="sec">مسار التعلّم · الدراسات الاجتماعية</div><a href="#/books/'+g+'">الكتاب التفاعلي</a></div>'+chips+(pb?lessonPath(pb):''):'')+
 '<div class="sech"><div class="sec">استكشف</div></div><div class="explore">'+
 '<a class="ex t-book" href="#/moe/'+g+'">'+ico("grid")+'كتب كل المواد</a>'+(g>=5?'<a class="ex t-note" href="#/notes/'+g+'">'+ico("note")+'ملخصات الدروس</a><a class="ex" href="#/play/'+g+'">'+ico("game")+'ألعاب وتحديات</a>':'')+'<a class="ex" href="#/explore/'+g+'">'+ico("map")+'خرائط ومجسّمات 3D</a>'+'<a class="ex" href="#/lib/'+g+'">'+ico("dl")+'المكتبة</a>'+(g>=5?'<a class="ex" href="#/past/'+g+'">'+ico("quiz")+'امتحانات سابقة واستماع</a>':'')+'<a class="ex" href="#/portfolio/'+g+'">'+ico("note")+'ملف أعمالي</a><a class="ex" href="#/templates/'+g+'">'+ico("spec")+'قوالب بمعايير رسمية</a>'+'<a class="ex" href="#/assess/'+g+'">'+ico("spec")+'وثيقة التقويم</a>'+'<a class="ex" href="#/national/'+g+'">'+ico("spec")+'اختبارات وطنية ومخرجات</a>'+(g>=5?'<a class="ex" href="#/spec/'+band(g)+'">'+ico("spec")+'مواصفات الامتحان</a>':'')+'</div>'+
 '<div id="offcard"></div>'+(!STANDALONE?'<div class="card row" style="margin-top:16px">'+ico("inst")+'<div style="flex:1;min-width:160px"><b style="color:var(--navy2)">ثبّت «منهج» على جوالك</b><div style="font-size:13.5px;color:var(--mut)">يفتح كأي تطبيق. وحمّل صفك من بطاقة العمل دون نت ليعمل التطبيق دون إنترنت.</div></div><button class="btn gold sm" onclick="doInstall()">تثبيت</button></div>':''));
 loadCatalog().then(function(){var w=$("#homesubs");if(w)w.innerHTML=subjectGrid(g)}).catch(function(){var w=$("#homesubs");if(w)w.innerHTML='<div class="card empty">تعذّر تحميل المواد. <a href="#/moe/'+g+'" style="font-weight:800">افتح كتب كل المواد</a></div>'});
 fillStudentToolsHome(g);loadOfflineCard();scheduleWarm(g); /* تدفئة كاش صف الطالب بعد الخمول (مرحلة ٦) */
}
function vGrade(g){if(!GN[g])return vPick();S.g=g;save();if(location.hash!=="#/home"){history.replaceState(null,"","#/home")}vHome()}

/* ================= اختيار الكتاب ================= */
/* شبكة مواد الكتاب التفاعلي: ١–٤ كل المواد، و٥–١٢ بقية المواد عدا الدراسات المعروضة أعلى الصفحة */
function ibookGrid(g,skipSocial){
 var subs=abSubjects(g).filter(function(s){return!(skipSocial&&s==="الدراسات الاجتماعية")});
 if(!subs.length)return'<div class="card empty">لا مواد مسجلة لهذا الصف بعد.</div>';
 return'<div class="grid">'+subs.map(function(s){
  var units=iqUnits(g,s),tq=units.reduce(function(a,u){return a+u.q.length},0);
  var sum=iqSummary(g,s,units);
  return tile(ibookHref(g,s),"book",esc(s),units.length?("كتاب تفاعلي: "+UN(units.length)+" · "+QN(tq)+(sum.attempts?" · تقدّمك "+AR(sum.pct)+"٪":"")):"الكتب الرسمية للمادة · الأسئلة التفاعلية تُبنى مرحلياً وستظهر هنا");
 }).join("")+'</div>';
}
function vBooks(g){
 var bks=booksOf(g);
 if(!bks.length){
  frame(crumb([["الصف "+GN[g],"#/g/"+g],["الكتاب التفاعلي"]])+'<h2 class="pt">الكتاب التفاعلي · الصف '+GN[g]+'</h2><p class="sub">اختر مادة لفتح كتابها التفاعلي: كتبها الرسمية من الوزارة، ووحدات أسئلتها إن توفرت لصفك.</p><div id="ibsubs"><div class="skel"></div><div class="skel"></div></div>');
  Promise.all([loadCatalog().catch(function(){return null}),loadInteractive(g).catch(function(){return null})]).then(function(){
   var w=$("#ibsubs");if(!w||location.hash!=="#/books/"+g)return;
   if(!MOE){w.innerHTML='<div class="card empty">تعذّر تحميل مواد الصف. تأكد من الاتصال.<br><button class="btn" style="margin-top:12px" onclick="route()">إعادة المحاولة</button></div>';return}
   w.innerHTML=ibookGrid(g,false)+
   '<div class="banner info" style="margin-top:14px"><span aria-hidden="true">'+svg("info")+'</span><div>المواد التي لم تصلها الأسئلة بعد تعرض كتبها الرسمية من مكتبة الوزارة، وتُبنى أسئلتها مرحلياً لتظهر في كتابها التفاعلي هنا.</div></div>'+
   '<div class="row"><a class="btn ghost sm" href="#/moe/'+g+'">كتب كل المواد</a></div>';
  });
  return;
 }
 var html=bks.map(function(b){
  var r=S.read[b.id],seen=r&&r.seen?r.seen.length:0,pct=Math.round(seen/b.n*100);
  var units=b.units.map(function(u){return'<li><b>الوحدة '+AR(u.n)+':</b> '+esc(u.t)+'</li>'}).join("");
  var off=S.off[b.id]?'<span class="pill green">محفوظ للقراءة بدون إنترنت</span>':"";
  var first=r&&r.last?r.last:pdfOf(b,b.units[0].l[0].p||1);
  return'<div class="bk"><div class="row" style="justify-content:flex-start;flex-wrap:nowrap;align-items:flex-start"><span class="bth" style="background-image:url(\''+PAGE(b.id,1)+'\')"></span><div style="flex:1;min-width:0"><h3>'+esc(b.title)+'</h3><div class="row"><span class="pill">'+(b.sem?semName(b):"كتاب واحد للعام")+'</span> '+off+'</div></div></div><ul class="units">'+units+'</ul><div class="prog" style="margin:10px 0 4px"><i style="width:'+pct+'%"></i></div><small style="color:var(--mut)">قرأت '+AR(seen)+' من '+PN(b.n)+'</small>'+(function(){var ix=pageIdx(b);if(!ix.all.length)return"";var m=mastered(b.g,ix.all);return'<div class="prog" style="margin:8px 0 4px"><i style="width:'+Math.round(m/ix.all.length*100)+'%;background:var(--ok)"></i></div><small style="color:var(--mut)">أتقنت '+AR(m)+' من '+QN(ix.all.length)+' على صفحات هذا الكتاب</small>'})()+
  '<div class="row" style="margin-top:12px"><a class="btn" href="#/read/'+b.id+'/'+first+'">'+svg("book")+' '+(r&&r.last?"أكمل القراءة":"ابدأ القراءة")+'</a><button class="btn ghost" onclick="saveOffline(\''+b.id+'\')">'+svg("offline")+' احفظ للقراءة بدون نت</button><a class="btn ghost" href="'+srcURL(b)+'" target="_blank" rel="noopener">'+svg("dl")+' الكتاب الأصلي PDF</a></div></div>'}).join("");
 frame(crumb([["الصف "+GN[g],"#/g/"+g],["الكتاب التفاعلي"]])+'<h2 class="pt">الكتاب التفاعلي · الصف '+GN[g]+'</h2><p class="sub">اضغط «ابدأ القراءة»، وبعد كل صفحة يظهر لك زر «اختبر فهمك» بأسئلة من نفس الصفحة. وبقية مواد صفك تجد كتبها التفاعلية أسفل بطاقتي الدراسات.</p>'+html+
 '<div class="sec">بقية مواد الصف '+GN[g]+'</div><div id="ibsubs"><div class="skel"></div><div class="skel"></div></div>'+
 '<div class="banner info"><span aria-hidden="true">'+svg("info")+'</span><div>الكتب المعروضة هي نسخ وزارة التعليم للعام الدراسي ٢٠٢٦/٢٠٢٧. وإن صدرت تصويبات للكتاب فتظهر لك أعلى الصفحة المعنية.</div></div>');
 Promise.all([loadCatalog().catch(function(){return null}),loadInteractive(g).catch(function(){return null})]).then(function(){
  var w=$("#ibsubs");if(!w||location.hash!=="#/books/"+g)return;
  if(!MOE){w.innerHTML='<div class="card empty">تعذّر تحميل مواد الصف. تأكد من الاتصال.<br><button class="btn" style="margin-top:12px" onclick="route()">إعادة المحاولة</button></div>';return}
  w.innerHTML=ibookGrid(g,true)+
  '<div class="row"><a class="btn ghost sm" href="#/moe/'+g+'">كتب كل المواد</a></div>';
 });
}
async function saveOffline(id){
 if(!("caches" in window)){toast("جهازك لا يدعم الحفظ بدون إنترنت");return}
 var b=BOOKS[id];
 try{await Promise.all([loadGradeData(b.g),loadIXBook(id)])}catch(e){toast("تعذّر تحميل بيانات الكتاب. تأكد من الاتصال وأعد المحاولة");return}
 var c=await caches.open("manhaj-pages-v1");var done=0,fail=0;
 sheet('<h3>جارٍ حفظ الكتاب</h3><div class="prog"><i id="op" style="width:0"></i></div><p id="ot">٠ من '+AR(b.n)+'</p>');
 var q=[];for(var i=1;i<=b.n;i++)q.push(i);
 async function worker(){while(q.length){var n=q.shift();var u=PAGE(id,n);try{var hit=await c.match(u);if(!hit){var r=await fetch(u,{mode:"cors"});if(r.ok)await c.put(u,r);else fail++}}catch(e){fail++}done++;var p=$("#op");if(p){p.style.width=Math.round(done/b.n*100)+"%";$("#ot").textContent=AR(done)+" من "+AR(b.n)}}}
 await Promise.all([worker(),worker(),worker(),worker()]);
 closeSheet();
 if(fail===0){S.off[id]=1;save();toast("تم حفظ الكتاب للقراءة بدون إنترنت")}else toast("تعذّر حفظ "+AR(fail)+" صفحة. تأكد من الاتصال وأعد المحاولة");
 route();
}


/* ================= الكتاب التفاعلي: أسئلة تظهر مع الصفحة ================= */
var PIDX={},PQ=null;
function p2n(x){return parseInt(String(x).replace(/[٠-٩]/g,function(d){return"٠١٢٣٤٥٦٧٨٩".indexOf(d)}),10)}
function bookOfQ(g,q){return(q.b&&BOOKS[q.b])||booksOf(g).filter(function(x){return x.sem===1})[0]||booksOf(g)[0]}
function pageIdx(b){if(PIDX[b.id])return PIDX[b.id];var ix={all:[]};bank(b.g).forEach(function(q){if(bookOfQ(b.g,q).id!==b.id)return;var p=p2n(q.p);if(!(p>0))return;q.pn=p;(ix[p]=ix[p]||[]).push(q);ix.all.push(q)});return PIDX[b.id]=ix}
function okSet(g){return S.ok[g]=S.ok[g]||[]}
function dayT(k,n){var t=today();if(!S.day||S.day.d!==t)S.day={d:t,xp:0};S.day.xp+=n;S.xp=(S.xp||0)+n;touchStreak()}
function markQ(g,id,good){dayT("q",good?10:2);var o=okSet(g),w=S.wrong[g]=S.wrong[g]||[],i=o.indexOf(id),j=w.indexOf(id);if(good){if(i<0)o.push(id);if(j>-1)w.splice(j,1)}else{if(i>-1)o.splice(i,1);if(j<0)w.push(id)}}
function flatLessons(b){var a=[];b.units.forEach(function(u){u.l.forEach(function(l){if(l.p)a.push({u:u,l:l})})});return a}
function lessonQs(b,k,fl){var ix=pageIdx(b),f=fl||flatLessons(b),st=f[k].l.p,en=k+1<f.length?f[k+1].l.p-1:99999,out=[];ix.all.forEach(function(q){if(q.pn>=st&&q.pn<=en)out.push(q)});return out}
function mastered(g,qs){var o=okSet(g);return qs.filter(function(q){return o.indexOf(q.id)>-1}).length}
function openPQ(b,qs,title,pn){
 qs=qs.slice();PQ={b:b,list:qs.map(function(q){return{q:q,order:shuffle([0,1,2,3]),pick:null}}),i:0,title:title,pn:pn};renderPQ();
}
function renderPQ(){
 var it=PQ.list[PQ.i],q=it.q,tot=PQ.list.length;
 var opts=it.order.map(function(oi,k){var c="opt",d="";if(it.pick!==null){d=" disabled";if(oi===0)c+=" ok";else if(it.pick===oi)c+=" no"}return'<button class="'+c+'"'+d+' onclick="pickPQ('+oi+')"><span class="k">'+"أبجد"[k]+'</span><span>'+esc(q.o[oi])+'</span></button>'}).join("");
 var fig=q.f?'<img class="qfig" src="'+CDN+'fig/'+q.f+'.jpg" alt="شكل السؤال" onerror="this.style.display=\'none\'">':"";
 if(!q.f&&q.p&&/(الشكل|الجدول|الخريطة|النشاط \()/.test(q.q))fig='<p class="figb" style="color:var(--mut,#667)">الشكل في صفحة '+esc(q.p)+' من الكتاب.</p>';
 var fb="";if(it.pick!==null){var ok=it.pick===0;fb='<div class="banner '+(ok?'info':'warn')+'" style="margin:4px 0 8px"><span>'+(ok?"✅":"❌")+'</span><div><b>'+(ok?"أحسنت! إجابة صحيحة":"الإجابة الصحيحة: "+esc(q.o[0]))+'</b>'+(ok?"":'<br>المرجع: صفحة '+AR(q.pn)+' من الكتاب.')+'</div></div>'}
 sheet('<div class="pq"><button class="btn ghost sm x" onclick="closeSheet()">إغلاق</button><h3>'+esc(PQ.title)+'</h3><div class="stp"><b>'+AR(PQ.i+1)+'/'+AR(tot)+'</b><div class="prog"><i style="width:'+((PQ.i+(it.pick!==null?1:0))/tot*100)+'%"></i></div></div><span class="pill" title="هدف التقويم (تصنيف تدريبي)">'+qLevel(q)+'</span><p style="font-size:17px;font-weight:700;line-height:1.7;margin:8px 0 12px">'+esc(q.q)+'</p>'+fig+opts+fb+(it.pick!==null?'<div class="row" style="justify-content:flex-end"><button class="btn gold" onclick="nextPQ()">'+(PQ.i===tot-1?"عرض النتيجة":"التالي")+'</button></div>':'')+'</div>');
}
function pickPQ(oi){var it=PQ.list[PQ.i];if(it.pick!==null)return;it.pick=oi;markQ(PQ.b.g,it.q.id,oi===0);touchStreak();save();renderPQ()}
function nextPQ(){if(PQ.i>=PQ.list.length-1)return donePQ();PQ.i++;renderPQ()}
function donePQ(){
 var b=PQ.b,sc=PQ.list.filter(function(x){return x.pick===0}).length,tot=PQ.list.length;
 var bad=PQ.list.filter(function(x){return x.pick!==0});
 if(PQ.pn){var allq=pageIdx(b)[PQ.pn]||[];if(allq.length&&mastered(b.g,allq)===allq.length)S.pm[b.id+":"+PQ.pn]=1}
 save();
 var pgs={};bad.forEach(function(x){pgs[x.q.pn]=1});
 var links=Object.keys(pgs).sort(function(a,c){return a-c}).map(function(p){return'<a class="btn ghost sm" href="#/read/'+b.id+'/'+(+p+b.off)+'" onclick="closeSheet()">راجع صفحة '+AR(p)+'</a>'}).join(" ");
 var msg=sc===tot?"ممتاز! أتقنت هذا الجزء":sc/tot>=.6?"جيد، راجع ما أخطأت فيه":"راجع الصفحات التالية ثم أعد المحاولة";
 sheet('<div class="pq"><h3>'+msg+'</h3><div class="card res" style="box-shadow:none;border:0"><div class="ring" style="--p:'+Math.round(sc/tot*100)+'"><span>'+AR(sc)+'/'+AR(tot)+'</span></div></div>'+(links?'<p class="sub">الصفحات التي تحتاج مراجعة:</p><div class="row">'+links+'</div>':'')+'<div class="row" style="margin-top:12px;justify-content:flex-end">'+(bad.length?'<button class="btn" onclick="retryPQ()">أعد الأسئلة الخاطئة</button>':'')+'<button class="btn gold" onclick="closeSheet();if(RD.b)vRead(RD.b.id,RD.n)">متابعة القراءة</button></div></div>');
}
function retryPQ(){var bad=PQ.list.filter(function(x){return x.pick!==0}).map(function(x){return x.q});openPQ(PQ.b,bad,PQ.title,PQ.pn)}
function pageQuiz(){var b=RD.b,pr=RD.n-b.off,qs=pageIdx(b)[pr]||[];if(!qs.length)return;var o=okSet(b.g),un=qs.filter(function(q){return o.indexOf(q.id)<0}),pool=shuffle(un.length?un:qs);openPQ(b,pool.slice(0,5),"اختبر فهمك · صفحة "+AR(pr),pr)}
function showChip(){var c=$("#pchip");if(c)c.classList.add("show")}
function lessonCheck(b,prevN,inf){
 if(prevN===null||RD.n!==prevN+1||!inf.l)return;
 var fl=flatLessons(b),cur=-1;fl.forEach(function(x,i){if(x.l===inf.l)cur=i});
 if(cur<1)return;
 var pi=pageInfo(b,prevN),prevL=pi.l;if(!prevL||prevL===inf.l)return;
 var key=b.id+":"+prevL.p;if(S.cp[key])return;
 var k=cur-1,qs=lessonQs(b,k,fl);if(qs.length<3)return;
 S.cp[key]=1;save();
 RD.tm2=setTimeout(function(){if(!$("#rdw"))return;var take=shuffle(qs).slice(0,5);sheet('<div class="pq"><h3>أنهيت درس «'+esc(prevL.t)+'» 🎉</h3><p class="sub">جرّب '+QN(take.length)+' من هذا الدرس لتتأكد أنك فهمته قبل أن تكمل.</p><div class="row" style="justify-content:flex-end"><button class="btn ghost" onclick="closeSheet()">لاحقاً</button><button class="btn gold" id="lcgo">ابدأ الآن</button></div></div>');var gb=$("#lcgo");if(gb)gb.onclick=function(){openPQ(b,take,"اختبار سريع · "+prevL.t,0)}},500);
}
/* ================= مراجعة ذكية ================= */
function vSmart(g){
 var h=crumb([["الصف "+GN[g],"#/g/"+g],["مراجعة ذكية"]])+'<h2 class="pt">مراجعة ذكية</h2><p class="sub">يجمع التطبيق الصفحات التي أخطأت في أسئلتها، ويرتبها لك لتراجعها ثم تختبر نفسك فيها.</p>';
 var wr=S.wrong[g]||[],qs=bank(g).filter(function(q){return wr.indexOf(q.id)>-1}),by={};
 qs.forEach(function(q){var b=bookOfQ(g,q),p=p2n(q.p);if(!(p>0))return;q.pn=p;var k=b.id+":"+p;(by[k]=by[k]||{b:b,p:p,qs:[]}).qs.push(q)});
 var rows=Object.keys(by).map(function(k){return by[k]}).sort(function(a,c){return c.qs.length-a.qs.length});
 if(!rows.length){h+='<div class="card empty">لا توجد أخطاء محفوظة. اقرأ كتابك وجرّب أسئلة الصفحات، وستظهر هنا الصفحات التي تحتاج مراجعة.</div><div class="row" style="justify-content:center;margin-top:12px"><a class="btn" href="#/books/'+g+'">افتح كتابي</a></div>'}
 else{h+='<div class="list">'+rows.map(function(r,i){var inf=pageInfo(r.b,r.p+r.b.off);return'<div class="doc"><div class="tt"><b>صفحة '+AR(r.p)+(inf.l?' · '+esc(inf.l.t):'')+'</b><small>'+QN(r.qs.length)+' للمراجعة · '+esc(r.b.sem?semName(r.b):r.b.title.split("—")[0].trim())+'</small></div><a class="btn ghost sm" href="#/read/'+r.b.id+'/'+(r.p+r.b.off)+'">اقرأ</a><button class="btn sm" onclick="smartQ('+i+')">اختبرني</button></div>'}).join("")+'</div>';window.__sm=rows}
 frame(h);
}
function smartQ(i){var r=window.__sm[i];openPQ(r.b,r.qs,"مراجعة · صفحة "+AR(r.p),r.p)}

/* ================= القارئ ================= */
var RD={};
function pageInfo(b,n){
 var pr=n-b.off,info={printed:pr,c:null,d:null,u:null,l:null};
 D.corr.forEach(function(c){if(c.b===b.id&&c.pages.indexOf(pr)>-1)info.c=(info.c?info.c+" ":"")+c.t});
 (b.del||[]).forEach(function(r){if(pr>=r[0]&&pr<=r[1])info.d=1});
 b.units.forEach(function(u){u.l.forEach(function(l){if(l.p&&pr>=l.p){info.u=u;info.l=l}})});
 return info;
}
function lessonTerms(b,pr){
 var g=b.g,ns=D.notes[g]||[],un=b.units.map(function(u){return u.n}),out=[],seen={};
 ns.forEach(function(x){
  if(un.indexOf(x.u)<0||!x.p||(x.b?x.b!==b.id:(b.sem&&b.sem!==1)))return;
  var ab=String(x.p).split(/[–-]/).map(p2n);var a=ab[0],z=ab[1]||ab[0];if(!(pr>=a&&pr<=z))return;
  (x.pts||[]).forEach(function(t){var m=/^([^:：]{2,40})[:：]\s*(.+)$/.exec(t);if(!m)return;var k=m[1].trim();if(k.split(/\s+/).length>4||seen[k]||/^(من |مراحل|مكو|يشمل|عرفوا|نسب |أكثر|نوفمبر)/.test(k))return;seen[k]=1;out.push([k,m[2].trim(),x.t])});
 });
 (D.concepts[g]||[]).forEach(function(c){if(seen[c[0]])return;var hit=out.some(function(o){return o[1].indexOf(c[0])>-1});if(hit){seen[c[0]]=1;out.push([c[0],c[1],""])}});
 return out;
}
/* ================= الطبقة التفاعلية للصفحة ================= */
function ixItems(){var b=RD.b;return(window.IX&&IX[b.id]&&IX[b.id][RD.n])||[]}
function ixKey(i){return RD.b.id+":"+RD.n+":"+i}
function ixSt(){return S.ix=S.ix||{}}
function renderIX(){var it=ixItems(),w=$("#pgw");RD.ixi=-1;if(!w||!it.length)return;var st=ixSt(),h='<div class="ixl" id="ixl">',hs=0,acts=0;
 it.forEach(function(o,i){var k=ixKey(i),done=st[k];
  if(o.t==="i"){hs++;h+='<button class="hs'+(done?" seen":"")+'" style="left:'+o.x+'%;top:'+o.y+'%" aria-label="'+esc(o.ti)+'" onclick="event.stopPropagation();ixOpen('+i+')">i</button>'}
  else if(o.t==="q"){hs++;h+='<button class="hs qz'+(done?" ok":"")+'" style="left:'+o.x+'%;top:'+o.y+'%" aria-label="سؤال" onclick="event.stopPropagation();ixOpen('+i+')">؟</button>'}
  else if(o.t==="r"){hs++;h+='<button class="rv'+(done?" open clear":"")+'" style="left:'+o.x+'%;top:'+o.y+'%;width:'+o.w+'%;height:'+o.h+'%" onclick="event.stopPropagation();ixReveal(this,'+i+')">'+(done?"":'👁 فكّر ثم اكشف')+'</button>'}
  else if(o.t==="l"){acts++;var got=(done&&done.g)||{};o.s.forEach(function(sl,j){var ok=got[j];h+='<button class="sl'+(ok?" ok":"")+'" id="sl'+i+'_'+j+'" style="left:'+sl.x+'%;top:'+sl.y+'%" onclick="event.stopPropagation();ixSlot('+i+','+j+')">'+(ok?esc(sl.a):AR(j+1))+'</button>'})}
  else acts++;
 });
 h+='</div>';w.insertAdjacentHTML("beforeend",h);
 var tot=it.length,dn=it.filter(function(o,i){var d=st[ixKey(i)];return o.t==="l"?(d&&d.g&&Object.keys(d.g).length===o.s.length):!!d}).length;
 $("#rd").insertAdjacentHTML("beforeend",'<button class="ixbar" id="ixbar" onclick="event.stopPropagation();ixTour(0)"><b>'+(dn===tot?'✓':AR(tot-dn))+'</b>'+(dn===tot?'أنجزت تفاعلات الصفحة':'استكشف الصفحة')+'</button>');
}
function ixClose(){window.__IBE_PANE=null;window.__IBE_I=-1;var c=$("#ixc");if(c)c.remove()}
function ixCard(html){if(window.__IBE_PANE&&RD.ixi===window.__IBE_I&&document.body.contains(window.__IBE_PANE)){window.__IBE_PANE.innerHTML=html;return}ixClose();closeTerm();var d=document.createElement("div");d.className="ixc";d.id="ixc";d.innerHTML='<button class="x" aria-label="إغلاق" onclick="ixClose()">×</button>'+html;d.addEventListener("click",function(e){e.stopPropagation()});$("#rdw").appendChild(d)}
function ixNav(i){var it=ixItems();return'<div class="nv">'+(i>0?'<button class="btn ghost sm" onclick="ixTour('+(i-1)+')">السابق</button>':'')+(i<it.length-1?'<button class="btn sm" onclick="ixTour('+(i+1)+')">التالي</button>':'<button class="btn sm" onclick="ixClose()">تم</button>')+'<small>'+AR(i+1)+' من '+AR(it.length)+'</small></div>'}
function ixMark(i,v){ixSt()[ixKey(i)]=v||1;save()}
function ixPoint(o){if(o.x==null)return;var rd=$("#rd"),w=$("#pgw");if(!rd||!w)return;var y=w.offsetTop+w.offsetHeight*o.y/100;rd.scrollTo({top:Math.max(0,y-rd.clientHeight*0.3),behavior:"smooth"})}
function ixTour(i){var it=ixItems();if(!it.length)return;i=Math.max(0,Math.min(i,it.length-1));ixOpen(i,true)}
function ixShow(i,html){var o=ixItems()[i];
 if(window.IBookEssayUI&&window.IBookEssay){ixClose();closeTerm();var d=document.createElement("div");d.className="ixc";d.id="ixc";d.innerHTML='<button class="x" aria-label="إغلاق" onclick="ixClose()">×</button><div id="ibewrap"></div>';d.addEventListener("click",function(e){e.stopPropagation()});$("#rdw").appendChild(d);
  IBookEssayUI.mount($("#ibewrap"),{book:RD.b.id,page:RD.n,index:i,element:o,store:ibeStore(),renderObjective:function(){return html},onPoints:function(p){dayT("q",p);save()}});
  window.__IBE_PANE=$("#ibewrap .ibe-pane");window.__IBE_I=i;return}
 ixCard(html);loadIBookEssay().then(function(){if(RD.ixi===i&&$("#ixc")&&!window.__IBE_PANE)ixShow(i,html)}).catch(function(){})}
function ibeStore(){return IBookEssay.createStore({getItem:function(){return S.ixe?JSON.stringify(S.ixe):null},setItem:function(k,v){try{S.ixe=JSON.parse(v)}catch(e){S.ixe={}}save()}})}
function ixOpen(i,tour){var o=ixItems()[i];if(!o)return;RD.ixi=i;ixPoint(o.t==="l"?o.s[0]:o);var nav=ixNav(i);
 if(o.t==="i"){ixMark(i);var b=$("#ixl")&&$("#ixl").children;ixShow(i,'<h4>'+esc(o.ti)+'</h4><p>'+esc(o.tx)+'</p>'+nav);var hs=document.querySelectorAll(".hs");refreshHS()}
 else if(o.t==="q"){ixShow(i,'<h4>سؤال على هذا النص</h4><span class="pill">'+qLevel(o)+'</span><p style="margin-top:8px">'+esc(o.q)+'</p><div class="ixo">'+o.o.map(function(t,k){return'<button onclick="ixAns('+i+','+k+',this)">'+esc(t)+'</button>'}).join("")+'</div>'+nav)}
 else if(o.t==="r"){ixShow(i,'<h4>فكّر ثم اكشف</h4><p>فكّر في الإجابة أولاً، ثم اضغط على المربع المخطّط في الصفحة لتكشفها.</p>'+nav)}
 else if(o.t==="l"){var d=ixSt()[ixKey(i)],n=(d&&d.g)?Object.keys(d.g).length:0;ixShow(i,'<h4>'+esc(o.ti)+'</h4><p>اضغط على الأرقام في الصفحة واختر الاسم المناسب لكل رقم.</p><p style="color:var(--mut);font-size:13px">أنجزت '+AR(n)+' من '+AR(o.s.length)+'</p>'+nav)}
 else if(o.t==="c"){var d2=ixSt()[ixKey(i)]||{};ixShow(i,'<h4>'+esc(o.ti)+'</h4><div class="ckl">'+o.items.map(function(t,k){return'<button class="'+(d2["k"+k]?"on":"")+'" onclick="ixChk('+i+','+k+',this)"><i>✓</i><span>'+esc(t)+'</span></button>'}).join("")+'</div>'+nav)}
 else if(o.t==="s"){RD.srt={i:i,k:0,ok:0};ixShow(i,'<div id="ixobj"></div>');ixSort()}
 else if(o.t==="o"){RD.ord={i:i,got:[]};ixShow(i,'<div id="ixobj"></div>');ixOrd()}
}
function refreshHS(){var it=ixItems(),st=ixSt(),b=document.querySelectorAll("#ixl .hs"),k=0;it.forEach(function(o,i){if(o.t==="i"||o.t==="q"){var el=b[k++];if(el&&st[ixKey(i)])el.classList.add(o.t==="q"?"ok":"seen")}})}
function ixAns(i,k,el){var o=ixItems()[i],bs=el.parentNode.children;for(var m=0;m<bs.length;m++)bs[m].disabled=true;if(k===o.a){el.classList.add("ok");if(!ixSt()[ixKey(i)]){dayT("q",10)}ixMark(i);refreshHS();toast("إجابة صحيحة! +١٠ نقاط")}else{el.classList.add("no");bs[o.a].classList.add("ok")}}
function ixReveal(el,i){var o=ixItems()[i];if(el.classList.contains("open"))return;el.classList.add("open","clear");el.textContent="";if(o.tx)ixCard('<h4>✓ تحقّق من إجابتك</h4><p>'+esc(o.tx)+'</p>');if(!ixSt()[ixKey(i)])dayT("q",2);ixMark(i)}
function ixSlot(i,j){var o=ixItems()[i],d=ixSt()[ixKey(i)],g=(d&&d.g)||{};if(g[j])return;ixPoint(o.s[j]);
 ixCard('<h4>'+esc(o.ti)+'</h4><p>ما الاسم المناسب للرقم '+AR(j+1)+'؟</p><div class="ixo">'+shuffle(o.op.map(function(t,k){return k})).map(function(k){return'<button onclick="ixPick('+i+','+j+','+k+',this)">'+esc(o.op[k])+'</button>'}).join("")+'</div>')}
function ixPick(i,j,k,el){var o=ixItems()[i],sl=$("#sl"+i+"_"+j);if(o.op[k]===o.s[j].a){var st=ixSt(),key=ixKey(i),d=st[key]||{g:{}};d.g=d.g||{};d.g[j]=1;st[key]=d;save();dayT("q",5);if(sl){sl.classList.add("ok");sl.textContent=o.s[j].a}
  var n=Object.keys(d.g).length;if(n===o.s.length){ixCard('<div class="ixdone"><div class="big">🎉</div><h4>أحسنت! أكملت النشاط</h4><p>'+esc(o.ti)+'</p></div>'+ixNav(i))}else{ixClose();toast("صحيح! بقي "+AR(o.s.length-n))}}
 else{el.classList.add("no");el.disabled=true;if(sl){sl.classList.remove("bad");void sl.offsetWidth;sl.classList.add("bad")}}}
function ixChk(i,k,el){var st=ixSt(),key=ixKey(i),d=st[key]||{};d["k"+k]=!d["k"+k];st[key]=d;save();el.classList.toggle("on",!!d["k"+k])}
function ixSort(){var r=RD.srt,o=ixItems()[r.i];if(r.k>=o.items.length){ixMark(r.i);ixCard('<div class="ixdone"><div class="big">🎉</div><h4>'+(r.ok===o.items.length?"ممتاز! كل إجاباتك صحيحة":"انتهى النشاط")+'</h4><p>أصبت '+AR(r.ok)+' من '+AR(o.items.length)+'</p></div>'+ixNav(r.i));return}
 var it=o.items[r.k];ixCard('<div class="srt"><h4>'+esc(o.ti)+'</h4><small style="color:var(--mut)">'+AR(r.k+1)+' من '+AR(o.items.length)+'</small><div class="it">'+esc(it[0])+'</div><div class="bn">'+o.bins.map(function(t,k){return'<button onclick="ixSortPick('+k+',this)">'+esc(t)+'</button>'}).join("")+'</div></div>')}
function ixSortPick(k,el){var r=RD.srt,o=ixItems()[r.i],it=o.items[r.k],bs=el.parentNode.children;for(var m=0;m<bs.length;m++)bs[m].disabled=true;if(k===it[1]){r.ok++;dayT("q",5);el.style.background="#E3F3E8";el.style.borderColor="var(--ok)"}else{el.style.background="#FDECEC";bs[it[1]].style.background="#E3F3E8"}setTimeout(function(){r.k++;ixSort()},850)}
function ixOrd(){var r=RD.ord,o=ixItems()[r.i];if(!r.sh)r.sh=shuffle(o.items.slice());
 if(r.got.length===o.items.length){ixMark(r.i);dayT("q",10);ixCard('<div class="ixdone"><div class="big">🎉</div><h4>رتّبتها صحيحًا</h4></div><div class="ord"><ol>'+o.items.map(function(t){return'<li>'+esc(t)+'</li>'}).join("")+'</ol></div>'+ixNav(r.i));return}
 ixCard('<div class="ord"><h4>'+esc(o.ti)+'</h4><p style="color:var(--mut);font-size:13px">اضغط على المراحل بالترتيب الصحيح.</p>'+(r.got.length?'<ol>'+r.got.map(function(t){return'<li>'+esc(t)+'</li>'}).join("")+'</ol>':'')+'<div class="ch">'+r.sh.map(function(t){return'<button class="'+(r.got.indexOf(t)>-1?"used":"")+'" onclick="ixOrdPick(this)">'+esc(t)+'</button>'}).join("")+'</div></div>')}
function ixOrdPick(el){var r=RD.ord,o=ixItems()[r.i],t=el.textContent;if(o.items[r.got.length]===t){r.got.push(t);ixOrd()}else{el.style.borderColor="#E05A5A";el.style.color="#C03C3C";toast("ليست هذه المرحلة التالية، حاول مرة أخرى");setTimeout(function(){el.style.borderColor="";el.style.color=""},700)}}
function closeTerm(){var t=$("#tpop");if(t)t.remove();document.querySelectorAll(".terms button.on").forEach(function(x){x.classList.remove("on")})}
function openRSet(){var m=S.rm,z=S.rz;
 function b3(k,v,lab,sw){return'<button class="'+(k===v?"on":"")+'" onclick="'+lab+'"><span class="sw" style="background:'+sw+'"></span>'}
 sheet('<div class="rset"><button class="btn ghost sm x" onclick="closeSheet()">إغلاق</button><h3>إعدادات القراءة</h3>'+
 '<h4>لون الصفحة</h4><div class="seg3">'+
 '<button class="'+(m==="day"?"on":"")+'" onclick="setRM(\'day\')"><span class="sw" style="background:#fff"></span>نهاري</button>'+
 '<button class="'+(m==="sepia"?"on":"")+'" onclick="setRM(\'sepia\')"><span class="sw" style="background:#F1E4C8"></span>دافئ</button>'+
 '<button class="'+(m==="night"?"on":"")+'" onclick="setRM(\'night\')"><span class="sw" style="background:#1B2130"></span>ليلي</button></div>'+
 '<h4>حجم الخط والصفحة</h4><div class="seg3">'+
 [[100,"عادي","15px"],[150,"كبير","19px"],[200,"أكبر","23px"]].map(function(o){return'<button class="'+(z===o[0]?"on":"")+'" onclick="setRZ('+o[0]+')"><span style="display:block;font-size:'+o[2]+';line-height:26px;margin-bottom:6px">أ</span>'+o[1]+'</button>'}).join("")+'</div>'+
 '<p class="sub" style="margin-top:12px">صفحات الكتاب صور من نسخة الوزارة، فتكبير الخط يكبّر الصفحة كلها، واسحب بإصبعك لتتنقّل فيها. اضغط على الصفحة مرة لإخفاء الأزرار والقراءة بملء الشاشة.</p></div>')}
function setRM(m){S.rm=m;save();var w=$("#rdw");if(w){w.classList.remove("m-day","m-sepia","m-night");w.classList.add("m-"+m)}openRSet()}
function setRZ(z){S.rz=z;save();zoomTo(z);openRSet()}
function lessonRange(b,n){var fl=flatLessons(b),pr=n-b.off,a=null,z=b.n;fl.forEach(function(x,i){if(x.l.p&&pr>=x.l.p){a=pdfOf(b,x.l.p);var nx=fl[i+1];z=nx&&nx.l.p?pdfOf(b,nx.l.p)-1:b.n}});if(a===null){a=Math.max(1,n-4);z=Math.min(b.n,n+4)}return[a,z]}
function openThumbs(){var b=RD.b,r=lessonRange(b,RD.n),seen=(S.read[b.id]&&S.read[b.id].seen)||[],inf=pageInfo(b,RD.n);var h='<button class="btn ghost sm x" onclick="closeSheet()">إغلاق</button><h3>'+(inf.l?esc(inf.l.t):"صفحات الكتاب")+'</h3><p class="sub">'+PN(r[1]-r[0]+1)+' في هذا الدرس. اختر صفحة للانتقال إليها.</p><div class="thg">';
 for(var i=r[0];i<=r[1];i++){h+='<a class="'+(i===RD.n?"cur ":"")+(seen.indexOf(i)>-1?"seen":"")+'" href="#/read/'+b.id+'/'+i+'" onclick="closeSheet()"><span class="im" style="background-image:url(\''+PAGE(b.id,i)+'\')"></span>ص '+AR(i-b.off)+'</a>'}
 h+='</div><div class="row" style="margin-top:14px"><button class="btn ghost" onclick="closeSheet();openIndex()">'+svg("menu")+' فهرس الكتاب كاملاً</button></div>';sheet(h)}
function showTerm(i){var t=RD.terms&&RD.terms[i];if(!t)return;var was=$("#tb"+i)&&$("#tb"+i).classList.contains("on");closeTerm();if(was)return;$("#tb"+i).classList.add("on");var d=document.createElement("div");d.className="tpop";d.id="tpop";d.innerHTML='<button class="x" aria-label="إغلاق" onclick="closeTerm()">×</button><b>'+esc(t[0])+'</b><p>'+esc(t[1])+'</p>'+(t[2]?'<small>من درس «'+esc(t[2])+'»</small>':'');$("#rdw").appendChild(d)}
function zoomTo(w,cx,cy){var rd=$("#rd"),img=$("#pgw");if(!rd||!img)return;var ow=img.offsetWidth||1;w=Math.max(100,Math.min(400,w));var z=w>105;RD.z=z;rd.classList.toggle("z",z);img.style.width=z?w+"%":"";if(z&&cx!=null){var k=img.offsetWidth/ow,r=rd.getBoundingClientRect();var px=cx-r.left+rd.scrollLeft,py=cy-r.top+rd.scrollTop;rd.scrollLeft=px*k-(cx-r.left);rd.scrollTop=py*k-(cy-r.top)}RD.zw=z?w:100}
function vRead(id,n){
 var b=BOOKS[id];if(!b){return vHome()}
 n=parseInt(n,10);if(!(n>=1&&n<=b.n))n=Math.min(Math.max(1,(S.read[id]&&S.read[id].last)||pdfOf(b,(b.units[0].l[0]&&b.units[0].l[0].p)||1)),b.n);
 var prevN=(RD&&RD.b&&RD.b.id===id)?RD.n:null;if(RD&&RD.tm)clearTimeout(RD.tm);if(RD&&RD.tm2)clearTimeout(RD.tm2);
 var RD0z=!!(RD&&RD.z);RD={b:b,n:n,z:false};
 var r=S.read[id]=S.read[id]||{seen:[]};r.last=n;if(r.seen.indexOf(n)<0){r.seen.push(n);dayT("p",2)}
 var inf=pageInfo(b,n);
 var pqs=pageIdx(b)[inf.printed]||[],pdone=pqs.length&&mastered(b.g,pqs)===pqs.length;
 S.last={h:"#/read/"+id+"/"+n,t:b.title+" · "+(inf.l?inf.l.t:"صفحة "+AR(inf.printed))};
 save();
 var bm=(S.bm[id]||[]).indexOf(n)>-1;
 var hasNote=!!S.notes[id+":"+n];
 RD.terms=lessonTerms(b,inf.printed);
 document.body.style.overflow="hidden";
 var oldImg=$("#pimg"),oldSrc=(prevN!==null&&oldImg&&oldImg.complete&&!RD0z)?oldImg.src:null;
 app.innerHTML='<div class="rdwrap m-'+S.rm+(RD.terms.length?' ht':'')+'" id="rdw"><div class="rdtop"><a class="hb" href="#/books/'+b.g+'" aria-label="رجوع" onclick="document.body.style.overflow=\'\'">'+svg("back")+'</a><div class="ti">'+(b.sem?"الصف "+GN[b.g]+" · "+semName(b):esc(b.title.split("—")[0].trim())+" · الصف "+GN[b.g])+'<small>'+(inf.l?esc(inf.l.t):"")+'</small></div><button class="hb" aria-label="بحث في الكتاب" onclick="bookSearch()">'+svg("search")+'</button><button class="hb" aria-label="تكبير الصفحة" onclick="toggleZoom()">'+svg("zoom")+'</button><button class="hb" aria-label="ملء الشاشة" onclick="toggleFull()">'+svg("full")+'</button><button class="hb" aria-label="إعدادات القراءة" onclick="openRSet()">'+svg("aa")+'</button><button class="hb" aria-label="صفحات الدرس" onclick="openThumbs()">'+svg("pages")+'</button><button class="hb" aria-label="الفهرس" onclick="openIndex()">'+svg("menu")+'</button></div>'+
 pageChips(b,inf,pqs)+'<div class="rd" id="rd"><div class="rprog"><i id="rpi"></i></div>'+(inf.d?'<div class="ban d">⚠️ هذا الدرس محذوف من المقرر ولا يُختبر فيه الطالب.</div>':"")+(inf.c?'<div class="ban c">✏️ '+esc(inf.c)+'</div>':"")+
 '<div class="zhint" id="zhint">قرّب بإصبعين أو اضغط مرتين للتكبير</div><div class="ld" id="ld">جارٍ تحميل الصفحة…</div><div class="pgw" id="pgw"><img id="pimg" alt="صفحة '+AR(inf.printed)+' من '+esc(b.title)+'" decoding="async"></div></div>'+
 (pqs.length?'<button class="pchip'+(pdone?' done':'')+'" id="pchip" onclick="pageQuiz()"><span>'+(pdone?'✅':'✨')+'</span><span>'+(pdone?'أتقنت هذه الصفحة':'اختبر فهمك لهذه الصفحة')+'<small>'+AR(pqs.length)+' '+(pqs.length>2?'أسئلة':pqs.length===2?'سؤالان':'سؤال')+' من الكتاب، بتصحيح فوري</small></span><span class="x" onclick="event.stopPropagation();this.parentNode.classList.remove(\'show\')">×</span></button>':'')+(RD.terms.length?'<div class="terms"><span class="tl">مصطلحات الدرس:</span>'+RD.terms.map(function(t,i){return'<button id="tb'+i+'" onclick="event.stopPropagation();showTerm('+i+')">'+esc(t[0])+'</button>'}).join('')+'</div>':'')+'<div class="rdbot"><button class="hb" aria-label="الصفحة السابقة" onclick="go(-1)">'+svg("back")+'</button><input id="pin" type="number" inputmode="numeric" min="1" max="'+b.n+'" value="'+n+'" aria-label="رقم الصفحة"><span style="font-size:13px;opacity:.85;min-width:84px;text-align:center">'+(inf.printed>0?"ص "+AR(inf.printed)+" ·":"")+" "+AR(n)+"/"+AR(b.n)+'</span><button class="hb" aria-label="الصفحة التالية" onclick="go(1)">'+svg("next")+'</button><button class="hb'+(bm?" on":"")+'" aria-label="إشارة مرجعية" onclick="toggleBm()">'+svg("star")+'</button><button class="hb'+(hasNote?" on":"")+'" aria-label="ملاحظة" onclick="openNote()">'+svg("note")+'</button></div></div>';
 if(pqs.length)RD.tm=setTimeout(showChip,2200);
 lessonCheck(b,prevN,inf);
 var img=$("#pimg"),ld=$("#ld");
 var dir=prevN===null?0:(n>prevN?1:-1);
 img.onload=function(){ld.style.display="none";var pw=$("#pgw");if(pw)pw.classList.add("ok");if(!oldSrc)img.classList.add("fadein")};
 if(oldSrc&&dir){var tw=document.createElement("div");tw.className="turn "+(dir>0?"n":"p");tw.innerHTML='<img alt="" src="'+oldSrc+'">';$("#pgw").appendChild(tw);ld.style.display="none";setTimeout(function(){tw.remove()},680)}
 setTimeout(function(){var pi=$("#rpi");if(pi)pi.style.width=Math.round(n/b.n*100)+"%"},30);
 renderIX();
 if(S.rz>100)setTimeout(function(){zoomTo(S.rz)},0);
 setTimeout(function(){var zh=$("#zhint");if(zh)zh.style.opacity=0},2600);
 img.onerror=function(){ld.innerHTML='تعذّر تحميل الصفحة. تأكد من الاتصال.<br><button class="btn gold sm" style="margin-top:8px;pointer-events:auto" onclick="retryImg()">إعادة المحاولة</button>'};
 img.src=PAGE(id,n);
 [n+1,n-1,n+2].forEach(function(m){if(m>=1&&m<=b.n){var p=new Image();p.src=PAGE(id,m)}});
 var pin=$("#pin");pin.addEventListener("change",function(){var v=parseInt(pin.value,10);if(v>=1&&v<=b.n)location.hash="#/read/"+id+"/"+v;else{pin.value=n;toast("أدخل رقماً بين ١ و"+AR(b.n))}});
 var sx=0,sy=0;var rd=$("#rd");
 var pd=0,pw=100,pinch=false;function td(e){var a=e.touches[0],b2=e.touches[1];return Math.hypot(a.clientX-b2.clientX,a.clientY-b2.clientY)}
 rd.addEventListener("touchstart",function(e){if(e.touches.length===1){sx=e.touches[0].clientX;sy=e.touches[0].clientY}else if(e.touches.length===2){pinch=true;pd=td(e);pw=RD.zw||100}},{passive:true});
 rd.addEventListener("touchmove",function(e){if(e.touches.length===2&&pd){e.preventDefault();var cx=(e.touches[0].clientX+e.touches[1].clientX)/2,cy=(e.touches[0].clientY+e.touches[1].clientY)/2;zoomTo(pw*td(e)/pd,cx,cy)}},{passive:false});
 rd.addEventListener("touchend",function(e){if(e.touches.length<2)pd=0;if(pinch){if(!e.touches.length)pinch=false;return}if(RD.z||!e.changedTouches.length)return;var dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.8){go(dx<0?1:-1)}},{passive:true});
 var lastTap=0,tapT=null;rd.addEventListener("click",function(e){closeTerm();if(e.target.id!=="pimg"){ixClose();return}
  var pw2=$("#pgw");if(pw2&&!RD.z){var rct=pw2.getBoundingClientRect(),px=(e.clientX-rct.left)/rct.width*100,py=(e.clientY-rct.top)/rct.height*100,best=-1,bd=1e9;
   ixItems().forEach(function(o,i){if(o.x==null||(o.t!=="q"&&o.t!=="i"&&o.t!=="r"))return;var cx=o.t==="r"?o.x+o.w/2:o.x,cy=o.t==="r"?o.y+o.h/2:o.y,d=Math.abs(px-cx)+Math.abs(py-cy)*1.6;if(d<bd){bd=d;best=i}});
   if(best>-1&&bd<16){ixOpen(best);return}}
  ixClose();var t=Date.now();if(t-lastTap<320){clearTimeout(tapT);if(RD.z)zoomTo(100);else zoomTo(250,e.clientX,e.clientY)}else{tapT=setTimeout(function(){var w=$("#rdw");if(w)w.classList.toggle("hide")},300)}lastTap=t});
}

/* ================= تعزيز الكتاب التفاعلي ================= */
function pageChips(b,inf,pqs){
 var chips=[];
 var ix=(window.IX&&IX[b.id]&&IX[b.id][RD.n])||[];
 if(ix.length)chips.push("🎯 نشاط تفاعلي ×"+AR(ix.length));
 if(ix.some(function(o){return o.t==="q"||o.t==="i"||o.t==="r"}))chips.push("👆 اضغط علامة النص في الصفحة ليظهر سؤال/شرح");
 if(pqs.some(function(q){return q.f||/(الخريطة|الشكل|الجدول|الصورة)/.test(q.q)}))chips.push("🗺️ خريطة/شكل في أسئلة الصفحة");
 if(pqs.length){
  var lv={};pqs.forEach(function(q){lv[qLevel(q)]=(lv[qLevel(q)]||0)+1});
  chips.push("❓ أسئلة الصفحة: "+Object.keys(lv).map(function(l){return l+" "+AR(lv[l])}).join(" · "));
 }
 if(RD.terms&&RD.terms.length)chips.push("📖 مصطلحات ×"+AR(RD.terms.length));
 if(!chips.length)return"";
 return '<div class="pgchips" aria-label="عناصر الصفحة">'+chips.map(function(c){return "<span>"+esc(c)+"</span>"}).join("")+'</div>';
}
function toggleFull(){
 var w=$("#rdw");if(!w)return;
 if(document.fullscreenElement){document.exitFullscreen&&document.exitFullscreen();return}
 if(w.requestFullscreen){w.requestFullscreen().catch(function(){toast("ملء الشاشة غير متاح في هذا المتصفح")})}
 else toast("ملء الشاشة غير متاح هنا؛ كبّر الصفحة بزر التكبير");
}
function bookSearch(){
 var b=RD.b;if(!b)return;
 sheet('<button class="btn ghost sm x" onclick="closeSheet()">إغلاق</button><h3>بحث في الكتاب</h3>'+
 '<p class="sub">ابحث في عناوين الدروس والمصطلحات وأسئلة الكتاب، واضغط النتيجة للانتقال لصفحتها.</p>'+
 '<div class="searchbar" style="margin:0 0 10px"><input id="bsq" type="search" placeholder="اكتب كلمة…" aria-label="بحث في الكتاب" oninput="bookSearchRun(this.value)"></div>'+
 '<div id="bsres"><div class="card empty">اكتب كلمة للبحث.</div></div>');
 setTimeout(function(){var i=$("#bsq");if(i)i.focus()},60);
}
function bookSearchRun(v){
 var w=$("#bsres"),b=RD.b;if(!w||!b)return;
 var q=normAr(v);if(q.length<2){w.innerHTML='<div class="card empty">اكتب حرفين على الأقل.</div>';return}
 var out=[];
 flatLessons(b).forEach(function(f){
  if(normAr(f.l.t).indexOf(q)>-1)out.push({t:"درس: "+f.l.t,p:pdfOf(b,f.l.p),pr:f.l.p});
 });
 (D.concepts[b.g]||[]).forEach(function(c){
  if(normAr(c[0]+" "+c[1]).indexOf(q)>-1)out.push({t:"مفهوم: "+c[0],p:null,pr:null,d:c[1]});
 });
 bank(b.g).forEach(function(qq){
  if(bookOfQ(b.g,qq).id!==b.id)return;
  if(normAr(qq.q).indexOf(q)>-1)out.push({t:"سؤال ("+qLevel(qq)+"): "+qq.q,p:pdfOf(b,qq.pn||p2n(qq.p)),pr:qq.pn||p2n(qq.p)});
 });
 out=out.slice(0,30);
 w.innerHTML=out.length?('<div class="list">'+out.map(function(x){
  return '<div class="doc"><div class="tt"><b>'+esc(x.t)+'</b>'+(x.d?'<small>'+esc(x.d)+'</small>':"")+(x.pr?'<small>صفحة '+AR(x.pr)+'</small>':"")+'</div>'+
  (x.p?'<a class="btn sm open" href="#/read/'+b.id+'/'+x.p+'" onclick="closeSheet()">اذهب</a>':"")+'</div>';
 }).join("")+'</div>'):'<div class="card empty">لا نتائج مطابقة في الدروس والمصطلحات والأسئلة.</div>';
}

function retryImg(){var i=$("#pimg");if(i){$("#ld").textContent="جارٍ تحميل الصفحة…";i.src=PAGE(RD.b.id,RD.n)+"?r="+Date.now()}}
function go(d){var m=RD.n+d;if(m<1||m>RD.b.n){toast(m<1?"هذه أول صفحة":"هذه آخر صفحة");return}location.hash="#/read/"+RD.b.id+"/"+m}
function toggleZoom(){if(RD.z)zoomTo(100);else{var r=$("#rd").getBoundingClientRect();zoomTo(250,r.left+r.width/2,r.top+r.height/3)}}
function toggleBm(){var id=RD.b.id,a=S.bm[id]=S.bm[id]||[],i=a.indexOf(RD.n);if(i>-1){a.splice(i,1);toast("أُزيلت الإشارة المرجعية")}else{a.push(RD.n);toast("أُضيفت إشارة مرجعية")}save();vRead(id,RD.n)}
function openNote(){var k=RD.b.id+":"+RD.n;sheet('<button class="btn ghost sm x" onclick="closeSheet()">إغلاق</button><h3>ملاحظتي على الصفحة '+AR(RD.n-RD.b.off)+'</h3><textarea class="nt" id="nt" aria-label="ملاحظتك على هذه الصفحة" placeholder="اكتب ملاحظتك هنا…">'+esc(S.notes[k]||"")+'</textarea><div class="row" style="margin-top:10px"><button class="btn" onclick="saveNote()">حفظ الملاحظة</button></div>')}
function saveNote(){var k=RD.b.id+":"+RD.n,v=$("#nt").value.trim();if(v)S.notes[k]=v;else delete S.notes[k];save();closeSheet();toast("تم الحفظ");vRead(RD.b.id,RD.n)}
function openIndex(){
 var b=RD.b;var h='<button class="btn ghost sm x" onclick="closeSheet()">إغلاق</button><h3>فهرس الكتاب</h3>';
 b.units.forEach(function(u){h+='<div class="ut">الوحدة '+AR(u.n)+': '+esc(u.t)+'</div>';u.l.forEach(function(l){
  if(!l.p){h+='<div class="lsn" style="cursor:default"><span>'+esc(l.t)+'</span><span class="pg">صفحاتها في الكتاب</span></div>';return}
  var pp=pdfOf(b,l.p);
  var ms="";if(!l.del){var fl2=RD._fl||(RD._fl=flatLessons(b)),k2=-1;fl2.forEach(function(x,i2){if(x.l===l)k2=i2});if(k2>-1){var lq=lessonQs(b,k2,fl2);if(lq.length){var mm2=mastered(b.g,lq);ms='<span class="pill '+(mm2===lq.length?'green':'')+'">'+AR(mm2)+'/'+AR(lq.length)+' ✓</span>'}}}
  var curL=pageInfo(b,RD.n).l===l;var lr=lessonRange(b,pp),sn=(S.read[b.id]&&S.read[b.id].seen)||[],rc=0;for(var q=lr[0];q<=lr[1];q++)if(sn.indexOf(q)>-1)rc++;var lpc=Math.round(rc/Math.max(1,lr[1]-lr[0]+1)*100);
  h+='<button class="lsn'+(l.del?" del":"")+(curL?" cur":"")+'" onclick="closeSheet();location.hash=\'#/read/'+b.id+'/'+pp+'\'">'+(l.e?'<span class="pill">تقويم</span>':"")+'<span>'+esc(l.t)+'</span>'+(l.del?'<span class="pill red">محذوف</span>':"")+ms+(curL?'<span class="pill">أنت هنا</span>':'')+'<span class="lp">قرأت '+AR(lpc)+'٪</span><span class="pg">ص '+AR(l.p)+'</span></button>'});
 });
 var bm=(S.bm[b.id]||[]).slice().sort(function(a,c){return a-c});
 if(bm.length){h+='<div class="ut">إشاراتي المرجعية</div>';bm.forEach(function(p){h+='<button class="lsn" onclick="closeSheet();location.hash=\'#/read/'+b.id+'/'+p+'\'"><span>⭐ صفحة '+AR(p-b.off)+'</span></button>'})}
 var nk=Object.keys(S.notes).filter(function(k){return k.indexOf(b.id+":")===0});
 if(nk.length){h+='<div class="ut">ملاحظاتي</div>';nk.forEach(function(k){var p=parseInt(k.split(":")[1],10);h+='<button class="lsn" onclick="closeSheet();location.hash=\'#/read/'+b.id+'/'+p+'\'"><span>📝 '+esc(S.notes[k].slice(0,40))+'</span><span class="pg">ص '+AR(p-b.off)+'</span></button>'})}
 sheet(h);
}
document.addEventListener("keydown",function(e){if(!RD.b||!$("#rdw"))return;var t=e.target.tagName;if(t==="INPUT"||t==="TEXTAREA")return;if(e.key==="ArrowLeft")go(1);else if(e.key==="ArrowRight")go(-1)});

/* ================= المكتبة والتحميل ================= */
var KINDS=[["test","الامتحانات والاختبارات"],["rev","المراجعات"],["act","الأنشطة وأوراق العمل"],["sum","الملخصات (للطباعة)"]];
function vLib(g){
 var docs=D.docs.filter(function(d){return d.g===g});
 var h=crumb([["الصف "+GN[g],"#/g/"+g],["المكتبة"]])+'<h2 class="pt">مكتبة الصف '+GN[g]+'</h2><p class="sub">امتحانات وملخصات وأنشطة الدراسات الاجتماعية بصيغة PDF. وكتب كل المواد الرسمية تجدها في قسمها الخاص.</p><a class="abk" style="margin:0 0 6px" href="#/moe/'+g+'"><span class="ii">'+svg("grid")+'</span><div><b>كتب كل المواد</b><small>من مكتبة وزارة التعليم الرسمية</small></div><span class="ia">'+svg("play")+'</span></a>';
 if(!docs.length){h+='<div class="card empty">لا توجد ملفات في المكتبة لهذا الصف حالياً. ستجد كتابه المدرسي في «الكتاب التفاعلي».</div>'}
 KINDS.forEach(function(k){var a=docs.filter(function(d){return d.k===k[0]});if(!a.length)return;
  h+='<div class="sec">'+k[1]+'</div><div class="list">'+a.map(function(d){var nm=d.t+" - الصف "+GN[g];
   return'<div class="doc">'+ico("file","sm")+'<div class="tt"><b>'+esc(d.t)+'</b><small>'+PN(d.pp)+''+(d.mb?' · '+AR(d.mb)+' ميغا':'')+'</small></div><a class="btn ghost sm" href="'+fileURL(d.id)+'" target="_blank" rel="noopener">فتح</a><button class="btn sm" data-id="'+esc(d.id)+'" data-n="'+esc(nm)+'" onclick="dlBtn(this)">'+svg("dl")+' تحميل</button></div>'}).join("")+'</div>'});
 var S2=D.sums[g];
 if(S2){h+='<div class="sec">'+esc(S2.title)+' ('+esc(S2.pages)+')</div><div class="slides">'+Array.apply(null,{length:S2.n}).map(function(_,i){return'<img src="'+CDN+'sum/g'+g+'-'+(i+1)+'.jpg" alt="شريحة '+AR(i+1)+'" loading="lazy">'}).join("")+'</div>'}
 var bks=booksOf(g);
 if(bks.length)h+='<div class="sec">الكتب المدرسية الأصلية</div><div class="list">'+bks.map(function(b){return'<div class="doc">'+ico("book","sm")+'<div class="tt"><b>'+esc(b.title)+'</b><small>'+(b.sem?semName(b):"")+' · '+PN(b.n)+' · من موقع الكتب المدرسية</small></div><a class="btn sm" href="'+srcURL(b)+'" target="_blank" rel="noopener">'+svg("dl")+' تحميل</a></div>'}).join("")+'</div>';
 h+='<div class="banner info" style="margin-top:14px"><span aria-hidden="true">'+svg("info")+'</span><div>إذا لم يبدأ التحميل في متصفح انستقرام، اضغط «فتح» ثم احفظ الملف، أو افتح الرابط في Chrome أو Safari.</div></div>';
 frame(h);
}

/* ================= ملخصات الدروس ================= */
function vNotes(g){
 var n=D.notes[g];var h=crumb([["الصف "+GN[g],"#/g/"+g],["ملخصات الدروس"]])+'<h2 class="pt">ملخصات الدروس</h2><p class="sub">نقاط مختصرة من الكتاب المدرسي. راجعها قبل أن تمتحن نفسك.</p>';
 if(!n||!n.length){h+='<div class="card empty">ستُضاف ملخصات هذا الصف قريباً. يمكنك قراءة دروس الكتاب من «الكتاب التفاعلي».</div>'}
 else{var us=D.units[g]||[];var last=0;n.forEach(function(x){if(x.u!==last){h+='<div class="sec">'+esc(us[x.u-1]||("الوحدة "+AR(x.u)))+'</div>';last=x.u}
  h+='<details class="acc"><summary>'+esc(x.t)+' <span class="pill" style="margin-inline-start:auto">ص '+esc(x.p)+'</span></summary><ul>'+x.pts.map(function(p){return'<li>'+esc(p)+'</li>'}).join("")+'</ul></details>'})}
 frame(h);
}

/* ================= مواصفات الامتحان ================= */
function vSpec(k){
 var s=D.spec[k];if(!s)return vHome();
 var cols=["#142A5B","#1B3870","#D7A649","#1E7B3C","#8a5a14"];var tot=s.dist.reduce(function(a,x){return a+x[1]},0);
 var h=crumb([["مواصفات الامتحان"]])+'<h2 class="pt">مواصفات الامتحان — '+s.name+'</h2><p class="sub">وفق «وثيقة تقويم تعلم الطلبة في مواد الدراسات الاجتماعية ٥–١٢». لا تُخلط مواصفات صف بآخر.</p>'+
 '<div class="sec">الاختبار القصير</div><table class="tbl"><tr><th>البند</th><th>التفاصيل</th></tr><tr><td>الدرجة</td><td>'+AR(s.quiz.marks)+(s.quiz.marks>=3&&s.quiz.marks<=10?' درجات':' درجة')+'</td></tr><tr><td>الزمن</td><td>'+s.quiz.time+'</td></tr>'+(s.quiz.mcq?'<tr><td>الأسئلة الموضوعية</td><td>'+QN(s.quiz.mcq)+' اختيار من متعدد (درجة لكل سؤال)</td></tr>':'')+'<tr><td>الأسئلة المقالية</td><td>'+s.quiz.essay+'</td></tr>'+(s.quiz.times?'<tr><td>العدد</td><td>'+s.quiz.times+'</td></tr>':'')+'</table>'+
 '<div class="sec">الاختبار النهائي</div><table class="tbl"><tr><th>البند</th><th>التفاصيل</th></tr><tr><td>الدرجة</td><td>'+window.arN(s.final.marks,"درجة")+'</td></tr><tr><td>الزمن</td><td>'+s.final.time+'</td></tr><tr><td>الأسئلة الموضوعية</td><td>'+QN(s.final.mcq)+' من نوع الاختيار من متعدد</td></tr><tr><td>الأسئلة المقالية</td><td>'+s.final.essay+'</td></tr><tr><td>التوزيع</td><td>'+s.final.split+'</td></tr></table>'+
 '<div class="sec">مستويات التعلّم في الأسئلة</div><div class="stack"><i style="width:30%;background:#142A5B">معرفة ٣٠٪</i><i style="width:50%;background:#D7A649;color:#0C1B3A">فهم وتطبيق ٥٠٪</i><i style="width:20%;background:#1E7B3C">قدرات عليا ٢٠٪</i></div><p class="sub">لا تُطرح أسئلة من محتوى رموز الاستجابة السريعة (QR) في الكتاب.</p>'+
 '<div class="sec">توزيع درجات التقويم المستمر ('+window.arN(tot,"درجة")+')</div><div class="stack">'+s.dist.map(function(x,i){return'<i style="width:'+(x[1]/tot*100)+'%;background:'+cols[i%cols.length]+(i===2?";color:#0C1B3A":"")+'" title="'+x[0]+'">'+AR(x[1])+'</i>'}).join("")+'</div><table class="tbl">'+s.dist.map(function(x,i){return'<tr><td><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:'+cols[i%cols.length]+';margin-inline-end:8px"></span>'+x[0]+'</td><td>'+AR(x[1])+'</td></tr>'}).join("")+'</table>'+
 '<div class="banner info" style="margin-top:14px"><span>📄</span><div>المصدر الرسمي: <a href="https://home.moe.gov.om/images/library/file/Book672441.pdf" target="_blank" rel="noopener" style="font-weight:800">وثيقة تقويم تعلم الطلبة في الدراسات الاجتماعية ٥–١٢</a> · <a href="#/assess/'+(S.g||5)+'" style="font-weight:800">وثائق تقويم كل المواد</a></div></div><div class="row" style="margin-top:18px">'+GRADES.filter(function(g){return band(g)===k}).map(function(g){return'<a class="btn ghost sm" href="#/g/'+g+'">الصف '+GN[g]+'</a>'}).join("")+'</div>';
 frame(h);
}

/* ================= امتحن نفسك ================= */
function vExam(g){
 var bk=bank(g);var sp=D.spec[band(g)];
 var h=crumb([["الصف "+GN[g],"#/g/"+g],["امتحن نفسك"]])+'<h2 class="pt">امتحن نفسك — الصف '+GN[g]+'</h2>';
 if(g>=5)h+='<a class="abk" href="#/past/'+g+'" style="margin-bottom:14px"><span class="ii">'+svg("quiz")+'</span><div><b>امتحانات الوزارة السابقة</b><small>الامتحانات الرسمية مع نماذج الإجابة، حسب العام والفصل والمادة</small></div><span class="ia">'+svg("play")+'</span></a>';
 if(!bk.length){
  h+='<p class="sub">بنك أسئلة الاختيار من متعدد لهذا الصف غير متوفر بعد. تدرّب بالألعاب، وراجع كتابك، وتعرّف على مواصفات الامتحان.</p><div class="grid">'+tile("#/books/"+g,"book","اقرأ كتابك","راجع الدروس قبل الامتحان")+(g>=5?tile("#/spec/"+band(g),"spec","مواصفات الامتحان","الدرجات والزمن وأنواع الأسئلة"):tile("#/assess/"+g,"spec","وثيقة التقويم","تقسيم الدرجات وأدوات التقويم"))+tile("#/full/"+g,"quiz","اختبر نفسك — اختبار كامل","موضوعي ومقالي بمؤقّت، ثم ورقة تقرير تحمّلها")+tile("#/play/"+g,"game","ألعاب وتدريب","بطاقات وتحديات")+'</div>';
  return frame(h);
 }
 var us=D.units[g]||[];var wr=(S.wrong[g]||[]).length;
 var gr=(D.groups&&D.groups[g])||[];
 var tl=[];
 if(gr.length>1){gr.forEach(function(G,k){tl.push(tile("#/quiz/"+g+"/quick/"+k,"quiz","اختبار قصير: "+G.n,window.arN(modeOf(g,"quick").n,"أسئلة")+" اختيار من متعدد من هذا الكتاب."));tl.push(tile("#/quiz/"+g+"/final/"+k,"clock","محاكاة الاختبار النهائي: "+G.n,window.arN(modeOf(g,"final").n,"سؤالاً")+" موزعة على وحدات هذا الكتاب، بمؤقت."))})}
 else{tl.push(tile("#/quiz/"+g+"/quick","quiz","اختبار قصير",window.arN(modeOf(g,"quick").n,"أسئلة")+" اختيار من متعدد كما في الاختبار القصير (الجزء الموضوعي من "+window.arN(sp.quiz.marks,"درجة")+")."));tl.push(tile("#/quiz/"+g+"/final","clock","محاكاة الاختبار النهائي",window.arN(modeOf(g,"final").n,"سؤالاً")+" موزعة على وحدات الكتاب، بمؤقت. تمثّل الجزء الموضوعي من اختبار "+window.arN(sp.final.marks,"درجة")+"."))}
 tl.push(tile("#/quiz/"+g+"/daily","trophy","تحدّي اليوم","٥ أسئلة جديدة كل يوم."));
 tl.push(tile("#/quiz/"+g+"/wrong","flash","مراجعة أخطائي",wr?"لديك "+window.arN(wr,"سؤالاً")+" أخطأت فيه":"لا توجد أخطاء محفوظة بعد"));
 tl.unshift(tile("#/full/"+g+"/"+encodeURIComponent("الدراسات الاجتماعية"),"quiz","اختبر نفسك — اختبار كامل","موضوعي ومقالي بمؤقّت، ثم ورقة تقرير تحمّلها"));
 var tiles=tl.join("");
 function utile(u,i,lab){var c=bk.filter(function(q){return q.u===i+1}).length;return'<a class="tile" href="#/quiz/'+g+'/unit/'+(i+1)+'">'+ico("book")+'<div><b>الوحدة '+AR(lab)+'</b><span class="d">'+esc(u)+'</span><span class="d">'+QN(c)+'</span></div></a>'}
 var units;
 if(gr.length>1){units=gr.map(function(G){return'<div class="sec">'+esc(G.n)+'</div><div class="grid">'+G.u.map(function(n,k){return utile(us[n-1],n-1,k+1)}).join("")+'</div>'}).join("")}
 else units='<div class="grid">'+us.map(function(u,i){return utile(u,i,i+1)}).join("")+'</div>';
 var hist=S.hist.filter(function(x){return x.g===g}).slice(-5).reverse();
 h+='<p class="sub">'+QN(bk.length)+' من الكتاب المدرسي'+(g<=10?' (الفصل الأول)':'')+'. التصحيح فوري، وكل سؤال معه رقم الصفحة في الكتاب.</p><div class="grid">'+tiles+'</div><div class="sec">تدرّب حسب الوحدة</div>'+units+''+
 (hist.length?'<div class="sec">آخر محاولاتك</div><div class="list">'+hist.map(function(x){return'<div class="doc"><div class="tt"><b>'+esc(x.m)+'</b><small>'+esc(x.d)+'</small></div><span class="pill '+(x.s/x.t>=.8?"green":x.s/x.t<.5?"red":"")+'">'+AR(x.s)+' / '+AR(x.t)+'</span></div>'}).join("")+'</div>':"")+
 (g===9?'<div class="banner warn" style="margin-top:14px"><span aria-hidden="true">'+svg("info")+'</span><div>أُخرجت أسئلة الدروس المحذوفة من المقرر في الصف التاسع.</div></div>':"")+
 '<div class="banner info" style="margin-top:14px"><span aria-hidden="true">'+svg("info")+'</span><div>هذا تدريب ذاتي بتغذية راجعة فورية على نمط «وثيقة تقويم تعلم الطلبة»، وليس تقويماً رسمياً؛ درجاتك هنا لا تدخل في نتيجتك المدرسية. <a href="#/assess/'+g+'" style="font-weight:800">تعرّف على أدوات التقويم وتوزيع الدرجات</a></div></div>'+levelSummary(g);
 frame(h);
}
var Q=null,QT=null;
var MODES={quick:{n:5,t:"اختبار قصير",min:15,fb:false},final:{n:12,t:"محاكاة الاختبار النهائي (الجزء الموضوعي)",min:27,fb:false},daily:{n:5,t:"تحدّي اليوم",min:0,fb:true},unit:{n:10,t:"تدريب الوحدة",min:0,fb:true},wrong:{n:10,t:"مراجعة الأخطاء",min:0,fb:true}};
function modeOf(g,mode){var m=Object.assign({},MODES[mode]),sp=D.spec[band(g)];if(mode==="quick"){m.n=sp.quiz.mcq||5;m.min=m.n*3}if(mode==="final"){m.n=sp.final.mcq||12;m.min=Math.round(m.n*2.25)}return m}
var LEVEL_W=[["معرفة",40],["تطبيق",40],["قدرات عليا",20]];
function weightedPick(list,n,r){
 if(list.length<=n)return shuffle(list,r);
 var quotas=LEVEL_W.map(function(x){return{x:x[0],exact:n*x[1]/100,q:Math.floor(n*x[1]/100)}});
 var left=n-quotas.reduce(function(a,x){return a+x.q},0);
 quotas.slice().sort(function(a,b){return(b.exact-b.q)-(a.exact-a.q)}).forEach(function(x){if(left>0){x.q++;left--}});
 var out=[];
 quotas.forEach(function(x){
  var pool=shuffle(list.filter(function(q){return qLevel(q)===x.x}),r);
  out=out.concat(pool.slice(0,x.q));
 });
 if(out.length<n){
  var rest=shuffle(list.filter(function(q){return out.indexOf(q)<0}),r);
  while(out.length<n&&rest.length)out.push(rest.pop());
 }
 return shuffle(out,r);
}
function pickQuestions(g,mode,param){
 var bk=bank(g),m=modeOf(g,mode),r=null,list;
 var gr=(D.groups&&D.groups[g])||[],G=(mode==="quick"||mode==="final")&&param!==undefined&&param!==""?gr[+param]:null;
 if(G)bk=bk.filter(function(q){return G.u.indexOf(q.u)>-1});
 if(mode==="daily")r=rng(hashStr(today()+g));
 if(mode==="unit")list=bk.filter(function(q){return q.u===+param});
 else if(mode==="wrong"){var ids=S.wrong[g]||[];list=bk.filter(function(q){return ids.indexOf(q.id)>-1})}
 else if(mode==="final")return weightedPick(bk,m.n,r);
 else list=bk;
 if(mode==="wrong")return shuffle(list,r).slice(0,m.n);
 return weightedPick(list,m.n,r);
}
function vQuiz(g,mode,param){
 if(!MODES[mode])return vExam(g);var m=modeOf(g,mode);
 var list=pickQuestions(g,mode,param);
 if(!list.length){frame(crumb([["الصف "+GN[g],"#/g/"+g],["امتحن نفسك","#/exam/"+g]])+'<div class="card empty">'+(mode==="wrong"?"لا توجد أخطاء محفوظة. أحسنت!":"أسئلة هذا الصف داخل «الكتاب التفاعلي» لكل مادة: افتح الكتاب وحلّ أسئلة كل صفحة.")+'</div><div class="row" style="justify-content:center;margin-top:12px"><a class="btn" href="#/books/'+g+'">الكتاب التفاعلي</a><a class="btn ghost" href="#/exam/'+g+'">رجوع</a></div>');return}
 Q={g:g,m:m,mode:mode,param:param,list:list.map(function(q){var order=shuffle([0,1,2,3]);return{q:q,order:order,pick:null}}),i:0,fb:m.fb,done:false,start:Date.now(),left:m.min?m.min*60:0};
 clearInterval(QT);
 if(m.min)QT=setInterval(tick,1000);
 renderQ();
}
function tick(){if(!Q||Q.done){clearInterval(QT);return}Q.left--;var t=$("#qt");if(t)t.textContent=fmt(Q.left);if(Q.left<=0){clearInterval(QT);toast("انتهى الوقت");finishQ()}}
function fmt(s){s=Math.max(0,s);return AR(("0"+Math.floor(s/60)).slice(-2)+":"+("0"+s%60).slice(-2))}
function renderQ(){
 var m=Q.m,it=Q.list[Q.i],q=it.q,tot=Q.list.length;
 var opts=it.order.map(function(oi,k){var cls="opt",dis="";if(Q.fb&&it.pick!==null){dis=" disabled";if(oi===0)cls+=" ok";else if(it.pick===oi)cls+=" no"}else if(it.pick===oi)cls+=" sel";
  return'<button class="'+cls+'"'+dis+' onclick="pick('+oi+')"><span class="k">'+"أبجد"[k]+'</span><span>'+esc(q.o[oi])+'</span></button>'}).join("");
 var fig=q.f?'<img class="qfig" src="'+CDN+'fig/'+q.f+'.jpg" alt="شكل السؤال" onerror="this.style.display=\'none\'">':"";
 if(!q.f&&q.p&&/(الشكل|الجدول|الخريطة|النشاط \()/.test(q.q))fig='<button class="btn ghost sm figb" onclick="showFig()">'+svg("book")+'اعرض الشكل من الكتاب (ص '+esc(q.p)+')</button>';
 var fbk="";
 if(Q.fb&&it.pick!==null){var ok=it.pick===0;fbk='<div class="banner '+(ok?'info':'warn')+'" style="margin-top:6px"><span>'+(ok?"✅":"❌")+'</span><div><b>'+(ok?"إجابة صحيحة":"الإجابة الصحيحة: "+esc(q.o[0]))+'</b>'+(q.p?'<br>المرجع: صفحة '+esc(q.p)+' في الكتاب. <a href="'+bookLink(Q.g,q)+'" style="color:var(--navy);font-weight:700">افتح الصفحة</a>':"")+'</div></div>'}
 frame(crumb([["الصف "+GN[Q.g],"#/g/"+Q.g],["امتحن نفسك","#/exam/"+Q.g],[m.t]])+'<div class="qwrap"><div class="qhead"><b>'+AR(Q.i+1)+'/'+AR(tot)+'</b><div class="prog"><i style="width:'+((Q.i+(it.pick!==null?1:0))/tot*100)+'%"></i></div>'+(m.min?'<span class="qtimer" id="qt">'+fmt(Q.left)+'</span>':"")+'</div>'+
 '<div class="qcard"><span class="pill" title="هدف التقويم (تصنيف تدريبي)">'+qLevel(q)+'</span><h3 style="margin-top:8px">'+esc(q.q)+'</h3>'+fig+opts+fbk+'</div><div class="row" style="justify-content:space-between;margin-top:12px"><button class="btn ghost" '+(Q.i===0?"disabled":"")+' onclick="qnav(-1)">السابق</button>'+
 (Q.i===tot-1?'<button class="btn gold" onclick="finishQ()">إنهاء وعرض النتيجة</button>':'<button class="btn" onclick="qnav(1)">التالي</button>')+'</div></div>',{noBanner:true});
}
function showFig(){var q=Q.list[Q.i].q,h=bookLink(Q.g,q).split("/");sheet('<h3 style="margin:0 0 8px">صفحة '+esc(q.p)+' من الكتاب</h3><img src="'+PAGE(h[2],h[3])+'" alt="صفحة الكتاب" style="width:100%;border-radius:12px;border:1px solid var(--line)"><div class="row" style="margin-top:10px"><button class="btn" onclick="closeSheet()">رجوع للسؤال</button></div>')}
function bookLink(g,q){var b=(q.b&&booksOf(g).filter(function(x){return x.id===q.b})[0])||booksOf(g).filter(function(x){return x.sem===1})[0]||booksOf(g)[0];var p=parseInt(String(q.p).replace(/[٠-٩]/g,function(d){return"٠١٢٣٤٥٦٧٨٩".indexOf(d)}),10);return"#/read/"+b.id+"/"+(p+b.off)}
function pick(oi){var it=Q.list[Q.i];if(Q.fb&&it.pick!==null)return;it.pick=oi;
 if(Q.fb){markQ(Q.g,it.q.id,oi===0);save()}
 renderQ()}
function qnav(d){var n=Q.i+d;if(n<0||n>=Q.list.length)return;Q.i=n;renderQ()}
function levelResult(){
 var lv={};LEVEL_W.forEach(function(x){lv[x[0]]={n:0,ok:0}});
 Q.list.forEach(function(x){var l=qLevel(x.q);lv[l].n++;if(x.pick===0)lv[l].ok++});
 var rows=LEVEL_W.map(function(x){
  var a=lv[x[0]],p=a.n?Math.round(a.ok/a.n*100):0;
  return '<div class="doc"><div class="tt"><b>'+x[0]+'</b><small>وزنه في الوثيقة '+AR(x[1])+'٪ · في اختبارك '+QN(a.n)+' · أجبت صح '+AR(a.ok)+'</small></div><span class="pill'+(a.n&&p>=80?" green":"")+'">'+(a.n?AR(p)+"٪":"—")+'</span></div>';
 }).join("");
 return '<div class="sec">نتيجتك حسب هدف التقويم</div><div class="list">'+rows+'</div><p class="sub" style="margin-top:8px">توزيع تدريبي على نمط الوثيقة (معرفة ٤٠٪ · تطبيق ٤٠٪ · قدرات عليا ٢٠٪) بمستوى صريح مسجل لكل سؤال، وليس نتيجة رسمية. أُضيفت للبنك أسئلة قدرات عليا جديدة مدققة، وما يزال استكمال نسبتها يُبنى مرحلياً.</p>';
}
function finishQ(){
 if(Q.done)return;
 var un=Q.list.filter(function(x){return x.pick===null}).length;
 if(un&&Q.left!==0&&!Q.confirmed&&Q.m.min){Q.confirmed=true;sheet('<h3>لم تجب عن '+window.arN(un,"سؤال")+'</h3><p>هل تريد إنهاء الاختبار الآن؟</p><div class="row"><button class="btn gold" onclick="closeSheet();finishQ()">نعم، أنهِ الاختبار</button><button class="btn ghost" onclick="Q.confirmed=false;closeSheet()">أكمل الإجابة</button></div>');return}
 Q.done=true;clearInterval(QT);
 var sc=Q.list.filter(function(x){return x.pick===0}).length,tot=Q.list.length,pct=Math.round(sc/tot*100),m=Q.m;
 Q.list.forEach(function(x){if(x.pick!==null||Q.mode==="quick"||Q.mode==="final")markQ(Q.g,x.q.id,x.pick===0)});
 var dt=new Date();S.hist.push({g:Q.g,m:m.t,s:sc,t:tot,d:dt.toLocaleDateString("ar-OM-u-nu-latn",{day:"numeric",month:"short"})+" · "+dt.toLocaleTimeString("ar-OM-u-nu-latn",{hour:"2-digit",minute:"2-digit"})});
 if(S.hist.length>60)S.hist=S.hist.slice(-60);
 touchStreak();save();
 var msg=pct>=90?"مستوى متميز! استمر":pct>=75?"أداء جيد جداً":pct>=50?"أداء مقبول، راجع الأسئلة الخاطئة":"تحتاج مراجعة الدروس، ابدأ من الصفحات المشار إليها";
 var sp=D.spec[band(Q.g)];
 var extra=Q.mode==="quick"?'<p class="sub">هذا الجزء الموضوعي. الاختبار القصير الكامل '+AR(sp.quiz.marks)+(sp.quiz.marks>=3&&sp.quiz.marks<=10?' درجات':' درجة')+'، ويضاف إليه جزء الأسئلة المقالية.</p>':Q.mode==="final"?'<p class="sub">هذا الجزء الموضوعي ('+QN(sp.final.mcq)+'). الاختبار النهائي '+window.arN(sp.final.marks,"درجة")+' ويضاف إليه الجزء المقالي. جرّب امتحانات المكتبة للجزء المقالي.</p>':"";
 var rv=Q.list.map(function(x,i){var ok=x.pick===0;return'<div class="rv '+(ok?"ok":"no")+'"><p>'+AR(i+1)+'. '+esc(x.q.q)+'</p><small>إجابتك: '+(x.pick===null?"لم تجب":esc(x.q.o[x.pick]))+'</small>'+(ok?"":'<small style="color:var(--ok);font-weight:700">الصحيحة: '+esc(x.q.o[0])+'</small>')+(x.q.p?'<small>المرجع: صفحة '+esc(x.q.p)+' · <a href="'+bookLink(Q.g,x.q)+'" style="color:var(--navy);font-weight:700">افتح الصفحة</a></small>':"")+'</div>'}).join("");
 frame(crumb([["الصف "+GN[Q.g],"#/g/"+Q.g],["امتحن نفسك","#/exam/"+Q.g],["النتيجة"]])+'<div class="qwrap"><div class="card res"><div class="ring" style="--p:'+pct+'"><span>'+AR(sc)+'/'+AR(tot)+'<small>'+AR(pct)+'٪</small></span></div><h2 style="margin:0 0 4px">'+msg+'</h2>'+extra+'<div class="row" style="justify-content:center"><button class="btn gold" onclick="vQuiz('+Q.g+',\''+Q.mode+'\',\''+(Q.param||"")+'\')">إعادة المحاولة</button><a class="btn ghost" href="#/exam/'+Q.g+'">رجوع</a></div></div>'+levelResult()+'<div class="sec">مراجعة الإجابات</div>'+rv+'</div>',{noBanner:true});
}

/* ================= الألعاب ================= */
function vPlay(g){
 var cn=(D.concepts[g]||[]).length,ac=(D.acts[g]||[]).length,hb=(D.bank[g]||[]).length;
 var h=crumb([["الصف "+GN[g],"#/g/"+g],["ألعاب وتدريب"]])+'<h2 class="pt">ألعاب وتدريب</h2><p class="sub">تعلّم وأنت تلعب. كلها من محتوى الكتاب.</p><div class="grid">';
 if(cn)h+=tile("#/game/"+g+"/flash","flash","بطاقات المفاهيم","اقلب البطاقة وتذكّر معنى المفهوم ("+AR(cn)+" مفاهيم).")+tile("#/game/"+g+"/match","game","مطابقة المفاهيم","طابق كل مفهوم مع تعريفه.");
 if(ac)h+=tile("#/game/"+g+"/classify","check","صنّف","صنّف العبارات إلى الفئة الصحيحة ("+AR(ac)+" أنشطة).");
 if(hb)h+=tile("#/game/"+g+"/speed","clock","تحدّي الدقيقة","أجب عن أكبر عدد من الأسئلة في ٦٠ ثانية.");
 if(!cn&&!ac&&!hb)h+='<div class="card empty" style="grid-column:1/-1">ستُضاف ألعاب هذا الصف قريباً.</div>';
 frame(h+'</div>');
}
var GM={};
function vGame(g,kind){
 var back=crumb([["الصف "+GN[g],"#/g/"+g],["ألعاب","#/play/"+g]]);
 if(kind==="flash"){var d=shuffle(D.concepts[g]||[]);GM={d:d,i:0,f:false};return renderFlash(g,back)}
 if(kind==="match"){var d2=shuffle(D.concepts[g]||[]).slice(0,6);GM={g:g,pairs:d2,l:shuffle(d2.map(function(x,i){return i})),r:shuffle(d2.map(function(x,i){return i})),sl:null,done:0,miss:0};return renderMatch(back)}
 if(kind==="classify"){GM={g:g,a:shuffle(D.acts[g]||[]),ai:0,ii:0,sc:0,tot:0,items:null};return renderClass(back)}
 if(kind==="speed"){var l=shuffle(bank(g).filter(function(q){return!q.f&&!/(الشكل|الجدول|الخريطة|الصورة|النشاط \()/.test(q.q)}));GM={g:g,l:l,i:0,sc:0,left:60,order:null,over:false,started:false};return renderSpeed(back)}
 vPlay(g);
}
function renderFlash(g,back){
 var c=GM.d[GM.i];if(!c){frame(back+'<div class="card empty">لا توجد بطاقات.</div>');return}
 frame(back+'<div class="qwrap"><div class="qhead"><b>'+AR(GM.i+1)+'/'+AR(GM.d.length)+'</b><div class="prog"><i style="width:'+((GM.i+1)/GM.d.length*100)+'%"></i></div></div><div class="fc'+(GM.f?" f":"")+'" onclick="GM.f=!GM.f;this.classList.toggle(\'f\')"><div class="in"><div class="face front">'+esc(c[0])+'</div><div class="face back">'+esc(c[1])+'</div></div></div><p class="sub" style="text-align:center">اضغط البطاقة لقلبها</p><div class="row" style="justify-content:space-between"><button class="btn ghost" onclick="fl(-1,'+g+')" '+(GM.i===0?"disabled":"")+'>السابقة</button><button class="btn" onclick="fl(1,'+g+')">'+(GM.i===GM.d.length-1?"من البداية":"التالية")+'</button></div></div>',{noBanner:true});
}
function fl(d,g){GM.i=GM.i+d;if(GM.i>=GM.d.length)GM.i=0;GM.f=false;renderFlash(g,crumb([["الصف "+GN[g],"#/g/"+g],["ألعاب","#/play/"+g]]))}
function renderMatch(back){
 var P=GM.pairs;
 frame(back+'<div class="qwrap"><h2 class="pt">مطابقة المفاهيم</h2><p class="sub">اختر مفهوماً ثم تعريفه. تم '+AR(GM.done)+' من '+AR(P.length)+' · أخطاء: '+AR(GM.miss)+'</p><div class="mt" id="mt"><div style="display:grid;gap:10px">'+GM.l.map(function(i){return'<button data-s="l" data-i="'+i+'" class="'+(GM.sl===i?"sel":"")+(GM["d"+i]?" done":"")+'" onclick="mm(\'l\','+i+')"><b>'+esc(P[i][0])+'</b></button>'}).join("")+'</div><div style="display:grid;gap:10px">'+GM.r.map(function(i){return'<button data-s="r" data-i="'+i+'" class="'+(GM["d"+i]?"done":"")+'" onclick="mm(\'r\','+i+')">'+esc(P[i][1])+'</button>'}).join("")+'</div></div></div>',{noBanner:true});
 if(GM.done===P.length){touchStreak();save();sheet('<h3>أحسنت! أنهيت المطابقة 🎉</h3><p>أخطاء: '+AR(GM.miss)+'</p><div class="row"><button class="btn gold" onclick="closeSheet();vGame('+GM.g+',\'match\')">العب مرة أخرى</button><a class="btn ghost" href="#/play/'+GM.g+'" onclick="closeSheet()">رجوع</a></div>')}
}
function mm(side,i){
 var back=crumb([["الصف "+GN[GM.g],"#/g/"+GM.g],["ألعاب","#/play/"+GM.g]]);
 if(side==="l"){GM.sl=i;return renderMatch(back)}
 if(GM.sl===null){toast("اختر المفهوم أولاً");return}
 if(GM.sl===i){GM["d"+i]=1;GM.done++;GM.sl=null}else{GM.miss++;GM.sl=null;toast("ليست الإجابة الصحيحة")}
 renderMatch(back);
}
function renderClass(back){
 var a=GM.a[GM.ai];
 if(!a){touchStreak();save();frame(back+'<div class="card res"><h2>أنهيت التصنيف 🎉</h2><p>نتيجتك: <b>'+AR(GM.sc)+' / '+AR(GM.tot)+'</b></p><div class="row" style="justify-content:center"><button class="btn gold" onclick="vGame('+GM.g+',\'classify\')">من البداية</button><a class="btn ghost" href="#/play/'+GM.g+'">رجوع</a></div></div>',{noBanner:true});return}
 if(!GM.items)GM.items=shuffle(a.items);
 var it=GM.items[GM.ii];
 if(!it){GM.ai++;GM.ii=0;GM.items=null;return renderClass(back)}
 frame(back+'<div class="qwrap"><div class="qhead"><b>'+esc(a.t)+'</b></div><div class="qcard" style="text-align:center"><p class="sub">'+AR(GM.ii+1)+' من '+AR(GM.items.length)+'</p><h3 style="font-size:22px">'+esc(it[0])+'</h3><div class="cats">'+a.cats.map(function(c,k){return'<button onclick="cl('+k+')">'+esc(c)+'</button>'}).join("")+'</div></div><p class="sub" style="text-align:center;margin-top:10px">النتيجة: '+AR(GM.sc)+' / '+AR(GM.tot)+'</p></div>',{noBanner:true});
}
function cl(k){var it=GM.items[GM.ii];GM.tot++;if(it[1]===k){GM.sc++;toast("✅ صحيح")}else toast("❌ الصحيح: "+D.acts[GM.g].filter(function(x){return x.t===GM.a[GM.ai].t})[0].cats[it[1]]);GM.ii++;renderClass(crumb([["الصف "+GN[GM.g],"#/g/"+GM.g],["ألعاب","#/play/"+GM.g]]))}
function renderSpeed(back){
 if(!GM.started){frame(back+'<div class="qwrap"><div class="card res"><h2>تحدّي الدقيقة</h2><p>لديك ٦٠ ثانية. أجب عن أكبر عدد ممكن من الأسئلة.</p><button class="btn gold" onclick="startSpeed()">ابدأ</button></div></div>',{noBanner:true});return}
 if(GM.over){touchStreak();save();frame(back+'<div class="qwrap"><div class="card res"><h2>انتهى الوقت</h2><div class="ring" style="--p:'+Math.min(100,GM.sc*10)+'"><span>'+AR(GM.sc)+'<small>إجابة صحيحة</small></span></div><div class="row" style="justify-content:center"><button class="btn gold" onclick="vGame('+GM.g+',\'speed\')">مرة أخرى</button><a class="btn ghost" href="#/play/'+GM.g+'">رجوع</a></div></div></div>',{noBanner:true});return}
 var q=GM.l[GM.i%GM.l.length];if(!GM.order)GM.order=shuffle([0,1,2,3]);
 frame(back+'<div class="qwrap"><div class="qhead"><b>صحيح: '+AR(GM.sc)+'</b><div class="prog"><i style="width:'+(GM.left/60*100)+'%"></i></div><span class="qtimer" id="qt">'+AR(GM.left)+'</span></div><div class="qcard"><h3>'+esc(q.q)+'</h3>'+GM.order.map(function(oi,k){return'<button class="opt" onclick="sp('+oi+')"><span class="k">'+"أبجد"[k]+'</span><span>'+esc(q.o[oi])+'</span></button>'}).join("")+'</div></div>',{noBanner:true});
}
function startSpeed(){GM.started=true;clearInterval(QT);QT=setInterval(function(){GM.left--;var t=$("#qt");if(t)t.textContent=AR(Math.max(0,GM.left));var p=$(".qhead .prog i");if(p)p.style.width=Math.max(0,GM.left/60*100)+"%";if(GM.left<=0){clearInterval(QT);GM.over=true;renderSpeed(crumb([["الصف "+GN[GM.g],"#/g/"+GM.g],["ألعاب","#/play/"+GM.g]]))}},1000);renderSpeed(crumb([["الصف "+GN[GM.g],"#/g/"+GM.g],["ألعاب","#/play/"+GM.g]]))}
function sp(oi){if(GM.over)return;if(oi===0)GM.sc++;GM.i++;GM.order=null;renderSpeed(crumb([["الصف "+GN[GM.g],"#/g/"+GM.g],["ألعاب","#/play/"+GM.g]]))}

/* ================= تقدّمي ================= */
function vMe(){
 var pages=0;Object.keys(S.read).forEach(function(k){pages+=(S.read[k].seen||[]).length});
 var qz=S.hist.length,best=S.hist.reduce(function(a,x){return Math.max(a,Math.round(x.s/x.t*100))},0);
 var bm=Object.keys(S.bm).reduce(function(a,k){return a+S.bm[k].length},0);
 var nt=Object.keys(S.notes).length;
 var h='<div class="prof2"><div class="av">'+svg("user")+'</div><h2 class="pt" style="margin:0">حسابي</h2><p class="sub" style="margin:0">'+(S.g?'الصف '+GN[S.g]+' · ':'')+'تقدّمك محفوظ على جهازك فقط</p></div><div class="stat" style="margin-top:12px"><div><b style="color:#E8590C">'+AR(S.streak.n||0)+'</b><small>أيام متتالية</small></div><div><b style="color:#B7791F">'+AR(S.xp||0)+'</b><small>مجموع النقاط</small></div><div><b>'+AR(pages)+'</b><small>صفحة قرأتها</small></div><div><b>'+AR(best)+'٪</b><small>أعلى نتيجة</small></div></div>';
 h+='<div class="stat" style="margin-top:12px"><div><b>'+AR(qz)+'</b><small>اختبار أجريته</small></div><div><b>'+AR(bm)+'</b><small>إشارات مرجعية</small></div><div><b>'+AR(nt)+'</b><small>ملاحظات</small></div></div>';
 var gs=GRADES.filter(function(g){return (D.bank[g]||[]).length&&(g===S.g||(S.ok[g]||[]).length||S.hist.some(function(x){return x.g===g}))});
 if(gs.length){h+='<div class="sech"><div class="sec">إتقان أسئلة الكتاب</div></div><div class="list">'+gs.map(function(g){var bk=bank(g),m=mastered(g,bk),p=bk.length?Math.round(m/bk.length*100):0;return'<a class="gm" href="#/g/'+g+'"><span class="ring2" style="--p:'+p+'"><span>'+AR(p)+'٪</span></span><div class="tt"><b>الصف '+GN[g]+'</b><small>أتقنت '+AR(m)+' من '+QN(bk.length)+'</small></div></a>'}).join("")+'</div>'}
 var hs=S.hist.slice(-12).reverse();
 h+='<div class="sech"><div class="sec">آخر الاختبارات</div></div>'+(hs.length?'<div class="list">'+hs.map(function(x){return'<div class="doc"><div class="tt"><b>'+esc(x.m)+' · الصف '+GN[x.g]+'</b><small>'+esc(x.d)+'</small></div><span class="pill '+(x.s/x.t>=.8?"green":x.s/x.t<.5?"red":"")+'">'+AR(x.s)+' / '+AR(x.t)+'</span></div>'}).join("")+'</div>':'<div class="card empty">لم تجرِ أي اختبار بعد.'+(S.g?'<br><a class="btn" style="margin-top:12px" href="#/exam/'+S.g+'">ابدأ أول اختبار</a>':'')+'</div>');
 h+=(S.fullLast?'<div class="row" style="margin-top:12px"><a class="btn ghost sm" href="#/report">ورقة التقرير الأخيرة</a></div>':'')+'<div class="sech"><div class="sec">أدواتي</div></div><div class="grid">'+tile("#/tools/"+(S.g||5),"grid","أدوات الطالب","خطتي وواجباتي ومشاريعي ودرجاتي وتقريري")+(function(){try{return localStorage.getItem("mj_stats_key")?tile("#/stats","grid","العداد","عدد اللي نزّلوا التطبيق وكل المستخدمين"):""}catch(e){return ""}})()+'</div><div id="offcard"></div>';
 h+='<div class="sech"><div class="sec">الإعدادات</div></div><div class="list"><button class="gm" style="width:100%;background:none;border:0;border-bottom:1px solid var(--line);text-align:right;font:inherit" onclick="gradeSheet()">'+ico("grid","sm")+'<div class="tt"><b>تغيير الصف</b><small>'+(S.g?'الصف '+GN[S.g]:'لم تختر صفك بعد')+'</small></div></button><button class="gm" style="width:100%;background:none;border:0;border-bottom:1px solid var(--line);text-align:right;font:inherit" onclick="toggleTheme()">'+ico("star","sm")+'<div class="tt"><b>الوضع الليلي</b><small>'+(S.theme==="dark"?"مفعّل":"غير مفعّل")+'</small></div></button><button class="gm" style="width:100%;background:none;border:0;text-align:right;font:inherit" onclick="resetAll()">'+ico("note","sm")+'<div class="tt"><b>مسح تقدّمي من هذا الجهاز</b><small>يحذف القراءة والاختبارات والملاحظات</small></div></button></div>';
 frame(h);loadOfflineCard();
 /* مدخل مخفي للعداد: ٧ نقرات على عنوان «حسابي» خلال ٤ ثوانٍ (لا يظهر للطلاب أي زر) */
 var pt=document.querySelector(".prof2 .pt");if(pt){var n=0,t0=0;pt.addEventListener("click",function(){var t=Date.now();if(t-t0>4000)n=0;t0=t0&&t-t0<=4000?t0:t;n++;if(n>=7){n=0;t0=0;location.hash="#/stats"}})}
}
function resetAll(){sheet('<h3>مسح كل بياناتك؟</h3><p>سيُحذف تقدّمك وإشاراتك وملاحظاتك وخطتك وواجباتك ودرجاتك من هذا الجهاز. لا يمكن التراجع.</p><div class="row"><button class="btn" style="background:var(--bad)" onclick="doReset()">نعم، امسح</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button></div>')}
function doReset(){try{localStorage.removeItem(KEY)}catch(e){}if(window.caches)caches.delete("manhaj-pages-v1");S={};load();closeSheet();toast("تم المسح");route()}



/* ================= وثيقة تقويم تعلم الطلبة ================= */
var ASSESS_DOCS=[
 {s:"الوثيقة العامة لتقويم تعلم الطلبة",g:"الصفوف ١–١٢",u:"https://home.moe.gov.om/images/library/file/Book383808.pdf",d:"الإطار العام: موجهات التقويم، التقويم المستمر وأدواته، توزيع الدرجات، مستويات أداء الطلبة، وضوابط الانتقال والإعادة."},
 {s:"الدراسات الاجتماعية",g:"الصفوف ٥–١٢",u:"https://home.moe.gov.om/images/library/file/Book672441.pdf",d:"عناصر التعلم وأدوات التقويم: العرض الشفوي، الأسئلة القصيرة، التقرير، الاختبارات القصيرة، وامتحان نهاية الفصل، مع توزيع الدرجات."},
 {s:"العلوم",g:"الصفوف ٥–١٠",u:"https://home.moe.gov.om/images/library/file/Book995595.pdf",d:"أهداف التقويم (معرفة/تطبيق/استدلال)، مستويات الصعوبة، أنواع المفردات، أدوات التقويم المستمر، والأوزان النسبية لامتحان نهاية الفصل."}
];
function qLevel(q){
 if(q.lv==="معرفة"||q.lv==="تطبيق"||q.lv==="قدرات عليا")return q.lv;
 var t=String(q.q||"");
 if(/لماذا|علّل|علل|فسّر|فسر|قارن|استنتج|ما العلاقة|ما النتيجة|دلّل|دلل|برهن|ما رأيك|قيّم|حلل|حلّل/.test(t))return"قدرات عليا";
 if(/^(ما|من|متى|أين|كم|عرّف|عرف|اذكر|سمِّ|سمّ|ما اسم|ما المقصود)/.test(t.trim()))return"معرفة";
 return"تطبيق";
}
function levelSummary(g){
 var bk=bank(g);if(!bk.length)return"";
 var lv={"معرفة":0,"تطبيق":0,"قدرات عليا":0},ok={"معرفة":0,"تطبيق":0,"قدرات عليا":0},os=okSet(g);
 bk.forEach(function(q){var l=qLevel(q);lv[l]++;if(os.indexOf(q.id)>-1)ok[l]++});
 var rows=Object.keys(lv).map(function(l){
  var p=lv[l]?Math.round(ok[l]/lv[l]*100):0;
  var word=p>=80?"متمكّن":p>=50?"يقترب من التمكن":p>0?"يحتاج دعماً":"لم تبدأ بعد";
  return '<div class="doc"><div class="tt"><b>'+l+'</b><small>'+QN(lv[l])+' في بنك الأسئلة · أتقنت '+AR(ok[l])+' · '+word+'</small></div><span class="pill'+(p>=80?" green":"")+'">'+AR(p)+'٪</span></div>';
 }).join("");
 return '<div class="sec">مستواك حسب هدف التقويم</div><div class="list">'+rows+'</div><p class="sub" style="margin-top:8px">مستوى صريح مسجل لكل سؤال بعد تدقيق أكاديمي، على نمط مستويات التعلم في الوثيقة (معرفة ٤٠٪ · تطبيق/فهم وتطبيق ٤٠٪ · قدرات عليا/استدلال ٢٠٪ في الدراسات الاجتماعية). ليس مستوى رسمياً.</p>';
}

/* ================= بيانات وثائق التقويم (تُحمّل عند الحاجة) ================= */
var ASSESS=null,ASSESS_P=null;
function loadAssess(){
 if(ASSESS)return Promise.resolve(ASSESS);
 if(ASSESS_P)return ASSESS_P;
 ASSESS_P=loadScriptOnce("assess.js").then(function(){ASSESS=window.ASSESS||null;return ASSESS},
  function(e){ASSESS_P=null;throw e});
 return ASSESS_P;
}
var SUBJ_MAP={"لغتي الجميلة":"اللغة العربية","المؤنس":"اللغة العربية","المفيد":"اللغة العربية","الأحياء":"مواد العلوم","الكيمياء":"مواد العلوم","الفيزياء":"مواد العلوم","العلوم":"مواد العلوم","العلوم والبيئة":"مواد العلوم","العلوم البيئية":"مواد العلوم","الرياضيات الأساسية":"الرياضيات","الرياضيات المتقدمة":"الرياضيات","الرياضيات البحتة":"الرياضيات","الرياضيات التطبيقية":"الرياضيات","جغرافيا اقتصادية":"الدراسات الاجتماعية","الحضارة الإسلامية":"الدراسات الاجتماعية","الجغرافيا والتقنيات الحديثة":"الدراسات الاجتماعية","العالم من حولي":"الدراسات الاجتماعية","هذا وطني":"الدراسات الاجتماعية","ديني حياتي":"التربية الإسلامية","كراسة المهارات الموسيقية":"المهارات الموسيقية / الفنون - المهارات الموسيقية","كراسة نشاط مهارات موسيقية":"المهارات الموسيقية / الفنون - المهارات الموسيقية","كراسة الفنون التشكيلية":"الفنون التشكيلية / الفنون البصرية"};
function assessFor(subject,g){
 if(!ASSESS)return null;
 var name=SUBJ_MAP[subject]||subject;
 var cands=ASSESS.docs.filter(function(d){return d.s===name||d.s.indexOf(name)===0});
 for(var i=0;i<cands.length;i++){
  var m=/^(\d+)-(\d+)$/.exec(cands[i].g);
  if(m&&g>=+m[1]&&g<=+m[2])return cands[i];
  if(cands[i].g===String(g))return cands[i];
 }
 return null; /* لا وثيقة لهذا الصف: يعرض المستدعي النص العام بدل جدول صفوف أخرى */
}
function distTable(doc){
 if(!doc||!doc.table)return "";
 var tot=doc.table.reduce(function(a,x){return a+x[1]},0);
 var cols=["#142A5B","#1B3870","#D7A649","#1E7B3C","#8a5a14","#6E59D9","#0B8FD1"];
 return '<div class="stack" style="margin-top:10px">'+doc.table.map(function(x,i){return '<i style="width:'+(x[1]/tot*100)+'%;background:'+cols[i%cols.length]+(i===2?";color:#0C1B3A":"")+'" title="'+esc(x[0])+'">'+AR(x[1])+'</i>'}).join("")+'</div>'+
 '<table class="tbl" style="margin-top:8px">'+doc.table.map(function(x){return '<tr><td>'+esc(x[0])+'</td><td>'+window.arN(x[1],"درجة")+'</td></tr>'}).join("")+'</table>'+
 (doc.w?'<p class="sub" style="margin:8px 0 0">أهداف التقويم: '+Object.keys(doc.w).map(function(k){return esc(k)+" "+AR(doc.w[k])+"٪"}).join(" · ")+'</p>':"")+
 '<div class="row" style="margin-top:10px"><a class="btn ghost sm" href="'+doc.u+'" target="_blank" rel="noopener">الوثيقة الرسمية</a></div>';
}

function vAssess(g){
 if(!GN[g])g=S.g||5;
 var sp=g>=5?D.spec[band(g)]:null,tot=sp?sp.dist.reduce(function(a,x){return a+x[1]},0):0;
 var h=crumb([["الصف "+GN[g],"#/g/"+g],["وثيقة التقويم"]])+
 '<h2 class="pt">وثيقة تقويم تعلم الطلبة</h2>'+
 '<p class="sub">مرجعك الرسمي من وزارة التعليم: كيف تُقوَّم في المدرسة، وبأي أدوات، وكيف تتوزع الدرجات.</p>'+
 '<div class="banner warn"><span aria-hidden="true">'+svg("warn")+'</span><div><b>تنبيه مهم:</b> تدريبك داخل «منهج» تقويم ذاتي/تكويني يساعدك تستعد، ونقاطه ونتائجه لا تدخل في درجاتك الرسمية. التقويم الرسمي يكون في مدرستك وبأدوات الوثيقة.</div></div>'+
 (sp?'<div class="sec">الدراسات الاجتماعية · الصف '+GN[g]+'</div>'+
 '<div class="card"><b>تقسيم الدرجات: تقويم مستمر + امتحان نهاية الفصل ('+window.arN(tot,"درجة")+')</b><div class="stack" style="margin-top:12px">'+sp.dist.map(function(x,i){var cols=["#142A5B","#1B3870","#D7A649","#1E7B3C","#8a5a14"];return '<i style="width:'+(x[1]/tot*100)+'%;background:'+cols[i%cols.length]+(i===2?";color:#0C1B3A":"")+'" title="'+esc(x[0])+'">'+AR(x[1])+'</i>'}).join("")+'</div><table class="tbl" style="margin-top:8px">'+
 sp.dist.map(function(x){return '<tr><td>'+esc(x[0])+'</td><td>'+window.arN(x[1],"درجة")+'</td></tr>'}).join("")+'</table>'+
 '<p class="sub" style="margin:10px 0 0">انتبه للفرق بين الأدوات كما في الوثيقة: <b>الأسئلة القصيرة</b> أسئلة محدودة أثناء التعلم، و<b>الاختبارات القصيرة</b> اختبارات فصلية قصيرة بدرجة محددة، و<b>امتحان نهاية الفصل الدراسي</b> هو الامتحان الختامي الأكبر وزناً.</p><p class="sub" style="margin:6px 0 0">الاختبار القصير '+window.arN(sp.quiz.marks,"درجة")+' ('+esc(sp.quiz.time)+')، وامتحان نهاية الفصل '+window.arN(sp.final.marks,"درجة")+' ('+esc(sp.final.time)+'). أهداف التقويم في الأسئلة: معرفة ٤٠٪، تطبيق (فهم وتطبيق) ٤٠٪، قدرات عليا (استدلال) ٢٠٪ — وتُوزَّع اختباراتك التدريبية هنا بنفس النسب قدر الإمكان.</p>'+
 '<div class="row" style="margin-top:12px"><a class="btn sm" href="#/spec/'+band(g)+'">مواصفات الامتحان كاملة</a><a class="btn ghost sm" href="#/exam/'+g+'">تدرّب الآن</a></div></div>'
:'<div class="card"><b>تقسيم درجات صفك · الصف '+GN[g]+'</b><p style="margin:6px 0 0">'+(g<=2?'جميع المواد تقويم مستمر ١٠٠٪، بلا امتحان نهاية فصل، بنظام العام الدراسي.':'المواد الأساسية: اختبارات قصيرة ٣٠٪ + أدوات تقويم أخرى ٧٠٪، والمواد المصاحبة تقويم مستمر ١٠٠٪، وبلا امتحان نهاية فصل.')+' جدول كل مادة التفصيلي في وثيقتها الرسمية أدناه — لا نعرض رقماً غير موثق.</p></div>')+
 '<div id="assessdocs"><div class="skel"></div><div class="skel"></div></div>'+
 '<p class="sub" style="margin-top:10px">تُفتح الوثائق من موقع وزارة التعليم الرسمي مباشرة.</p>';
 frame(h);
 loadAssess().then(function(){
  var w=$("#assessdocs");if(!w||!ASSESS)return;
  var seen={},docs=ASSESS.docs.filter(function(d){var k=d.s+d.u;if(seen[k])return false;seen[k]=1;return true});
  w.innerHTML='<div class="sec">مستويات الأداء والنهاية الصغرى</div><div class="card"><p style="margin:0">'+esc(ASSESS.pattern)+'</p><table class="tbl" style="margin-top:10px">'+
   ASSESS.levels.map(function(l){return '<tr><td>'+esc(l[0])+' ('+esc(l[1])+')</td><td>'+esc(l[2])+'</td></tr>'}).join("")+'</table></div>'+
   '<div class="sec">تقسيم الدرجات حسب المادة · الصف '+GN[g]+'</div><div id="assessdist"></div>'+
   '<div class="sec">الوثائق الرسمية لكل المواد</div><div class="list">'+
   docs.map(function(d){
    return '<div class="doc">'+ico("file","sm")+'<div class="tt"><b>'+esc(d.s)+'</b><small>الصفوف '+esc(d.g)+'</small></div><a class="btn sm open" href="'+d.u+'" target="_blank" rel="noopener">فتح الوثيقة</a></div>';
   }).join("")+'</div>';
  var dw=$("#assessdist");
  if(dw){
   var names=[];ASSESS.docs.forEach(function(d){if(d.table&&names.indexOf(d.s)<0)names.push(d.s)});
   dw.innerHTML=names.map(function(n){
    var doc=assessFor(n,g);
    if(!doc||!doc.table)return "";
    return '<details class="acc"><summary>'+esc(n)+' · الصفوف '+esc(doc.g)+'</summary>'+distTable(doc)+'</details>';
   }).join("")||'<div class="card empty">لا جداول موثقة لهذا الصف بعد؛ افتح الوثيقة العامة أدناه.</div>';
  }
 }).catch(function(){var w=$("#assessdocs");if(w)w.innerHTML='<div class="card empty">تعذّر تحميل بيانات الوثائق. تأكد من الاتصال.<br><button class="btn" style="margin-top:12px" onclick="route()">إعادة المحاولة</button></div>'});
}


/* ================= أقسام المواد لكل صف ================= */
function subjectGrid(g){
 var subs=abSubjects(g);
 if(!subs.length)return '<div class="card empty">لا مواد مسجلة لهذا الصف بعد.</div>';
 return '<div class="subgrid">'+subs.map(function(s){
  var n=(MOE||[]).filter(function(b){return b.g===g&&b.s===s}).length;
  return '<a href="#/subject/'+g+'/'+encodeURIComponent(s)+'"><b>'+esc(s)+'</b><small>'+window.arN(n,"كتاب")+' · الصف '+GN[g]+'</small></a>';
 }).join("")+'</div>';
}
function assessDocFor(subject){
 return ASSESS_DOCS.filter(function(d){return d.s===subject})[0]||null;
}
function vSubject(g,subject){
 if(!GN[g])g=S.g||5;
 var h=crumb([["الصف "+GN[g],"#/g/"+g],["كتب كل المواد","#/moe/"+g],[subject||"مادة"]])+
 '<h2 class="pt">'+esc(subject)+' · الصف '+GN[g]+'</h2>'+
 '<p class="sub">قسم مستقل لهذه المادة في صفك: كتبها الرسمية، وتقويمها، ومفضلتك منها.</p>'+
 '<div id="subbody"><div class="skel"></div><div class="skel"></div></div>';
 frame(h);
 var target=location.hash;
 loadCatalog().then(function(){
  if(location.hash!==target)return; /* بدّل المادة/الصف أثناء التحميل: لا تكتب فوق صفحة أخرى */
  var w=$("#subbody");if(!w)return;
  var books=(MOE||[]).filter(function(b){return b.g===g&&b.s===subject});
  if(!books.length){w.innerHTML='<div class="card empty">لا توجد كتب لهذه المادة في الصف '+GN[g]+' ضمن مكتبة الوزارة.<br><a class="btn" style="margin-top:12px" href="#/moe/'+g+'">رجوع لكتب كل المواد</a></div>';return}
  var favN=books.filter(isFav).length;
  var doc=assessDocFor(subject);
  loadAssess().then(function(){
   if(location.hash!==target)return;
   var dw=$("#subdist");if(!dw)return;
   var ad=assessFor(subject,g);
   if(ad&&ad.table)dw.innerHTML='<b>تقسيم درجات '+esc(subject)+' · الصف '+GN[g]+'</b>'+distTable(ad);
   else if(ad)dw.innerHTML='<p style="margin:0">وثيقة تقويم هذه المادة رسمية، وجدول درجاتها التفصيلي فيها مباشرة.</p><div class="row" style="margin-top:10px"><a class="btn ghost sm" href="'+ad.u+'" target="_blank" rel="noopener">الوثيقة الرسمية</a></div>';
  }).catch(function(){});
  var isSocial=subject==="الدراسات الاجتماعية"&&g>=5;
  var out='<div class="sec">كتب المادة ('+AR(books.length)+')</div><div class="list">'+books.map(abRow).join("")+'</div>';
  out+='<div id="sublabs"></div>';
  out+='<div class="sec">تقسيم الدرجات والتقويم</div><div class="card" id="subdist">';
  if(isSocial){
   var sp=D.spec[band(g)],tot=sp.dist.reduce(function(a,x){return a+x[1]},0);
   out+='<b>أدوات التقويم ('+window.arN(tot,"درجة")+')</b><table class="tbl" style="margin-top:8px">'+sp.dist.map(function(x){return '<tr><td>'+esc(x[0])+'</td><td>'+window.arN(x[1],"درجة")+'</td></tr>'}).join("")+'</table>'+
   '<p class="sub" style="margin:8px 0 0">أهداف التقويم: معرفة ٤٠٪ · تطبيق ٤٠٪ · قدرات عليا ٢٠٪.</p>';
  }else if(doc){
   out+='<p style="margin:0">'+esc(doc.d)+'</p>';
  }else{
   out+='<p style="margin:0">تقسيم درجات هذه المادة في وثيقة تقويمها الرسمية من الوزارة؛ لم نعرض أرقاماً غير موثقة هنا.</p>';
  }
  out+='<div class="row" style="margin-top:12px"><a class="btn sm" href="#/assess/'+g+'">وثيقة التقويم</a>'+
   (doc?'<a class="btn ghost sm" href="'+doc.u+'" target="_blank" rel="noopener">وثيقة '+esc(subject)+' الرسمية</a>':"")+'</div></div>';
  out+='<div class="sec">التدريب والاختبارات</div>';
  if(isSocial){
   out+='<div class="grid">'+tile("#/books/"+g,"book","الكتاب التفاعلي","أسئلة بعد كل صفحة")+tile("#/exam/"+g,"quiz","امتحن نفسك","اختبارات قصيرة ومحاكاة نهائي بتوزيع المعرفة/التطبيق/القدرات العليا")+tile("#/full/"+g+"/"+encodeURIComponent(subject),"quiz","اختبر نفسك — اختبار كامل","موضوعي ومقالي بمؤقّت، ثم ورقة تقرير تحمّلها")+'</div>';
  }else{
   out+='<div class="grid" id="subtrain">'+tile(ibookHref(g,subject),"book","الكتاب التفاعلي","كتب المادة الرسمية وأسئلتها التفاعلية حسب ما يتوفر لصفك")+tile("#/full/"+g+"/"+encodeURIComponent(subject),"quiz","اختبر نفسك — اختبار كامل","موضوعي ومقالي بمؤقّت، ثم ورقة تقرير تحمّلها")+'</div>';
  }
  out+='<div class="sec">مفضلتي من هذه المادة</div><div class="card">'+(favN?('لديك '+window.arN(favN,"كتاب")+' مفضل من '+esc(subject)+' في الصف '+GN[g]+'. <a href="#/moe/'+g+'" onclick="abFavLink()" style="font-weight:800">عرض المفضلة</a>'):'لا كتب مفضلة من هذه المادة بعد. اضغط نجمة أي كتاب لحفظه في قسمك.')+'</div>';
  w.innerHTML=out;
  fillLabs(books,target);
  if(!isSocial)loadInteractive(g).then(function(){if(location.hash!==target)return;var t=$("#subtrain");if(t)t.innerHTML=ibookTile(g,subject)+tile("#/full/"+g+"/"+encodeURIComponent(subject),"quiz","اختبر نفسك — اختبار كامل","موضوعي ومقالي بمؤقّت، ثم ورقة تقرير تحمّلها")}).catch(function(){});
 }).catch(function(){
  if(location.hash!==target)return;
  var w=$("#subbody");if(w)w.innerHTML='<div class="card empty">تعذّر تحميل كتب المادة. تأكد من الاتصال.<br><button class="btn" style="margin-top:12px" onclick="route()">إعادة المحاولة</button></div>';
 });
}

/* ================= الكتاب التفاعلي العام (كل المواد عدا الدراسات ٥–١٢) =================
   الأسئلة في inter-g<الصف>.js (window.INTERACTIVE) بمفاتيح "<الصف>|<المادة>".
   التقدّم في S.iq بمفاتيح "g|subject|unitIdx" — لا يمسّ S.ok/S.wrong الخاصة ببنك الدراسات. */
var INTER=null,INTER_P=null,IB=null,IQZ=null;
var INTER_GRADES=[1,2,3,4,5,6,7,8,9,10,11,12]; /* صفوف لها inter-g<صف>.js؛ أضف 11 هنا عند وصول inter-g11.js فيتبعه التحميل والتدفئة */
function loadInteractive(g){
 if(!INTER)INTER=window.INTERACTIVE||{};
 g=+g;
 if(INTER_GRADES.indexOf(g)<0||MANHAJ_LOADED.inter[g])return Promise.resolve(INTER);
 return loadScriptOnce("inter-g"+g+".js").then(function(){
  if(!MANHAJ_LOADED.inter[g]){delete SCRIPT_P["inter-g"+g+".js"];throw new Error("empty:inter-g"+g)}
  return INTER;
 });
}
function ibookHref(g,subject){return"#/ibook/"+g+"/"+encodeURIComponent(subject)}
function iqUnits(g,subject){
 var e=INTER&&INTER[g+"|"+subject];
 if(!e||!Array.isArray(e.units))return[];
 return e.units.filter(function(u){return u&&Array.isArray(u.q)&&u.q.length});
}
function iqLevel(lv){
 var s=String(lv==null?"":lv).trim();
 if(s==="معرفة"||s==="1")return"معرفة";
 if(s==="قدرات عليا"||s==="قدرات"||s==="استدلال"||s==="3")return"قدرات عليا";
 return"تطبيق";
}
function iqLevelPill(lv){
 var l=iqLevel(lv),c=l==="معرفة"?"lvk":l==="قدرات عليا"?"lvh":"lva";
 return'<span class="pill '+c+'" title="هدف التقويم (تصنيف تدريبي)">'+l+'</span>';
}
function iqProg(g,subject,ui){return(S.iq&&S.iq[g+"|"+subject+"|"+ui])||null}
function iqSummary(g,subject,units){
 var tot=0,best=0,attempts=0,done=0;
 units.forEach(function(u,ui){
  tot+=u.q.length;
  var p=iqProg(g,subject,ui);
  if(p){attempts+=p.attempts||0;if(p.attempts)done++;best+=Math.min(p.best||0,u.q.length)}
 });
 return{tot:tot,best:best,attempts:attempts,done:done,pct:tot?Math.round(best/tot*100):0};
}
function ibookTile(g,subject){
 var units=iqUnits(g,subject),sum=iqSummary(g,subject,units);
 return tile(ibookHref(g,subject),"book","الكتاب التفاعلي",
  units.length?(UN(units.length)+" · "+QN(sum.tot)+" بتغذية راجعة فورية"+(sum.attempts?" · تقدّمك "+AR(sum.pct)+"٪":""))
              :"كتب المادة الرسمية الآن، وأسئلتها التفاعلية تُبنى مرحلياً وستظهر هنا");
}
function vIBook(g,subject){
 if(!GN[g])g=S.g||1;
 if(!subject)return vBooks(g);
 if(subject==="الدراسات الاجتماعية"&&g>=5){
  frame(crumb([["الصف "+GN[g],"#/g/"+g],["الكتاب التفاعلي","#/books/"+g],["الدراسات الاجتماعية"]])+
  '<h2 class="pt">الكتاب التفاعلي · الدراسات الاجتماعية</h2><p class="sub">كتاب الدراسات الاجتماعية التفاعلي بأسئلة بعد كل صفحة في مكانه المعتاد.</p>'+
  '<div class="grid">'+tile("#/books/"+g,"book","افتح كتاب الدراسات الاجتماعية","اقرأ كتابك المدرسي، وبعد كل صفحة أسئلة تختبر فهمك")+tile("#/exam/"+g,"quiz","امتحن نفسك","اختبارات قصيرة ومحاكاة نهائي")+'</div>');
  return;
 }
 frame(crumb([["الصف "+GN[g],"#/g/"+g],["الكتاب التفاعلي","#/books/"+g],[subject]])+
 '<h2 class="pt">الكتاب التفاعلي · '+esc(subject)+'</h2>'+
 '<p class="sub">الصف '+GN[g]+' — كتب المادة الرسمية من مكتبة الوزارة، ووحدات أسئلتها التفاعلية إن توفرت.</p>'+
 '<div id="ibbody"><div class="skel"></div><div class="skel"></div></div>');
 var interOk=true;
 Promise.all([loadCatalog().catch(function(){return null}),
              loadInteractive(g).catch(function(){interOk=false;return null})]).then(function(){
  var w=$("#ibbody");if(!w||location.hash!==ibookHref(g,subject))return;
  var units=iqUnits(g,subject);
  IB={g:g,subject:subject,units:units};
  var books=(MOE||[]).filter(function(b){return b.g===g&&b.s===subject});
  var h="";
  if(units.length){
   var sum=iqSummary(g,subject,units);
   h+='<div class="card" style="margin-bottom:14px"><b>تقدّمك في '+esc(subject)+'</b>'+
    '<div class="prog" style="margin:10px 0 6px"><i style="width:'+sum.pct+'%"></i></div>'+
    '<small style="color:var(--mut)">أفضل نتائجك: '+AR(sum.best)+' من '+QN(sum.tot)+' ('+AR(sum.pct)+'٪) · جرّبت '+AR(sum.done)+' من '+AR(units.length)+' وحدة</small></div>';
   h+='<div class="sec">وحدات الأسئلة</div>'+units.map(function(u,ui){
    var p=iqProg(g,subject,ui),pct=p&&p.bestPct!=null?p.bestPct:(p?Math.round((p.best||0)/u.q.length*100):0);
    return'<div class="card iqunit"><div class="uh"><b>الوحدة '+AR(ui+1)+': '+esc(u.t||"")+'</b><span class="pill">'+QN(u.q.length)+'</span></div>'+
     '<div class="prog" style="margin:10px 0 6px"><i style="width:'+pct+'%"></i></div>'+
     '<small style="color:var(--mut)">'+(p&&p.attempts?("أفضل نتيجة "+AR(p.best||0)+"/"+AR(p.total||u.q.length)+" ("+AR(pct)+"٪) · محاولاتك "+AR(p.attempts)):"لم تبدأ هذه الوحدة بعد")+'</small>'+
     '<div class="row" style="margin-top:10px"><button class="btn sm" onclick="startIUnit('+ui+')">'+svg("play")+(p&&p.attempts?"أعد أسئلة الوحدة":"ابدأ أسئلة الوحدة")+'</button></div></div>';
   }).join("");
  }else if(!interOk){
   h+='<div class="card empty">تعذّر تحميل أسئلة هذه المادة. تأكد من الاتصال ثم أعد المحاولة.<br><button class="btn" style="margin-top:12px" onclick="route()">إعادة المحاولة</button></div>';
  }else{
   h+='<div class="banner info"><span aria-hidden="true">'+svg("info")+'</span><div><b>أسئلة '+esc(subject)+' التفاعلية تُبنى مرحلياً</b> وستظهر هنا وحدةً وحدة. إلى أن تصل، كتب المادة الرسمية من الوزارة جاهزة لك أدناه.</div></div>';
  }
  h+='<div class="sec">كتب المادة الرسمية من الوزارة'+(books.length?' ('+AR(books.length)+')':'')+'</div>';
  h+=books.length?'<div class="list">'+books.map(abRow).join("")+'</div><p class="sub" style="margin-top:8px">تُفتح الكتب من نسخة التطبيق المطابقة لملفات الوزارة.</p>'
                  :'<div class="card empty">لا كتب لهذه المادة في الصف '+GN[g]+' ضمن مكتبة الوزارة حالياً.<br><a class="btn" style="margin-top:12px" href="#/moe/'+g+'">كتب كل المواد</a></div>';
  h+='<div class="row" style="margin-top:16px"><a class="btn ghost sm" href="#/subject/'+g+'/'+encodeURIComponent(subject)+'">صفحة المادة وتقسيم درجاتها</a><a class="btn ghost sm" href="#/assess/'+g+'">وثيقة التقويم</a></div>';
  w.innerHTML=h;
 });
}
function startIUnit(ui){
 if(!IB||!IB.units[ui])return;
 var unit=IB.units[ui];
 IQZ={g:IB.g,subject:IB.subject,ui:ui,unit:unit,i:0,
      list:unit.q.map(function(q){return{q:q,order:shuffle([0,1,2,3]),pick:null}})};
 renderIQ();
}
function exitIQ(){var g=IQZ?IQZ.g:(IB&&IB.g),s=IQZ?IQZ.subject:(IB&&IB.subject);IQZ=null;if(g&&s)vIBook(g,s)}
function renderIQ(){
 if(!IQZ)return;
 var it=IQZ.list[IQZ.i],q=it.q,tot=IQZ.list.length;
 var opts=it.order.map(function(oi,k){
  var c="opt",d="";
  if(it.pick!==null){d=" disabled";if(oi===0)c+=" ok";else if(it.pick===oi)c+=" no"}
  return'<button class="'+c+'"'+d+' onclick="pickIQ('+oi+')"><span class="k">'+"أبجد"[k]+'</span><span>'+esc(q.o[oi])+'</span></button>';
 }).join("");
 var fb="";
 if(it.pick!==null){
  var ok=it.pick===0;
  fb='<div class="banner '+(ok?"info":"warn")+'" style="margin:4px 0 8px"><span>'+(ok?"✅":"❌")+'</span><div><b>'+
   (ok?"أحسنت! إجابة صحيحة":"الإجابة الصحيحة: "+esc(q.o[0]))+'</b>'+
   (q.why?'<br>'+esc(q.why):"")+(q.src?'<br><small style="opacity:.75">المصدر: '+esc(q.src)+'</small>':"")+'</div></div>';
 }
 frame('<nav class="crumb"><button class="bk2" onclick="exitIQ()">'+svg("back")+'وحدات '+esc(IQZ.subject)+'</button></nav>'+
 '<h2 class="pt">'+esc(IQZ.unit.t||"")+'</h2><p class="sub">'+esc(IQZ.subject)+' · الصف '+GN[IQZ.g]+'</p>'+
 '<div class="pq"><div class="stp"><b>'+AR(IQZ.i+1)+'/'+AR(tot)+'</b><div class="prog"><i style="width:'+((IQZ.i+(it.pick!==null?1:0))/tot*100)+'%"></i></div></div>'+
 iqLevelPill(q.lv)+
 '<p style="font-size:17px;font-weight:700;line-height:1.7;margin:8px 0 12px">'+esc(q.q)+'</p>'+opts+fb+
 (it.pick!==null?'<div class="row" style="justify-content:flex-end"><button class="btn gold" onclick="nextIQ()">'+(IQZ.i===tot-1?"عرض النتيجة":"التالي")+'</button></div>':"")+'</div>');
}
function pickIQ(oi){
 if(!IQZ)return;
 var it=IQZ.list[IQZ.i];
 if(it.pick!==null)return;
 it.pick=oi;
 dayT("q",oi===0?10:2);
 save();
 renderIQ();
}
function nextIQ(){if(!IQZ)return;if(IQZ.i>=IQZ.list.length-1)return doneIQ();IQZ.i++;renderIQ()}
function doneIQ(){
 if(!IQZ)return;
 var tot=IQZ.list.length,score=IQZ.list.filter(function(x){return x.pick===0}).length;
 var pct=tot?Math.round(score/tot*100):0;
 var lvTot={"معرفة":0,"تطبيق":0,"قدرات عليا":0},lvOk={"معرفة":0,"تطبيق":0,"قدرات عليا":0};
 IQZ.list.forEach(function(x){var l=iqLevel(x.q.lv);lvTot[l]++;if(x.pick===0)lvOk[l]++});
 S.iq=S.iq||{};
 var key=IQZ.g+"|"+IQZ.subject+"|"+IQZ.ui,prev=S.iq[key]||{};
 S.iq[key]={best:Math.max(prev.best||0,score),bestPct:Math.max(prev.bestPct||0,pct),total:tot,
            attempts:(prev.attempts||0)+1,last:score,lastPct:pct,d:today()};
 save();
 var msg=pct>=80?"ممتاز! أتقنت هذه الوحدة تقريباً.":pct>=50?"جيّد! راجع التعليلات وأعد المحاولة لتثبيت ما فاتك.":"لا بأس، التعلم بالمحاولة. راجع كتاب المادة ثم أعد الوحدة.";
 var rows=Object.keys(lvTot).filter(function(l){return lvTot[l]}).map(function(l){
  var p=Math.round(lvOk[l]/lvTot[l]*100);
  return'<div class="doc"><div class="tt"><b>'+l+'</b><small>أجبت عن '+AR(lvOk[l])+' من '+QN(lvTot[l])+'</small></div>'+iqLevelPill(l)+'<span class="pill'+(p>=80?" green":"")+'">'+AR(p)+'٪</span></div>';
 }).join("");
 var hasNext=IB&&IB.units[IQZ.ui+1];
 frame('<nav class="crumb"><button class="bk2" onclick="exitIQ()">'+svg("back")+'وحدات '+esc(IQZ.subject)+'</button></nav>'+
 '<h2 class="pt">نتيجة الوحدة</h2><p class="sub">'+esc(IQZ.unit.t||"")+' · '+esc(IQZ.subject)+' · الصف '+GN[IQZ.g]+'</p>'+
 '<div class="card" style="text-align:center;padding:22px 14px"><div style="font-size:44px;font-weight:800;color:var(--navy2)">'+AR(pct)+'٪</div>'+
 '<b>'+AR(score)+' من '+QN(tot)+'</b><p style="margin:6px 0 0;color:var(--mut)">'+msg+'</p>'+
 '<small style="color:var(--mut)">أفضل نتيجة لك في هذه الوحدة: '+AR(S.iq[key].bestPct)+'٪ · محاولاتك '+AR(S.iq[key].attempts)+'</small></div>'+
 '<div class="sec">نتيجتك حسب مستوى السؤال</div><div class="list">'+rows+'</div>'+
 '<p class="sub" style="margin-top:8px">المستويات على نمط وثيقة تقويم تعلم الطلبة (معرفة/تطبيق/قدرات عليا)، وتصنيفها هنا تدريبي تقريبي.</p>'+
 '<div class="row" style="margin-top:14px"><button class="btn" onclick="startIUnit('+IQZ.ui+')">إعادة الوحدة</button>'+
 (hasNext?'<button class="btn gold" onclick="startIUnit('+(IQZ.ui+1)+')">الوحدة التالية</button>':"")+
 '<button class="btn ghost" onclick="exitIQ()">رجوع لوحدات المادة</button></div>');
}

/* ================= كتب كل المواد (مكتبة وزارة التعليم) ================= */
var MOE=null,MOE_P=null,AB={g:0,sub:"",q:"",fav:false},AB_FAV_ONCE=false;
/* رابط «مفضلتي» الصريح: يصفّر المادة والبحث ويضبط علماً لمرة واحدة يستهلكه vAllBooks */
function abFavLink(){AB.sub="";AB.q="";AB.fav=true;AB_FAV_ONCE=true}
function loadCatalog(){
 if(MOE&&MOE.length)return Promise.resolve(MOE);
 if(MOE_P)return MOE_P;
 MOE_P=Promise.all([loadScriptOnce("catalog.js"),loadScriptOnce("book-status.js").catch(function(){return null})]).then(function(){
   var c=window.MOE_CATALOG;
   if(c&&c.length){MOE=c;return MOE}
   MOE=null;MOE_P=null;delete SCRIPT_P["catalog.js"];throw new Error("catalog-empty"); /* كتالوج فارغ لا يلتصق: يظهر زر إعادة المحاولة */
  },function(e){MOE_P=null;throw e});
 return MOE_P;
}
function bookKey(b){return b.g+"|"+b.t}
function isFav(b){return S.fav.indexOf(bookKey(b))>-1}
function toggleFav(k){var i=S.fav.indexOf(k);if(i>-1)S.fav.splice(i,1);else S.fav.push(k);save();renderABList()}
function openMoeBook(k){
 var b=(MOE||[]).filter(function(x){return bookKey(x)===k})[0];if(!b)return;
 S.recent=[k].concat(S.recent.filter(function(x){return x!==k})).slice(0,8);save();
 location.hash="#/pdf/"+encodeURIComponent(k);
}
/* أي رابط باقٍ لموقع الوزارة يُفتح داخل التطبيق لا في موقع الوزارة */
function moeInApp(u){
 var m;
 if((m=u.match(/^https?:\/\/home\.moe\.gov\.om\/images\/library\/file\/([A-Za-z0-9._-]+\.pdf)$/)))return "#/doc/"+encodeURIComponent(m[1]);
 if((m=u.match(/^https?:\/\/home\.moe\.gov\.om\/ar\/library\/(\d+)\/show\/(\d+)\/?$/)))return "#/doc/lib-"+m[1]+"-"+m[2];
 if((m=u.match(/^https?:\/\/home\.moe\.gov\.om\/ar\/zawity\/(\d+)(?:\/page\/(\d+))?$/)))return "#/zw/"+m[1]+(m[2]?"/page/"+m[2]:"");
 if((m=u.match(/^https?:\/\/home\.moe\.gov\.om\/ar\/zawity\/(\d+)\/show\/(\d+)$/)))return "#/zwi/"+m[1]+"/"+m[2];
 if((m=u.match(/^https?:\/\/home\.moe\.gov\.om\/ar\/manaheg\/\d+\/file\/\d+$/))&&window.MOE){var b=MOE.filter(function(x){return x.u===u})[0];if(b)return "#/pdf/"+encodeURIComponent(bookKey(b))}
 return null;
}
document.addEventListener("click",function(e){
 var a=e.target.closest&&e.target.closest('a[href^="https://home.moe.gov.om/"],a[href^="http://home.moe.gov.om/"]');if(!a||a.hasAttribute("data-ext"))return; /* data-ext: رابط تحقق صريح يفتح موقع الوزارة نفسه (كتاب غير متاح) */
 var to=moeInApp(a.getAttribute("href"));if(!to)return;
 e.preventDefault();location.hash=to;
},true);
function vDoc(name){
 var target=location.hash;
 var lib=name.match(/^lib-(\d+)-(\d+)$/);
 if(!lib&&!/^[A-Za-z0-9._-]+\.pdf$/.test(name)){frame('<div class="card empty">لم نجد هذا الملف.</div>');return}
 frame('<div class="card empty" role="status">جارٍ فتح الوثيقة…<div class="skel" style="margin-top:14px"></div></div>');
 loadScriptOnce("pdfview.js").then(function(){
  if(location.hash!==target)return;
  frame(crumb([["الرئيسية","#/home"],["وثيقة"]])+'<h2 class="pt">وثيقة رسمية من وزارة التعليم</h2><div class="row"><a class="btn ghost sm" id="pvfile" target="_blank" rel="noopener" style="display:none">'+svg("dl")+' تحميل الوثيقة</a></div><div id="pvroot"></div>');
  var go=function(f){window.mountPdfViewer($("#pvroot"),{file:f,dir:"library",key:"lib:"+f,title:($(".pt")||{}).textContent,dl:$("#pvfile")})};
  if(!lib)return go(name);
  fetch("/api/moe?lr="+encodeURIComponent("ar/library/"+lib[1]+"/show/"+lib[2])).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){
   if(location.hash!==target)return;var t=$(".pt");if(t&&j.title)t.textContent=j.title;go(j.f)}).catch(function(){var w=$("#pvroot");if(w)w.innerHTML='<div class="card empty" role="alert">تعذّر فتح الوثيقة الآن. أعد المحاولة بعد قليل.</div>'});
 }).catch(function(){if(location.hash!==target)return;frame('<div class="card empty" role="alert">تعذّر فتح الوثيقة. تأكد من الاتصال ثم أعد المحاولة.</div>')});
}
/* الامتحانات السابقة داخل التطبيق (من مكتبة زاويتي) */
function vZw(path,isItem){
 var target=location.hash;
 frame('<div class="card empty" role="status">جارٍ التحميل…<div class="skel" style="margin-top:14px"></div></div>');
 loadScriptOnce("pdfview.js").then(function(){
  if(location.hash!==target)return;
  frame(crumb([["الامتحانات السابقة","#/past/"+(S.g||5)],["عرض"]])+'<h2 class="pt" id="zwt">'+(isItem?"الامتحان":"الامتحانات السابقة")+'</h2><p class="sub" id="zws"></p><div id="zwroot"></div>');
  var head=function(d){var t=$("#zwt");if(t&&d.title)t.textContent=d.title;var sb=$("#zws");if(sb&&d.crumbs&&d.crumbs.length)sb.textContent=d.crumbs.map(function(c){return c.t}).join(" · ")};
  if(isItem)window.mountZShow($("#zwroot"),path,head);else window.mountZawity($("#zwroot"),path,head);
 }).catch(function(){if(location.hash!==target)return;frame('<div class="card empty" role="alert">تعذّر التحميل. تأكد من الاتصال ثم أعد المحاولة.</div>')});
}
/* قراءة كتاب الوزارة داخل التطبيق: صفحات الكتاب فقط */
function vPdf(k){
 var target=location.hash;
 frame('<div class="card empty" role="status">جارٍ فتح الكتاب…<div class="skel" style="margin-top:14px"></div></div>');
 Promise.all([loadCatalog(),loadScriptOnce("pdfview.js")]).then(function(){
  if(location.hash!==target)return;
  var b=(MOE||[]).filter(function(x){return bookKey(x)===k})[0];
  var path=b?String(b.u).replace(/^https:\/\/home\.moe\.gov\.om/,""):"";
  if(!b||!/^\/ar\/manaheg\/\d+\/file\/\d+$/.test(path)){frame('<div class="card empty">لم نجد هذا الكتاب. <a href="#/moe/'+(S.g||5)+'" style="font-weight:800">رجوع لكتب كل المواد</a></div>');return}
  frame(crumb([["كتب الصف "+GN[b.g],"#/moe/"+b.g],[b.s]])+'<h2 class="pt">'+esc(b.t)+'</h2>'+
   '<div class="row"><a class="btn ghost sm" id="pvfile" target="_blank" rel="noopener" style="display:none">'+svg("dl")+' تحميل الكتاب</a></div><div id="pvroot"></div>');
  window.mountPdfViewer($("#pvroot"),{page:path,title:b.t,fallback:b.u,key:bookKey(b),dl:$("#pvfile")});
 }).catch(function(){if(location.hash!==target)return;frame('<div class="card empty" role="alert">تعذّر فتح الكتاب. تأكد من الاتصال ثم أعد المحاولة.</div>')});
}
function normAr(s){return String(s||"").replace(/[ً-ٰٟ]/g,"").replace(/[إأآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/\s+/g," ").trim().toLowerCase()}
function abSubjects(g){var seen={},out=[];(MOE||[]).forEach(function(b){if(b.g===g&&!seen[b.s]){seen[b.s]=1;out.push(b.s)}});return out}
function abFiltered(){
 var q=normAr(AB.q);
 return (MOE||[]).filter(function(b){
  if(b.g!==AB.g)return false;
  if(AB.sub&&b.s!==AB.sub)return false;
  if(AB.fav&&!isFav(b))return false;
  if(q&&normAr(b.t+" "+b.s).indexOf(q)<0)return false;
  return true;
 });
}
/* مرحلة ١٠: حالة الكتاب من تدقيق 2026-12-20 (book-status.js) — غلاف مولّد وشارة حجم/حالة.
   القارئ الحيّ (نسخة التطبيق ثم الوزارة) يبقى طريق القراءة؛ «احفظ على جهازي» رابط PDF الرسمي. */
function fillLabs(books,target){
 loadScriptOnce("pdfview.js").then(function(){
  if(location.hash!==target||!window.__F3LIST)return;var el=$("#sublabs");if(!el)return;var h="",n=0;
  books.forEach(function(b){var st=bookStatus(b);if(!st||!st.pdf)return;var L=window.__F3LIST(st.pdf.split("/").pop().replace(/\.pdf$/,""));if(!L.length)return;n+=L.length;
   h+='<div class="card" style="margin-bottom:10px"><b>'+esc(b.t)+'</b><div class="list" style="margin-top:8px">'+L.map(function(l){return '<div class="doc"><div class="tt"><b>'+esc(l.t)+'</b><small>صفحة '+AR(l.p)+' في الكتاب</small></div><button class="btn sm" onclick="window.__openLab(this.getAttribute(\'data-id\'))" data-id="'+esc(l.id)+'">جرّب</button></div>'}).join("")+'</div></div>';});
  if(n)el.innerHTML='<div class="sec">جرّب بنفسك: التجارب التفاعلية ('+AR(n)+')</div>'+h;
 }).catch(function(){});
}
function bookStatus(b){return (window.BOOK_STATUS||{})[b.u]||null}
function fmtMB(sz){if(!sz)return"";var mb=sz/1048576;return AR(mb>=10?Math.round(mb):Math.round(mb*10)/10)+" MB"}
function coverHue(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%360;return h}
function abRow(b){
 var k=bookKey(b),fav=isFav(b),st=bookStatus(b),none=st&&st.st==="none";
 var badge=none?'<span class="bk-badge none">غير متاح من الوزارة حالياً</span>':(st&&st.sz?'<span class="bk-badge">'+fmtMB(st.sz)+'</span>':"");
 return '<div class="doc">'+
 '<span class="bk-cover" aria-hidden="true" style="--h:'+coverHue(b.s)+'"><b>'+esc(b.s.slice(0,1))+'</b><small>'+esc(b.s)+'</small></span>'+
 '<div class="tt"><b>'+esc(b.t)+'</b><small>'+esc(b.s)+(b.term?" · "+esc(b.term):"")+' · الصف '+GN[b.g]+'</small>'+badge+'</div>'+
 '<button class="favbtn'+(fav?" on":"")+'" aria-label="'+(fav?"إزالة من المفضلة":"إضافة للمفضلة")+'" aria-pressed="'+fav+'" onclick="toggleFav(this.getAttribute(\'data-k\'))" data-k="'+esc(k)+'">'+svg("star")+'</button>'+
 '<button class="btn sm open" onclick="bookSheet(this.getAttribute(\'data-k\'))" data-k="'+esc(k)+'" aria-label="فتح '+esc(b.t)+(none?" — غير متاح من الوزارة حالياً":(st&&st.sz?" — حجمه "+fmtMB(st.sz):""))+'">فتح الكتاب</button></div>';
}
function bookSheet(k){
 var b=(MOE||[]).filter(function(x){return bookKey(x)===k})[0];if(!b)return;
 var st=bookStatus(b),none=st&&st.st==="none",big=st&&st.sz>20*1048576;
 var slow=navigator.connection&&(navigator.connection.saveData||/(^|-)2g$/.test(navigator.connection.effectiveType||""));
 var h='<h3>'+esc(b.t)+'</h3><p class="sub">'+esc(b.s)+(b.term?" · "+esc(b.term):"")+' · الصف '+GN[b.g]+' — من مكتبة المناهج، وزارة التعليم (فحص الحالة ٢٠٢٦-١٢-٢٠)</p>';
 if(none){
  /* كتاب الدراسات الاجتماعية له نسخة تفاعلية في التطبيق نفسه (صفحات الكتاب المدرسي): نوجّه لها بدل «غير متاح» */
  var own=b.s==="الدراسات الاجتماعية"&&b.g>=5&&b.g<=10&&b.term?("g"+b.g+"t"+(/الثاني/.test(b.term)?2:1)):"";
  if(own){
   h+='<div class="banner info"><span aria-hidden="true">'+svg("info")+'</span><div>ملف هذا الكتاب غير مرفوع بعد في مكتبة المناهج بالوزارة، لكن صفحاته موجودة في <b>الكتاب التفاعلي</b> داخل التطبيق، ومعها أسئلة بعد كل صفحة.</div></div>'+
   '<div class="row" style="margin-top:14px"><a class="btn" href="#/read/'+own+'/1" onclick="closeSheet()">افتح الكتاب التفاعلي</a><button class="btn ghost" onclick="closeSheet()">إغلاق</button></div>';
  }else
  h+='<div class="banner info"><span aria-hidden="true">'+svg("info")+'</span><div>هذا الكتاب <b>غير متاح من الوزارة حالياً</b> — ملفه غير مرفوع بعد في مكتبة المناهج، فلا يفتح هنا حتى ترفعه الوزارة. تقدر تتحقق بنفسك من موقع الوزارة.</div></div>'+
  '<div class="row" style="margin-top:14px"><a class="btn ghost" data-ext="1" href="'+esc(b.u)+'" target="_blank" rel="noopener noreferrer">تحقق في موقع الوزارة</a><button class="btn" onclick="closeSheet()">حسناً</button></div>';
 }else{
  if(big||slow)h+='<div class="banner info"><span aria-hidden="true">'+svg("warn")+'</span><div>حجم الكتاب '+(st&&st.sz?fmtMB(st.sz):"كبير")+' — يُفضَّل Wi-Fi، وقد يطول فتحه على الجوال'+(slow?"، واتصالك الحالي بطيء أو موفّر للبيانات":"")+'.</div></div>';
  if(!navigator.onLine)h+='<div class="banner info"><span aria-hidden="true">'+svg("info")+'</span><div>أنت دون نت الآن: كتب الوزارة تحتاج نتاً عند قراءتها أول مرة. ما حفظته على جهازك يفتح من ملفات جهازك.</div></div>';
  h+='<div class="row" style="margin-top:14px;flex-wrap:wrap"><button class="btn" onclick="closeSheet();openMoeBook(this.getAttribute(\'data-k\'))" data-k="'+esc(k)+'">اقرأ الآن داخل التطبيق</button>'+
  (st&&st.pdf?'<a class="btn ghost" href="'+esc(st.pdf)+'" target="_blank" rel="noopener noreferrer" data-pvd="manaheg" data-pvf="'+esc(st.pdf.split("/").pop())+'" data-pvn="'+esc(b.t)+'">احفظ على جهازي'+(st.sz?" ("+fmtMB(st.sz)+")":"")+'</a>':"")+'</div>'+
  '<p class="sub" style="margin-top:10px">«احفظ على جهازي» يحمّل ملف الكتاب نفسه (نسخة مطابقة لملف الوزارة محفوظة للتطبيق): على أندرويد يُحفظ في التنزيلات، وعلى آيفون اختر مشاركة ← حفظ في الملفات. داخل متصفح إنستقرام افتح الرابط في Chrome أو Safari أولاً.</p>';
 }
 sheet(h);
 if(!none&&st&&st.pdf)loadScriptOnce("pdfview.js");
}
function renderABList(){
 var w=$("#ablist");if(!w||!MOE)return;
 var a=abFiltered();
 var c=$("#abcount");if(c)c.textContent=a.length?("عدد الكتب: "+AR(a.length)):"";
 w.innerHTML=a.length?('<div class="list">'+a.map(abRow).join("")+'</div>')
  :'<div class="card empty">'+(AB.fav?"لا توجد كتب مفضلة مطابقة بعد. اضغط نجمة أي كتاب لحفظه هنا.":"لا توجد كتب مطابقة لبحثك. جرّب كلمة أخرى أو غيّر المادة.")+'</div>';
}
function abSetSub(s){AB.sub=s;document.querySelectorAll("#absubs button[data-s]").forEach(function(b){b.classList.toggle("on",b.getAttribute("data-s")===s)});renderABList()}
function abToggleFav(){AB.fav=!AB.fav;var b=$("#abfav");if(b)b.classList.toggle("on",AB.fav);renderABList()}
function vAllBooks(g){
 if(!GN[g])g=S.g||5;
 /* كل دخول يبدأ نظيفاً حتى لا تلتصق فلترة/بحث/مفضلة سابقة، إلا القدوم من رابط مفضلة صريح */
 var keepFav=AB_FAV_ONCE;AB_FAV_ONCE=false;
 AB={g:g,sub:"",q:"",fav:!!keepFav};
 var h=crumb([["الصف "+GN[g],"#/g/"+g],["كتب كل المواد"]])+
 '<h2 class="pt">كتب كل المواد · الصف '+GN[g]+'</h2>'+
 '<p class="sub">الكتب الرسمية من مكتبة المناهج بوزارة التعليم بسلطنة عُمان، وتُقرأ صفحاتها داخل التطبيق.</p>'+
 '<div class="fchips" role="group" aria-label="اختيار الصف">'+GRADES.map(function(x){return '<button class="'+(x===g?"on":"")+'"'+(x===g?' aria-current="true"':"")+' onclick="location.hash=\'#/moe/'+x+'\'">الصف '+GN[x]+'</button>'}).join("")+'</div>'+
 '<div class="searchbar"><input id="abq" type="search" placeholder="ابحث عن كتاب أو مادة…" aria-label="بحث في الكتب" value="'+esc(AB.q)+'" oninput="AB.q=this.value;renderABList()"></div>'+
 '<div id="absubs" class="fchips"><button class="'+(!AB.sub?"on":"")+'" data-s="" onclick="abSetSub(\'\')">كل المواد</button><button id="abfav" class="'+(AB.fav?"on":"")+'" onclick="abToggleFav()">⭐ مفضلتي</button></div>'+
 '<div class="sec">أقسام مواد الصف '+GN[g]+'</div><div id="abgrid"><div class="skel"></div></div><div class="sec">كل كتب الصف</div><div class="countline" id="abcount" aria-live="polite"></div><div id="ablist"><div class="skel"></div><div class="skel"></div><div class="skel"></div></div>'+
 '<div class="banner info" style="margin-top:14px"><span aria-hidden="true">'+svg("info")+'</span><div>هذه كتب PDF رسمية من الوزارة لكل المواد، وتُقرأ صفحاتها داخل التطبيق، وتحتاج نتاً عند قراءتها. تقدر تحفظ أي كتاب على جهازك من زر «تحميل الكتاب». أما الأسئلة التفاعلية فهي في الكتاب التفاعلي لكل مادة حسب ما يتوفر لصفك، وداخل التطبيق تعمل أقسام صفك المحمّلة دون نت من زر «حمّل صفّي للعمل دون نت» في الرئيسية.</div></div>';
 frame(h);
 loadCatalog().then(function(){
  if(location.hash!=="#/moe/"+g&&location.hash!=="#/moe")return; /* بدّل الصف أثناء التحميل: لا تخلط أزرار صفين */
  var bar=$("#absubs");if(!bar)return;
  bar.innerHTML='<button class="'+(!AB.sub?"on":"")+'" data-s="" onclick="abSetSub(\'\')">كل المواد</button>'+
   '<button id="abfav" class="'+(AB.fav?"on":"")+'" onclick="abToggleFav()">⭐ مفضلتي</button>'+
   abSubjects(g).map(function(s){return'<button class="'+(AB.sub===s?"on":"")+'" data-s="'+esc(s)+'" onclick="abSetSub(this.getAttribute(\'data-s\'))">'+esc(s)+'</button>'}).join("");
  var gr=$("#abgrid");if(gr)gr.innerHTML=subjectGrid(g);
  renderABList();
 }).catch(function(){
  if(location.hash!=="#/moe/"+g&&location.hash!=="#/moe")return;
  var w=$("#ablist");if(w)w.innerHTML='<div class="card empty">تعذّر تحميل قائمة الكتب. تأكد من الاتصال ثم أعد المحاولة.<br><button class="btn" style="margin-top:12px" onclick="route()">إعادة المحاولة</button></div>';
 });
}
function recentHome(){
 var pre=S.g+"|",rec=S.recent.filter(function(k){return k.indexOf(pre)===0}),fav=S.fav.filter(function(k){return k.indexOf(pre)===0});
 if(!rec.length&&!fav.length)return"";
 return '<div class="sech"><div class="sec">كتبي</div><a href="#/moe/'+S.g+'">كل الكتب</a></div>'+
 '<div class="card" style="display:flex;gap:10px;flex-wrap:wrap">'+
 (rec.length?'<a class="btn ghost sm" href="#/moe/'+S.g+'">آخر كتاب فتحته في صفك</a>':"")+
 (fav.length?'<a class="btn ghost sm" href="#/moe/'+S.g+'" onclick="abFavLink()">⭐ مفضلتي في صفك ('+AR(fav.length)+')</a>':"")+
 '</div>';
}
/* ================= مهام المذاكرة اليومية ================= */
function tasksToday(){var t=today();return S.tasks.filter(function(x){return x.d===t})}
function addTask(){
 var inp=$("#taskin");if(!inp)return;var v=inp.value.trim();if(!v)return;
 S.tasks.push({t:v.slice(0,120),done:false,d:today()});
 S.tasks=S.tasks.slice(-60);save();route();
}
function toggleTask(i){var a=tasksToday();if(!a[i])return;a[i].done=!a[i].done;save();route()}
function delTask(i){var a=tasksToday();if(!a[i])return;S.tasks.splice(S.tasks.indexOf(a[i]),1);save();route()}
function tasksHome(){
 var a=tasksToday(),done=a.filter(function(x){return x.done}).length;
 var list=a.length?('<div class="list">'+a.map(function(x,i){
  return '<div class="task'+(x.done?" done":"")+'"><button class="cb" aria-label="'+(x.done?"إلغاء الإنجاز":"أنجزت")+'" aria-pressed="'+!!x.done+'" onclick="toggleTask('+i+')">'+(x.done?svg("check"):"")+'</button><span class="tx">'+esc(x.t)+'</span><button class="del" aria-label="حذف المهمة" onclick="delTask('+i+')">×</button></div>';
 }).join("")+'</div>'):'<div class="card empty" style="padding:18px">لا مهام لليوم بعد. اكتب أول مهمة مذاكرة 👇</div>';
 return '<div class="sech"><div class="sec">مهام مذاكرتي اليوم</div>'+(a.length?'<span class="pill">'+AR(done)+' / '+AR(a.length)+'</span>':"")+'</div>'+list+
 '<div class="taskadd"><input id="taskin" maxlength="120" placeholder="مثال: مراجعة درس الرياضيات" aria-label="مهمة جديدة" onkeydown="if(event.key===\'Enter\')addTask()"><button class="btn sm" onclick="addTask()">إضافة</button></div>';
}

/* ================= تحميل البيانات المقسّمة (مرحلة ٥: أداء) =================
   data-core.js وحده في التحميل الأولي. بقية البيانات أجزاء حسب الصف/الكتاب
   تُحقن كسكربتات من نفس الأصل عند الحاجة (CSP: script-src 'self' يسمح)،
   ويخزّنها sw.js في كاش runtime لتعمل دون اتصال بعد أول فتح.
   لا إعادة تحميل قسرية هنا: فشل جزء يعرض خطأ عربياً بزر إعادة محاولة،
   وجلسة الطالب (اختبار/قراءة) لا تُقطع. */
var SCRIPT_P={};
function loadScriptOnce(src){
 if(SCRIPT_P[src])return SCRIPT_P[src];
 var p=new Promise(function(res,rej){
  var sc=document.createElement("script");sc.src=src;sc.async=true;
  var tm=setTimeout(function(){delete SCRIPT_P[src];sc.remove();rej(new Error("timeout:"+src))},20000);
  sc.onload=function(){clearTimeout(tm);res(src)};
  sc.onerror=function(){clearTimeout(tm);delete SCRIPT_P[src];sc.remove();rej(new Error("load:"+src))};
  SCRIPT_P[src]=p; /* قبل الحقن: إخلاء الفشل من الذاكرة يجب أن يسبق أي رد متزامن */
  document.head.appendChild(sc);
 });
 return p;
}
function loadGradeData(g){ /* بنك/ملخصات/مفاهيم صف ٥–١٢ */
 g=+g;if(!(g>=5&&g<=12)||MANHAJ_LOADED.data[g])return Promise.resolve();
 return loadScriptOnce("data-g"+g+".js").then(function(){
  if(!MANHAJ_LOADED.data[g]){delete SCRIPT_P["data-g"+g+".js"];throw new Error("empty:data-g"+g)}});
}
function loadIXBook(id){ /* تفاعلات صفحات كتاب واحد */
 if(!BOOKS[id]||MANHAJ_LOADED.ix[id])return Promise.resolve();
 return loadScriptOnce("ix-"+id+".js").then(function(){
  if(!MANHAJ_LOADED.ix[id]){delete SCRIPT_P["ix-"+id+".js"];throw new Error("empty:ix-"+id)}});
}
/* ================= تدفئة كاش صف الطالب (مرحلة ٦: أول فتح دون نت) =================
   بعد عرض الرئيسية وخمول المتصفح ننزّل بهدوء أجزاء صف الطالب الحالي فقط،
   عبر fetch من نفس الأصل فيخزّنها sw.js في كاش البيانات runtime — بلا تنفيذ
   أو تحليل JS وبلا مسّ التحميل الأولي، فيعمل أول فتح لأي قسم من صفّه دون نت
   لا ما سبق فتحه فقط. ضوابط: لا تدفئة مع save-data أو اتصال 2g، ولا بلا SW
   متحكّم (وإلا لا كاش يضمن دون نت)، ولا أثناء قراءة/اختبار (تتوقف عند مغادرة
   الرئيسية وتستأنف عند العودة)، وتنزيل متسلسل بأولوية منخفضة، وفحص كاش قبل
   أي شبكة. الفشل صامت: القسم غير المدفَّأ يعرض خطأه العربي المعتاد دون نت،
   وتُعاد المحاولة في زيارة رئيسية لاحقة. لا تتبع ولا خدمة خارجية. */
var WARM_RUNNING=0,WARM_DONE={};
function warmAllowed(){
 if(!navigator.onLine)return false;
 var c=navigator.connection;
 if(c&&(c.saveData||/(^|-)2g$/.test(c.effectiveType||"")))return false;
 if(!("serviceWorker"in navigator)||!navigator.serviceWorker.controller)return false;
 return ("caches"in window)&&typeof fetch==="function";
}
function warmList(g){
 /* data-g+catalog أولاً: عادة في الكاش من الرئيسية (صفر شبكة)، ويُفحصان
    احتياطاً لأول زيارة جلبتهما قبل سيطرة SW فلم يدخلا كاش البيانات */
 var list=[],bks=booksOf(g),cur=bks.filter(function(b){return b.id===S.pb})[0]||bks[0];
 if(g>=5)list.push("data-g"+g+".js");
 list.push("catalog.js");
 if(cur&&!MANHAJ_LOADED.ix[cur.id])list.push("ix-"+cur.id+".js");
 if(INTER_GRADES.indexOf(g)>-1&&!MANHAJ_LOADED.inter[g])list.push("inter-g"+g+".js");
 bks.forEach(function(b){if((!cur||b.id!==cur.id)&&!MANHAJ_LOADED.ix[b.id])list.push("ix-"+b.id+".js")});
 list.push("assess.js","examdoc.js","exam.js","student-tools.js","offline.js","offline-sizes.js","i3d.js","i3d.css","ibook-essay.js","ibook-essay-ui.js","ibook-essay.css","pastpapers.js","pastpapers.css","outcomes-national.js","national-exams-ui.js","national-exams-ui.css","book-status.js");
 list.push("essay-g"+g+".js");
 if(g>=5)list.push("manual.js");
 return list;
}
function scheduleWarm(g){
 g=+g;if(!GN[g]||WARM_RUNNING||WARM_DONE[g])return;
 if(window.requestIdleCallback)requestIdleCallback(function(){warmGrade(g)},{timeout:4000});
 else setTimeout(function(){warmGrade(g)},1500);
}
async function warmGrade(g){
 if(WARM_RUNNING||WARM_DONE[g]||S.g!==g||!warmAllowed())return;
 WARM_RUNNING=1;
 try{
  var list=warmList(g),failed=0;
  for(var i=0;i<list.length;i++){
   if(S.g!==g||document.hidden||(location.hash&&location.hash!=="#/home"))return; /* لا منافسة لقراءة/اختبار */
   if(!warmAllowed())return;
   try{
    if(await caches.match(list[i]))continue; /* محفوظ أصلاً: صفر شبكة */
    var r=await fetch(list[i],{priority:"low"});
    if(r&&r.ok)await r.blob(); /* إتمام الجسم حتى يستقر نسخ SW في الكاش */
    else failed++;
   }catch(e){failed++}
  }
  if(!failed)WARM_DONE[g]=1;
 }finally{WARM_RUNNING=0}
}
window.addEventListener("online",function(){if(S.g&&(!location.hash||location.hash==="#/home"))scheduleWarm(S.g)});
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible"&&S.g&&(!location.hash||location.hash==="#/home"))scheduleWarm(S.g)});


/* ================= وحدات المرحلة السابعة (كسولة التحميل) ================= */
window.REPORT_ROUTE="#/report";
var EXAM_P=null;
function loadExam(){
 if(window.vFull&&window.vReport)return Promise.resolve();
 if(EXAM_P)return EXAM_P;
 EXAM_P=loadScriptOnce("examdoc.js").then(function(){return loadScriptOnce("exam.js")})
  .then(function(){if(!window.vFull)throw new Error("exam-empty")})
  .catch(function(e){EXAM_P=null;throw e});
 return EXAM_P;
}
var ST_P=null;
function loadStudentTools(){
 if(window.ST)return Promise.resolve(window.ST);
 if(ST_P)return ST_P;
 ST_P=loadScriptOnce("student-tools.js").then(function(){return window.ST},
  function(e){ST_P=null;throw e});
 return ST_P;
}
function fillStudentToolsHome(g){
 var fill=function(){var w=$("#sthome");if(w&&window.ST)w.innerHTML=ST.homeHTML(g)};
 if(window.ST)fill();
 else if(window.requestIdleCallback)requestIdleCallback(function(){loadStudentTools().then(fill).catch(function(){})},{timeout:4000});
 else setTimeout(function(){loadStudentTools().then(fill).catch(function(){})},1200);
}
var OFF_P=null,OFF_BAR_TRIED=false;
function loadOffline(){
 if(window.offCard)return Promise.resolve();
 if(OFF_P)return OFF_P;
 OFF_P=Promise.all([loadScriptOnce("offline-sizes.js"),loadScriptOnce("offline.js")])
  .catch(function(e){OFF_P=null;throw e});
 return OFF_P;
}
function loadOfflineCard(){
 if(!S.g)return;
 loadOffline().then(function(){if(window.offCard)offCard()})
  .catch(function(){var w=$("#offcard");if(w)w.innerHTML='<div class="card" style="margin-top:16px">تعذّر تحميل بطاقة العمل دون نت. ما حفظته من قبل يعمل دون نت، وحمّل صفك عند توفر الاتصال.</div>'});
}
function scheduleOfflineBar(){
 if(OFF_BAR_TRIED||window.offCard)return;OFF_BAR_TRIED=true;
 var go=function(){loadOffline().catch(function(){})};
 if(window.requestIdleCallback)requestIdleCallback(go,{timeout:5000});else setTimeout(go,2000);
}
function loadCssOnce(href){
 if(document.querySelector('link[href="'+href+'"]'))return;
 var css=document.createElement("link");css.rel="stylesheet";css.href=href;
 document.head.appendChild(css);
}
var I3D_P=null;
function loadI3D(){
 if(window.I3D)return Promise.resolve(window.I3D);
 if(I3D_P)return I3D_P;
 loadCssOnce("i3d.css");
 I3D_P=loadScriptOnce("i3d.js").then(function(){return window.I3D},
  function(e){I3D_P=null;throw e});
 return I3D_P;
}
var PP_P=null;
var NX_P=null;
function loadNational(){
 if(window.NX&&window.OUTCOMES_NATIONAL)return Promise.resolve(window.NX);
 if(NX_P)return NX_P;
 loadCssOnce("national-exams-ui.css");
 NX_P=loadScriptOnce("outcomes-national.js").then(function(){return loadScriptOnce("national-exams-ui.js")})
  .then(function(){return window.NX},function(e){NX_P=null;throw e});
 return NX_P;
}
function vNational(g){
 if(!GN[g])g=S.g||7;
 frame(crumb([["الصف "+GN[g],"#/g/"+g],["الاختبارات الوطنية ومخرجات التعلم"]])+
  '<div id="nxbody"><div class="card empty" role="status" aria-live="polite">جارٍ تحميل بيانات الاختبارات الوطنية…<div class="skel" style="margin-top:14px"></div></div></div>');
 var target=location.hash;
 loadNational().then(function(nx){
  var w=$("#nxbody");if(!w||location.hash!==target)return;
  w.innerHTML=nx.html(g);
 }).catch(function(){
  var w=$("#nxbody");if(!w||location.hash!==target)return;
  w.innerHTML='<div class="card empty" role="alert"><b>تعذّر تحميل هذا القسم.</b><p class="sub">تأكد من الاتصال ثم أعد المحاولة؛ ما فتحته من قبل يعمل بدون نت.</p><div class="row"><button class="btn" onclick="route()">إعادة المحاولة</button><a class="btn ghost" href="#/home">العودة للرئيسية</a></div></div>';
 });
}
function loadPastPapers(){
 if(window.PP)return Promise.resolve(window.PP);
 if(PP_P)return PP_P;
 loadCssOnce("pastpapers.css");
 PP_P=loadScriptOnce("pastpapers.js").then(function(){return window.PP},function(e){PP_P=null;throw e});
 return PP_P;
}
var IBE_P=null;
function loadIBookEssay(){
 if(window.IBookEssayUI&&window.IBookEssay)return Promise.resolve();
 if(IBE_P)return IBE_P;
 loadCssOnce("ibook-essay.css");
 IBE_P=loadScriptOnce("ibook-essay.js")
  .then(function(){return loadScriptOnce("manual.js")})
  .then(function(){if(window.IBookEssay&&window.IBOOK_ESSAY_MANUAL)IBookEssay.registerManual(window.IBOOK_ESSAY_MANUAL);return loadScriptOnce("ibook-essay-ui.js")})
  .catch(function(e){IBE_P=null;throw e});
 return IBE_P;
}
function vExplore(g){
 if(!GN[g])g=S.g||5;
 var solids=[["cube","المكعب"],["cuboid","متوازي المستطيلات"],["cylinder","الأسطوانة"],["cone","المخروط"],["sphere","الكرة"],["pyramid","الهرم الرباعي"]];
 frame(crumb([["الصف "+GN[g],"#/g/"+g],["خرائط ومجسّمات 3D"]])+
 '<h2 class="pt">خرائط ومجسّمات 3D</h2><p class="sub">خرائط الكتاب المدرسي نفسها تكبّرها بيدك، ومجسّمات هندسية تديرها بيدك، مع أسئلة بتصحيح فوري. تعمل دون نت بعد تحميل صفك.</p>'+
 '<div class="sec">الخرائط التفاعلية</div><div class="row"><button class="btn sm" onclick="mountI3DMap(\'oman\')">خريطة سلطنة عُمان</button><button class="btn ghost sm" onclick="mountI3DMap(\'arab\')">خريطة الوطن العربي</button></div><div id="i3dmap" style="margin-top:12px"><div class="skel"></div></div>'+
 '<div class="sec">المجسّمات الهندسية</div><div class="row">'+solids.map(function(s){return'<button class="btn ghost sm" onclick="mountI3DSolid(\''+s[0]+'\')">'+s[1]+'</button>'}).join("")+'</div><div id="i3dsolid" style="margin-top:12px"><div class="skel"></div></div>');
 mountI3DMap("oman");mountI3DSolid("cube");
}
function mountI3DMap(id){
 var w=$("#i3dmap");if(!w)return;w.innerHTML='<div class="skel"></div>';
 loadI3D().then(function(){var el=$("#i3dmap");if(el)I3D.mountMap(el,id,{})})
  .catch(function(){var el=$("#i3dmap");if(el)el.innerHTML='<div class="card empty">تعذّر تحميل الخريطة. تأكد من الاتصال ثم أعد المحاولة.</div>'});
}
function mountI3DSolid(type){
 var w=$("#i3dsolid");if(!w)return;w.innerHTML='<div class="skel"></div>';
 loadI3D().then(function(){var el=$("#i3dsolid");if(el)I3D.mountSolid(el,type,{})})
  .catch(function(){var el=$("#i3dsolid");if(el)el.innerHTML='<div class="card empty">تعذّر تحميل المجسّم. تأكد من الاتصال ثم أعد المحاولة.</div>'});
}

var ROUTE_TOKEN=0;
function routeNeeds(h){
 /* ما يحتاجه كل مسار قبل عرضه، حتى لا يعرض أي عرض بيانات ناقصة بصمت.
    المسارات غير المذكورة تعمل بالنواة وحدها أو تحمّل داخلها (catalog/assess/inter). */
 var k=h[0]||"home",g=parseInt(h[1],10),need=[];
 function dg(x){if(x>=5&&x<=12&&!MANHAJ_LOADED.data[x])need.push(loadGradeData(x))}
 if(k==="home")dg(S.g);
 else if(k==="g")dg(g);
 else if(k==="books")dg(g);
 else if(k==="read"){var b=BOOKS[h[1]];if(b){dg(b.g);if(!MANHAJ_LOADED.ix[b.id])need.push(loadIXBook(b.id));need.push(loadIBookEssay().catch(function(){return null}))}else dg(S.g)}
 else if(k==="lib"||k==="notes"||k==="exam"||k==="quiz"||k==="play"||k==="game"||k==="smart")dg(g);
 else if(k==="ibook"&&!h[2])dg(g); /* بلا مادة يرجع لقائمة الكتب */
 else if(k==="spec"&&!D.spec[h[1]])dg(S.g); /* مواصفة غير صالحة ترجع للرئيسية */
 else if(k==="me"){GRADES.forEach(function(x){if(x>=5&&(x===S.g||(S.ok[x]||[]).length||S.hist.some(function(y){return y.g===x})))dg(x)})}
 else if(k==="full")dg(g);
 else if(k==="report"||k==="explore"){}
 else if(k==="tools"||k==="plan"||k==="hw"||k==="grades")need.push(loadStudentTools());
 else if(k==="past"||k==="portfolio"||k==="templates")need.push(loadPastPapers());
 else if(k==="national")need.push(loadNational());
 else if(["pick","moe","pdf","zw","zwi","doc","subject","ibook","assess","spec"].indexOf(k)<0)dg(S.g); /* مسار مجهول = الرئيسية */
 return need;
}
function route(){
 var token=++ROUTE_TOKEN,hash=location.hash;
 clearInterval(QT);document.body.style.overflow="";
 var h=(hash||"#/home").replace(/^#\/?/,"").split("/").map(decodeURIComponent);
 var need;
 try{need=routeNeeds(h)}catch(e){need=[]}
 if(!need.length)return routeNow();
 var shown=false,tm=null;
 function showLoad(){if(shown||token!==ROUTE_TOKEN||location.hash!==hash)return;shown=true;
  frame('<div class="card empty" role="status" aria-live="polite"><b>جارٍ تحميل محتوى صفك…</b><div class="skel" style="margin-top:14px"></div><div class="skel"></div><p class="sub" style="margin:10px 0 0">لحظات ويصلك المحتوى. ما فتحته من قبل يعمل أيضاً بدون إنترنت.</p></div>')}
 if(!app.innerHTML.trim())showLoad();else tm=setTimeout(showLoad,250);
 Promise.all(need).then(function(){
  if(tm)clearTimeout(tm);
  if(token===ROUTE_TOKEN&&location.hash===hash)routeNow();
 }).catch(function(){
  if(tm)clearTimeout(tm);
  if(token!==ROUTE_TOKEN||location.hash!==hash)return;
  frame('<div class="card empty" role="alert"><b>تعذّر تحميل محتوى هذا القسم.</b><p class="sub" style="margin:8px 0 0">تأكد من الاتصال بالإنترنت ثم أعد المحاولة. تقدّمك محفوظ، وما سبق أن فتحته يعمل بدون نت.</p><div class="row" style="justify-content:center;margin-top:14px"><button class="btn" onclick="route()">إعادة المحاولة</button><a class="btn ghost" href="#/home">العودة للرئيسية</a></div></div>');
 });
}

/* ================= التوجيه ================= */
function routeNow(){
 clearInterval(QT);
 var inRd=!!$("#rdw");
 var h=(location.hash||"#/home").replace(/^#\/?/,"").split("/").map(decodeURIComponent);
 var k=h[0]||"home";
 document.body.style.overflow="";
 closeSheet();
 try{
  if(k!=="moe")AB_FAV_ONCE=false; /* علم المفضلة لا يعيش إلا لتنقّل واحد مباشر لكتب كل المواد */
  if(k!=="read")RD={};
  var g=parseInt(h[1],10);
  if(GN[g]&&k!=="g"&&S.g!==g&&k!=="spec"&&k!=="national"&&k!=="zw"&&k!=="zwi"){S.g=g;save()}
  if(k==="home")vHome();
  else if(k==="pick")vPick();
  else if(k==="g")vGrade(g);
  else if(k==="books")vBooks(g);
  else if(k==="read")vRead(h[1],h[2]);
  else if(k==="lib")vLib(g);
  else if(k==="moe")vAllBooks(g||S.g||5);
  else if(k==="pdf")vPdf(h.slice(1).join("/"));
  else if(k==="stats")vStats();
  else if(k==="zw")vZw("ar/zawity/"+(parseInt(h[1],10)||0)+(h[2]==="page"&&parseInt(h[3],10)?"/page/"+parseInt(h[3],10):""),false);
  else if(k==="doc")vDoc(h[1]||"");
  else if(k==="zwi")vZw("ar/zawity/"+(parseInt(h[1],10)||0)+"/show/"+(parseInt(h[2],10)||0),true);
  else if(k==="subject")vSubject(g||S.g||5,h[2]||"");
  else if(k==="ibook")vIBook(g||S.g||5,h[2]||"");
  else if(k==="notes")vNotes(g);
  else if(k==="spec")vSpec(h[1]);
  else if(k==="assess")vAssess(g||S.g||5);
  else if(k==="exam")vExam(g);
  else if(k==="quiz")vQuiz(g,h[2],h[3]);
  else if(k==="play")vPlay(g);
  else if(k==="game")vGame(g,h[2]);
  else if(k==="smart")vSmart(g);
  else if(k==="full"||k==="report"){
   var target=location.hash;
   frame('<div class="card empty" role="status">جارٍ تجهيز الاختبار الكامل…<div class="skel" style="margin-top:14px"></div></div>');
   loadExam().then(function(){if(location.hash!==target)return;if(k==="full")vFull(g,h[2]||"");else vReport()})
   .catch(function(){if(location.hash!==target)return;frame('<div class="card empty" role="alert">تعذّر تحميل الاختبار الكامل. تأكد من الاتصال ثم أعد المحاولة.<div class="row" style="justify-content:center;margin-top:14px"><button class="btn" onclick="route()">إعادة المحاولة</button><a class="btn ghost" href="#/home">العودة للرئيسية</a></div></div>')});
  }
  else if(k==="tools")ST.vTools(g||S.g||5);
  else if(k==="plan")ST.vPlan(g||S.g||5);
  else if(k==="hw")ST.vHw(g||S.g||5);
  else if(k==="grades")ST.vGrades(g||S.g||5);
  else if(k==="explore")vExplore(g||S.g||5);
  else if(k==="past")PP.vPast(g||S.g||9);
  else if(k==="national")vNational(g||S.g||7);
  else if(k==="portfolio")PP.vPortfolio(g||S.g||5);
  else if(k==="templates")PP.vTemplates(g||S.g||5,h[2]||"");
  else if(k==="me")vMe();
  else vHome();
 }catch(e){console.error(e);frame('<div class="card empty">حدث خطأ غير متوقع.<br><a class="btn" href="#/home" style="margin-top:12px">العودة للرئيسية</a></div>')}
}
window.addEventListener("hashchange",route);
route();
if("serviceWorker"in navigator&&location.protocol.indexOf("http")===0){window.addEventListener("load",function(){var had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener("controllerchange",function(){if(!had||document.querySelector(".updb"))return;var d=document.createElement("div");d.className="updb";d.setAttribute("role","status");d.innerHTML="<span>وصل تحديث جديد لمنهج. حدّث متى ما ناسبك — تقدّمك محفوظ.</span><span class=\"sp\"></span>";var b=document.createElement("button");b.className="btn sm gold";b.textContent="تحديث الآن";b.onclick=function(){location.reload()};var x=document.createElement("button");x.className="btn sm ghost";x.textContent="لاحقاً";x.onclick=function(){d.remove()};d.appendChild(b);d.appendChild(x);document.body.appendChild(d)});navigator.serviceWorker.register("sw.js").then(function(r){r.update();document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible")r.update()})}).catch(function(){})})}

/* ===== عدّاد المستخدمين (للمعلم فقط): الرابط #/stats. كل فتحة للتطبيق تُعدّ بلا أي بيانات شخصية ===== */
(function(){try{if(location.protocol.indexOf("http")!==0)return;var d=new Date(Date.now()+144e5).toISOString().slice(0,10),f=0,n=0,i=0,st=(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true;try{var L=localStorage;if(L.getItem("mj_seen_day")!==d){L.setItem("mj_seen_day",d);f=1}if(!L.getItem("mj_dev")){L.setItem("mj_dev","1");n=1}if(st&&!L.getItem("mj_inst")){L.setItem("mj_inst","1");i=1}}catch(e){}
 fetch("/api/stats",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({a:"hit",f:f,n:n,i:i}),keepalive:true}).catch(function(){})}catch(e){}})();
function vStats(){
 var key="";try{key=localStorage.getItem("mj_stats_key")||""}catch(e){}
 frame('<div class="card"><h2 style="margin:0 0 6px">عدّاد مستخدمي التطبيق</h2><p class="sub" style="margin:0 0 12px">للمعلم فقط، ويفتح على جهازه وحده. الأرقام بلا أسماء ولا بيانات شخصية، وتبدأ من ٢٣ ديسمبر ٢٠٢٦.</p><div id="sto"></div></div>');
 var out=$("#sto");
 function cell(t,o){return '<div class="card" style="margin:0;padding:12px;text-align:center"><div class="sub">'+t+'</div><div style="font-size:28px;font-weight:800">'+AR(o.visitors)+'</div><div class="sub">زائر · '+AR(o.pageviews)+' فتحة</div></div>'}
 function big(t,v,u){return '<div class="card" style="margin:0;padding:14px;text-align:center"><div class="sub">'+t+'</div><div style="font-size:34px;font-weight:800">'+AR(v||0)+'</div><div class="sub">'+u+'</div></div>'}
 function call(o){return fetch("/api/stats",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(o),cache:"no-store"}).then(function(r){return r.json().then(function(j){return {s:r.status,j:j}})})}
 function claim(){out.innerHTML='<p>هذا الجهاز غير مسجّل بعد. سجّله ليصير العدّاد يفتح عليه وحده، وبعدها لا يقدر أي جهاز آخر يسجّل.</p><button class="btn" id="stc">سجّل هذا الجهاز</button>';
  $("#stc").onclick=function(){out.textContent="جارٍ التسجيل…";call({a:"claim"}).then(function(x){if(x.s===200&&x.j.key){try{localStorage.setItem("mj_stats_key",x.j.key)}catch(e){}key=x.j.key;show()}else out.textContent="العدّاد مسجّل على جهاز آخر."}).catch(function(){out.textContent="لا يوجد اتصال بالإنترنت."})}}
 function show(){out.textContent="جارٍ الجلب…";call({a:"read",key:key}).then(function(x){
   if(x.s===409)return claim();
   if(x.s===403){out.textContent="العدّاد مسجّل على جهاز آخر، ويفتح هناك فقط.";return}
   if(x.s!==200){out.textContent="تعذّر جلب الأرقام الآن، جرّب بعد قليل.";return}
   var j=x.j;out.innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">'+big("نزّلوا التطبيق",j.inst,"جهاز فتحه كتطبيق مثبّت")+big("كل المستخدمين",j.dev,"جهاز مختلف فتحه")+'</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'+cell("اليوم",j.today)+cell("آخر ٧ أيام",j.week)+cell("آخر ٣٠ يومًا",j.month)+cell("منذ البداية",j.all)+'</div><p class="sub" style="margin:10px 0 0">«نزّلوا التطبيق» و«كل المستخدمين»: كل جهاز يُحسب مرة وحدة، وبدأ عدّها من ٢٧ ديسمبر، فاللي نزّل التطبيق قبلها يُحسب أول ما يفتحه من جديد. «زائر» = جهاز مختلف في اليوم، و«فتحة» = كل مرة يُفتح فيها التطبيق. الأرقام تقريبية وتتأخر حتى ١٠ دقائق.</p>';
  }).catch(function(){out.textContent="لا يوجد اتصال بالإنترنت."})}
 show();
}
