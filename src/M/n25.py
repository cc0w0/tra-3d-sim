import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 貢寮→樹林調車場（第 23～25 批）：左股 S（宜蘭線西正線→縱貫線東正線）、右股 N 接到 ns.json。p25.json＝圖資左右股路徑；ns24.json、w24.json＝到貢寮為止的線形
import json,math,numpy as np,scipy.sparse as sp,scipy.sparse.linalg as sl
from shapely.geometry import LineString,Point
from scipy.ndimage import gaussian_filter1d as gf
B=json.load(open(R3D+'/M/ns24.json'));J=json.load(open(R3D+'/M/p25.json'));W0=json.load(open(R3D+'/M/w24.json'))
cu=lambda q:np.r_[0,np.hypot(*np.diff(np.asarray(q,float),axis=0).T).cumsum()]
p1=np.array(B['p1']);c1=cu(p1);p2=np.array(B['p2']);S0=float(c1[-1])-300
def dense(P):   # 圖資折線 → 每 6 公尺，曲率變化率最小的平滑
    P=np.array(P);P=P[np.r_[True,np.hypot(*np.diff(P,axis=0).T)>.5]];u=cu(P);t=np.arange(0,u[-1],6.);X=np.stack([np.interp(t,u,P[:,j]) for j in(0,1)],1)
    m=len(t);D3=sp.diags([-1,3,-3,1],[0,1,2,3],shape=(m-3,m));w=np.ones(m)
    for it in range(6):
        A=(sp.diags(w)+3e5*(D3.T@D3)).tocsc();Y=np.stack([sl.spsolve(A,w*X[:,j]) for j in(0,1)],1);e=np.hypot(*(Y-X).T);w=np.clip(np.where(e>1.2,w*2.5,w),1,2000)
    print('擬合差 rms',round(float(np.sqrt((e**2).mean())),2),'最大',round(float(e.max()),2),'在',int(t[e.argmax()]));return Y
def nrm(Z):
    t=np.gradient(Z,axis=0);t=np.stack([gf(t[:,j],4,mode='nearest') for j in(0,1)],1);t/=np.hypot(*t.T)[:,None];return np.c_[-t[:,1],t[:,0]]
at=lambda P,c,s:np.array([np.interp(s,c,P[:,j]) for j in(0,1)])
lL=LineString(dense(J['L']));lR=LineString(dense(J['R']));a0=at(p1,c1,S0);u0=lL.project(Point(a0));u=np.arange(u0,lL.length-3,6.);Z=np.array([lL.interpolate(v).coords[0] for v in u]);n=nrm(Z);s=S0+u-u0
o0=float((a0-Z[0])@n[0]);f=np.clip((s-S0)/250,0,1);f=f*f*(3-2*f);print('左股接點橫差',round(o0,2));Y=Z+n*(o0*(1-f))[:,None]
P=np.vstack([p1[c1<S0-1],Y]);c=cu(P);print('S 長',round(c[-1]))
i0=int(np.searchsorted(c,S0));Q=P[i0:];nn=nrm(Q);w=[]
for q,m_ in zip(Q,nn):
    l=LineString([q-m_*-1.,q+m_*45]).intersection(lR);g=[z for z in(l.geoms if hasattr(l,'geoms') else [l]) if z.geom_type=='Point' and not z.is_empty];w.append(min(((z.x-q[0])*m_[0]+(z.y-q[1])*m_[1] for z in g),default=np.nan))
w=np.array(w);bad=np.isnan(w);print('右股量不到',int(bad.sum()));k=np.arange(len(w));w[bad]=np.interp(k[bad],k[~bad],w[~bad]);w=np.maximum(gf(w,2,mode='nearest'),3.7)
ss=np.arange(499700.,c[-1]+400,10.);wa=np.interp(ss,*W0);wb=np.interp(ss,c[i0:],w);f=np.clip((ss-S0)/250,0,1);wn=np.where(ss<S0,wa,wa*(1-f)+wb*f);json.dump([ss.tolist(),[round(float(v),2) for v in wn]],open(R3D+'/M/w21.json','w'))
QN=Q+nn*np.interp(c[i0:],ss,wn)[:,None];k=int(np.argmin(np.hypot(*(p2-QN[0]).T)));print('右股接點',round(float(np.hypot(*(p2-QN[0]).T).min()),2));N=np.vstack([p2[:k],QN]);N=N[np.r_[True,np.hypot(*np.diff(N,axis=0).T)>.4]]
def ids(old,k,n,l):
    o=list(old[:k])+[l[0]]*(n-k);o=o[:n]
    for j,w_ in enumerate(dict.fromkeys(l)):o[-1-j]=w_
    return o
json.dump(dict(p1=P.tolist(),p2=N.tolist(),i1=ids(B['i1'],int((c1<S0-1).sum()),len(P)-1,J['li']),i2=ids(B['i2'],k,len(N)-1,J['ri'])),open(R3D+'/M/ns.json','w'))
for nm,q in(('S',P),('N',N)):
    cc=cu(q);h=np.unwrap(np.arctan2(*np.diff(q,axis=0).T[::-1]));d=np.abs(np.diff(h));z=np.where((d>.035)&(cc[1:-1]>S0-300))[0];print(nm,round(cc[-1]),'折',[(round(float(cc[i+1])),round(math.degrees(d[i]),1)) for i in z[:12]],len(z))
