// النسخة الاحتياطية: ملف واحد فيه الصفقات والمفضلة والرصيد
export const backupText = (trades, favs, capital) => JSON.stringify({ app: "abu-alina", trades, favs, capital });

export function restoreData(text, trades, favs) {
  let data;
  try { data = JSON.parse(text); } catch { data = null; }
  if (data?.app !== "abu-alina" || !Array.isArray(data.trades)) throw new Error("هذا الملف ليس نسخة من التطبيق.");
  const num = Number.isFinite;
  const good = data.trades.filter((t) => t && typeof t.id === "string" && ["long", "short"].includes(t.side) && [t.at, t.entry, t.stop, t.target].every(num));
  const mine = new Set(trades.map((t) => t.at));
  const fresh = good.filter((t) => !mine.has(t.at));
  return {
    trades: [...trades, ...fresh].sort((a, b) => a.at - b.at),
    favs: [...new Set([...favs, ...(Array.isArray(data.favs) ? data.favs : []).filter((f) => typeof f === "string")])],
    capital: data.capital > 0 ? data.capital : null,
    added: fresh.length,
  };
}

if (typeof document !== "undefined") {
  const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text ?? "", className: cls ?? "" });
  const btn = (text, onclick) => Object.assign(el("button", text), { type: "button", onclick });
  // نسخة احتياطية: السجل محفوظ على هذا الجهاز وحده
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const backup = el("details"), told = el("p", "", "note"), file = Object.assign(el("input"), { type: "file", accept: ".json,application/json", hidden: true });
  told.setAttribute("role", "status");
  const tools = el("div", "", "actions links");
  tools.append(
    btn("حفظ نسخة", () => {
      const url = URL.createObjectURL(new Blob([backupText(read("watch:paper", []), read("watch:favs", []), Number(localStorage.getItem("watch:capital")) || null)], { type: "application/json" }));
      Object.assign(el("a"), { href: url, download: `abu-alina-${new Date().toISOString().slice(0, 10)}.json` }).click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      told.textContent = "نزل الملف في «التنزيلات». احتفظ به خارج الجوال أيضاً.";
    }),
    btn("استرجاع", () => file.click()),
  );
  file.onchange = async () => {
    const picked = file.files[0];
    if (!picked) return;
    try {
      const data = restoreData(await picked.text(), read("watch:paper", []), read("watch:favs", []));
      localStorage.setItem("watch:paper", JSON.stringify(data.trades.slice(-300)));
      localStorage.setItem("watch:favs", JSON.stringify(data.favs));
      if (data.capital) localStorage.setItem("watch:capital", data.capital);
      told.textContent = `استُرجعت ${data.added} صفقة.`;
      setTimeout(() => location.reload(), 1200);
    } catch (e) {
      told.textContent = e.message;
    }
    file.value = "";
  };
  backup.append(el("summary", "نسخة احتياطية لصفقاتك"), tools, file, told);
  document.getElementById("list").before(backup);
}
