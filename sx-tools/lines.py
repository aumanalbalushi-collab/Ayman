import glob,os,sys,json
n=sys.argv[1];out={}
for t in sorted(glob.glob(f'/vercel/w/tb/{n}/*.tsv')):
    pg=int(os.path.basename(t)[:3]);W=H=1;L={}
    for r in open(t,encoding='utf-8').read().split('\n')[1:]:
        c=r.split('\t')
        if len(c)<12:continue
        lv,b,p,l=int(c[0]),c[2],c[3],c[4];x,y,w,h=map(int,c[6:10])
        if lv==1:W,H=w,h;continue
        if lv!=5 or not c[11].strip() or float(c[10])<0:continue
        k=(b,p,l);e=L.setdefault(k,[x,y,x+w,y+h,[]])
        e[0]=min(e[0],x);e[1]=min(e[1],y);e[2]=max(e[2],x+w);e[3]=max(e[3],y+h);e[4].append((x,c[11]))
    ls=[]
    for e in L.values():
        tx=' '.join(w for x,w in sorted(e[4],key=lambda z:-z[0]))
        ls.append([round(e[0]*100/W,1),round(e[1]*100/H,1),round(e[2]*100/W,1),round(e[3]*100/H,1),tx])
    ls.sort(key=lambda z:(z[1],-z[2]))
    out[pg]=ls
json.dump(out,open(f'/vercel/w/box/{n}.json','w'),ensure_ascii=False)
