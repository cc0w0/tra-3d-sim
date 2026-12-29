import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys,os,random,io,urllib.request
from concurrent.futures import ThreadPoolExecutor
from prof import *
from shapely.ops import unary_union
from shapely.strtree import STRtree
OUT=(R3D+'/M/t');os.makedirs(OUT,exist_ok=True)
TL=2400
num=lambda s:float(str(s).split()[0].replace('m','').split(';')[0].split('-')[0])
def smooth(l,step=2.0,win=14):
    ls=LineString(l);n=int(ls.length/step);t=np.arange(n+1)*step
    a=np.array(l);d=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(a,axis=0).T))]);p=np.stack([np.interp(t,d,a[:,0]),np.interp(t,d,a[:,1])],1)
    k=win;ker=np.hanning(2*k+3)[1:-1];ker/=ker.sum();pad=np.vstack([2*p[0]-p[k:0:-1],p,2*p[-1]-p[-2:-k-2:-1]])
    return np.stack([np.convolve(pad[:,j],ker,'valid') for j in (0,1)],1)
S=smooth(p1);LS=LineString(S);SL=LS.length
def frame(s):
    i=min(max(s/2.0,0),len(S)-2.001);a=int(i);f=i-a;p=S[a]*(1-f)+S[a+1]*f;j0,j1=max(0,a-2),min(len(S)-1,a+3);d=S[j1]-S[j0];d=d/np.hypot(*d);return p[0],p[1],d[0],d[1]
def off(s,o):x,z,dx,dz=frame(s);return (x-dz*o,z+dx*o)
class FL_:   # 快速距離/投影
    def __init__(s,arr,step=60,k=30):
        s.a=arr;s.L=LineString(arr);s.length=s.L.length;c=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(arr,axis=0).T))]);s.c=c
        s.seg=[LineString(arr[i:i+k+1]).simplify(.05) for i in range(0,len(arr)-1,k)];s.raw=[LineString(arr[i:i+k+1]) for i in range(0,len(arr)-1,k)];s.t=STRtree(s.seg);s.k=k
    def distance(s,g):return g.distance(s.seg[s.t.nearest(g)])
    def project(s,g):i=int(s.t.nearest(g));return float(s.c[i*s.k]+s.raw[i].project(g))
    def near(s,g,r):i=[int(x) for x in s.t.query(g.buffer(r))];return unary_union([s.raw[x] for x in i]) if i else LineString()
    def interpolate(s,v):return s.L.interpolate(v)
    def intersection(s,g):return s.L.intersection(g)
LS=FL_(S);SI=lambda p:LS.project(p if hasattr(p,'geom_type') else Point(p))
# --- N 線：量測偏移再平滑 ---
st5=np.arange(0,SL,10.0);o=[]
segs2=STRtree([LineString(d['p2'][k:k+12]) for k in range(0,len(d['p2'])-1,11)])
for s in st5:
    q=Point(frame(s)[:2]);g=segs2.geometries[segs2.nearest(q)];w=g.interpolate(g.project(q));x,z,dx,dz=frame(s);o.append((w.x-x)*-dz+(w.y-z)*dx)
o=np.array(o);SG1=226860.;bad=((o<3.0)|(o>40))&(st5<SG1);bad=np.convolve(bad,np.ones(5),'same')>0
_oth=[LineString(G[i]) for i in tra if i not in set(d['i1']) and len(G[i])>1];_ot=STRtree(_oth)
for k in np.where(bad)[0]:
    x,z,dx,dz=frame(st5[k]);l_=LineString([(x-dz*2.7,z+dx*2.7),(x-dz*9,z+dx*9)]);c=[]
    for j in _ot.query(l_,'intersects'):
        g=_oth[j].intersection(l_)
        for q in(g.geoms if hasattr(g,'geoms') else [g]):
            if q.geom_type=='Point':c.append((q.x-x)*-dz+(q.y-z)*dx)
    o[k]=min(c) if c else np.nan
_i=np.arange(len(o));_m=np.isnan(o);o[_m]=np.interp(_i[_m],_i[~_m],o[~_m]);o=np.where(st5<SG1,np.clip(o,3.4,40),np.clip(o,0,40))
ker=np.hanning(13)[1:-1];ker/=ker.sum();o=np.convolve(np.pad(o,5,'edge'),ker,'valid');No=o
# 第 16 批：東里、玉里右股照衛星照量（弧長 → 橫距）
_LA=LS.c;_ar=np.interp(st5/2.0,np.arange(len(_LA)),_LA)
if SL>415000:
    T16=[(410405,0),(410425,.35),(410445,1.2),(410465,2.3),(410485,3.3),(410505,3.9),(410520,4.0),(417080,4.0),(417100,4.1),(417140,4.0),(417160,4.8),(417180,6.0),(417200,7.4),(417220,8.5),(417245,8.95),(417280,9.0),(417610,9.0),(417640,8.4),(417660,7.2),(417680,5.7),(417700,3.9),(417717,2.2),(417732,.9),(417745,.25),(417760,0),(420100,0)]
    _m=(_ar>410400)&(_ar<419000);_v=np.interp(_ar,[a for a,_ in T16],[b for _,b in T16]);_k=np.hanning(5)[1:-1];_k/=_k.sum();No=np.where(_m,np.convolve(np.pad(_v,1,'edge'),_k,'valid'),No)
if SL>560000:   # 第 20 批：右股照衛星圖量的間距（分線段離到 540 公尺）
    _w21=json.load(open((R3D+'/M/w21.json')));_pr=LineString(p1);_ws=[SI(_pr.interpolate(v)) for v in np.arange(522900,SL+60,10.)];_wv=np.interp(np.arange(522900,SL+60,10.),*_w21)
    _f=np.clip((_ar-523050)/100,0,1);No=np.where(_ar>523000,No*(1-_f)+np.interp(_ar,_ws,_wv)*_f,No)
Noff=lambda s:float(np.interp(s,st5,No))
N=np.array([off(s,Noff(s)) for s in np.arange(0,SL,2.0)])
if SL>560000:   # 永春隧道：左股平移會打結，直接用右股自己的線
    _q2=LineString(d['p2']);_ia,_ib=[int(np.argmin(np.hypot(*(S-np.array(_pr.interpolate(v).coords[0])).T))) for v in (569950,574430)];_ta,_tb=_q2.project(Point(N[_ia])),_q2.project(Point(N[_ib]));print('永春右股',_ia,_ib,round(_q2.distance(Point(N[_ia])),2),round(_q2.distance(Point(N[_ib])),2))
    N=np.vstack([N[:_ia]]+[np.array([_q2.interpolate(v).coords[0] for v in np.linspace(_ta,_tb,_ib-_ia+1)])]+[N[_ib+1:]])
N=smooth(N,2.0,6);LN=FL_(N)
# --- 高程 ---
tun=[r for r in rng(lambda t:t.get('tunnel') and t.get('tunnel')!='building_passage') if r[1]-r[0]>500 and r[0]<250000];via=[r+[8.0] for r in rng(lambda t:t.get('bridge')=='viaduct') if r[0]<600000];via[1][2]=5.0
_y=[r for r in rng(lambda t:t.get('bridge')=='yes') if r[1]-r[0]>75 and r[1]<259200];via+=[r+[4.5] for r in _y if r[1]-r[0]>1600];via=[v for v in via if not(205000<v[0]<206000 or 226900<v[0]<228000)];[v.__setitem__(1,228206.7) for v in via if 224700<v[0]<224800];BEDR=[r for r in _y if r[1]-r[0]<=1600 or 205000<r[0]<206000];print('via',[[round(x,1) for x in v] for v in via],'tun',tun)
def H0(s):
    h=0
    for a,b in tun:
        e=max(a-s,s-b);k_=.035 if e>0 and 197000<s else .021;h=min(h,max(-12.5,-6.6+e*.021)) if e<0 else min(h,min(0,-6.6+e*k_))
    for a,b,m in via:
        e=max(a-s,s-b);v=min(m,2.6-e*.018) if e<0 else max(0,2.6-e*.018);h=max(h,v) if v>0 else h
    return h
