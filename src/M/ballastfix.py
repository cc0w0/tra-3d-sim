import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
"""補道碴（全線，直接改 H/site/t）：側線多伸到隔壁圖磚的那一小段，道碴原本在圖磚邊界切齊。橋、隧道不補。
merge25.py 會蓋掉第 256 塊以後，所以排在它後面跑；重跑不會重複補。用法：ballastfix.py [只看]"""
import json,sys,numpy as np
from shapely.geometry import Polygon,LineString
from shapely.strtree import STRtree
from shapely import points
from scipy.spatial import cKDTree
T=R3D+'/H/site/t/';DRY='只看' in sys.argv;L=json.load(open(T+'line.json'));p=np.array(L['S'],float).reshape(-1,2).cumsum(0)/50;c=np.r_[0,np.hypot(*np.diff(p,axis=0).T).cumsum()]+np.interp(np.arange(len(p))/250,np.arange(len(L['dc']['S'])),L['dc']['S']);K=cKDTree(p[::5])
X=[(r[0]-6,r[1]+6) for k in('br','mt','tn','brn') for r in L[k]];J={i:json.load(open(f'{T}{i:02d}.json')) for i in range(400) if _o.path.exists(f'{T}{i:02d}.json')};B=[]
for i,j in J.items():
    O=np.array(j['o'],float)
    for q in j['bal']:
        r=q if isinstance(q[0][0],list) else [q];B.append(Polygon(np.array(r[0])+O,[np.array(h)+O for h in r[1:]]).buffer(0).buffer(.3))
t=STRtree(B);n=m=0;C=set();far=[]
for i,j in J.items():
    O=np.array(j['o'],float)
    for r in j['R']:
        if len(r['p'])<2 or r.get('g') or r.get('old') or(r.get('h') and max(map(abs,r['h']))>.6):continue
        q=np.array([x[:2] for x in r['p']],float)+O;s=np.r_[0,np.hypot(*np.diff(q,axis=0).T).cumsum()];u=np.r_[np.arange(0,s[-1],2.),s[-1]];w=np.c_[np.interp(u,s,q[:,0]),np.interp(u,s,q[:,1])];hit=np.zeros(len(w),bool);hit[np.unique(t.query(points(w),predicate='within')[0])]=True;k=0
        while k<len(w):
            if hit[k]:k+=1;continue
            e=k
            while e+1<len(w) and not hit[e+1]:e+=1
            a,b=max(0,k-1),min(len(w)-1,e+1);d,z=K.query(w[(k+e)//2]);S=c[min(len(c)-1,z*5)];k=e+1
            if any(x<S<y for x,y in X) or b-a<1:continue
            if u[b]-u[a]>60 and not r.get('join29'):far.append((round(float(S)),round(float(u[b]-u[a])),i));continue
            g=LineString(w[a:b+1]).simplify(.05).buffer(2.35,cap_style=2)
            if g.geom_type!='Polygon':continue
            j['bal'].append([[[round(float(x-O[0]),1),round(float(y-O[1]),1)] for x,y in list(g.exterior.coords)[:-1]]]);n+=1;m+=u[b]-u[a];C.add(i)
print('補',n,'段',round(m),'公尺，圖磚',len(C),'；太長沒補',len(far),far[:20])
if not DRY:
    for i in C:json.dump(J[i],open(f'{T}{i:02d}.json','w'),ensure_ascii=False,separators=(',',':'))
