// سجل إشارات حي قابل للتحقق — موصول بواجهة BTC/ETH BOS في app.js
// (أحداث على جهاز المستخدم + بصمة + تقييم شموع مغلقة + تصدير)، بلا
// مفاتيح وبلا إرسال. حدّه الصادق: محلي على الجهاز، فلا يثبت وحده
// للعامة أن الإشارة عُرضت حيًا، ولا يُسجل ما ظهر والتطبيق مغلق؛
// السجل الخادمي العام منفصل ومفعّل (api/_server-signal-log.mjs) بنطاقه
// المعلن: توثيق إنشاء القاعدة كما اختُبرت، لا حكم دخول شخصي.
//
// مبادئ لا تتغير عند التوصيل:
// 1) أحداث append-only: لا تعديل ولا حذف؛ التصحيح حدث جديد يشير للأصل.
// 2) هوية حتمية: id من (ruleVersion|symbol|timeframe|signalCloseAt|direction)
//    فإعادة التشغيل/الازدواج لا تصنع إشارة ثانية.
// 3) سلسلة بصمة: hash كل حدث = SHA-256(prevHash + canonical(event بلا hash)).
//    البصمة تكشف التعديل اللاحق فقط إن ثُبّت رأس السلسلة خارجيًا (git/نشر دوري)؛
//    بلا تثبيت خارجي يستطيع مالك التخزين إعادة بناء سلسلة كاملة.
// 4) التقييم بالشموع المغلقة المتجاورة لا بسعر مُستطلع: وقف قبل هدف داخل
//    الشمعة، فجوة الافتتاح — ومنها افتتاح شمعة الدخول عبر الوقف/الهدف —
//    تُحسب خروجًا عند الافتتاح بعد التكاليف لا unverified، وأي فجوة
//    بيانات = unverified مستبعد من الإحصاء، لا فوز ولا خسارة مخترعة.
// 5) الدخول افتتاح الشمعة التالية لإغلاق الإشارة (مرآة الباكتيست)، لا سعر
//    إغلاق الإشارة ولا entryMid.

export const SIGNAL_LOG_VERSION = 2;
export const GENESIS_HASH = "0".repeat(64);
export const TF_MS = Object.freeze({
  "1h": 3600e3, "4h": 14400e3, "1d": 86400e3, "1w": 604800e3,
});
export const MAX_HOLD = Object.freeze({ "1h": 72, "4h": 42, "1d": 30, "1w": 12 });
export const DEFAULT_COST_PCT = 0.0024; // 0.24% ذهابًا وعودة كما في الباكتيست

const isPos = (v) => typeof v === "number" && isFinite(v) && v > 0;
const isTs = (v) => typeof v === "number" && Number.isInteger(v) && v > 0;
export const isHash64 = (v) => typeof v === "string" && /^[0-9a-f]{64}$/.test(v);
const isSignalId = (v) => typeof v === "string" && /^sig_[0-9a-f]{32}$/.test(v);
// محاذاة إغلاق الشمعة: 1h/4h/1d على حدود UTC، والأسبوعي إغلاقه اثنين UTC
// (افتتاح Binance الأسبوعي الاثنين؛ إغلاقه = اثنين تالٍ).
export function isAlignedClose(tf, ts) {
  if (!TF_MS[tf] || !isTs(ts)) return false;
  if (tf === "1w") return ts % 86400e3 === 0 && new Date(ts).getUTCDay() === 1;
  return ts % TF_MS[tf] === 0;
}

// JSON قانوني: مفاتيح مرتبة، أرقام منتهية فقط — نفس المدخل = نفس البصمة
// في المتصفح والخادم وأدوات التحقق المستقلة.
export function canonicalize(value, depth = 0) {
  if (depth > 32) throw new TypeError("canonical JSON too deep");
  if (value === null || typeof value === "string" || typeof value === "boolean")
    return JSON.stringify(value);
  if (typeof value === "number") {
    if (!isFinite(value)) throw new TypeError("non-finite number in canonical JSON");
    return JSON.stringify(value);
  }
  if (Array.isArray(value))
    return "[" + value.map((v) => canonicalize(v, depth + 1)).join(",") + "]";
  if (typeof value === "object") {
    const keys = Object.keys(value).filter((k) => value[k] !== undefined).sort();
    return "{" + keys.map((k) => JSON.stringify(k) + ":" + canonicalize(value[k], depth + 1)).join(",") + "}";
  }
  throw new TypeError("unsupported value in canonical JSON: " + typeof value);
}

