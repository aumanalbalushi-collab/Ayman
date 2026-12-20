#!/usr/bin/env python3
"""ينسخ كتب منهج (catalog.js) من موقع الوزارة إلى فرع books مرة واحدة لكل كتاب.
يُشغَّل من GitHub Actions. الفرع: index.json + m/<اسم الملف>.pdf"""
import json, os, re, subprocess, sys, time, urllib.request

ROOT = sys.argv[1]
REPO = os.environ.get("REPO", "aumanalbalushi-collab/Ayman")
HOST = "https://home.moe.gov.om"
UA = {"User-Agent": "Mozilla/5.0 (Linux; Android 14) manhaj-reader"}
MAX_FILE = 95 * 1048576          # حد الملف في git هو 100 ميجا
MAX_TOTAL = int(4.5 * 1073741824)  # نبقى تحت حد GitHub المقترح (5 جيجا)
BATCH = 300 * 1048576
DEADLINE = time.time() + 5 * 3600

def get(url, tries=3, timeout=60):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout) as r:
                return r.read()
        except Exception as e:
            err = e
            time.sleep(5 * (i + 1))
    raise err

def git(*a):
    subprocess.run(["git", "-C", ROOT] + list(a), check=True)

ip = os.path.join(ROOT, "index.json")
idx = json.load(open(ip)) if os.path.exists(ip) else {}
idx.setdefault("pages", {}); idx.setdefault("files", {}); idx.setdefault("big", {})
cat = get("https://raw.githubusercontent.com/%s/manhaj-app/catalog.js" % REPO).decode("utf8")
paths = []
for u in re.findall(r'"u":"(https://home\.moe\.gov\.om(/ar/manaheg/\d+/file/\d+))"', cat):
    if u[1] not in paths: paths.append(u[1])
todo = [p for p in paths if p not in idx["pages"] or (idx["pages"][p] not in idx["files"] and idx["pages"][p] not in idx["big"])]
print("books", len(paths), "todo", len(todo))
if not todo:
    open("/tmp/mirror_done", "w").write("1"); sys.exit(0)
while True:  # فحص خفيف: كل 20 دقيقة حتى يرد موقع الوزارة
    try:
        get(HOST + todo[0], tries=1, timeout=40); break
    except Exception as e:
        print("ministry down:", e)
        if time.time() > DEADLINE - 3600: sys.exit(0)
        time.sleep(1200)

total = sum(idx["files"].values()); pend = 0; changed = 0
def save():
    global pend, changed
    if not changed: return
    json.dump(idx, open(ip, "w"), ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    git("add", "--sparse", "-A"); git("commit", "-qm", "mirror %d books" % len(idx["files"]))
    git("push", "-q", "origin", "HEAD:books"); git("sparse-checkout", "reapply")
    pend = 0; changed = 0

def shrink(f, data):
    """كتاب أكبر من 95 ميجا: نضغط صوره بنفس عدد الصفحات (ghostscript)"""
    a, b = "/tmp/big.pdf", "/tmp/small.pdf"
    open(a, "wb").write(data)
    try:
        subprocess.run(["gs", "-q", "-dNOPAUSE", "-dBATCH", "-dSAFER", "-sDEVICE=pdfwrite", "-dPDFSETTINGS=/ebook",
                        "-dColorImageResolution=130", "-dGrayImageResolution=130", "-sOutputFile=" + b, a], check=True, timeout=1800)
        out = open(b, "rb").read()
        print("shrunk", f, len(data), "->", len(out))
        return out if out.startswith(b"%PDF") and len(out) < len(data) else data
    except Exception as e:
        print("gs failed", f, e); return data

fails = 0
for p in todo:
    if time.time() > DEADLINE or fails >= 15: break
    try:
        html = get(HOST + p).decode("utf8", "replace")
        m = re.search(r"files/manaheg/([A-Za-z0-9._-]+\.pdf)", html)
        if not m: print("no file", p); fails += 1; continue
        f = m.group(1); idx["pages"][p] = f; changed = 1
        if f in idx["files"] or f in idx["big"]: continue
        data = get(HOST + "/files/manaheg/" + f, timeout=300)
        if not data.startswith(b"%PDF"): print("not pdf", f); fails += 1; continue
        if len(data) > MAX_FILE: data = shrink(f, data)
        if len(data) > MAX_FILE: idx["big"][f] = len(data); print("big", f, len(data)); continue
        if total + len(data) > MAX_TOTAL: print("storage limit reached"); idx["full"] = 1; break
        os.makedirs(os.path.join(ROOT, "m"), exist_ok=True)
        open(os.path.join(ROOT, "m", f), "wb").write(data)
        idx["files"][f] = len(data); total += len(data); pend += len(data); fails = 0
        print("ok", f, len(data))
        if pend >= BATCH: save()
    except Exception as e:
        print("fail", p, e); fails += 1
save()
left = [p for p in paths if p not in idx["pages"] or (idx["pages"][p] not in idx["files"] and idx["pages"][p] not in idx["big"])]
print("mirrored", len(idx["files"]), "big", len(idx["big"]), "left", len(left), "MB", total // 1048576)
if not left or idx.get("full"): open("/tmp/mirror_done", "w").write("1")
