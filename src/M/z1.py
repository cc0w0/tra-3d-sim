import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import json,math
src=open((R3D+'/X/ext.py')).read().replace((R3D+'/X/rail.json'),(R3D+'/X/rail_all.json'));exec(src)
d=json.load(open((R3D+'/Y/ns.json')))
from shapely.geometry import LineString,Point
mid=lambda i:G[i][len(G[i])//2]
# 現有 p1 的尾端 → 枋寮以南
p0=d['p1'];end=p0[-1];ln=LineString(p0);print('p1 len',ln.length)
A=near(end);print(A,end)
B=near(P(120.598,22.345));p,i=path(A,B);print(len(p),LineString(p).length)
q=p0[:-1]+[list(x) for x in p];L=LineString(q);R0=ln.length
SEG=[(k,LineString(G[k])) for k in tra if len(G[k])>1]
def xs(s,w=45):
    a=L.interpolate(s);b=L.interpolate(s+2);dx,dz=(b.x-a.x)/2,(b.y-a.y)/2;l=LineString([(a.x+dz*w,a.y-dx*w),(a.x-dz*w,a.y+dx*w)]);o=[]
    for k,g_ in SEG:
        x=g_.intersection(l)
        for p in(x.geoms if hasattr(x,'geoms') else [x]):
            if p.geom_type=='Point':o.append((round((p.x-a.x)*-dz+(p.y-a.y)*dx,1),k))
    return sorted(o)
if __name__=='__main__':
    print(L.length)
    for e in E:
        t=T(e)
        if e['type']=='node' and t.get('railway') in('station','halt') and e['lat']<22.53:
            z=Point(P(e['lon'],e['lat']))
            if L.distance(z)<80:print(t['name'],round(L.project(z)),t.get('ref'))
    pr=None
    for s in range(230400,int(L.length)-5,100):
        x=[a for a,_ in xs(s)]
        if x!=pr and (pr is None or len(x)!=len(pr)):print(s,xs(s))
        pr=x
    c=R0;last=None
    for a,b_,k in zip(p,p[1:],i):
        t=T(W[k]);c+=math.dist(a,b_);tg=(t.get('bridge'),t.get('tunnel'),t.get('embankment'))
        if tg!=last:print('結構',round(c),tg,t.get('name'));last=tg
