import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 左右股各自的圖資路徑：把每條正線 way 分左右，再各走各的
from n13a import *
import numpy as np
A=lambda L,s:near([L.interpolate(s).x,L.interpolate(s).y])
R0,ri=path(A(L2,L2.length-300),near(P(121.8404,24.8781)));RL=LineString(R0)
main=[i for i in tra if T(W[i]).get('usage')=='main' or (T(W[i]).get('name') and not T(W[i]).get('service'))]
side={}
def frame(p):
    s=RL.project(Point(p));a=RL.interpolate(max(0,s-3));b=RL.interpolate(min(RL.length,s+3));D=math.dist((a.x,a.y),(b.x,b.y));return (b.x-a.x)/D,(b.y-a.y)/D
LS={i:LineString(G[i]) for i in main if len(G[i])>1 and LineString(G[i]).distance(RL)<30}
for i,l in LS.items():
    v=[]
    for f in(.15,.3,.5,.7,.85):
        m=l.interpolate(f,normalized=True);dx,dz=frame((m.x,m.y));c=[]
        for j,k in LS.items():
            if j==i:continue
            q=k.interpolate(k.project(m));o=(q.x-m.x)*-dz+(q.y-m.y)*dx;al=abs((q.x-m.x)*dx+(q.y-m.y)*dz)
            if al<2 and 2.3<abs(o)<16:c.append(o)
        if c:v.append(min(c,key=abs))
    side[i]=(np.median(v) if v else 0)
Lset={i for i,v in side.items() if v>0};Rset={i for i,v in side.items() if v<0}   # 旁邊那股在右邊（>0）＝自己是左股
print(len(LS),len(Lset),len(Rset),[i for i,v in side.items() if v==0])
def endn(S):
    c=[key(p) for i in S for p in G[i]];q=P(121.8404,24.8781);return min(c,key=lambda a:math.dist(a,q))
# 起點：L1/L2 尾端
def start(L,S):
    q=L.interpolate(L.length-300);c=[key(p) for i in S for p in G[i]];return min(c,key=lambda a:math.dist(a,(q.x,q.y)))
Lp,li=path(start(L1,Lset),endn(Lset),av=Rset);Rp,rr=path(start(L2,Rset),endn(Rset),av=Lset)
lL,lR=LineString(Lp),LineString(Rp);print(lL.length,lR.length,'L 走到右股',[(i,round(LS[i].length) if i in LS else 0) for i in dict.fromkeys(li) if i in Rset],'R 走到左股',[(i,round(LS[i].length)) for i in dict.fromkeys(rr) if i in Lset])
o=[]
for s in range(0,int(lL.length),250):
    a=lL.interpolate(s);b=lL.interpolate(s+6);D=math.dist((a.x,a.y),(b.x,b.y));dx,dz=(b.x-a.x)/D,(b.y-a.y)/D;c=lR.interpolate(lR.project(a));o.append((s,round((c.x-a.x)*-dz+(c.y-a.y)*dx,1)))
print(o);json.dump(dict(R=Rp,ri=rr,L=Lp,li=li),open((R3D+'/M/p22.json'),'w'))
