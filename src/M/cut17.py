import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 工地、站場、新橋墩旁的樹清掉（照衛星圖）
import json,numpy as np
from scipy.spatial import cKDTree
l=json.load(open((R3D+'/H/site/t/line.json')));P=np.array(l['S']).reshape(-1,2).cumsum(0)/50.;c=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(P,axis=0).T))])
o=l['dc']['S'][-1];c=c+o;m=c>415000;P=P[m];c=c[m];d=np.gradient(P,axis=0);d/=np.hypot(*d.T)[:,None];tr=cKDTree(P)
RC=[(419675,421125,9,27),(421175,421975,-25,-7),(422925,423535,-24,-7),(425725,425980,-24,-7),(426060,426875,-24,-7),(447020,447345,-22,-5),(446535,447030,10,25),(450255,450640,9,24),(438470,439070,4,62),(439140,442830,-15,-3),(443700,444220,-15,-3),(428000,428600,-13,14),(437480,438040,-38,30),(446560,447170,-22,16),(449860,450040,-9,24),(447170,447690,-62,-10)]
n=0
for i in range(174,189):
    f=f'{R3D}/H/site/t/{i}.json';t=json.load(open(f));O=t['o'];T=t['mt']['T']
    if i==187:   # 大富左邊是廢月台：沒有黃線、導盲磚
        for K in('edge','tact'):
            v=[]
            for q in t[K]:
                a=np.array(q['p'] if not isinstance(q['p'][0][0],list) else q['p'][0])+O;D_,k=tr.query(a.mean(0));w=a.mean(0)-P[k];v.append(w[0]*-d[k,1]+w[1]*d[k,0]<0)
            t[K]=[q for q,z in zip(t[K],v) if not z]
        cn=[]
        for q in t['can']:
            m_=q['c'][len(q['c'])//2]
            if m_ and 'o' and True:
                a=np.array([m_[0]+m_[2]*(m_[4]+m_[5])/2,m_[1]+m_[3]*(m_[4]+m_[5])/2])+O;D_,k=tr.query(a);w=a-P[k];oo=w[0]*-d[k,1]+w[1]*d[k,0]
                if oo<0 and 449800<c[k]<450100:continue
            cn.append(q)
        print('月台設施',len(t['can']),len(cn));t['can']=cn
    if not T:continue
    X=np.array([q[:2] for q in T])+O;D,k=tr.query(X);w=X-P[k];s=c[k]+(w*d[k]).sum(1);a=w[:,0]*-d[k,1]+w[:,1]*d[k,0];b=np.zeros(len(T),bool)
    for r in RC:b|=(s>r[0])&(s<r[1])&(a>r[2])&(a<r[3])
    t['mt']['T']=[q for q,v in zip(T,b) if not v];n+=int(b.sum());json.dump(t,open(f,'w'),separators=(',',':'),ensure_ascii=False)
print('清掉',n)
