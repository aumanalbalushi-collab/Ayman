# يبني ملفات sx/*.js من sx-src (محتوى من نص الكتاب) و sx-pos (مواضع العناصر على الصفحة من التعرف الضوئي)
import re,json,glob,os,hashlib

# فحص بيانات التجارب (sim.js) قبل النشر: أي خطأ يوقف البناء
def _q(a,n,pg):
    q=a.get('q')
    if q: assert len(q['o'])>=3 and len(set(q['o']))==len(q['o']) and q.get('ex'),(n,pg,'q')
    assert a.get('ti') and isinstance(a.get('ex',[]),list),(n,pg,'ti/ex')
def _react(a,n,pg):
    _q(a,n,pg); assert a['r'] and a['p'] and all(m.get('n') for m in a['r']+a['p']+a.get('d',[])),(n,pg,'react')
def _bal(a,n,pg):
    _q(a,n,pg); S=a['l']+a['r']; k=a['ans']; assert len(k)==len(S),(n,pg,'bal ans')
    E=set(e for s_ in S for e in s_['a'])
    for e in E:
        L=sum(s_['a'].get(e,0)*k[i] for i,s_ in enumerate(a['l'])); R=sum(s_['a'].get(e,0)*k[len(a['l'])+i] for i,s_ in enumerate(a['r']))
        assert L==R,(n,pg,'bal not balanced',e,L,R)
    assert all(1<=x<=9 for x in k),(n,pg,'bal range')
def _states(a,n,pg): _q(a,n,pg); assert a['mp']<a['bp'],(n,pg,'states')
def _circ(a,n,pg): _q(a,n,pg); assert a.get('mode') in ('series','parallel') and a.get('R') and a.get('V'),(n,pg,'circ')
def _calc(a,n,pg):
    _q(a,n,pg); import re as _re
    ks=set(v['k'] for v in a['vars']); used=set(_re.findall(r'[A-Za-z_]\w*',a['expr']))
    assert used<=ks and a.get('out',{}).get('n'),(n,pg,'calc vars',used-ks)
    for v in a['vars']: assert v['min']<=v['v']<=v['max'],(n,pg,'calc range',v['k'])
def _ph(a,n,pg): _q(a,n,pg); assert all(0<=m['v']<=14 for m in a['items']) and len(a['items'])>=3,(n,pg,'ph')
def _match(a,n,pg): _q(a,n,pg); assert len(a['pairs'])>=3 and len(set(x for p_ in a['pairs'] for x in p_))==2*len(a['pairs']),(n,pg,'match')
def _motion(a,n,pg): _q(a,n,pg); assert a['segs'] and all(s_['t']>0 and s_['v']>=0 for s_ in a['segs']),(n,pg,'motion')
SIMV={'react':_react,'bal':_bal,'states':_states,'circ':_circ,'calc':_calc,'ph':_ph,'match':_match,'motion':_motion}
os.makedirs('sx',exist_ok=True);ix={}
import sys
ONLY=sys.argv[1:]
for f in sorted(glob.glob('sx-src/*.json')):
    if ONLY and os.path.basename(f)[:-5] not in ONLY: continue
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
                if q.get("ex"):r["ex"]=q["ex"]  # شرح مكتوب للإجابة له الأولوية
                a0=q["o"][0];nz=lambda t:re.sub('[\u064b-\u0652ـ]','',t)
                for t in ([] if 'ex' in r else (v.get('k') or [])):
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
                if a['t'] in SIMV: SIMV[a['t']](a,n,pg)
                o['x'].append(a)
        out['p'][pg]=o
    js='__SX_BOOK('+json.dumps(n)+','+json.dumps(out,ensure_ascii=False,separators=(',',':'))+');\n'
    open(f'sx/{n}.js','w').write(js);ix[n]=hashlib.md5(js.encode()).hexdigest()[:8]
    nq=sum(len(v.get('q',[])) for v in out['p'].values());npos=sum(1 for v in out['p'].values() for q in v.get('q',[]) if 'p' in q)
    nk=sum(len(v.get('k',[])) for v in out['p'].values());nkb=sum(1 for v in out['p'].values() for k in v.get('k',[]) if len(k)>2)
    print(n,'pages',len(out['p']),'q',nq,'placed',npos,'terms',nk,'boxes',nkb,'acts',sum(len(v.get('x',[])) for v in out['p'].values()))
if not ONLY: open('sx/index.js','w').write('window.__SX_INDEX='+json.dumps(ix)+';\n')
