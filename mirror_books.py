#!/usr/bin/env python3
"""ينسخ كتب منهج من موقع الوزارة نسخة مطابقة حرفياً (حجم + sha256) إلى مستودعات الكتب.
الكتب موزعة على ٣ أجزاء (SHARD=0,1,2) حسب ترتيب الكتالوج والحجم، كل جزء أقل من ٣٫٦ جيجا.
الملف الأكبر من 90 ميجا يُحفظ أجزاء m/<f>.000 ... وتجميعها يعطي الملف نفسه بالضبط."""
import hashlib, json, os, re, subprocess, sys, time, urllib.request

ROOT = sys.argv[1]
SHARD = int(os.environ.get("SHARD", "0"))
SRC = "aumanalbalushi-collab/Ayman"
HOST = "https://home.moe.gov.om"
UA = {"User-Agent": "Mozilla/5.0 (Linux; Android 14) manhaj-reader"}
SHARD_MAX = int(3.6 * 1073741824)
PART = 90 * 1048576
BATCH = 300 * 1048576
DEADLINE = time.time() + 5 * 3600

def get(url, tries=3, timeout=120):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout) as r:
                b = r.read(); n = r.headers.get("Content-Length")
                if n is not None and int(n) != len(b): raise IOError("short read %d/%s" % (len(b), n))
                return b
        except Exception as e:
            err = e; time.sleep(5 * (i + 1))
    raise err

def git(*a): subprocess.run(["git", "-C", ROOT] + list(a), check=True)

# خطة التوزيع: من الكتالوج وأحجام book-status (ثابتة لكل الأجزاء)
raw = "https://raw.githubusercontent.com/%s/manhaj-app/" % SRC
cat = get(raw + "catalog.js").decode("utf8")
bs = get(raw + "book-status.js").decode("utf8")
st = {u: (f, int(n)) for u, f, n in re.findall(r'"(https://home\.moe\.gov\.om/ar/manaheg/[^"]+)":\{st:"ok",pdf:"https://home\.moe\.gov\.om/files/manaheg/([A-Za-z0-9._-]+\.pdf)",sz:(\d+)', bs)}
plan, cum, seen = [], 0, set()
for u in re.findall(r'"u":"(https://home\.moe\.gov\.om/ar/manaheg/\d+/file/\d+)"', cat):
    if u in seen or u not in st: continue
    seen.add(u); f, n = st[u]
    plan.append((u[len(HOST):], f, n, min(2, cum // SHARD_MAX))); cum += n
mine = [x for x in plan if x[3] == SHARD]
print("shard", SHARD, "books", len(mine), "MB", sum(x[2] for x in mine) // 1048576)

ip = os.path.join(ROOT, "index.json")
idx = json.load(open(ip)) if os.path.exists(ip) else {}
for k in ("pages", "files"): idx.setdefault(k, {})
for k in ("big", "sha", "full"): idx.pop(k, None)  # صيغة قديمة
idx["files"] = {f: v for f, v in idx["files"].items() if isinstance(v, dict) and v.get("sha")}
todo = [x for x in mine if x[1] not in idx["files"]]
for p, f, n, s in mine: idx["pages"][p] = f
print("todo", len(todo))
if not todo: sys.exit(0)
while True:  # فحص خفيف حتى يرد موقع الوزارة
    try: get(HOST + todo[0][0], tries=1, timeout=40); break
    except Exception as e:
        print("ministry down:", e)
        if time.time() > DEADLINE - 3600: sys.exit(0)
        time.sleep(1200)

pend = 0
def save():
    global pend
    json.dump(idx, open(ip, "w"), ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    git("add", "--sparse", "-A")
    if subprocess.run(["git", "-C", ROOT, "diff", "--cached", "--quiet"]).returncode == 0: return
    git("commit", "-qm", "books: %d copied" % len(idx["files"]))
    git("push", "-q", "origin", "HEAD:" + os.environ.get("BRANCH", "books")); git("sparse-checkout", "reapply"); os.makedirs(os.path.join(ROOT, "m"), exist_ok=True)
    pend = 0

fails = 0
os.makedirs(os.path.join(ROOT, "m"), exist_ok=True)
for p, f, n, s in todo:
    if time.time() > DEADLINE or fails >= 15: break
    try:
        data = get(HOST + "/files/manaheg/" + f, timeout=900)
        if len(data) != n: print("size changed", f, n, len(data))
        if not data.startswith(b"%PDF") or b"%%EOF" not in data[-4096:]: print("not complete pdf", f); fails += 1; continue
        h = hashlib.sha256(data).hexdigest(); e = {"n": len(data), "sha": h}
        if len(data) > PART:
            e["parts"] = []
            for i in range(0, len(data), PART):
                nm = "%s.%03d" % (f, i // PART); open(os.path.join(ROOT, "m", nm), "wb").write(data[i:i + PART]); e["parts"].append(len(data[i:i + PART]))
            back = b"".join(open(os.path.join(ROOT, "m", "%s.%03d" % (f, j)), "rb").read() for j in range(len(e["parts"])))
        else:
            open(os.path.join(ROOT, "m", f), "wb").write(data); back = open(os.path.join(ROOT, "m", f), "rb").read()
        if hashlib.sha256(back).hexdigest() != h: print("write mismatch", f); fails += 1; continue
        idx["files"][f] = e; pend += len(data); fails = 0; print("ok", f, len(data))
        if pend >= BATCH: save()
    except Exception as ex:
        print("fail", f, ex); fails += 1
save()
left = [x for x in mine if x[1] not in idx["files"]]
print("done shard", SHARD, "copied", len(idx["files"]), "left", len(left))
