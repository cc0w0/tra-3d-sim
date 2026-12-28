from dp import *
for a in A['STN']:
    if a['n'] in('新左營','潮州','屏東','鳳山','九曲堂','高雄'):
        x=a['s'];x0,z0=off(x,-60),off(x,80);l=LineString([x0,z0]);print(a['n'],round(x),'月台',[ [round(so(q)[1],1) for g in(p.intersection(l).geoms if hasattr(p.intersection(l),'geoms') else [p.intersection(l)]) for q in g.coords] for n,p in a['pl'] if p.intersects(l)],'端',[(round(min(so(q)[0] for q in p.exterior.coords)),round(max(so(q)[0] for q in p.exterior.coords))) for n,p in a['pl']])
        print('  股道',sorted((round(so((q.x,q.y))[1],1),i) for i in G for q in [LineString(G[i]).intersection(l)] if q.geom_type=='Point'))
build(179600,183000);n0=len(g)
def show(nm,r):
    if not r:print(nm,None);return
    c,p,ids=r;u=[]
    for i in ids:
        if not u or u[-1]!=i:u.append(i)
    print(nm,round(c),[(i,*[round(x) for x in so(G[i][len(G[i])//2])]) for i in u])
E_=lambda i,k:key(G[i][k])
def ends(i):return sorted((key(G[i][0]),key(G[i][-1])),key=lambda q:so(q)[0])
yN=ends(501184834)[0]
show('N main→機九',path(near(off(182600,4.2)),yN))
show('N siding',path(near(off(182600,4.2)),yN,{595516451:5}))
show('機九→S',path(yN,near(off(182600,0))))
for t in(501184834,501184835,501184838,501184839,501190264,501190265,501190267):show(str(t),path(near(off(182600,4.2)),ends(t)[0]))
