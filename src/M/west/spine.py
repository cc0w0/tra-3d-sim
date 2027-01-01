"""西部路網的兩條軌心。里程用各股獨立的幾何弧長，圖磚接頭沿用原有軌心、方向與里程。"""
from paths import *
from scipy.interpolate import CubicSpline
from scipy.ndimage import gaussian_filter1d as smooth,median_filter
from scipy.spatial import cKDTree
from elev import DEM
from dataclasses import dataclass

def chain(p):
    return np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
def unit2(v):
    return v/np.maximum(.0001,np.hypot(*v.T))[:,None]
def normal(p):
    t=unit2(np.gradient(p,axis=0))
    return np.stack([-t[:,1],t[:,0]],axis=1)
def fade(v):
    v=np.clip(v,0,1)
    return v*v*(3-2*v)
def blend(x,a,b,width):
    return fade((x-a+width)/width)*fade((b+width-x)/width)

def curve(p):
    t=chain(p)
    good=np.r_[True,np.diff(t)>.01]
    t,p=t[good],p[good]
    u=np.linspace(0,t[-1],int(t[-1]/2)+1)
    # 長直線與很短的道岔交界，限制樣條偏離圖資的距離。
    q=CubicSpline(t,p,bc_type='natural')(u)
    base=interp(np.c_[t,p],u)
    q=base+np.clip(q-base,-1,1)
    return smooth(q,4,axis=0,mode='nearest')
def project(p,q):
    c=chain(q)
    u=cKDTree(q).query(p)[1]
    t=unit2(np.gradient(q,axis=0))
    ds=np.sum((p-q[u])*t[u],axis=1)
    return interp(np.c_[c,q],np.clip(c[u]+ds,0,c[-1]))
def axis(names,lane,p,old):
    # 把最後幾十公尺揉合到原路網，兩端都以實際切線接合。
    start,end=names
    pts=p.copy()
    for front,x in [(True,start),(False,end)]:
        if x is None:continue
        a=old[lane]
        km=x if lane=='S'else chain_n(old,x)
        q=interp(a,km);to=unit(interp(a,km+2)-interp(a,km-2))
        c=chain(pts)
        d=LineString(pts).project(Point(q))
        sel=c>d+1 if front else c<d-1
        u=pts[sel];delta=c[sel]-d
        mix=fade(1-abs(delta)/(175 if x==0 else 55))
        u+=mix[:,None]*(q+delta[:,None]*to-u)
        pts=np.vstack([q,u]) if front else np.vstack([u,q])
    return pts
def load_spine(code):
    return np.load(WORK/f'{code}-track.npz')
