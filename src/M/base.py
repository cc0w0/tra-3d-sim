import json,math,heapq,collections,numpy as np
from shapely.geometry import LineString,Point,Polygon,box
import route
P=route.P
ALL=json.load(open('all.json'))
W={e['id']:e for e in ALL if e['type']=='way' and 'geometry' in e}
T=lambda e:e.get('tags',{})
G={i:[P(g['lon'],g['lat']) for g in e['geometry'] if g] for i,e in W.items()}
key=lambda p:(round(p[0],2),round(p[1],2))
rails={i:e for i,e in W.items() if T(e).get('railway')=='rail' and len(G[i])>1}
tra=[i for i in rails if T(rails[i]).get('gauge')!='1435']
def mkg(ids):
    g=collections.defaultdict(list)
    for i in ids:
        for a,b in zip(G[i],G[i][1:]):
            d=math.dist(a,b);g[key(a)].append((key(b),d,i));g[key(b)].append((key(a),d,i))
    return g
