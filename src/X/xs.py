import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
exec(open((R3D+'/X/ext.py')).read())
d=json.load(open('ns.json'));R0=LineString(d['p1']).length
A=near(d['p1'][-1]);B=near(P(120.5122,22.4985));p1,i1=path(A,B);L=LineString(p1)
SEG=[(i,LineString(G[i])) for i in tra if len(G[i])>1]
def xs(s,w=60):
    q=L.interpolate(s-R0);r=L.interpolate(s-R0+2);dx,dz=(r.x-q.x)/2,(r.y-q.y)/2;l=LineString([(q.x+dz*w,q.y-dx*w),(q.x-dz*w,q.y+dx*w)]);o=[]
    for i,g_ in SEG:
        x=g_.intersection(l)
        for p in(x.geoms if hasattr(x,'geoms') else [x]):
            if p.geom_type=='Point':o.append((round((p.x-q.x)*-dz+(p.y-q.y)*dx,1),i))
    return sorted(o)
