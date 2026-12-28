import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import json,math
src=open((R3D+'/X/ext.py')).read().replace((R3D+'/X/rail.json'),(R3D+'/X/rail_all6.json'));exec(src)
d=json.load(open('/tmp/M_bak16/ns.json'));p1,p2=d['p1'],d['p2'];L1=LineString(p1)
SEG=[(k,LineString(G[k])) for k in W if k in G and len(G[k])>1 and G[k][0][0]>55000 and T(W[k]).get('railway')=='rail' and max(z[1] for z in G[k][:1])<20000]
END=P(121.3233,23.3626)
def A0(s):q=L1.interpolate(s);return near([q.x,q.y])
if __name__=='__main__':
    p,ids=path(A0(392500),near(END));L=LineString(p);print(L.length,392500+L.length,len(p),ids)
    def xs(s,w=70):
        a=L.interpolate(s);b=L.interpolate(s+4);D=math.hypot(b.x-a.x,b.y-a.y);dx,dz=(b.x-a.x)/D,(b.y-a.y)/D;l=LineString([(a.x+dz*w,a.y-dx*w),(a.x-dz*w,a.y+dx*w)]);o=[]
        for k,g_ in SEG:
            x=g_.intersection(l)
            for q in(x.geoms if hasattr(x,'geoms') else [x]):
                if q.geom_type=='Point':o.append((round((q.x-a.x)*-dz+(q.y-a.y)*dx,1),k,T(W[k]).get('service','')[:3]))
        return sorted(o)
    last=None
    for s in range(0,int(L.length),40):
        o=xs(s);k=[q[1] for q in o]
        if len(o)>1 or (last and len(last)>1):print(392500+s,o)
        last=o
