import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import json,glob,route,numpy as np
from shapely.geometry import LineString,Polygon,box
from shapely.ops import linemerge,unary_union
def north():   # 第 19 批：花蓮以北的海（OSM 海岸線），只取 z<-70000
    W={}
    for f_ in ((R3D+'/X/c15_0.json'),(R3D+'/X/c24_0.json')):   # 第 20 批：接到蘇澳以北
        for e in json.load(open(f_))['elements']:
            if (e.get('tags') or {}).get('natural')=='coastline':W[e['id']]=[route.P(q['lon'],q['lat']) for q in e['geometry']]
    m=linemerge([LineString(w) for w in W.values()]);L=list(m.geoms) if m.geom_type!='LineString' else [m];L.sort(key=lambda g:-g.length);c=list(L[0].coords);print('北段海岸',len(L),[round(g.length) for g in L[:5]],c[0],c[-1])
    if c[0][1]>c[-1][1]:c=c[::-1]
    g=Polygon([(c[0][0]+40000,c[0][1]-3000)]+[(c[0][0]+400,c[0][1]-3000)]+c+[(c[-1][0]+40000,c[-1][1])]).buffer(0)
    return g.intersection(box(100000,-215000,200000,-70000))
def east():
    a=_east();return unary_union([a.difference(box(100000,-215000,200000,-70000)),north()])
def _east():
    W={}
    for f in glob.glob((R3D+'/X/c1[34]_*.json')):
        for e in json.load(open(f))['elements']:
            if e['type']=='way' and (e.get('tags') or {}).get('natural')=='coastline':W[e['id']]=[route.P(q['lon'],q['lat']) for q in e['geometry']]
    m=linemerge([LineString(w) for w in W.values()])
    if m.geom_type!='LineString':print('coast parts',len(m.geoms));m=max(m.geoms,key=lambda g:g.length)
    c=list(m.coords)
    if c[0][1]>c[-1][1]:c=c[::-1]   # 由北（z 小）到南
    # 以北沿大致方位延伸到太麻里、知本外海
    pass
    return Polygon([(c[0][0]+30000,c[0][1]-20000)]+[(c[0][0]+6000,c[0][1]-20000)]+c+[(c[-1][0]-500,c[-1][1]+12000),(c[-1][0]+45000,c[-1][1]+12000)]).buffer(0)
if __name__=='__main__':
    g=east();print(g.geom_type,g.area/1e6,g.bounds)
    from shapely.geometry import Point
    L=LineString(json.load(open('ns.json'))['p1'])
    print([(s,round(g.distance(L.interpolate(s)))) for s in range(295000,316001,250)])
