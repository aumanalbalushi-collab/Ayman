import { validateStoredEvent, TF_MS } from "./signal-log.mjs?v=gt-v33";

// بحث سريع عن الأصول + تخطيط تنبيه إشارة BOS داخل التطبيق (gt-v27).
// دوال نقية قابلة للاختبار: لا شبكة ولا تخزين هنا. التنبيه يقرأ السجل
// الخادمي العام فقط ولا يغيّر قواعد BOS أو وسومها أو خطة الإثبات الحي،
// ويعمل عند فتح التطبيق — ليس إشعارًا خلفيًا مدفوعًا ولا واتساب.

export const ASSET_CATALOG = Object.freeze([
  { id: "gold", symbol: "XAU/USD", name: "الذهب", market: "gold", view: "gold",
    label: "محلل الذهب وقاعدة BOS ساعة", keywords: "gold xau ذهب" },
  { id: "BTC", symbol: "BTC", name: "بيتكوين", market: "crypto", view: "analyst",
    label: "المحلل الذكي · BTC/ETH BOS", keywords: "bitcoin btc btcusdt بيتكوين" },
  { id: "ETH", symbol: "ETH", name: "إيثيريوم", market: "crypto", view: "analyst",
    label: "المحلل الذكي · BTC/ETH BOS", keywords: "ethereum eth ethusdt ايثيريوم إيثيريوم" },
  { id: "EUR/USD", symbol: "EUR/USD", name: "يورو / دولار", market: "fx", view: "fx",
    label: "محلل أزواج الدولار · تحليل فقط", keywords: "euro eur يورو" },
  { id: "GBP/USD", symbol: "GBP/USD", name: "جنيه / دولار", market: "fx", view: "fx",
    label: "محلل أزواج الدولار · تحليل فقط", keywords: "pound gbp جنيه استرليني" },
  { id: "USD/JPY", symbol: "USD/JPY", name: "دولار / ين", market: "fx", view: "fx",
    label: "محلل أزواج الدولار · تحليل فقط", keywords: "yen jpy ين ياباني" },
  { id: "USD/CHF", symbol: "USD/CHF", name: "دولار / فرنك", market: "fx", view: "fx",
    label: "محلل أزواج الدولار · تحليل فقط", keywords: "franc chf فرنك سويسري" },
  { id: "AUD/USD", symbol: "AUD/USD", name: "أسترالي / دولار", market: "fx", view: "fx",
    label: "محلل أزواج الدولار · تحليل فقط", keywords: "aussie aud استرالي أسترالي" },
  { id: "USD/CAD", symbol: "USD/CAD", name: "دولار / كندي", market: "fx", view: "fx",
    label: "محلل أزواج الدولار · تحليل فقط", keywords: "canadian cad كندي" },
  { id: "NZD/USD", symbol: "NZD/USD", name: "نيوزيلندي / دولار", market: "fx", view: "fx",
    label: "محلل أزواج الدولار · تحليل فقط", keywords: "kiwi nzd نيوزيلندي" },
  { id: "SPY", symbol: "SPY", name: "صندوق يتتبع S&P 500", market: "stocks", view: "stocks",
    label: "محلل الأسهم الأمريكية · تحليل فقط", keywords: "spy sp500 s&p مؤشر" },
  { id: "QQQ", symbol: "QQQ", name: "صندوق يتتبع ناسداك 100", market: "stocks", view: "stocks",
    label: "محلل الأسهم الأمريكية · تحليل فقط", keywords: "qqq nasdaq ناسداك" },
  { id: "DIA", symbol: "DIA", name: "صندوق يتتبع داو جونز", market: "stocks", view: "stocks",
    label: "محلل الأسهم الأمريكية · تحليل فقط", keywords: "dia dow داو جونز" },
  { id: "AAPL", symbol: "AAPL", name: "آبل", market: "stocks", view: "stocks",
    label: "محلل الأسهم الأمريكية · تحليل فقط", keywords: "apple aapl ابل آبل" },
  { id: "MSFT", symbol: "MSFT", name: "مايكروسوفت", market: "stocks", view: "stocks",
    label: "محلل الأسهم الأمريكية · تحليل فقط", keywords: "microsoft msft مايكروسوفت" },
  { id: "NVDA", symbol: "NVDA", name: "إنفيديا", market: "stocks", view: "stocks",
    label: "محلل الأسهم الأمريكية · تحليل فقط", keywords: "nvidia nvda انفيديا إنفيديا" },
  { id: "AMZN", symbol: "AMZN", name: "أمازون", market: "stocks", view: "stocks",
    label: "محلل الأسهم الأمريكية · تحليل فقط", keywords: "amazon amzn امازون أمازون" },
  { id: "GOOGL", symbol: "GOOGL", name: "ألفابت", market: "stocks", view: "stocks",
    label: "محلل الأسهم الأمريكية · تحليل فقط", keywords: "alphabet google googl الفابت جوجل" },
  { id: "META", symbol: "META", name: "ميتا", market: "stocks", view: "stocks",
    label: "محلل الأسهم الأمريكية · تحليل فقط", keywords: "meta facebook ميتا فيسبوك" },
  { id: "TSLA", symbol: "TSLA", name: "تسلا", market: "stocks", view: "stocks",
    label: "محلل الأسهم الأمريكية · تحليل فقط", keywords: "tesla tsla تسلا" },
]);

