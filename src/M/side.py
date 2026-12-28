import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 各站待避線：照 OSM 道岔拓樸找「側線→併回正線」的實際走法，輸出沿 T 每 4 m 的橫移量（正＝行進方向右側）
import sys;sys.path.insert(0,(R3D+'/M'))
from dp import *
from shapely import STRtree
LJ=json.load(open((R3D+'/H/site/t/line.json')))
def dec(a):
    a=np.array(a,float).reshape(-1,2).cumsum(0)/50;return a
PA={k:dec(LJ[k]) for k in 'SN'}
ST=json.load(open((R3D+'/M/stops.json')));OUT={};LOG=[];LINE={k:LineString(PA[k]) for k in PA};XO=[]
from shapely.geometry import Polygon
import glob
PLS=[]
for f in glob.glob((R3D+'/H/site/t/[0-9]*.json')):
    t=json.load(open(f))
    for q in t.get('plat',[]):
        z=Polygon([(a+t['o'][0],b+t['o'][1]) for a,b in q['p']])
        if z.area>60:PLS.append(z.buffer(0))
PT_=STRtree(PLS)
TRL=[]
for f in glob.glob((R3D+'/H/site/t/[0-9]*.json')):
    t=json.load(open(f))
    for q in t.get('R',[])+([dict(p=z['p'] if isinstance(z,dict) else z) for z in (t['k2'].get('tr') if isinstance(t.get('k2'),dict) else [])]):TRL.append(LineString([(a+t['o'][0],b+t['o'][1]) for a,b in q['p']]))
TT2=STRtree(TRL)
def cross_(L,s,nr):
    c=np.array(L.interpolate(s).coords[0]);d=np.array(L.interpolate(s+2).coords[0])-c;d/=math.hypot(*d) or 1;n=np.array([-d[1],d[0]]);o=[]
    pr=LineString([c-n*30,c+n*30])
    for l in nr:
        x=l.intersection(pr)
        for q in ([x] if x.geom_type=='Point' else list(getattr(x,'geoms',[]))):
            if q.geom_type=='Point':o.append(float((q.x-c[0])*n[0]+(q.y-c[1])*n[1]))
    return o
def near_pl(c):return [PLS[i] for i in PT_.query(Point(c).buffer(60))]
for i in G:
    for a,b in zip(G[i],G[i][1:]):
        d=math.dist(a,b)
        if d>.01:g[key(a)].append((key(b),d,i));g[key(b)].append((key(a),d,i))
