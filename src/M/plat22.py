import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 月台邊貼齊軌道（玩家回報崁頂、潮州縫太大）：離軌道中心 1.6～4.7 m 的那側補到 1.56，凸進車身的削掉；黃線、導盲磚、雨棚斷面一起重算
import json,glob,numpy as np,sys,copy
from shapely.geometry import LineString,Point,Polygon,MultiLineString
from shapely.ops import unary_union
import os;LM=float(os.environ.get('LM',4.7));HM=float(os.environ.get('HM',-4))
T=(R3D+'/H/site/t/');G=1.56
ns=json.load(open((R3D+'/M/ns.json')));_l=json.load(open(T+'line.json'));_P=lambda k:np.array(_l[k]).reshape(-1,2).cumsum(0)/50.;MS=LineString(_P('S')[::3]);MN=LineString(_P('N')[::3])
from shapely.strtree import STRtree
def loc(l,p,r=700):
    c=np.array(l.coords);d=np.hypot(c[:,0]-p.x,c[:,1]-p.y);i=np.where(d<r)[0]
    return LineString(c[max(0,i[0]-1):i[-1]+2]) if len(i)>1 else None
F=[f for f in glob.glob(T+'*.json') if f[-7:-5].isdigit() or f.split('/')[-1][:-5].isdigit()];D={f:json.load(open(f)) for f in F}
D={f:d for f,d in D.items() if isinstance(d,dict) and 'plat' in d}
STN=json.load(open((R3D+'/H/ref/line.json'))).get('st') if False else None
only=set(sys.argv[1].split(',')) if len(sys.argv)>1 and sys.argv[1]!='-w' else None
sta=json.load(open('/tmp/sta.json'));ST={x[0]:x[2] for l in sta.values() for x in l}
ALT=[]
for k_ in [q for q in os.environ.get('ALT','').split(',') if q]:
    v_=json.load(open((R3D+'/H/ref/side.json')))[k_];C=np.array((MS if k_[1]=='f' else MN).coords);c_=np.r_[0,np.hypot(*np.diff(C,axis=0).T).cumsum()];M_=max(v_[1],key=abs);Q=[]
    for i,o in enumerate(v_[1]):
        if abs(o)<.72*abs(M_):continue
        s=v_[0]+4*i;s=s if k_[1]=='f' else c_[-1]-s;a=np.array([np.interp(s,c_,C[:,j]) for j in(0,1)]);t_=np.array([np.interp(s+1,c_,C[:,j])-np.interp(s-1,c_,C[:,j]) for j in(0,1)]);t_/=np.hypot(*t_)
        if k_[1]!='f':t_=-t_
        Q.append(a+np.array([-t_[1],t_[0]])*o/100)
    ALT.append((k_,LineString(Q)))
