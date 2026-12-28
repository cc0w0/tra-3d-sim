import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 支線的 state.pkl、ns.json、branch.json（給網頁用的線形）
import os,json,pickle,sys;os.chdir((R3D+'/MB'));sys.path.insert(0,(R3D+'/MB'))
import numpy as np
from path import PS,PN,cS,cN,jS,jN,MS,MN,Mc,MNc,D as MD,arcM,cKDTree,off as moff,sg
from shapely.geometry import *;from shapely.ops import unary_union;from shapely.strtree import STRtree
def pre(P,c0,Mi,M,Mcum,s0):   # 南端再往前補一條很遠的直線，點序、里程都跟正線一樣
    K=Mi-(len(P)-1);d=P[0]-P[8];d/=np.hypot(*d);step=c0/K;A=P[0]+d*(step*np.arange(K,0,-1))[:,None];return np.vstack([A,P[:-1],M[Mi:]])
S=pre(PS,cS[0],jS,MS,Mc,0);N=pre(PN,cN[0],jN,MN,MNc,0)
a=arcM(S);b=arcM(N);print('長',len(S),len(MS),a[jS]-Mc[jS],b[jN]-MNc[jN],a[-1]-Mc[-1])
json.dump(dict(p1=S.tolist(),p2=N.tolist(),i1=[0]*(len(S)-1),i2=[0]*(len(N)-1)),open('ns.json','w'))
exec(open('base.py').read());import random
src=open('line.py').read();cut=lambda x,y:src[src.index(x):src.index(y)]
TL=2400;num=lambda s:float(str(s).split()[0].replace('m','').split(';')[0].split('-')[0])
exec(cut("def frame(s)","# --- N 線"));SL=a[-1]
st5=np.arange(0,SL,10.);LN=None
# 右股離左股：垂直左股量
tn=cKDTree(N);No=np.zeros(len(st5))
for k in np.where(st5>575000)[0]:
    x,z,dx,dz=frame(st5[k]);_,i=tn.query([x,z],k=1);best=None
    for j in range(max(0,i-12),i+12):
        p,q=N[j],N[j+1];u=(p[0]-x)*dx+(p[1]-z)*dz;v=(q[0]-x)*dx+(q[1]-z)*dz
        if u<=0<v:f=-u/(v-u);r=p+(q-p)*f;best=(r[0]-x)*-dz+(r[1]-z)*dx;break
    No[k]=max(0,best if best is not None else 0)
Noff=lambda s:float(np.interp(s,st5,No));LN=FL_(N);Hh=np.zeros(len(st5));HS=lambda s:0.
exec(cut("def dens(l,m=12)","for i in hsr:G[i]").replace("hsr=set(","hsr=set() or set("));eh={}
MNL=[LineString(PS[::3]),LineString(PN[::3])]
grd=[LineString(G[i]) for i in rails if T(rails[i]).get('tunnel') in(None,'no','building_passage')];gt=STRtree(grd)
exec(cut("hw={'motorway'","import el\n"));import el;wt=STRtree(WG)
exec(cut("MJc=(","# --- 建物 ---"))
exec(cut("random.seed(5);BB=[]","# --- 月台 ---"))
print('長安')
# 車站
STN=[]
sm=next(q for q in MD['STN'] if q['n']=='蘇澳新');nx=[q for q in MD['STN'] if q['s']>sm['s']]
key2=lambda ln,p:(lambda v:[round(min(v),1),round(max(v),1)])([ln.project(Point(q)) for q in p.exterior.coords])
g=G[978507305];pp=Polygon(g).buffer(0)
sa=dict(n='蘇澳',en="Su'ao",s=SI(pp.centroid),pl=[],src='osm',S=[576600.,576882.],N=[0,0])
n_=lambda s:LN.project(Point(off(s*1.0,0)))   # 蘇澳站內左右股同一條
Q=lambda s:(lambda i:tuple(np.array([np.interp(s,LS.c,S[:,j]) for j in(0,1)])))(0)
sa['N']=[round(LN.project(Point(Q(v))),1) for v in sa['S']]
w=dict(sm);w['s']=SI(Point(moff(sm['s'],16)));P1=[p for n,p in sm['pl'] if LS.distance(p)<3.5]
print('蘇澳新月台',[(n,round(LS.distance(p),1),round(LN.distance(p),1),round(p.area)) for n,p in sm['pl']])
w['S']=key2(LS,P1[0]);w['N']=key2(LN,P1[0]);print(w['S'],w['N'],sm['S'],sm['N']);STN=[sa,w]+nx
# 股道
RL=[];mS=LineString(MS[int(np.searchsorted(Mc,579000)):int(np.searchsorted(Mc,580470))]);mN=LineString(MN[int(np.searchsorted(MNc,578900)):jN-4])
R=lambda i,p,e=True,sv='siding':RL.append(dict(i=i,p=[tuple(map(float,q)) for q in p],hs=False,h=None,main=False,e=e,tun=False,sv=sv))
R(1,[mS.interpolate(v).coords[0] for v in np.arange(0,mS.length,6)]);R(2,[mN.interpolate(v).coords[0] for v in np.arange(0,mN.length,6)])
for r in MD['RL']:
    if r['i']<0:
        q=sg(np.array(r['p'],float)[::4])
        if (np.abs(q[:,1])<460).all() and q[:,0].max()>577500 and r['i'] not in(-2526,-2527):R(r['i'],r['p'],r['e'],r['sv'])
