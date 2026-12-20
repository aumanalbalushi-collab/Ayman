# أدوات بناء طبقة التفاعل لكتب العلوم: تعرّف ضوئي على صفحات كتاب الوزارة وأماكن الأسطر
export OMP_THREAD_LIMIT=1
cd /vercel/w; mkdir -p box tb /vercel/srv /vercel/in
(sudo dnf install -y tesseract tesseract-langpack-ara >/dev/null 2>&1 || (sudo apt-get update -qq && sudo apt-get install -y -qq tesseract-ocr tesseract-ocr-ara)) > inst.log 2>&1
pip install -q pymupdf > pip.log 2>&1
one(){ n=$1
  curl -sf --retry 3 -A Mozilla/5.0 -o $n.pdf "https://home.moe.gov.om/files/manaheg/$n.pdf" || { echo "$n MISSING" >> /vercel/srv/log.txt; return; }
  mkdir -p tb/$n
  python3 -W ignore -c "
import pymupdf as f
d=f.open('$n.pdf')
for i,p in enumerate(d):
  if i>=10: p.get_pixmap(dpi=140,colorspace=f.csGRAY).save('tb/$n/%03d.png'%(i+1))
"
  rm -f $n.pdf
  ls tb/$n/*.png | xargs -P 4 -I{} sh -c 'tesseract {} {} -l ara --psm 3 tsv >/dev/null 2>&1; rm -f {}'
  python3 /vercel/t/lines.py $n
  python3 - $n <<'PY'
import json,sys
n=sys.argv[1];B=json.load(open(f'/vercel/w/box/{n}.json'));out=[]
for pg in sorted(B,key=int):
    s=' / '.join(l[4] for l in B[pg] if len(l[4])>3)
    if len(s)>80: out.append(f'### {pg}\n{s[:800]}')
t='\n'.join(out);k=36000
for i in range(0,len(t),k): open(f'/vercel/srv/{n}_{i//k}.txt','w').write(t[i:i+k])
PY
  echo "$n DONE $(ls /vercel/srv/${n}_*.txt | wc -l)" >> /vercel/srv/log.txt
}
for n in "$@"; do one $n & done; wait
echo ALLDONE >> /vercel/srv/log.txt