export async function sha256Hex(text) {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new Error("WebCrypto subtle unavailable");
  const digest = await subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// هوية الإشارة الحتمية — منع التكرار يبدأ من هنا، لا من نافذة زمنية.
export function signalIdentity({ ruleVersion, symbol, timeframe, signalCloseAt, direction }) {
  return [ruleVersion, symbol, timeframe, signalCloseAt, direction].join("|");
}
export async function signalId(core) {
  return "sig_" + (await sha256Hex(signalIdentity(core))).slice(0, 32);
}

// حدث إنشاء الإشارة عند إغلاق شمعة الإشارة. الدخول غير معروف بعد
// (افتتاح التالية) فيبقى entry=null حتى حدث entry_filled — لا افتراض تعبئة.
export function validateSignalCore(c) {
  const errs = [];
  if (!c || typeof c !== "object" || Array.isArray(c)) return ["core not an object"];
  // بلا "|" في مكوّنات الهوية: وإلا تصادمت هويات مختلفة على نفس id.
  if (typeof c.ruleVersion !== "string" || !/^[A-Za-z0-9._-]{1,80}$/.test(c.ruleVersion))
    errs.push("ruleVersion required (1-80 chars, no |)");
  if (typeof c.symbol !== "string" || !/^[A-Z0-9._-]{1,20}$/.test(c.symbol))
    errs.push("symbol required (uppercase, 1-20 chars, no |)");
  if (!TF_MS[c.timeframe]) errs.push("timeframe unsupported");
  if (!["long", "short"].includes(c.direction)) errs.push("direction must be long|short");
  if (!isTs(c.signalCloseAt)) errs.push("signalCloseAt required (integer ms epoch)");
  else if (TF_MS[c.timeframe] && !isAlignedClose(c.timeframe, c.signalCloseAt))
    errs.push("signalCloseAt not aligned to timeframe close");
  if (!isTs(c.discoveredAt)) errs.push("discoveredAt required (integer ms epoch)");
  if (isTs(c.signalCloseAt) && isTs(c.discoveredAt) && c.discoveredAt < c.signalCloseAt)
    errs.push("discoveredAt before signalCloseAt");
  if (!isPos(c.signalClose)) errs.push("signalClose must be positive");
  if (!isPos(c.stop)) errs.push("stop must be positive");
  if (!isPos(c.target)) errs.push("target must be positive");
  const dir = c.direction === "long" ? 1 : c.direction === "short" ? -1 : 0;
  if (dir && isPos(c.signalClose) && isPos(c.stop) && isPos(c.target)) {
    if (dir * (c.signalClose - c.stop) <= 0) errs.push("stop on wrong side of signalClose");
    if (dir * (c.target - c.signalClose) <= 0) errs.push("target on wrong side of signalClose");
  }
  if (c.targets != null) {
    if (!Array.isArray(c.targets) || !c.targets.length || c.targets.length > 10 ||
        !c.targets.every(isPos))
      errs.push("targets must be 1-10 positive numbers");
    else if (dir && isPos(c.signalClose)) {
      if (c.targets.some((t) => dir * (t - c.signalClose) <= 0))
        errs.push("target in targets on wrong side of signalClose");
      for (let i = 1; i < c.targets.length; i++)
        if (dir * (c.targets[i] - c.targets[i - 1]) <= 0) {
          errs.push("targets must be strictly ordered in direction"); break;
        }
    }
  }
  if (c.costPct != null &&
      !(typeof c.costPct === "number" && isFinite(c.costPct) && c.costPct >= 0 && c.costPct < 0.1))
    errs.push("costPct out of range");
  if (c.maxHold != null &&
      !(Number.isInteger(c.maxHold) && c.maxHold > 0 && c.maxHold <= 1000))
    errs.push("maxHold must be integer 1-1000");
  if (c.score != null && !(typeof c.score === "number" && isFinite(c.score)))
    errs.push("score must be finite number or null");
  if (c.source != null && !(typeof c.source === "string" && c.source.length <= 200))
    errs.push("source must be string <=200 or null");
  if (c.candleHash != null && !isHash64(c.candleHash))
    errs.push("candleHash must be sha256 hex or null");
  if (c.gates != null) {
    if (typeof c.gates !== "object" || Array.isArray(c.gates)) errs.push("gates must be object or null");
    else {
      try {
        if (canonicalize(c.gates).length > 4096) errs.push("gates too large");
      } catch { errs.push("gates not canonicalizable (finite JSON values only)"); }
    }
  }
  return errs;
}

// شكل حدث مخزّن سليم بنيويًا (بلا إعادة حساب البصمة — تلك verifyChain).
export function validateStoredEvent(e) {
  if (!e || typeof e !== "object" || Array.isArray(e)) return ["event not an object"];
  const errs = validateSignalCore(e);
  if (e.v !== SIGNAL_LOG_VERSION) errs.push("unsupported event version");
  if (e.type !== "signal_created") errs.push("unsupported event type");
  if (!isSignalId(e.id)) errs.push("id malformed");
  if (!isHash64(e.hash)) errs.push("hash malformed");
  if (!isHash64(e.prevHash)) errs.push("prevHash malformed");
  if (e.entryCandleAt !== e.signalCloseAt) errs.push("entryCandleAt must equal signalCloseAt");
  const maxHold = e.maxHold ?? (TF_MS[e.timeframe] ? MAX_HOLD[e.timeframe] : null);
  if (TF_MS[e.timeframe] && isTs(e.signalCloseAt) && maxHold != null &&
      e.expiresAt !== e.signalCloseAt + maxHold * TF_MS[e.timeframe])
    errs.push("expiresAt inconsistent with maxHold");
  if (e.costPct == null) errs.push("costPct required on stored event");
  if (e.maxHold == null) errs.push("maxHold required on stored event");
  return errs;
}

export async function makeSignalCreatedEvent(core, prevHash = GENESIS_HASH) {
  if (!isHash64(prevHash)) throw new TypeError("prevHash must be sha256 hex");
  const errs = validateSignalCore(core);
  if (errs.length) throw new TypeError("invalid signal core: " + errs.join("; "));
  const id = await signalId(core);
  const event = {
    v: SIGNAL_LOG_VERSION, type: "signal_created", id,
    ruleVersion: core.ruleVersion, symbol: core.symbol, timeframe: core.timeframe,
    direction: core.direction, signalCloseAt: core.signalCloseAt,
    discoveredAt: core.discoveredAt, signalClose: core.signalClose,
    stop: core.stop, target: core.target,
    targets: Array.isArray(core.targets) ? [...core.targets] : [core.target],
    score: typeof core.score === "number" && isFinite(core.score) ? core.score : null,
    gates: core.gates ?? null,           // لقطة البوابات كما حُسبت وقت الإشارة
    source: core.source ?? null,         // مثال: "binance:BTCUSDT:4h"
    candleHash: core.candleHash ?? null, // بصمة شموع المدخل إن توفرت
    costPct: core.costPct ?? DEFAULT_COST_PCT,
    maxHold: core.maxHold ?? MAX_HOLD[core.timeframe],
    entryCandleAt: core.signalCloseAt,   // افتتاح الشمعة التالية = زمن إغلاق الإشارة
    expiresAt: core.signalCloseAt + (core.maxHold ?? MAX_HOLD[core.timeframe]) * TF_MS[core.timeframe],
    prevHash,
  };
  event.hash = await sha256Hex(prevHash + "\n" + canonicalize(event));
  return event;
}

// إلحاق حدث بسلسلة: idempotent بنفس id+type (إعادة تشغيل آمنة)، ويرفض
// حدثًا لا يتصل برأس السلسلة الحالي (كاتب واحد فقط؛ تعارض = توقف لا دمج صامت).
const CORE_FIELDS = ["ruleVersion", "symbol", "timeframe", "direction",
  "signalCloseAt", "signalClose", "stop", "target", "costPct", "maxHold"];
export function appendEvent(events, event) {
  if (!Array.isArray(events)) throw new TypeError("events must be array");
  const errs = validateStoredEvent(event);
  if (errs.length) throw new TypeError("invalid event: " + errs.join("; "));
  const dup = events.find((e) => e && e.id === event.id && e.type === event.type);
  if (dup) {
    // إعادة اكتشاف بنفس النواة = idempotent؛ نفس الهوية بنواة مختلفة
    // (وقف/هدف آخر) تعارض لا يُبتلع صامتًا.
    if (CORE_FIELDS.some((f) => dup[f] !== event[f]))
      throw new Error("conflicting duplicate signal id: " + event.id);
    return { events, appended: false, duplicate: true };
  }
  const head = events.length ? events[events.length - 1]?.hash : GENESIS_HASH;
  if (!isHash64(head)) throw new Error("chain head malformed — refusing to append");
  if (event.prevHash !== head)
    throw new Error(`chain mismatch: event prevHash ${event.prevHash} != head ${head}`);
  return { events: [...events, event], appended: true, duplicate: false };
}

export async function verifyChain(events) {
  if (!Array.isArray(events)) return { ok: false, index: 0, reason: "events not an array" };
  let prev = GENESIS_HASH;
  const seenIds = new Set();
  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    const errs = validateStoredEvent(e);
    if (errs.length) return { ok: false, index: i, reason: "invalid event: " + errs.join("; ") };
    if (seenIds.has(e.id)) return { ok: false, index: i, reason: "duplicate signal id" };
    seenIds.add(e.id);
    if (e.prevHash !== prev) return { ok: false, index: i, reason: "prevHash mismatch" };
    if ((await signalId(e)) !== e.id)
      return { ok: false, index: i, reason: "id does not match identity fields" };
    const { hash, ...rest } = e;
    let recomputed;
    try { recomputed = await sha256Hex(prev + "\n" + canonicalize(rest)); }
    catch { return { ok: false, index: i, reason: "event not canonicalizable" }; }
    if (recomputed !== hash) return { ok: false, index: i, reason: "hash mismatch" };
    prev = hash;
  }
  return { ok: true, count: events.length, headHash: prev };
}

