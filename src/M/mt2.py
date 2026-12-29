from mtn import *
import shapely
LUo=[(k,p) for k,p in D['LU'] if k in('farmland','orchard','farm','grass','meadow')];LUt=STRtree([p for _,p in LUo]) if LUo else None
WGt=[p for p in D['WG'] if p.area<1e8]
WGu=STRtree(WGt)
def _sea():
    import contourpy
    from shapely.ops import unary_union
    xs=np.arange(12000,26001,25.);zs=np.arange(100000,121001,25.);X,Z=np.meshgrid(xs,zs);E=np.clip(el.smp(el.Z14,X.ravel(),Z.ravel()).reshape(X.shape),-3,50)
    from scipy.ndimage import gaussian_filter
    E=gaussian_filter(E,1.2);f,o=contourpy.contour_generator(xs,zs,E,fill_type='OuterOffset').filled(-9,1.5);P=[]
    for p,q in zip(f,o):
        r=[p[a:b] for a,b in zip(q,q[1:])];g=Polygon(r[0],[h for h in r[1:] if Polygon(h).area>60000]).buffer(0)
        if g.area>2e6:P.append(g)
    return unary_union(P).buffer(-45).buffer(90).buffer(-45)
SEAP=_sea();SEAW=SEAP;from shapely.ops import unary_union as _uu;SEAP=_uu([SEAP,SEAE]);import shapely as _sh;_sh.prepare(SEAP)
isS=lambda x,z:_sh.contains_xy(SEAP,x,z)
RVS=[(A(294600),A(295095),700,14),(A(306700),A(306960),700,13),(A(314450),A(315000),900,11),(A(322690),A(323340),900,32),(A(326890),A(327235),260,46),(A(336106),A(336517),800,22.5),(A(341743),A(342190),900,61.5),(A(360600),A(361250),1100,104),(A(366300),A(366860),1100,142.6),(A(373930),A(374130),500,203),(A(374430),A(374552),500,203),(A(387400),A(388150),1500,303),(A(424600),A(424930),900,104.5),(A(434190),A(434400),900,136.5),(A(444030),A(444235),900,137.5),(A(450740),A(450870),900,184.5)]
from b19cfg import RV19,RVT
from b20cfg import RV20
from b21cfg import RV21
from b23cfg import RV23
RVS+=[(A(a),A(b),w,h) for a,b,w,h in RV19+RVT+RV20+RV21+RV23+BT.cat('RV')]
def RIV(x,z,e):
    if x<44000:return False
    d,i=tr.query([x,z]);s=float(sc[i])
    return any(a<s<b and d<w and e<h for a,b,w,h in RVS)
def cls(x,z,e,sl):
    if isS(x,z) and not -159960<z<-159600:return 's'
    q=Point(x,z)
    if z<-142450 and len(WGu.query(q,'within')):return 'g'   # 蘭陽平原：池塘水面另外畫（wp），河床是草地
    if len(WGu.query(q,'within')):return 'p' if x>44000 else 'r'
    if (z<-153950 and z>-154900 or z<-159600 and z>-159960) and RIV(x,z,e):   # 蘭陽溪床：影片是菜田、草地、沙洲
        v_=math.sin(x*.021+z*.013)*math.sin(z*.019-x*.009);return 'o' if v_>-.1 else 'g' if v_>-.5 or z<-159000 else 'p'
    if RIV(x,z,e):return 'p' if math.sin(x*.041+z*.017)*math.sin(z*.033-x*.012)<.78 else 'g'
    if x>44000 and e<9 and _sh.distance(SEAE,q)<(75 if e<5 else 45):return 'p'
    if LUt is not None and sl<.3 and len(LUt.query(q,'within')):return 'o'
    if x<25500 and e<4.5 and SEAW.distance(Point(x,z))<32:return 'b'
    if z<57400 and x>60000 and sl<.17:return 'o' if sl<.10 else 'g'
    if sl<.10 and e<75:return 'o'
    if sl<.16:return 'g'
    return 'f'
