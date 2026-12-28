from n12a import *
import numpy as np
q1=L1.interpolate(L1.length-1100);q2=L2.interpolate(L2.length-1100)
# 起點：左股、右股各找最近而且在那一側的節點
def pick(q,L,s):
    a=L.interpolate(s-5);b=L.interpolate(s+5);D=math.dist((a.x,a.y),(b.x,b.y));dx,dz=(b.x-a.x)/D,(b.y-a.y)/D
    c=[(abs((p[0]-q.x)*-dz+(p[1]-q.y)*dx),p) for p in g if abs((p[0]-q.x)*dx+(p[1]-q.y)*dz)<90 and abs((p[0]-q.x)*-dz+(p[1]-q.y)*dx)<30]
    return sorted(c)[:4]
print(pick(q1,L1,L1.length-1100));print(pick(q2,L2,L2.length-1100))
R,ri=path(near([q1.x,q1.y]),near(END))
rs=set(ri)
Lp,li=path(near([q1.x,q1.y]),near(END),av=rs)
lR,lL=LineString(R),LineString(Lp);print(lR.length,lL.length,len(set(li)&rs),[(i,round(LineString(G[i]).length)) for i in set(li)&rs])
o=[]
for s in range(0,int(lL.length),200):
    a=lL.interpolate(s);b=lL.interpolate(s+6);D=math.dist((a.x,a.y),(b.x,b.y));dx,dz=(b.x-a.x)/D,(b.y-a.y)/D;c=lR.interpolate(lR.project(a));o.append((s,round((c.x-a.x)*-dz+(c.y-a.y)*dx,1)))
print(o)
json.dump(dict(R=R,ri=ri,L=Lp,li=li),open('/tmp/p21.json','w'))