// منع التداخل كما في الباكتيست: رمز+فريم واحد مفتوح بأي اتجاه.
export const overlapKey = (x) => `${x.symbol}|${x.timeframe}`;

// تقييم بالشموع المغلقة المتجاورة بدءًا من شمعة الدخول.
// candles: [{t,o,h,l,c}] بزمن فتح الشمعة. يرجع واحدًا من:
//  {status:"open"} | {status:"closed", outcome:"stop|target|timeout", r, exitAt, exitPrice}
//  {status:"unverified", reason} — فجوة/قدم/دخول مستحيل؛ يُستبعد من الإحصاء.
export function evaluateWithCandles(sig, candles, now = Date.now()) {
  if (!sig || typeof sig !== "object")
    return { status: "unverified", reason: "signal not an object" };
  const tfMs = TF_MS[sig.timeframe];
  if (!tfMs) return { status: "unverified", reason: "unsupported timeframe" };
  if (!["long", "short"].includes(sig.direction) ||
      !isPos(sig.stop) || !isPos(sig.target) || !isAlignedClose(sig.timeframe, sig.signalCloseAt) ||
      (sig.entryCandleAt != null && sig.entryCandleAt !== sig.signalCloseAt))
    return { status: "unverified", reason: "invalid signal fields" };
  const dir = sig.direction === "long" ? 1 : -1;
  const maxHold = sig.maxHold ?? MAX_HOLD[sig.timeframe];
  const costPct = sig.costPct ?? DEFAULT_COST_PCT;
  if (!(Number.isInteger(maxHold) && maxHold > 0 && maxHold <= 1000) ||
      !(typeof costPct === "number" && isFinite(costPct) && costPct >= 0 && costPct < 0.1))
    return { status: "unverified", reason: "invalid maxHold/costPct" };
  if (!isFinite(now)) now = Date.now();
  // شمعة سليمة: محاذاة فريم + OHLC متسقة (h أعلى الكل، l أدنى الكل).
  // المتناقضة تُعامل كمفقودة، والمكررة بقيم مختلفة غامضة فتُستبعد —
  // لا «آخر نسخة تفوز» صامتًا يصنع هدفًا/وقفًا.
  const byT = new Map(), ambiguous = new Set();
  for (const c of candles || []) {
    if (!c || !isTs(c.t) ||
        (sig.timeframe === "1w"
          ? !(c.t % 86400e3 === 0 && new Date(c.t).getUTCDay() === 1)
          : c.t % tfMs !== 0) ||
        ![c.o, c.h, c.l, c.c].every(isPos) ||
        c.h < Math.max(c.o, c.c) || c.l > Math.min(c.o, c.c)) continue;
    const prevC = byT.get(c.t);
    if (prevC && (prevC.o !== c.o || prevC.h !== c.h || prevC.l !== c.l || prevC.c !== c.c)) {
      ambiguous.add(c.t); byT.delete(c.t);
    } else if (!ambiguous.has(c.t)) byT.set(c.t, c);
  }
  const entryCandle = byT.get(sig.entryCandleAt ?? sig.signalCloseAt);
  if (!entryCandle) {
    return now > sig.signalCloseAt + tfMs
      ? { status: "unverified", reason: "entry candle missing after its close" }
      : { status: "open", reason: "awaiting entry candle" };
  }
  const entry = entryCandle.o; // افتتاح التالية — مرآة الباكتيست
  const risk = Math.abs(entry - sig.stop);
  // risk صفرية تعني الافتتاح عند الوقف تمامًا: فرع فجوة الدخول في
  // الحلقة يحسمها على المخاطرة المخططة، فلا unverified مبكرة هنا.
  const costR = risk ? (costPct * entry) / risk : 0;
  const rOf = (exit) => +(dir * (exit - entry) / risk - costR).toFixed(4);

  for (let j = 0; j < maxHold; j++) {
    const t = (sig.entryCandleAt ?? sig.signalCloseAt) + j * tfMs;
    const c = byT.get(t);
    if (!c) {
      // فجوة قبل اكتمال المهلة: إن مرّ زمن إغلاقها فالنتيجة غير قابلة للتحقق.
      return now >= t + tfMs
        ? { status: "unverified", reason: `missing candle at ${t}`, entry }
        : { status: "open", entry };
    }
    if (t + tfMs > now) return { status: "open", entry }; // شمعة جارية لا تحسم
    if (j === 0) {
      // فجوة افتتاح شمعة الدخول عبر الوقف/الهدف كما في الباكتيست:
      // صفقة مغلقة موثقة خروجها عند الافتتاح نفسه لا unverified
      // مستبعدة. الدخول والخروج عند الافتتاح فلا ربح/خسارة سعرية،
      // وR من الدخول الضمني (الوقف ± المخاطرة المخططة) إلى الافتتاح
      // المراجَع، لا خسارة تكلفة فقط تضخّم الإثبات الحي. مقاسة على المخاطرة المخططة
      // (الوقف→الهدف = 4R في هندسة 3R) لا على مسافة شبه صفرية بين
      // الافتتاح المتجاوز والوقف تضخّم التكلفة عبثًا. الحسم بعد
      // إغلاق الشمعة فقط (فحص الجارية أعلاه) فلا يتحرر التداخل
      // مبكرًا أثناء تشكّلها، والوقف المتجاوَز عند الافتتاح يسبق
      // أي هدف تلمسه الشمعة بعد ذلك.
      const gapStop = dir === 1 ? c.o <= sig.stop : c.o >= sig.stop;
      const gapTarget = dir === 1 ? c.o >= sig.target : c.o <= sig.target;
      if (gapStop || gapTarget) {
        const plannedRisk = Math.abs(sig.target - sig.stop) / 4;
        if (!plannedRisk) return { status: "unverified", reason: "zero planned risk", entry };
        const implicitEntry = sig.stop + dir * plannedRisk;
        const gapCostR = (costPct * implicitEntry) / plannedRisk;
        return { status: "closed", outcome: gapStop ? "stop" : "target",
          entry: implicitEntry, exitPrice: c.o, exitAt: t,
          r: +(dir * (c.o - implicitEntry) / plannedRisk - gapCostR).toFixed(4),
          costR: +gapCostR.toFixed(4) };
      }
    }
    if (j > 0) { // فجوة افتتاح: الخروج بسعر الافتتاح الفعلي
      if (dir === 1 ? c.o <= sig.stop : c.o >= sig.stop)
        return { status: "closed", outcome: "stop", entry, exitPrice: c.o, exitAt: t, r: rOf(c.o), costR: +costR.toFixed(4) };
      if (dir === 1 ? c.o >= sig.target : c.o <= sig.target)
        return { status: "closed", outcome: "target", entry, exitPrice: c.o, exitAt: t, r: rOf(c.o), costR: +costR.toFixed(4) };
    }
    const stopHit = dir === 1 ? c.l <= sig.stop : c.h >= sig.stop;
    const tgtHit = dir === 1 ? c.h >= sig.target : c.l <= sig.target;
    if (stopHit) // وقف قبل هدف عند اجتماعهما في شمعة واحدة — المحافظ دائمًا
      return { status: "closed", outcome: "stop", entry, exitPrice: sig.stop, exitAt: t + tfMs, r: rOf(sig.stop), costR: +costR.toFixed(4) };
    if (tgtHit)
      return { status: "closed", outcome: "target", entry, exitPrice: sig.target, exitAt: t + tfMs, r: rOf(sig.target), costR: +costR.toFixed(4) };
    if (j === maxHold - 1)
      return { status: "closed", outcome: "timeout", entry, exitPrice: c.c, exitAt: t + tfMs, r: rOf(c.c), costR: +costR.toFixed(4) };
  }
  return { status: "open", entry };
}

