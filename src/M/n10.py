import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
from n10a import *
import numpy as np
from scipy.interpolate import CubicSpline
END0=489590.
S0=450000.
def sub(ids,a,b):
    g2=collections.defaultdict(list)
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
A1=A0(S0)
pa,ia=path(A1,near(END))
# 北端：地圖抓到 23.64，用滿 452 公里
def mk(old,oi,new,ni):
    L=LineString(old);s=L.project(Point(A1));c=0;k=0
    while c+math.dist(old[k],old[k+1])<s-3:c+=math.dist(old[k],old[k+1]);k+=1
    head=old[:k+1];hi=oi[:k];P_=[];I=[]
    for a,b,i in zip(new,new[1:],ni):
        d_=math.dist(a,b);n=max(1,round(d_/60)) if d_>150 else 1
        for j in range(n):P_.append([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);I.append(i)
    P_.append(list(new[-1]));P_=np.array(P_);keep=[0]+[j for j in range(1,len(P_)) if math.dist(P_[j],P_[j-1])>.5];P_=P_[keep];I=[I[min(j,len(I)-1)] for j in keep]
    u=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(P_,axis=0).T))]);h=np.array(head[-1])-np.array(head[-4]);h=h/np.hypot(*h);f=CubicSpline(u,P_,bc_type=((1,h),'not-a-knot'));o=[];oi2=[]
    for k in range(len(P_)-1):
        n=max(1,int((u[k+1]-u[k])//12));v=u[k]+(u[k+1]-u[k])*np.arange(n)/n;o+=[list(map(float,x)) for x in f(v)];oi2+=[I[k]]*n
    o.append(list(map(float,P_[-1])));dev=[LineString(P_).distance(Point(x)) for x in o];w=int(np.argmax(dev));print('接點',round(math.dist(head[-1],o[0]),2),'樣條最大偏移',round(max(dev),2),'在',round(s+LineString(o[:w+1] if w else o[:2]).length))
    return head+o,hi+[oi2[0]]+oi2
s1,j1=mk(p1,d['i1'],pa,ia)
def cut(q,i,p):
    L=LineString(q);e=L.project(p);c=0
    for k in range(len(q)-1):
        w=math.dist(q[k],q[k+1])
        if c+w>=e-.01:return q[:k+1]+([[p.x,p.y]] if e-c>.3 else []),i[:k+1]
        c+=w
    return q,i
if LineString(s1).length>END0:s1,j1=cut(s1,j1,LineString(s1).interpolate(END0))
# 轉折處再順一次（地圖點太疏，樣條會在轉點過彎）
def sm(q,i,a,win=22):
    q=np.array(q);c=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(q,axis=0).T))]);m=c>=a;t=np.arange(a,c[-1],2.);p=np.stack([np.interp(t,c,q[:,j]) for j in(0,1)],1)
    k=np.hanning(2*win+3)[1:-1];k/=k.sum();pp=np.vstack([2*p[0]-p[win:0:-1],p,2*p[-1]-p[-2:-win-2:-1]]);z=np.stack([np.convolve(pp[:,j],k,'valid') for j in(0,1)],1)
    print('順過最大移動',round(float(np.hypot(*(z-p).T).max()),2),'在',t[int(np.hypot(*(z-p).T).argmax())])
    z=np.vstack([z[::6],z[-1:]]);tt=np.append(t[::6],t[-1]);n=int((~m).sum());ix=np.clip(np.searchsorted(c,tt,'right')-1,0,len(i)-1)
    return [list(map(float,v)) for v in q[:n]]+[list(map(float,v)) for v in z],list(i[:n])+[i[v] for v in ix]
s1,j1=sm(s1,j1,450010.)
def loc(q,a,b,win):   # 圖資點太粗的地方（林榮新光站）再順一次
    q=np.array(q);c=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(q,axis=0).T))]);t=np.arange(a-400,b+400,2.);p=np.stack([np.interp(t,c,q[:,j]) for j in(0,1)],1);k=np.hanning(2*win+3)[1:-1];k/=k.sum();z=np.stack([np.convolve(np.pad(p[:,j],win,'edge'),k,'valid') for j in(0,1)],1);f=np.clip(np.minimum(t-a,b-t)/120,0,1);f=f*f*(3-2*f);dz=(z-p)*f[:,None];print('局部順',a,b,round(float(np.hypot(*dz.T).max()),2))
    m=(c>a-390)&(c<b+390);q[m]+=np.stack([np.interp(c[m],t,dz[:,j]) for j in(0,1)],1);return [list(map(float,v)) for v in q]