def build(code,old,network,ways,nodes):
    sec=network[code];km=sec['S']['station']
    orig={k:np.array([nodes[i]for i in sec[k]['nodes']])for k in 'SN'}
    d=chain(orig['S'])
    p=curve(orig['S']);q=curve(orig['N'])
    start,end=(None,JOIN_K)if code=='K'else (JOIN_W,0)
    p=axis((start,end),'S',p,old)
    q=axis((start,end),'N',q,old)
    u=chain(p)
    # OSM 記錄的起、終點與接線位置有數公尺至一節車的重疊。匹配兩端後再換里程。
    basis=np.linspace(LineString(orig['S']).project(Point(p[0])),LineString(orig['S']).project(Point(p[-1])),len(p))
    near=project(p,q);nx=normal(p)
    raw=np.sum((near-p)*nx,axis=1)
    # 每股定位獨立；山線上圖資兩股偏近之處採中心對稱微調。
    gap=smooth(median_filter(raw,9),5)
    sep=smooth(np.clip(gap,3.85,18),6)
    for name,o in ISLAND.items():
        if name not in km:continue
        a=km[name]+PLATFORM_CENTER.get(name,0)
        sep=np.maximum(sep,3.85+(o-3.85)*blend(basis,a-159,a+159,102))
    if code=='C':
        # 清水以南的兩個島式站有一股在站外接回同一條正線。維持圖資正線位置。
        for name in ['龍井','大肚']:
            a=km[name]
            sep=np.maximum(sep,ISLAND[name]*blend(basis,a-160,a+160,128))
        for a,b in SINGLE:
            sep*=1-blend(basis,a,b,92)
    # 站內及渡線寬度過渡，限制一小段間的橫移速度。
    sep=smooth(sep,7)
    extra=np.maximum(0,sep-gap)
    mid=p-nx*extra[:,None]*(.5*fade(gap[:,None]/3.4))
    n=mid+nx*sep[:,None]
    # 保留收束兩端的座標與切線，避免圓角近似在原有線形留下斷口。
    for front,x in [(True,start),(False,end)]:
        if x is None:continue
        mix=fade(1-((u if front else u[-1]-u)/90))
        for rail,k in [(mid,'S'),(n,'N')]:
            b=old[k];v=x if k=='S'else chain_n(old,x)
            t=unit(interp(b,v+1)-interp(b,v-1))
            delta=(u if front else u-u[-1])
            target=interp(b,v)+delta[:,None]*t
            rail+=mix[:,None]*(target-rail)
    # 基隆留軌道終點；彰化沿用南段起點之後 2.4 公里，給長編組和跨線前方視野。
    if code!='K':
        joins=[chain(mid)[-1]+JOIN_W,chain(n)[-1]+chain_n(old,JOIN_W)]
        extra=np.arange(2,TL+1,2)
        mid=np.vstack([mid,interp(old['S'],extra)])
        n=np.vstack([n,interp(old['N'],extra*old['nb'][1]/TL)])
        basis=np.r_[basis,basis[-1]+extra]
    else:
        joins=[0,0]
    s=chain(mid);ns=chain(n)
    if code=='K':
        s+=JOIN_K-s[-1];ns+=chain_n(old,JOIN_K)-ns[-1]
    else:
        s+=JOIN_W;ns+=chain_n(old,JOIN_W)
    c=lambda raw: np.interp(raw,basis,s)
    # 把每股實體座標沿相同斷面輸出，供高度、兩向進路及取樣共用。
    np.savez_compressed(WORK/f'{code}-track.npz',s=s,n=ns,left=mid,right=n,basis=basis)
    stations={name:float(c(m+PLATFORM_CENTER.get(name,0)))for name,m in km.items()}
    if code!='K':stations['彰化']=joins[0]+old['st'][0]['s']
    print(code,'axis',*(round(x,2)for x in [s[0],ns[0],s[-1],ns[-1]]))
    print('gap',np.round(np.percentile(np.linalg.norm(mid-n,axis=1),[0,1,25,50,99,100]),2))
    for k,b,p_,d_ in [('S',mid,orig['S'],s),('N',n,orig['N'],ns)]:
        a=unit2(np.gradient(b,axis=0))
        rate=np.linalg.norm(np.gradient(a,d_,axis=0),axis=1)
        print(k,'radii',np.round(1/np.percentile(rate,[100,99.9,99,90])), 'tightest',round(d_[rate.argmax()]))
    def spans(tag):
        sections=[]
        for a,b,i in zip(d,d[1:],sec['S']['ids']):
            t=ways[i][0]
            if t.get(tag) in (None,'no','building_passage'):continue
            if sections and a-sections[-1][1]<3:sections[-1][1]=b
            else:sections.append([a,b])
        return [[round(c(a),2),round(c(b),2)] for a,b in sections if b-a>11]
    meta=dict(start=s[0],end=s[-1],station=stations,join=joins,bridges=spans('bridge'),tunnels=spans('tunnel'),single=[[round(c(a),2),round(c(b),2)] for a,b in SINGLE]if code=='C' else [])
    (WORK/f'{code}-meta.json').write_text(json.dumps(meta,ensure_ascii=False))
    return meta
if __name__=='__main__':
    old=old_axes();network=json.loads((WORK/'paths.json').read_text())
    w,p=load()
    for code in 'KMC':build(code,old,network,w,p)
