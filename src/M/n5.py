import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
from n4 import *
END0=351000.
def cutL(l,s1):
    c=0
    for k in range(len(l)-1):
        d_=math.dist(l[k],l[k+1])
        if c+d_>=s1:
            f=(s1-c)/d_;return l[:k+1]+[[l[k][0]+(l[k+1][0]-l[k][0])*f,l[k][1]+(l[k+1][1]-l[k][1])*f]],k+1
        c+=d_
    return l,len(l)-1
def via(pts,av=()):
    p=[];ids_=[]
    for a,b in zip(pts,pts[1:]):
        r,k=path(near(a),near(b),av,1);p+=r if not p else r[1:];ids_+=k
    return p,ids_
def nd(i,s):return min(G[i],key=lambda z:abs(L.project(Point(z))-s))
def at(s,o):return min(xs(s),key=lambda t:abs(t[0]-o))[1]
s_=lambda o,i,ss:[nd(i,s) for s in ss]
# S（逆行）：臺東進右邊正線
ps,ids_s=via([A,nd(at(349120,0),349000),nd(374532013,349300),nd(857555699,349700),nd(at(350300,4.3),350300),nd(at(350900,0),350900) if 0 else nd(at(350600,5.4),350650)])
k0=k_;q1=p1[:k0+1]+[list(x) for x in ps]
rest=L.project(Point(ps[-1]));q1L=LineString(q1);print('S',q1L.length,ps[-1])
more,mi=path(near(ps[-1]),B,(),1);q1=q1+[list(x) for x in more[1:]];q1,n1=cutL(q1,END0);i1=(d['i1'][:k0]+ids_s+mi)[:n1]
# N（順行）
A2=near(p2[-2]);pts=[A2,nd(at(323000,0),323400)]
pts+=[nd(547476108,326300)] if 0 else []
for s,o in((325800,0),(326130,4.4),(326400,4.4),(326560,3.9),(326900,0),(337700,0),(337900,3.6),(338150,3.4),(338290,5.8),(338500,0),(344600,0),(344880,8.8),(345100,10.1),(345280,8),(345500,0),(348300,0),(349100,0),(349300,4.7),(349500,18.2),(349700,18.6),(349860,13.1)):
    i=at(s,o);pts.append(nd(i,s))
pts.append(nd(857555699,350000));pts.append(nd(at(350600,5.4),350650))
pn,idn=via(pts);mo2=more[1:]
q2=[list(z) for z in p2[:-1]]
while q2 and math.dist(q2[-1],pn[0])>.1:q2.pop()
nk=len(q2)-1;q2=q2[:-1]+[list(z) for z in pn]+[list(z) for z in mo2];eN=LineString(q2).project(Point(q1[-1]));q2,n2_=cutL(q2,eN);i2=(d['i2'][:nk]+idn+mi)[:n2_]
print(LineString(q1).length,LineString(q2).length,len(q1),len(i1),len(q2),len(i2))
json.dump(dict(p1=q1,p2=q2,i1=i1,i2=i2),open((R3D+'/M/ns.json'),'w'))
b=LineString(q2[max(0,len(q2)-900):]);a=LineString(q1)
print([(s,round(b.distance(a.interpolate(s)),1)) for s in [315300,316000,320000,325900,326000,326100,326300,326500,326600,326700,337800,338000,338300,338400,344800,344900,345100,345300,345400,346000,348450,348700,349000,349200,349300,349400,349500,349640,349800,349900,350000,350300,350700,350990]])
for nm,qq in(('p1',q1),('p2',q2)):
    c=0
    for x,y,z in zip(qq,qq[1:],qq[2:]):
        c+=math.dist(x,y);u=math.atan2(y[1]-x[1],y[0]-x[0]);v=math.atan2(z[1]-y[1],z[0]-y[0]);t=abs((v-u+math.pi)%(2*math.pi)-math.pi)
        if t>.2 and c>315000:print(nm,round(c),round(math.degrees(t)))
