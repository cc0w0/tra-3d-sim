import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 新蘇澳明隧道上方的路：跨過軌道那段抬到頂板以上（原本切到車身範圍）
import json,numpy as np,sys
from scipy.spatial import cKDTree
f=(R3D+'/H/site/t/241.json');d=json.load(open(f));ox,oz=d['o'];ns=json.load(open((R3D+'/M/ns.json')));L=[]
for k in('p1','p2'):
    S=np.array(ns[k],float);c=np.r_[0,np.cumsum(np.hypot(*np.diff(S,axis=0).T))]-(26.5 if k=='p1' else 0);u=np.arange(c[-1]-2600,c[-1],2.);L.append(np.stack([np.interp(u,c,S[:,j]) for j in(0,1)],1))
    if k=='p1':uS=u
KS=cKDTree(L[0]);KA=cKDTree(np.vstack(L));n=0
R=d.get('an')
for r in d['mt']['rd']:
    q=np.array([[a[0]+ox,a[1]+oz] for a in r['p']]);
    # 加密看有沒有跨過
    t=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];v=np.arange(0,t[-1]+.1,1.);P=np.stack([np.interp(v,t,q[:,j]) for j in(0,1)],1);dd,j=KA.query(P)
    if dd.min()<4:
        s=uS[KS.query(P[dd.argmin()])[1]];y=np.interp(v,t,r['y']);print('S',round(s),'k',r['k'],'w',r['w'],'最近',round(dd.min(),1),'y',np.round(y[max(0,dd.argmin()-30):dd.argmin()+31:10],1),'n',len(r['p']))
for r in d['mt']['rd']:
    q=np.array([[a[0]+ox,a[1]+oz] for a in r['p']]);t=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];v=np.unique(np.r_[np.arange(0,t[-1],6.),t[-1]]);P=np.stack([np.interp(v,t,q[:,j]) for j in(0,1)],1);dd,j=KA.query(P);w=r['w']/2+3
    if dd.min()>w:continue
    s=uS[KS.query(P[dd.argmin()])[1]]
    if not 579250<s<579520:continue
    y=np.interp(v,t,r['y']);Y=np.where(dd<w,np.maximum(y,7.3),y)
    for i in range(1,len(Y)):Y[i]=max(Y[i],Y[i-1]-.1*(v[i]-v[i-1]))
    for i in range(len(Y)-2,-1,-1):Y[i]=max(Y[i],Y[i+1]-.1*(v[i+1]-v[i]))
    print('改',round(s),np.round(y,1).tolist(),np.round(Y,1).tolist())
    r['p']=[[round(a-ox,2),round(b-oz,2)] for a,b in P];r['y']=[round(float(a),2) for a in Y]
json.dump(d,open(f,'w'),ensure_ascii=False,separators=(',',':'))
