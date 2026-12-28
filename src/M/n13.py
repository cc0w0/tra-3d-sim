import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 第 21 批（蘇澳新→頭城）：左股 S、右股 N 接到 ns.json。圖資路徑 p22.json＋衛星圖修正 trkS22.json（里程, 橫移）＋間距 nt22.json（里程, 右股離左股）
import json,math,os,numpy as np
from shapely.geometry import LineString,Point
from scipy.interpolate import CubicSpline
from scipy.ndimage import gaussian_filter1d as gf
B=json.load(open((R3D+'/素材/M_bak22/ns.json')));J=json.load(open('p22.json'));S0=580250.;LEN=34220.
cu=lambda q:np.r_[0,np.hypot(*np.diff(np.asarray(q,float),axis=0).T).cumsum()]
p1=np.array(B['p1']);c1=cu(p1);p2=np.array(B['p2']);c2=cu(p2)
def dense(P):   # 圖資折線 → 每 6 公尺、再順過
    P=np.array(P);k=np.r_[True,np.hypot(*np.diff(P,axis=0).T)>.5];P=P[k];Q=[]
    for a,b in zip(P,P[1:]):
        d=math.dist(a,b);n=max(1,round(d/60)) if d>150 else 1;Q+=[a+(b-a)*j/n for j in range(n)]
    Q=np.array(Q+[P[-1]]);u=cu(Q);f=CubicSpline(u,Q);t=np.arange(0,u[-1],6.);X=np.stack([np.interp(t,u,Q[:,j]) for j in(0,1)],1)
    # 圖資左右飄 1～2 公尺會變成假彎：用「曲率變化率最小」擬合（三階差分懲罰），急彎自動跟緊
    import scipy.sparse as sp,scipy.sparse.linalg as sl
    m=len(t);D3=sp.diags([-1,3,-3,1],[0,1,2,3],shape=(m-3,m));w=np.ones(m)
    for it in range(6):
        A=sp.diags(w)+3e5*(D3.T@D3);Y=np.stack([sl.spsolve(A.tocsc(),w*X[:,j]) for j in(0,1)],1);e=np.hypot(*(Y-X).T);w=np.clip(np.where(e>1.8,w*2.5,w),1,400)
    X=Y;print('擬合差 rms',round(float(np.sqrt((e**2).mean())),2),'最大',round(float(e.max()),2),[int(v) for v in t[np.argsort(-e)[:5]]]);print('順過最大',round(float(max(LineString(Q).distance(Point(x)) for x in X[::3])),2));return X
L=dense(J['L']);lL=LineString(L);a0=np.array([np.interp(S0,c1,p1[:,j]) for j in(0,1)]);u0=lL.project(Point(a0));u=np.arange(u0,min(lL.length,u0+LEN),6.);Z=np.array([lL.interpolate(v).coords[0] for v in u]);s=S0+(u-u0)
def nrm(Z):
    t=np.gradient(Z,axis=0);t=np.stack([gf(t[:,j],4,mode='nearest') for j in(0,1)],1);t/=np.hypot(*t.T)[:,None];return np.c_[-t[:,1],t[:,0]]
n=nrm(Z)
# 開頭跟舊線接上：舊線（衛星修正過）離圖資多少
o0=float((a0-Z[0])@n[0]);print('接點橫差',round(o0,2))
if os.path.exists('trkS22.json'):a,b=json.load(open('trkS22.json'));v=np.interp(s,a,b)
else:v=np.zeros(len(s))
f=np.clip((s-S0)/150,0,1);f=f*f*(3-2*f);v=o0*(1-f)+v*f;v=gf(v,4,mode='nearest');v[0]=o0
Y=Z+n*v[:,None]
P=np.vstack([p1[c1<S0-1],Y]);c=cu(P);m=c>S0-60
t=np.arange(S0-60,c[-1],2.);X=np.stack([np.interp(t,c,P[:,j]) for j in(0,1)],1);X2=np.stack([gf(X[:,j],14,mode='nearest') for j in(0,1)],1);w=np.clip((t-t[0])/60,0,1)[:,None];X=X*(1-w)+X2*w
P=np.vstack([P[~m],X[::3]]);c=cu(P);print('S 長',c[-1])
# 右股
if os.path.exists('nt22.json'):q=np.array(json.load(open('nt22.json')))
else:
    lR=LineString(J['R']);q=[]
    for i in range(0,len(P)):
        if c[i]<S0 or i%6:continue
        a=P[max(0,i-1)];b=P[min(len(P)-1,i+1)];d=(b-a)/math.dist(a,b);g=lR.interpolate(lR.project(Point(P[i])));q.append((c[i],(g.x-P[i][0])*-d[1]+(g.y-P[i][1])*d[0]))
    q=np.array(q)