for ln in ST:
    k='N' if ln.endswith('r') else 'S';p=PA[k] if k=='S' else PA[k][::-1];cum=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(p,axis=0).T))])
    for n,T0,tai,stop,lay,pos in ST[ln]:
        if tai is None or T0<200 or T0>cum[-1]-200:continue
        a=max(0,np.searchsorted(cum,T0-2900));b=min(len(p),np.searchsorted(cum,T0+2900));q=p[a:b];L=LineString(q);base=cum[a]
        def loc(pt):
            s=L.project(Point(pt));j=min(len(q)-2,max(1,int(np.searchsorted(cum[a:b]-base,s)-1)));d=q[j+1]-q[j-1];l=math.hypot(*d);return s+base,((pt[0]-q[j][0])*-d[1]+(pt[1]-q[j][1])*d[0])/l
        def cross(T):
            c=np.array(L.interpolate(T-base).coords[0]);c1=np.array(L.interpolate(T-base+2).coords[0]);d=c1-c;d/=math.hypot(*d);nn=np.array([-d[1],d[0]]);o=[]
            for i in G:
                P_=G[i]
                if min(abs(P_[0][0]-c[0]),abs(P_[-1][0]-c[0]))>3000:continue
                for u,v in zip(P_,P_[1:]):
                    ua=(u[0]-c[0])*d[0]+(u[1]-c[1])*d[1];va=(v[0]-c[0])*d[0]+(v[1]-c[1])*d[1]
                    if ua*va>0 or ua==va:continue
                    f=ua/(ua-va);of=(u[0]+(v[0]-u[0])*f-c[0])*nn[0]+(u[1]+(v[1]-u[1])*f-c[1])*nn[1]
                    if abs(of)<45:o.append((of,i,key(u),key(v)) if ua<va else (of,i,key(v),key(u)))
            return sorted(o)
        Tc=T0-60;C=cross(Tc);cc=np.array(L.interpolate(Tc-base).coords[0]);om=LINE[('S' if k=='N' else 'N')];om_d=om.distance(Point(cc));om_p=om.interpolate(om.project(Point(cc))).coords[0];om_s=loc(om_p)[1]
        ch=next((t[0] for t in lay.split() if abs(float(t[1:])-tai)<.06),'?')
        # 候選股：不是自己的正線、也不是對向正線；旁邊要有月台（軌道中心到月台邊 1.3～2.6 m）
        cp=lambda o:(cc[0]+nv[0]*o,cc[1]+nv[1]*o)
        c1=np.array(L.interpolate(Tc-base+2).coords[0]);d_=(c1-cc)/math.hypot(*(c1-cc));nv=np.array([-d_[1],d_[0]])
        def plat(o):
            r=''
            for sg,nm in((-1,'L'),(1,'I')):
                if any(Point(cp(o+sg*x)).within(q) for q in near_pl(cc) for x in(2.2,3.,3.9)):r+=nm
            return r or ('I' if (ln,n)==('southr','鳳山') and abs(o+19.2)<.5 else '')
        def walk(c):
            res={};ok=[]
            for dr,src in((1,c[3]),(-1,c[2])):
                best=None;how=0;oth=c[2 if dr>0 else 3]
                for LN,h in((L,1),(om,2)):
                    for dT in (420,520,650,800,1000,1250,1600,2000,2400):
                        TT_=min(cum[-1]-50,max(50,Tc+dr*dT));xo=om.distance(Point(L.interpolate(TT_-base).coords[0]))
                        M_=[x for x in cross(TT_) if (abs(x[0])<.6 if h==1 else abs(abs(x[0])-xo)<.6)]
                        if not M_ or h==2 and xo<1:continue
                        tgt=M_[0][2 if dr<0 else 3];sv=g[src];g[src]=[e for e in sv if e[0]!=oth];r=path(src,tgt);g[src]=sv
                        if r and len(r[1])>1 and r[0]<dT*1.15+250:best=r;how=h;break
                    if best:break
                if not best:
                    u=src;pv=oth;P_=[u];W_=0
                    while W_<700:
                        nb=[(abs(loc(v)[1]),v,w) for v,w,i in g[u] if v!=pv and ((u[0]-pv[0])*(v[0]-u[0])+(u[1]-pv[1])*(v[1]-u[1]))>.77*math.dist(u,pv)*math.dist(u,v) and np.sign(loc(v)[1])==np.sign(c[0]) and abs(loc(v)[1])<abs(c[0])+4]
                        if not nb:break
                        _,v,w=min(nb);pv,u=u,v;P_.append(v);W_+=w
                    if len(P_)>1:best=(0,P_);how=3
                ok.append(how);pts=[(Tc,c[0])]
                if best:
                    ln_=LineString(best[1]);jn=None
                    for j in range(int(ln_.length/2)+1):
                        z=ln_.interpolate(j*2).coords[0];t_,o=loc(z)
                        if how==2 and jn is None and om.distance(Point(z))<.15:jn=t_
                        if how==2 and jn is not None and abs(t_-jn)>=20 and abs(o)<5.3:
                            for q_ in range(1,24):u=q_/23;pts.append((t_+dr*q_*4,o*(1-u*u*(3-2*u))))
                            XO.append((ln,n,dr,round(t_),round(o,1)));break
                        pts.append((t_,o))
                        if abs(o)<.12:break
                    if how==3 and abs(o)>=.12:
                        N_=max(12,int(abs(o)/.36))
                        for q_ in range(1,N_+1):u=q_/N_;pts.append((t_+dr*q_*4,o*(1-u*u*(3-2*u))))
                res[dr]=pts
            return res,ok
        cand=[x for x in C if 2.4<abs(x[0])<24 and (ch in 'MT' or abs(x[0]-om_s)>1.2 or plat(x[0]))]
        info=[]
        for x in cand:
            pl=plat(x[0])
            if not pl:continue
            r,ok=walk(x);nx0=len(XO)
            if all(ok):
                isom=abs(x[0]-om_s)<1.2 and ch not in 'MT'
                info.append((sum(ok)+(0 if '%s'%(x[0]>0)=='%s'%(tai>0) else 2.5)+(6 if isom else 0)+abs(x[0])*.02+abs(x[0]-tai)*.01,x,pl,r,ok))
        if not info:LOG.append((ln,n,ch,'X 沒有合用的股道','要',round(tai,1),'各股',' '.join('%.1f%s'%(x[0],plat(x[0])) for x in C)));continue
        _,c,pl,res,ok=min(info,key=lambda q:q[0])
        lo=res[-1][::-1];hi=res[1];pt=lo+hi[1:];Ts=np.array([x[0] for x in pt]);O=np.array([x[1] for x in pt]);o_=np.argsort(Ts,kind='stable');Ts=Ts[o_];O=O[o_]
        t0=math.floor((Ts[0]-24)/4)*4;t1=math.ceil((Ts[-1]+24)/4)*4;t=np.arange(t0,t1+1,4.);v=np.interp(t,Ts,O);v[t<Ts[0]]=0;v[t>Ts[-1]]=0
        nr=[TRL[i] for i in TT2.query(LineString([L.interpolate(max(0,min(L.length,z-base))).coords[0] for z in(t0,(t0+t1)/2,t1)]).buffer(60))]
        sn=0
        if nr:
            v2=v.copy();CC=[cross_(L,z-base,nr) for z in t]
            for i_ in range(len(t)):
                z=[x for x in CC[i_] if abs(x-v[i_])<(4 if n=='鳳山' else 1.7)]
                if z and abs(v[i_])>.3:
                    e=min(z,key=lambda x:abs(x-v[i_]));sn=max(sn,abs(e-v[i_]));v2[i_]=e
            v=v2
        kk=np.array([1,2,3,4,3,2,1.]);kk/=kk.sum()
        for _ in range(60):
            v=np.convolve(np.pad(v,3,mode='edge'),kk,'valid');m=float(np.abs(np.diff(v)).max()/4)
            if _>=1 and m<.125:break
        LOG.append((ln,n,ch,'ok' if ok==[1,1] else 'ok(渡線推測)%s'%ok,'要',round(tai,1),'得',round(c[0],1),pl,'範圍',int(t0-T0),int(t1-T0),'最大',round(float(np.abs(v).max()),1),'斜率',round(m,3),'貼軌差',round(sn,2),'各股',' '.join('%.1f%s'%(x[0],plat(x[0])) for x in C)))
        OUT[ln.replace('southlink','L').replace('south','W')+'|'+n]=[int(t0),[int(round(x*100)) for x in v],pl[0],1 if ok==[1,1] else 2]
