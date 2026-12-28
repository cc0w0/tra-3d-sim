import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import json,math,heapq,collections,numpy as np
LA0,LO0=23.35,120.42
# 用等距投影：每點自己的cos會扭曲，改用TM2-like（橫麥卡托121）
import subprocess
try:import pyproj
except ImportError:subprocess.run('pip install --break-system-packages -q pyproj',shell=True);import pyproj
TF=pyproj.Transformer.from_crs(4326,3826,always_xy=True)
def P(lo,la):
    x,y=TF.transform(lo,la);return (x-190000.0,-(y-2580000.0))   # x東 z南
if __name__=='__main__':
    d=json.load(open((R3D+'/素材/uploads/bcfa82a7-export.geojson')))['features']
    W={}
    for f in d:
        p=f['properties']
        if p.get('railway')=='rail' and p.get('gauge')=='1067' and f['geometry']['type']=='LineString':
            c=f['geometry']['coordinates']
            if 22.55<c[0][1]<24.15 and c[0][0]<120.7:W[p.get('@id',f.get('id'))]=(p,[P(*q[:2]) for q in c])
    print(len(W))
    g=collections.defaultdict(list);k=lambda p:(round(p[0],1),round(p[1],1))
    def wt(p):return 1 if p.get('usage')=='main' and not p.get('service') else 5
    for i,(p,l) in W.items():
        for a,b in zip(l,l[1:]):
            L=math.dist(a,b);g[k(a)].append((k(b),L,i));g[k(b)].append((k(a),L,i))
    def near(q,s=None):return min(g,key=lambda a:math.dist(a,q))
    def path(a,b,av=()):
        D={a:0};pr={};h=[(0,a)]
        while h:
            c,u=heapq.heappop(h)
            if u==b:break
            if c>D[u]:continue
            for v,w,i in g[u]:
                n=c+w*wt(W[i][0])*(7 if i in av else 1)
                if n<D.get(v,1e18):D[v]=n;pr[v]=(u,i);heapq.heappush(h,(n,v))
        o=[b];ids=[]
        while o[-1]!=a:u,i=pr[o[-1]];o.append(u);ids.append(i)
        return o[::-1],ids[::-1]
    A=near(P(120.5400,24.0885));B=near(P(120.3080,22.6400))
    p1,i1=path(A,B);u1=set(i1)
    L=lambda p:sum(math.dist(a,b) for a,b in zip(p,p[1:]))
    print('len1',L(p1)/1000)
    tryB=lambda:path(A,B,u1)
    p2,i2=tryB();print('len2',L(p2)/1000,'重疊',sum(1 for i in set(i2) if i in u1),'/',len(set(i2)))
    # 左右判斷：南下靠左(東)
    m=len(p1)//2
    from shapely.geometry import LineString,Point
    l1=LineString(p1);l2=LineString(p2);sg=[]
    for s in range(2000,int(l1.length)-2000,1500):
        q=l1.interpolate(s);r=l1.interpolate(s+5);dx,dz=r.x-q.x,r.y-q.y;w=l2.interpolate(l2.project(q));o=((w.x-q.x)*-dz+(w.y-q.y)*dx)/math.hypot(dx,dz);sg.append(round(o,1))
    print('l2 相對 l1（正=右/西）',sg)
    st={}
    for f in d:
        p=f['properties']
        if p.get('railway') in('station','halt') and f['geometry']['type']=='Point':
            q=P(*f['geometry']['coordinates'][:2]);D=l1.distance(Point(q))
            if D<120:st[p.get('name')]=(round(l1.project(Point(q))/1000,2),round(D))
    print(sorted(st.items(),key=lambda t:t[1]))
    json.dump(dict(p1=p1,i1=i1,p2=p2,i2=i2),open('route.json','w'))
