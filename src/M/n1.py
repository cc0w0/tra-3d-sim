import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import json,math
src=open((R3D+'/X/ext.py')).read().replace((R3D+'/X/rail.json'),(R3D+'/X/rail_all3.json'));exec(src)
d=json.load(open('/tmp/M_bak/ns.json'));p1,p2=d['p1'],d['p2'];L1=LineString(p1);L2=LineString(p2)
print(L1.length,L2.length,p1[-1],p2[-1])
tz=[i for i in W if T(W[i]).get('name') in('中央隧道','安朔隧道','菩安隧道')]
for i in tra:
    if G[i][0][0]>38000 and G[i][0][1]>88000-1500:
        pass
def P_(la,lo):return P(lo,la)
B=near(P_(22.5385,120.9700));A=near(p1[-2])
print(A,B,math.dist(A,p1[-1]))
p,ids=path(A,B);print(LineString(p).length)
c=L1.length;last=None;c0=None
for a,b,k in zip(p,p[1:],ids):
    t=T(W[k]);tg=(t.get('bridge'),t.get('tunnel'),t.get('service'),t.get('layer'))
    if tg!=last:print(round(c),tg,k,t.get('name'),W[k].get('id'));last=tg
    c+=math.dist(a,b)
print(round(c))
