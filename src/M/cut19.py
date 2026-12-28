import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 工地、站場、新橋墩旁的樹清掉（照衛星圖）
import json,numpy as np
from scipy.spatial import cKDTree
l=json.load(open((R3D+'/H/site/t/line.json')));P=np.array(l['S']).reshape(-1,2).cumsum(0)/50.;c=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(P,axis=0).T))])
o=l['dc']['S'][-1];c=c+o;m=c>449000;P=P[m];c=c[m];d=np.gradient(P,axis=0);d/=np.hypot(*d.T)[:,None];tr=cKDTree(P)
RC=[(451400,452480,14,46),(453590,454300,-24,-3),(457030,457400,8,40),(457010,457800,-14,20),(457420,457560,-40,-8),(457540,457660,12,42),(462740,463480,-22,14),(467740,468400,-32,24),(471930,472520,-14,22),(480430,480800,-14,18),(483050,483930,-16,22),(487880,488500,-20,16),(459150,459250,-7,12),(461500,461780,-14,16),(473490,473760,-9,13),(476830,477310,-9,13),(474290,474600,-40,40),(463960,464500,-9,13)]
n=0
for i in range(188,204):
    f=f'{R3D}/H/site/t/{i}.json';t=json.load(open(f));O=t['o'];T=t['mt']['T']
    if not T:continue
    X=np.array([q[:2] for q in T])+O;D,k=tr.query(X);w=X-P[k];s=c[k]+(w*d[k]).sum(1);a=w[:,0]*-d[k,1]+w[:,1]*d[k,0];b=np.zeros(len(T),bool)
    for r in RC:b|=(s>r[0])&(s<r[1])&(a>r[2])&(a<r[3])
    t['mt']['T']=[q for q,v in zip(T,b) if not v];n+=int(b.sum());json.dump(t,open(f,'w'),separators=(',',':'),ensure_ascii=False)
print('清掉',n)
