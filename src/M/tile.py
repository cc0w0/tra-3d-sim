import pickle,sys,os,math,random,json,collections,numpy as np
import re
src=open('line.py').read()
# 只取需要的函式定義
import route
from shapely.geometry import LineString,Point,Polygon,box,MultiPolygon
from shapely.ops import unary_union
from shapely.strtree import STRtree
D=pickle.load(open('state.pkl','rb'));globals().update(D)
P=route.P
exec(src[src.index("def frame(s)"):src.index("def off(s,o)")]);exec(src[src.index("def off(s,o)"):src.index("class FL_")]) if src.index("def off(s,o)")<src.index("class FL_") else None
exec(src[src.index("class FL_"):src.index("LS=FL_(S)")])
LS=FL_(S);LN=FL_(N);ARC=lambda s:float(np.interp(s/2.0,np.arange(len(LS.c)),LS.c));SI=lambda p:LS.project(p if hasattr(p,'geom_type') else Point(p))
Noff=lambda s:float(np.interp(s,st5,No));HS=lambda s:float(np.interp(s,st5,Hh))
exec(src[src.index("def dem():"):src.index("bs_=np.arange")].replace("os.path.exists(f)","True"))
DZ=dz
BE=lambda s:np.interp(s,bs_,be)
exec(src[src.index("O_LA,O_LO"):src.index("O2N=")]);O2N=lambda x,z:P(O_LO+x/OKX,O_LA-z/110800)
polys=lambda p:[q for q in(p.geoms if hasattr(p,'geoms') else [p]) if q.geom_type=='Polygon' and q.area>2]
NT=int(math.ceil(SL/TL));OUT='t'
SH=175762.0   # 舊楠梓資料的 s 位移
def dens(l,m=20):
    o=[]
    for a,b in zip(l,l[1:]):
        n=max(1,int(math.ceil(math.dist(a,b)/m)))
        for k in range(n):o.append((a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))
    o.append(l[-1]);return o
