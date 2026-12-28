import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import json,math,heapq,collections,sys,os
os.chdir((R3D+'/L'));sys.path.insert(0,(R3D+'/L'))
import route;P=route.P
from shapely.geometry import LineString,Point
E=json.load(open((R3D+'/X/rail.json')))['elements'];W={e['id']:e for e in E if e['type']=='way' and e.get('geometry')};T=lambda e:e.get('tags') or {}
key=lambda p:(round(p[0],2),round(p[1],2))
G={i:[P(q['lon'],q['lat']) for q in e['geometry']] for i,e in W.items()}
tra=[i for i,e in W.items() if T(e).get('railway')=='rail' and T(e).get('gauge')!='1435']
g=collections.defaultdict(list)
for i in tra:
    for a,b in zip(G[i],G[i][1:]):
        d=math.dist(a,b);g[key(a)].append((key(b),d,i));g[key(b)].append((key(a),d,i))
def near(q):return min(g,key=lambda a:math.dist(a,q))
def path(a,b,av=(),sv=3):
    D={a:0};pr={};h=[(0,a)]
    while h:
        c,u=heapq.heappop(h)
        if u==b:break
        if c>D[u]:continue
        for v,w,i in g[u]:
            t=T(W[i]);n=c+w*(1 if t.get('usage')=='main' and not t.get('service') else sv)*(12 if i in av else 1)
            if n<D.get(v,1e18):D[v]=n;pr[v]=(u,i);heapq.heappush(h,(n,v))
    o=[b];ids=[]
    while o[-1]!=a:u,i=pr[o[-1]];o.append(u);ids.append(i)
    return o[::-1],ids[::-1]
