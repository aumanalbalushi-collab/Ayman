# يستخرج نص كل صفحة من كتب العلوم (تعرف ضوئي عربي) لبناء التجارب التفاعلية من نص الكتاب نفسه
import sys, os, json, subprocess, urllib.request, concurrent.futures as cf
import fitz
UA = {"User-Agent": "Mozilla/5.0"}
def get(f):
    for u in ["https://home.moe.gov.om/files/manaheg/" + f]:
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=300) as r:
                d = r.read()
            if d[:4] == b"%PDF": return d
        except Exception as e: print("dl fail", f, e, flush=True)
    return None
def ocr_page(args):
    png, = args
    try:
        r = subprocess.run(["tesseract", png, "-", "-l", "ara+eng", "--psm", "3"], capture_output=True, text=True, timeout=240, env=dict(os.environ, OMP_THREAD_LIMIT="1"))
        return r.stdout
    except Exception as e:
        print("page fail", png, e, flush=True); return ""
def one(f):
    out = "txt/" + f[:-4] + ".json"
    if os.path.exists(out): return
    d = get(f)
    if not d: print("MISSING", f, flush=True); return
    doc = fitz.open(stream=d, filetype="pdf"); os.makedirs("pg", exist_ok=True); jobs = []
    for i, p in enumerate(doc):
        png = "pg/%s-%d.png" % (f, i + 1); p.get_pixmap(dpi=150).save(png); jobs.append((png,))
    with cf.ThreadPoolExecutor(4) as ex: texts = list(ex.map(ocr_page, jobs))
    res = {str(i + 1): " ".join(t.split()) for i, t in enumerate(texts)}
    json.dump({"f": f, "pages": len(doc), "p": res}, open(out, "w"), ensure_ascii=False)
    for j in jobs: os.remove(j[0])
    print("done", f, len(doc), flush=True)
    save(f)
def save(f):
    subprocess.run("git add txt && git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm 'sx-text: %s' && for i in 1 2 3 4 5 6; do git pull -q --rebase origin sx-text && git push -q origin HEAD:sx-text && break; sleep $((RANDOM %% 20 + 5)); done" % f, shell=True)
if __name__ == "__main__":
  lst, k, n = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
  books = [x.strip() for x in open(lst) if x.strip()]
  for i, f in enumerate(books):
    if i % n == k: one(f)
