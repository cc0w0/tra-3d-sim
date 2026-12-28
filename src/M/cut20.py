import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 工地、站場、新橋墩旁的樹清掉（照衛星圖）
import json,numpy as np
from scipy.spatial import cKDTree
l=json.load(open((R3D+'/H/site/t/line.json')));P=np.array(l['S']).reshape(-1,2).cumsum(0)/50.;c=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(P,axis=0).T))])
o=l['dc']['S'][-1];c=c+o;m=c>449000;P=P[m];c=c[m];d=np.gradient(P,axis=0);d/=np.hypot(*d.T)[:,None];tr=cKDTree(P)
RC=[(451400,452480,14,46),(453590,454300,-24,-3),(457030,457400,8,40),(457010,457800,-14,20),(457420,457560,-40,-8),(457540,457660,12,42),(462740,463480,-22,14),(467740,468400,-32,24),(471930,472520,-14,22),(480430,480800,-14,18),(483050,483930,-16,22),(487880,488500,-20,16),(459150,459250,-7,12),(461500,461780,-14,16),(473490,473760,-9,13),(476830,477310,-9,13),(474290,474600,-40,40),(463960,464500,-9,13)]
from t20 import Ar
RC=[r for r in RC if r[1]>487000]+[(Ar(a),Ar(b),l,r) for a,b,l,r in ((490520,490975,-9,10),(491370,491760,-8,9),(496520,497230,-14,34),(496880,497130,-16,34),(499780,500160,-12,10),(500150,501640,-60,46),(501640,502300,-7,10),(502100,504560,-7,13),(504540,505480,-16,22),(504640,504950,-16,24),(511280,511890,-9,24),(511600,511710,20,44),(512640,512990,-7,20),(516040,517390,-18,22),(516560,517380,-36,24),(518050,519270,-8,32),(521600,522370,-26,24),(521850,522260,-28,32))]
n=0
for i in range(203,218):
    f=f'{R3D}/H/site/t/{i}.json';t=json.load(open(f));O=t['o'];T=t['mt']['T']
    if not T:continue
    X=np.array([q[:2] for q in T])+O;D,k=tr.query(X);w=X-P[k];s=c[k]+(w*d[k]).sum(1);a=w[:,0]*-d[k,1]+w[:,1]*d[k,0];b=np.zeros(len(T),bool)
    for r in RC:b|=(s>r[0])&(s<r[1])&(a>r[2])&(a<r[3])
    t['mt']['T']=[q for q,v in zip(T,b) if not v];n+=int(b.sum());json.dump(t,open(f,'w'),separators=(',',':'),ensure_ascii=False)
print('清掉',n)