UN=unary_union([LineString(r['p']) for r in RL]+MNL)
for i in rails:
    t=T(rails[i]);l=LineString(G[i]);s=SI(Point(G[i][len(G[i])//2]));
    if i in(145608233,) :continue
    if not 576000<s<579620 or LS.distance(l)>70:continue
    P_=[l.interpolate(v) for v in np.arange(0,l.length+.1,4)];dm=np.array([min(LS.distance(q),LN.distance(q)) for q in P_])
    if dm.max()<1.6:continue
    if s>579380 and t.get('service') is None and dm.min()>8:continue
    q9=sg(np.array([[q.x,q.y] for q in P_]))
    if s>579450:continue
    # 圖資跟正線（已順過）差一點的接頭：靠近正線的點吸到正線上
    pts=[]
    for q in P_:
        a_=LS.interpolate(LS.project(q));b_=LN.interpolate(LN.project(q));m_=min((a_,b_),key=lambda z:z.distance(q));pts.append((m_.x,m_.y) if m_.distance(q)<.5 else (q.x,q.y))
    R(i,pts,True,t.get('service','siding'));print('股',i,t.get('service'),t.get('railway'),round(SI(P_[0])),round(SI(P_[-1])),round(dm.max(),1))
RDS=[];LU=[]
exec(cut("RDS=[]\nfor i in road","# 第 19 批：左股照衛星圖移動過"))
_nk={}
p1=[tuple(q) for q in PS]
exec(src[src.index("nm={}\nfor e in ALL:"):src.index("BED=[]")].replace("nm={}\n","pk={};LX=[];nm={}\n",1).replace("LS.distance(Point(k))<.8","(LS.distance(Point(k))<1.4 or LN.distance(Point(k))<1.4)"))
print(LX)
bs_=np.arange(0,SL,200.);be=np.zeros(len(bs_))
pickle.dump(dict(BED=[],S=S,N=N,No=No,st5=st5,Hh=Hh,be=be,bs_=bs_,STN=STN,BB=BB,SB=SB,WG=WG,RL=RL,RDS=RDS,LU=LU,PT=PT,LX=list(lxp.values()),TL=TL,SL=SL),open('state.pkl','wb'))
print('BB',len(BB),'SB',[(b['n'],round(b['s']),round(b['P'].area)) for b in SB],'WG',len(WG),'RDS',len(RDS),'RL',len(RL))
print('No',[(int(s),round(float(v),1)) for s,v in zip(st5,No) if 576800<s<580700][::12])