_o=[(sv,float(wv)) for sv,wv in zip(*json.load(open((R3D+'/素材/M_bak22/w21.json')))) if sv<S0-20];_q=[(a,b) for a,b in q if a>S0+60];qq=np.array(_o[-400:]+_q)
ss=np.arange(499700.,618000.,10.);W0=json.load(open((R3D+'/素材/M_bak22/w21.json')));w=np.where(ss<S0-200,np.interp(ss,*W0),np.interp(ss,qq[:,0],qq[:,1]));w2=gf(w,1.5,mode='nearest');w=np.where(ss<S0-150,w,np.maximum(w2,3.95))
json.dump([ss.tolist(),[round(float(v),2) for v in w]],open('w21.json','w'))
i0=int(np.searchsorted(c,S0-150));nn=nrm(P[i0-20:])[20:];Q=P[i0:]+nn*np.interp(c[i0:],ss,w)[:,None]
k=int(np.argmin(np.hypot(*(p2-Q[0]).T)));print('N 接點',round(float(np.hypot(*(p2-Q[0]).T).min()),2));N=np.vstack([p2[:k],Q]);keep=np.r_[True,np.hypot(*np.diff(N,axis=0).T)>.4];N=N[keep]
print('N 長',cu(N)[-1])
for nm,q_ in(('S',P),('N',N)):
    h=np.unwrap(np.arctan2(*np.diff(q_,axis=0).T[::-1]));d=np.abs(np.diff(h));cc=cu(q_);z=np.where((d>.03)&(cc[1:-1]>579900))[0];print(nm,'折',[(round(float(cc[i+1])),round(math.degrees(d[i]),1)) for i in z[:10]])
i1=list(B['i1'][:int((c1<S0-1).sum())]);i1+=[J['li'][0]]*(len(P)-1-len(i1));i2=list(B['i2'][:k]);i2+=[J['ri'][0]]*(len(N)-1-len(i2));i2=i2[:len(N)-1]
# way 編號：正線的都放進去（line.py 用來分辨正線）
for l,ids in((i1,dict.fromkeys(J['li'])),(i2,dict.fromkeys(J['ri']))):
    for j,w_ in enumerate(ids):l[-1-j]=w_
json.dump(dict(p1=P.tolist(),p2=N.tolist(),i1=i1,i2=i2),open('ns.json','w'))
if __name__=='__main__':
    l1=LineString(P[c>579000]);D={(e['type'],e['id']):e for e in json.load(open((R3D+'/X/rail_all11.json')))['elements']};import route
    b=float(c[c>579000][0]);R=[]
    for e in D.values():
        t=e.get('tags') or {}
        if e['type']=='node' and t.get('railway') in('station','halt','level_crossing') and e['lat']>24.605:
            q_=Point(route.P(e['lon'],e['lat']))
            if l1.distance(q_)<30:R.append((round(b+l1.project(q_)),t['railway'][:5],t.get('name')))
    print(sorted(R,key=lambda r:r[0]))
    for i in dict.fromkeys(J['li']):
        e=D.get(('way',i));t=e.get('tags') or {}
        if t.get('bridge') or t.get('tunnel'):
            v=[b+l1.project(Point(route.P(q['lon'],q['lat']))) for q in(e['geometry'][0],e['geometry'][-1])];print({k_:t[k_] for k_ in('bridge','name','bridge:name','layer') if k_ in t},round(min(v)),round(max(v)))
