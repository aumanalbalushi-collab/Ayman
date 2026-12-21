# مرور ثانٍ على كل عناصر زاويتي: يلتقط كل الملفات (files/zawity و images/zawity/file) ويحدّث zmeta.json
import json, re, time, urllib.request
from zcrawl_lib import get, main_part, txt, size_url
m = json.load(open("zmeta.json")); added = 0
RX = re.compile(r'(?:src|href)="/?((?:files/zawity|images/zawity/file)/([A-Za-z0-9._-]+\.(pdf|mp3|m4a|wav|ogg)))"', re.I)
for iid, it in m["items"].items():
    h = main_part(get("ar/zawity/%d/show/%s" % (it["c"], iid))); have = {f["f"] for f in it.get("files", [])}
    for f in it.get("files", []): f.setdefault("u", "files/zawity/" + f["f"])
    for mm in RX.finditer(h):
        u, f = mm.group(1), mm.group(2)
        if f in have: continue
        have.add(f); ctx = txt(h[max(0, mm.start() - 600):mm.start()])[-120:]
        it.setdefault("files", []).append({"f": f, "u": u, "kind": "pdf" if f.lower().endswith(".pdf") else "audio", "ctx": ctx, "n": size_url(u)}); added += 1
        print("added", iid, u, flush=True)
print("added", added, flush=True)
json.dump(m, open("zmeta.json", "w"), ensure_ascii=False)
