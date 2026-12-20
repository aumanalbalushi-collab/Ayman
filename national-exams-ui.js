/* ============================================================
   منهج — مرحلة ١٠ / فريق D
   «الاختبارات الوطنية ومخرجات التعلم» — واجهة لوحدة البيانات
   outcomes-national.js (المرحلة ٩، بلا واجهة حتى الآن)
   ------------------------------------------------------------
   - بيانات فقط من OUTCOMES_NATIONAL؛ لا حقائق مضافة هنا.
   - لا أرقام مواصفات/أوزان/مواعيد: جداول الإطار لم تُستخرج بعد
     (gaps في وحدة البيانات) وتُعرض صراحة كفجوة لا كحقيقة.
   - روابط رسمية فقط (home/ict.moe.gov.om) تفتح في موقع الوزارة؛
     لا إعادة استضافة ولا نماذج تدريبية مدّعاة.
   - تُحمَّل كسولاً عند فتح #/national/<grade> فقط (انظر الباتش).
   - المنطق النقي قابل للاختبار في Node: test-national-ui.js
   ============================================================ */
"use strict";
var NX = (function () {
var W = (typeof window !== "undefined") ? window : globalThis;
var GN = {1:"الأول",2:"الثاني",3:"الثالث",4:"الرابع",5:"الخامس",6:"السادس",
  7:"السابع",8:"الثامن",9:"التاسع",10:"العاشر",11:"الحادي عشر",12:"الثاني عشر"};
var ARD = "٠١٢٣٤٥٦٧٨٩";
function AR(n){ return String(n).replace(/\d/g, function(d){ return ARD[+d]; }); }
function esc(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function data(){ return (typeof OUTCOMES_NATIONAL !== "undefined") ? OUTCOMES_NATIONAL
  : (W.OUTCOMES_NATIONAL || null); }
function isNationalGrade(d, g){
  return !!(d && d.nationalTests && d.nationalTests.grades.some(function(x){ return x.g === +g; }));
}
function gradeEntry(d, g){
  if(!d || !d.nationalTests) return null;
  for(var i=0;i<d.nationalTests.grades.length;i++)
    if(d.nationalTests.grades[i].g === +g) return d.nationalTests.grades[i];
  return null;
}
function srcLink(s){
  return '<li><a class="nx-link" href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'
    + esc(s.label) + '</a><small>'+esc(s.proves)+'</small></li>';
}
/* html(g): محتوى المسار كاملاً (بلا إطار التطبيق؛ يضيفه vNational في app.js) */
function html(g){
  g = +g; if(!GN[g]) g = 7;
  var d = data();
  if(!d) return '<div class="card empty" role="alert"><b>تعذّر تحميل بيانات الاختبارات الوطنية.</b>'
    + '<p class="sub">تأكد من الاتصال ثم أعد المحاولة.</p>'
    + '<div class="row"><button class="btn" onclick="route()">إعادة المحاولة</button>'
    + '<a class="btn ghost" href="#/home">العودة للرئيسية</a></div></div>';
  var nt = d.nationalTests, lo = d.learningOutcomes, entry = gradeEntry(d, g);
  var h = '<h2 class="pt">الاختبارات الوطنية ومخرجات التعلم</h2>'
    + '<p class="sub">ما هي الاختبارات الوطنية لقياس المهارات المعرفية، ولمن تُطبق، '
    + 'وأين تجد مخرجات تعلم موادك رسمياً — من مصادر وزارة التعليم فقط، '
    + 'موثقة بتاريخ '+esc(d.verifiedOn)+'.</p>';
  /* اختيار الصف: صفوف الاختبار الوطني مميزة بنجمة ذهبية */
  h += '<div class="nx-chips" role="group" aria-label="اختيار الصف">'
    + Object.keys(GN).map(function(x){
        x = +x;
        return '<a class="nx-chip'+(x===g?" on":"")+'" href="#/national/'+x+'"'
          + (x===g?' aria-current="page"':'') + '>الصف '+GN[x]
          + (isNationalGrade(d,x)?' <span class="nx-star" aria-hidden="true">★</span><span class="nx-sr">(صف اختبار وطني)</span>':'')
          + '</a>';
      }).join("") + '</div>';
  /* بطاقة صف الطالب */
  h += '<section class="card nx-hero" aria-labelledby="nx-mygrade">'
    + '<h3 id="nx-mygrade">الصف المعروض: الصف '+GN[g]+'</h3>';
  if(entry){
    h += '<p><span class="nx-tag off">صف اختبار وطني</span> '+esc(entry.stage)
      + ' — المواد المقيسة: <b>'+entry.subjects.map(esc).join('، ')+'</b>.</p>'
      + '<p class="nx-note">'+'إن اختيرت مدرستك في العينة فهو قياس لمهاراتك الأساسية في مواد هذا الصف أعلاه، لا امتحان انتقال؛ التدريب المفيد هو إتقان مخرجات مواد الصف نفسه لا حفظ أسئلة مسربة — لا توجد نماذج رسمية منشورة للطلبة فيما فُحص (موثق '+esc(d.verifiedOn)+').'+'</p>';
  } else {
    h += '<p>الصف '+GN[g]+' ليس من صفوف الاختبارات الوطنية '
      + '(الرابع والسابع والعاشر) فيما هو موثق رسمياً؛ '
      + 'ركّز على مخرجات مواد صفك أدناه، واطّلع على الصفوف المقيسة لتستعد مبكراً.</p>';
  }
  h += '</section>';
  /* ما هي الاختبارات الوطنية */
  h += '<section class="card" aria-labelledby="nx-what"><h3 id="nx-what">'+esc(nt.title)+'</h3>'
    + '<p class="nx-owner">'+esc(nt.owner)+'</p>'
    + '<p>'+esc(nt.definition)+'</p>'
    + '<ul class="nx-list"><li>'+esc(nt.application)+'</li><li>'+esc(nt.stakes)+'</li></ul>'
    + '<h4>أدواتها</h4><ul class="nx-list">'
    + nt.tools.map(function(t){ return '<li>'+esc(t)+'</li>'; }).join("") + '</ul>'
    + '<div class="nx-grades">'
    + nt.grades.map(function(x){
        return '<a class="nx-grade'+(x.g===g?" on":"")+'" href="#/national/'+x.g+'">'
          + '<b>الصف '+GN[x.g]+'</b><small>'+esc(x.stage)+'</small>'
          + '<span>'+x.subjects.map(esc).join(' · ')+'</span></a>';
      }).join("") + '</div>'
    + '<h4>المصادر الرسمية</h4><ul class="nx-srcs">'
    + nt.sources.map(srcLink).join("") + '</ul></section>';
  /* مخرجات التعلم */
  h += '<section class="card" aria-labelledby="nx-outcomes"><h3 id="nx-outcomes">'+esc(lo.title)+'</h3>'
    + '<p class="nx-note">'+esc(lo.honestState)+'</p>'
    + '<h4>أين تجدها رسمياً؟</h4><ul class="nx-srcs">'
    + lo.whereOfficial.map(srcLink).join("") + '</ul>'
    + '<p>داخل التطبيق: توثيق وحدات المواد وأسئلتها بفهارس الكتب الرسمية جزئي ومتفاوت المستوى (درسي/وحدوي/غير موثق صفحياً بعد) ويظهر في مصدر كل سؤال، فلا يُقرأ كتوثيق شامل؛ '
    + 'ووثيقة تقويم تعلم الطلبة في <a class="nx-link" href="#/assess/'+g+'">صفحة وثيقة التقويم</a> '
    + 'تبين كيف تُقاس المخرجات بأدوات التقويم ودرجاتها.</p></section>';
  /* الفجوات الصريحة */
  h += '<section class="card nx-gaps" aria-labelledby="nx-gaps"><h3 id="nx-gaps">ما لم يُبنَ بعد — بصراحة</h3>'
    + '<ul class="nx-list">'
    + d.gaps.map(function(x){
        return '<li><b>'+esc(x.item)+':</b> '+esc(x.state)+'. <span class="nx-next">التالي: '+esc(x.next)+'.</span></li>';
      }).join("") + '</ul>'
    + '<p class="nx-note">لذلك لا يعرض التطبيق أوزاناً أو جداول مواصفات أو مواعيد '
    + 'للاختبارات الوطنية قبل استخراجها من الإطار الرسمي ومراجعتها، '
    + 'ولا يدّعي نماذج تدريبية رسمية للطلبة.</p></section>';
  return h;
}
return { html: html, isNationalGrade: isNationalGrade, gradeEntry: gradeEntry, AR: AR, esc: esc };
})();
if (typeof window !== "undefined") window.NX = NX;
if (typeof module !== "undefined" && module.exports) module.exports = NX;