def make(i):
    rnd=random.Random(9000+i);f=f't/{i:02d}.json';t=json.load(open(f'raw/{i:02d}.json'));ox,oz=t['o'];s0,s1=i*TL,min(SL,(i+1)*TL)
    q=S[int(np.searchsorted(c,s0-50)):int(np.searchsorted(c,s1+50))];x0,x1=q[:,0].min()-1575,q[:,0].max()+1575;z0,z1=q[:,1].min()-1575,q[:,1].max()+1575
    a0,b0=math.floor(x0/CEL),math.floor(z0/CEL);nx,nz=math.ceil(x1/CEL)-a0+1,math.ceil(z1/CEL)-b0+1
    X,Z=np.meshgrid((a0+np.arange(nx))*CEL,(b0+np.arange(nz))*CEL);y,e,d,s=gridY(X.ravel().astype(float),Z.ravel().astype(float));y=y.reshape(X.shape);e=e.reshape(X.shape)
    y=np.where(isS(X.ravel().astype(float),Z.ravel().astype(float)).reshape(X.shape),-base(X.ravel().astype(float),Z.ravel().astype(float)).reshape(X.shape),y)
    # 海：海床往外變深，水面另外畫一層，水邊線才會自然
    XF,ZF=X.ravel().astype(float),Z.ravel().astype(float);WL=-base(XF,ZF).reshape(X.shape);dc=_sh.distance(SEAP,_sh.points(XF,ZF)).reshape(X.shape);ins=isS(XF,ZF).reshape(X.shape);do=_sh.distance(SEAP.boundary,_sh.points(XF,ZF)).reshape(X.shape)
    nr=d.reshape(X.shape)<70
    y=np.where(ins,WL-.25-np.minimum(18,do*.055),np.where((dc<30)&~nr,np.minimum(y,WL+.1+dc*.12),y))
    # 蘭陽平原的池塘、水池：水面壓平
    WP=[]
    if i>=241:
        for k_ in WGu.query(Polygon([(X.min(),Z.min()),(X.max(),Z.min()),(X.max(),Z.max()),(X.min(),Z.max())])):
            g_=WGt[k_]
            if not 90<g_.area<60000 or g_.length**2/g_.area>120:continue
            cc=g_.representative_point();d_,s_,_=near([cc.x],[cc.y])
            if d_[0]>1300 or not s0<=s_[0]<s1:continue
            g_=g_.simplify(1.5);co=np.array(g_.exterior.coords)[:-1]
            if len(co)<3:continue
            a_=np.clip(np.round(co[:,0]/CEL).astype(int)-a0,0,nx-1);b_=np.clip(np.round(co[:,1]/CEL).astype(int)-b0,0,nz-1);lv=float(np.percentile(y[b_,a_],25))+.05;m_=_sh.contains_xy(g_.buffer(6),XF,ZF).reshape(X.shape)&~nr;y[m_]=lv-.55
            WP.append(dict(p=[[round(float(u-ox),1),round(float(v-oz),1)] for u,v in co],y=round(lv,2)))
    # 道路整平
    RD=[];OV=[]
    def yy0(x,z):
        a=x/CEL-a0;b=z/CEL-b0;i_,j_=int(b),int(a)
        if not(0<=i_<nz-1 and 0<=j_<nx-1):return None
        return float(y[i_,j_])
    for r in t['road']:
        p=np.array(dens([(a+ox,b+oz) for a,b in r['p']],12));n,e_=nat(p[:,0],p[:,1]);dd,ss,_,mN_=near2(p[:,0],p[:,1]);Yr=n.copy()
        for k in np.where(dd<60)[0]:
            xx,zz,dx,dz=fr(float(ss[k]));Yr[k]=Y(float(ss[k]),(p[k,0]-xx)*-dz+(p[k,1]-zz)*dx,n[k])
        k_=np.ones(9)/9;Yr=np.convolve(np.pad(Yr,4,'edge'),k_,'valid') if len(Yr)>2 else Yr
        if r['h'] and max(r['h'])>.6 and x0>40000 and len(p)>2 and LineString(p).length<720:
            if r['w']>13 and 313000<ss.min()<316500:continue   # 金崙大橋另外做
            Yr=np.linspace(Yr[0],Yr[-1],len(Yr))
        up=np.zeros(len(p),bool);dr=np.zeros(len(p),bool)
        for k in np.where(dd<34)[0]:
            s_=float(ss[k]);BT_,TT_=(BRN,TUNN) if mN_[k] else (BR,TUN);b_=inr(s_,BT_) or inr(s_-6,BT_) or inr(s_+6,BT_);t_=inr(s_,TT_)
            if b_ and dd[k]<15:Yr[k]=min(Yr[k],-5.4);up[k]=1
            elif dd[k]<5.2 and not(t_ and t_[2]=='bore'):dr[k]=1
        if up.any():
            for k in range(1,len(p)):Yr[k]=min(Yr[k],Yr[k-1]+.11*math.dist(p[k],p[k-1])) if up[:k].any() else Yr[k]
            for k in range(len(p)-2,-1,-1):Yr[k]=min(Yr[k],Yr[k+1]+.11*math.dist(p[k],p[k+1])) if up[k+1:].any() else Yr[k]
        if i>=132 and r['h'] and max(r['h'])>3 and len(p)>2:   # 跨越鐵路（或貼著鐵路走）的公路橋：整條自己做橋面
            lx=LineString(p);near_=lx.distance(LineString(S[max(0,int(np.searchsorted(c,s0-900))):int(np.searchsorted(c,s1+900))]))
            _s9=float(ss[int(np.argmin(dd))]);_hi=3.2 if r['k']==2 and 541000<_s9<571000 else 0.
            if (near_<.5 or near_<16 and r['k']==2 and lx.length>150 or i>=241 and near_<45 and r['k']==2) and (not inr(_s9,BR) or _s9>523000 and max(r['h'])>7.5) and not inr(float(ss[int(np.argmin(dd))]),TUN) or (near_<16 and r['k']==2 and lx.length>150 and 329900<float(ss[int(np.argmin(dd))])<330400):
                k9=.03 if r['k']==2 else .075;gy=np.array([(lambda v:-1. if v is None else v)(yy0(a_,b_)) for a_,b_ in p]);bs9=7.55+_hi-np.maximum(0,dd-13)*k9;yv=np.maximum(bs9,np.minimum(gy+.35,7.55+_hi+np.maximum(0,dd-55)*.07));sm9=float(ss[int(np.argmin(dd))]);tb9=inr(sm9,TUN)
                keep=dd<330
                if keep.sum()>2:OV.append(dict(p=[[round(a_-ox,1),round(b_-oz,1)] for a_,b_ in p[keep]],y=[round(float(v),2) for v in yv[keep]],g=[round(float(v),1) for v in gy[keep]],w=r['w'],k=r['k'],s=round(float(ss[int(np.argmin(dd))]),1)))
                if keep.all():continue
                p=p[~keep];Yr=Yr[~keep];dr=np.zeros(len(p),bool)
                if len(p)<2:continue
        if dr.any():
            a_=0;g_=[]
            for k in list(np.where(dr)[0])+[len(p)]:
                if k-a_>1:g_.append((a_,k))
                a_=k+1
            for a__,b__ in g_:RD.append((r,p[a__:b__],Yr[a__:b__]))
            continue
        RD.append((r,p,Yr))
        if r['k']>=1 or r['w']>=5:
            for (px,pz),yy in zip(p,Yr):
                R_=r['w']/2+16
                for a in range(int((px-R_)//CEL)+1-a0,int((px+R_)//CEL)-a0+1):
                    for b in range(int((pz-R_)//CEL)+1-b0,int((pz+R_)//CEL)-b0+1):
                        if 0<=a<nx and 0<=b<nz:
                            w=min(1,max(0,1.15-math.hypot(X[b,a]-px,Z[b,a]-pz)/R_)*1.6)
                            if y[b,a]>-base(px,pz)[0]+.3:y[b,a]=y[b,a]*(1-w)+(yy-.35)*w
    gx=np.gradient(y,CEL,axis=1);gz=np.gradient(y,CEL,axis=0);sl=np.hypot(gx,gz)
    cx=(X[:-1,:-1]+CEL/2).ravel();cz=(Z[:-1,:-1]+CEL/2).ravel();cd,cs,_=near(cx,cz);cd2=near2(cx,cz)[0];ty=[];used=np.zeros(X.shape,bool)
    ce=(e[:-1,:-1]+e[1:,1:])/2;cl=(sl[:-1,:-1]+sl[1:,1:])/2
    for k in range(len(cx)):
        b,a=divmod(k,nx-1)
        if not(s0<=cs[k]<s1) or cd[k]>1550:ty.append('.');continue
        if cd2[k]<28:ty.append('.');continue
        q_=cls(cx[k],cz[k],ce[b,a],cl[b,a]);iq=ins[b:b+2,a:a+2]
        if iq.any():q_='s' if iq.all() and do[b:b+2,a:a+2].min()>45 else ('w' if cx[k]>40000 else 'v')
        elif q_=='s':q_='p' if cx[k]>40000 else 'b'
        ty.append(('F' if cd2[k]<130 else 'E' if cd2[k]<380 else 'f') if q_=='f' or q_=='g' and 261700<cs[k]<351000 else q_);used[b:b+2,a:a+2]=True
    H=np.where(used,np.round(y*10),0).astype(int)
    # 水面高（粗格）與浪花線
    gc=10;wn=[(nx-1)//gc+2,(nz-1)//gc+2];wx,wz=np.meshgrid((a0+np.arange(wn[0])*gc)*CEL,(b0+np.arange(wn[1])*gc)*CEL);wv=np.round(-base(wx.ravel().astype(float),wz.ravel().astype(float)),2).tolist();sf=[]
    if ins.any():
        bx_=_sh.box(a0*CEL,b0*CEL,(a0+nx-1)*CEL,(b0+nz-1)*CEL);g_=SEAP.boundary.simplify(3).intersection(bx_)
        for l_ in(g_.geoms if hasattr(g_,'geoms') else [g_]):
            if l_.geom_type!='LineString' or l_.length<30:continue
            pp=np.array(dens(list(l_.coords),25));_,ps,_=near(pp[:,0],pp[:,1]);c_=[]
            for v_,s_ in zip(pp,ps):
                if s0<=s_<s1:c_.append([round(float(v_[0])-ox,1),round(float(v_[1])-oz,1)])
                else:
                    if len(c_)>1:sf.append(c_)
                    c_=[]
            if len(c_)>1:sf.append(c_)
    st=strip(max(s0,MT0) if i==108 else s0,s1)
    def hy(x,z):
        a=x/CEL-a0;b=z/CEL-b0;i_,j_=int(b),int(a)
        if not(0<=i_<nz-1 and 0<=j_<nx-1):return None
        f_,g_=b-i_,a-j_;return float((y[i_,j_]*(1-g_)+y[i_,j_+1]*g_)*(1-f_)+(y[i_+1,j_]*(1-g_)+y[i_+1,j_+1]*g_)*f_)
    def yy(x,z):
        dd,ss,_,_m=near2([x],[z])
        if dd[0]<30:
            xx,zz,dx,dz=fr(float(ss[0]));o=(x-xx)*-dz+(z-zz)*dx;return Y(float(ss[0]),o,float(nat([x],[z])[0][0]))
        return hy(x,z)
    tc=lambda x,z:(lambda k:ty[k] if 0<=k<len(ty) else '.')((int(z//CEL)-b0)*(nx-1)+int(x//CEL)-a0)
    # 樹
    rl=[LineString(p).buffer(r['w']/2+2.5) for r,p,_ in RD if len(p)>1];rt=STRtree(rl) if rl else None
    bp=[Polygon([(a+ox,b+oz) for a,b in q['p']]).buffer(2) for q in t['B']]+[Polygon([(h[k]+ox,h[k+1]+oz) for k in(0,2,4,6)]).buffer(2) for h in t['H']]+[Polygon([(a+ox,b+oz) for a,b in q['p']]).buffer(4) for q in t['plat']];bt=STRtree(bp) if bp else None
    clear=lambda x,z:not((rt is not None and len(rt.query(Point(x,z),'within'))) or (bt is not None and len(bt.query(Point(x,z),'within'))))
    T=[];NTR=(3400 if s0>334000 else 5600) if s0>283000 else 2600;n=0
    def add(x,z,k,sc,emb=.2):
        h=yy(x,z)
        if h is None or not clear(x,z):return 0
        T.append([round(x-ox,1),round(z-oz,1),k,round(sc,2),round(h+1.25-emb,1)]);return 1
    for _ in range(90000):
        if n>=NTR:break
        sk=rnd.uniform(s0,s1);o=rnd.choice([-1,1])*(5.5+rnd.random()**(2.4 if sk>E0_ else 1.7)*75);tn=inr(sk,TUN)
        if tn and tn[2]=='bore':
            if rnd.random()<.72 and min(sk-tn[0],tn[1]-sk)>140:continue
        pw=PF_W(sk,o) if inr(sk,PF) else 4.8
        side=abs(o)+(-NO(sk) if o>0 else 0)
        if o>0 and 303180<sk<303470 and not 303255<sk<303318:pw=8
        sp_=split(sk)
        if sp_:   # 分線段：右股那邊也不要種在軌道上
            w_=NO(sk)
            if o>0 and rnd.random()<.6:o=w_+rnd.choice([-1,1])*(5.5+rnd.random()**2.*62)
            if o>0 and o<w_/2+1e-6 or o<0:side=abs(o)
            else:
                side=abs(o-w_);tn2=inr(sk,TUNN)
                if tn2 and rnd.random()<.72 and min(sk-tn2[0],tn2[1]-sk)>140:continue
                if not tn2 and side<8:continue
            if w_>104 and 52<o<w_-52:side=99
        elif o>0:o+=NO(sk);side=abs(o)-NO(sk)
        if sk>E0_ and pw>6 and side<pw+2.2:o+=pw*(1 if o>0 else -1);side+=pw
        if side<pw+2.2 or (sk<MT0):continue
        if o<0 and 309980<sk<310116 and side<15:continue
        w=next((r for r in W if r[0]<=sk<r[1] and r[2]==(-1 if o<0 else 1)),None)
        if w and side<7:continue
        if sk>E0_ and not 303180<sk<303470 and side>pw+3 and inr(sk,PF) and side<pw+9 and rnd.random()<.6:continue
        x,z=P(sk,o);dd,ss,_,_=near2([x],[z])
        if not sp_ and dd[0]<abs(o)*.93-.5 and dd[0]<side:continue
        if sp_ and dd[0]<min(side,7)-.6:continue
        k_=tc(x,z);nn=nat([x],[z]);
        if nn[1][0]<=1 or isS(x,z):continue
        if sk>E0_ and RIV(x,z,float(nn[1][0])) and rnd.random()<.9:continue
        if side<30:k_='f'
        if k_ in '.sbrpwv' and side>=30:continue
        if k_=='o':
            if rnd.random()<.55:n+=add(x,z,4,rnd.uniform(1.1,1.6))
            continue
        if k_=='g' and rnd.random()<.6:continue
        br=inr(sk,BRN if sp_ and o>NO(sk)/2 else BR)
        if sk>E0_ and o>0 and inr(sk,HUG) and side<75 and not inr(sk,TREER):
            h_=yy(x,z)
            if side>8.5 and h_ is not None and h_<-4.5 and nn[1][0]>3.5:n+=add(x,z,rnd.choice([4,4,4,0]),rnd.uniform(.45,.85),.5)
            elif side>6.5 and h_ is not None and h_<-1.6 and nn[1][0]>3.5:n+=add(x,z,4,rnd.uniform(.25,.45),.5)
            continue
        if sk>E0_ and side<24 and (inr(sk,TREER) or o<0) and not br:
            n+=add(x,z,rnd.choice([4,0,1]),rnd.uniform(.5,.8));continue
        if o>0 and 261300<sk<265100 and side<60:
            if side>8.5:n+=add(x,z,4,rnd.uniform(.35,.75),.5)
            continue
        if side<26 and not br:n+=add(x,z,4,rnd.uniform(.8,1.5))
        else:n+=add(x,z,rnd.choice([0,1,4,2,4]),rnd.uniform(.5,.85))
    if s0<312450<s1:   # 多良站後面的山坡
        for _ in range(520):
            sk=rnd.uniform(312432,312600);o=-(12.6+rnd.random()**1.5*42);x,z=P(sk,o);h=yy(x,z)
            if h is None or any(q_.contains(Point(x,z)) for q_ in bp):continue
            if o>-24 and 312580<sk:continue
            T.append([round(x-ox,1),round(z-oz,1),rnd.choice([4,0,1,4,2]),round(rnd.uniform(.5,.9),2),round(h+1.05,1)]);n+=1
    # 房屋
    B=[];HH=[]
    for b in t['B']:
        v=[yy(a+ox,q_+oz) for a,q_ in b['p']]
        if any(k is None for k in v) or max(v)-min(v)>6:continue
        if b['d']<22:continue
        b=dict(b,h=min(b['h'],(7.3 if b['h']%1 else 8) if s0<330000 else 13),y=round(float(np.mean(v)),1));B.append(b)
    for h in (t['H'] if s0>=352000 else []):
        v=[yy(h[k]+ox,h[k+1]+oz) for k in(0,2,4,6)]
        if any(k is None for k in v) or max(v)-min(v)>3.5 or h[8]>9:continue
        HH.append(h+[round(float(np.mean(v)),1)])
    rd=[]
    for r,p,Yr in RD:
        for a in range(0,len(p),200):pass
        h=[round(float(v)+(r['h'][0]*0 if r['h'] else 0),2) for v in Yr]
        rd.append(dict(p=[[round(a-ox,1),round(b-oz,1)] for a,b in p],y=h,w=r['w'],k=r['k'],f=r['f']))
    car=[]
    for q in t['car']:
        k=min(((math.hypot(a+0-q[0]-ox,b-q[1]-oz),v) for _,p,Yr in RD for (a,b),v in zip(p,Yr)),default=(99,0))
        if k[0]<12:car.append(q[:3]+[round(k[1]+.75,2)])
    tw=[]
    for q in t['tw']:
        v=yy(q[0]+ox,q[1]+oz)
        if v is not None:tw.append([q[0],q[1],round(v,1)])
    FD=[]
    if s0>=350000:
        ca,sa=math.cos(t['an']),math.sin(t['an'])
        for k_,x_,z_,w_,d_ in t['fields']:
            if tc(x_+ox,z_+oz) not in 'og.':continue
            m_=max(1,int(round(w_/33)))
            for j_ in range(m_):
                a0_=-w_/2+w_*j_/m_;a1_=a0_+w_/m_;q=[yy(x_+ox+a*ca-b*sa,z_+oz+a*sa+b*ca) for a,b in((a0_,-d_/2),(a1_,-d_/2),(a1_,d_/2),(a0_,d_/2))]
                c0_=(a0_+a1_)/2;cx_,cz_=x_+c0_*ca,z_+c0_*sa
                if any(v is None for v in q) or max(q)-min(q)>4.2 or tc(cx_+ox,cz_+oz) not in 'og.':continue
                FD.append([k_,round(cx_,1),round(cz_,1),round(w_/m_,1),d_]+[round(v,2) for v in q])
    t.update(ground=[],water=[],bed=[],bank=[],green=[],urban=[],fields=[],fence=[],BU=[],bridge=[],pier=[],hill=None,road=[],B=[],H=[],SB=[],T=[],car=car,tw=[],pw=[],XG=t['XG'] if i>=132 else [],sec=[],
      mt=dict(w=[gc,*wn,wv] if ins.any() else 0,sf=sf,T=T,g=[a0*CEL-ox,b0*CEL-oz,nx,nz],h=H.ravel().tolist(),t=''.join(ty),st=st,rd=rd,B=B,H=HH,tw=tw,ov=OV))
    if s0>=350000:t['mt']['fd']=FD
    if WP:t['mt']['wp']=WP
    json.dump(t,open(f,'w'),separators=(',',':'),ensure_ascii=False);import os
    return i,os.path.getsize(f)//1000,len(st),n,len(B),len(HH),len(rd),len(car),collections.Counter(ty)
import collections
def dens(l,m):
    o=[]
    for a,b in zip(l,l[1:]):
        k=max(1,int(math.ceil(math.dist(a,b)/m)));o+=[(a[0]+(b[0]-a[0])*u/k,a[1]+(b[1]-a[1])*u/k) for u in range(k)]
    return o+[tuple(l[-1])]
def farN(fn,X0,X1,Z0,Z1,st):
    gx=np.arange(X0,X1+1,st).astype(float);gz=np.arange(Z0,Z1+1,st).astype(float);X,Z=np.meshgrid(gx,gz);x,z=X.ravel(),Z.ravel()
    e=el.smp(el.Z12,x,z);b=base(x,z);y=e-b;d,s,_=near(x,z);isE=x>40000
    sea=np.where(isE,(isS(x,z))|((e<=.35)&(z>114500)),((e<=.35)|(isS(x,z)))&(x<26000));y=np.where(sea,-b,y);fl=s<MT0
    y=np.where(fl&~sea&(y<18),-14,y);y=np.where(d<np.where(z<-3000,1290,1520),np.where(d<320,np.minimum(y-34,-44),y-24),y);y=np.where(fl&(d<1500),-14,y);y=np.where(fl&(d<1500)&sea,-b-3,y)
    y=np.where(isE&sea&(d<1520),-b-2.5,y)
    y=np.round(y).astype(int)
    json.dump(dict(x0=X0,z0=Z0,st=st,nx=len(gx),nz=len(gz),h=y.tolist(),s=''.join('1' if v else '0' for v in sea)),open(fn,'w'),separators=(',',':'));print(fn,y.max(),len(y))
def far3():farN('t/far3.json',45000,156000,-203100,126000,300)
def far2():farN('t/far2.json',13500,45000,102000,127000,150);far3()
if __name__=='__main__':
    import os
    # 指定圖磚時只重鋪那些塊，不能用早期南迴的小範圍蓋掉全線遠山。
    if not sys.argv[1:] and not os.environ.get("NOFAR"):far2()
    import multiprocessing as mp
    with mp.get_context('fork').Pool(int(os.environ.get('JOBS',2))) as p:
        for r in p.imap_unordered(make,[int(v) for v in sys.argv[1:]]):print(r,flush=True)
