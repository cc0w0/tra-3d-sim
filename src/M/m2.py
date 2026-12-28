from m1 import *
A=near(end)
tz=[i for i,e in W.items() if T(e).get('name')=='中央隧道' and LineString(G[i]).length>5000]
print([(i,G[i][0],G[i][-1],T(W[i])) for i in tz])
def ext(t):
    B=min((G[t][0],G[t][-1]),key=lambda q:-math.dist(q,end));return path(A,key(B))
P_=[ext(t) for t in tz]
for p,ids in P_:
    c=R0;last=None;print('==',LineString(p).length)
    for a,b,k in zip(p,p[1:],ids):
        t=T(W[k]);tg=(t.get('bridge'),t.get('tunnel'),t.get('name') if t.get('tunnel') else None,t.get('service'))
        if tg!=last:print(round(c),tg,t.get('name'));last=tg
        c+=math.dist(a,b)
    print(round(c))
    L=LineString(p)
    for n in('加祿','內獅','枋山','枋野','中央號誌'):print(n,round(R0+L.project(Point(st[n][0]))),round(L.distance(Point(st[n][0])),1))
