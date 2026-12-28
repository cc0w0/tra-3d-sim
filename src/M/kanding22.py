import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 崁頂：月台實際 231275–231495、沿軌道筆直（衛星量測），原多邊形北半段退縮 3.4 m 是資料錯
import json,numpy as np
from shapely.geometry import LineString,Polygon,Point
from shapely.ops import unary_union
f=(R3D+'/H/site/t/96.json');d=json.load(open(f));ox,oz=d['o'];q=d['plat'][0];print({k:len(v) if isinstance(v,list) else v for k,v in q.items()},[ (k,len(d[k])) for k in('tact','edge','can','plat')],d['can'])
_l=json.load(open((R3D+'/H/site/t/line.json')));S=np.array(_l['S']).reshape(-1,2).cumsum(0)/50.;c=np.r_[0,np.hypot(*np.diff(S,axis=0).T).cumsum()]
def at(s,o):
    p=np.array([np.interp(s,c,S[:,j]) for j in(0,1)]);a=np.array([np.interp(s+1,c,S[:,j])-np.interp(s-1,c,S[:,j]) for j in(0,1)]);a/=np.hypot(*a);return p+np.array([-a[1],a[0]])*o
def band(o0,o1,s0=231275,s1=231495):
    u=np.unique(np.r_[np.arange(s0,s1,4.),s1]);return [[round(x-ox,2),round(z-oz,2)] for x,z in [at(s,o0) for s in u]+[at(s,o1) for s in u[::-1]]]
q['p']=band(1.56,6.2);h=q['h'];d['tact']=[dict(p=band(2.3,2.63),h=h)];d['edge']=[dict(p=band(1.58,1.78),h=h)]
P=Polygon([(x+ox,z+oz) for x,z in q['p']])
for r in d['can'][0]['c']:
    x,z,nx,nz=r[0]+ox,r[1]+oz,r[2],r[3];y=LineString([(x-nx*80,z-nz*80),(x+nx*80,z+nz*80)]).intersection(P)
    if not y.is_empty:o=[(a-x)*nx+(b-z)*nz for a,b in y.coords];r[4],r[5]=round(min(o),2),round(max(o),2)
print(P.area,P.is_valid);json.dump(d,open(f,'w'),ensure_ascii=False,separators=(',',':'))
