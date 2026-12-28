import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
from n8a import *
import numpy as np
from scipy.interpolate import CubicSpline
END0=420000.
S0=float(__import__('sys').argv[1]) if len(__import__('sys').argv)>1 else 392800.
def sub(ids,a,b):  # 依 way 清單接路徑（只准走這些 way）
    av=set(ids);g2=collections.defaultdict(list)
    for i in ids:
        for x,y in zip(G[i],G[i][1:]):
            d_=math.dist(x,y);g2[key(x)].append((key(y),d_,i));g2[key(y)].append((key(x),d_,i))
    D={a:0};pr={};h=[(0,a)]
    while h:
        c,u=heapq.heappop(h)
        if u==b:break
        if c>D[u]:continue
        for v,w,i in g2[u]:
            if c+w<D.get(v,1e18):D[v]=c+w;pr[v]=(u,i);heapq.heappush(h,(c+w,v))
    o=[b];k=[]
    while o[-1]!=a:u,i=pr[o[-1]];o.append(u);k.append(i)
    return o[::-1],k[::-1]
A1=A0(S0);J1=near(P(121.3028,23.27));pa,ia=path(A1,J1)
J2=key(min((q for q in G[1534510166]),key=lambda q:min(math.dist(q,r) for r in G[646361655])))
Jn=near(P(121.3034,23.2712))
R_=[1499504549,746106049,871814587,871814589,549826731,681884743,681884746,646361645,746106051,646361661,646361655,746106050,1534510166]
L_=[1095607773,871814588,871814590,133059562,681884741,681884742,549826730,746106050,1534510166]
ps,is_=sub(R_,J1,J2);pn,in_=sub(L_,J1,J2);pz,iz=path(J2,near(END));print('右',sorted(set(is_)),'左',sorted(set(in_)))
def mk(old,oi,mid,im):
    # 舊線切到 A1
    L=LineString(old);s=L.project(Point(A1));c=0;k=0
    while c+math.dist(old[k],old[k+1])<s-3:c+=math.dist(old[k],old[k+1]);k+=1
    head=old[:k+1];hi=oi[:k]
    new=[list(x) for x in pa]+[list(x) for x in mid[1:]]+[list(x) for x in pz[1:]];ni=ia+im+iz
    P_=[];I=[]
    for a,b,i in zip(new,new[1:],ni):
        d_=math.dist(a,b);n=max(1,round(d_/60)) if d_>150 else 1
        for j in range(n):P_.append([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);I.append(i)
    P_.append(new[-1]);P_=np.array(P_);keep=[0]+[j for j in range(1,len(P_)) if math.dist(P_[j],P_[j-1])>.5];P_=P_[keep];I=[I[min(j,len(I)-1)] for j in keep]
    # 樣條起點方向接舊線
    u=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(P_,axis=0).T))]);h=np.array(head[-1])-np.array(head[-4]);h=h/np.hypot(*h);f=CubicSpline(u,P_,bc_type=((1,h),'not-a-knot'));o=[];oi2=[]
    for k in range(len(P_)-1):
        n=max(1,int((u[k+1]-u[k])//12));v=u[k]+(u[k+1]-u[k])*np.arange(n)/n;o+=[list(map(float,x)) for x in f(v)];oi2+=[I[k]]*n
    o.append(list(map(float,P_[-1])));dev=[LineString(P_).distance(Point(x)) for x in o];w=int(np.argmax(dev));print('接點',round(math.dist(head[-1],o[0]),2),'樣條最大偏移',round(max(dev),2),'在',round(s+LineString(o[:w+1] if w else o[:2]).length))
    q=head+o;i=hi+[oi2[0]]+oi2
    return q,i
sR,jR=mk(p1,d['i1'],ps,is_);sL,jL=mk(p1,d['i1'],pn,in_)
def cut(q,i,p):
    L=LineString(q);e=L.project(p);c=0
    for k in range(len(q)-1):
        w=math.dist(q[k],q[k+1])
        if c+w>=e-.01:return q[:k+1]+([[p.x,p.y]] if e-c>.3 else []),i[:k+1]
        c+=w
# 東里～玉里雙線：地圖兩股間距忽寬忽窄，照影片做成固定約 4 公尺（右股由左股平移）
def par(q1_,q2_,a,b,w=4.0,bl=160.):
    A_=LineString(q1_);B_=LineString(q2_);o=[];c=0;prev=None
    for k,p in enumerate(q1_):
        if prev is not None:c+=math.dist(prev,p)
        prev=p
        if a<c<b:
            t=B_.project(Point(p));u=B_.interpolate(t-2);v=B_.interpolate(t+2);m=B_.interpolate(t);h=math.hypot(v.x-u.x,v.y-u.y);dx,dz=(v.x-u.x)/h,(v.y-u.y)/h
            y=(m.x-dz*w,m.y+dx*w);f=min(1,min(c-a,b-c)/bl);f=f*f*(3-2*f);o.append([p[0]*(1-f)+y[0]*f,p[1]*(1-f)+y[1]*f])
        else:o.append(list(p))
    return o
sR=par(sR,sL,411180,416960)
# 圖面基準：p1＝左股、p2＝右股（畫面程式用 sw 橫距表讓逆行走右股、順行走左股）
s1,j1=sL,jL
def tail(q,ids,p):   # 從 p 之後的部分
    L=LineString(q);e=L.project(p);c=0
    for k in range(len(q)-1):
        if c>=e:return q[k:],ids[k:]
        c+=math.dist(q[k],q[k+1])
_c=0;_k=0;_L2=LineString(p2);_e=_L2.project(Point(A1))-3
while _c+math.dist(p2[_k],p2[_k+1])<_e:_c+=math.dist(p2[_k],p2[_k+1]);_k+=1
tq,ti=tail(sR,jR,Point(p2[_k]).centroid);s2=p2[:_k+1]+tq[1:];j2=d["i2"][:_k]+ti;print('N 接點',math.dist(p2[_k],tq[0]))
E_=LineString(s1).interpolate(END0);s1,j1=cut(s1,j1,E_);s2,j2=cut(s2,j2,E_)
l1,l2=LineString(s1),LineString(s2);print('長',l1.length,l2.length,len(s1),len(j1),len(s2),len(j2),math.dist(s1[-1],s2[-1]))
print('左右距',[(s,round(l2.distance(l1.interpolate(s)),2)) for s in list(range(410200,411000,50))+list(range(411000,418000,250))])
print('與舊',[(s,round(LineString(p1).distance(l1.interpolate(s)),3)) for s in(392000,392600,int(S0)-20,int(S0),int(S0)+30,int(S0)+100,393500,394000,394300)])
for nm,qq in(('S',s1),('N',s2)):
    c=0
    for x,y,z in zip(qq,qq[1:],qq[2:]):
        c+=math.dist(x,y);u=math.atan2(y[1]-x[1],y[0]-x[0]);v=math.atan2(z[1]-y[1],z[0]-y[0]);t=abs((v-u+math.pi)%(2*math.pi)-math.pi)
        if c>392000 and (t>.05 or (min(math.dist(x,y),math.dist(y,z))>.5 and t/max(1,min(math.dist(x,y),math.dist(y,z)))>1/180)):print(nm,round(c),'折',round(math.degrees(t),1),round(math.dist(x,y),1),round(math.dist(y,z),1))
json.dump(dict(p1=s1,p2=s2,i1=j1[:len(s1)-1],i2=j2[:len(s2)-1]),open((R3D+'/M/ns.json'),'w'))