if tun and tun[-1][1]>SL-50:tun[-1][1]=SL+9000
Hh=np.array([H0(s) for s in st5]);k=np.hanning(17)[1:-1];k/=k.sum();Hh=np.convolve(np.pad(Hh,7,'edge'),k,'valid')
HS=lambda s:float(np.interp(s,st5,Hh))
def dens(l,m=12):
    o=[]
    for a,b in zip(l,l[1:]):
        n=max(1,int(math.ceil(math.dist(a,b)/m)))
        for k in range(n):o.append((a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))
    o.append(l[-1]);return o
hsr=set(i for i in rails if T(rails[i]).get('gauge')=='1435')
def elev(ids,Hf,slope):
    g=mkg(ids);D={};h=[]
    for i in ids:
        H=Hf(i)
        if H:
            for p in G[i]:
                k=key(p)
                if H>D.get(k,0):D[k]=H;heapq.heappush(h,(-H,k))
    while h:
        d,u=heapq.heappop(h);d=-d
        if d<D[u]:continue
        for v,w,i in g[u]:
            n=d-w*slope
            if n>.05 and n>D.get(v,0):D[v]=n;heapq.heappush(h,(-n,v))
    return D
for i in hsr:G[i]=dens(G[i],15)
eh=elev(hsr,lambda i:10.5 if T(rails[i]).get('bridge') else 0,.025)
grd=[LineString(G[i]) for i in rails if T(rails[i]).get('tunnel') in(None,'no','building_passage') and T(rails[i]).get('bridge')!='viaduct' and not(i in hsr and max(eh.get(key(p),0) for p in G[i])>3)]
gt=STRtree(grd)
hw={'motorway':14,'motorway_link':6,'trunk':12,'trunk_link':6,'primary':11,'primary_link':6,'secondary':10,'secondary_link':6,'tertiary':8,'tertiary_link':5,'residential':6,'unclassified':5.5,'living_street':5,'service':4,'track':3,'footway':2.6}
road=[i for i,e in W.items() if T(e).get('highway') in hw and T(e).get('tunnel') in(None,'no') and T(e).get('area')!='yes' and len(G[i])>1 and (T(e)['highway']!='footway' or T(e).get('bridge'))]
for i in road:G[i]=dens(G[i],16)
WG=[]
for e in ALL:
    if T(e).get('natural')!='water':continue
    if e['type']=='way' and 'geometry' in e and len(G[e['id']])>3:WG.append(Polygon(G[e['id']]).buffer(0))
    elif e['type']=='relation':
        from shapely.ops import linemerge,polygonize
        o=[LineString([P(g['lon'],g['lat']) for g in m['geometry'] if g]) for m in e['members'] if m.get('role')=='outer' and m.get('geometry') and len(m['geometry'])>1]
        for p in polygonize(unary_union(o)):WG.append(p.buffer(0))
WG=[p for p in WG if p.area>250]
import el
SEA=el.sea();WG+=SEA;wt=STRtree(WG)
MJc=('primary','trunk','motorway','secondary','tertiary')
MJ=[i for i in road if T(W[i]).get('bridge') or T(W[i])['highway'].replace('_link','') in MJc]
def rh(i):
    t=T(W[i])
    if not t.get('bridge'):return 0
    l=LineString(G[i])
    try:Ly=int(num(t.get('layer',1)))
    except:Ly=1
    if len(gt.query(l,'intersects')) or Ly>=2 or t['highway'] in('trunk','motorway','trunk_link','motorway_link'):return 8.2+max(0,Ly-1)*5.5
    if len(wt.query(l,'intersects')):return .4
    return 7 if l.length>60 else .4
er=elev(MJ,rh,.065);MJ=set(MJ)
# --- 建物 ---
def bh(t,a):
    b=t.get('building')
    try:return num(t['height'])
    except:pass
    try:return num(t['building:levels'])*3.2+1
    except:pass
    if b=='apartments':return random.choice([22,29,38,45]) if a>350 else random.choice([16,19,22])
    if b in('industrial','warehouse','depot','hangar','manufacture'):return random.uniform(8,13)
    if b=='construction':return 14
    if b in('roof','carport'):return 5
    if b=='storage_tank' or t.get('man_made')=='storage_tank':return 11
    if b in('retail','commercial','office'):return 12 if a<1500 else 24
    if b in('school','university','college'):return 14
    if b=='temple':return 9
    if b in('greenhouse','farm_auxiliary','shed','barn'):return 4.5
    if b=='house' or b=='detached':return random.choice([7,10,10])
    if a>900:return random.uniform(8,13)
    if a>260:return random.choice([7,10,13])
    return random.choice([4,7,10,10])
def bk(t,a,h):
    b=t.get('building')
    if b in('roof','carport'):return 'roof'
    if b=='greenhouse':return 'green'
    if b=='storage_tank' or t.get('man_made')=='storage_tank':return 'tank'
    if b in('industrial','warehouse','depot','hangar','manufacture'):return 'fab' if a>12000 else 'shed'
    if b=='temple':return 'temple'
    if b in('retail','commercial','office','public','train_station') and a>400:return 'office'
    if h>24:return 'tower'
    if h>15:return 'apt'
    return 'house' if a<260 else('shed' if a>500 and random.random()<.7 or random.random()<.4 else 'apt')
random.seed(5);BB=[];SB=[]
for e in ALL:
    t=T(e)
    if t.get('building') in(None,'no'):continue
    ps=[]
    if e['type']=='way' and 'geometry' in e and len(G[e['id']])>3:ps=[Polygon(G[e['id']])]
    elif e['type']=='relation':ps=[Polygon([P(g['lon'],g['lat']) for g in m['geometry'] if g]) for m in e.get('members',[]) if m.get('role')=='outer' and m.get('geometry') and len(m['geometry'])>3]
    for p in ps:
        p=p.buffer(0).simplify(.25)
        if p.geom_type!='Polygon' or p.area<14:continue
        D=LS.distance(p);h=bh(t,p.area);s=SI(p.centroid)
        if D>780 and not(h>20 and D<1400):continue
        r=dict(p=list(p.exterior.coords)[:-1],h=round(h,1),k=bk(t,p.area,h),n=t.get('name',''),s=s,D=D,P=p)
        if D<2.2 and HS(s)>-3:
            if t.get('building')=='train_station' or t.get('railway')=='station' or '站' in t.get('name','') or t.get('building') in('parking','yes','retail') and p.area>900:SB.append(r)
            continue
        BB.append(r)
print('B',len(BB),'站體',[(b['n'],round(b['s']),round(b['P'].area)) for b in SB])
# --- 月台 ---
STN=[]
seen=set()
for e in ALL:
    t=T(e)
    if e['type']=='node' and t.get('railway') in('station','halt') and str(t.get('ref','')).isdigit() and (3300<=int(t['ref'])<=(7300 if SL>640000 else 7230 if SL>600000 else 7130) and int(t['ref'])!=7120) and t.get('station')!='subway':
        q=P(e['lon'],e['lat'])
        if LS.distance(Point(q))<60 and t['name'] not in seen:seen.add(t['name']);STN.append(dict(n=t['name'].replace('(舊城)','').split(' (')[0],en=t.get('name:en','').replace(' Station',''),s=SI(q)))
if SL>700000:   # 第 23 批起：站點照設定檔（南港在圖資沒有站碼）
    import cfg25 as C5;_r5=LineString(p1);_en={T(e).get('name','').replace('台','臺'):T(e).get('name:en','') for e in ALL if e['type']=='node' and T(e).get('railway') in('station','halt') and T(e).get('station')!='subway'}
    for n_,s_ in C5.J['ST'].items():
        if n_ not in seen:seen.add(n_);STN.append(dict(n=n_,en=_en.get(n_,'').replace(' Station',''),s=SI(_r5.interpolate(s_))))
    NOF25=set(C5.J['ST'])
STN.sort(key=lambda x:x['s'])
PLw=[]
for i,e in W.items():
    t=T(e)
    if (t.get('railway')=='platform' or t.get('public_transport')=='platform') and len(G[i])>1 and t.get('highway')!='platform' and t.get('bus')!='yes' and t.get('light_rail')!='yes' and t.get('subway')!='yes':
        l=G[i];p=Polygon(l).buffer(0) if len(l)>3 and key(l[0])==key(l[-1]) else LineString(l).buffer(2.2,cap_style=2)
        if p.geom_type=='Polygon' and p.length>60 and LS.distance(p)<60:PLw.append((i,t.get('name',''),p))
