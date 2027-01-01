// أزرار ظاهرة للفريمات بدل القائمة المنسدلة؛ القائمة تبقى مخفية وتحمل القيمة
export function chips(select) {
  const row = document.createElement("div");
  row.className = "chips";
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", "الفريم");
  const mark = () => { for (const b of row.children) b.setAttribute("aria-pressed", b.value === select.value); };
  for (const o of select.options) {
    const b = Object.assign(document.createElement("button"), { type: "button", value: o.value, textContent: o.dataset.short });
    b.onclick = () => { select.value = o.value; mark(); select.dispatchEvent(new Event("change")); };
    row.append(b);
  }
  select.classList.add("sr-only");
  select.after(row);
  mark();
  return mark;
}
