import time
# مواضع عناصر الكتاب التفاعلي على الصفحة: سطر النص الذي فيه المصطلح أو جملة السؤال (تعرف ضوئي بإحداثيات)
import sys, os, json, re, subprocess, csv, io
import fitz
from ocr import get
AR = re.compile(r'[\u064b-\u0652\u0640]')
def nz(t):
    t = AR.sub('', t or '')
    t = re.sub('[إأآٱ]', 'ا', t); t = t.replace('ة', 'ه').replace('ى', 'ي')
    return re.sub(r'[^\u0621-\u064a0-9a-zA-Z ]', ' ', t)
def toks(t): return [w for w in nz(t).split() if len(w) >= 3]
def lines(png, W, H):
    r = subprocess.run(["tesseract", png, "-", "-l", "ara+eng", "--psm", "3", "tsv"], capture_output=True, text=True, timeout=300)
    L = {}
    for row in csv.DictReader(io.StringIO(r.stdout), delimiter="\t", quoting=csv.QUOTE_NONE):
        try:
            if int(row["level"]) != 5 or not row["text"].strip(): continue
            k = (row["block_num"], row["par_num"], row["line_num"]); x, y, w, h = int(row["left"]), int(row["top"]), int(row["width"]), int(row["height"])
        except Exception: continue
        a = L.setdefault(k, [W, H, 0, 0, []]); a[0] = min(a[0], x); a[1] = min(a[1], y); a[2] = max(a[2], x + w); a[3] = max(a[3], y + h); a[4].append(row["text"])
    out = []
    for a in L.values():
        out.append(([round(a[0] * 100 / W), round(a[1] * 100 / H), round(a[2] * 100 / W), round(a[3] * 100 / H)], " ".join(nz(" ".join(a[4])).split())))
    return out
def best(LS, ref, need):
    tk = toks(ref)
    if not tk: return None
    bs, bb = 0, None
    for box, tx in LS:
        if box[1] < 5: continue
        tw = set(tx.split()); s = sum(1 for w in tk if w in tw)
        if s > bs: bs, bb = s, box
    return bb if bs >= need else None
def one(n):
    if os.path.exists("pos/" + n + ".json"): return
    src = json.load(open("sxsrc/" + n + ".json"))
    d = get(n + ".pdf")
    if not d: print("MISSING", n, flush=True); return
    doc = fitz.open(stream=d, filetype="pdf"); res = {}
    for pg, v in src["p"].items():
        i = int(pg) - 1
        if i < 0 or i >= len(doc): continue
        pix = doc[i].get_pixmap(dpi=150); pix.save("p.png"); LS = lines("p.png", pix.width, pix.height)
        K = []
        for t in v.get("k", []):
            term = " ".join(nz(t[0]).split()); b = None
            for box, tx in LS:
                if box[1] >= 5 and term and term in tx and box[3] - box[1] <= 6: b = box; break
            if not b and len(toks(t[0])) >= 2: b = best(LS, t[0], len(toks(t[0])))
            K.append(b or 0)
        Q = []
        for q in v.get("q", []):
            ref = q.get("why") or q.get("ex") or ""
            b = best(LS, ref, 3)
            Q.append([max(2, b[0] - 4), b[1]] if b else 0)
        res[pg] = {"k": K, "q": Q}
    os.makedirs("out", exist_ok=True); json.dump(res, open("out/" + n + ".json", "w"))
    print("done", n, sum(1 for v in res.values() for x in v["k"] if x), "k", sum(1 for v in res.values() for x in v["q"] if x), "q", flush=True)
    push()
def push():
    for t in range(8):
        r = subprocess.run("git fetch -q origin sx-text && git reset -q --hard FETCH_HEAD && mkdir -p pos && for f in out/*.json; do b=$(basename $f); [ -e pos/$b ] || cp $f pos/$b; done && git add pos && (git diff --cached --quiet || git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm sx-pos) && git push -q origin HEAD:sx-text", shell=True)
        if r.returncode == 0: return
        time.sleep(5 + t * 7)
k, m = int(sys.argv[1]), int(sys.argv[2])
books = sorted(f[:-5] for f in os.listdir("sxsrc") if f.endswith(".json"))
books = [b for b in books if not os.path.exists("pos/" + b + ".json")]
books.sort(key=lambda b: -int(re.search(r'g(\d+)', b).group(1)))
for i, n in enumerate(books):
    if i % m == k: one(n)
