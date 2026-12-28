import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import json,sys,os,time;sys.path.insert(0,(R3D+'/L'));sys.path.insert(0,(R3D+'/X'))
import route;from rail import Q
from shapely.geometry import LineString
from concurrent.futures import ThreadPoolExecutor
inv=route.pyproj.Transformer.from_crs(3826,4326,always_xy=True)
L=LineString(json.load(open((R3D+'/Y/ns.json')))['p1'])
def job(i):
    a=[]
    for s in range(188500+i*6000-300,min(230500,188500+(i+1)*6000)+301,400):
        p=L.interpolate(min(L.length,s));lo,la=inv.transform(p.x+190000,2580000-p.y);a.append(f'{la:.5f},{lo:.5f}')
    A=f'(around:{{}},{",".join(a)})';src=open((R3D+'/L/fetch.py')).read();src=src[src.index("q='[out:json]"):];src=src[:src.index('\n')];l={'A':A};exec(src,{},l) if 0 else None
    q=eval(src[2:],{'A':A});return i,Q(q,f'{R3D}/Y/osm/{i:02d}.json')
with ThreadPoolExecutor(2) as x:
    for o in x.map(job,range(7)):print(o,flush=True)
