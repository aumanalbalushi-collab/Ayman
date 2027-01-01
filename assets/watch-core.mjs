const norm = (s) => s.trim().toLowerCase().replace(/[أإآ]/g, "ا");
export const filterAssets = (list, query, group = "all") =>
  list.filter((a) => (group === "all" || a.group === group) && norm(`${a.id} ${a.name}`).includes(norm(query)));
export const toggleFav = (favs, id) => (favs.includes(id) ? favs.filter((f) => f !== id) : [...favs, id]);
export const sortByFav = (list, favs) => [...list].sort((a, b) => favs.includes(b.id) - favs.includes(a.id));
export const changePct = (c) => (c.length < 2 ? null : Math.round((c.at(-1).c / c.at(-2).c - 1) * 10000) / 100);
export function linePath(values, w, h) {
  const min = Math.min(...values), span = Math.max(...values) - min;
  return values
    .map((v, i) => `${i ? "L" : "M"}${((i / (values.length - 1)) * w).toFixed(1)} ${(span ? h - ((v - min) / span) * h : h / 2).toFixed(1)}`)
    .join("");
}
