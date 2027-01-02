// حكم الذهب بقواعد ثابتة: بلا ذكاء اصطناعي ولا مفتاح. يحل محل «الخلاصة» العامة في صفحة الذهب.
const WORD = { long: "صاعد", short: "هابط", neutral: "بلا اتجاه" };

// عطلة تقريبية بتوقيت UTC: من مساء الجمعة 22:00 إلى مساء الأحد 22:00
export function goldClosed(now) {
  const d = new Date(now), day = d.getUTCDay(), hour = d.getUTCHours();
  return day === 6 || (day === 5 && hour >= 22) || (day === 0 && hour < 22);
}

export function goldVerdict({ h1, h4, d1, news, now = Date.now() }) {
  const trends = `ساعة ${WORD[h1] ?? "—"} · 4 ساعات ${WORD[h4] ?? "—"} · يومي ${WORD[d1] ?? "—"}`;
  const hour = new Date(now).getUTCHours();
  const why = goldClosed(now) ? "سوق الذهب مغلق (عطلة)"
    : news?.near ? `خبر قوي قريب: ${news.title}`
      : hour < 7 || hour >= 21 ? "خارج وقت السيولة (11 صباحاً إلى 1 ليلاً بتوقيت مسقط)"
        : !h1 || !h4 || !d1 ? "تعذرت قراءة أحد الفريمات"
          : h1 === "neutral" || h1 !== h4 ? "فريم الساعة و4 ساعات غير متفقين"
            : d1 !== "neutral" && d1 !== h1 ? "اليومي عكس الاتجاه"
              : null;
  return { side: why ? null : h1, why, trends };
}
