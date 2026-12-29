import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
"""板橋–樹林旁的高鐵高架線形 → H/ref/hsr25.json。中心線取 OpenStreetMap 兩股高鐵的中間（X/r25_*.json），
軌面高（相對台鐵軌面）由 217 次影片 2:32～2:34 量：高鐵門形架寬 11 公尺定距離，再換算胸牆頂和箱梁底。輸出每 12 公尺一點：[x, z, 軌面高, 台鐵里程, 橫距]。"""
import json,sys,numpy as np
sys.path.insert(0,R3D+'/M');import route;P=route.P
from shapely.geometry import LineString,Point
from shapely.ops import linemerge
from scipy.ndimage import gaussian_filter1d as gf
L=json.load(open(R3D+'/H/site/t/line.json'));p=np.array(L['S'],float).reshape(-1,2).cumsum(0)/50;c=np.r_[0,np.hypot(*np.diff(p,axis=0).T).cumsum()]+np.interp(np.arange(len(p))/250,np.arange(len(L['dc']['S'])),L['dc']['S'])
W={}
for f in('r25_a','r25_b','r25_c'):
    for e in json.load(open(f'{R3D}/X/{f}.json'))['elements']:W.setdefault((e['type'],e['id']),e)
i0,i1=np.searchsorted(c,[703300,709500]);q0=p[i0:i1:25];near=LineString(q0).buffer(1100)
G=[LineString([P(g['lon'],g['lat']) for g in e['geometry']]) for e in W.values() if e['type']=='way' and 'geometry' in e and (e.get('tags') or {}).get('gauge')=='1435' and not e['tags'].get('service') and e['tags'].get('railway')=='rail']
M=linemerge([g for g in G if g.intersects(near)]);M=sorted(getattr(M,'geoms',[M]),key=lambda g:-g.length);print('高鐵線',[round(g.length) for g in M[:5]])
A=M[0];B=min([g for g in M[1:] if g.length>1500],key=lambda g:abs(g.distance(A.interpolate(A.length/2))-4.8))
u=np.arange(0,A.length,4.);a=np.array([A.interpolate(v).coords[0] for v in u]);b=[]
for x in a:
    z=B.interpolate(B.project(Point(x)));d=np.hypot(z.x-x[0],z.y-x[1]);b.append((z.x,z.y) if 3<d<9 else (np.nan,np.nan))
b=np.array(b);m=(a+b)/2;k=np.isfinite(m[:,0]);m=m[k]
m=np.c_[gf(m[:,0],5,mode='nearest'),gf(m[:,1],5,mode='nearest')]
# 換成台鐵里程、橫距，裁出需要的範圍
def so(x):
    i=int(((p[i0-500:i1+500]-x)**2).sum(1).argmin())+i0-500;t=p[i+8]-p[i-8];t/=np.hypot(*t);v=x-p[i];return float(c[i]+v@t),float(v@np.array([-t[1],t[0]]))
r=np.array([so(x) for x in m]);
if r[0,0]>r[-1,0]:m=m[::-1];r=r[::-1]
s=np.r_[0,np.hypot(*np.diff(m,axis=0).T).cumsum()];j0=int(np.argmax((r[:,0]>703640)&(np.abs(r[:,1])<40)));print('起點',r[j0],'總長',round(s[-1]-s[j0]))
# 軌面高：跟台鐵並行段用台鐵里程，跨過去以後不再變
HS=[703600,704000,704250,704500,704800,705000,705200,705380,705600,712000];HR=[.2,1.2,1.9,2.7,6.1,9.9,12.3,13.1,13.5,13.5]
v=np.arange(s[j0],min(s[-1],s[j0]+4300),12.);X=np.interp(v,s,m[:,0]);Z=np.interp(v,s,m[:,1]);R=np.array([so(x) for x in np.c_[X,Z]])
S=np.maximum.accumulate(np.where(np.abs(R[:,1])<60,R[:,0],0));S=np.where(S>0,S,703640);H=gf(np.interp(S,HS,HR),3,mode='nearest')
out=[[round(float(x),2),round(float(z),2),round(float(h),2),round(float(a)),round(float(o),1)] for x,z,h,(a,o) in zip(X,Z,H,R)]
json.dump(out,open(R3D+'/H/ref/hsr25.json','w'),separators=(',',':'));print(len(out),out[0],out[-1]);[print(o[2:]) for o in out[::9]]
cr=[o for o in out if abs(o[4])<16 and o[3]>705300];print('跨越',cr[0][3:],cr[-1][3:])