s1=loc(s1,474150.,475250.,60)
l1=LineString(s1)
# 右股（三民→瑞穗雙線）：由左股平移；間距照地圖量到的值整理（地圖 2.6～6.7，最小 4.0）
_on=set(ia);W2=None
cum=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(np.array(s1),axis=0).T))])
# 右股間距：衛星圖量的（圖資這一段右股誤差到 6 公尺），隧道內取 4.2
NT_=[(457030,0),(457045,.25),(457060,.8),(457080,2.0),(457100,3.4),(457120,4.8),(457140,6.0),(457160,7.0),(457190,8.0),(457230,8.5),(457640,8.6),(457670,8.0),(457700,7.0),(457730,5.8),(457760,4.8),(457790,4.3),(457850,4.2),(462731,4.2),(462900,3.9),(463300,3.9),(463700,4.2),(463900,4.3),(463990,5.2),(464490,5.2),(464600,4.2),(467800,4.0),(467880,3.9),(468190,3.9),(468300,4.1),(471780,4.3),(471860,4.8),(471940,5.8),(472000,7.2),(472060,8.8),(472100,9.2),(472200,9.3),(472280,8.8),(472320,8.3),(472380,6.9),(472420,5.7),(472480,4.6),(472530,4.2),(480400,4.2),(480550,4.1),(483100,4.0),(483690,4.0),(483710,3.6),(483730,2.7),(483750,1.6),(483770,.7),(483785,.2),(483800,0)]
ss=np.arange(456900.,484001.,10.);w=np.interp(ss,[a for a,_ in NT_],[b for _,b in NT_]);k=np.hanning(7)[1:-1];k/=k.sum();w=np.convolve(np.pad(w,2,'edge'),k,'valid')
json.dump([list(map(float,ss)),[round(float(v),2) for v in w]],open((R3D+'/M/w19.json'),'w'));print('間距',[(int(s),round(float(v),1)) for s,v in zip(ss,w)][::25])
sA=LineString(s1).project(Point(A1));s2=[list(q) for q in p2[:-1]];L2=LineString(p2);e=L2.project(Point(A1))-2;c=0;k=0
while c+math.dist(p2[k],p2[k+1])<e:c+=math.dist(p2[k],p2[k+1]);k+=1
s2=[list(q) for q in p2[:k+1]];j2=d['i2'][:k]
for q,s,i in zip(s1,cum,list(j1)+[j1[-1]]):
    if s<sA+3:continue
    v=float(np.interp(s,ss,w,left=0,right=0));p=l1.interpolate(max(0,s-2));r=l1.interpolate(min(l1.length,s+2));h=math.dist((p.x,p.y),(r.x,r.y));dx,dz=(r.x-p.x)/h,(r.y-p.y)/h
    s2.append([q[0]-dz*v,q[1]+dx*v]);j2.append(i)
print('N 接點',math.dist(s2[k],s2[k+1]));l2=LineString(s2);print('長',l1.length,l2.length,len(s1),len(j1),len(s2),len(j2))
for nm,qq in(('S',s1),('N',s2)):
    c=0
    for x,y,z in zip(qq,qq[1:],qq[2:]):
        c+=math.dist(x,y);u=math.atan2(y[1]-x[1],y[0]-x[0]);v=math.atan2(z[1]-y[1],z[0]-y[0]);t=abs((v-u+math.pi)%(2*math.pi)-math.pi)
        if c>449900 and (t>.05 or (min(math.dist(x,y),math.dist(y,z))>.5 and t/max(1,min(math.dist(x,y),math.dist(y,z)))>1/180)):print(nm,round(c),'折',round(math.degrees(t),1),round(math.dist(x,y),1),round(math.dist(y,z),1))
json.dump(dict(p1=s1,p2=s2,i1=j1[:len(s1)-1],i2=j2[:len(s2)-1]),open((R3D+'/M/ns.json'),'w'))
for e in E:
    t=T(e)
    if e['type']=='node' and t.get('railway') in('station','halt','level_crossing') and e['lat']>23.59:
        q=Point(P(e['lon'],e['lat']))
        if l1.distance(q)<40:print(t['railway'],t.get('name'),round(l1.project(q)))
for i in dict.fromkeys(ia):
    t=T(W[i])
    if t.get('bridge') or t.get('tunnel'):
        v=[l1.project(Point(q)) for q in(G[i][0],G[i][-1])];print({k:t[k] for k in('bridge','tunnel','name','bridge:name','layer') if k in t},i,round(min(v)),round(max(v)))
