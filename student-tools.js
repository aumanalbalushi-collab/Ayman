if(!window.arN){window.arN=function(n,w){var F={"درجة":["درجة واحدة","درجتان","درجات","درجة"],"دقيقة":["دقيقة واحدة","دقيقتان","دقائق","دقيقة"],"كتاب":["كتاب واحد","كتابان","كتب","كتاباً"],"سؤال":["سؤال واحد","سؤالان","أسئلة","سؤالاً"],"ملف":["ملف واحد","ملفان","ملفات","ملفاً"]};w=w==="ملفاً"?"ملف":w;w=w==="سؤالاً"||w==="أسئلة"?"سؤال":w;var f=F[w],x=Number(n),d=function(v){return String(v).replace(/\d/g,function(c){return "٠١٢٣٤٥٦٧٨٩"[c]}).replace(".","٫")};if(!f||isNaN(x))return d(n)+" "+w;if(x!==Math.floor(x))return d(x)+" "+f[3];if(x===1)return f[0];if(x===2)return f[1];var r=x%100;return d(x)+" "+(r>=3&&r<=10?f[2]:f[3])}}
/* ============================================================
   منهج — أدوات الطالب المحلية (المرحلة السابعة)
   «خطتي» · «واجباتي ومشاريعي» · «درجاتي وتقريري» (حاسبة الدرجات)
   ------------------------------------------------------------
   - تُحمَّل كسولاً فقط عند فتح مساراتها (loadScriptOnce في app.js)،
     فلا تثقل التحميل الأولي، ويخزّنها sw.js لتعمل دون اتصال.
   - كل البيانات في localStorage داخل حالة التطبيق S.st فقط.
     لا حسابات، لا تتبع، لا شبكة إطلاقاً في هذه الوحدة
     (لا fetch/XHR/beacon) — بيانات الطالب لا تغادر جهازه.
   - جداول الدرجات من assess.js (وثائق تقويم الوزارة) عبر
     loadAssess()/assessFor() الموجودتين في app.js؛ لا أرقام مخترعة:
     حيث لا جدول موثق لصف/مادة، وضع «مكوناتي» اليدوي بنص صريح.
   - قوالب المشاريع/ملف الإنجاز/العملي/الشفهي قوالب تنظيمية عامة
     مستوحاة من أدوات التقويم المذكورة في الوثائق، وليست نصوصاً
     رسمية؛ تعليمات معلم الطالب هي المرجع دائماً (يظهر في الواجهة).
   - التنبيه داخل التطبيق عند فتحه فقط (شريط في الرئيسية/الأدوات).
     لا وعد بإشعارات خارج التطبيق: ذلك يحتاج خادم دفع/حساباً،
     وهو خارج معيار «محلي دون حسابات».
   المنطق النقي (تواريخ/حاسبة/متتبع/خطة) قابل للاختبار في Node:
   test-student-tools.js — الواجهة تعمل فقط في المتصفح.
   ============================================================ */