// حالة تداخل سابقة لنفس رمز+فريم (gt-v23): مفتوحة أو unverified غير
// منتهية تمنع إلحاقًا/وسمًا جديدًا. فجوة افتتاح الدخول عبر الوقف/
// الهدف صفقة مغلقة موثقة في التقييم الحالي، فلا استثناء يحرّر
// التداخل من صف unverified قديم بهذا السبب قبل انتهائه/إعادة تقييمه.
// تعذّر التقييم نفسه لا يفتح الباب.
export function overlapState(rows, sig, now = Date.now()) {
  if (!Array.isArray(rows) || !sig) return { blocked: true, status: "unknown",
    reason: "تعذّر تحقق انفتاح إشارة سابقة — محجوبة، مراقبة فقط." };
  const prior = rows.filter((r) => r && r.symbol === sig.symbol &&
    r.timeframe === sig.timeframe && r.signalCloseAt !== sig.signalCloseAt);
  if (prior.some((r) => r.status === "open"))
    return { blocked: true, status: "open",
      reason: "إشارة مراقبة مفتوحة أصلًا لنفس الرمز والفريم — محجوبة، تداخل/مراقبة فقط." };
  if (prior.some((r) => r.status === "unverified" &&
      (r.expiresAt ?? Infinity) > now))
    return { blocked: true, status: "unverified",
      reason: "سابقة غير قابلة للتحقق وغير منتهية لنفس الرمز والفريم — محجوبة، تداخل/مراقبة فقط حتى تُحسم." };
  return { blocked: false, status: "clear", reason: "" };
}

