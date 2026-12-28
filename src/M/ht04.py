import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 花壇～大村 紅色鋼拱橋：照衛星圖改第 4 塊的水圳走向（原本 OSM 橋段推的直溝不對），橋面／石碴／電桿
import json,sys,numpy as np
sys.argv=['x','/dev/null','0','10','-5','5','1'];sys.path.insert(0,(R3D+'/M'))
import satq;from satq import sat15
from shapely.geometry import Polygon,MultiPolygon,Point,LineString,box as bx
from shapely.ops import unary_union
from shapely.affinity import rotate
src=(R3D+'/素材/r3d_backup_H34/site/t/04.json');out=(R3D+'/H/site/t/04.json')
t=json.load(open(src));S=sat15.S;c=sat15.c;O=np.array(t['o'])
C=lambda s:np.array([np.interp(s,c,S[:,0]),np.interp(s,c,S[:,1])])-O
def P(s,o,w=6):
    d=C(s+w)-C(s-w);d/=np.hypot(*d);return C(s)+np.array([-d[1],d[0]])*o
B0=C(10256);D0=C(10290)-C(10222);D0/=np.hypot(*D0);N0=np.array([-D0[1],D0[0]])
Q=lambda s,o:P(s,o) if abs(o)<12 else B0+D0*(s-10256)+N0*o   # 遠處用橋位的直線座標（衛星圖就是這段幾乎直的線）
k=lambda L:[Q(9860+x/1.2,y/1.2-520+3.3) for x,y in L];p=lambda L:[Q(10080+x/3,(y-540)/3+3.3) for x,y in L]
L=k([(1248,318),(1150,268),(1095,245),(1030,225),(960,224),(880,237),(810,250),(762,275),(725,320),(670,385)])+p([(905,0),(800,85),(700,195),(630,290),(570,375),(530,440),(500,505),(485,555),(440,640),(400,740),(340,880),(260,1000),(210,1080)])+k([(330,856),(280,864),(180,863),(80,866),(0,870),(-400,884)])
R=k([(1248,353),(1150,303),(1095,280),(1030,261),(960,262),(885,273),(822,287),(790,310),(755,352)])+p([(1060,0),(985,90),(880,195),(790,290),(720,360),(665,440),(630,510),(590,555),(530,680),(470,810),(400,950),(340,1080)])+k([(390,848),(350,886),(330,889),(280,892),(180,891),(80,895),(0,900),(-400,914)])
riv=Polygon(L+R[::-1]).buffer(0)
tri=Polygon(k([(575,120),(552,180),(540,250),(535,300)])+p([(585,0),(560,80),(555,150),(570,290),(588,345),(612,290),(625,250),(600,130),(605,70),(640,0)])+k([(548,290),(556,250),(565,185),(590,125)])).buffer(0)
from shapely.affinity import translate
tri=translate(tri,*(D0*3.5));zone=Polygon([Q(10130,-300),Q(10440,-300),Q(10440,190),Q(10130,190)])
rd=unary_union([LineString(r['p']).buffer(r.get('w',4)/2+.8) for r in t['road'] if len(r['p'])>1]).intersection(zone)
new=unary_union([riv,tri]).difference(rd);new=unary_union([q for q in(new.geoms if hasattr(new,'geoms') else[new]) if q.area>250]).buffer(-.6).buffer(.6).simplify(.4)
G=lambda g:Polygon(g[0],g[1:]).buffer(0)
ring=lambda g:[[[round(float(a),1),round(float(b),1)] for a,b in r.coords[:-1]] for r in[g.exterior,*g.interiors]]
polys=lambda g:[] if g.is_empty else [q for q in(g.geoms if hasattr(g,'geoms') else[g]) if q.geom_type=='Polygon' and q.area>2]
W=Polygon([Q(9700,-560),Q(10920,-560),Q(10920,330),Q(9700,330)])   # 重做範圍
beds=[G(g) for g in t['bed']];near=[b for b in beds if b.buffer(5).intersects(Point(*B0))];old=unary_union(near);print('舊溝',len(near),round(old.area))
waters=[G(g) for g in t['water']];inW=[w for w in waters if w.buffer(1).intersects(old) and 0];
full=unary_union([G(g) for g in t['ground']]+[old.buffer(.6)]).buffer(-.05).buffer(.05)
t['ground']=[ring(q) for q in polys(full.difference(new))]
t['bed']=[ring(q) for b in beds if b not in near for q in polys(b)]
t['water']=[g for g in t['water']]+[ring(q) for q in polys(new)]
# 堤牆：舊的拿掉（在舊溝邊上的），換新的
def cut(b):
    if len(b)<3:return[b]
    l=LineString(b).difference(old.buffer(1.5));return[[list(map(float,q)) for q in s.coords] for s in(l.geoms if hasattr(l,'geoms') else[l]) if not s.is_empty and s.length>3]
