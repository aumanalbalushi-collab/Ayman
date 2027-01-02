// يُحمّل قبل الرسم حتى لا يومض الوضع الفاتح
try {
  const saved = JSON.parse(localStorage.getItem("watch:theme"));
  document.documentElement.dataset.theme = saved || "dark";
} catch { /* التخزين محجوب: الفاتح */ }
