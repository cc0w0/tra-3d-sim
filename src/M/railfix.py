import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
"""側線修補（第 0～255 塊，直接改 H/site/t）：接頭左右錯位、7 公尺內的斷口、折返的線、太硬的折角。
頭城以北（256 塊起）由 gen25.py／line.py 處理，這裡不動。重跑不會再改。用法：railfix.py [只看]"""
import json,sys,numpy as np
from scipy.spatial import cKDTree
T=R3D+'/H/site/t/';DRY='只看' in sys.argv;J={};EX=set()
for i in range(256):
    if _o.path.exists(f'{T}{i:02d}.json'):J[i]=json.load(open(f'{T}{i:02d}.json'))
L=json.load(open(T+'line.json'));M=[np.array(L[k],float).reshape(-1,2).cumsum(0)/50 for k in 'SN'];KM=[cKDTree(m) for m in M]
class R:pass
A=[]
for i,j in J.items():
    O=np.array(j['o'],float)
    for r in j['R']:
        if len(r['p'])<2:continue
        x=R();x.i=i;x.r=r;x.q=np.array([p[:2] for p in r['p']],float)+O;h=r.get('h');x.h=np.array(h,float) if h and len(h)==len(r['p']) else None;x.c=False;x.new=False;A.append(x)
log=[]
def ang(q):d=np.diff(q,axis=0);a=np.arctan2(d[:,1],d[:,0]);t=np.degrees(np.diff(a));return np.abs((t+180)%360-180)
# 1. 折返：倒退不到 20 公尺的是多餘的點，其他的是好幾股串成一條，拆開
for x in list(A):
    while len(x.q)>3:
        t=ang(x.q);b=[k+1 for k in np.flatnonzero(t>120)]
        if len(b)>=2 and b[1]==b[0]+1 and np.hypot(*(x.q[b[1]]-x.q[b[0]]))<20:
            keep=[k for k in range(len(x.q)) if k not in b[:2]];x.q=x.q[keep];x.h=x.h[keep] if x.h is not None else None;x.c=True;log.append(('去倒退點',x.i));continue
        if b:
            k=b[0];y=R();y.i=x.i;y.r={**x.r};y.q=x.q[k:].copy();y.h=x.h[k:].copy() if x.h is not None else None;y.c=y.new=True;x.q=x.q[:k+1];x.h=x.h[:k+1] if x.h is not None else None;x.c=True;A.append(y);log.append(('拆開',x.i));x=y;continue
        break
# 2. 接頭
def ends():
    o=[]
    for x in A:
        for e in(0,-1):
            a,b=x.q[e],x.q[1 if e==0 else -2];d=a-b;o.append((x,e,a.copy(),d/max(np.hypot(*d),1e-6)))
    return o
def shift(x,e,v,W=30.):
    q=x.q if e==0 else x.q[::-1];s=np.r_[0,np.hypot(*np.diff(q,axis=0).T).cumsum()];W=min(W,max(s[-1]*.9,1e-6));w=np.where(s<W,.5+.5*np.cos(np.pi*np.minimum(s,W)/W),0.);q=q+w[:,None]*v;x.q=q if e==0 else q[::-1];x.c=True
E=ends();P=np.array([e[2] for e in E]);K=cKDTree(P);used=set();dense=[]
near=lambda a:min(k.query(a)[0] for k in KM)
DP=[];DI=[]
for m,x in enumerate(A):
    for u,v in zip(x.q,x.q[1:]):
        k=max(1,int(np.hypot(*(v-u))/.4));DP+=[u+(v-u)*f/k for f in range(k)];DI+=[m]*k
KD=cKDTree(np.array(DP));ID={id(x):m for m,x in enumerate(A)}
def onrail(a,*own):   # 端點已經落在別條軌的中段（道岔）
    w={ID[id(x)] for x in own};return any(DI[k] not in w for k in KD.query_ball_point(a,.45))
for d_,a,b in sorted((np.hypot(*(P[a]-P[b])),a,b) for a,b in K.query_pairs(7.2)):
    if a in used or b in used:continue
    xa,ea,pa,da=E[a];xb,eb,pb,db=E[b]
    if xa is xb or da@db>-.95:continue
    v=pb-pa;g=v@da;l=v-g*da;ll=np.hypot(*l)
    if ll<.04 and abs(g)<.25:used|={a,b};continue
    if ll>1.5 or g<-1.5 or(g>1.5 and ll>.6):continue
    if onrail(pa,xa,xb) or onrail(pb,xa,xb):continue
    ca=K.query_ball_point(pa,.35);cb=K.query_ball_point(pb,.35)
    if g>1.5 and(len(ca)>1 or len(cb)>1 or near(pa)<1.2 or near(pb)<1.2):continue     # 已經接在別的軌上
    for k in ca:shift(E[k][0],E[k][1],l/2)
    if not set(ca)&set(cb):
        for k in cb:shift(E[k][0],E[k][1],-l/2)
    t=xb.q[eb].copy();q=xa.q
    if g>.05:
        xa.q=np.vstack([t,q]) if ea==0 else np.vstack([q,t]);
        if xa.h is not None:xa.h=np.r_[xa.h[0],xa.h] if ea==0 else np.r_[xa.h,xa.h[-1]]
    else:xa.q[ea]=t
    xa.c=True;used|={a,b};log.append(('接頭',xa.i,xb.i,'左右',round(float(ll),2),'前後',round(float(g),2)))
# 3. 折角大於 6 度的磨圓（前後各讓 6 公尺以內），端點不動
n=0
for x in A:
    if len(x.q)<3 or x.r.get('g') or x.r.get('old'):continue
    t=ang(x.q)
    if not (t>6).any():continue
    q=[x.q[0]];h=[x.h[0]] if x.h is not None else None
    for k in range(1,len(x.q)-1):
        u,v,w=x.q[k-1],x.q[k],x.q[k+1];a,b=np.hypot(*(u-v)),np.hypot(*(w-v))
        if 6<t[k-1]<60 and min(a,b)>2:
            r=min(8.,a*.45,b*.45);A_,B_=v+(u-v)*r/a,v+(w-v)*r/b
            for f in(0,.25,.5,.75,1):q.append((1-f)**2*A_+2*f*(1-f)*v+f*f*B_);h is not None and h.append(x.h[k])
            n+=1
        else:q.append(v);h is not None and h.append(x.h[k])
    q.append(x.q[-1]);h is not None and h.append(x.h[-1]);x.q=np.array(q);x.h=np.array(h) if h is not None else None;x.c=True
for l in log:print(*l)
C={x.i for x in A if x.c};print('磨圓折角',n,'改圖磚',len(C),sorted(C))
if not DRY:
    for i in C:
        j=J[i];O=np.array(j['o'],float)
        for x in A:
            if x.i!=i or not x.c:continue
            x.r['p']=[[round(float(a),2),round(float(b),2)] for a,b in x.q-O];
            if x.h is not None:x.r['h']=[round(float(v),2) for v in x.h]
            if x.new:j['R'].append(x.r)
        json.dump(j,open(f'{T}{i:02d}.json','w'),ensure_ascii=False,separators=(',',':'))
