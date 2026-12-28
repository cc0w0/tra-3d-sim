import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
"""蘇澳新以北的遮雨表併進 H/cov.json：mkcov25.py 掃描檔…（cvscan.py 的輸出）。580134 以南保留原表。"""
import json,sys
A=580134*2;old=json.load(open(R3D+'/H/cov.json'));D={0:{},1:{}}
for f in sys.argv[1:]:
    for s,c,w,k in json.load(open(f)):
        L,Rr=c&1,c>>4&1;m=L|((c>>2&1)|(L&Rr))<<1|Rr<<2
        if m and s*2>A:D[k][round(s*2)]=m
for k,n in((0,'S'),(1,'N')):
    g=[]
    for s in sorted(D[k]):
        m=D[k][s]
        if g and s-g[-1][1]<=3 and g[-1][2]==m:g[-1][1]=s
        else:g.append([s,s,m])
    g=[q for q in g if q[1]-q[0]>=5];v=old[n];keep=[v[i:i+3] for i in range(0,len(v),3) if v[i]<=A];old[n]=[x for q in keep+g for x in q];print(n,'保留',len(keep),'新',len(g),'段',sum(q[1]-q[0] for q in g)/2,'m')
json.dump(old,open(R3D+'/H/cov.json','w'),separators=(',',':'))
