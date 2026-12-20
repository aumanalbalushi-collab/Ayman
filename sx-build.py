# يبني ملفات sx/*.js من sx-src (محتوى من نص الكتاب) و sx-pos (مواضع العناصر على الصفحة من التعرف الضوئي)
import re,json,glob,os,hashlib
os.makedirs('sx',exist_ok=True);ix={}
for f in sorted(glob.glob('sx-src/*.json')):
    d=json.load(open(f));n=os.path.basename(f)[:-5]
    pos=json.load(open(f'sx-pos/{n}.json')) if os.path.exists(f'sx-pos/{n}.json') else {}
    out={"src":d["src"],"p":{}}
    for pg,v in d['p'].items():
        P=pos.get(pg,{});o={}
        if v.get('k'):
            o['k']=[];used=[]
            for i,t in enumerate(v['k']):
                b=(P.get('k') or [])[i] if i<len(P.get('k') or []) else 0
                if b and (b in used or b[1]<5 or b[3]-b[1]>6):b=0  # لا نغطي عنوان الصفحة أو كتلة كبيرة
                if b:used.append(b)
                o['k'].append([t[0],t[1]]+([b] if b else []))
        if v.get('q'):
            o['q']=[]
            for i,q in enumerate(v['q']):
                assert len(q['o'])>=3 and len(set(q['o']))==len(q['o']),(n,pg)
                p=(P.get('q') or [])[i] if i<len(P.get('q') or []) else 0
                r={"q":q["q"],"o":q["o"]}  # why نص مرجعي لتحديد الموضع فقط ولا يُعرض
                a0=q["o"][0];nz=lambda t:re.sub('[\u064b-\u0652ـ]','',t)
                for t in v.get('k') or []:
                    if len(a0)>2 and (nz(a0) in nz(t[0]+' '+t[1]) or (len(nz(t[0]))>4 and nz(t[0]) in nz(a0))):r["ex"]=t[0]+": "+t[1];break
                if p:r["p"]=p
                o['q'].append(r)
        if v.get('x'):
            o['x']=[]
            for a in v['x']:
                a=dict(a)
                if a['t']=='s':  # اسم الخانة يصبح رقمها كما يتوقعه المحرك
                    a['items']=[[t,(a['bins'].index(b) if isinstance(b,str) else b)] for t,b in a['items']]
                    assert all(0<=b<len(a['bins']) for _,b in a['items'])
                o['x'].append(a)
        out['p'][pg]=o
    js='__SX_BOOK('+json.dumps(n)+','+json.dumps(out,ensure_ascii=False,separators=(',',':'))+');\n'
    open(f'sx/{n}.js','w').write(js);ix[n]=hashlib.md5(js.encode()).hexdigest()[:8]
    nq=sum(len(v.get('q',[])) for v in out['p'].values());npos=sum(1 for v in out['p'].values() for q in v.get('q',[]) if 'p' in q)
    nk=sum(len(v.get('k',[])) for v in out['p'].values());nkb=sum(1 for v in out['p'].values() for k in v.get('k',[]) if len(k)>2)
    print(n,'pages',len(out['p']),'q',nq,'placed',npos,'terms',nk,'boxes',nkb,'acts',sum(len(v.get('x',[])) for v in out['p'].values()))
open('sx/index.js','w').write('window.__SX_INDEX='+json.dumps(ix)+';\n')
