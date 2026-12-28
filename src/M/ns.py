from base import *
g=mkg(tra)
old=json.load(open('route.json'))
def near(q):return min(g,key=lambda a:math.dist(a,q))
R0=LineString(old['p1'])
A=near(tuple(R0.interpolate(4300).coords[0]));B=near(old['p1'][-1])
def path(a,b,av=()):
    D={a:0};pr={};h=[(0,a)]
    while h:
        c,u=heapq.heappop(h)
        if u==b:break
        if c>D[u]:continue
        for v,w,i in g[u]:
            t=T(rails[i]);n=c+w*(1 if t.get('usage')=='main' and not t.get('service') else 3)*(12 if i in av else 1)
            if n<D.get(v,1e18):D[v]=n;pr[v]=(u,i);heapq.heappush(h,(n,v))
    o=[b];ids=[]
    while o[-1]!=a:u,i=pr[o[-1]];o.append(u);ids.append(i)
    return o[::-1],ids[::-1]
p1,i1=path(A,B);u=set(i1);p2,i2=path(A,B,u)
L=LineString(p1);l2=LineString(p2);print(L.length,l2.length)
o=[]
for s in range(0,int(L.length),250):
    q=L.interpolate(s);r=L.interpolate(s+3);dx,dz=r.x-q.x,r.y-q.y;w=l2.interpolate(l2.project(q));o.append(round(((w.x-q.x)*-dz+(w.y-q.y)*dx)/3,1))
o=np.array(o)
runs=[];c=None
for k,v in enumerate(o):
    t='R' if v>1.5 else('L' if v<-1.5 else '0')
    if c and c[0]==t:c[2]=k
    else:
        c=[t,k,k];runs.append(c)
print([(t,a*.25,(b+1)*.25) for t,a,b in runs if b-a>=1 or 1][:80])
json.dump(dict(p1=p1,p2=p2,i1=i1,i2=i2),open('ns.json','w'))