def pre():
    for r in RL:
        if not r['h']:r['p']=dens(r['p'],20)
        r['sd']=[(SI(q),LS.distance(Point(q))) for q in r['p']]
    for r in RDS:r['sd']=[(SI(q),LS.distance(Point(q))) for q in r['p']]
    for k in('row','stream','wall'):PT[k]=[(l,SI(l[len(l)//2]),LS.distance(LineString(l))) for l in PT[k]]
    PT['tower']=[(i,q,SI(q),LS.distance(Point(q))) for i,q in PT['tower']];PT['tree']=[(q,SI(q),LS.distance(Point(q))) for q in PT['tree']]
    PT['lsd']=[[ (SI(q),LS.distance(Point(q))) for q in l] for _,l in PT['line']]
def runs(p,sd,h,i,dmax):
    s0,s1=i*TL,(i+1)*TL;ins=[(s0<=s<s1 or (i==0 and s<s0) or (i==NT-1 and s>=s1)) and d<dmax for s,d in sd];o=[];c=None
    for k in range(len(p)-1):
        if ins[k]:
            if c is None:c=[k]
            c.append(k+1)
        elif c:o.append(c);c=None
    if c:o.append(c)
    return [([p[k] for k in c],[h[k] for k in c] if h else None,[sd[k][0] for k in c]) for c in o]
CITY=[(s['s'],1300 if s['n'] in('彰化','員林','斗六','嘉義','新營','臺南','岡山','楠梓','新左營','高雄','善化','永康','斗南','田中','鳳山','屏東','潮州','枋寮','林邊','民族','科工館','正義','花蓮') else 900 if s['n']=='吉安' else 480) for s in STN]
BRS=[(r[0],r[1]) for r in json.load(open(os.path.join(os.path.dirname(os.path.abspath('tile.py')),'../H/site/t/line.json')))['br']]
def make(i):
    rnd=random.Random(1000+i);R_=rnd.random;s0,s1=i*TL,min(SL,(i+1)*TL);sm=(s0+s1)/2
    ox,oz=[round(v) for v in frame(sm)[:2]]
    L1=lambda q:[round(q[0]-ox,1),round(q[1]-oz,1)];L2=lambda q:[round(q[0]-ox,2),round(q[1]-oz,2)]
    a0,b0=off(s0 if i else 0,-1500),off(s0 if i else 0,1500);a1,b1=off(s1,-1500),off(s1,1500)
    if i==0:x,z,dx,dz=frame(0);a0=(a0[0]-dx*2500,a0[1]-dz*2500);b0=(b0[0]-dx*2500,b0[1]-dz*2500)
    if i==NT-1:x,z,dx,dz=frame(SL);a1=(a1[0]+dx*2500,a1[1]+dz*2500);b1=(b1[0]+dx*2500,b1[1]+dz*2500)
    cell=Polygon([a0,b0,b1,a1]).buffer(0)
    if i>=256:   # 大彎時四角連線會斜切到軌道旁（八堵–七堵），沿線左右 150 公尺一定要在範圍內
        bd=unary_union([Polygon([off(u,-150),off(u,150),off(min(u+50,s1),150),off(min(u+50,s1),-150)]).buffer(0) for u in np.arange(s0,s1,50.)])
        if not cell.buffer(1.).contains(bd):cell=cell.union(bd).buffer(0);print('範圍補齊',i,round(bd.difference(cell.buffer(1.)).area))
    cc=cell.buffer(30)
    mine=lambda s:s0<=s<s1 or(i==0 and s<s0) or(i==NT-1 and s>=s1)
    seg=S[int(max(0,s0/2-60)):int(min(len(S),s1/2+60))];segN=N[int(max(0,s0/2-110)):int(min(len(N),s1/2+110))]
    LSt=LineString(seg).simplify(.05)
    # rails
    RR=[];rall=[];rgr=[]
    for r in RL:
        for p,h,ss in runs(r['p'],r['sd'],r['h'],i,340):
            if r['main'] and not r['hs']:continue
            if not r['hs']:
                h=[HS(s) if q[1]<50 else 0 for s,q in zip(ss,[(0,LS.distance(Point(k))) for k in p])]
                q=LineString(p)
                if all(LS.distance(Point(k))<1.5 for k in p[::max(1,len(p)//4)]) or all(LN.distance(Point(k))<1.5 for k in p[::max(1,len(p)//4)]):continue
            mx=max(map(abs,h)) if h else 0
            RR.append(dict(p=[L2(q) for q in p],h=[round(v,2) for v in h] if mx>.15 else None,g=1 if r['hs'] else 0,e=1 if r['e'] else 0))
            l=LineString(p);rall.append((l,mx,min(h) if h else 0))
            if mx<.3:rgr.append(l)
    # 主線地面段
    def main_parts(arr,f):
        o=[];c=[]
        for q in arr[::2]:
            s=SI(q)
            if f(HS(s)):c.append(tuple(q))
            else:
                if len(c)>1:o.append(LineString(c))
                c=[]
        if len(c)>1:o.append(LineString(c))
        return o
    surf=main_parts(seg,lambda h:abs(h)<=.25)+main_parts(segN,lambda h:abs(h)<=.25)
    above=main_parts(seg,lambda h:h>-6.3)+main_parts(segN,lambda h:h>-6.3)
    railU=unary_union(surf+rgr) if surf+rgr else Polygon()
    railA=unary_union(above+[l for l,m,mn in rall if mn>-6]) if above or rall else Polygon()
    water=[p.intersection(cell) for p in(WG[k] for k in WT.query(cell)) if p.intersects(cell)];water=[q for p in water for q in polys(p) if LS.distance(q)<1500]
    for l,s,dd in PT['stream']:
        if mine(s) and dd<600:
            q=LineString(l).buffer(1.6,cap_style=2).intersection(cell);water+=[z for z in polys(q)]
    WR=unary_union(water).buffer(0) if water else Polygon()
    beds=[p.intersection(cell) for p in BED if p.intersects(cell)];WU=unary_union([WR]+beds).buffer(0)
    # roads
    RD=[]
    for r in RDS:
        for p,h,ss in runs(r['p'],r['sd'],r['h'],i,640):
            if r['hw']=='track' and LineString(p).length<20:continue
            if h and max(h)<.1:h=None
            RD.append(dict(p=p,h=h,w=r['w'],k=r['k'],hw=r['hw'],one=r['one'],br=r['br'],n=r['n']))
    flat=lambda r:not r['h'] or max(r['h'])<.6
    roadU=unary_union([LineString(r['p']).buffer(r['w']/2,cap_style=2) for r in RD if flat(r)]) if RD else Polygon()
    elU=unary_union([LineString(r['p']).buffer(r['w']/2+1,cap_style=2) for r in RD if not flat(r)]) if RD else Polygon()
    # buildings
    bb=[b for b in BB if mine(b['s'])]
    rur=lambda s:197600<s<203500 or 204700<s<209000 or 212900<s<225300 or 228300<s<233100 or 234400<s<240000 or 241300<s<244200 or 244900<s<251100 or 253300<s<497050 or s>501750
    for b in bb:
        if rur(b['s']) and b['h'] in(10,13,16,19,22,29,38,45) and b['P'].area<900:b['h']=4.1 if (int(b['s'])%5)<2 else 7.3;b['k']='house' if b['P'].area<260 else 'shed'
    bp=[b['P'] for b in bb];sb=[b for b in SB if mine(b['s'])]
    lu=[(k,LU[j][1]) for j in LT.query(cell) for k in [LU[j][0]] if LU[j][1].intersects(cell)]
    resU=unary_union([p.buffer(6) for k,p in lu if k in('residential','retail','commercial','living_street')]) if lu else Polygon()
    noh=[p for k,p in lu if k not in('residential','retail','commercial','industrial','am:place_of_worship')]
    green=[(k,q) for k,p in lu if k in('grass','park','garden','village_green','greenery','recreation_ground','meadow','grassland','scrub','heath','wetland','greenfield','brownfield','golf_course','nature_reserve','forest','wood','orchard','cemetery') for q in polys(p.intersection(cell)) if LS.distance(q)<700]
    ref=175762+1900<s1 and s0<175762+4500
    extra=[];RZ=Polygon()
    if ref:
        o2=lambda l:[O2N(*q) for q in l]
        west=Polygon([off(SH+s,22.5) for s in range(1960,3800,20)]+o2([(455,215),(330,185),(110,60),(-120,-30),(-330,40),(-650,0),(-650,-720),(-100,-960),(180,-1010),(290,-1330)])).buffer(0)
        west2=Polygon([off(SH+s,12) for s in range(3830,4500,20)]+[off(SH+s,95) for s in range(4500,3830,-20)]).buffer(0)
        RZ=unary_union([Polygon([off(SH+s,18.5) for s in range(1960,3870,20)]+[off(SH+s,34) for s in range(3870,1950,-20)]).buffer(0)]);noh+=[west,west2,RZ];extra=[west]
    # 房屋補植
    obst=[b.buffer(.8) for b in bp]+[b['P'].buffer(2) for b in sb]+noh+[railA.buffer(9.5),roadU.buffer(1.0),WU.buffer(4),elU]
    obst=[o for o in obst if not o.is_empty];ot=STRtree(obst);bt=STRtree(bp) if bp else None
    ind=[p for k,p in lu if k=='industrial'];H=[];hp=[];grid=collections.defaultdict(list)
    def cl(p):
        x,z=p.centroid.coords[0];a,b=int(x//30),int(z//30)
        for u in(-1,0,1):
            for v in(-1,0,1):
                for q in grid[a+u,b+v]:
                    if q.intersects(p) and q.intersection(p).area>.4:return True
        return False
    resP=__import__('shapely').prepared.prep(resU) if not resU.is_empty else None
    def city(s):return any(abs(s-a)<r for a,r in CITY)
    for r in sorted([r for r in RD if flat(r) and r['hw'] in('residential','tertiary','living_street','unclassified','service','primary','secondary') and not r['br']],key=lambda r:LS.distance(LineString(r['p']))):
        ls=LineString(r['p']);dl=LS.distance(ls)
        if ls.length<14 or dl>330:continue
        big=r['hw'] in('primary','secondary')
        for side in(1,-1):
            s=3.;fl=rnd.choice([2,3,3,4,4]);dp=rnd.uniform(11,15);sty=rnd.randrange(6)
            while s<ls.length-3:
                if big:w=rnd.uniform(9,22);dp=rnd.uniform(14,24);shd=R_()<.55;h=rnd.uniform(6,9) if shd else rnd.choice([7,10,13]);sb_=r['w']/2+5
                else:
                    w=rnd.uniform(4.6,5.8);shd=False;sb_=r['w']/2+1.3
                    if R_()<.12:fl=rnd.choice([1,2,3,3,4,4,5]);dp=rnd.uniform(10,16);sty=rnd.randrange(6)
                    h=max(1,fl+(R_()<.25)-(R_()<.15))*3.2+.9
                if s+w>ls.length:break
                a=ls.interpolate(s);b=ls.interpolate(s+w);s+=w+(rnd.uniform(2,8) if big else(2.5 if R_()<.06 else .02))
                dx,dz_=b.x-a.x,b.y-a.y;L=math.hypot(dx,dz_)
                if L<w*.9:continue
                dx/=L;dz_/=L;nx,nz=-dz_*side,dx*side
                q=[(a.x+nx*sb_,a.y+nz*sb_),(a.x+dx*w+nx*sb_,a.y+dz_*w+nz*sb_),(a.x+dx*w+nx*(sb_+dp),a.y+dz_*w+nz*(sb_+dp)),(a.x+nx*(sb_+dp),a.y+nz*(sb_+dp))]
                p=Polygon(q);c=p.centroid;dd=LS.distance(c)
                if dd>380 or not cc.contains(c):continue
                town=(resP and resP.contains(c)) or(city(SI(c)))
                if not town:
                    if big:
                        if R_()>.3:s+=25;continue
                    elif R_()>.10:s+=rnd.uniform(20,60);continue
                    else:shd=R_()<.4;h=rnd.uniform(4,7) if shd else rnd.choice([4.1,7.3,10.5])
                if dd>190 and R_()<.45:continue
                if rur(SI(c)):
                    if R_()<.5:continue
                    h=min(h,rnd.choice([4.1,4.1,7.3]))
                if any(obst[k].intersects(p) for k in ot.query(p)) or cl(p):continue
                grid[int(c.x//30),int(c.y//30)].append(p);hp.append(p)
                H.append([v for t in q for v in L1(t)]+[round(h,1),sty,1 if shd else 0,int(dd)])
    # 軌道地基
    bal=[]
    if not railU.is_empty:
        b=railU.buffer(2.35,cap_style=2).buffer(3.0).buffer(-3.0);wh=WU.buffer(-.5)
        # 窄水溝（4.8 公尺以下）穿過路基是涵洞，道碴照鋪；有橋的地方才挖開。只改頭城以北，舊路段不動
        if i>=256 and not wh.is_empty:
            wh=unary_union([q for q in polys(wh.intersection(b)) if not q.buffer(-1.9).is_empty or any(u-3<SI(q.centroid)<v+3 for u,v in BRS)])
        b=b.difference(wh).intersection(cell).simplify(.12);bal=polys(b)
    ring=lambda r:[L1(q) for q in list(r.coords)[:-1]];pj=lambda p:[ring(p.exterior)]+[ring(h) for h in p.interiors if Polygon(h).area>2]
    # 月台
    st=[a for a in STN if a['S'] and (mine(a['s']) or mine(a['S'][0]) or mine(a['S'][1]))]
    plat=[];tact=[];edge=[];can=[];PU=[]
    rl=[LineString(seg),LineString(segN)]+[l for l,_,_ in rall];rt=STRtree(rl)
    allR=[LineString(r['p']) for r in []]
    for a in STN:
        if not mine(a['s']):continue
        x0=int(a['s']/2);sg=[LineString(S[max(0,x0-200):x0+200]),LineString(N[max(0,x0-300):x0+300])]+[LineString(r['p']) for r in RL if not r['main'] and any(abs(s-a['s'])<300 and dd<60 for s,dd in r['sd'][::4]+r['sd'][-1:])]
        for n,p in a['pl']:
            PU.append(p);h=round(HS(a['s']),2)
            # 南港月台邊有微彎。簡化 10 cm 會在 S685504 切近逆行股，保留至 2 cm。
            outline=([L2(v) for v in p.simplify(.02).exterior.coords[:-1]]
                     if a['n']=='南港' else pj(p.simplify(.1))[0])
            plat.append(dict(p=outline,h=h))
            ne=unary_union([l for l in sg if l.distance(p)<8]) if any(l.distance(p)<8 for l in sg) else None
            if ne is not None:
                for lo,hi,o in((.72,1.05,tact),(0,.2,edge)):
                    z=p.intersection(ne.buffer(1.58+hi))
                    if lo:z=z.difference(ne.buffer(1.58+lo))
                    o+=[dict(p=ring(q.exterior),h=h) for q in polys(z.simplify(.05)) if q.area>2.5 and not q.interiors]
            ss=[SI(q) for q in p.exterior.coords];c=[];s=min(ss)
            while s<max(ss):
                x,z,dx,dz_=frame(s);nx,nz=-dz_,dx;y=LineString([(x-nx*80,z-nz*80),(x+nx*80,z+nz*80)]).intersection(p)
                if not y.is_empty:
                    o=[(u-x)*nx+(v-z)*nz for g in(y.geoms if hasattr(y,'geoms') else [y]) for u,v in g.coords];c.append(L2((x,z))+[round(nx,3),round(nz,3),round(min(o),2),round(max(o),2)])
                s+=4
            can.append(dict(st=STN.index(a),c=c,h=h,cov=1 if any(b['P'].contains(p.centroid) for b in sb) else 0))
    platU=unary_union([p.buffer(5) for p in PU]) if PU else Polygon()
    # 高架/地下斷面
    sec=[];hole=[]
    s=max(0,s0-0)
    while s<=s1+.1:
        h=HS(ARC(s))
        if abs(h)>.22:
            x,z,dx,dz_=frame(s);nx,nz=-dz_,dx;ln=LineString([(x-nx*46,z-nz*46),(x+nx*46,z+nz*46)]);of=[0,Noff(s)]
            for k in rt.query(ln):
                if k<2 or (len(rall)>k-2 and abs(rall[k-2][1])<.15):continue
                y=rl[k].intersection(ln)
                for g in(y.geoms if hasattr(y,'geoms') else [y]):
                    if g.geom_type=='Point':of.append((g.x-x)*nx+(g.y-z)*nz)
            for a in STN:
                if a['S'] and a['S'][0]-14<s<a['S'][1]+14 and abs(HS(a['s']))>.3:
                    for n,p in a['pl']:
                        y=p.intersection(ln)
                        if not y.is_empty:
                            for g in(y.geoms if hasattr(y,'geoms') else [y]):of+=[(u-x)*nx+(v-z)*nz for u,v in g.coords]
            of=sorted(of);k0=k1=min(range(len(of)),key=lambda j:abs(of[j]))
            while k0>0 and of[k0]-of[k0-1]<13:k0-=1
            while k1<len(of)-1 and of[k1+1]-of[k1]<13:k1+=1
            sec.append(L2((x,z))+[round(nx,4),round(nz,4),round(of[k0]-2.7,2),round(of[k1]+2.7,2),round(h,2)])
        else:sec.append(0)
        s+=8
    for a,b in zip(sec,sec[1:]):
        if a and b and -6.7<max(a[6],b[6])<-.2:
            q=[(a[0]+a[2]*a[4],a[1]+a[3]*a[4]),(a[0]+a[2]*a[5],a[1]+a[3]*a[5]),(b[0]+b[2]*b[5],b[1]+b[3]*b[5]),(b[0]+b[2]*b[4],b[1]+b[3]*b[4])];hole.append(Polygon([(u+ox,v+oz) for u,v in q]).buffer(.05))
    HO=unary_union(hole) if hole else Polygon()
    # 圍牆
    blt=bp+hp;fence=[]
    if not railU.is_empty and blt:
        near_=unary_union([p.buffer(38) for p in blt if LS.distance(p)<60]) if any(LS.distance(p)<60 for p in blt) else Polygon()
        blk=unary_union([WU.buffer(3),roadU.buffer(.5),platU]+[b.buffer(1) for b in bp if LS.distance(b)<60]+[b['P'].buffer(12) for b in sb]+([off_poly] if (off_poly:=(RZ.buffer(22) if ref else None)) is not None else []))
        fz=railU.buffer(7.2).buffer(6).buffer(-6)
        for p in polys(fz):
            m=LineString(p.exterior.coords).intersection(near_).difference(blk).intersection(cell)
            for q in(m.geoms if hasattr(m,'geoms') else [m]):
                if q.geom_type=='LineString' and q.length>8 and LS.distance(q)<120:fence.append([L1(c) for c in q.simplify(.15).coords])
    for l,s,dd in PT['wall']:
        if mine(s) and dd<200 and dd>9:fence.append([L1(q) for q in l])
    # 平交道
    XG=[]
    for s,n,rid,w,k in LX:
        if not mine(s) or abs(HS(s))>.3:continue
        r=next(r for r in RDS if r['i']==rid);l=LineString(r['p']);c=l.project(Point(k));a=l.interpolate(max(0,c-9));b=l.interpolate(min(l.length,c+9));L=math.hypot(b.x-a.x,b.y-a.y)
        if L<4:continue
        dx,dz_=(b.x-a.x)/L,(b.y-a.y)/L;x,z,ux,uz=frame(s);
        if abs(dx*-uz+dz_*ux)<(.45 if s<523000 else .3):continue
        ln=LineString([(x-dx*30,z-dz_*30),(x+dx*30,z+dz_*30)]);of=[]
        for q in rt.query(ln):
            y=rl[q].intersection(ln)
            for g in(y.geoms if hasattr(y,'geoms') else [y]):
                if g.geom_type=='Point':of.append(round((g.x-x)*dx+(g.y-z)*dz_,2))
        of=sorted(set(of));c0=[0.]
        for v in of:
            if v>c0[-1]+1.2 and v-c0[-1]<9:c0.append(v)
        for v in of[::-1]:
            if v<c0[0]-1.2 and c0[0]-v<9:c0.insert(0,v)
        XG.append(dict(n=n or r['n'] or '無名',p=L2((x,z)),d=[round(dx,4),round(dz_,4)],w=max(3.6,min(12,w)),t=[round(v,2) for v in c0],s=round(s,1),sn=round(LN.project(Point(off(s,Noff(s)))),1)))
    # 地面、河
    gr=cell.difference(unary_union([WU,HO]).buffer(0));ground=[pj(p.simplify(.4)) for p in polys(gr) if p.area>50]
    bank=[]
    if not WU.is_empty:
        bd=WU.boundary.difference(cell.boundary.buffer(.6))
        for q in(bd.geoms if hasattr(bd,'geoms') else [bd]):
            if q.geom_type=='LineString' and q.length>1:bank.append([L1(c) for c in q.simplify(.4).coords])
    water=polys(WR);bedp=polys(WU.difference(WR)) if beds else []
    bridges=[]
    for r in RD:
        if flat(r) and not WU.is_empty:
            c=LineString(r['p']).buffer(r['w']/2+.4,cap_style=2).intersection(WU.buffer(3))
            bridges+=[dict(p=pj(q)[0],t=0) for q in polys(c) if q.intersects(WU)]
    if not WU.is_empty:
        for ln in surf+rgr:
            c=ln.buffer(2.35,cap_style=2).intersection(WU.buffer(2.5)).intersection(cell);bridges+=[dict(p=pj(q)[0],t=1) for q in polys(c) if q.intersects(WU)]
    gU=unary_union([p for _,p in green]) if green else Polygon()
    urb=unary_union([p.buffer(6) for p in hp]+[p.buffer(6) for p in bp if LS.distance(p)<520]).buffer(4).buffer(-6).difference(unary_union([gU,WU.buffer(3),HO.buffer(1),railU.buffer(6.5)])).simplify(.7) if blt else Polygon();urban=[pj(p) for p in polys(urb) if p.area>60]
    # 農田
    fields=[];fob=[b.buffer(3) for b in blt]+[urb,roadU.buffer(.8),elU,WU.buffer(1.5),railA.buffer(8.6),platU,HO.buffer(3)]+[p for k,p in lu if k not in('farmland','farm','orchard')];fob=[q for q in fob if not q.is_empty];ft=STRtree(fob)
    bear=collections.Counter()
    for r in RD:
        if r['hw'] in('unclassified','track','service','tertiary','residential') and LS.distance(LineString(r['p']))<450:
            for a,b in zip(r['p'],r['p'][1:]):bear[int(math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]))%90//3)]+=math.dist(a,b)
    an=math.radians((bear.most_common(1)[0][0]*3+1.5) if bear else 0);ca,sa=math.cos(an),math.sin(an);cx,cz=ox,oz;km=sm/1000
    wts={'rice':5,'soil':2,'paddy':1.4,'veg':1.5}
    if 35<km<72:wts.update(rice=6,betel=.8)
    if 66<km<130:wts.update(rice=4,cane=1.6,corn=1.2)
    if 86<km<140:wts.update(paddy=2.2)
    if km>145:wts.update(rice=2.6,banana=1.5,paddy=1.8,soil=2.4)
    if km>198:wts.update(rice=2,banana=2.4,paddy=1.6,soil=2,betel=4.5,veg=2)
    if km>241:wts=dict(paddy=4,soil=1.4,veg=1.2,rice=.6,betel=1.2,banana=.6)
    if km>253.4:wts=dict(banana=8,soil=.5,veg=.5)
    if km>357:wts=dict(rice=5,soil=3.2,paddy=2.2,veg=1.4,corn=.7)
    kinds=list(wts);ww=[wts[k] for k in kinds];span=1700
    for u in range(-span//100-1,span//100+2):
        for v in range(-span//27-1,span//27+2):
            x=cx+(u*100)*ca-(v*27)*sa;z=cz+(u*100)*sa+(v*27)*ca;pt=Point(x,z);dd=LSt.distance(pt)
            if dd>560 or not cell.contains(pt):continue
            q=[(x+a*ca-b*sa,z+a*sa+b*ca) for a,b in((-49,-12.9),(49,-12.9),(49,12.9),(-49,12.9))];p=Polygon(q);bx=random.Random((u//2)*7919+(v//3)*104729+i*31);k=bx.choices(kinds,ww)[0]
            if any(fob[j].intersects(p) for j in ft.query(p)):
                ok=False
                for a in(-37,-12.3,12.3,37):   # 切四塊再試
                    q=[(x+(a+e)*ca-b*sa,z+(a+e)*sa+b*ca) for e,b in((-11.8,-12.9),(11.8,-12.9),(11.8,12.9),(-11.8,12.9))];p=Polygon(q)
                    if not any(fob[j].intersects(p) for j in ft.query(p)):fields.append([k]+L1((x+a*ca,z+a*sa))+[23.6,25.8])
                    elif dd<230:
                        for a2 in(-6.1,6.1):
                            for b2 in(-6.6,6.6):
                                a3=a+a2;q=[(x+(a3+e)*ca-(b2+b)*sa,z+(a3+e)*sa+(b2+b)*ca) for e,b in((-6,-6.4),(6,-6.4),(6,6.4),(-6,6.4))];p=Polygon(q)
                                if not any(fob[j].intersects(p) for j in ft.query(p)):fields.append([k if k not in('betel','banana') else 'veg']+L1((x+a3*ca-b2*sa,z+a3*sa+b2*ca))+[12.2,13.2])
                continue
            fields.append([k]+L1((x,z))+[98,25.8])
    # 樹
    occ=[p.buffer(1.5) for p in blt]+[railA.buffer(5.2),roadU.buffer(.3),WU,elU,platU,HO.buffer(3),RZ]+[Point(x['p'][0]+ox,x['p'][1]+oz).buffer(17) for x in XG];occ=[q for q in occ if not q.is_empty];oc=STRtree(occ)
    free=lambda x,z,r=.5:(lambda c:not any(occ[k].intersects(c) for k in oc.query(c)))(Point(x,z).buffer(r,4))
    TR=[]
    # 近山
    gx=np.arange(-1500,1501,75);HM=None
    X,Z=np.meshgrid(gx,gx);rel=DZ((X+ox).ravel(),(Z+oz).ravel()).reshape(X.shape)-float(BE(sm))-11
    if rel.max()>10:
        hm=np.clip(rel,0,None)
        for a in range(len(gx)):
            for b in range(len(gx)):
                if hm[a,b]>0:
                    pt=Point(gx[b]+ox,gx[a]+oz)
                    if not cell.buffer(75).contains(pt):hm[a,b]=0;continue
                    w=min(1,max(0,(LSt.distance(pt)-60)/110));hm[a,b]*=w
        hm[hm<3]=0
        if hm.max()>14:HM=hm
    def hy(x,z):
        if HM is None:return 0
        a=(z-oz+1500)/75;b=(x-ox+1500)/75;i0,j0=int(a),int(b)
        if not(0<=i0<len(gx)-1 and 0<=j0<len(gx)-1):return 0
        f,g=a-i0,b-j0;f=f*f*(3-2*f);g=g*g*(3-2*g);return float((HM[i0,j0]*(1-g)+HM[i0,j0+1]*g)*(1-f)+(HM[i0+1,j0]*(1-g)+HM[i0+1,j0+1]*g)*f)
    def add(x,z,k,sc,r=.5):
        if cell.contains(Point(x,z)) and free(x,z,r):TR.append(L1((x,z))+[k,round(sc,2)]+([round(hy(x,z),1)] if hy(x,z)>.2 else []))
    for l,s,dd in PT['row']:
        if dd<600:
            q=LineString(l);u=0;k=rnd.choice([0,0,1,2])
            while u<q.length:
                c=q.interpolate(u);u+=rnd.uniform(6.5,9)
                if cell.contains(c) and railA.distance(c)>3.5:TR.append(L1((c.x,c.y))+[k,round(rnd.uniform(.8,1.2),2)])
    for q,s,dd in PT['tree']:
        if mine(s) and dd<600:add(*q,rnd.choice([0,1,2,3]),rnd.uniform(.8,1.1))
    dn={'park':.005,'forest':.012,'wood':.012,'orchard':.012,'grass':.0016}
    for k,p in green:
        x0,z0,x1,z1=p.bounds;n=int(min(900,(x1-x0)*(z1-z0)*dn.get(k,.0018)))
        for _ in range(n):
            x,z=rnd.uniform(x0,x1),rnd.uniform(z0,z1);q=Point(x,z)
            if p.contains(q) and LSt.distance(q)<420:add(x,z,rnd.choice([0,1,2,0,1,4]),rnd.uniform(.7,1.2))
    if HM is not None:
        n=0
        for _ in range(26000):
            if n>1500:break
            x,z=ox+rnd.uniform(-1300,1300),oz+rnd.uniform(-1300,1300);h=hy(x,z)
            if h>2.5:
                dd=LSt.distance(Point(x,z))
                if dd<850 and R_()<(.8 if dd<420 else .35) and cell.contains(Point(x,z)) and free(x,z):TR.append(L1((x,z))+[rnd.choice([0,1,1,2]),round(rnd.uniform(.85,1.4),2),round(h,1),1]);n+=1
    fT=STRtree([Polygon([(f[1]+ox+a*ca-b*sa,f[2]+oz+a*sa+b*ca) for a,b in((-f[3]/2,-13),(f[3]/2,-13),(f[3]/2,13),(-f[3]/2,13))]) for f in fields]) if fields else None
    BU=[];s=s0;fl=[LineString([(a+ox,b+oz) for a,b in f]) for f in fence];ftr=STRtree(fl) if fl else None
    nf=lambda x,z,d:ftr is not None and any(fl[k].distance(Point(x,z))<d for k in ftr.query(Point(x,z).buffer(d)))
    infield=lambda x,z:fT is not None and any(fT.geometries[k].contains(Point(x,z)) for k in fT.query(Point(x,z)))
    while s<s1:
        h=HS(s)
        if h>-6:
            x,z,dx,dz_=frame(s)
            for _ in range(5):
                o=rnd.choice([-1,1])*(4.6+R_()**1.4*12);o=o if o<0 else o+Noff(s);u,v=x-dz_*o,z+dx*o
                if railA.distance(Point(u,v))>3.1 and free(u,v,.25) and not infield(u,v):
                    k=5 if R_()<.82 else 4;sc=rnd.uniform(.35,1.0)
                    if not nf(u,v,1.9*sc if k==4 else .75*sc+.1):BU.append(L1((u,v))+[k,round(sc,2)])
            if R_()<.05:
                o=rnd.choice([-1,1])*rnd.uniform(9.5,19);o=o if o<0 else o+Noff(s);u,v=x-dz_*o,z+dx*o
                if free(u,v,1.4) and railA.distance(Point(u,v))>7 and not infield(u,v) and not nf(u,v,1.3):TR.append(L1((u,v))+[rnd.choice([0,1,2,3] if km>60 else [0,1,2,2]),round(rnd.uniform(.5,1.0),2)])
        s+=2
    # 村外散樹
    for _ in range(170):
        s=rnd.uniform(s0,s1);o=rnd.choice([-1,1])*rnd.uniform(25,420);u,v=off(s,o)
        if not infield(u,v):add(u,v,rnd.choice([0,1,2,3,0]),rnd.uniform(.6,1.1),1.2)
    if ref:
        for s in range(2590,3560,6):
            for o in(-15,-20,-26):
                if R_()<.62:
                    q=off(SH+s+rnd.uniform(-2,2),o+rnd.uniform(-2,2))
                    if mine(SH+s):add(*q,rnd.choice([0,1,1,2]),rnd.uniform(.7,1.1),1)
    # 電車線
    cat=[];s=math.ceil(s0/45)*45
    while s<s1 and s<SL-3:
        x,z,dx,dz_=frame(s);nx,nz=-dz_,dx;h=HS(ARC(s));ln=LineString([(x-nx*60,z-nz*60),(x+nx*60,z+nz*60)]);of=[(0.,0),(round(Noff(s),2),0)]
        for k in rt.query(ln):
            if k<2:continue
            hh=rall[k-2]
            if (h>.5 or h<-.5) and hh[1]<.3 or hh[1]>3 and abs(h)<.3:continue
            y=rl[k].intersection(ln)
            for g in(y.geoms if hasattr(y,'geoms') else [y]):
                if g.geom_type=='Point':of.append((round((g.x-x)*nx+(g.y-z)*nz,2),0))
        of=sorted(set(o for o,_ in of));gp=[]
        for v in of:
            if gp and v-gp[-1][-1]<13:
                if v-gp[-1][-1]>1.2:gp[-1].append(v)
            else:gp.append([v])
        cat.append(L2((x,z))+[round(nx,4),round(nz,4),round(h,2),[q for q in gp if len(q)<18]]);s+=45
    # 車
    car=[]
    for r in RD:
        l=LineString(r['p']);dd=LSt.distance(l)
        if dd>360 or l.length<20:continue
        t={'primary':34,'trunk':34,'motorway':38,'tertiary':42,'secondary':36,'residential':55,'unclassified':150}.get(r['hw'],0)
        if not t:continue
        s=rnd.uniform(0,t)
        while s<l.length-1:
            a=l.interpolate(s);b=l.interpolate(s+.8);dx,dz_=b.x-a.x,b.y-a.y;L=math.hypot(dx,dz_) or 1;o=r['w']/2-1.3 if r['hw']=='residential' else rnd.choice([-1,1])*r['w']*.24;f=1 if r['one'] or o<0 else -1;hh=0
            if r['h']:
                ac=0
                for k in range(len(r['p'])-1):
                    d_=math.dist(r['p'][k],r['p'][k+1])
                    if ac+d_>=s:hh=r['h'][k]+(r['h'][k+1]-r['h'][k])*(s-ac)/max(d_,.01);break
                    ac+=d_
            q=(a.x-dz_/L*o,a.y+dx/L*o)
            if railA.distance(Point(q))>6 or hh>5:car.append(L1(q)+[round(math.atan2(dx*f,dz_*f),2),round(hh,1)])
            s+=rnd.expovariate(1/t)+6
    # 橋墩（道路）
    pier=[]
    for r in RD:
        if not r['h']:continue
        ac=0
        for k in range(1,len(r['p'])):
            a,b=r['p'][k-1],r['p'][k];ac+=math.dist(a,b)
            if r['h'][k]>2.6 and ac>26 and railA.distance(Point(b))>4.2:
                ac=0;q=math.hypot(b[0]-a[0],b[1]-a[1]) or 1;pier.append(L1(b)+[round(r['h'][k],1),r['w'],round(-(b[1]-a[1])/q,2),round((b[0]-a[0])/q,2)])
    # 站房柱
    scol=[]
    for b in sb:
        p=b['P'];c=p.centroid;x,z,dx,dz_=frame(b['s'])
        for a in range(-160,161,13):
            for o in np.arange(-80,81,8.5):
                q=Point(c.x+dx*a-dz_*o,c.y+dz_*a+dx*o)
                if p.buffer(-1).contains(q) and unary_union([LineString(seg),LineString(segN)]).distance(q)>2.4 and railA.distance(q)>2.4:scol.append(L1((q.x,q.y)))
    tw=[L1(q)+[k] for k,q,s,dd in PT['tower'] if mine(s) and dd<800];pw=[]
    for (nd,l),sd in zip(PT['line'],PT['lsd']):
        for k in range(len(l)-1):
            if mine(sd[k][0]) and min(sd[k][1],sd[k+1][1])<900:pw.append(L1(l[k])+L1(l[k+1]))
    out=dict(o=[ox,oz],s=[s0,round(s1,1)],n=[round(LN.project(Point(off(s,Noff(s)))),1) for s in(s0,s1)],an=round(an,4),R=RR,bal=[pj(p) for p in bal],sec=sec if any(sec) else [],road=[dict(p=[L1(q) for q in r['p']],h=r['h'] and [round(v,1) for v in r['h']],w=r['w'],k=r['k'],f=1 if r['hw']=='footway' else(2 if r['hw']=='track' else 0)) for r in RD],
      pier=pier,B=[dict(p=[L1(q) for q in b['p']],h=b['h'],k=b['k'],d=int(b['D']),**({'n':b['n']} if re.search('TSMC|Fab22',b['n']) else {})) for b in bb],H=H,SB=[dict(p=[L1(q) for q in b['p']],n=b['n'],a=round(b['P'].area),h=round(HS(b['s']),1)) for b in sb],scol=scol,
      ground=ground,water=[pj(p) for p in water],bridge=bridges,bank=bank,bed=[pj(p) for p in bedp],green=[pj(p.simplify(.6))[0] for _,p in green],urban=urban,fields=fields,fence=fence,T=TR,BU=BU,car=car,plat=plat,tact=tact,edge=edge,can=can,cat=cat,XG=XG,tw=tw,pw=pw,hill=None if HM is None else [[round(float(v)) for v in r] for r in HM])
    for station in st:
        if station['n']=='汐止' and mine(station['s']):
            from platform217 import trim_xizhi
            x,z,*_=frame(station['s'])
            north=np.asarray(segN)
            trim_xizhi(out,north[np.hypot(north[:,0]-x,north[:,1]-z)<450])
    json.dump(out,open(f'{OUT}/{i:02d}.json','w'),separators=(',',':'),ensure_ascii=False)
    return i,os.path.getsize(f'{OUT}/{i:02d}.json')//1000,len(H),len(bb),len(TR),len(BU),len(fields),len(XG),[a['n'] for a in STN if mine(a['s'])]
WT=STRtree(WG);LT=STRtree([p for _,p in LU])
if __name__=='__main__':
    import time;t=time.time();pre();print('pre',round(time.time()-t),NT)
    todo=[int(x) for x in sys.argv[1:]] or [i for i in range(NT) if not os.path.exists(f'{OUT}/{i:02d}.json')]
    import multiprocessing as mp
    with mp.get_context('fork').Pool(int(os.environ.get('JOBS',2))) as pool:
        for r in pool.imap_unordered(make,todo):print(r,round(time.time()-t),flush=True)
