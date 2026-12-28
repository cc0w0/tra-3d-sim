import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import json,math
src=open((R3D+'/X/ext.py')).read().replace((R3D+'/X/rail.json'),(R3D+'/X/rail_all4.json') if __import__('os').path.exists((R3D+'/X/rail_all4.json')) else (R3D+'/X/rail_all3.json'));src=src.replace('rail_all4','rail_all5');exec(src)
d=json.load(open('/tmp/M_bak15/ns.json'));p1,p2=d['p1'],d['p2'];L1=LineString(p1);L2=LineString(p2)
A=near(p1[-2]);B=near(P(121.2484471,23.1791523))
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
SEG=[(k,LineString(G[k])) for k in tra if len(G[k])>1 and G[k][0][0]>55000 and T(W[k]).get('railway')=='rail']
def xs(s,w=60):
    a=L.interpolate(s);b=L.interpolate(s+2);dx,dz=(b.x-a.x)/2,(b.y-a.y)/2;l=LineString([(a.x+dz*w,a.y-dx*w),(a.x-dz*w,a.y+dx*w)]);o=[]
    for k,g_ in SEG:
        x=g_.intersection(l)
        for p in(x.geoms if hasattr(x,'geoms') else [x]):
            if p.geom_type=='Point':o.append((round((p.x-a.x)*-dz+(p.y-a.y)*dx,1),k,T(W[k]).get('service','')))
    return sorted(o)
