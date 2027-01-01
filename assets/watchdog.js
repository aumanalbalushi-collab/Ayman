// حارس «لا تعليق أبدي»: خانة بقيت على «جارٍ…» يُقال فيها السبب بدل الدوران بلا نهاية.
// إن وصلت البيانات لاحقاً كتبها التطبيق فوق الرسالة.
setInterval(() => {
  for (const id of ["heroUpdated", "goldHome", "homeNews", "goldPrice", "goldAnalyst"]) {
    const box = document.getElementById(id);
    if (!box) continue;
    for (const el of [box, ...box.querySelectorAll("*")]) {
      if (!el.children.length && /جارٍ|جاري (جلب|التحليل)/.test(el.textContent)) el.textContent = "تعذر الوصول للمصدر الآن — حدّث الصفحة لإعادة المحاولة.";
    }
  }
}, 25000);
