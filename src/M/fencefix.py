import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
"""圍牆、柵欄橫過側線的地方剪開（含相鄰圖磚伸過來的軌道），兩側各留 2.3 公尺。直接改 H/site/t，重跑不會再改。用法：fencefix.py [只看]"""
import json,sys,numpy as np
from shapely.geometry import LineString
from shapely.ops import unary_union
from shapely.strtree import STRtree
from scipy.spatial import cKDTree
T=R3D+'/H/site/t/';DRY='只看' in sys.argv;L=json.load(open(T+'line.json'));p=np.array(L['S'],float).reshape(-1,2).cumsum(0)/50;c=np.r_[0,np.hypot(*np.diff(p,axis=0).T).cumsum()]+np.interp(np.arange(len(p))/250,np.arange(len(L['dc']['S'])),L['dc']['S']);K=cKDTree(p[::5])
J={i:json.load(open(f'{T}{i:02d}.json')) for i in range(400) if _o.path.exists(f'{T}{i:02d}.json')};R=[]
for i,j in J.items():
    O=np.array(j['o'],float)
    for r in j['R']:
        if len(r['p'])>1 and not r.get('g') and not(r.get('h') and max(map(abs,r['h']))>1.5):R.append(LineString(np.array([x[:2] for x in r['p']],float)+O))
t=STRtree(R);n=0;C=set();out=[]
for i,j in J.items():
    O=np.array(j['o'],float);N=[];ch=False
    for f in j.get('fence') or []:
        q=f['p'] if isinstance(f,dict) else f
        if len(q)<2:N.append(f);continue
        l=LineString(np.array([x[:2] for x in q],float)+O);z=[R[k] for k in t.query(l,predicate='intersects')]
        if not z:N.append(f);continue
        x=l.intersection(unary_union(z)).centroid;d,w=K.query((x.x,x.y));out.append((round(float(c[min(len(c)-1,w*5)])),round(float(d)),i));n+=1;ch=True
        near=[R[k] for k in t.query(l.buffer(2.3),predicate='intersects')];g=l.difference(unary_union([r.buffer(2.3) for r in near]))
        for m in getattr(g,'geoms',[g]):
            if m.is_empty or m.length<3:continue
            u=[[round(float(a-O[0]),1),round(float(b-O[1]),1)] for a,b in m.coords];N.append({**f,'p':u} if isinstance(f,dict) else u)
    if ch:j['fence']=N;C.add(i)
print('圍牆橫過側線',n,'處，圖磚',sorted(C))
for o in sorted(out):print('S',o[0],'離逆行股',o[1],'塊',o[2])
if not DRY:
    for i in C:json.dump(J[i],open(f'{T}{i:02d}.json','w'),ensure_ascii=False,separators=(',',':'))
