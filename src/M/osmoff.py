import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# osmoff.py S0 S1 step：圖資每一股軌道離左股多少（原始里程）
import sys,json,math,numpy as np;sys.path.insert(0,(R3D+'/M'))
from sat24 import S,n,t
import route
from shapely.geometry import LineString
D={(e['type'],e['id']):e for e in json.load(open((R3D+'/X/rail_all12.json')))['elements']}
A,B,st=map(float,sys.argv[1:4]);m=(t>A-200)&(t<B+200);L=LineString(S[m]);W=[]
for e in D.values():
    if e['type']!='way' or not e.get('geometry') or (e.get('tags') or {}).get('railway') not in('rail','disused'):continue
    g=LineString([route.P(q['lon'],q['lat']) for q in e['geometry']])
    if g.distance(L)<60:W.append((e['id'],e['tags'],g))
nn=np.c_[-n[:,1],n[:,0]]
for s in np.arange(A,B+1,st):
    p=np.array([np.interp(s,t,S[:,j]) for j in(0,1)]);u=np.array([np.interp(s,t,nn[:,j]) for j in(0,1)]);l=LineString([p-u*50,p+u*50]);r=[]
    for i,g_,g in W:
        q=g.intersection(l)
        for z in(q.geoms if hasattr(q,'geoms') else [q]):
            if z.geom_type=='Point':r.append((round(float((np.array([z.x,z.y])-p)@u),1),(g_.get('service') or ('' if g_.get('usage')=='main' else '?'))[:2]+('X' if g_['railway']=='disused' else '')))
    print(int(s),' '.join(f'{a}{b}' for a,b in sorted(r)))
