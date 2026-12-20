import json,sys,re,difflib,os
def nz(s):
    s=re.sub(r'[\u064B-\u0652\u0640]','',s)
    s=s.translate(str.maketrans('أإآىةؤئ','اااييوي'))
    return re.sub(r'[^\u0621-\u064Aa-zA-Z0-9]','',s)
def score(a,b):
    if not a or not b:return 0
    m=difflib.SequenceMatcher(None,a,b,autojunk=False)
    return sum(x.size for x in m.get_matching_blocks() if x.size>=3)/len(a)
def best(lines,anchor):
    a=nz(anchor)[:45];bs,bi=0,None
    for i,l in enumerate(lines):
        t=nz(l[4]);t2=t+(nz(lines[i+1][4]) if i+1<len(lines) else '')
        s=max(score(a,t),score(a,t2)*0.97)
        if s>bs:bs,bi=s,i
    return (bi,bs) if bs>=0.55 else (None,bs)
n=sys.argv[1];src=json.load(open(f'/vercel/in/{n}.json'));B=json.load(open(f'/vercel/w/box/{n}.json'))
out={};miss=0;tot=0
for pg,v in src['p'].items():
    lines=B.get(str(int(pg)),[]);o={}
    for key in ('k','q'):
        res=[]
        for it in v.get(key,[]):
            tot+=1
            if key=='k':anc=it[2] if len(it)>2 else it[1]
            else:anc=it.get('a') or re.sub(r'^الكتاب:\s*','',it.get('why',''))
            i,s=best(lines,anc)
            if i is None and key=='k':i,s=best(lines,it[0])
            if i is None:miss+=1;res.append(0);continue
            l=lines[i]
            if key=='k':res.append([round(l[0]),round(l[1]),round(l[2]),round(l[3])])
            else:res.append([round(max(4,l[0]-3)),round((l[1]+l[3])/2)])
        o[key]=res
    out[pg]=o
json.dump(out,open(f'/vercel/srv/{n}.pos.json','w'),separators=(',',':'))
print(n,'items',tot,'miss',miss)
