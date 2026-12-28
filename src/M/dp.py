import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import json,math,heapq,collections,sys,os,pickle,numpy as np
os.chdir((R3D+'/M'));sys.path.insert(0,(R3D+'/M'))
import route;P=route.P
from shapely.geometry import LineString,Point
E=json.load(open('all.json'));E=E['elements'] if isinstance(E,dict) else E
T=lambda e:e.get('tags') or {}
W={e['id']:e for e in E if e['type']=='way' and e.get('geometry') and T(e).get('railway')=='rail' and T(e).get('gauge')!='1435'}
G={i:[P(q['lon'],q['lat']) for q in e['geometry']] for i,e in W.items()}
key=lambda p:(round(p[0],2),round(p[1],2))
A=pickle.load(open('state.pkl','rb'));S=A['S'];LS=LineString(S);No=A['No'];st5=A['st5']
def so(q):
    s=LS.project(Point(q));k=min(len(S)-2,max(1,int(s/2)));dx,dz=S[k+1]-S[k-1];L=math.hypot(dx,dz);a=S[k];return s,((q[0]-a[0])*-dz+(q[1]-a[1])*dx)/L
g=collections.defaultdict(list)
def build(s0,s1):
    for i in G:
        s,o=so(G[i][0]);s2,o2=so(G[i][-1])
        if min(s,s2)>s1 or max(s,s2)<s0 or min(abs(o),abs(o2))>260:continue
        for a,b in zip(G[i],G[i][1:]):
            d=math.dist(a,b)
            if d>.01:g[key(a)].append((key(b),d,i));g[key(b)].append((key(a),d,i))
def path(a,b,pen={}):   # 狀態含來向；轉角>40度不可
    h=[(0,0,a,None)];D={(a,None):0};pr={};n=0
    while h:
        c,_,u,f=heapq.heappop(h)
        if u==b:
            o=[(u,None)];st=(u,f)
            while st in pr:st,i=pr[st];o.append((st[0],i))
            return c,[x[0] for x in o][::-1],[x[1] for x in o[1:]][::-1]
        if c>D.get((u,f),1e18):continue
        for v,w,i in g[u]:
            if f:
                x=(u[0]-f[0])*(v[0]-u[0])+(u[1]-f[1])*(v[1]-u[1]);y=math.dist(u,f)*math.dist(u,v)
                if x<.77*y:continue
            k=c+w*pen.get(i,1)
            if k<D.get((v,u),1e18):D[(v,u)]=k;pr[(v,u)]=((u,f),i);n+=1;heapq.heappush(h,(k,n,v,u))
    return None
near=lambda q:min(g,key=lambda a:math.dist(a,q))
def off(s,o):
    k=min(len(S)-2,max(1,int(s/2)));dx,dz=S[k+1]-S[k-1];L=math.hypot(dx,dz);a=S[k]+(S[k+1]-S[k])*(s/2-k);return (a[0]-dz/L*o,a[1]+dx/L*o)
