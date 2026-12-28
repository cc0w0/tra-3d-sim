import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.dirname(_o.path.abspath(__file__))))
# 高雄捷運紅線高架：由 OSM 線形產生，座標與 3D 線路相同
import sys,os,json,math;sys.path.insert(0,(R3D+'/L'));os.chdir((R3D+'/L'))
import route,numpy as np
from shapely.geometry import LineString,Point
E={e['id']:e for e in json.load(open('all.json')) if e['type']=='way' and 'geometry' in e}
l=json.load(open('t/line.json'));a=l['S'];x=z=0;P=[]
for i in range(0,len(a),2):x+=a[i]/50;z+=a[i+1]/50;P.append((x,z))
S=LineString(P)
g=lambda i:[route.P(q['lon'],q['lat']) for q in E[i]['geometry'] if q]
def chain(ids):
    L=[g(i) for i in ids];o=L.pop(0)
    while L:
        b=min(range(len(L)),key=lambda k:min(math.dist(o[-1],L[k][0]),math.dist(o[-1],L[k][-1]),math.dist(o[0],L[k][0]),math.dist(o[0],L[k][-1])));q=L.pop(b)
        d=[math.dist(o[-1],q[0]),math.dist(o[-1],q[-1]),math.dist(o[0],q[-1]),math.dist(o[0],q[0])];k=d.index(min(d))
        if min(d)>60:print('gap',ids,min(d));continue
        o=o+q if k==0 else o+q[::-1] if k==1 else q+o if k==2 else q[::-1]+o
    if S.project(Point(o[0]))>S.project(Point(o[-1])):o=o[::-1]
    return o
A=chain([23875226,425907005,320840586,150730934,1299714951,542835039 if 0 else 542835040]);B=chain([461992861,603974065,603974066,461992862,1299714950,542835039])
def side(q):
    s=S.project(Point(q));p=S.interpolate(s);r=S.interpolate(min(S.length,s+2));dx,dz=r.x-p.x,r.y-p.y;return s,(q[0]-p.x)*-dz/2+(q[1]-p.y)*dx/2
H=lambda s:float(np.interp(s,[169560,169830,170500,171120],[10,1.2,1.2,10.2]))
out=[]
for nm,L in(('A',A),('B',B)):
    ls=LineString(L);n=int(ls.length//10);R=[]
    for k in range(n+1):
        q=ls.interpolate(k*10);s,o=side((q.x,q.y));R.append((round(q.x,1),round(q.y,1),round(H(s),1),round(s),round(o)))
    print(nm,len(R),[(r[3],r[4]) for r in R[::20]][:45])
    out.append([[r[0],r[1],r[2],r[3]] for r in R if abs(r[4])<620 and r[3]<181000])
json.dump(out,open((R3D+'/H/ref/mrt.json'),'w'),separators=(',',':'))
print([len(o) for o in out],os.path.getsize((R3D+'/H/ref/mrt.json')))
