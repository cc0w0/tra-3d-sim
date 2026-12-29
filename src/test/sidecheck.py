import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
"""待避、停靠路徑（H/ref/side.json）每一點都要踩在圖磚的鐵軌上（正線或側線）。列出離最近鐵軌超過 0.6 公尺的段落。
逆行表以逆行股弧長為準，順行表以順行股反向弧長為準；橫距往行車方向右邊為正。"""
import json,sys,numpy as np
from scipy.spatial import cKDTree
T=R3D+'/H/site/t/';L=json.load(open(T+'line.json'));A={}
for k in'SN':
    p=np.array(L[k],float).reshape(-1,2).cumsum(0)/50;A[k]=(p,np.r_[0,np.hypot(*np.diff(p,axis=0).T).cumsum()]+np.interp(np.arange(len(p))/250,np.arange(len(L['dc'][k])),L['dc'][k]))
J={}
def pts(k):
    if k not in J:
        try:j=json.load(open(f'{T}{k:02d}.json'))
        except FileNotFoundError:J[k]=np.empty((0,2));return J[k]
        o=[]
        for r in j['R']:
            q=np.array(r['p'],float)[:,:2]+np.array(j['o'],float)
            for a,b in zip(q,q[1:]):n=max(1,int(np.hypot(*(b-a))/.4));o.append(a+(b-a)*(np.arange(n)/n)[:,None])
        J[k]=np.vstack(o) if o else np.empty((0,2))
    return J[k]
KM={k:cKDTree(A[k][0]) for k in 'SN'}
def main(q):
    m=9e9
    for k in'SN':
        i=int(KM[k].query(q)[1])
        for u in(i-1,i):
            if 0<=u<len(A[k][0])-1:
                a,b=A[k][0][u],A[k][0][u+1];d=b-a;f=min(1,max(0,float((q-a)@d/(d@d+1e-9))));m=min(m,float(np.hypot(*(a+d*f-q))))
    return m
D=json.load(open(R3D+'/H/ref/side.json'));bad=0
for key,v in D.items():
    if key[0] not in'TXLWN':continue
    ax='N' if key[1]=='r' or key=='Wp|林邊' else 'S';p,c=A[ax];E=c[-1];R=[]
    x=np.array([v[0]+4*i for i in range(len(v[1]))],float);s=E-x if ax=='N' else x
    ix=np.clip(np.searchsorted(c,s),4,len(c)-5);t=p[ix+4]-p[ix-4];t/=np.hypot(*t.T)[:,None];f=(s-c[ix])[:,None];Q=p[ix]+t*f;t=-t if ax=='N' else t
    if ax=='S':n=np.c_[-t[:,1],t[:,0]];w=L['sw'];z=np.where((s>416880)&(s<417835),np.interp(s,w[0]+w[1]*np.arange(len(w[2])),np.array(w[2])/100),0);Q=Q+n*z[:,None]   # 玉里站內逆行走順行股（line.json 的 sw）
    Q=Q+np.c_[-t[:,1],t[:,0]]*(np.array(v[1],float)/100)[:,None]
    sv=float(np.interp(ix.mean(),np.arange(len(A['S'][1])),A['S'][1])) if ax=='S' else None
    if ax=='N':sv=float(A['S'][1][KM['S'].query(Q[len(Q)//2])[1]])
    k0=int(sv//2400);P=np.vstack([pts(k) for k in(k0-1,k0,k0+1) if k>=0]);tr=cKDTree(P) if len(P) else None
    d=np.array([min(main(q),tr.query(q)[0] if tr is not None else 9e9) for q in Q]);b=d>.6
    if b.any():bad+=1;print(key,'S≈%d'%sv,'離軌點',int(b.sum()),'/',len(d),'最大',round(float(d.max()),1),'範圍',round(float(x[b].min())),round(float(x[b].max())))
print('路徑',len(D),'有問題',bad)
