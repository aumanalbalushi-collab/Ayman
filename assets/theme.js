// يُحمّل قبل الرسم حتى لا يومض الوضع الفاتح
try {
  const saved = JSON.parse(localStorage.getItem("watch:theme"));
  document.documentElement.dataset.theme = saved || "dark";
} catch { /* التخزين محجوب: الفاتح */ }
// العمل بلا إنترنت: «أسواقي» هي صفحة البداية، فيُسجَّل منها أيضاً لا من الرئيسية وحدها
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
// النسخ الاحتياطي لصفقات «أسواقي»
if (document.getElementById && /\/watch(\.html)?$/.test(location.pathname)) addEventListener("DOMContentLoaded", () => import("./backup.mjs"));
