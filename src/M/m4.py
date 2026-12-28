import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
from m3 import *
END=276000.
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
def cut(p,ids,s1):
    p,ids=trim(p,ids,s1);r=LineString(p[:-1]).length;a,b=p[-2],p[-1];f=(s1-r)/math.dist(a,b);return p[:-1]+[(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f)],ids
mid=lambda i:G[i][len(G[i])//2]
p1,i1=cut(p,ids,END-R0)
A2=near(d['p2'][-1]);far2=max((G[575059356][0],G[575059356][-1]),key=lambda q:math.dist(q,end))
p2,i2=via(A2,mid(564743113),mid(724699424),mid(575057767),mid(575059355),far2,av={818522505})
N0=LineString(d['p2']).length
p2,i2=cut(p2,i2,END-R0+12)
q1=d['p1'][:-1]+[list(q) for q in p1];q2=d['p2'][:-1]+[list(q) for q in p2]
json.dump(dict(p1=q1,p2=q2,i1=d['i1']+i1,i2=d['i2']+i2),open((R3D+'/M/ns.json'),'w'))
a=LineString(q1);b=LineString(p2);print(a.length,LineString(q2).length)
print([(s,round(b.distance(a.interpolate(s)),1)) for s in list(range(253500,276000,500))+[256800,257000,257300,265250,265400,272100,272300]])
for nm,q in(('p1',q1),('p2',q2)):
    c=0
    for x,y,z in zip(q,q[1:],q[2:]):
        c+=math.dist(x,y);u=math.atan2(y[1]-x[1],y[0]-x[0]);v=math.atan2(z[1]-y[1],z[0]-y[0]);t=abs((v-u+math.pi)%(2*math.pi)-math.pi)
        if t>.35:print(nm,round(c),round(math.degrees(t)))
