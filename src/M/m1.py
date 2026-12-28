import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import json,math
src=open((R3D+'/X/ext.py')).read().replace((R3D+'/X/rail.json'),(R3D+'/X/rail_all2.json'));exec(src)
from shapely.geometry import LineString,Point
d=json.load(open((R3D+'/Z/ns.json')));p0=d['p1'];end=p0[-1];R0=LineString(p0).length
st={}
for e in E:
    t=T(e)
    if e['type']=='node' and t.get('railway') in('station','halt','service_station','yard','junction') and e['lat']<22.40:st[t.get('name','?')]=(P(e['lon'],e['lat']),t.get('railway'))
if __name__=='__main__':
    print(R0,end,{k:(v[0],v[1],round(math.dist(v[0],end))) for k,v in st.items()})
    A=near(end);print(math.dist(A,end))
    nm=[(T(e).get('name'),round(LineString(G[i]).length),T(e).get('usage'),T(e).get('service')) for i,e in W.items() if '隧道' in T(e).get('name','') and G[i][0][1]>end[1]-8000]
    print(nm)
