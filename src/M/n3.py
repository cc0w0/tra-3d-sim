import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
from n2 import *
from shapely.geometry import LineString
END=316000.
def cutL(l,s1):
    c=0
    for k in range(len(l)-1):
        d_=math.dist(l[k],l[k+1])
        if c+d_>=s1:
            f=(s1-c)/d_;return l[:k+1]+[[l[k][0]+(l[k+1][0]-l[k][0])*f,l[k][1]+(l[k+1][1]-l[k][1])*f]],k+1
        c+=d_
    return l,len(l)-1
q1,n1=cutL([list(z) for z in q],END);i1=(d['i1'][:k_]+ids)[:n1]
print(len(q1),len(i1),len(d['p1']),len(d['i1']))
mid=lambda i:G[i][len(G[i])//2]
# N 線：中央隧道 N → 安朔 N → 古莊右股 → 單線 → 大武 +9 → 單線 → 金崙 +4.1
A2=near(p2[-2])
def via(pts,av=()):
    p=[];ids_=[]
    for a,b in zip(pts,pts[1:]):
        r,k=path(near(a),near(b),av,1);p+=r if not p else r[1:];ids_+=k
    return p,ids_
def pt(s,o):
    a=L.interpolate(s);b=L.interpolate(s+2);dx,dz=(b.x-a.x)/2,(b.y-a.y)/2;return (a.x-dz*o,a.y+dx*o)
# 強制點：各段股道中點節點
def nd(i,s):  # way i 上最接近里程 s 的節點
    return min(G[i],key=lambda z:abs(L.project(Point(z))-s))
def at(s,o):
    x=min(xs(s),key=lambda t:abs(t[0]-o));return x[1]
pts=[A2]
for s,o in((280000,3.8),(284000,4.5),(287000,6),(290300,5),(290700,5),(291400,6),(291800,7)):
    i=at(s,o);pts.append(nd(i,s));print(s,i,xs(s))
i=at(292200,13);print('古莊',i,xs(292200));pts.append(nd(i,292200));pts.append(nd(at(293000,0),293000))
i=at(295400,9.3);print('大武',i);pts+=[nd(i,295300),nd(i,295480)];pts.append(nd(at(296000,0),296000))
i=at(315300,4.1);print('金崙',i,G[i][0],G[i][-1]);pts+=[nd(at(314700,0),314600),nd(i,315100),nd(i,315386),nd(i,315600),nd(at(316500,0),318000)]
p,idn=via(pts)
q2=[list(z) for z in p2[:-1]];
while q2 and math.dist(q2[-1],p[0])>.1:q2.pop()
nk=len(q2)-1
q2=q2[:-1]+[list(z) for z in p];N_=LineString(q2)
eN=N_.project(Point(q1[-1]));q2,n2_=cutL(q2,eN);i2=(d['i2'][:nk]+idn)[:n2_]
print(LineString(q1).length,LineString(q2).length)
json.dump(dict(p1=q1,p2=q2,i1=i1,i2=i2),open((R3D+'/M/ns.json'),'w'))
b=LineString(q2[max(0,len(q2)-900):]);a=LineString(q1)
print([(s,round(b.distance(a.interpolate(s)),1)) for s in list(range(276000,292400,800))+[292000,292100,292200,292300,292390,292500,295060,295100,295150,295200,295300,295500,295560,295600,295640,300000,307100,315050,315080,315150,315400,315600,315650,315900]])
for nm,qq in(('p1',q1),('p2',q2)):
    c=0
    for x,y,z in zip(qq,qq[1:],qq[2:]):
        c+=math.dist(x,y);u=math.atan2(y[1]-x[1],y[0]-x[0]);v=math.atan2(z[1]-y[1],z[0]-y[0]);t=abs((v-u+math.pi)%(2*math.pi)-math.pi)
        if t>.3:print(nm,round(c),round(math.degrees(t)))
