import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 影片寫「田」的路段：靠軌道的推估樹叢拿掉（樹另外照影片放）
import json,numpy as np,random
R=[(454840, 454960, 'L'), (456010, 456230, 'L'), (456640, 456730, 'L'), (458230, 458500, 'R'), (462350, 462820, 'L'), (463390, 463560, 'L'), (463560, 463760, 'L'), (465990, 466900, 'LR'), (466900, 467080, 'LR'), (467200, 467700, 'L'), (468260, 468800, 'L'), (468880, 469000, 'L'), (469430, 469720, 'R'), (470060, 470320, 'L'), (470320, 470950, 'L'), (471060, 471400, 'L'), (471410, 471780, 'L'), (472480, 472740, 'L'), (472830, 473080, 'L'), (473480, 473730, 'R'), (477200, 477350, 'R'), (478000, 478460, 'R'), (479560, 479740, 'R'), (480910, 481300, 'R'), (481330, 481940, 'R'), (481960, 482190, 'R'), (482300, 482640, 'R'), (484360, 484640, 'L'), (485530, 485700, 'L'), (486110, 486560, 'L'), (485990, 486090, 'R'), (488460, 488750, 'L')]
l=json.load(open((R3D+'/H/site/t/line.json')));a=np.array(l['S'],float).reshape(-1,2).cumsum(0)/50;c=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(a,axis=0).T))])
from scipy.spatial import cKDTree
m=c>449000;A=a[m];C=c[m];t=cKDTree(A);d=np.gradient(A,axis=0);d/=np.hypot(*d.T)[:,None];rnd=random.Random(7);rm=tot=0
for n in range(217,242):
    p=f'{R3D}/H/site/t/{n}.json';q=json.load(open(p));T=q['mt']['T'];X=np.array([[r[0]+q['o'][0],r[1]+q['o'][1]] for r in T]);D,i=t.query(X);o=(X-A[i])[:,0]*-d[i][:,1]+(X-A[i])[:,1]*d[i][:,0];K=[]
    for r,D_,s,v in zip(T,D,C[i],o):
        far=130
        if D_<far and any(x<=s<y and ('L' if v<0 else 'R') in z for x,y,z in R) and rnd.random()<.86:rm+=1;continue
        K.append(r)
    tot+=len(T);q['mt']['T']=K;json.dump(q,open(p,'w'),ensure_ascii=False,separators=(',',':'))
print('樹叢',tot,'拿掉',rm)