for l in LOG:print(*l)

json.dump(OUT,open((R3D+'/H/ref/side.json'),'w'),ensure_ascii=False,separators=(',',':'))
print(len(OUT),os.path.getsize((R3D+'/H/ref/side.json')))
# 側線中心到月台邊的距離檢查（太近就往外推到 1.52 m）
bad=[];nf=0
for ky,V in OUT.items():
    ln={'W':'south','L':'southlink'}[ky[0]]+ky[1];k='N' if ln.endswith('r') else 'S';p=PA[k] if k=='S' else PA[k][::-1];cum=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(p,axis=0).T))])
    a=max(0,np.searchsorted(cum,V[0]-20));b=min(len(p),np.searchsorted(cum,V[0]+len(V[1])*4+20));L=LineString(p[a:b]);base=cum[a];mn=9;w=None;v=np.array(V[1],float)/100;adj=np.zeros(len(v))
    for i,o in enumerate(v):
        T_=V[0]+i*4;c=np.array(L.interpolate(T_-base).coords[0]);d=np.array(L.interpolate(T_-base+2).coords[0])-c
        if not d.any():continue
        d/=math.hypot(*d);n=np.array([-d[1],d[0]]);q=c+n*o
        for g_ in near_pl(q):
            ds=g_.exterior.distance(Point(q));ins=g_.contains(Point(q));s_=-ds if ins else ds
            if s_<mn:mn=s_;w=T_
            if s_<1.52 and abs(o)>1:
                e=g_.exterior.interpolate(g_.exterior.project(Point(q)));sg=np.sign((q[0]-e.x)*n[0]+(q[1]-e.y)*n[1])*(-1 if ins else 1);m_=(1.52-s_)*sg
                if abs(m_)>abs(adj[i]):adj[i]=m_
    if mn<1.5:bad.append((ky,round(mn,2),w,round(float(np.abs(adj).max()),2)))
    if np.abs(adj).max()>0:
        A_=adj.copy()
        for _ in range(3):
            A_=np.array([max(A_[max(0,i-3):i+4],key=abs)*.5+A_[max(0,i-3):i+4].mean()*.5 for i in range(len(A_))]);A_=np.where(np.abs(A_)<np.abs(adj),adj,A_)
        nf+=1;V[1]=[int(round(x*100)) for x in v+np.clip(A_,-1.6,1.6)]
print('月台太近',len(bad),bad);json.dump(OUT,open((R3D+'/H/ref/side.json'),'w'),ensure_ascii=False,separators=(',',':'))
