import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 頭頂遮蔽表：/tmp/cv_[abcd].json（cv.py 掃 3D 模型）→ H/cov.json；[起*2, 迄*2, 遮罩(1左 2中 4右)]
import json
D={0:{},1:{}}
for f in 'abcd':
    try:R=json.load(open(f'/tmp/cv_{f}.json'))
    except FileNotFoundError:print('缺',f);continue
    for s,c,w,k in R:
        L,Rr=c&1,c>>4&1;m=L|((c>>2&1)|(L&Rr))<<1|Rr<<2
        if m:D[k][round(s*2)]=m
out={}
for k,n in((0,'S'),(1,'N')):
    g=[]
    for s in sorted(D[k]):
        m=D[k][s]
        if g and s-g[-1][1]<=3 and g[-1][2]==m:g[-1][1]=s
        else:g.append([s,s,m])
    g=[q for q in g if q[1]-q[0]>=5];out[n]=[v for q in g for v in q];print(n,len(g),'段',sum(q[1]-q[0] for q in g)/2,'m；部分遮',sum(q[1]-q[0] for q in g if q[2]!=7)/2)
json.dump(out,open((R3D+'/H/cov.json'),'w'),separators=(',',':'))
