// حسابات صفحة «اليوم»: قواعد ثابتة بلا ذكاء اصطناعي ولا توكن.

// سوق ساخن = ثلاثة فريمات على الأقل في اتجاه واحد. القوة = متوسط درجة المحلل عليها من 10 (ليست احتمال ربح)
export function rankHot(items) {
  return items.flatMap((item) => {
    for (const side of ["long", "short"]) {
      const agree = item.reads.filter((x) => x?.direction === side);
      if (agree.length >= 3) {
        const strength = Math.round(agree.reduce((s, x) => s + Math.abs(x.score), 0) / agree.length) / 10;
        return [{ ...item, side, frames: agree.length, strength }];
      }
    }
    return [];
  }).sort((a, b) => b.strength - a.strength || b.frames - a.frames);
}

export function briefText({ name, price, change, rsi, macd, prevHigh, prevLow, last, direction }) {
  const out = [`${name} يتداول عند ${price}${Number.isFinite(change) ? `، ${change < 0 ? "منخفضاً" : "مرتفعاً"} ${Math.abs(change).toFixed(2)}%` : ""}.`];
  if (prevHigh && prevLow && last) out.push(last > prevHigh ? "السعر فوق قمة الجلسة السابقة." : last < prevLow ? "السعر تحت قاع الجلسة السابقة." : "السعر داخل نطاق الجلسة السابقة.");
  if (Number.isFinite(rsi)) out.push(`على الساعة: RSI عند ${Math.round(rsi)}${Number.isFinite(macd) ? `، وMACD ${macd > 0 ? "إيجابي" : "سلبي"}` : ""}.`);
  out.push(`القراءة العامة ${{ long: "تميل للصعود (صاعد)", short: "تميل للهبوط (هابط)", neutral: "بلا اتجاه واضح" }[direction]}.`);
  return out.join(" ");
}
