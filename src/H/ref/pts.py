import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.dirname(_o.path.abspath(__file__))))
# 道岔、樓梯、電扶梯、電梯：由 OSM 取座標
import sys,os,json,math;sys.path.insert(0,(R3D+'/L'));os.chdir((R3D+'/L'))
import route
from shapely.geometry import LineString,Point
from shapely.strtree import STRtree
D=json.load(open('all.json'));l=json.load(open('t/line.json'))
def pl(a):
    x=z=0;P=[]
    for i in range(0,len(a),2):x+=a[i]/50;z+=a[i+1]/50;P.append((x,z))
    return LineString(P)
S=pl(l['S']);N=pl(l['N'])
def fr(q):
    s=S.project(Point(q));p=S.interpolate(s);r=S.interpolate(min(S.length,s+2));dx,dz=(r.x-p.x)/2,(r.y-p.y)/2;return s,(q[0]-p.x)*-dz+(q[1]-p.y)*dx,dx,dz
rails=[[route.P(q['lon'],q['lat']) for q in e['geometry'] if q] for e in D if e['type']=='way' and 'geometry' in e and (e.get('tags') or {}).get('railway')=='rail']
RT=STRtree([LineString(r) for r in rails if len(r)>1]);RG=[LineString(r) for r in rails if len(r)>1]
SW=[];ST=[];seen=set()
for e in D:
    t=e.get('tags') or {}
    if e['id'] in seen:continue
    if e['type']=='node' and t.get('railway')=='switch':
        q=route.P(e['lon'],e['lat']);s,o,dx,dz=fr(q)
        if abs(o)<70:
            seen.add(e['id'])
            # 分岔方向：從岔心往兩邊 14 m 看哪邊股道較多
            c={}
            for f in(-1,1):
                a=(q[0]+dx*16*f,q[1]+dz*16*f);w=LineString([(a[0]-dz*3,a[1]+dx*3),(a[0]+dz*3,a[1]-dx*3)]);h=[]
                for i in RT.query(w):
                    g=RG[i].intersection(w)
                    for p in(g.geoms if hasattr(g,'geoms') else [g]):
                        if p.geom_type=='Point':h.append(round((p.x-a[0])*-dz+(p.y-a[1])*dx,1))
                c[f]=sorted(set(h))
            f=1 if len(c[1])>=len(c[-1]) else -1
            # 轉轍器放在尖軌側（岔心反方向約 8 m）、離分岔側較遠的一邊
            m=c[f];sd=-1 if m and sum(m)/len(m)>0 else 1
            SW.append([round(s,1),round(o,2),f,sd])
    if e['type']=='way' and 'geometry' in e and t.get('highway')=='steps':
        P=[route.P(q['lon'],q['lat']) for q in e['geometry'] if q];m=LineString(P).interpolate(.5,normalized=True);s,o,_,_=fr((m.x,m.y))
        if abs(o)>45:continue
        for a in l['st']:
            if a['S'][0]-60<s<a['S'][1]+60:
                seen.add(e['id']);F=[fr(p) for p in P];ST.append(dict(st=a['n'],s=[round(f[0],1) for f in F],o=[round(f[1],1) for f in F],inc=t.get('incline'),con=t.get('conveying'),lv=t.get('level') or t.get('layer'),br=t.get('bridge'),cov=t.get('covered') or t.get('indoor') or t.get('tunnel'),w=t.get('width')));break
    if e['type']=='node' and t.get('highway')=='elevator':
        s,o,_,_=fr(route.P(e['lon'],e['lat']))
        if abs(o)<45:print('電梯',s,o)
json.dump(dict(sw=sorted(SW),st=ST),open((R3D+'/H/ref/pts.json'),'w'),ensure_ascii=False,separators=(',',':'))
print(len(SW),len(ST))
import collections
c=collections.defaultdict(list)
for x in ST:c[x['st']].append((x['s'][0],x['o'][0],x['s'][-1],x['o'][-1],x['inc'],x['con'],x['lv']))
for k,v in c.items():print(k,v)