"use strict";
var ST = (function () {

/* ================= منطق نقي (يُختبر آلياً) ================= */
var DAY = 86400000;
function pad(n){return (n<10?"0":"")+n}
function fmtDate(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function todayStr(now){return fmtDate(now||new Date())}
function parseDate(s){ /* YYYY-MM-DD -> Date محلي ظهراً (تفادي حدود المنطقة الزمنية) */
  var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||""));
  if(!m)return null;
  var d=new Date(+m[1],+m[2]-1,+m[3],12,0,0);
  return (d.getFullYear()===+m[1]&&d.getMonth()===+m[2]-1&&d.getDate()===+m[3])?d:null;
}
function addDays(s,n){var d=parseDate(s);if(!d)return s;d.setDate(d.getDate()+n);return fmtDate(d)}
function diffDays(a,b){var x=parseDate(a),y=parseDate(b);if(!x||!y)return null;return Math.round((y-x)/DAY)}
/* أسبوع المدرسة يبدأ الأحد */
function weekStart(s){var d=parseDate(s);if(!d)return s;return addDays(s,-d.getDay())}
function inWeek(dateStr,refStr){var w=weekStart(refStr);return dateStr>=w&&dateStr<=addDays(w,6)}
function parseNum(v){ /* يقبل ١٢٫٥ و 12.5 و 12,5 */
  if(v==null||v==="")return null;
  var s=String(v).replace(/[٠-٩]/g,function(c){return "٠١٢٣٤٥٦٧٨٩".indexOf(c)})
    .replace(/[۰-۹]/g,function(c){return "۰۱۲۳۴۵۶۷۸۹".indexOf(c)})
    .replace(/[٫,]/g,".").replace(/[^0-9.\-]/g,"");
  var n=parseFloat(s);return isFinite(n)?n:null;
}
function clamp(n,lo,hi){return Math.max(lo,Math.min(hi,n))}
function round1(n){return Math.round(n*10)/10}
function uid(){return "x"+Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function clean(s,max){return String(s==null?"":s).replace(/\s+/g," ").trim().slice(0,max||160)}

/* ---- حالة أدوات الطالب داخل S.st (ترحيل متسامح، بلا كسر القائم) ---- */
function emptyState(){return {v:1,
  plan:{sessions:[],goals:[],weeklyMins:150},
  hw:[], grades:{}, sem:1};}
function sanitizeState(raw){
  var st=emptyState();
  if(!raw||typeof raw!=="object")return st;
  var p=(raw.plan&&typeof raw.plan==="object")?raw.plan:{};
  st.plan.weeklyMins=clamp(parseNum(p.weeklyMins)||150,15,3000);
  st.plan.sessions=(Array.isArray(p.sessions)?p.sessions:[]).slice(-400).map(function(x){
    if(!x||typeof x!=="object"||!parseDate(x.date))return null;
    return {id:clean(x.id,40)||uid(),subj:clean(x.subj,60),title:clean(x.title,140),
      date:x.date,time:/^\d{2}:\d{2}$/.test(x.time||"")?x.time:"",
      mins:clamp(parseNum(x.mins)||25,5,480),done:!!x.done,review:!!x.review};
  }).filter(Boolean);
  st.plan.goals=(Array.isArray(p.goals)?p.goals:[]).slice(-60).map(function(x){
    if(!x||typeof x!=="object"||!clean(x.text,140))return null;
    return {id:clean(x.id,40)||uid(),text:clean(x.text,140),
      week:parseDate(x.week)?x.week:weekStart(todayStr()),done:!!x.done};
  }).filter(Boolean);
  st.hw=(Array.isArray(raw.hw)?raw.hw:[]).slice(-400).map(function(x){
    if(!x||typeof x!=="object"||!clean(x.title,160))return null;
    var chk={};
    if(x.check&&typeof x.check==="object")Object.keys(x.check).slice(0,40).forEach(function(k){chk[clean(k,120)]=!!x.check[k]});
    return {id:clean(x.id,40)||uid(),subj:clean(x.subj,60),title:clean(x.title,160),
      type:HW_TYPES.indexOf(x.type)>-1?x.type:"واجب منزلي",
      due:parseDate(x.due)?x.due:"",status:HW_STATUS.indexOf(x.status)>-1?x.status:"لم يبدأ",
      notes:clean(x.notes,500),template:TEMPLATES[x.template]?x.template:"",check:chk};
  }).filter(Boolean);
  if(raw.grades&&typeof raw.grades==="object"){
    Object.keys(raw.grades).slice(0,120).forEach(function(k){
      var r=raw.grades[k];if(!r||typeof r!=="object")return;
      var scores={};
      if(r.scores&&typeof r.scores==="object")Object.keys(r.scores).slice(0,30).forEach(function(n){
        var v=parseNum(r.scores[n]);if(v!=null)scores[clean(n,160)]=clamp(v,0,1000);});
      var custom=(Array.isArray(r.custom)?r.custom:[]).slice(0,20).map(function(c){
        if(!c||!clean(c.name,120))return null;
        return {name:clean(c.name,120),max:clamp(parseNum(c.max)||0,0,1000)};
      }).filter(Boolean);
      st.grades[clean(k,120)]={target:clamp(parseNum(r.target)==null?90:parseNum(r.target),0,100),
        scores:scores,custom:custom,mode:r.mode==="custom"?"custom":"doc"};
    });
  }
  st.sem=(raw.sem===2)?2:1;
  return st;
}

/* ---- «خطتي»: جلسات، مراجعة متباعدة، تقدم أسبوعي، سلسلة أيام ---- */
function spacedReviewDates(fromStr){return [1,3,7,14].map(function(n){return addDays(fromStr,n)})}
function makeSessions(o){ /* o:{subj,title,date,time,mins,repeatWeeks,spaced} -> جلسات جديدة */
  var out=[],base={subj:clean(o.subj,60),title:clean(o.title,140),time:o.time||"",
    mins:clamp(parseNum(o.mins)||25,5,480),done:false};
  if(!base.title||!parseDate(o.date))return out;
  out.push(Object.assign({},base,{id:uid(),date:o.date,review:false}));
  var w=clamp(parseNum(o.repeatWeeks)||0,0,12);
  for(var i=1;i<=w;i++)out.push(Object.assign({},base,{id:uid(),date:addDays(o.date,7*i),review:false}));
  if(o.spaced)spacedReviewDates(o.date).forEach(function(d){
    out.push(Object.assign({},base,{id:uid(),date:d,review:true,
      title:"مراجعة: "+base.title}));});
  return out;
}
function planStats(sessions,refStr){
  var t=refStr||todayStr(),wk=sessions.filter(function(s){return inWeek(s.date,t)});
  var doneWk=wk.filter(function(s){return s.done});
  var days={};sessions.forEach(function(s){if(s.done)days[s.date]=1});
  var streak=0,cur=days[t]?t:addDays(t,-1);
  while(days[cur]){streak++;cur=addDays(cur,-1)}
  return {today:sessions.filter(function(s){return s.date===t}),
    todayDone:sessions.filter(function(s){return s.date===t&&s.done}).length,
    overdue:sessions.filter(function(s){return s.date<t&&!s.done}),
    upcoming:sessions.filter(function(s){return s.date>t&&!s.done})
      .sort(function(a,b){return a.date<b.date?-1:1}),
    weekTotal:wk.length,weekDone:doneWk.length,
    weekMins:doneWk.reduce(function(a,s){return a+s.mins},0),
    weekPlannedMins:wk.reduce(function(a,s){return a+s.mins},0),
    streak:streak};
}

/* ---- «واجباتي ومشاريعي»: أنواع، حالات، فرز، قوالب تحقق ---- */
var HW_TYPES=["واجب منزلي","نشاط","سؤال قصير","اختبار قصير","مشروع","تقرير",
  "ملف إنجاز","عملي / استقصاء","عرض شفوي","تحدّث","استماع","أخرى"];
var HW_STATUS=["لم يبدأ","جارٍ","أنجزت","سلّمت"];
function hwDone(x){return x.status==="أنجزت"||x.status==="سلّمت"}
function hwSort(list,refStr){ /* المتأخر أولاً، ثم الأقرب موعداً، والمنجز أخيراً */
  var t=refStr||todayStr();
  return list.slice().sort(function(a,b){
    var da=hwDone(a)?1:0,db=hwDone(b)?1:0;if(da!==db)return da-db;
    var oa=(a.due&&a.due<t)?0:1,ob=(b.due&&b.due<t)?0:1;if(oa!==ob)return oa-ob;
    if(a.due&&b.due)return a.due<b.due?-1:a.due>b.due?1:0;
    return a.due?-1:b.due?1:0;});
}
function hwFilter(list,f,refStr){
  var t=refStr||todayStr();
  if(f==="open")return list.filter(function(x){return !hwDone(x)});
  if(f==="overdue")return list.filter(function(x){return !hwDone(x)&&x.due&&x.due<t});
  if(f==="week")return list.filter(function(x){return !hwDone(x)&&x.due&&x.due>=t&&x.due<=addDays(t,7)});
  if(f==="done")return list.filter(hwDone);
  return list.slice();
}
/* قوالب تنظيمية عامة — ليست نصوصاً رسمية (انظر التنبيه في الواجهة) */
var TEMPLATES={
 project:{label:"قالب مشروع",items:["فهم المطلوب من المعلم وكتابة الهدف","جمع المعلومات من مصادر موثوقة وتدوينها","تنظيم العمل: مقدمة، عناصر رئيسة، خاتمة","إعداد الوسائل أو النموذج إن طُلب","مراجعة اللغة والترتيب قبل التسليم","الاستعداد لعرض المشروع والإجابة عن الأسئلة"]},
 report:{label:"قالب تقرير",items:["عنوان واضح وبياناتي (الاسم، الصف، المادة)","مقدمة: موضوع التقرير وهدفه","العناصر الرئيسة مرتبة بعناوين فرعية","أدلة أو أمثلة من الكتاب أو الواقع","خاتمة: أهم ما توصلت إليه","ذكر المصادر التي رجعت إليها"]},
 portfolio:{label:"قالب ملف إنجاز",items:["صفحة غلاف: الاسم، الصف، المادة، الفصل","فهرس بمحتويات الملف","أهدافي في هذه المادة","أعمال مختارة تُظهر تقدّمي (واجبات، أنشطة، مشاريع)","تأمل: ما تعلمته وما سأحسّنه","أدلة الإنجاز مرتبة بالتاريخ","تقييم ذاتي في نهاية الفصل"]},
 practical:{label:"قالب عملي / استقصاء",items:["سؤال الاستقصاء أو هدف النشاط","توقّعي أو فرضيتي قبل البدء","الأدوات والمواد وقواعد السلامة","خطوات التنفيذ بالترتيب","تسجيل الملاحظات والقياسات في جدول","الاستنتاج: هل وافق توقّعي؟ ولماذا؟"]},
 oral:{label:"قالب عرض شفوي",items:["تحضير النقاط الرئيسة بترتيب واضح","أمثلة أو وسيلة إيضاح مناسبة","التدرّب بصوت مسموع أكثر من مرة","ضبط الوقت المحدد للعرض","تواصل بصري وصوت واضح وهادئ","الاستعداد لأسئلة المعلم والزملاء"]},
 speaking:{label:"قالب تحدّث",items:["فهم موضوع التحدث والمطلوب فيه","جمع أفكار ومفردات مناسبة","ترتيب الأفكار: بداية، وسط، نهاية","التدرّب بصوت مسموع مع مؤقّت","نطق واضح وجمل كاملة","خاتمة تلخّص الفكرة"]},
 listening:{label:"قالب استماع",items:["قبل الاستماع: أتوقع الموضوع من العنوان","أثناء الاستماع: أدوّن الكلمات المفتاحية","أركّز على الفكرة العامة أولاً","أجيب عن الأسئلة مما سمعت لا مما أتوقع","بعد الاستماع: أراجع إجاباتي وأصحّح"]},
 homework:{label:"قالب واجب منزلي",items:["قراءة المطلوب وفهمه قبل الحل","حل الأسئلة بنفسي أولاً","مراجعة الإجابات والتأكد من الخطوات","كتابة بخط واضح وترتيب","وضع الواجب في الحقيبة قبل النوم"]}
};
function templateProgress(item){
  var t=TEMPLATES[item.template];if(!t)return null;
  var done=t.items.filter(function(k){return item.check&&item.check[k]}).length;
  return {done:done,total:t.items.length,pct:t.items.length?Math.round(done/t.items.length*100):0};
}

/* ---- «درجاتي»: حاسبة حسب جدول الوثيقة ---- */
var LEVELS=[[90,"ممتاز","أ"],[80,"جيد جداً","ب"],[65,"جيد","ج"],[50,"مقبول","د"],[0,"راسب","هـ"]];
function levelOf(total){
  if(total==null||!isFinite(total))return null;
  for(var i=0;i<LEVELS.length;i++)if(total>=LEVELS[i][0])
    return {name:LEVELS[i][1],letter:LEVELS[i][2],min:LEVELS[i][0]};
  return {name:"راسب",letter:"هـ",min:0};
}
function isFinalName(name){return /نهائي|نهاية الفصل|Semester Test|Final/i.test(String(name||""))}
/* components:[{name,max}] scores:{name:درجة} target:هدف من ١٠٠ (أو من المجموع)
   يعيد حساباً كاملاً وصادقاً: المُدخل، المتبقي، أقصى/أدنى ممكن،
   المتوقع بنفس نسبة المُدخل، والمطلوب في المتبقي لبلوغ الهدف. */
function gradeCalc(components,scores,target){
  var totalMax=0,earned=0,enteredMax=0,rows=[];
  (components||[]).forEach(function(c){
    var max=clamp(parseNum(c.max)||0,0,1000);totalMax+=max;
    var raw=scores?scores[c.name]:null,v=(raw==null||raw==="")?null:parseNum(raw);
    var entered=v!=null;
    var val=entered?clamp(v,0,max):null;
    if(entered){earned+=val;enteredMax+=max}
    rows.push({name:c.name,max:max,entered:entered,val:val,final:isFinalName(c.name)});
  });
  var remainingMax=round1(totalMax-enteredMax);
  var rate=enteredMax>0?earned/enteredMax:null;
  var tgt=(target==null?90:clamp(parseNum(target)||0,0,100));
  var targetPts=totalMax>0?tgt/100*totalMax:0;
  var need=round1(targetPts-earned);
  var status=!totalMax?"empty":need<=0?"reached":need>remainingMax+1e-9?"impossible":"possible";
  var fin=rows.filter(function(r){return r.final})[0]||null;
  var otherRemaining=fin?round1(remainingMax-(fin.entered?0:fin.max)):remainingMax;
  return {rows:rows,totalMax:round1(totalMax),earned:round1(earned),
    enteredMax:round1(enteredMax),remainingMax:remainingMax,
    continuousMax:round1(totalMax-(fin?fin.max:0)),
    finalMax:fin?fin.max:null,
    pctEntered:rate==null?null:round1(rate*100),
    projected:rate==null?null:round1(earned+rate*remainingMax),
    projectedPct:(rate==null||!totalMax)?null:round1((earned+rate*remainingMax)/totalMax*100),
    minPossible:round1(earned),maxPossible:round1(earned+remainingMax),
    complete:remainingMax<=0&&totalMax>0,
    finalTotal:(remainingMax<=0&&totalMax>0)?round1(earned):null,
    finalPct:(remainingMax<=0&&totalMax>0)?round1(earned/totalMax*100):null,
    target:tgt,targetPts:round1(targetPts),need:Math.max(0,need),
    needPctOfRemaining:remainingMax>0?round1(Math.max(0,need)/remainingMax*100):null,
    status:status,
    /* المطلوب في النهائي وحده لو أخذت كامل بقية المتبقي غير النهائي */
    needInFinalIfRestFull:(fin&&!fin.entered)?round1(Math.max(0,need-otherRemaining)):null,
    finalFeasible:(fin&&!fin.entered)?(Math.max(0,need-otherRemaining)<=fin.max+1e-9):null};
}
/* جدول وثيقة قد يجمع صفين في جدول واحد (إنجليزية ١١–١٢ في assess.js:
   صفوف موسومة Grade 11 وGrade 12 ومجموعها ٢٠٠). نأخذ صفوف صف الطالب
   فقط، والصفوف غير الموسومة بصف تبقى. بلا هذا تفسد الحاسبة بصمت. */
function docComponents(table,g){
  return (table||[]).map(function(x){return {name:x[0],max:x[1]}}).filter(function(c){
    var m=/(?:Grade|الصف)\s*(\d{1,2})/i.exec(c.name);
    return !m||+m[1]===+g;});
}
/* صفوف موسومة بمدى صفوف لا يشمل صف الطالب (إنجليزية ٥–١٠ موسومة (5-9)
   وتظهر للصف العاشر): ننبّه ولا نخفي. */
function labelMismatch(table,g){
  return (table||[]).some(function(x){
    var m=/\((\d{1,2})-(\d{1,2})\)/.exec(x[0]);
    return m&&(+g<+m[1]||+g>+m[2]);});
}
function whatIfFinal(components,scores,finalScore){
  var fin=(components||[]).filter(function(c){return isFinalName(c.name)})[0];
  if(!fin)return null;
  var s=Object.assign({},scores||{});s[fin.name]=clamp(parseNum(finalScore)||0,0,fin.max);
  var c=gradeCalc(components,s,0);
  return {total:c.earned,totalMax:c.totalMax,
    pct:c.totalMax?round1(c.earned/c.totalMax*100):null,
    stillRemaining:c.remainingMax};
}

/* ---- تنبيهات داخل التطبيق فقط ---- */
function reminders(st,refStr){
  var t=refStr||todayStr(),out=[];
  var od=hwFilter(st.hw,"overdue",t);
  if(od.length)out.push({kind:"hw-overdue",n:od.length,href:"#/hw",
    text:"عندك "+od.length+" من الواجبات/المشاريع فات موعدها ولم تُنجز بعد"});
  var dueToday=st.hw.filter(function(x){return !hwDone(x)&&x.due===t});
  if(dueToday.length)out.push({kind:"hw-today",n:dueToday.length,href:"#/hw",
    text:"موعد تسليم اليوم: "+dueToday.map(function(x){return x.title}).join("، ")});
  var dueTom=st.hw.filter(function(x){return !hwDone(x)&&x.due===addDays(t,1)});
  if(dueTom.length)out.push({kind:"hw-tomorrow",n:dueTom.length,href:"#/hw",
    text:"موعد تسليم غداً: "+dueTom.map(function(x){return x.title}).join("، ")});
  var ps=planStats(st.plan.sessions,t);
  var leftToday=ps.today.length-ps.todayDone;
  if(leftToday>0)out.push({kind:"plan-today",n:leftToday,href:"#/plan",
    text:"بقيت "+leftToday+" جلسة مذاكرة في خطة اليوم"});
  if(ps.overdue.length)out.push({kind:"plan-overdue",n:ps.overdue.length,href:"#/plan",
    text:"عندك "+ps.overdue.length+" جلسة مذاكرة فاتت ولم تُنجز — أعد جدولتها أو أنجزها"});
  return out;
}
function exportJSON(st){return JSON.stringify({app:"manhaj-student-tools",v:1,
  exportedAt:new Date().toISOString(),st:sanitizeState(st)},null,2)}
function importJSON(text){
  var o=JSON.parse(text); /* يرمي عند ملف فاسد — يعالجه المستدعي */
  var raw=(o&&o.st)?o.st:o;
  return sanitizeState(raw);
}

var core={DAY:DAY,fmtDate:fmtDate,todayStr:todayStr,parseDate:parseDate,addDays:addDays,
  diffDays:diffDays,weekStart:weekStart,inWeek:inWeek,parseNum:parseNum,clamp:clamp,
  round1:round1,uid:uid,clean:clean,emptyState:emptyState,sanitizeState:sanitizeState,
  spacedReviewDates:spacedReviewDates,makeSessions:makeSessions,planStats:planStats,
  HW_TYPES:HW_TYPES,HW_STATUS:HW_STATUS,hwDone:hwDone,hwSort:hwSort,hwFilter:hwFilter,
  TEMPLATES:TEMPLATES,templateProgress:templateProgress,LEVELS:LEVELS,levelOf:levelOf,
  isFinalName:isFinalName,gradeCalc:gradeCalc,whatIfFinal:whatIfFinal,
  docComponents:docComponents,labelMismatch:labelMismatch,
  reminders:reminders,exportJSON:exportJSON,importJSON:importJSON};

if(typeof window==="undefined"||typeof document==="undefined")return core;

/* ================= واجهة المتصفح =================
   تعتمد على دوال app.js الموجودة (S/save/frame/esc/AR/GN/toast/sheet)
   مع بدائل آمنة حتى تعمل في صفحة تجريبية مستقلة (demo.html). */
var W=window;
function esc(s){return W.esc?W.esc(s):String(s==null?"":s).replace(/[&<>\"']/g,function(c){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function AR(n){return W.AR?W.AR(n):String(n).replace(/\d/g,function(d){return "٠١٢٣٤٥٦٧٨٩"[d]})}
function num(n){return AR(round1(n)).replace(".", "٫")}
function GN(g){return (W.GN&&W.GN[g])||AR(g)}
function toast(m){if(W.toast)W.toast(m)}
function frame(h){if(W.frame)W.frame(h);else document.getElementById("app").innerHTML=h}
function crumbHome(g,label){return W.crumb?W.crumb([["الرئيسية","#/home"],[label]])
  :'<nav class="crumb"><a href="#/home">الرئيسية</a></nav>'}
function state(){ /* S.st داخل حالة التطبيق؛ ترحيل عند أول فتح */
  if(!W.S)W.S={};
  if(!W.S.st||W.S.st.__ok!==1){W.S.st=sanitizeState(W.S.st);W.S.st.__ok=1}
  return W.S.st;
}
function persist(){if(W.save)W.save();else try{localStorage.setItem("manhaj.v1",JSON.stringify(W.S))}catch(e){}}
function grade(){return (W.S&&W.S.g)||5}
var FALLBACK_SUBJECTS=["اللغة العربية","التربية الإسلامية","الدراسات الاجتماعية","الرياضيات",
  "العلوم","اللغة الإنجليزية","تقنية المعلومات","أخرى"];
var subjCache={};
function subjects(g,cb){
  if(subjCache[g]){cb(subjCache[g]);return}
  cb(FALLBACK_SUBJECTS.slice());
  if(W.loadCatalog&&W.abSubjects)W.loadCatalog().then(function(){
    var s=W.abSubjects(g);if(s&&s.length){subjCache[g]=s;cb(s)}}).catch(function(){});
}
function subjOptions(g,sel){
  return FALLBACK_SUBJECTS.map(function(s){
    return '<option'+(s===sel?" selected":"")+'>'+esc(s)+'</option>'}).join("");
}
function refreshSubjSelects(g){
  subjects(g,function(list){
    document.querySelectorAll("select[data-st-subj]").forEach(function(el){
      var cur=el.value;
      el.innerHTML=list.map(function(s){return '<option>'+esc(s)+'</option>'}).join("");
      if(list.indexOf(cur)>-1)el.value=cur;
    });
  });
}
var DAYS_AR=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
function dateLabel(s){
  var d=parseDate(s);if(!d)return esc(s);
  var t=todayStr(),diff=diffDays(t,s);
  var rel=diff===0?"اليوم":diff===1?"غداً":diff===-1?"أمس":
    diff>1&&diff<7?"بعد "+AR(diff)+" أيام":diff<-1?"قبل "+AR(-diff)+" أيام":"";
  return DAYS_AR[d.getDay()]+" "+AR(d.getDate())+"/"+AR(d.getMonth()+1)+(rel?" · "+rel:"");
}
function progBar(pct,label){
  pct=clamp(Math.round(pct||0),0,100);
  return '<div class="prog" role="progressbar" aria-label="'+esc(label||"التقدم")+
    '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+
    '"><i style="width:'+pct+'%"></i></div>';
}
function reminderBanner(g){
  var r=reminders(state());
  if(!r.length)return "";
  return '<div class="banner warn st-rem" role="status"><span aria-hidden="true">⏰</span><div>'+
    '<b>تنبيه داخل التطبيق:</b><ul class="st-rem-list">'+
    r.map(function(x){return '<li><a href="'+x.href+'/'+g+'">'+esc(x.text)+'</a></li>'}).join("")+
    '</ul><small>يظهر عند فتحك «منهج» فقط — بياناتك على جهازك، فلا إشعارات خارج التطبيق.</small></div></div>';
}
/* بطاقات أقسام الرئيسية الستة — الأسماء حرفية كما ستظهر في الريلز */
function homeHTML(g){
  g=g||grade();var st=state(),r=reminders(st);
  var open=hwFilter(st.hw,"open").length;
  var ps=planStats(st.plan.sessions);
  var tiles=[
    ["#/moe/"+g,"كتبي","كتب كل مواد صفك ومفضلتي"],
    ["#/books/"+g,"كتاب تفاعلي","اقرأ واسأل بعد كل صفحة"],
    ["#/exam/"+g,"اختبر نفسك","اختبارات قصيرة ومحاكاة النهائي"],
    ["#/grades/"+g,"درجاتي وتقريري","احسب درجاتك وهدفك حسب وثيقة التقويم"],
    ["#/hw/"+g,"واجباتي ومشاريعي",open?("عندك "+AR(open)+" لم تُنجز بعد"):"تابع واجباتك ومشاريعك ومواعيدها"],
    ["#/plan/"+g,"خطتي",ps.today.length?("أنجزت "+AR(ps.todayDone)+" من "+AR(ps.today.length)+" جلسة اليوم"):"خطط مذاكرتك ومراجعتك"]
  ];
  return reminderBanner(g)+
    '<div class="sech"><div class="sec">أدواتي</div>'+
    (r.length?'<span class="pill" aria-label="تنبيهات: '+AR(r.length)+'">'+AR(r.length)+' تنبيه</span>':"")+
    '</div><div class="grid st-tiles">'+
    tiles.map(function(t){return '<a class="tile" href="'+t[0]+'"><div><b>'+t[1]+
      '</b><span class="d">'+esc(t[2])+'</span></div></a>'}).join("")+"</div>";
}

/* ---------- مركز الأدوات ---------- */
function vTools(g){
  g=g||grade();var st=state();
  var open=hwFilter(st.hw,"open"),od=hwFilter(st.hw,"overdue");
  var ps=planStats(st.plan.sessions);
  var saved=Object.keys(st.grades).filter(function(k){return k.indexOf(g+"|")===0}).length;
  frame(crumbHome(g,"أدوات الطالب")+
   '<h2 class="pt">أدوات الطالب</h2>'+
   '<p class="sub">كل ما تحتاجه لتنظيم دراستك في الصف '+GN(g)+
   ' — محفوظ على جهازك فقط، يعمل دون اتصال، بلا حساب ولا تتبع.</p>'+
   reminderBanner(g)+
   '<div class="grid st-tiles">'+
   '<a class="tile" href="#/plan/'+g+'"><div><b>خطتي</b><span class="d">جلسات مذاكرة ومراجعة وأهداف أسبوعية'+
     (ps.today.length?" · اليوم "+AR(ps.todayDone)+"/"+AR(ps.today.length):"")+'</span></div></a>'+
   '<a class="tile" href="#/hw/'+g+'"><div><b>واجباتي ومشاريعي</b><span class="d">'+
     (open.length?AR(open.length)+" لم تُنجز"+(od.length?" · "+AR(od.length)+" متأخرة":""):"لا واجبات مفتوحة")+
     '</span></div></a>'+
   '<a class="tile" href="#/grades/'+g+'"><div><b>درجاتي وتقريري</b><span class="d">'+
     (saved?"حاسبة "+AR(saved)+" مادة محفوظة":"احسب درجاتك حسب توزيع وثيقة التقويم")+'</span></div></a>'+
   '<a class="tile" href="#/assess/'+g+'"><div><b>وثيقة التقويم</b><span class="d">كيف تُقوَّم رسمياً في كل مادة</span></div></a>'+
   '</div>'+
   '<div class="sec">بياناتك على جهازك</div><div class="card">'+
   '<p style="margin:0 0 10px">خطتك وواجباتك ودرجاتك محفوظة في هذا الجهاز فقط ولا تُرسل لأي مكان. '+
   'خذ نسخة احتياطية ملفاً عندك، أو استعدها، أو امسح أدواتك وحدها دون بقية تقدمك.</p>'+
   '<div class="row st-row">'+
   '<button class="btn ghost" onclick="ST.exportData()">تنزيل نسخة احتياطية</button>'+
   '<label class="btn ghost st-file">استعادة نسخة<input type="file" accept="application/json,.json" '+
   'class="st-vh" onchange="ST.importData(this)"></label>'+
   '<button class="btn ghost" onclick="ST.clearTools()">مسح أدواتي فقط</button></div></div>');
}
function exportData(){
  var blob=new Blob([exportJSON(state())],{type:"application/json"});
  var u=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=u;a.download="manhaj-my-tools.json";document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(u)},4000);
  toast("نُزّلت نسختك الاحتياطية — احفظها عندك");
}
function importData(input){
  var f=input.files&&input.files[0];if(!f)return;
  f.text().then(function(txt){
    var st;
    try{st=importJSON(txt)}catch(e){toast("هذا الملف ليس نسخة صالحة من أدوات منهج");return}
    if(!confirm("استبدال خطتك وواجباتك ودرجاتك الحالية بما في النسخة؟"))return;
    st.__ok=1;W.S.st=st;persist();toast("استُعيدت نسختك");vTools(grade());
  }).catch(function(){toast("تعذّرت قراءة الملف")});
  input.value="";
}
function clearTools(){
  if(!confirm("مسح خطتك وواجباتك ودرجاتك من هذا الجهاز؟ لا يمكن التراجع (بقية تقدمك في القراءة والاختبارات يبقى)."))return;
  W.S.st=emptyState();W.S.st.__ok=1;persist();toast("مُسحت أدواتك");vTools(grade());
}

/* ---------- «خطتي» ---------- */
var planEditId="";
function sessionRow(s){
  return '<div class="task st-item'+(s.done?" done":"")+'">'+
   '<button class="cb st-cb" aria-pressed="'+!!s.done+'" aria-label="'+
   (s.done?"إلغاء إنجاز":"أنجزت")+" "+esc(s.title)+'" onclick="ST.toggleSession(this)" data-id="'+s.id+'">'+
   (s.done?"✓":"")+'</button>'+
   '<span class="tx"><b>'+esc(s.title)+'</b><small class="st-meta">'+
   esc(s.subj||"")+(s.subj?" · ":"")+dateLabel(s.date)+(s.time?" · "+AR(s.time):"")+
   " · "+window.arN(s.mins,"دقيقة")+""+(s.review?" · مراجعة متباعدة":"")+'</small></span>'+
   '<button class="st-mini" onclick="ST.editSession(this)" data-id="'+s.id+'" aria-label="تعديل '+esc(s.title)+'">تعديل</button>'+
   '<button class="del st-del" onclick="ST.delSession(this)" data-id="'+s.id+'" aria-label="حذف '+esc(s.title)+'">×</button></div>';
}
function vPlan(g){
  g=g||grade();var st=state(),ps=planStats(st.plan.sessions),t=todayStr();
  var wkGoals=st.plan.goals.filter(function(x){return x.week===weekStart(t)});
  var wkPct=st.plan.weeklyMins?ps.weekMins/st.plan.weeklyMins*100:0;
  var doneRecent=st.plan.sessions.filter(function(s){return s.done&&s.date<=t})
    .sort(function(a,b){return a.date>b.date?-1:1}).slice(0,8);
  frame(crumbHome(g,"خطتي")+
   '<h2 class="pt">خطتي</h2><p class="sub">مخطط مذاكرة ومراجعة لمواد الصف '+GN(g)+
   ' — على جهازك فقط، والتنبيه يظهر داخل التطبيق عند فتحه.</p>'+
   reminderBanner(g)+
   '<div class="stat"><div><b>'+AR(ps.todayDone)+"/"+AR(ps.today.length)+'</b><small>جلسات اليوم</small></div>'+
   '<div><b>'+AR(ps.weekMins)+'</b><small>دقيقة مذاكرة هذا الأسبوع</small></div>'+
   '<div><b>'+AR(ps.streak)+'</b><small>أيام مذاكرة متتالية</small></div></div>'+
   '<div class="card" style="margin-top:12px"><b>هدف الأسبوع: '+window.arN(st.plan.weeklyMins,"دقيقة")+'</b>'+
   progBar(wkPct,"تقدم هدف الأسبوع")+
   '<small class="st-meta">أنجزت '+AR(ps.weekMins)+" من "+window.arN(st.plan.weeklyMins,"دقيقة")+" ("+AR(clamp(Math.round(wkPct),0,100))+"٪)"+
   (ps.weekPlannedMins?" · مخطط هذا الأسبوع "+window.arN(ps.weekPlannedMins,"دقيقة")+"":"")+'</small>'+
   '<div class="row st-row" style="margin-top:8px"><label>غيّر الهدف (دقيقة/أسبوع) '+
   '<input id="st-weekly" type="number" inputmode="numeric" min="15" max="3000" step="15" value="'+st.plan.weeklyMins+'" class="st-num"></label>'+
   '<button class="btn ghost sm" onclick="ST.saveWeekly()">حفظ الهدف</button></div></div>'+

   '<div class="sec">أهداف هذا الأسبوع</div>'+
   (wkGoals.length?'<div class="list">'+wkGoals.map(function(x){
     return '<div class="task st-item'+(x.done?" done":"")+'"><button class="cb st-cb" aria-pressed="'+!!x.done+
     '" aria-label="'+(x.done?"إلغاء إنجاز الهدف":"أنجزت الهدف")+" "+esc(x.text)+
     '" onclick="ST.toggleGoal(this)" data-id="'+x.id+'">'+(x.done?"✓":"")+'</button>'+
     '<span class="tx">'+esc(x.text)+'</span>'+
     '<button class="del st-del" onclick="ST.delGoal(this)" data-id="'+x.id+'" aria-label="حذف الهدف">×</button></div>'}).join("")+"</div>"
     :'<div class="card empty">لا أهداف لهذا الأسبوع بعد. مثال: «أنهي وحدة الخرائط».</div>')+
   '<div class="taskadd st-add"><input id="st-goal" maxlength="140" placeholder="هدف أسبوعي جديد…" aria-label="هدف أسبوعي جديد" '+
   'onkeydown="if(event.key===\'Enter\')ST.addGoal()"><button class="btn sm" onclick="ST.addGoal()">إضافة هدف</button></div>'+

   '<div class="sec" id="st-form-title">'+(planEditId?"تعديل جلسة":"جلسة مذاكرة جديدة")+'</div>'+
   '<form class="card st-form" onsubmit="return ST.submitSession(event)">'+
   '<label>المادة<select id="st-s-subj" data-st-subj>'+subjOptions(g)+'</select></label>'+
   '<label>ماذا ستذاكر؟<input id="st-s-title" maxlength="140" required placeholder="مثال: درس خطوط الطول ودوائر العرض"></label>'+
   '<div class="st-2col"><label>اليوم<input id="st-s-date" type="date" required value="'+t+'"></label>'+
   '<label>الوقت (اختياري)<input id="st-s-time" type="time"></label></div>'+
   '<div class="st-2col"><label>المدة<select id="st-s-mins">'+
   [15,25,30,45,60,90].map(function(m){return '<option value="'+m+'"'+(m===25?" selected":"")+">"+window.arN(m,"دقيقة")+"</option>"}).join("")+
   '</select></label>'+
   '<label>تكرار أسبوعي<select id="st-s-repeat"><option value="0">مرة واحدة</option>'+
   [1,2,3,4,8].map(function(w){return '<option value="'+w+'">كل أسبوع × '+AR(w+1)+"</option>"}).join("")+
   '</select></label></div>'+
   '<label class="st-check"><input type="checkbox" id="st-s-spaced"> أضف مراجعات متباعدة بعد ١ و٣ و٧ و١٤ يوماً (تثبيت الحفظ)</label>'+
   '<div class="row st-row"><button class="btn" type="submit">'+(planEditId?"حفظ التعديل":"أضف إلى خطتي")+'</button>'+
   (planEditId?'<button class="btn ghost" type="button" onclick="ST.cancelEdit()">إلغاء التعديل</button>':"")+'</div></form>'+

   '<div class="sec">مؤقّت تركيز</div><div class="card st-focus">'+
   '<div class="st-clock" id="st-clock" role="timer" aria-label="الوقت المتبقي">٢٥:٠٠</div>'+
   '<div class="row st-row" role="group" aria-label="مدة التركيز">'+
   [15,25,45].map(function(m){return '<button class="btn ghost sm" onclick="ST.focusSet('+m+')">'+window.arN(m,"دقيقة")+"</button>"}).join("")+
   '<button class="btn ghost sm" onclick="ST.focusSet(5)">استراحة ٥</button></div>'+
   '<div class="row st-row"><button class="btn" id="st-focus-btn" onclick="ST.focusToggle()">ابدأ التركيز</button>'+
   '<button class="btn ghost" onclick="ST.focusReset()">تصفير</button></div>'+
   '<small class="st-meta">المؤقّت يعمل وأنت داخل التطبيق؛ عند انتهائه ينبّهك هنا. لا إشعارات خارج التطبيق.</small></div>'+

   (ps.overdue.length?'<div class="sec">فاتت ولم تُنجز ('+AR(ps.overdue.length)+')</div><div class="list">'+
     ps.overdue.map(sessionRow).join("")+"</div>":"")+
   '<div class="sec">اليوم</div>'+
   (ps.today.length?'<div class="list">'+ps.today.map(sessionRow).join("")+"</div>"
     :'<div class="card empty">لا جلسات اليوم. أضف أول جلسة من النموذج أعلاه 👆</div>')+
   (ps.upcoming.length?'<div class="sec">قادم</div><div class="list">'+
     ps.upcoming.slice(0,20).map(sessionRow).join("")+"</div>":"")+
   (doneRecent.length?'<div class="sec">أنجزتها مؤخراً</div><div class="list">'+
     doneRecent.map(sessionRow).join("")+"</div>":""));
  refreshSubjSelects(g);focusPaint();
}
function submitSession(ev){
  ev.preventDefault();
  var st=state();
  var o={subj:document.getElementById("st-s-subj").value,
    title:document.getElementById("st-s-title").value,
    date:document.getElementById("st-s-date").value,
    time:document.getElementById("st-s-time").value,
    mins:document.getElementById("st-s-mins").value,
    repeatWeeks:document.getElementById("st-s-repeat").value,
    spaced:document.getElementById("st-s-spaced").checked};
  if(!clean(o.title,140)){toast("اكتب ماذا ستذاكر أولاً");return false}
  if(!parseDate(o.date)){toast("اختر يوماً صحيحاً للجلسة");return false}
  if(planEditId){
    var s=st.plan.sessions.filter(function(x){return x.id===planEditId})[0];
    if(s){s.subj=clean(o.subj,60);s.title=clean(o.title,140);s.date=o.date;
      s.time=o.time;s.mins=clamp(parseNum(o.mins)||25,5,480)}
    planEditId="";persist();toast("حُفظ التعديل");
  }else{
    var made=makeSessions(o);
    st.plan.sessions=st.plan.sessions.concat(made).slice(-400);
    persist();toast(made.length>1?("أُضيفت "+AR(made.length)+" جلسات إلى خطتك"):"أُضيفت الجلسة إلى خطتك");
  }
  vPlan(grade());return false;
}
function ensureOption(sel,val){
  if(val&&!Array.prototype.some.call(sel.options,function(o){return o.value===val})){
    var op=document.createElement("option");op.value=val;op.textContent=val;sel.appendChild(op)}
  sel.value=val;
}
function findSession(id){return state().plan.sessions.filter(function(x){return x.id===id})[0]}
function toggleSession(btn){var s=findSession(btn.getAttribute("data-id"));if(!s)return;
  s.done=!s.done;persist();if(s.done)toast("أحسنت! أنجزت «"+s.title+"»");vPlan(grade())}
function delSession(btn){var st=state(),id=btn.getAttribute("data-id");
  st.plan.sessions=st.plan.sessions.filter(function(x){return x.id!==id});
  if(planEditId===id)planEditId="";persist();toast("حُذفت الجلسة");vPlan(grade())}
function editSession(btn){var s=findSession(btn.getAttribute("data-id"));if(!s)return;
  planEditId=s.id;vPlan(grade());
  ensureOption(document.getElementById("st-s-subj"),s.subj);
  document.getElementById("st-s-title").value=s.title;
  document.getElementById("st-s-date").value=s.date;
  document.getElementById("st-s-time").value=s.time||"";
  var m=document.getElementById("st-s-mins");
  if(!Array.prototype.some.call(m.options,function(o){return +o.value===s.mins})){
    var op=document.createElement("option");op.value=s.mins;op.textContent=window.arN(s.mins,"دقيقة")+"";m.appendChild(op)}
  m.value=String(s.mins);
  var ft=document.getElementById("st-form-title");if(ft.scrollIntoView)ft.scrollIntoView({behavior:"smooth"});
  document.getElementById("st-s-title").focus();
}
function cancelEdit(){planEditId="";vPlan(grade())}
function saveWeekly(){var v=parseNum(document.getElementById("st-weekly").value);
  if(v==null||v<15){toast("الهدف الأسبوعي ١٥ دقيقة على الأقل");return}
  state().plan.weeklyMins=clamp(Math.round(v),15,3000);persist();toast("حُفظ هدف الأسبوع");vPlan(grade())}
function addGoal(){var inp=document.getElementById("st-goal"),v=clean(inp.value,140);
  if(!v){toast("اكتب الهدف أولاً");return}
  state().plan.goals.push({id:uid(),text:v,week:weekStart(todayStr()),done:false});
  persist();vPlan(grade())}
function toggleGoal(btn){var id=btn.getAttribute("data-id");
  var x=state().plan.goals.filter(function(y){return y.id===id})[0];if(!x)return;
  x.done=!x.done;persist();vPlan(grade())}
function delGoal(btn){var st=state(),id=btn.getAttribute("data-id");
  st.plan.goals=st.plan.goals.filter(function(y){return y.id!==id});persist();vPlan(grade())}
/* مؤقّت تركيز محلي */
var FOCUS={total:25*60,left:25*60,running:false,timer:null};
function focusPaint(){
  var el=document.getElementById("st-clock");if(!el)return;
  var m=Math.floor(FOCUS.left/60),s=FOCUS.left%60;
  el.textContent=AR(pad(m))+":"+AR(pad(s));
  var b=document.getElementById("st-focus-btn");
  if(b)b.textContent=FOCUS.running?"إيقاف مؤقت":(FOCUS.left<FOCUS.total&&FOCUS.left>0?"أكمل التركيز":"ابدأ التركيز");
}
function focusSet(mins){focusStop();FOCUS.total=FOCUS.left=mins*60;focusPaint()}
function focusStop(){FOCUS.running=false;if(FOCUS.timer)clearInterval(FOCUS.timer);FOCUS.timer=null}
function focusReset(){focusStop();FOCUS.left=FOCUS.total;focusPaint()}
function focusToggle(){
  if(FOCUS.running){focusStop();focusPaint();return}
  if(FOCUS.left<=0)FOCUS.left=FOCUS.total;
  FOCUS.running=true;
  FOCUS.timer=setInterval(function(){
    FOCUS.left--;
    if(FOCUS.left<=0){FOCUS.left=0;focusStop();
      if(navigator.vibrate)navigator.vibrate([200,100,200]);
      toast("انتهى وقت التركيز 🎉 خذ استراحة قصيرة، وعلّم جلستك منجزة في خطتك");}
    focusPaint();
  },1000);
  focusPaint();
}

/* ---------- «واجباتي ومشاريعي» ---------- */
var hwFilterSel="all",hwEditId="",hwOpenId="";
function hwRow(x){
  var t=todayStr(),od=!hwDone(x)&&x.due&&x.due<t;
  var tp=templateProgress(x);
  var open=hwOpenId===x.id;
  var h='<div class="st-hw'+(hwDone(x)?" done":"")+'">'+
   '<div class="task st-item">'+
   '<button class="cb st-cb" aria-pressed="'+hwDone(x)+'" aria-label="'+
   (hwDone(x)?"إرجاع إلى غير منجز":"أنجزت")+" "+esc(x.title)+'" onclick="ST.toggleHw(this)" data-id="'+x.id+'">'+
   (hwDone(x)?"✓":"")+'</button>'+
   '<span class="tx"><b>'+esc(x.title)+'</b><small class="st-meta">'+
   esc(x.type)+(x.subj?" · "+esc(x.subj):"")+
   (x.due?" · التسليم: "+dateLabel(x.due):" · بلا موعد")+
   (od?' · <span class="st-od">متأخر</span>':"")+
   (tp?" · القالب "+AR(tp.done)+"/"+AR(tp.total):"")+'</small></span>'+
   '<span class="pill'+(hwDone(x)?" green":od?" red":"")+'">'+esc(x.status)+'</span></div>'+
   '<div class="row st-row st-hw-actions">'+
   '<button class="btn ghost sm" aria-expanded="'+open+'" onclick="ST.openHw(this)" data-id="'+x.id+'">'+
   (open?"إغلاق التفاصيل":"التفاصيل والقالب")+'</button>'+
   '<button class="btn ghost sm" onclick="ST.editHw(this)" data-id="'+x.id+'">تعديل</button>'+
   '<button class="btn ghost sm" onclick="ST.delHw(this)" data-id="'+x.id+'" aria-label="حذف '+esc(x.title)+'">حذف</button></div>';
  if(open){
    h+='<div class="st-hw-body">'+
     '<label>الحالة<select onchange="ST.hwStatus(this)" data-id="'+x.id+'">'+
     HW_STATUS.map(function(s){return '<option'+(s===x.status?" selected":"")+">"+s+"</option>"}).join("")+
     '</select></label>'+
     (x.notes?'<p class="st-notes">'+esc(x.notes)+"</p>":"")+
     '<label>قالب تنظيمي يساعدك'+
     '<select onchange="ST.hwTemplate(this)" data-id="'+x.id+'">'+
     '<option value="">بدون قالب</option>'+
     Object.keys(TEMPLATES).map(function(k){
       return '<option value="'+k+'"'+(k===x.template?" selected":"")+">"+TEMPLATES[k].label+"</option>"}).join("")+
     '</select></label>';
    if(tp){
      h+=progBar(tp.pct,"تقدم القالب")+'<div class="ckl st-ckl">'+
       TEMPLATES[x.template].items.map(function(it){
         var on=!!(x.check&&x.check[it]);
         return '<button class="'+(on?"on":"")+'" aria-pressed="'+on+
          '" onclick="ST.hwCheck(this)" data-id="'+x.id+'" data-item="'+esc(it)+'"><i>✓</i><span>'+esc(it)+"</span></button>"}).join("")+
       "</div>";
    }
    h+='<small class="st-meta">القوالب تنظيمية عامة مستوحاة من أدوات التقويم في وثائق الوزارة '+
       '(مشروع، تقرير، ملف إنجاز، عملي، عرض شفوي…) وليست نصوصاً رسمية — تعليمات معلمك هي المرجع.</small></div>';
  }
  return h+"</div>";
}
function vHw(g){
  g=g||grade();var st=state();
  var counts={all:st.hw.length,open:hwFilter(st.hw,"open").length,
    overdue:hwFilter(st.hw,"overdue").length,week:hwFilter(st.hw,"week").length,
    done:hwFilter(st.hw,"done").length};
  var list=hwSort(hwFilter(st.hw,hwFilterSel));
  var filters=[["all","الكل"],["open","لم تُنجز"],["overdue","متأخرة"],["week","هذا الأسبوع"],["done","منجزة"]];
  frame(crumbHome(g,"واجباتي ومشاريعي")+
   '<h2 class="pt">واجباتي ومشاريعي</h2>'+
   '<p class="sub">متتبّع واجبات وأنشطة ومشاريع الصف '+GN(g)+
   ' بمواعيدها وحالتها وقوالب تنظيمية — على جهازك فقط.</p>'+
   reminderBanner(g)+
   '<div class="fchips" role="group" aria-label="تصفية الواجبات">'+
   filters.map(function(f){return '<button class="'+(hwFilterSel===f[0]?"on":"")+
     '" aria-pressed="'+(hwFilterSel===f[0])+'" onclick="ST.setHwFilter(\''+f[0]+'\')">'+
     f[1]+" ("+AR(counts[f[0]])+")</button>"}).join("")+"</div>"+
   '<div class="sec" id="st-hw-form-title">'+(hwEditId?"تعديل عنصر":"واجب أو مشروع جديد")+'</div>'+
   '<form class="card st-form" onsubmit="return ST.submitHw(event)">'+
   '<div class="st-2col"><label>المادة<select id="st-h-subj" data-st-subj>'+subjOptions(g)+'</select></label>'+
   '<label>النوع<select id="st-h-type">'+
   HW_TYPES.map(function(x){return "<option>"+x+"</option>"}).join("")+'</select></label></div>'+
   '<label>العنوان<input id="st-h-title" maxlength="160" required placeholder="مثال: حل أسئلة درس الخرائط ص ٢٧"></label>'+
   '<div class="st-2col"><label>موعد التسليم<input id="st-h-due" type="date"></label>'+
   '<label>الحالة<select id="st-h-status">'+
   HW_STATUS.map(function(x){return "<option>"+x+"</option>"}).join("")+'</select></label></div>'+
   '<label>ملاحظات (اختياري)<textarea id="st-h-notes" maxlength="500" rows="2" placeholder="تعليمات المعلم، الصفحات، الأدوات المطلوبة…"></textarea></label>'+
   '<label>قالب تنظيمي (اختياري)<select id="st-h-template"><option value="">بدون قالب</option>'+
   Object.keys(TEMPLATES).map(function(k){return '<option value="'+k+'">'+TEMPLATES[k].label+"</option>"}).join("")+
   '</select></label>'+
   '<div class="row st-row"><button class="btn" type="submit">'+(hwEditId?"حفظ التعديل":"أضف إلى واجباتي")+'</button>'+
   (hwEditId?'<button class="btn ghost" type="button" onclick="ST.cancelHwEdit()">إلغاء التعديل</button>':"")+
   '</div></form>'+
   '<div class="sec">'+(hwFilterSel==="all"?"كل العناصر":"المعروضة")+" ("+AR(list.length)+")</div>"+
   (list.length?'<div class="list st-hwlist">'+list.map(hwRow).join("")+"</div>"
     :'<div class="card empty">'+(st.hw.length?"لا عناصر في هذه التصفية.":"لا واجبات بعد. أضف أول واجب أو مشروع من النموذج أعلاه 👆")+"</div>"));
  refreshSubjSelects(g);
}
function setHwFilter(f){hwFilterSel=f;vHw(grade())}
function findHw(id){return state().hw.filter(function(x){return x.id===id})[0]}
function submitHw(ev){
  ev.preventDefault();var st=state();
  var o={subj:document.getElementById("st-h-subj").value,
    type:document.getElementById("st-h-type").value,
    title:clean(document.getElementById("st-h-title").value,160),
    due:document.getElementById("st-h-due").value,
    status:document.getElementById("st-h-status").value,
    notes:clean(document.getElementById("st-h-notes").value,500),
    template:document.getElementById("st-h-template").value};
  if(!o.title){toast("اكتب عنوان الواجب أو المشروع أولاً");return false}
  if(o.due&&!parseDate(o.due)){toast("موعد التسليم غير صحيح");return false}
  if(hwEditId){
    var x=findHw(hwEditId);
    if(x){var keepCheck=(x.template===o.template)?x.check:{};
      Object.assign(x,o);x.check=keepCheck}
    hwEditId="";persist();toast("حُفظ التعديل");
  }else{
    st.hw.push(Object.assign({id:uid(),check:{}},o));
    st.hw=st.hw.slice(-400);persist();toast("أُضيف إلى واجباتك ومشاريعك");
  }
  vHw(grade());return false;
}
function toggleHw(btn){var x=findHw(btn.getAttribute("data-id"));if(!x)return;
  x.status=hwDone(x)?"جارٍ":"أنجزت";persist();
  if(hwDone(x))toast("أحسنت! أنجزت «"+x.title+"»");vHw(grade())}
function openHw(btn){var id=btn.getAttribute("data-id");
  hwOpenId=(hwOpenId===id)?"":id;vHw(grade())}
function hwStatus(sel){var x=findHw(sel.getAttribute("data-id"));if(!x)return;
  x.status=sel.value;persist();vHw(grade())}
function hwTemplate(sel){var x=findHw(sel.getAttribute("data-id"));if(!x)return;
  x.template=sel.value;x.check={};persist();vHw(grade())}
function hwCheck(btn){var x=findHw(btn.getAttribute("data-id"));if(!x)return;
  var it=btn.getAttribute("data-item");x.check=x.check||{};x.check[it]=!x.check[it];
  persist();vHw(grade())}
function editHw(btn){var x=findHw(btn.getAttribute("data-id"));if(!x)return;
  hwEditId=x.id;vHw(grade());
  ensureOption(document.getElementById("st-h-subj"),x.subj);
  document.getElementById("st-h-type").value=x.type;
  document.getElementById("st-h-title").value=x.title;
  document.getElementById("st-h-due").value=x.due||"";
  document.getElementById("st-h-status").value=x.status;
  document.getElementById("st-h-notes").value=x.notes||"";
  document.getElementById("st-h-template").value=x.template||"";
  var ht=document.getElementById("st-hw-form-title");if(ht.scrollIntoView)ht.scrollIntoView({behavior:"smooth"});
  document.getElementById("st-h-title").focus();
}
function cancelHwEdit(){hwEditId="";vHw(grade())}
function delHw(btn){var st=state(),id=btn.getAttribute("data-id");
  var x=findHw(id);
  if(x&&!confirm("حذف «"+x.title+"» نهائياً من جهازك؟"))return;
  st.hw=st.hw.filter(function(y){return y.id!==id});
  if(hwEditId===id)hwEditId="";if(hwOpenId===id)hwOpenId="";
  persist();toast("حُذف العنصر");vHw(grade())}

/* ---------- «درجاتي وتقريري» (حاسبة الدرجات) ----------
   ورقة التقرير القابلة للتنزيل يبنيها مسار exam/essay بالتوازي؛
   هنا الحاسبة والمتتبع فقط، مع مدخل للورقة إن وُجد مسارها. */
var grSubject="",grAssessState="idle"; /* idle|loading|ready|error */
function grKey(g,sem,subj){return g+"|"+sem+"|"+subj}
function grRecord(g,subj){
  var st=state(),k=grKey(g,st.sem,subj);
  if(!st.grades[k])st.grades[k]={target:90,scores:{},custom:[],mode:"doc"};
  return st.grades[k];
}
function docFor(subj,g){
  if(!W.ASSESS||!W.assessFor)return null;
  try{return W.assessFor(subj,g)}catch(e){return null}
}
function componentsFor(subj,g,rec){
  var doc=docFor(subj,g);
  if(rec.mode!=="custom"&&doc&&doc.table)
    return {list:docComponents(doc.table,g),doc:doc,source:"doc",
      mismatch:labelMismatch(doc.table,g)};
  return {list:(rec.custom||[]).slice(),doc:doc,source:"custom"};
}
function calcSummary(c){
  if(!c.totalMax)return '<div class="card empty">أضف مكوّنات الدرجات أولاً (اسم كل مكوّن ودرجته الكبرى).</div>';
  var lv=c.complete?levelOf(c.finalPct):null;
  var h='<div class="stat">'+
   '<div><b>'+num(c.earned)+"</b><small>جمعت حتى الآن من "+num(c.enteredMax)+" مُدخلة</small></div>"+
   '<div><b>'+num(c.remainingMax)+'</b><small>درجة لم تُحسم بعد</small></div>'+
   '<div><b>'+(c.projectedPct==null?"—":num(c.projectedPct)+"٪")+
   '</b><small>متوقعك بنفس مستواك الحالي</small></div></div>';
  if(c.continuousMax&&c.finalMax!=null)
    h+='<p class="st-meta">التوزيع: تقويم مستمر '+num(c.continuousMax)+
       " + امتحان نهائي "+num(c.finalMax)+" = "+num(c.totalMax)+"</p>";
  if(c.complete){
    h+='<div class="banner info"><span aria-hidden="true">🎓</span><div><b>درجتك الكاملة: '+
       num(c.finalTotal)+" من "+num(c.totalMax)+" ("+num(c.finalPct)+"٪) — "+
       lv.name+" ("+lv.letter+")</b><br>النهاية الصغرى ٥٠ والكبرى ١٠٠ حسب وثيقة التقويم.</div></div>";
  }else{
    h+='<p>أدنى ما يمكن أن تنتهي به: <b>'+num(c.minPossible)+"</b> · أقصى ما يمكن: <b>"+
       num(c.maxPossible)+"</b> من "+num(c.totalMax)+".</p>";
    if(c.status==="reached")
      h+='<div class="banner info"><span aria-hidden="true">✅</span><div><b>بلغت هدفك '+
         AR(c.target)+"٪</b> بما جمعته حتى الآن، مهما كانت بقية الدرجات.</div></div>";
    else if(c.status==="possible")
      h+='<div class="banner info"><span aria-hidden="true">🎯</span><div>لبلوغ هدفك <b>'+
         AR(c.target)+"٪</b> تحتاج <b>"+window.arN(c.need,"درجة")+"</b> من المتبقي ("+
         num(c.remainingMax)+")، أي <b>"+num(c.needPctOfRemaining)+"٪</b> منه.</div></div>";
    else if(c.status==="impossible")
      h+='<div class="banner warn"><span aria-hidden="true">⚠️</span><div>هدف '+AR(c.target)+
         "٪ لم يعد ممكناً حسابياً: أقصى ما يمكن بلوغه "+num(c.maxPossible)+" من "+num(c.totalMax)+
         " ("+num(c.totalMax?c.maxPossible/c.totalMax*100:0)+"٪). خفّض الهدف قليلاً وركّز على المتبقي — كل درجة فيه ترفع نتيجتك.</div></div>";
    if(c.needInFinalIfRestFull!=null&&c.status==="possible")
      h+='<p class="st-meta">ولو أخذت كامل بقية الدرجات غير النهائي، يكفيك في الامتحان النهائي <b>'+
         num(c.needInFinalIfRestFull)+" من "+num(c.finalMax)+"</b> لبلوغ الهدف.</p>";
  }
  return h;
}
function vGrades(g){
  g=g||grade();var st=state();
  if(!grSubject)grSubject=(g>=5?"الدراسات الاجتماعية":"اللغة العربية");
  var rec=grRecord(g,grSubject);
  var comp=componentsFor(grSubject,g,rec);
  var c=gradeCalc(comp.list,rec.scores,rec.target);
  var saved=Object.keys(st.grades).filter(function(k){
    return k.indexOf(g+"|"+st.sem+"|")===0}).map(function(k){return k.split("|").slice(2).join("|")});
  var h=crumbHome(g,"درجاتي وتقريري")+
   '<h2 class="pt">درجاتي وتقريري</h2>'+
   '<p class="sub">حاسبة ومتتبّع درجات الصف '+GN(g)+
   ' حسب توزيع وثيقة تقويم تعلم الطلبة — أدخل درجاتك كما تصلك من المدرسة، '+
   'وكل شيء يبقى على جهازك. هذه حاسبة مساعدة، وليست درجتك الرسمية.</p>'+
   '<div class="row st-row" role="group" aria-label="الفصل الدراسي">'+
   [1,2].map(function(s){return '<button class="btn '+(st.sem===s?"":"ghost")+
     '" aria-pressed="'+(st.sem===s)+'" onclick="ST.setSem('+s+')">'+
     (s===1?"الفصل الأول":"الفصل الثاني")+"</button>"}).join("")+
   (W.REPORT_ROUTE?'<a class="btn ghost" href="'+esc(W.REPORT_ROUTE)+"/"+g+'">ورقة تقريري</a>':"")+
   '</div>'+
   '<form class="card st-form" onsubmit="return false">'+
   '<label>المادة<select id="st-g-subj" data-st-subj onchange="ST.setGrSubject(this.value)">'+
   subjOptions(g,grSubject)+'</select></label>'+
   '<label>هدفي (٪ من الدرجة الكاملة)<input id="st-g-target" type="number" inputmode="decimal" '+
   'min="0" max="100" step="1" value="'+rec.target+'" onchange="ST.setTarget(this.value)"></label></form>';

  if(grAssessState==="loading")
    h+='<div class="card empty" role="status">جارٍ تحميل جداول وثيقة التقويم…</div>';
  else if(grAssessState==="error"&&rec.mode!=="custom")
    h+='<div class="banner warn"><span aria-hidden="true">⚠️</span><div>تعذّر تحميل جداول الوثيقة '+
       '(ربما دون اتصال ولم تُحفظ بعد). <button class="btn ghost sm" onclick="ST.retryAssess()">إعادة المحاولة</button> '+
       'أو استخدم «مكوّناتي» اليدوية أدناه.</div></div>';
  else if(comp.source==="doc")
    h+='<p class="st-meta">مصدر التوزيع: وثيقة تقويم «'+esc(comp.doc.s)+"» للصفوف "+esc(comp.doc.g)+
       ' من وزارة التعليم. <a href="'+esc(comp.doc.u)+'" target="_blank" rel="noopener">الوثيقة الرسمية</a>'+
       (comp.mismatch?'<br><b>تنبيه دقة:</b> صفوف هذا الجدول موسومة بمدى صفوف لا يشمل صفك في بيانات التطبيق؛ راجع الوثيقة الرسمية أو معلمك قبل الاعتماد عليه، أو استخدم «مكوّناتي».':"")+'</p>';
  else
    h+='<div class="banner warn"><span aria-hidden="true">ℹ️</span><div>'+
       (comp.doc?"وثيقة تقويم هذه المادة موجودة، لكن جدول درجاتها التفصيلي لصفك غير مُدخل في التطبيق بعد — لن نخترع أرقاماً. "
                :"لا جدول درجات موثّق لهذه المادة في صفك داخل التطبيق بعد — لن نخترع أرقاماً. ")+
       'أدخل مكوّنات درجتك كما أخبرك معلمك (أو من وثيقة المادة) في «مكوّناتي».</div></div>';

  h+='<div class="sec">درجاتي في '+esc(grSubject)+'</div><div class="card">';
  if(comp.list.length){
    h+='<table class="tbl st-gtbl"><thead><tr><th>المكوّن</th><th>الدرجة الكبرى</th><th>درجتي</th></tr></thead><tbody>'+
     c.rows.map(function(r,i){
       return '<tr><td>'+esc(r.name)+(r.final?' <span class="pill">نهائي</span>':"")+
        '</td><td>'+num(r.max)+'</td><td>'+
        '<input class="st-score" type="number" inputmode="decimal" min="0" max="'+r.max+
        '" step="0.5" value="'+(r.entered?r.val:"")+'" placeholder="—" '+
        'aria-label="درجتي في '+esc(r.name)+'" data-comp="'+esc(r.name)+
        '" onchange="ST.setScore(this)"></td></tr>'}).join("")+
     '</tbody></table><small class="st-meta">اترك المكوّن فارغاً إن لم تُعلن درجته بعد — يُحسب ضمن «المتبقي». '+
     'درجة أكبر من الكبرى تُصحَّح تلقائياً إلى الكبرى.</small>';
  }else h+='<p style="margin:0">لا مكوّنات بعد لهذه المادة.</p>';
  h+="</div>"+calcSummary(c);

  if(c.finalMax!=null&&!c.rows.filter(function(r){return r.final&&r.entered}).length){
    var wi=whatIfFinal(comp.list,rec.scores,Math.round(c.finalMax*0.8));
    h+='<div class="sec">ماذا لو؟ جرّب درجة النهائي</div><div class="card">'+
     '<label>درجتي المتوقعة في النهائي: <b id="st-wi-val">'+AR(Math.round(c.finalMax*0.8))+
     " من "+num(c.finalMax)+'</b>'+
     '<input id="st-wi" type="range" min="0" max="'+c.finalMax+'" step="0.5" value="'+
     Math.round(c.finalMax*0.8)+'" class="st-range" aria-label="درجة النهائي المتوقعة" '+
     'oninput="ST.whatIf(this.value)"></label>'+
     '<p id="st-wi-out" role="status">'+whatIfText(wi)+"</p></div>";
  }

  h+='<details class="acc"><summary>مكوّناتي اليدوية (عند غياب جدول موثّق أو اختلاف مدرستك)</summary>'+
   '<p class="st-meta">أضف كل مكوّن باسمه ودرجته الكبرى كما في وثيقة المادة/إخبار معلمك. '+
   'تفعيلها يستبدل جدول الوثيقة لهذه المادة في حسابك فقط.</p>'+
   (rec.custom.length?'<table class="tbl"><tbody>'+rec.custom.map(function(x,i){
     return '<tr><td>'+esc(x.name)+'</td><td>'+num(x.max)+'</td><td>'+
      '<button class="btn ghost sm" onclick="ST.delCustom('+i+')" aria-label="حذف مكوّن '+esc(x.name)+'">حذف</button></td></tr>'}).join("")+
     "</tbody></table>":"")+
   '<form class="st-form" onsubmit="return ST.addCustom(event)">'+
   '<div class="st-2col"><label>اسم المكوّن<input id="st-c-name" maxlength="120" required placeholder="مثال: الاختبار القصير الأول"></label>'+
   '<label>الدرجة الكبرى<input id="st-c-max" type="number" inputmode="decimal" min="0" max="1000" step="0.5" required></label></div>'+
   '<div class="row st-row"><button class="btn ghost" type="submit">إضافة مكوّن</button>'+
   (rec.custom.length?'<button class="btn '+(rec.mode==="custom"?"":"ghost")+
     '" type="button" aria-pressed="'+(rec.mode==="custom")+'" onclick="ST.useCustom()">'+
     (rec.mode==="custom"?"أستخدم مكوّناتي ✓":"استخدم مكوّناتي في الحساب")+"</button>":"")+
   (rec.mode==="custom"&&comp.doc&&comp.doc.table?
     '<button class="btn ghost" type="button" onclick="ST.useDoc()">ارجع لجدول الوثيقة</button>':"")+
   '</div></form></details>';

  if(saved.length>1||(saved.length===1&&saved[0]!==grSubject)){
    h+='<div class="sec">موادي المحفوظة · الفصل '+(st.sem===1?"الأول":"الثاني")+'</div><div class="list">'+
     saved.map(function(s){
       var r=grRecord(g,s),cp=componentsFor(s,g,r),cc=gradeCalc(cp.list,r.scores,r.target);
       var shown=cc.complete?num(cc.finalPct)+"٪ · "+levelOf(cc.finalPct).name:
         cc.projectedPct!=null?"متوقع "+num(cc.projectedPct)+"٪":"لم تُدخل درجات بعد";
       return '<button class="gm st-saved" onclick="ST.setGrSubject(this.getAttribute(\'data-s\'))" data-s="'+esc(s)+'">'+
        '<div class="tt"><b>'+esc(s)+'</b><small>'+shown+" · هدفك "+AR(r.target)+"٪</small></div></button>"}).join("")+
     "</div>";
  }
  h+='<div class="sec">مستويات الأداء</div><div class="card"><table class="tbl"><tbody>'+
   LEVELS.map(function(l,i){
     var range=i===LEVELS.length-1?"أقل من ٥٠":AR(l[0])+"–"+AR(i===0?100:LEVELS[i-1][0]-1);
     return "<tr><td>"+l[1]+" ("+l[2]+")</td><td>"+range+"</td></tr>"}).join("")+
   '</tbody></table><small class="st-meta">من وثيقة تقويم تعلم الطلبة؛ النهاية الصغرى ٥٠.</small></div>';
  frame(h);
  refreshSubjSelects(g);
  var sel=document.getElementById("st-g-subj");
  if(sel)ensureOption(sel,grSubject);
  ensureAssess(g);
}
function whatIfText(wi){
  if(!wi)return "";
  var lv=levelOf(wi.pct);
  return "بهذه الدرجة يصبح مجموعك <b>"+num(wi.total)+" من "+num(wi.totalMax)+" ("+
    num(wi.pct)+"٪)</b>"+(lv?" — "+lv.name+" ("+lv.letter+")":"")+
    (wi.stillRemaining>0?"، وما زال "+window.arN(wi.stillRemaining,"درجة")+" غير محسومة في مكوّنات أخرى.":".");
}
function whatIf(v){
  var g=grade(),rec=grRecord(g,grSubject),comp=componentsFor(grSubject,g,rec);
  var wi=whatIfFinal(comp.list,rec.scores,v);
  var val=document.getElementById("st-wi-val"),out=document.getElementById("st-wi-out");
  if(val)val.textContent=AR(v)+" من "+num(comp.list.filter(function(x){return isFinalName(x.name)})[0].max);
  if(out)out.innerHTML=whatIfText(wi);
}
function ensureAssess(g){
  if(W.ASSESS){if(grAssessState!=="ready"){grAssessState="ready"}return}
  if(grAssessState==="loading"||grAssessState==="error")return;
  if(!W.loadAssess){grAssessState="error";return}
  grAssessState="loading";
  W.loadAssess().then(function(){grAssessState="ready";
    if((location.hash||"").indexOf("#/grades")===0)vGrades(g);
  }).catch(function(){grAssessState="error";
    if((location.hash||"").indexOf("#/grades")===0)vGrades(g);});
}
function retryAssess(){grAssessState="idle";vGrades(grade())}
function setSem(s){state().sem=s;persist();vGrades(grade())}
function setGrSubject(s){grSubject=s;vGrades(grade())}
function setTarget(v){var n=parseNum(v);
  if(n==null||n<0||n>100){toast("الهدف نسبة بين ٠ و١٠٠");vGrades(grade());return}
  grRecord(grade(),grSubject).target=Math.round(n);persist();vGrades(grade())}
function setScore(inp){
  var rec=grRecord(grade(),grSubject),name=inp.getAttribute("data-comp");
  if(inp.value===""){delete rec.scores[name]}
  else{
    var n=parseNum(inp.value);
    if(n==null||n<0){toast("أدخل درجة صحيحة أو اتركها فارغة");vGrades(grade());return}
    var comp=componentsFor(grSubject,grade(),rec).list.filter(function(x){return x.name===name})[0];
    if(comp&&n>comp.max){n=comp.max;toast("صُحّحت الدرجة إلى الكبرى ("+num(comp.max)+")")}
    rec.scores[name]=n;
  }
  persist();vGrades(grade());
}
function addCustom(ev){
  ev.preventDefault();
  var name=clean(document.getElementById("st-c-name").value,120);
  var max=parseNum(document.getElementById("st-c-max").value);
  if(!name||max==null||max<=0){toast("اكتب اسم المكوّن ودرجة كبرى أكبر من صفر");return false}
  var rec=grRecord(grade(),grSubject);
  if(rec.custom.some(function(x){return x.name===name})){toast("عندك مكوّن بهذا الاسم أصلاً");return false}
  rec.custom.push({name:name,max:max});
  if(!docFor(grSubject,grade())||!docFor(grSubject,grade()).table)rec.mode="custom";
  persist();toast("أُضيف المكوّن");vGrades(grade());return false;
}
function delCustom(i){var rec=grRecord(grade(),grSubject);
  var gone=rec.custom.splice(i,1)[0];
  if(gone)delete rec.scores[gone.name];
  persist();vGrades(grade())}
function useCustom(){grRecord(grade(),grSubject).mode="custom";persist();vGrades(grade())}
function useDoc(){grRecord(grade(),grSubject).mode="doc";persist();vGrades(grade())}

return Object.assign(core,{
  vTools:vTools,vPlan:vPlan,vHw:vHw,vGrades:vGrades,homeHTML:homeHTML,
  reminderBanner:reminderBanner,state:state,
  exportData:exportData,importData:importData,clearTools:clearTools,
  submitSession:submitSession,toggleSession:toggleSession,delSession:delSession,
  editSession:editSession,cancelEdit:cancelEdit,saveWeekly:saveWeekly,
  addGoal:addGoal,toggleGoal:toggleGoal,delGoal:delGoal,
  focusSet:focusSet,focusToggle:focusToggle,focusReset:focusReset,
  setHwFilter:setHwFilter,submitHw:submitHw,toggleHw:toggleHw,openHw:openHw,
  hwStatus:hwStatus,hwTemplate:hwTemplate,hwCheck:hwCheck,editHw:editHw,
  cancelHwEdit:cancelHwEdit,delHw:delHw,
  setSem:setSem,setGrSubject:setGrSubject,setTarget:setTarget,setScore:setScore,
  addCustom:addCustom,delCustom:delCustom,useCustom:useCustom,useDoc:useDoc,
  whatIf:whatIf,retryAssess:retryAssess
});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=ST;
if(typeof window!=="undefined")window.ST=ST;