# 第 15 批：地圖上側線離正線太近（關山左 2.4 公尺、瑞源左 3.3 公尺），拉到 4 公尺以上
PRM=lambda s:float(np.interp(s,LS.c,np.arange(len(LS.c))*2.0))
NOF15={'山里','鹿野','瑞源','瑞和','關山','海端','池上','富里','東竹','東里','玉里','三民','瑞穗','富源','大富','光復','萬榮','鳳林','南平','林榮新光','豐田','壽豐','平和','志學','吉安','花蓮','北埔','景美','新城','崇德','和仁','和平','漢本','武塔','南澳','東澳','永樂','蘇澳新','新馬','冬山','羅東','中里','二結','宜蘭','四城','礁溪','頂埔','頭城','外澳','龜山','大溪','大里','石城','福隆','貢寮'}
if SL>700000:NOF15|=NOF25
def wid(i,m,lo,hi):
    o=[]
    for q in G[i]:
        s_=SI(q);x,z,dx,dz=frame(PRM(s_));v=(q[0]-x)*-dz+(q[1]-z)*dx
        if lo<s_<hi and 1.<abs(v)<m:v=math.copysign(m,v);q=(x-dz*v,z+dx*v)
        o.append(q)
    G[i]=dens_([tuple(q) for q in o],i,lo,hi,m)
