import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import json,sys,os;sys.path.insert(0,(R3D+'/L'));sys.path.insert(0,(R3D+'/X'))
import route;from rail import Q
from shapely.geometry import LineString
from concurrent.futures import ThreadPoolExecutor
inv=route.pyproj.Transformer.from_crs(3826,4326,always_xy=True)
L=LineString(json.load(open((R3D+'/M/ns.json')))['p1'])
def job(i):
    f=f'{R3D}/M/osm/{i:02d}.json'
    if os.path.exists(f):return i,'有'
    B0=230200+(i-1)*3000;a=[]
    for s in range(B0-300,B0+3301,400):
        p=L.interpolate(min(L.length,s));lo,la=inv.transform(p.x+190000,2580000-p.y);a.append(f'{la:.5f},{lo:.5f}')
    A=f'(around:{{}},{",".join(a)})';src=open((R3D+'/L/fetch.py')).read();src=src[src.index("q='[out:json]"):];src=src[:src.index('\n')]
    return i,Q(eval(src[2:],{'A':A}),f)
with ThreadPoolExecutor(2) as x:
    for o in x.map(job,range(129,140)):print(o,flush=True)