// إحصاء صادق: المغلقة الموثقة فقط في المقام؛ unverified تُعدّ وتُعرض منفصلة.
export function signalStats(rows) {
  if (!Array.isArray(rows)) rows = [];
  const closed = rows.filter((r) => r && r.status === "closed" &&
      typeof r.r === "number" && isFinite(r.r))
    .sort((a, b) => (isFinite(a.exitAt) ? a.exitAt : 0) - (isFinite(b.exitAt) ? b.exitAt : 0));
  const unverified = rows.filter((r) => r && r.status === "unverified").length;
  const open = rows.filter((r) => r && r.status === "open").length;
  if (!closed.length)
    return { closed: 0, open, unverified, wins: 0, winRate: null, avgR: null, profitFactor: null, maxDrawdownR: null, totalR: 0 };
  const wins = closed.filter((r) => r.r > 0);
  const grossWin = wins.reduce((s, r) => s + r.r, 0);
  const grossLoss = -closed.filter((r) => r.r < 0).reduce((s, r) => s + r.r, 0);
  let cum = 0, peak = 0, maxDd = 0;
  for (const r of closed) { cum += r.r; peak = Math.max(peak, cum); maxDd = Math.max(maxDd, peak - cum); }
  return {
    closed: closed.length, open, unverified, wins: wins.length,
    winRate: +(wins.length / closed.length * 100).toFixed(1),
    avgR: +(closed.reduce((s, r) => s + r.r, 0) / closed.length).toFixed(4),
    totalR: +cum.toFixed(4),
    profitFactor: grossLoss ? +(grossWin / grossLoss).toFixed(3) : null,
    maxDrawdownR: +maxDd.toFixed(4),
  };
}

