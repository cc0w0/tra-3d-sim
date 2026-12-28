import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 小水溝／涵洞處道碴被水面多邊形切掉：補回來（真正的橋不動）
import json,numpy as np,sys
from shapely.geometry import *
from shapely.ops import unary_union
l=json.load(open((R3D+'/H/site/t/line.json')));P={}
for k in 'SN':
    a=np.array(l[k],float).reshape(-1,2).cumsum(0)/50;P[k]=(a,np.concatenate([[0],np.cumsum(np.hypot(*np.diff(a,axis=0).T))]))
BR=[b[:2] for b in l['br'] if b[1]>450000];tot=0
polys=lambda g:[] if g.is_empty else [g] if g.geom_type=='Polygon' else [q for q in getattr(g,'geoms',[]) if q.geom_type=='Polygon']
for n in range(203,218):
    p=f'{R3D}/H/site/t/{n}.json';d=json.load(open(p));ox,oz=d['o'];s0,s1=d['s'];B=unary_union([Polygon(b[0],b[1:]).buffer(0) for b in d['bal']]);add=[]
    for k in 'SN':
        a,c=P[k];m=(c>s0+18*(k=='N')-2)&(c<s1+18*(k=='N')+2);L=LineString(a[m]-[ox,oz]);R=[LineString([(q[0],q[1]) for q in r['p']]) for r in d['R'] if len(r['p'])>1 and not r.get('g')]
        F=unary_union([L.buffer(4.4,cap_style=2)]+[r.buffer(2.35,cap_style=2) for r in R if r.distance(L)<30])
        for g in polys(L.buffer(2.1,cap_style=2).difference(B)):
            e=[L.project(Point(q)) for q in g.exterior.coords];u,v=min(e)+c[m][0],max(e)+c[m][0]
            if g.area<.6 or v-u>30:continue
            if len([1])and any(b[1]-b[0]>=12 and u-4<b[1] and v+4>b[0] for b in BR):continue
            z=LineString([L.interpolate(max(0,min(e)-.4)),L.interpolate(max(e)+.4)]).buffer(16,cap_style=2)
            # 寬度照兩端原本的道碴
            nb=LineString([L.interpolate(max(0,min(e)-7)),L.interpolate(max(e)+7)]).buffer(16,cap_style=2).intersection(B);near=[q for q in polys(nb) if q.distance(L)<.1]
            if len(near)>=2:h=unary_union(near).convex_hull.intersection(z)
            else:continue
            add.append(h);print(k,n,round(u),round(v-u,1),len(near),round(h.area,1))
    if add:
        B=unary_union([B]+[q.buffer(.15) for q in add]);d['bal']=[[[[round(x,1),round(y,1)] for x,y in r.coords] for r in [q.exterior,*q.interiors]] for q in polys(B.simplify(.08))];json.dump(d,open(p,'w'),ensure_ascii=False,separators=(',',':'));tot+=len(add)
print(tot)
