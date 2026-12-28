import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 影片寫「田」的路段：靠軌道的推估樹叢拿掉（樹另外照影片放）
import json,numpy as np,random
R=[(393000,393290,'LR'),(393560,394180,'L'),(393560,393880,'R'),(394300,395400,'L'),(395480,396240,'L'),(395560,395950,'R'),(396420,397690,'L'),(396700,397690,'R'),(398150,398420,'L'),(398900,399250,'L'),(399320,400860,'LR'),(401000,401450,'L'),(402280,402730,'LR'),(402880,403560,'LR'),(405230,405700,'L'),(405230,405450,'R'),(405800,406330,'LR'),(406500,409200,'LR'),(409330,409950,'L'),(410560,410920,'L'),(414000,416860,'LR'),(417640,417860,'L')]
l=json.load(open((R3D+'/H/site/t/line.json')));a=np.array(l['S'],float).reshape(-1,2).cumsum(0)/50;c=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(a,axis=0).T))])
from scipy.spatial import cKDTree
m=c>390000;A=a[m];C=c[m];t=cKDTree(A);d=np.gradient(A,axis=0);d/=np.hypot(*d.T)[:,None];rnd=random.Random(7);rm=tot=0
for n in range(163,175):
    p=f'{R3D}/H/site/t/{n}.json';q=json.load(open(p));T=q['mt']['T'];X=np.array([[r[0]+q['o'][0],r[1]+q['o'][1]] for r in T]);D,i=t.query(X);o=(X-A[i])[:,0]*-d[i][:,1]+(X-A[i])[:,1]*d[i][:,0];K=[]
    for r,D_,s,v in zip(T,D,C[i],o):
        far=95 if s<414000 else 130
        if D_<far and any(x<=s<y and ('L' if v<0 else 'R') in z for x,y,z in R) and rnd.random()<.86:rm+=1;continue
        K.append(r)
    tot+=len(T);q['mt']['T']=K;json.dump(q,open(p,'w'),ensure_ascii=False,separators=(',',':'))
print('樹叢',tot,'拿掉',rm)
