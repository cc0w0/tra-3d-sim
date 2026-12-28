import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
from n6 import *
END0=394500.
def cutL(l,s1):
    c=0
    for k in range(len(l)-1):
        d_=math.dist(l[k],l[k+1])
        if c+d_>=s1:
            f=(s1-c)/d_;return l[:k+1]+[[l[k][0]+(l[k+1][0]-l[k][0])*f,l[k][1]+(l[k+1][1]-l[k][1])*f]],k+1
        c+=d_
    return l,len(l)-1
def via(pts,av=()):
    p=[];ids_=[]
    for a,b in zip(pts,pts[1:]):
        r,k=path(near(a),near(b),av,1);p+=r if not p else r[1:];ids_+=k
    return p,ids_
def nd(i,s):return min(G[i],key=lambda z:abs(L.project(Point(z))-s))
def sub(i,s0,s1,o=0):   # 取某條 way 在 s0..s1 的節點，往北排
    g_=[list(q) for q in G[i] if s0-.01<=L.project(Point(q))<=s1+.01]
    return g_ if L.project(Point(g_[0]))<L.project(Point(g_[-1])) else g_[::-1]
# S：月台照第 14 批（右邊正線），出站後 349900～349990 走渡線到左邊正線（影片 421 次全程走左邊）
c_=0;q1=[];i1=[]
for k in range(len(p1)-1):
    q1.append(p1[k])
    if c_+math.dist(p1[k],p1[k+1])>349890:break
    i1.append(d['i1'][k]);c_+=math.dist(p1[k],p1[k+1])
Lw=LineString(G[133059611]);La=L.interpolate(349900);q1.append([La.x,La.y]);i1.append(857555699)
pr=Lw.project(L.interpolate(349990));fw=L.project(Lw.interpolate(0))<L.project(Lw.interpolate(Lw.length))
a_=Lw.interpolate(pr);q1.append([a_.x,a_.y]);i1.append(133059611)
rest=[list(q) for q in(G[133059611] if fw else G[133059611][::-1]) if L.project(Point(q))>350000]
q1+=rest;i1+=[133059611]*len(rest)
def rail(s,o):return min(xs(s),key=lambda t:abs(t[0]-o))[1]
pts=[rest[-1],nd(700495280,357700),nd(311486042,358150)]
for s in(361000,363900,366500,369400,372100,376000,379520,379700,383000,386100,389000,391800,393500,396000):pts.append(nd(rail(s,0),s))
ps,ids_s=via(pts);q1+=[list(x) for x in ps[1:]];i1+=ids_s;q1,n1=cutL(q1,END0);i1=i1[:n1]
print('S',LineString(q1).length,len(q1),len(i1))
# N：右邊正線（857555699 → 372059091… → 675209678），358050 起跟 S 同一股（順行影片還沒有，推測）
c_=0;q2=[];i2=[];b_=LineString(p2)
sN=b_.project(L.interpolate(350250))
for k in range(len(p2)-1):
    if c_>sN:break
    q2.append(p2[k]);i2.append(d['i2'][k]);c_+=math.dist(p2[k],p2[k+1])
q2.append(p2[k]);A3=near(q2[-1]);print('N 接點',math.dist(A3,q2[-1]))
while math.dist(near(q2[-1]),q2[-1])>.05:q2.pop();i2.pop()
pts=[q2[-1],nd(857555699,351300),nd(675209678,357700),nd(311486042,358150)]
pn,idn=via(pts);tail=q1[min(range(len(q1)),key=lambda j:math.dist(q1[j],pn[-1])):];ti=i1[-(len(tail)-1):]
i2=i2[:len(q2)-1];q2+=[list(z) for z in pn[1:]]+tail[1:];i2+=idn+ti
print('N',LineString(q2).length,len(q2),len(i2),math.dist(q1[-1],q2[-1]))
json.dump(dict(p1=q1,p2=q2,i1=i1,i2=i2),open((R3D+'/M/ns.json'),'w'))
a=LineString(q1);b=LineString(q2[len(q2)-900:] if len(q2)>900 else q2)
print([(s,round(b.distance(a.interpolate(s)),1)) for s in list(range(349200,350700,100))+list(range(351000,358400,300))])
print('與舊線差',[(s,round(LineString(p1).distance(a.interpolate(s)),3)) for s in(348000,349000,349600,349880,349950,350100)])
for nm,qq in(('p1',q1),('p2',q2)):
    c=0
    for x,y,z in zip(qq,qq[1:],qq[2:]):
        c+=math.dist(x,y);u=math.atan2(y[1]-x[1],y[0]-x[0]);v=math.atan2(z[1]-y[1],z[0]-y[0]);t=abs((v-u+math.pi)%(2*math.pi)-math.pi)
        if t>.12 and c>349000:print(nm,round(c),round(math.degrees(t)),round(math.dist(x,y),1),round(math.dist(y,z),1))
# 彎道節點間距大（70～100 公尺），用三次樣條補成平順曲線；直線段每 60 公尺補點
from scipy.interpolate import CubicSpline
import numpy as np
def spl(q,ids,s0):
    c=np.concatenate([[0],np.cumsum([math.dist(a,b) for a,b in zip(q,q[1:])])]);k0=int(np.searchsorted(c,s0));P_=[];I=[]
    for k in range(k0,len(q)-1):
        n=max(1,int(round((c[k+1]-c[k])/60))) if c[k+1]-c[k]>150 else 1
        for j in range(n):P_.append([q[k][0]+(q[k+1][0]-q[k][0])*j/n,q[k][1]+(q[k+1][1]-q[k][1])*j/n]);I.append(ids[k])
    P_.append(list(q[-1]));P_=np.array(P_);keep=[0]+[j for j in range(1,len(P_)) if math.dist(P_[j],P_[j-1])>.5];P_=P_[keep];I=[I[min(j,len(I)-1)] for j in keep]
    u=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(P_,axis=0).T))]);f=CubicSpline(u,P_);o=[];oi=[]
    for k in range(len(P_)-1):
        n=max(1,int((u[k+1]-u[k])//12));v=u[k]+(u[k+1]-u[k])*np.arange(n)/n;o+=[list(map(float,x)) for x in f(v)];oi+=[I[k]]*n
    o.append(list(map(float,P_[-1])));dev=max(LineString(P_).distance(Point(x)) for x in o);print('樣條最大偏移',round(dev,2))
    return [list(x) for x in q[:k0]]+o,list(ids[:k0])+oi
s1,j1=spl(q1,i1,350500);s2_,j2=spl(q2,i2,350500)
m1=LineString(s1);k2=next(k for k in range(len(s2_)-1,0,-1) if m1.distance(Point(s2_[k]))>.02 );e=min(range(len(s1)),key=lambda j:math.dist(s1[j],s2_[k2+1]))
print('併入',round(LineString(s2_[:k2+2]).length),math.dist(s1[e],s2_[k2+1]));s2_=s2_[:k2+1]+s1[e:];j2=j2[:k2+1]+j1[e:]
print(LineString(s1).length,LineString(s2_).length,len(s1),len(j1),len(s2_),len(j2))
json.dump(dict(p1=s1,p2=s2_,i1=j1[:len(s1)-1],i2=j2[:len(s2_)-1]),open((R3D+'/M/ns.json'),'w'))
