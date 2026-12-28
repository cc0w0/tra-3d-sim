import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 影片寫「田」的路段：靠軌道的推估樹叢拿掉（樹另外照影片放）
import json,numpy as np,random
R=[(417640,417860,'L'),(421650,421950,'LR'),(422150,423500,'LR'),(423600,424600,'LR'),(424950,426950,'LR'),(427000,427950,'LR'),(428440,428640,'L'),(434880,435400,'L'),(436560,436880,'L'),(440180,440420,'L'),(440860,441060,'R'),(441880,442080,'L'),(446380,446640,'LR'),(447760,448450,'L'),(448560,448800,'L'),(449260,449480,'L')]
l=json.load(open((R3D+'/H/site/t/line.json')));a=np.array(l['S'],float).reshape(-1,2).cumsum(0)/50;c=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(a,axis=0).T))])
from scipy.spatial import cKDTree
m=c>390000;A=a[m];C=c[m];t=cKDTree(A);d=np.gradient(A,axis=0);d/=np.hypot(*d.T)[:,None];rnd=random.Random(7);rm=tot=0
for n in range(174,189):
    p=f'{R3D}/H/site/t/{n}.json';q=json.load(open(p));T=q['mt']['T'];X=np.array([[r[0]+q['o'][0],r[1]+q['o'][1]] for r in T]);D,i=t.query(X);o=(X-A[i])[:,0]*-d[i][:,1]+(X-A[i])[:,1]*d[i][:,0];K=[]
    for r,D_,s,v in zip(T,D,C[i],o):
        far=130
        if D_<far and any(x<=s<y and ('L' if v<0 else 'R') in z for x,y,z in R) and rnd.random()<.86:rm+=1;continue
        K.append(r)
    tot+=len(T);q['mt']['T']=K;json.dump(q,open(p,'w'),ensure_ascii=False,separators=(',',':'))
print('樹叢',tot,'拿掉',rm)
