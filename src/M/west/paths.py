"""Route both main tracks independently over the tagged TRA way graph."""
from collections import Counter,defaultdict
from functools import lru_cache
import math,sys,json,heapq
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from b28cfg import *
import numpy as np
import shapely as shp
from shapely.geometry import LineString,Point
from shapely.strtree import STRtree

def load():
    src=json.loads((WORK/'rail.json').read_text())
    way={i:(t,p)for i,t,p in src['ways'] if t.get('railway')=='rail' and t.get('gauge') in (None,'1067') and len(p)>1}
    nodes={n:(x,y)for _,p in way.values()for n,x,y in p}
    return way,nodes
def old_axes():
    l=json.loads((OUT/'line.json').read_text())
    for k in 'SN':
        p=np.array(l[k]).reshape(-1,2).cumsum(0)/50
        c=np.r_[0,np.hypot(*np.diff(p,axis=0).T).cumsum()]
        c+=np.interp(np.arange(len(p))/250,np.arange(len(l['dc'][k])),l['dc'][k])
        l[k]=np.c_[c,p]
    return l
def chain_n(L,s):
    # nb 是圖磚接縫上的 N 長度，與正交斷面可差三十多公尺。兩股的里程轉換以 nf 為準。
    fine=L['nf']
    if s<fine['s0']:return L['nb'][s//TL]
    return float(np.interp((s-fine['s0'])/fine['st'],np.arange(len(fine['n'])),fine['n']))
def interp(axis,d):
    return np.stack([np.interp(d,axis[:,0],v)for v in axis[:,1:].T],axis=-1)
def unit(p):return p/max(np.linalg.norm(p),1e-7)
def right(heading):return np.array([-heading[1],heading[0]])

class Network:
    def __init__(self):
        self.w,self.p=load()
        self.geo={i:LineString([pt[1:]for pt in v]) for i,(t,v) in self.w.items()}
        self.tdx=json.loads(Path(__file__).with_name('stations.json').read_text())
        self.g=defaultdict(list)
        self.old=old_axes()
        self.main=[i for i,(t,_)in self.w.items() if not t.get('service')and t.get('usage')=='main']
        self.tree=STRtree([self.geo[i]for i in self.main])
        for i,(t,v) in self.w.items():
            for a,b in zip(v,v[1:]):
                n,m=a[0],b[0]
                d=math.dist(a[1:],b[1:])
                if d<.001:continue
                self.g[n].append((m,d,i))
                self.g[m].append((n,d,i))
    def seam(self,c,k):
        return c if k=='S' else chain_n(self.old,c)
    def end(self,lane,leg):
        z='SN'.index(lane)
        start,end=ANCHOR[leg];dest=JOIN_K if leg=='K'else 0
        def node(i,x,before):
            way=self.w[i][1];a=self.old[lane];s=self.seam(x,lane);u,v=interp(a,[s,max(0,s-10) if before else s+10])
            dt=unit(v-u)
            return min((n for n,*_ in way),key=lambda n:math.dist(self.p[n],u+dt*40))
        return (start[z] if leg=='K' else node(start[z],JOIN_W,True)),node(end[z],dest,False)
    @lru_cache(None)
    def direction(self,n,m,i):
        a,b=np.array(self.p[n]),np.array(self.p[m])
        norm=right(unit(b-a));q=(a+b)/2
        edge=LineString([q-32*norm,q+32*norm])
        d=[]
        for j in self.tree.query(edge):
            w=self.main[j]
            if w==i:continue
            v=self.geo[w].intersection(edge)
            if v.geom_type!='Point' or v.is_empty:continue
            h=float((np.array(v.coords[0])-q)@norm)
            if abs(h)>2.5:d.append(h)
        return min(d,key=abs) if d else 0
    def shortest(self,n,m,lane,path):
        sign=1 if lane=='S' else -1
        best={n:0};prev={};h=[(0,n)];used=set()
        while h:
            cost,u=heapq.heappop(h)
            if u==m:break
            if u in used:continue
            used.add(u)
            for v,d,i in self.g[u]:
                if v in used:continue
                t=self.w[i][0];name=t.get('name','')
                if path=='M' and name in ('海岸線','成追線','舊山線') and self.p[v][1]<-90000:continue
                if path=='C' and name in ('臺中線','成追線','臺中線 (山線)','舊山線')and self.p[v][1]<-90000:continue
                svc=t.get('service')
                w=(2.2 if svc else 1 if t.get('usage')=='main'else 1.35)
                if svc=='crossover':w+=.55
                if sign*self.direction(u,v,i)<0:w+=.77
                # A reversal within one block is not a drivable solution.
                if u in prev:
                    q=self.p[prev[u][0]];r=self.p[u];p=self.p[v]
                    if (r[0]-q[0])*(p[0]-r[0])+(r[1]-q[1])*(p[1]-r[1])<=0:continue
                price=cost+d*w
                if price>=best.get(v,1e20):continue
                best[v]=price;prev[v]=(u,i);heapq.heappush(h,(price,v))
        if m not in prev:raise ValueError((n,m,path,lane,len(used)))
        nodes=[m];ways=[]
        while nodes[-1]!=n:
            u,i=prev[nodes[-1]];nodes.append(u);ways.append(i)
        return nodes[::-1],ways[::-1]
    def make(self,name):
        o={};leg='K'if name=='K'else'W'
        for side in 'SN':
            a,b=self.end(side,leg)
            nodes,ways=self.shortest(a,b,side,name)
            p=np.array([self.p[n]for n in nodes])
            l=LineString(p)
            sta={n:round(l.project(Point(self.tdx[n])),2) for n in NAMES[name]}
            ss=list(sta.values());bad=[(n,round(l.distance(Point(self.tdx[n]))))for n in sta if l.distance(Point(self.tdx[n]))>160]
            mismatches=[(n,sta[n])for i,n in enumerate(sta)if i and ss[i-1]>=ss[i]]
            print(name,side,round(l.length,2),len(nodes),len(set(ways)),bad,mismatches,l.coords[0],l.coords[-1],flush=True)
            used=[(i,self.w[i][0].get('service',''))for i in dict.fromkeys(ways) if self.w[i][0].get('usage')!='main']
            print('non-main',used[:16])
            o[side]=dict(nodes=nodes,ids=ways,station=sta)
        return o
if __name__=='__main__':
    net=Network()
    allpaths={k:net.make(k)for k in ['K','M','C']}
    (WORK/'paths.json').write_text(json.dumps(allpaths,ensure_ascii=False))