const POPULAR_IDS = ["gold", "BTC", "ETH", "EUR/USD", "SPY", "NVDA"];

// تطبيع بحث عربي/إنجليزي: همزات وتاء مربوطة وألف مقصورة وتشكيل،
// وبلا فواصل حتى يطابق EURUSD وEUR/USD و«يورو دولار» الأصل نفسه.
export function normalizeSearch(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[ً-ٰٟ]/g, "")
    .replace(/[إأآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[\s/\-_.&]+/g, "");
}

export function searchAssets(query, limit = 8) {
  const q = normalizeSearch(query);
  const cap = Math.max(1, Math.min(20, Number(limit) || 8));
  if (!q) return POPULAR_IDS.map((id) => ASSET_CATALOG.find((a) => a.id === id)).filter(Boolean);
  const scored = [];
  for (const asset of ASSET_CATALOG) {
    const symbol = normalizeSearch(asset.symbol);
    const name = normalizeSearch(asset.name);
    const words = `${asset.symbol} ${asset.name} ${asset.keywords}`.split(/\s+/)
      .map(normalizeSearch).filter(Boolean);
    const hay = normalizeSearch(`${asset.symbol} ${asset.name} ${asset.keywords}`);
    let score = -1;
    if (symbol === q || name === q) score = 100;
    else if (symbol.startsWith(q) || name.startsWith(q)) score = 80;
    else if (words.some((w) => w === q)) score = 70;
    else if (words.some((w) => w.startsWith(q))) score = 60;
    else if (hay.includes(q)) score = 40;
    if (score >= 0) scored.push({ asset, score });
  }
  return scored.sort((a, b) => b.score - a.score ||
    ASSET_CATALOG.indexOf(a.asset) - ASSET_CATALOG.indexOf(b.asset))
    .slice(0, cap).map((x) => x.asset);
}

const SIGNAL_ID_RE = /^sig_[0-9a-f]{32}$/;

