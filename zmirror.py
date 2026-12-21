#!/usr/bin/env python3
"""ينسخ امتحانات الوزارة السابقة (زاويتي) ونماذج إجابتها نسخة مطابقة حرفياً (حجم + sha256).
يقرأ الفهرس zmeta.json من فرع zawity، ويحفظ الملفات في z/ وفهرسها z/index.json.
GRADES تحدد الصفوف التي ينسخها هذا المستودع. الملف الأكبر من 90 ميجا يُحفظ أجزاء."""
import hashlib, json, os, subprocess, sys, time, urllib.request
ROOT = sys.argv[1]
GRADES = {int(x) for x in os.environ.get("GRADES", "5,6,7,8,9,10,11,12").split(",")}
KINDS = set(os.environ.get("KINDS", "pdf,audio").split(","))
DIR = os.environ.get("DIR", "m")  # m/ مع فهرس الكتب index.json، أو z/ لفهرس مستقل
HOST = "https://home.moe.gov.om/"
UA = {"User-Agent": "Mozilla/5.0 (Linux; Android 14) manhaj-reader"}
PART, BATCH, DEADLINE = 90 * 1048576, 60 * 1048576, time.time() + 5 * 3600
def get(url, tries=3, timeout=300):
    err = None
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
meta = json.loads(get("https://raw.githubusercontent.com/aumanalbalushi-collab/Ayman/zawity/zmeta.json"))
want, src = {}, {}
for it in meta["items"].values():
    if it["g"] in GRADES:
        for f in it.get("files", []):
            if f["kind"] in KINDS: want.setdefault(f["f"], f.get("n", 0)); src.setdefault(f["f"], f.get("u") or "files/zawity/" + f["f"])
Z = os.path.join(ROOT, DIR); os.makedirs(Z, exist_ok=True)
ip = os.path.join(ROOT, "index.json") if DIR == "m" else os.path.join(Z, "index.json")
idx = json.load(open(ip)) if os.path.exists(ip) else {"files": {}}
idx.setdefault("files", {})
todo = [f for f in want if f not in idx["files"]]
print("grades", sorted(GRADES), "files", len(want), "MB", sum(want.values()) // 1048576, "todo", len(todo), flush=True)
pend = 0; cnt = 0
def save():
    global pend, cnt
    json.dump(idx, open(ip, "w"), ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    git("add", "--sparse", "-A")
    if subprocess.run(["git", "-C", ROOT, "diff", "--cached", "--quiet"]).returncode == 0: return
    git("commit", "-qm", "exams: %d copied" % len(idx["files"]))
    git("push", "-q", "origin", "HEAD:" + os.environ.get("BRANCH", "main")); git("sparse-checkout", "reapply")
    os.makedirs(Z, exist_ok=True); pend = 0; cnt = 0
fails = 0
for f in todo:
    if time.time() > DEADLINE or fails >= 25: break
    try:
        data = get(HOST + src[f])
        if f.lower().endswith(".pdf") and (not data.startswith(b"%PDF") or b"%%EOF" not in data[-4096:]):
            print("not complete pdf", f, len(data), flush=True); fails += 1; continue
        if not data: print("empty", f); fails += 1; continue
        if want[f] and len(data) != want[f]: print("size differs from index", f, want[f], len(data), flush=True)
        h = hashlib.sha256(data).hexdigest(); e = {"n": len(data), "sha": h}
        if len(data) > PART:
            e["parts"] = []
            for i in range(0, len(data), PART):
                open(os.path.join(Z, "%s.%03d" % (f, i // PART)), "wb").write(data[i:i + PART]); e["parts"].append(len(data[i:i + PART]))
            back = b"".join(open(os.path.join(Z, "%s.%03d" % (f, j)), "rb").read() for j in range(len(e["parts"])))
        else:
            open(os.path.join(Z, f), "wb").write(data); back = open(os.path.join(Z, f), "rb").read()
        if hashlib.sha256(back).hexdigest() != h: print("write mismatch", f); fails += 1; continue
        idx["files"][f] = e; pend += len(data); cnt += 1; fails = 0; print("ok", f, len(data), flush=True)
        if pend >= BATCH or cnt >= 40: save()
    except Exception as ex:
        print("fail", f, ex, flush=True); fails += 1
save()
print("done copied", len(idx["files"]), "left", len([f for f in want if f not in idx["files"]]), flush=True)
