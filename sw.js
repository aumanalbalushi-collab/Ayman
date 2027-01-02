// غرفة التداول service worker — offline shell + last-known data resilience.
// Bump VERSION on each deploy so clients pick up the new shell.
const VERSION = "gt-v63"; // اسم الكاش فقط؛ أرقام ?v= للوحدات كما هي
// كل وحدة مرقّمة ?v=gt-v34 (gt-v19): لا خلط بين app ووحداته من نسخ مختلفة.
const SHELL = [
  ".", "index.html", "assets/app.css?v=gt-v34", "assets/app.js?v=gt-v34", "assets/analyst.mjs?v=gt-v34", "assets/crypto-bos.mjs?v=gt-v34", "assets/signal-log.mjs?v=gt-v34", "assets/integrations.mjs?v=gt-v34", "assets/methodology.mjs?v=gt-v34", "assets/gold.mjs?v=gt-v34", "assets/gold-bos.mjs?v=gt-v34", "assets/markets.mjs?v=gt-v34", "assets/free-sources.mjs?v=gt-v34", "assets/market-context.mjs?v=gt-v34", "assets/live-proof.mjs?v=gt-v34", "assets/analyst-chart.mjs?v=gt-v34", "assets/quick-find.mjs?v=gt-v34", "assets/weekly-review.mjs?v=gt-v34", "assets/news-sniper.mjs?v=gt-v34", "assets/institutions-trends.mjs?v=gt-v34",
  "watch", "lab", "assets/lab.css", "assets/theme.js", "assets/watchdog.js", "assets/start.js", "assets/data.mjs", "assets/lab-core.mjs", "assets/lab.mjs", "assets/watch-core.mjs", "assets/watch.mjs", "assets/chips.mjs", "assets/frame.mjs", "assets/paper.mjs", "assets/fund.mjs", "assets/chart.mjs", "assets/gold-verdict.mjs", "assets/today.mjs", "assets/today-ui.mjs", "assets/analyst.mjs?v=gt-v33",
  "manifest.webmanifest", "icons/favicon.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png",
];
self.addEventListener("install", (e) => {
  // cache:"reload" bypasses the HTTP cache so the versioned modules in
  // the new shell cache are the deployed ones, never a stale copy.
  // addAll مرن: فشل ملف ثانوي واحد لا يُسقط تثبيت الهيكل كله؛
  // لكن فشل نواة (index/css/js) يوقف التثبيت فيبقى القديم السليم.
  const CORE = ["index.html", "assets/app.css?v=gt-v34", "assets/app.js?v=gt-v34"];
  e.waitUntil(caches.open(VERSION).then(async (c) => {
    const results = await Promise.allSettled(SHELL.map((u) =>
      c.add(new Request(u, { cache: "reload" })).then(() => u)));
    const failed = SHELL.filter((u, i) => results[i].status === "rejected");
    if (failed.some((u) => CORE.includes(u)))
      throw new Error("core shell failed: " + failed.join(","));
    await self.skipWaiting();
  }));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  // Live market/news APIs: network only — the app itself caches last-known
  // data in localStorage and labels it, so stale prices are never silent.
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  if (e.request.mode === "navigate") {
    e.respondWith(
      fetch(e.request)
        .then((r) => {
          // الصفحة الرئيسية وحدها تُحفظ كهيكل؛ صفحة المختبر لا تحل محلها
          if (r.ok && !/\/(lab|watch)(\.html)?$/.test(url.pathname)) { // خطأ 404/500 لا يُحفظ كهيكل أوفلاين
            const copy = r.clone();
            caches.open(VERSION).then((c) => c.put("index.html", copy));
          }
          return r;
        })
        .catch(() => caches.match(url.pathname.replace(/\.html$/, ""), { ignoreSearch: true })
          .then((hit) => hit || caches.match("index.html"))));
    return;
  }
  // Static shell: stale-while-revalidate
  e.respondWith(
    caches.match(e.request).then((hit) => {
      const refresh = fetch(e.request).then((r) => {
        if (r.ok) {
          const copy = r.clone();
          caches.open(VERSION).then((c) => c.put(e.request, copy));
        }
        return r;
      }).catch(() => hit);
      return hit || refresh;
    }));
});