// حدث سجل عام صالح للتنبيه: نفس تحقق السجل نفسه (validateStoredEvent:
// بصمة/محاذاة/جهة وقف وهدف/مهلة) + تثبيت عائلتي السجل الخادمي حرفيًا —
// نسخة القاعدة والتكلفة والمهلة وهندسة 3R — فلا ينبّه حدث بقاعدة/تكلفة/
// مهلة/هدف آخر ولو سليم الشكل. هندسة 3R من الوقف والهدف المخزنين:
// المسافة بينهما 4R، والدخول الضمني على بُعد R من الوقف، ولا يتجاوز
// ملاحقة إغلاق الإشارة 0.5R كما في القاعدتين (الدخول الفعلي افتتاح
// الشمعة التالية، فلا يُشترط 3R من signalClose نفسه). تكلفة الذهب
// الخادمية $0.60/أونصة مقسومة على signalClose، والكريبتو 0.24%.
// حدث مستقبلي ولو بدقائق ليس قابلًا للتنبيه بعد ولا يُسجَّل «شوهد»
// قبل وقته فيضيع تنبيهه عند حلوله.
const ALERT_FAMILIES = [
  { symbol: "XAU", timeframe: "1h", directions: ["long", "short"],
    ruleVersion: "gold-bos-1h-1atr-3r-v2", maxHold: 72,
    costPct: (e) => 0.60 / e.signalClose },
  { symbol: "BTC", timeframe: "4h", directions: ["long"],
    ruleVersion: "structureBOS-4h1d-long-2.2atr-3r-v2", maxHold: 60,
    costPct: () => 0.0024 },
  { symbol: "BTC", timeframe: "1d", directions: ["long"],
    ruleVersion: "structureBOS-4h1d-long-2.2atr-3r-v2", maxHold: 30,
    costPct: () => 0.0024 },
  { symbol: "ETH", timeframe: "4h", directions: ["long"],
    ruleVersion: "structureBOS-4h1d-long-2.2atr-3r-v2", maxHold: 60,
    costPct: () => 0.0024 },
  { symbol: "ETH", timeframe: "1d", directions: ["long"],
    ruleVersion: "structureBOS-4h1d-long-2.2atr-3r-v2", maxHold: 30,
    costPct: () => 0.0024 },
];
export function isAlertableSignalEvent(e, now = Date.now()) {
  if (!e || typeof e !== "object" || Array.isArray(e) ||
      validateStoredEvent(e).length !== 0 ||
      !(typeof now === "number" && isFinite(now)) ||
      e.signalCloseAt > now) return false;
  const fam = ALERT_FAMILIES.find((f) => f.symbol === e.symbol &&
    f.timeframe === e.timeframe && f.directions.includes(e.direction));
  if (!fam || e.ruleVersion !== fam.ruleVersion || e.maxHold !== fam.maxHold)
    return false;
  const expectedCost = fam.costPct(e);
  if (!(Math.abs(e.costPct - expectedCost) <=
        1e-12 * Math.max(1, Math.abs(expectedCost)))) return false;
  if (!Array.isArray(e.targets) || e.targets.length !== 1 ||
      e.targets[0] !== e.target) return false;
  const dir = e.direction === "long" ? 1 : -1;
  const risk = Math.abs(e.target - e.stop) / 4; // هدف 3R: الوقف→الهدف = 4R
  if (!(risk > 0)) return false;
  const impliedEntry = e.stop + dir * risk;
  const chase = dir * (impliedEntry - e.signalClose);
  return chase <= 0.5 * risk + 1e-9 * Math.max(1, risk);
}

// منع التكرار: أول فحص على الجهاز خط أساس بلا تنبيه عن أحداث قديمة،
// وبعدها كل id جديد مرة واحدة فقط مهما تكرر الفحص أو أعيد التحميل.
// إشارة فاتت نافذة دخولها (أقدم من فريمها) أو انتهت مهلتها تُسجَّل
// شوهدة بلا تنبيه «جديدة/جاهزة» — للمراجعة في السجل لا للدخول.
export function planSignalAlerts(events, seenState, now = Date.now(), cap = 200) {
  const valid = [];
  const batchIds = new Set();
  for (const e of Array.isArray(events) ? events : []) {
    if (!isAlertableSignalEvent(e, now) || batchIds.has(e.id)) continue;
    batchIds.add(e.id);
    valid.push(e);
  }
  // مهيأة فقط بخط أساس شرعي: وقت تهيئة رقمي وكل ids بصيغة صحيحة
  // (فارغة مسموحة) — حالة تالفة جزئيًا تعيد خط الأساس لا تفيض بقديم.
  const initialized = !!seenState && typeof seenState === "object" &&
    Array.isArray(seenState.ids) &&
    typeof seenState.initializedAt === "number" &&
    isFinite(seenState.initializedAt) && seenState.initializedAt > 0 &&
    seenState.initializedAt <= now + 5 * 60e3 &&
    seenState.ids.every((id) => typeof id === "string" && SIGNAL_ID_RE.test(id));
  const seen = initialized ? [...new Set(seenState.ids)] : [];
  const seenSet = new Set(seen);
  // fresh حد صارم: [signalCloseAt, signalCloseAt+TF) — عند إغلاق شمعة
  // الدخول بالضبط فاتت النافذة، وقبل إغلاق الإشارة لا تنبيه مبكر.
  const fresh = (e) => e.expiresAt > now &&
    e.signalCloseAt <= now && now < e.signalCloseAt + TF_MS[e.timeframe];
  const unseen = initialized ? valid.filter((e) => !seenSet.has(e.id)) : [];
  const alerts = unseen.filter(fresh);
  const suppressed = unseen.length - alerts.length;
  const merged = [...seen];
  for (const e of valid) if (!seenSet.has(e.id)) { seenSet.add(e.id); merged.push(e.id); }
  const max = Math.max(20, Math.min(500, Number(cap) || 200));
  return { alerts, suppressed, seenIds: merged.slice(-max),
    initialized: true, baseline: !initialized };
}
