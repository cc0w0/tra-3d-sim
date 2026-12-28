import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
src=open('mk.py').read().split("p1,i1=via(A")[0];exec(src.replace((R3D+'/L/ns.json'),(R3D+'/L/bak_1224c/ns.json')))
E=json.load(open((R3D+'/X/rail.json')))['elements']
end=lambda i,k:G[i][k]
# 南下：227649755 全長 → 795865250 → 596571704（基地通過線）
import itertools
def so(q):return min(range(len(ref)),key=lambda k:math.dist(ref[k],q))
a=mid(227649755);b=G[227649755];bs=min((b[0],b[-1]),key=lambda q:q[1]*-1)  # 較南端（z 大）
print('south end',bs)
C=near(P(120.5122,22.4985))
p1,i1=via(A,a,bs,mid(596558645),mid(131665141),C)
p2,i2=via(A,mid(520359978),mid(131665141),C,av=set(i1)-{131665141})
def trim(p,ids,s1):
    c=0
    for k in range(len(p)-1):
        c+=math.dist(p[k],p[k+1])
        if c>s1:return p[:k+2],ids[:k+1]
    return p,ids
R0=LineString(d['p1']).length
p1,i1=trim(p1,i1,230420-R0);p2,i2=trim(p2,i2,230460-R0)
R0=LineString(d['p1']).length;print(LineString(p1).length+R0,LineString(p2).length+R0,i1[-12:],i2[-12:])
json.dump(dict(p1=d['p1']+[list(q) for q in p1[1:]],p2=d['p2'][:-1]+[list(q) for q in p2],i1=d['i1']+i1,i2=d['i2']+i2),open((R3D+'/Y/ns.json'),'w'))
O=json.load(open((R3D+'/L/bak_1224c/all.json')));O=O['elements'] if isinstance(O,dict) else O
import glob
D={(e['type'],e['id']):e for e in O};n0=len(D)
for f in sorted(glob.glob((R3D+'/Y/osm/*.json'))):
    for e in json.load(open(f))['elements']:
        k=(e['type'],e['id']);
        if k not in D or (e.get('geometry') and not D[k].get('geometry')):D[k]=e
for e in E:D.setdefault((e['type'],e['id']),e)
print(n0,len(D));json.dump({'elements':list(D.values())} if isinstance(json.load(open((R3D+'/L/bak_1224c/all.json'))),dict) else list(D.values()),open((R3D+'/Y/all.json'),'w'))
