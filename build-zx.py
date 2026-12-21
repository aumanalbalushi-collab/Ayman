#!/usr/bin/env python3
"""يبني zx.js (فهرس امتحانات الوزارة السابقة داخل التطبيق) من zmeta.json في فرع zawity.
c: {قسم: [العنوان, الصف, [أقسام فرعية], [امتحانات], عدد الملفات تحته]}
i: {امتحان: [القسم, العنوان, [[الملف, النوع a|p, المسار عند الوزارة إن اختلف]]]}"""
import json, sys, urllib.request
src = sys.argv[1] if len(sys.argv) > 1 else "https://raw.githubusercontent.com/aumanalbalushi-collab/Ayman/zawity/zmeta.json"
m = json.load(open(src)) if not src.startswith("http") else json.loads(urllib.request.urlopen(src).read())
items, cats = m["items"], m["cats"]
# كل امتحان يظهر في قسمه الحقيقي فقط (صفحات الأقسام العليا عند الوزارة تعرض «أحدث الملفات» مكررة)
own = {cid: [i for i in c["items"] if str(items.get(str(i), {}).get("c")) == cid] for cid, c in cats.items()}
def sub(cid, seen=()):
    c = cats.get(str(cid))
    if not c or cid in seen: return set()
    out = set(own[str(cid)])
    for x in c["cats"]: out |= sub(x, seen + (cid,))
    return out
KP = json.load(open("zkeypages.json")) if __import__("os").path.exists("zkeypages.json") else {}  # صفحة نموذج الإجابة الرسمي داخل الملف
C, I = {}, {}
for cid, c in cats.items():
    C[cid] = [c["t"], c["g"], c["cats"], own[cid], len(sub(int(cid)))]
for iid, it in items.items():
    fs = []
    for f in it.get("files", []):
        e = [f["f"], "a" if f["kind"] == "audio" else "p"]
        u = f.get("u")
        if u and u != "files/zawity/" + f["f"]: e.append(u)
        if KP.get(f["f"]): e += [None] * (3 - len(e)) + [None, KP[f["f"]]]
        fs.append(e)
    I[iid] = [it["c"], it.get("title") or it["t"], fs]
out = {"r": {str(g): r for g, r in m["roots"].items()}, "c": C, "i": I}
open("zx.js", "w").write("/* فهرس امتحانات الوزارة السابقة (زاويتي) — مولَّد من build-zx.py، لا تعدّله يدوياً */\nwindow.ZX=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("cats", len(C), "items", len(I), "files", sum(len(v[2]) for v in I.values()))
