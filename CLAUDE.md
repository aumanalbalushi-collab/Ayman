# غرفة التداول

تطبيق تداول عربي: https://ayman-trading.vercel.app (مشروع Vercel اسمه `crypto-live`).
الفرع: `claude/zealous-cerf-3s5olf` (فرع مستقل، لا يشارك تاريخ الفرع الافتراضي).

## قواعد صاحب التطبيق
- الرد بالعربية. أسماء الأصول (Bitcoin, Gold, Apple) بالإنجليزية.
- لا تلمس فرع `madrasati`: مشروع مدرسي منفصل («منهج»).
- نفس الرابط دائماً. مجاني بالكامل: بلا مفاتيح مدفوعة وبلا توكنات ذكاء اصطناعي.
- بلا ازدحام. السعر اللحظي والأسهم الأمريكية مهمة.
- يتداول على MT5 عند XM وExness، غالباً فريم 5 دقائق.
- لا تنفيذ صفقات آلياً، ولا تخزين كلمات مرور أو مفاتيح وسيط. المستودع عام.

## البنية
- `watch.html` + `assets/watch.mjs`، `watch-core.mjs`، `data.mjs`: «أسواقي».
- `assets/frame.mjs`: اختيار الفريم. `lab.html` + `lab.mjs`، `lab-core.mjs`: المختبر.
- `api/us.js`: أسهم إضافية من Yahoo. بقية الأسهم من `/api/market` (قائمة مغلقة).
- `patch.mjs` يعدّل `index.html` و`assets/app.css` وقت البناء. النسخة المحلية منهما ناتجة عن التعديل، فلا ترفعها؛ المصدر هو المنشور على Vercel.

## الاختبار والنشر
- `node --test tests/*.test.mjs`
- عند تغيير ملفات الواجهة ارفع `VERSION` في `sw.js`.
- النشر من Vercel MCP (`create_deployment`): الملفات غير المتغيرة بـ sha، والمتغيرة كنص. معاينة أولاً، طابق SHA1 عبر `list_deployment_files`، ثم `target: production`، ثم تحقق من الرابط الحي.

## نتائج الاختبارات التاريخية (يناير 2027)
- `tools/backtest.mjs` (قاعدة اختيار الفريم): لم يثبت أي فريم أنه يربح بعد السبريد.
- `tools/strategies.mjs` (SMA, RSI, MACD, Bollinger, Momentum, Mean reversion): لا شيء موثوق. MACD على BTC/ETH ربحت قليلاً على 15 د والساعة، ضمن هامش الخطأ.
- لا تعرض إشارة كتوصية، ولا تفصّل قاعدة على بيانات الاختبار.
- الذهب وفريم الدقيقة لم يُختبرا.

- `assets/start.js`: فتح "/" يحوّل إلى «أسواقي».
- `vercel.json` المحلي يختلف عن المنشور (فيه rewrite للتطوير): لا ترفعه، أشر للمنشور بـ sha.
- `assets/paper.mjs`: صفقات تجريبية (localStorage `watch:paper`)، حجم على 1%، وقفل بعد -3R في اليوم.
- دمج المدارس (4 من 6 متفقة ولا معارض، وقف 1.5 ATR وهدف 2R، سبريد 0.06%): ربح على 15 دقيقة في شهر واحد، ثم خسر على سنة 12/2025–11/2026 (BTC ETH SOL BNB XRP) بين -0.07R و-0.22R. لا يُعرض كإشارة. بيانات السنة: Binance عبر s3-ap-northeast-1.amazonaws.com/data.binance.vision.
- `api/fund.js` (SEC، أرقام CIK متحقق منها) و`assets/fund.mjs`: قسم التحليل الأساسي (CoinGecko للعملات).
