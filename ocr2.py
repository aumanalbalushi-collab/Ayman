# محاولة ثانية لكتب الصفوف ١–٤ ذات الخط المشكول: نص الملف المضمّن إن وُجد، وإلا تعرّف بدقة أعلى
import sys, os, json, subprocess
import fitz
sys.path.insert(0, ".")
from ocr import get
def ocr(png):
    r = subprocess.run(["tesseract", png, "-", "-l", "ara+eng", "--psm", "6", "--oem", "1"], capture_output=True, text=True, timeout=300)
    return r.stdout
for f in [x.strip() for x in open(sys.argv[1]) if x.strip()]:
    out = "txt2/" + f[:-4] + ".json"
    if os.path.exists(out): continue
    d = get(f)
    if not d: print("MISSING", f); continue
    doc = fitz.open(stream=d, filetype="pdf"); os.makedirs("txt2", exist_ok=True); res = {}; emb = {}
    for i, p in enumerate(doc):
        t = " ".join(p.get_text().split()); emb[str(i + 1)] = t
        png = "p.png"; p.get_pixmap(dpi=300).save(png); res[str(i + 1)] = " ".join(ocr(png).split())
    json.dump({"f": f, "pages": len(doc), "p": res, "emb": emb}, open(out, "w"), ensure_ascii=False)
    print("done", f, len(doc), "emb chars", sum(len(v) for v in emb.values()), flush=True)
    subprocess.run("git add txt2 && git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm 'sx-text v2: %s' && for i in 1 2 3 4 5; do git pull -q --rebase origin sx-text && git push -q origin HEAD:sx-text && break; sleep 9; done" % f, shell=True)
