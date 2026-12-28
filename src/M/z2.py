import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
from z1 import *
C=near(P(120.598,22.345))
def via(*pts,av=()):
    p=[];ids=[]
    for a,b in zip(pts,pts[1:]):
        q,k=path(near(a),near(b),av,3);p+=q if not p else q[1:];ids+=k
    return p,ids
def trim(p,ids,s1):
    c=0
    for k in range(len(p)-1):
        c+=math.dist(p[k],p[k+1])
        if c>s1:return p[:k+2],ids[:k+1]
    return p,ids
p1,i1=trim(p,i,253400-R0)
N0=LineString(d['p2'])
A2=near(d['p2'][-1])
p2,i2=via(A2,mid(967673978),mid(923365079) if False else mid(795868607),mid(723719422),mid(101917177),C,av=set(i1))
p2,i2=trim(p2,i2,253450-R0)
print(LineString(p1).length+R0,LineString(p2).length+N0.length)
json.dump(dict(p1=d['p1'][:-1]+[list(q) for q in p1],p2=d['p2'][:-1]+[list(q) for q in p2],i1=d['i1']+i1,i2=d['i2']+i2),open((R3D+'/M/ns.json'),'w'))
a=LineString(json.load(open('ns.json'))['p1']);b=LineString(p2)
print([(s,round(b.distance(a.interpolate(s)),1)) for s in range(231000,253300,300)])
for nm,q in(('p1',json.load(open('ns.json'))['p1']),('p2',json.load(open('ns.json'))['p2'])):
    c=0
    for x,y,z in zip(q,q[1:],q[2:]):
        c+=math.dist(x,y);u=math.atan2(y[1]-x[1],y[0]-x[0]);v=math.atan2(z[1]-y[1],z[0]-y[0]);t=abs((v-u+math.pi)%(2*math.pi)-math.pi)
        if t>.35:print(nm,round(c),round(math.degrees(t)))