bk=[]
for b in t['bank']:bk+=cut(b)
for q in polys(new):
    for r in[q.exterior,*q.interiors]:bk.append([[round(float(a),1),round(float(b),1)] for a,b in r.coords])
t['bank']=bk
# 田、樹、草、房子進到新水道的拿掉；舊溝填起來的地方補田
an=t['an'];ca,sa=np.cos(an),np.sin(an)
def fq(f):
    _,x,z,w,d=f;return Polygon([(x+a*ca-b*sa,z+a*sa+b*ca) for a,b in((-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2))])
nb=new.buffer(3);n0=len(t['fields']);t['fields']=[f for f in t['fields'] if not fq(f).intersects(nb)]
roads=unary_union([LineString(r['p']).buffer(r.get('w',4)/2+1.5) for r in t['road'] if len(r['p'])>1]);rail=LineString([C(s) for s in range(9600,12000,10)]).buffer(19)
bl=unary_union([fq(f).buffer(.3) for f in t['fields'] if fq(f).intersects(old.buffer(40))]);free=unary_union([old.buffer(12),new.buffer(45)]).difference(unary_union([nb,roads,rail,bl])).buffer(-1).intersection(W.buffer(60));add=0;rs=np.random.RandomState(4)
x0,z0,x1,z1=free.bounds;m=np.hypot(x1-x0,z1-z0)/2;cx,cz=(x0+x1)/2,(z0+z1)/2
for w,d in((23.6,25.8),(15,17)):
    for i in np.arange(-m,m,w+.8):
        for j in np.arange(-m,m,d+.8):
            f=[('soil','rice','soil','veg')[rs.randint(4)],round(cx+i*ca-j*sa,1),round(cz+i*sa+j*ca,1),w,d];q=fq(f)
            if free.contains(q):t['fields'].append(f);free=free.difference(q.buffer(.4));add+=1
print('田',n0,'→',len(t['fields']),'補',add)
for K in('T','BU'):t[K]=[q for q in t[K] if not nb.contains(Point(q[0],q[1]))]
n=len(t['H']);t['H']=[h for h in t['H'] if not Polygon([h[0:2],h[2:4],h[4:6],h[6:8]]).buffer(0).intersects(new)];n1=len(t['B']);t['B']=[b for b in t['B'] if not Polygon(b['p']).buffer(0).intersects(new)];print('房',n-len(t['H']),n1-len(t['B']))
for K in('green',):t[K]=[[[round(float(a),1),round(float(b),1)] for a,b in q.exterior.coords[:-1]] for g in t[K] for q in polys(Polygon(g).buffer(0).difference(new))]
# 橋面板：鐵路那兩片自己畫；小路只留真的跨水的
br=[]
for b in t['bridge']:
    q=Polygon(b['p']).buffer(0)
    if b['t'] and q.distance(Point(*B0))<4:continue
    if not b['t'] and q.intersects(old.buffer(3)) :
        z=q.intersection(new.buffer(2.5))
        for u in polys(z):
            if u.area>25:br.append({'p':[[round(float(a),1),round(float(c_),1)] for a,c_ in u.exterior.coords[:-1]],'t':0})
        continue
    br.append(b)
print('橋面',len(t['bridge']),'→',len(br));t['bridge']=br
# 石碴鋪過橋
LN=json.load(open((R3D+'/H/site/t/line.json')));no=4.0
b1=[P(s,-2.75) for s in np.arange(10218,10319,4)]+[P(s,no+2.75) for s in np.arange(10318,10217,-4)]
t['bal'].append([[[round(float(a),2),round(float(b),2)] for a,b in b1]])
# 電桿：照衛星圖 10202、10312（衛星圖座標），橋裡那支拿掉
cat=[]
for q in t['cat']:
    s=10256+float(np.dot(np.array(q[:2])-B0,D0))
    if abs(s-10256)<130:print('桿',round(s,1),q[2:])
    if abs(s-10257)<20:continue
    for a,b in((10213,10203),(10302,10312)):
        if abs(s-a)<8:q=[round(float(q[0]+D0[0]*(b-s)),2),round(float(q[1]+D0[1]*(b-s)),2),*q[2:]]
    cat.append(q)
t['cat']=cat
json.dump(t,open(out,'w'),separators=(',',':'),ensure_ascii=False)
