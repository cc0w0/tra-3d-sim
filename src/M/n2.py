import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import json,math
src=open((R3D+'/X/ext.py')).read().replace((R3D+'/X/rail.json'),(R3D+'/X/rail_all3.json'));exec(src)
d=json.load(open('/tmp/M_bak/ns.json'));p1,p2=d['p1'],d['p2'];L1=LineString(p1);L2=LineString(p2)
A=near(p1[-2]);B=near(P(120.976,22.552))
p,ids=path(A,B)
sA=L1.project(Point(A));c_=0;k_=0
while c_+math.dist(p1[k_],p1[k_+1])<sA-.5:c_+=math.dist(p1[k_],p1[k_+1]);k_+=1
q=p1[:k_+1]+[list(x) for x in p];L=LineString(q)
def ds():
    c=LineString(p1[:k_+1]+[p[0]]).length;last=None;o=[]
    for a,b,k in zip(p,p[1:],ids):
        t=T(W[k]);tg=(t.get('bridge') or '',t.get('tunnel') or '')
        if tg!=last:o.append([c,c,*tg]);last=tg
        c+=math.dist(a,b);o[-1][1]=c
    return o
from shapely.strtree import STRtree
SEG=[(k,LineString(G[k])) for k in tra if len(G[k])>1 and G[k][0][0]>33000]
def xs(s,w=60):
    a=L.interpolate(s);b=L.interpolate(s+2);dx,dz=(b.x-a.x)/2,(b.y-a.y)/2;l=LineString([(a.x+dz*w,a.y-dx*w),(a.x-dz*w,a.y+dx*w)]);o=[]
    for k,g_ in SEG:
        x=g_.intersection(l)
        for p in(x.geoms if hasattr(x,'geoms') else [x]):
            if p.geom_type=='Point':o.append((round((p.x-a.x)*-dz+(p.y-a.y)*dx,1),k,T(W[k]).get('service','')))
    return sorted(o)
if __name__=='__main__':
    print(L1.length,L.length,sA)
    print([(round(a,1),round(b,1),'B' if x else 'T' if y else '.') for a,b,x,y in ds() if x or y])
    pr=None
    for s in range(276000,int(L.length),20):
        x=xs(s);k=[a[0] for a in x]
        if pr is None or len(x)!=len(pr) or any(abs(u-v)>1 for u,v in zip(k,pr)):print(s,k,[(a[1],a[2]) for a in x] if pr is None or len(x)!=len(pr) else '');pr=k
    for e in E:
        t=T(e)
        if e['type']=='node' and t.get('railway') in('station','halt') and e['lon']>120.76 and e['lat']<22.6:
            q_=Point(P(e['lon'],e['lat']));print(t['name'],round(L.project(q_)),round(L.distance(q_),1))
        if e['type']=='way' and t.get('railway')=='platform' and e['geometry'][0]['lon']>120.76 and e['geometry'][0]['lat']<22.6:
            g=[(round(L.project(Point(z))),round(L.distance(Point(z)),1)) for z in G[e['id']]];print('PL',e['id'],t.get('name'),min(g),max(g))