def dens_(l,i,lo,hi,m):
    r=[]
    for a_,b_ in zip(l,l[1:]):
        n=max(1,int(math.dist(a_,b_)//25))
        for k in range(n):
            q=(a_[0]+(b_[0]-a_[0])*k/n,a_[1]+(b_[1]-a_[1])*k/n);s_=SI(q);x,z,dx,dz=frame(PRM(s_));v=(q[0]-x)*-dz+(q[1]-z)*dx
            if lo<s_<hi and 1.<abs(v)<m:v=math.copysign(m,v);q=(x-dz*v,z+dx*v)
            r.append(q)
    r.append(l[-1]);return r
_ns19,_nv19=json.load(open((R3D+'/M/w19.json'))) if SL>480000 else (None,None)
if SL>380000:
    wid(345536936,4.1,379345,379890);wid(345646560,4.05,369190,369600);wid(1175155647,4.05,391600,392050);wid(893102356,4.2,363770,364210)
    wid(725224820,4.1,398150,398590);wid(1175159469,4.1,404270,404700)
    # 玉里：地圖的側線跟衛星照差 2～4 公尺，照衛星照重拉
    for i_ in(646361663,646361650,646361672,646361686,646361657,646361668,646361670,646361654,646361652,646361674,646361659,646361676,646361688):
        W.pop(i_,None);rails.pop(i_,None);tra=[q for q in tra if q!=i_]
    def lay16(i_,t_):
        a_=np.linspace(t_[0][0],t_[-1][0],max(2,int(round((t_[-1][0]-t_[0][0])/6.))+1));v_=np.interp(a_,[q[0] for q in t_],[q[1] for q in t_]);k_=np.hanning(7)[1:-1];k_/=k_.sum();v_=np.convolve(np.r_[2*v_[0]-v_[2:0:-1],v_,2*v_[-1]-v_[-2:-4:-1]],k_,'valid') if len(v_)>2 else v_  # 端點不動，接頭才對得上
        G[i_]=[off(PRM(x_),y_) for x_,y_ in zip(a_,v_)];e_=dict(type='way',id=i_,tags=dict(railway='rail',service='siding',gauge='1067',electrified='contact_line'));W[i_]=e_;rails[i_]=e_;tra.append(i_)
    lay16(-1601,[(417150,4.0),(417170,6.4),(417200,11.6),(417220,14.2),(417245,15.7),(417270,16.4),(417300,16.6),(417620,16.6),(417660,14.9),(417700,12.1),(417725,9.4),(417750,6.2),(417768,5.1),(417785,4.4),(417805,2.4),(417822,.7),(417835,0)])
    lay16(-1602,[(417275,16.4),(417292,15.4),(417310,13.6),(417325,12.7),(417340,12.6),(417600,12.6),(417625,11.4),(417645,9.4),(417662,7.0)])
    lay16(-1603,[(417768,5.1),(417785,5.0),(417985,5.0)])
    lay16(-1604,[(417205,0),(417222,-.9),(417240,-2.6),(417260,-4.7),(417280,-6.1),(417295,-6.4),(417600,-6.4),(417640,-4.6),(417665,-2.4),(417685,-.7),(417700,0)])
    lay16(-1605,[(417240,-2.6),(417262,-6.2),(417285,-9.4),(417305,-10.6),(417560,-10.6),(417600,-10.3),(417625,-8.4),(417645,-5.6),(417662,-3.0)])
    if SL>440000:   # 第 17 批：三民側線照衛星照量；富源左側線拉到 3.3 公尺
        W.pop(801832758,None);rails.pop(801832758,None);tra=[q for q in tra if q!=801832758]
        lay16(-1701,[(427976,0),(428031,-3.1),(428081,-6.6),(428126,-8.2),(428166,-8.4),(428446,-8.4),(428476,-7.4),(428496,-6.),(428536,-2.9),(428576,0)])
        wid(261903679,3.3,446665,447035)
    if SL>480000:   # 第 18 批：站場側線、渡線照衛星圖重拉
        _T=lambda q:SI(q)
        for i_,e_ in list(rails.items()):
            t_=T(e_)
            if (t_.get('service') or t_.get('usage')!='main') and t_.get('railway')=='rail' and i_ in G and i_>0:
                s_=SI(G[i_][len(G[i_])//2])
                if LS.distance(Point(G[i_][len(G[i_])//2]))<45 and s_>456950 and i_ not in(1436758839,1436758840,963147082,1436758836,1436758837,1436758838):
                    W.pop(i_,None);rails.pop(i_,None);tra=[q for q in tra if q!=i_]
        # 地圖上的右股正線（usage=main）跟衛星量的間距差很多，N 已經照衛星表畫，這裡拿掉，不然會疊出第三、四條軌
        _m=set(d['i1'])|set(d['i2']);_dl=[i_ for i_,e_ in rails.items() if i_>0 and i_ in G and i_ not in _m and T(e_).get('usage')=='main' and T(e_).get('railway')=='rail' and SI(G[i_][len(G[i_])//2])>456950 and LS.distance(Point(G[i_][len(G[i_])//2]))<30]
        print('拿掉重複的右股',[(i_,round(SI(G[i_][0])),round(SI(G[i_][-1])),round(max(LS.distance(Point(q_)) for q_ in G[i_]),1)) for i_ in _dl])
        for i_ in _dl:W.pop(i_,None);rails.pop(i_,None);tra=[q for q in tra if q!=i_]
        wid(963147082,4.1,457215,457615);wid(1436758836,8.2,457305,457565)
        _n=[0]
        def L19(t_):_n[0]+=1;lay16(-1900-_n[0],[(a_-25,b_) for a_,b_ in t_])   # 衛星量的是原始長度，圖面弧長少 25 m
        L19([(457150,6.4),(457170,7.6),(457190,9.0),(457215,11.0),(457240,12.4),(457270,13.0),(457650,13.0),(457680,12.2),(457700,10.6),(457720,8.4),(457742,5.6)])   # 光復右側線
        L19([(457300,20.9),(457520,20.6)]);L19([(457325,20.6),(457340,19.4),(457360,17.4),(457380,15),(457398,13.2)])
        L19([(462835,0),(462860,-1.5),(462890,-4.8),(462920,-7.6),(462950,-9.2),(462980,-9.7),(463297,-9.7),(463330,-9.0),(463360,-7.4),(463400,-4.4),(463435,-1.7),(463465,0)])   # 萬榮
        L19([(462905,-6.2),(462935,-9.6),(462965,-12.6),(462995,-13.7),(463290,-13.7),(463320,-12.6),(463350,-9.8),(463372,-6.6)])
        L19([(462975,-13.2),(463000,-15.6),(463030,-17.4),(463060,-17.8),(463250,-17.6),(463285,-15.6),(463305,-13.4)])
        L19([(467770,0),(467790,-1.2),(467820,-4.4),(467850,-7.4),(467880,-9.0),(467910,-9.3),(468195,-9.3),(468230,-8.7),(468270,-7),(468310,-4.2),(468340,-1.8),(468365,0)])   # 鳳林
        L19([(467815,-3.9),(467840,-7.6),(467870,-11.2),(467900,-13.1),(467920,-13.5),(468195,-13.5),(468245,-12.4),(468280,-9.4),(468305,-6.),(468318,-3.5)])
        L19([(467860,-10.1),(467885,-13.9),(467910,-16.8),(467935,-17.6),(468120,-17.6),(468170,-15.8),(468200,-13.5)])
        L19([(468060,-26.5),(468100,-25),(468140,-21.2),(468168,-15.9)])
        L19([(472008,7.5),(472030,8.9),(472050,10.8),(472070,12.1),(472090,12.7),(472300,12.6),(472330,11.8),(472360,10.1),(472385,7.9),(472402,6.2)])   # 南平
        L19([(483088,0),(483115,-1.6),(483140,-4),(483165,-6.6),(483195,-9.2),(483220,-10.5),(483240,-10.8),(483520,-10.8),(483550,-9.8),(483580,-7.6),(483610,-5),(483640,-2.4),(483665,-.7),(483690,0)])   # 壽豐
        L19([(483078,4.0),(483110,5.6),(483135,7.8),(483165,10.6),(483195,13),(483220,14.3),(483240,14.6),(483520,14.6),(483550,13.6),(483580,11.4),(483610,8.8),(483640,6.2),(483665,4.6),(483688,4.0)])
        L19([(487890,0),(487915,-1.2),(487945,-4),(487975,-7),(488005,-8.9),(488030,-9.5),(488350,-9.5),(488380,-8.8),(488410,-7),(488440,-4.2),(488465,-1.8),(488490,0)])   # 志學
        L19([(487935,-3),(487960,-6.6),(487990,-11.4),(488020,-15.2),(488045,-16.6),(488075,-16.8),(488110,-15.8),(488340,-15.4),(488370,-14.4),(488400,-11.6),(488430,-7.4),(488446,-3.6)])
        L19([(487960,0),(487985,1.4),(488010,3.2),(488030,4.1),(488330,4.1),(488360,2.8),(488385,1.2),(488410,0)])
        L19([(488103,4.1),(488125,5.4),(488145,7.1),(488165,8.4),(488185,8.8),(488285,8.8),(488310,7.2),(488334,4.1)])
        for a_,b_ in((457779,457840),(462846,462775),(462630,462680),(463592,463526),(463386,463427),(467649,467601),(467418,467475),(468609,468564),(468445,468501),(471835,471794),(471699,471739),(472694,472756),(472667,472597),(483007,483060),(482959,482908)):   # 渡線：a=右股、b=左股
            _n[0]+=1;i_=-1900-_n[0];na_=float(np.interp(a_,_ns19,_nv19));nb_=8
            G[i_]=[off(PRM(a_-25+(b_-a_)*k/nb_),na_*(1-k/nb_)) for k in range(nb_+1)];e_=dict(type='way',id=i_,tags=dict(railway='rail',service='crossover',gauge='1067',electrified='contact_line'));W[i_]=e_;rails[i_]=e_;tra.append(i_)
    if SL>500000:   # 第 19 批：左股照衛星圖修正過，地圖側線跟著平移；靠近正線的站場股道、渡線照衛星圖重拉
        _r1=LineString(p1);A20=lambda v_:SI(_r1.interpolate(v_));_o20=json.load(open('/tmp/p20.json')) if os.path.exists('/tmp/p20.json') else json.load(open('p20.json'))
        _oS=LineString(_o20['S'])
        def wp_(q_):
            t_=_oS.project(Point(q_));a_=_oS.interpolate(t_)
            if t_<300 or a_.distance(Point(q_))>400:return tuple(q_)
            b_=LS.interpolate(LS.project(a_));return (q_[0]+b_.x-a_.x,q_[1]+b_.y-a_.y)
        _far=[]
        for i_,e_ in list(rails.items()):
            if i_<0 or i_ not in G or T(e_).get('railway')!='rail':continue
            m_=Point(G[i_][len(G[i_])//2]);d_=min(LS.distance(Point(z_)) for z_ in G[i_])
            if SI(m_)<489350 or SI(m_)>522900 or d_>320:continue
            if i_ in set(d['i1']):continue
            _far.append((i_,[wp_(z_) for z_ in G[i_]]));W.pop(i_,None);rails.pop(i_,None);tra=[q for q in tra if q!=i_]
        _k20=[0];_L20=[]
        def L20(t_):_k20[0]+=1;lay16(-2000-_k20[0],[(A20(a_),b_) for a_,b_ in t_]);_L20.append(-2000-_k20[0])
        L20([(496570,0),(496600,-1.6),(496630,-3.4),(496660,-4.1),(497090,-4.2),(497130,-3.7),(497160,-2.2),(497200,-.6),(497215,0)])   # 1 吉安左
        L20([(496605,0),(496625,1.6),(496645,3.4),(496665,5),(496685,6.7),(496705,7.9),(496735,8.7),(496760,8.9),(497070,8.9),(497100,8.3),(497120,7.4),(497140,6),(497160,4.2),(497180,2.6),(497200,1.2),(497225,0)])   # 2 吉安島式右
        L20([(496662,4.8),(496685,8),(496710,11),(496735,12.6),(496760,12.9),(497060,12.9),(497100,12),(497130,10.4),(497150,8),(497170,5.2),(497182,2.6)])   # 3
        L20([(496715,11.4),(496745,14.6),(496775,16.2),(496800,16.5),(497050,16.5),(497080,15.6),(497110,12.9),(497125,11)])   # 4
        L20([(496742,14.4),(496770,17.4),(496800,20.6),(496830,25),(496860,29),(496890,31),(496980,31),(497005,28),(497040,22.4),(497075,17.4),(497096,14.2)])   # 5
        L20([(499805,0),(499830,-1.7),(499860,-3.4),(499890,-3.9),(500060,-4.1),(500100,-4.3),(500140,-4.9),(500180,-6.5),(500210,-8.3),(500250,-11.4),(500290,-13.6),(500330,-14.4),(500640,-14.4),(500665,-12.8),(500690,-10.4),(500720,-7),(500745,-4),(500770,-1.6),(500790,-.4),(500800,0)])   # 6 花蓮第 3 月台外側
        L20([(500150,4),(500180,5.4),(500210,7.8),(500240,11.4),(500270,14.4),(500300,15.9),(500690,15.9),(500710,14.4),(500740,11.6),(500770,9),(500800,7),(500830,5.2),(500855,4)])   # 7 第 2 月台外側
        L20([(500245,12),(500270,16.4),(500300,19.9),(500690,19.9),(500720,18.6),(500760,15.8),(500800,12.6),(500840,9.8),(500870,8.2),(500900,7.8),(500950,8),(500980,9.2),(501010,12.6),(501040,16.4)])   # 8
        L20([(500085,-4.2),(500110,-6.4),(500135,-9.4),(500160,-12.6),(500200,-16),(500240,-18),(500300,-18.8),(500640,-18.8),(500800,-18.8),(500840,-19.6),(500880,-22),(500940,-24),(501000,-22),(501040,-17),(501080,-12),(501110,-7.4),(501140,-4.4),(501170,-1.8),(501195,0)])   # 9 左邊客車場引道
        L20([(502140,30),(502160,25.6),(502180,18.8),(502200,14.4),(502220,11.2),(502240,9.2),(502265,8.1),(502300,8),(503900,8),(504000,7.8),(504150,8),(504250,7.6),(504340,7.2),(504400,8.6),(504450,9.9),(504540,12.4),(504620,12),(504650,10.9),(504680,8.8),(504710,6.4),(504735,4.6),(504755,4)])   # 10 花蓮臨港線
        L20([(504800,0),(504830,-1.4),(504860,-3.4),(504885,-4.5),(504910,-4.8),(505380,-4.8),(505420,-4.6),(505440,-3.4),(505460,-1.9),(505485,0)])   # 11 北埔左 1
        L20([(504852,-3),(504880,-6.3),(504910,-8.6),(504930,-9.2),(505290,-9.3),(505330,-9),(505370,-7.8),(505400,-6.3),(505418,-4.7)])   # 12
        L20([(504882,-6.5),(504910,-10),(504935,-12.6),(504960,-13.2),(505240,-13.2),(505280,-11.4),(505310,-9.3)])   # 13
        L20([(504775,4.1),(504810,5.6),(504840,7.8),(504870,9.6),(504900,10.9),(504940,11.8),(505000,12.1),(505240,12.2),(505290,11.4),(505330,9.9),(505370,7.9),(505400,6.1),(505428,4.2)])   # 14 北埔右 1
        L20([(504640,12.6),(504700,14.6),(504800,14.6),(504850,14.2),(504900,14.6),(504950,16),(505000,16.3),(505250,16.2),(505300,14.3),(505340,12),(505362,9)])   # 15
        L20([(511320,0),(511345,-1.4),(511370,-3.3),(511395,-4.6),(511430,-5.2),(511730,-5.4),(511770,-5.3),(511800,-4.2),(511830,-2.4),(511860,-.6),(511880,0)])   # 16 景美左
        L20([(511275,8.2),(511300,10.6),(511330,13.4),(511360,16),(511400,18.6),(511430,19.4),(511600,19.6),(511720,19.5),(511770,18.6),(511810,16.6),(511840,14.4),(511865,12.3)])   # 17 景美右
        L20([(516640,0),(516665,-1.6),(516690,-3.9),(516715,-6.4),(516740,-8.8),(516765,-10.2),(516790,-10.6),(517130,-10.4),(517170,-8.8),(517210,-6.6),(517250,-4),(517280,-1.9),(517305,0)])   # 18 新城左
        L20([(516600,4),(516630,5.4),(516660,7.4),(516690,9.6),(516720,11.4),(516745,12.2),(517090,12.2),(517130,11.6),(517170,10),(517200,8),(517230,6),(517260,4.4),(517275,4)])   # 19 新城右
        L20([(516692,9.7),(516720,13),(516745,15.2),(516770,16),(517070,16),(517110,14.8),(517140,12.8),(517162,10.4)])   # 20
        L20([(516040,-.0),(516065,-1.4),(516090,-3.2),(516120,-4.2),(516500,-4.2),(516540,-5.4),(516580,-8.4),(516620,-12),(516680,-14.4),(517120,-14.6),(517170,-14),(517220,-12.2),(517270,-9.4),(517310,-6),(517345,-2.8),(517372,0)])   # 21 新城左長側線
        L20([(521610,0),(521640,-1.6),(521665,-3.6),(521690,-6),(521720,-8.4),(521750,-9.3),(522180,-9.4),(522210,-8.8),(522250,-6.4),(522280,-4.2),(522310,-2),(522340,-.3),(522350,0)])   # 22 崇德左 1
        L20([(521672,-4.4),(521700,-8),(521730,-11.4),(521760,-13.4),(521790,-13.6),(522170,-13.7),(522205,-12),(522235,-9.6),(522250,-6.6)])   # 23
        L20([(521670,4),(521700,5.6),(521730,7.8),(521760,10.2),(521790,12.2),(521820,13.4),(521850,13.9),(522130,13.9),(522160,12.9),(522190,11.2),(522220,9),(522250,6.6),(522275,4.7),(522290,4)])   # 24 崇德右 1
        L20([(521772,11),(521800,14.6),(521830,17),(521860,18),(522120,18),(522150,16.4),(522180,13.4),(522193,11.1)])   # 25
        L20([(521862,18),(521885,19.8),(521910,22.2),(521940,25.4),(521965,27.6),(522000,28.6),(522030,28.6)])   # 26 崇德貨場岔線
        for a_,b_ in ((500110,500045),(500852,500797),(501110,501190),(501288,501205),(504735,504795),(505450,505505),(505590,505530),(516478,516535),(517265,517325),(521455,521505),(521645,521590),(522285,522335),(522430,522375)):   # 渡線 a=右股、b=左股
            _k20[0]+=1;i_=-2000-_k20[0];a_,b_=A20(a_),A20(b_);na_=Noff(PRM(a_));nb_=8
            G[i_]=[off(PRM(a_+(b_-a_)*k/nb_),na_*(1-k/nb_)) for k in range(nb_+1)];e_=dict(type='way',id=i_,tags=dict(railway='rail',service='crossover',gauge='1067',electrified='contact_line'));W[i_]=e_;rails[i_]=e_;tra.append(i_)
        # 較外側的股道用地圖的（平移後），跟上面重疊的部分剪掉
        _u=unary_union([LineString(G[i_]) for i_ in _L20]);_n2=0
        for i_,g_ in _far:
            l_=LineString(g_);n_=max(2,int(l_.length//6));P_=[l_.interpolate(l_.length*k/n_) for k in range(n_+1)];D_=[min(LS.distance(z_),LN.distance(z_),_u.distance(z_)) for z_ in P_];k=0;keep=[True]*len(P_)
            while k<len(P_):
                if D_[k]<3.3:
                    j=k
                    while j<len(P_) and D_[j]<3.3:j+=1
                    if not((k==0 or j==len(P_)) and (j-k)*6<55 and l_.length>90):keep[k:j]=[False]*(j-k)
                    k=j
                else:k+=1
            seg=[]
            for z_,v_ in zip(P_+[None],keep+[False]):
                if v_:seg.append((z_.x,z_.y));continue
                if len(seg)>6:
                    _n2+=1;j_=-2100-_n2;G[j_]=seg;e_=dict(type='way',id=j_,tags=dict(railway='rail',service='siding',gauge='1067',electrified='contact_line'));W[j_]=e_;rails[j_]=e_;tra.append(j_)
                seg=[]
        print('第19批 股道',_k20[0],'地圖外側段',_n2)
    if SL>560000:   # 第 20 批：站場股道照衛星圖重拉（里程＝ns.json 原始長度，橫距＝離左股），其他地圖側線跟著左股修正量平移
        _P21=json.load(open((R3D+'/M/p21.json')));_oS2=LineString(_P21['L']);_dr=set(_P21['ri'])|set(_P21['li'])
        for i_ in list(_dr):
            if i_ in rails and i_ not in set(d['i1']) and i_ in G and 522900<SI(G[i_][len(G[i_])//2])<580420:W.pop(i_,None);rails.pop(i_,None);tra=[q for q in tra if q!=i_]
        def wp2_(q_):
            t_=_oS2.project(Point(q_));a_=_oS2.interpolate(t_)
            if t_<100 or a_.distance(Point(q_))>400:return tuple(q_)
            b_=LS.interpolate(LS.project(a_));return (q_[0]+b_.x-a_.x,q_[1]+b_.y-a_.y)
        _far=[]
        for i_,e_ in list(rails.items()):
            if i_<0 or i_ not in G or T(e_).get('railway')!='rail' or i_ in set(d['i1']):continue
            m_=Point(G[i_][len(G[i_])//2]);d_=min(LS.distance(Point(z_)) for z_ in G[i_])
            if SI(m_)<523200 or SI(m_)>580420 or d_>320:continue
            if T(e_).get('tunnel') in(None,'no'):_far.append((i_,[wp2_(z_) for z_ in G[i_]]))
            W.pop(i_,None);rails.pop(i_,None);tra=[q for q in tra if q!=i_]
        _k21=[0];_L21=[];A21=A20
        def L21(t_):_k21[0]+=1;lay16(-2300-_k21[0],[(A21(a_),b_) for a_,b_ in t_]);_L21.append(-2300-_k21[0])
        for t_ in json.load(open((R3D+'/M/sid21.json')))['L']:L21(t_)
        for a_,b_ in json.load(open((R3D+'/M/sid21.json')))['X']:   # 渡線 a=右股、b=左股
            _k21[0]+=1;i_=-2300-_k21[0];a_,b_=A21(a_),A21(b_);na_=Noff(PRM(a_));nb_=8
            G[i_]=[off(PRM(a_+(b_-a_)*k/nb_),na_*(1-k/nb_)) for k in range(nb_+1)];e_=dict(type='way',id=i_,tags=dict(railway='rail',service='crossover',gauge='1067',electrified='contact_line'));W[i_]=e_;rails[i_]=e_;tra.append(i_)
        _u=unary_union([LineString(G[i_]) for i_ in _L21]);_n2=0
        for i_,g_ in _far:
            l_=LineString(g_);n_=max(2,int(l_.length//6));P_=[l_.interpolate(l_.length*k/n_) for k in range(n_+1)];D_=[min(LS.distance(z_),LN.distance(z_),_u.distance(z_)) for z_ in P_];seg=[]
            for z_,v_ in zip(P_+[None],D_+[0]):
                if v_>3.6:seg.append((z_.x,z_.y));continue
                if len(seg)>8 and max(LS.distance(Point(q_)) for q_ in seg)>48:   # 離正線近的都已經照衛星圖拉過
                    _n2+=1;j_=-2500-_n2;G[j_]=seg;e_=dict(type='way',id=j_,tags=dict(railway='rail',service='siding',gauge='1067',electrified='no'));W[j_]=e_;rails[j_]=e_;tra.append(j_)
                seg=[]
        print('第20批 股道',_k21[0],'地圖外側段',_n2)
    if SL>600000:   # 第 21 批（蘇澳新→頭城）：正線旁的圖資股道全部照 sid22.json 重拉，離正線 48 公尺以上的才留
        _P22=json.load(open((R3D+'/M/p22.json')));_pm=set(_P22['li'])|set(_P22['ri'])|set(d['i1'])|set(d['i2']);_far=[]
        for i_,e_ in list(rails.items()):
            if i_<0 or i_ not in G or T(e_).get('railway')!='rail':continue
            m_=Point(G[i_][len(G[i_])//2]);d_=min(LS.distance(Point(z_)) for z_ in G[i_])
            if SI(m_)<580420 or SI(m_)>614300 or d_>320:continue
            if i_ in set(d['i1']):continue
            if i_ not in _pm and T(e_).get('usage')!='main' and T(e_).get('tunnel') in(None,'no') and d_>40:_far.append((i_,[tuple(z_) for z_ in G[i_]]))
            W.pop(i_,None);rails.pop(i_,None);tra=[q for q in tra if q!=i_]
        _k22=[0]
        def L22(t_):_k22[0]+=1;lay16(-2700-_k22[0],[(A20(a_),b_) for a_,b_ in t_])
        _J22=json.load(open((R3D+'/M/sid22.json')))
        for t_ in _J22['L']:L22(t_)
        for a_,b_ in _J22['X']:
            _k22[0]+=1;i_=-2700-_k22[0];a_,b_=A20(a_),A20(b_);na_=Noff(PRM(a_));nb_=8
            G[i_]=[off(PRM(a_+(b_-a_)*k/nb_),na_*(1-k/nb_)) for k in range(nb_+1)];e_=dict(type='way',id=i_,tags=dict(railway='rail',service='crossover',gauge='1067',electrified='contact_line'));W[i_]=e_;rails[i_]=e_;tra.append(i_)
        for k_,(i_,g_) in enumerate(_far):j_=-2900-k_;G[j_]=g_;e_=dict(type='way',id=j_,tags=dict(railway='rail',service='siding',gauge='1067',electrified='no'));W[j_]=e_;rails[j_]=e_;tra.append(j_)
        print('第21批 股道',_k22[0],'外側',len(_far))
    lay16(-1606,[(417225,-15.6),(417290,-15.2),(417560,-15),(417590,-13),(417618,-9.6)])
    if SL>640000:   # 第 22 批起：照 batch.py 的設定重拉側線、渡線
        import batch as BT
        for B_ in BT.NEW:
            if B_.START>SL:continue
            _pj=json.load(open(f'{R3D}/M/p{min(B_.ID,25)}.json'));_pm=set(_pj['li'])|set(_pj['ri'])|set(d['i1'])|set(d['i2']);_far=[];_e1=getattr(B_,'E1',B_.RC[-1][1])
            for i_,e_ in list(rails.items()):
                if i_<0 or i_ not in G or T(e_).get('railway')!='rail':continue
                m_=Point(G[i_][len(G[i_])//2]);d_=min(LS.distance(Point(z_)) for z_ in G[i_])
                if not B_.START<SI(m_)<_e1+900 or d_>320 or i_ in set(d['i1']):continue
                if i_ not in _pm and T(e_).get('usage')!='main' and T(e_).get('tunnel') in(None,'no') and d_>40:_far.append((i_,[tuple(z_) for z_ in G[i_]]))
                W.pop(i_,None);rails.pop(i_,None);tra=[q for q in tra if q!=i_]
            _k=0
            for t_ in B_.L+B_.Y:_k+=1;lay16(B_.SID0-_k,[(A20(a_),b_) for a_,b_ in t_])
            for a_,b_ in B_.X:
                _k+=1;i_=B_.SID0-_k;a_,b_=A20(a_),A20(b_);na_=Noff(PRM(a_));nb_=8
                G[i_]=[off(PRM(a_+(b_-a_)*k/nb_),na_*(1-k/nb_)) for k in range(nb_+1)];e_=dict(type='way',id=i_,tags=dict(railway='rail',service='crossover',gauge='1067',electrified='contact_line'));W[i_]=e_;rails[i_]=e_;tra.append(i_)
            print('設定檔',B_.ID,'股道',_k,'外側',len(_far))
def PXN():
    if SL<640000:return {}
    import batch as BT;f=lambda v:(lambda s:-1.6) if v=='S' else (lambda s:Noff(s)-1.62) if v=='N' else (lambda s,q=[(A20(x),y) for x,y in v]:float(np.interp(LS.c[min(len(LS.c)-1,int(s/2))],*zip(*q)))) if isinstance(v,(list,tuple)) else (lambda s:v)
    return {k:[(A20(a),A20(b),f(o) if isinstance(o,(list,tuple)) else o,f(v)) for a,b,o,v in q] for B_ in BT.NEW for k,q in B_.PX.items()}
def PX20():
    if SL<500000:return {}
    a_=lambda v:A20(v);m=lambda s:-1.6
    return {'吉安':[(a_(496797),a_(497105),1.55,lambda s:7.3),(a_(496905),a_(497120),-8.4,lambda s:-5.75)],'花蓮':[(a_(500353),a_(500642),-12.7,m),(a_(500353),a_(500642),5.62,lambda s:14.3),(a_(500360),a_(500560),27.2,lambda s:36.)],
     '北埔':[(a_(504965),a_(505303),1.6,lambda s:Noff(s)-1.62)],'景美':[(a_(511436),a_(511659),1.6,lambda s:Noff(s)-1.62)],'新城':[(a_(516740),a_(517047),-8.8,m),(a_(516739),a_(517050),5.62,lambda s:10.6),(a_(516785),a_(517052),17.6,lambda s:22.6)],
     '崇德':[(a_(521908),a_(522142),-7.7,m),(a_(521908),a_(522142),5.62,lambda s:12.2)]}
def PX21():
    if SL<560000:return {}
    a_=lambda v:A20(v);m=lambda s:-1.6;z=lambda v:(lambda s:v);nn=lambda s:Noff(s)+1.62
    return {'和仁':[(a_(532078),a_(532378),-12.4,m),(a_(532078),a_(532378),5.62,z(17.6))],'和平':[(a_(539900),a_(540225),-9.6,m),(a_(539900),a_(540225),5.82,z(12.2))],'漢本':[(a_(544206),a_(544497),1.6,lambda s:Noff(s)-1.62)],
     '武塔':[(a_(557264),a_(557455),-8.0,m),(a_(557264),a_(557460),5.82,z(11.2))],'南澳':[(a_(560912),a_(561225),-8.0,m),(a_(560912),a_(561225),5.82,z(12.6))],'東澳':[(a_(568717),a_(569040),-9.4,m),(a_(568778),a_(569105),5.72,z(15.4))],
     '永樂':[(a_(574850),a_(575075),-12.2,m),(a_(574952),a_(575108),9.1,z(17.4))],'蘇澳新':[(a_(579880),a_(580161),1.6,lambda s:Noff(s)-1.62),(a_(579880),a_(580170),15.9,z(23.4))]}
def PX22():
    if SL<600000:return {}
    a_=lambda v:A20(v);m=lambda s:-1.6;z=lambda v:(lambda s:v);nn=lambda s:Noff(s)-1.62
    return {'新馬':[(a_(580872),a_(581011),1.6,nn)],'冬山':[(a_(585034),a_(585371),-10.7,m),(a_(585034),a_(585371),5.72,z(13.9))],'羅東':[(a_(589982),a_(590297),-8.6,m),(a_(589982),a_(590297),5.72,z(11.1))],
     '中里':[(a_(591945),a_(592172),1.6,nn)],'二結':[(a_(593207),a_(593436),1.6,nn)],'宜蘭':[(a_(598955),a_(599270),-8.0,m),(a_(598940),a_(599206),5.72,z(10.8))],
     '四城':[(a_(602613),a_(602826),-7.2,m),(a_(602613),a_(602826),6.84,z(12.3))],'礁溪':[(a_(607252),a_(607577),-6.9,m),(a_(607252),a_(607580),5.72,z(10.8))],
     '頂埔':[(a_(611268),a_(611485),-4.5,m),(a_(611268),a_(611485),6.22,z(9.1))],'頭城':[(a_(613517),a_(613826),-5.9,m),(a_(613517),a_(613824),6.72,z(10.3))]}
traL=[LineString(G[i]) for i in tra if len(G[i])>1 and not(T(rails[i]).get('usage')=='main' and i in set(d['i1'])|set(d['i2']))]
trT=STRtree(traL)
polys=lambda p:[q for q in(p.geoms if hasattr(p,'geoms') else [p]) if q.geom_type=='Polygon' and q.area>2]
def railnear(p,r):return unary_union([LS.near(p,r+30),LN.near(p,r+30)]+[traL[k] for k in trT.query(p.buffer(r))])
for a in STN:
    a['pl']=[];s0=a['s'];c=Point(frame(s0)[:2])
    for i,n,p in PLw:
        s=SI(p.centroid)
        if abs(s-s0)<330 and LS.distance(p)<48:
            ru=railnear(p,20);q=polys(p.buffer(1.3,join_style=2).difference(ru.buffer(1.58)))
            if q:a['pl'].append((n,max(q,key=lambda z:z.area)))
    PX15={'山里':[(357657,357906,-8.6,lambda s:-5.35),(357668,357906,1.6,lambda s:Noff(s)-1.6)],'瑞和':[(371998,372216,-4.7,lambda s:-1.6)],'池上+':[(391650,391960,15.25,lambda s:18.4)],
     '東里':[(410576,410878,-7.6,lambda s:-1.6),(410576,410878,5.62,lambda s:10.3)],'玉里':[(417292,417649,1.6,lambda s:7.3),(417332,417592,18.25,lambda s:22.6)],
     '三民':[(428184,428401,-6.8,lambda s:-1.6),(428188,428406,5.9,lambda s:Noff(s)+4.6)],'瑞穗':[(437593,437906,-7.3,lambda s:-1.6),(437593,437906,5.6,lambda s:Noff(s)+5.8)],
     '光復':[(457315,457617,1.6,lambda s:Noff(s)-1.62),(457378,457647,14.6,lambda s:18.4)],'萬榮':[(463005,463272,-8.1,lambda s:-1.6),(463005,463272,5.5,lambda s:Noff(s)+4.9)],
     '鳳林':[(467879,468165,-7.7,lambda s:-1.6),(467879,468165,5.5,lambda s:Noff(s)+5.7)],'南平':[(472105,472357,1.6,lambda s:Noff(s)-1.62),(472138,472173,14.4,lambda s:17.4)],
     '林榮新光':[(474300,474560,-5.4,lambda s:-1.6),(474300,474560,5.8,lambda s:Noff(s)+5.4)],'豐田':[(480550,480758,-7.6,lambda s:-1.6),(480525,480750,5.7,lambda s:Noff(s)+5.)],
     '壽豐':[(483207,483502,-9.1,lambda s:-1.6),(483207,483502,5.6,lambda s:12.9)],'平和':[(485117,485197,-4.6,lambda s:-1.6)],'志學':[(488016,488320,-7.8,lambda s:-1.6)],
     **PX20(),**PX21(),**PX22(),**PXN(),
     '富源':[(446748,446960,-9.7,lambda s:-4.9),(446827,447010,1.6,lambda s:8.6)],'大富':[(449910,450010,1.6,lambda s:5.2),(449907,450010,-7.,lambda s:-1.6)]}
    for k15 in (a['n'],a['n']+'+'):
        if k15 in PX15:
            if k15==a['n']:a['pl']=[]
            for u0,u1,o0,f1 in PX15[k15]:
                o9=o0 if callable(o0) else (lambda s,o_=o0:o_);o0=o9(PRM((u0+u1)/2));ss_=np.arange(u0,u1+.1,10.);ru=unary_union([traL[k] for k in trT.query(Point(off(PRM((u0+u1)/2),o0)).buffer(200))])
                p=Polygon([off(PRM(s),o9(PRM(s))) for s in ss_]+[off(PRM(s),f1(PRM(s))) for s in ss_[::-1]]).buffer(0).difference(ru.buffer(1.58)).difference(LS.near(Point(off(PRM(u0),0)).buffer(u1-u0+50),30).buffer(1.58))
                a['pl'].append((('第16批' if a['s']>395000 else '第15批'),max(polys(p),key=lambda z:z.area)))
    near=[p for n,p in a['pl'] if LS.distance(p)<3.2 or LN.distance(p)<3.2]
    a['src']='osm'
    if a['n'] in NOF15 and a['pl']:pass
    elif not any(LS.distance(p)<3.2 for n,p in a['pl']) or not any(LN.distance(p)<3.2 for n,p in a['pl']):
        a['src']='補'
        L_=262 if a['n']=='知本' else 180;s0=338048. if a['n']=='知本' else s0
        for side,ln in((-1,LS),(1,LN)):
            if any(ln.distance(p)<3.2 for n,p in a['pl']):continue
            q=[];r=[]
            for s in np.arange(max(5,s0-L_/2),min(SL-5,s0+L_/2)+.1,10):
                o0=0 if side<0 else Noff(s);q.append(off(s,o0+side*1.58));r.append(off(s,o0+side*6.4))
            p=Polygon(q+r[::-1]).buffer(0);ru=unary_union([traL[k] for k in trT.query(p.buffer(3))]) if len(trT.query(p.buffer(3))) else None
            if ru is not None and not ru.is_empty:
                p=p.difference(ru.buffer(1.58));p=max(polys(p),key=lambda z:z.area) if polys(p) else None
            if p is not None and p.area>150:a['pl'].append(('補',p))
    def ext(ln):
        v=[ln.project(Point(q)) for n,p in a['pl'] if ln.distance(p)<3.2 for q in p.exterior.coords if ln.distance(Point(q))<9];return [round(min(v),1),round(max(v),1)] if v else None
    a['S']=ext(LS);a['N']=ext(LN)
    if a['n'] in NOF15 and a['pl']:
        for ky,ln_ in(('S',LS),('N',LN)):
            if a[ky] is None:v_=[ln_.project(Point(q)) for n,p in a['pl'] for q in p.exterior.coords];a[ky]=[round(min(v_),1),round(max(v_),1)]
for a in STN:
    if a['S'] is None:a['S']=a['N']
    if a['N'] is None:a['N']=[a['S'][0]+LN.project(Point(off(a['s'],Noff(a['s']))))-a['s'],a['S'][1]+LN.project(Point(off(a['s'],Noff(a['s']))))-a['s']]
print('車站',len(STN),[(a['n'],round(a['s']),len(a['pl']),a['src'],a['S'] and round(a['S'][1]-a['S'][0]),a['N'] and round(a['N'][1]-a['N'][0])) for a in STN])
# --- DEM ---
def dem():
    f='dem.npz'
    if os.path.exists(f):z=np.load(f);return z['a'],int(z['x0']),int(z['y0'])
    from PIL import Image
    n=2**12;tx=lambda lo:int((lo+180)/360*n);ty=lambda la:int((1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n)
    x0,x1,y0,y1=tx(120.02),tx(121.05),ty(24.2),ty(22.25);A=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),'f4')
    def g(q):
        x,y=q
        for _ in range(4):
            try:b=np.array(Image.open(io.BytesIO(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/{x}/{y}.png',timeout=30).read())).convert('RGB')).astype('f4');A[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=b[...,0]*256+b[...,1]+b[...,2]/256-32768;return
            except Exception as e:pass
        print('dem miss',q)
    with ThreadPoolExecutor(8) as ex:list(ex.map(g,[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]))
    np.savez_compressed(f,a=A,x0=x0,y0=y0);return A,x0,y0
DE,dx0,dy0=dem();INV=route.pyproj.Transformer.from_crs(3826,4326,always_xy=True)
def dz(x,z):
    lo,la=INV.transform(np.asarray(x)+190000.0,2580000.0-np.asarray(z));n=2**12;u=((lo+180)/360*n-dx0)*256;v=((1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n-dy0)*256
    u=np.clip(u,0,DE.shape[1]-2.01);v=np.clip(v,0,DE.shape[0]-2.01);a=u.astype(int);b=v.astype(int);f=u-a;g=v-b
    return (DE[b,a]*(1-f)+DE[b,a+1]*f)*(1-g)+(DE[b+1,a]*(1-f)+DE[b+1,a+1]*f)*g
bs_=np.arange(0,SL,200.0);be=np.array([np.median(dz(*np.array([off(s+k*40,q) for k in range(-3,4) for q in(-60,-20,20,60)]).T)) for s in bs_]);k=np.ones(15)/15;be=np.convolve(np.pad(be,7,'edge'),k,'valid')
BE=lambda s:np.interp(s,bs_,be)
O_LA,O_LO=22.707,120.318;OKX=111320*math.cos(math.radians(O_LA))
O2N=lambda x,z:P(O_LO+x/OKX,O_LA-z/110800)

import pickle
if SL>415000:   # 原和路平交道：地圖上路跟鐵路沒有共用節點，補一個
    _c=next(P(e['lon'],e['lat']) for e in ALL if e['type']=='node' and T(e).get('name')=='原和路');_g=[tuple(q) for q in G[314876471]];_l=LineString(_g);_t=_l.project(Point(_c));_a=0
    for _i in range(len(_g)-1):
        _a+=math.dist(_g[_i],_g[_i+1])
        if _a>_t:G[314876471]=_g[:_i+1]+[tuple(_c)]+_g[_i+1:];break
if SL>440000:W[990134948]['tags']['lanes']='2'
if SL>440000:   # 第 17 批：富源後第 2 座平交道，地圖只有節點沒有路，照衛星照補一條
    _c=next(P(e['lon'],e['lat']) for e in ALL if e.get('id')==10920186348);_s0=SI(_c)
    G[-1750]=[off(PRM(_s0+24),-34),off(PRM(_s0+5),-9),tuple(_c),off(PRM(_s0-5),9),off(PRM(_s0-10),20)];W[-1750]=dict(type='way',id=-1750,tags=dict(highway='service'));road.append(-1750)
RL=[]
for i,e in rails.items():
    t=T(e)
    if t.get('gauge') not in('1067','1435',None) or t.get('railway')!='rail':continue
    RL.append(dict(i=i,p=G[i],hs=i in hsr,h=[round(eh.get(key(p),0),2) for p in G[i]] if i in hsr else None,main=i in set(d['i1'])|set(d['i2']),e=t.get('electrified')!='no',tun=t.get('tunnel') not in(None,'no','building_passage'),sv=t.get('service','')))
RDS=[]
for i in road:
    t=T(W[i])
    if '下淡水' in t.get('name',''):continue
    H=[round(er.get(key(p),0),2) if i in MJ else 0 for p in G[i]];w=hw[t['highway']]
    try:w=max(w if t['highway'] in('residential','service') else 4,num(t['lanes'])*3.3+1)
    except:
        if t.get('oneway')=='yes' and t['highway'] in('tertiary','secondary'):w=7
    RDS.append(dict(i=i,p=G[i],h=H if max(H)>.1 else None,w=round(w,1),k={'motorway':2,'trunk':2,'primary':2,'secondary':2,'tertiary':1}.get(t['highway'].replace('_link',''),0),hw=t['highway'],one=t.get('oneway')=='yes',br=bool(t.get('bridge')),n=t.get('name','')))
LU=[]
for i,e in W.items():
    t=T(e);l=G[i]
    if len(l)<4 or not any(k in t for k in('landuse','natural','leisure','amenity')) or 'building' in t or t.get('natural')=='water' or t.get('natural') in('tree_row','coastline','cliff'):continue
    p=Polygon(l).buffer(0)
    if p.geom_type in('Polygon','MultiPolygon') and p.area>60:LU.append((t.get('landuse') or t.get('natural') or t.get('leisure') or 'am:'+t['amenity'],p))
PT=dict(tree=[P(e['lon'],e['lat']) for e in ALL if e['type']=='node' and T(e).get('natural')=='tree'],tower=[(e['id'],P(e['lon'],e['lat'])) for e in ALL if e['type']=='node' and T(e).get('power')=='tower'],row=[G[i] for i,e in W.items() if T(e).get('natural')=='tree_row'],line=[(e.get('nodes'),G[i]) for i,e in W.items() if T(e).get('power')=='line'],wall=[G[i] for i,e in W.items() if T(e).get('barrier') in('wall','fence') and len(G[i])>1],stream=[G[i] for i,e in W.items() if T(e).get('waterway') in('ditch','canal','stream') and T(e).get('tunnel') is None and len(G[i])>1])
# 第 19 批：左股照衛星圖移動過，平交道節點跟著移到鐵軌上
if SL>500000:
    _lc=[key(P(e['lon'],e['lat'])) for e in ALL if e['type']=='node' and T(e).get('railway')=='level_crossing'];_nk={};_r0={r_['i']:{key(z) for z in r_['p']} for r_ in RDS}
    for k in _lc:
        q_=Point(k)
        if LS.distance(q_)>13 and LN.distance(q_)>13:continue
        s_=SI(q_)
        if s_<489150:continue
        for r_ in RDS:
            ks=[key(z) for z in r_['p']]
            if k in ks:
                o_=(lambda f:(k[0]-f[0])*-f[3]+(k[1]-f[1])*f[2])(frame(PRM(s_)));n_=Noff(PRM(s_));t_=0 if abs(o_)<=abs(o_-n_) or n_<1 else n_
                if s_>523100:   # 南澳：左股照衛星圖移了 3.5 公尺，兩個節點都比較靠右股 → 比較左邊的那個給左股
                    f_=frame(PRM(s_));oo_=[(z[0]-f_[0])*-f_[3]+(z[1]-f_[1])*f_[2] for z in _lc if (z in ks or s_>580400 and z in _r0[r_['i']]) and abs((z[0]-f_[0])*f_[2]+(z[1]-f_[1])*f_[3])<40]
                    if len(oo_)>1:t_=0 if o_<=min(oo_)+.01 else n_
                w_=off(PRM(s_),t_);r_['p']=[w_ if key(z)==k else z for z in r_['p']];_nk[key(w_)]=k
    print('平交道節點移到鐵軌上',len(_nk))
else:_nk={}
# 平交道
pk={key(p):k for k,p in enumerate(p1)};LX=[]
nm={}
for e in ALL:
    if e['type']=='node' and T(e).get('railway')=='level_crossing':nm[key(P(e['lon'],e['lat']))]=T(e).get('name','')
for k_,v_ in _nk.items():nm[k_]=nm.get(v_,'')
for r in RDS:
    if r['i'] in(990134948,210400425):r['h']=None   # 210400425＝新興路：平交道那段在地面
    if r['h'] and max(r['h'])>2 and r['i']!=990134948:continue
    for k in map(key,r['p']):
        if k in nm and (k in pk or LS.distance(Point(k))<.8):LX.append((round(LS.project(Point(k)),1),nm[k],r['i'],r['w'],k));break
LX.sort();print('平交道',len(LX),[(a,b) for a,b,*_ in LX][:12])
lxp={}
for a in LX:
    if not any(abs(a[0]-b)<14 for b in lxp):lxp[a[0]]=a
BED=[]
for a,b in BEDR:
    l=[off(s,o) for s in np.arange(a,b+1,20) for o in(0,)];cov=np.mean([any(WG[k].contains(Point(q)) for k in wt.query(Point(q))) for q in l]);wd=650 if b-a>250 else 420
    print('河床',round(a),round(b),round(cov,2))
    if b-a>120 or cov<.3:BED.append(Polygon([off(a+2,-wd),off(a+2,wd),off(b-2,wd),off(b-2,-wd)]).buffer(0))
pickle.dump(dict(BED=BED,S=S,N=N,No=No,st5=st5,Hh=Hh,be=be,bs_=bs_,STN=STN,BB=BB,SB=SB,WG=WG,RL=RL,RDS=RDS,LU=LU,PT=PT,LX=list(lxp.values()),TL=TL,SL=SL),open('state.pkl','wb'))
print('ok',len(lxp))