polys=lambda g:[q for q in (g.geoms if hasattr(g,'geoms') else [g]) if q.geom_type=='Polygon' and not q.is_empty]
SK={'彰化','高雄','臺南'};tot=0
arc=lambda p:MS.project(p)
for f in sorted(D,key=lambda f:D[f]['s'][0]):
    d=D[f];ox,oz=d['o'];ch=0
    if d['s'][0]>=580800:continue
    rails=[LineString([(q[0]+ox,q[1]+oz) for q in r['p']]) for r in d['R'] if isinstance(r,dict) and len(r['p'])>1]
    for k,q in enumerate(d['plat']):
        if len(q['p'])<3 or q['h']<HM:continue
        P=Polygon([(x+ox,z+oz) for x,z in q['p']]).buffer(0)
        if P.is_empty or P.area<60:continue
        P=max(polys(P),key=lambda g:g.area)
        n=min(ST,key=lambda n:abs(ST[n]-arc(P.centroid)))
        if n in SK or only and n not in only:continue
        P0=P;add=[];cut=[];info=[]
        L=[('S',loc(MS,P.centroid)),('N',loc(MN,P.centroid))]
        L=[(a,l) for a,l in L if l is not None and l.distance(P)<LM]
        if ALT:
            L0=[l for _,l in L];L=[(k_,l) for k_,l in ALT if k_.split('|')[1]==n and l.distance(P)<4.7]
        else:L0=[]
        allr=[l for _,l in L]+L0+[r for r in rails if r.distance(P)<9]
        for nm,l in L:
            u=np.array([l.project(Point(c)) for c in P.exterior.coords]);a0,a1=u.min(),u.max();R=[]
            for s in np.arange(a0+.4,a1-.3,2):
                p,p2=l.interpolate(s),l.interpolate(s+.5);dx,dz=p2.x-p.x,p2.y-p.y;h=np.hypot(dx,dz)
                if h<1e-6:continue
                nx,nz=-dz/h,dx/h
                y=LineString([(p.x-nx*9,p.y-nz*9),(p.x+nx*9,p.y+nz*9)]).intersection(P)
                if y.is_empty:continue
                o=[(x-p.x)*nx+(z-p.y)*nz for g in(y.geoms if hasattr(y,'geoms') else [y]) for x,z in g.coords];sg=1 if abs(max(o))>abs(min(o)) else -1;a=min(abs(v) for v in o)
                if min(o)<0<max(o):a=0
                # 中間有別的軌道就不補
                if a>1.62:
                    seg=LineString([(p.x+nx*sg*.9,p.y+nz*sg*.9),(p.x+nx*sg*(a+.2),p.y+nz*sg*(a+.2))])
                    if any(r.distance(p)>.6 and r.intersects(seg) for r in allr if r is not l):a=None
                R.append((s,sg,a,p,nx,nz))
            v=[r[2] for r in R if r[2] is not None and r[2]<LM]
            if len(v)<.5*max(1,len(R)):continue
            med=np.median(v);p9=np.percentile(v,90)
            if med<1.7 and p9<1.85 and min(v)>1.4:continue
            info.append(f'{nm} {min(v):.2f}/{med:.2f}/{p9:.2f}')
            sg=1 if sum(r[1] for r in R)>0 else -1
            for r0,r1 in zip(R,R[1:]):
                if r0[2] is None or r1[2] is None or r0[2]>LM or r1[2]>LM or r1[0]-r0[0]>2.1:continue
                q4=[(r[3].x+r[4]*sg*o,r[3].y+r[5]*sg*o) for r,o in((r0,G),(r1,G),(r1,max(G,r1[2])+.25),(r0,max(G,r0[2])+.25))];g=Polygon(q4)
                if g.is_valid and g.area>.05:add.append(g)
            cut.append(l.buffer(G-.01))
        if not info:continue
        P=unary_union([P]+[g.buffer(.06,join_style=2) for g in add]).buffer(.12,join_style=2).buffer(-.12,join_style=2)
        for c in cut:P=P.difference(c)
        P=max(polys(P),key=lambda g:g.area);P=Polygon(P.exterior).simplify(.04)
        ring=lambda r:[[round(x-ox,2),round(z-oz,2)] for x,z in list(r.coords)[:-1]]
        q['p']=ring(P.exterior);ch=1;tot+=1
        for key,lo,hi in(('tact',.72,1.05),('edge',0,.2)):
            keep=[e for e in d[key] if not Polygon([(x+ox,z+oz) for x,z in e['p']]).buffer(0).representative_point().within(P0.buffer(.3))]
            ne=unary_union([l for l in allr if l.distance(P)<2.4]);z=P.intersection(ne.buffer(1.58+hi))
            if lo:z=z.difference(ne.buffer(1.58+lo))
            d[key]=keep+[dict(p=ring(g.exterior),h=q['h']) for g in polys(z.simplify(.05)) if g.area>2.5 and not g.interiors]
        for c in d['can']:
            m=c['c'][len(c['c'])//2] if c['c'] else None
            if not m:continue
            mid=Point(m[0]+m[2]*(m[4]+m[5])/2+ox,m[1]+m[3]*(m[4]+m[5])/2+oz)
            if not mid.within(P0.buffer(.5)):continue
            for r in c['c']:
                x,z,nx,nz=r[0]+ox,r[1]+oz,r[2],r[3];y=LineString([(x-nx*80,z-nz*80),(x+nx*80,z+nz*80)]).intersection(P)
                if not y.is_empty:
                    o=[(a-x)*nx+(b-z)*nz for g in(y.geoms if hasattr(y,'geoms') else [y]) for a,b in g.coords];r[4],r[5]=round(min(o),2),round(max(o),2)
        print(n,f.split('/')[-1],info,f'{P0.area:.0f}→{P.area:.0f}')
    if ch and '-w' in sys.argv:json.dump(d,open(f,'w'),ensure_ascii=False,separators=(',',':'))
print(tot)
