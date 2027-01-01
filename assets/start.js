// من يفتح التطبيق يبدأ من «أسواقي»؛ ورابط «الرئيسية» داخل التطبيق يبقى يفتح كل الأدوات.
if (location.pathname === "/" && !location.hash && !location.search && !document.referrer.startsWith(location.origin + "/")) location.replace("watch");