// تصدير JSON مع بيان (manifest) يثبّت العدد ورأس السلسلة وقت التصدير.
export function exportJSON(events, exportedAt = Date.now()) {
  if (!Array.isArray(events)) events = [];
  return JSON.stringify({
    format: "gt-signal-log", version: SIGNAL_LOG_VERSION, exportedAt,
    count: events.length,
    headHash: events.length
      ? (typeof events[events.length - 1]?.hash === "string"
          ? events[events.length - 1].hash : null)
      : GENESIS_HASH,
    events,
  }, null, 2);
}

const csvCell = (v) => {
  if (typeof v === "number" && isFinite(v)) return String(v); // R سالب رقم لا صيغة
  let s = v == null ? "" : String(v);
  // منع حقن صيغ جداول: بادئة صيغة ولو سبقتها مسافات/تاب، إلا رقمًا صريحًا.
  if (/^\s*[=+\-@]/.test(s) && !/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(s.trim()))
    s = "'" + s;
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
export function exportCSV(rows) {
  const cols = ["id", "ruleVersion", "symbol", "timeframe", "direction",
    "signalCloseAt", "discoveredAt", "signalClose", "entry", "stop", "target",
    "status", "outcome", "exitAt", "exitPrice", "r", "hash"];
  const lines = [cols.join(",")];
  for (const r of Array.isArray(rows) ? rows : [])
    lines.push(cols.map((c) => csvCell(r?.[c])).join(","));
  return lines.join("\n") + "\n";
}

// سجلات قديمة (entryMid مفترض/بلا مهلة) لا تُرقّى لموثقة بأثر رجعي.
export function migrateLegacy(record) {
  return { ...record, status: "unverified", reason: "legacy record: entry/expiry unverifiable", r: null };
}

// ── تنقية مدخلات التخزين المحلي (قيمة تالفة لا تكسر الواجهة) ──
export function sanitizeEvents(value) {
  if (!Array.isArray(value)) return [];
  // صارمة: حدث تالف الشكل يُسقط، فينكسر اتصال السلسلة ظاهرًا في
  // verifyChain بدل أن يمرّ بقيم فاسدة (maxHold سالب/تكلفة سالبة…)
  // إلى التقييم والإحصاء.
  return value.filter((e) => validateStoredEvent(e).length === 0);
}
export function sanitizeLegacyRecords(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((r) => r && typeof r === "object" &&
    typeof r.symbol === "string" && typeof r.timeframe === "string" &&
    ["long", "short"].includes(r.direction) && isTs(r.createdAt) &&
    isPos(r.stop) && Array.isArray(r.targets) && r.targets.some(isPos));
}
// تقليم السجل القديم: أقدم مفتوحة لكل رمز+فريم (عدم تداخل كما في
// الباكتيست، بأي اتجاه)، وكل المغلقة الفريدة — الأحدث لا يُحذف أبدًا
// لصالح الأقدم (خطأ gt-v12: كان يبقي الأقدم ويحذف الحديث <6 ساعات).
export function pruneLegacySignalLog(log) {
  const rows = sanitizeLegacyRecords(log);
  const openKeys = new Set(), seenClosed = new Set(), out = [];
  for (const x of [...rows].sort((a, b) => a.createdAt - b.createdAt)) {
    if (x.outcome === "open") {
      const k = overlapKey(x);
      if (openKeys.has(k)) continue;
      openKeys.add(k);
    } else {
      const k = [x.symbol, x.timeframe, x.direction, x.createdAt, x.entry ?? x.entryMid].join("|");
      if (seenClosed.has(k)) continue;
      seenClosed.add(k);
    }
    out.push(x);
  }
  return out.sort((a, b) => b.createdAt - a.createdAt).slice(0, 200);
}
