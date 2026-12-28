import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
from dp import *
build(179600,183000);build(225000,231000)
N_=A['N'];LN=LineString(N_);NL=LN.length
def ends(i):return sorted((key(G[i][0]),key(G[i][-1])),key=lambda q:so(q)[0])
def show(nm,r):
    c,p,ids=r;u=[]
    for i in ids:
        if not u or u[-1]!=i:u.append(i)
    print(nm,round(c),[(i,*[round(float(x)) for x in so(G[i][len(G[i])//2])]) for i in u])
def sm(p,st=1.0,w=11):
    l=LineString(p);n=int(l.length/st);a=np.array([l.interpolate(k*st).coords[0] for k in range(n+1)]);ker=np.hanning(2*w+3)[1:-1];ker/=ker.sum()
    P_=np.vstack([2*a[0]-a[w:0:-1],a,2*a[-1]-a[-2:-w-2:-1]]);return np.stack([np.convolve(P_[:,j],ker,'valid') for j in(0,1)],1)
def mk(name,k,ids_path,Tsta,dirn,pen=None):
    """ids_path: 沿行進方向的點列；Tsta=(站區 T0,T1) 用投影，其餘弧長"""
    p=sm(ids_path);cum=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(p,axis=0).T))])
    c0=max(0,int(min(so(p[0])[0],so(p[-1])[0])/2)-400);c1=int(max(so(p[0])[0],so(p[-1])[0])/2)+400;arr=(N_ if k=='N' else S);pre=float(np.hypot(*np.diff(arr[:c0+1],axis=0).T).sum());ln=LineString(arr[c0:c1]);prj=lambda q:(NL-pre-ln.project(Point(q))) if k=='N' else pre+ln.project(Point(q))
    # 站區內：離正線不到 0.5 m 視為在正線上
    arr2=[ln.interpolate(ln.project(Point(q))) for q in p];dd=np.array([Point(q).distance(r) for q,r in zip(p,arr2)]);w=np.clip((dd-.45)/.9,0,1);w=w*w*(3-2*w);fx=np.where(dd>1.4)[0];w=np.where((np.arange(len(w))<fx[0])|(np.arange(len(w))>fx[-1]),w,1) if name in('kh2b','kh1a') else np.where(np.arange(len(w))<fx[0],w,1) if name.endswith('in') else np.where(np.arange(len(w))>fx[-1],w,1);p=np.array([[r.x+(q[0]-r.x)*k,r.y+(q[1]-r.y)*k] for q,r,k in zip(p,arr2,w)]);p=sm([tuple(q) for q in p],1.0,9)
    cum=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(p,axis=0).T))])
    # 站區內的 T
    TT=np.full(len(p),np.nan);I=[i for i in range(len(p)) if Tsta[0]<=prj(p[i])<=Tsta[1] and Point(p[i]).distance(ln)<45]
    for i in I:TT[i]=prj(p[i])
    a,b=I[0],I[-1]
    for i in range(b+1,len(p)):TT[i]=TT[b]+cum[i]-cum[b]
    for i in range(a-1,-1,-1):TT[i]=TT[a]-(cum[a]-cum[i])
    TT=np.maximum.accumulate(TT);t0=math.ceil(TT[0]/2)*2;t1=math.floor(TT[-1]/2)*2;t=np.arange(t0,t1+1,2.0)
    x=np.interp(t,TT,p[:,0]);z=np.interp(t,TT,p[:,1]);c0=max(0,int(min(so(p[0])[0],so(p[-1])[0])/2)-400);lw=LineString(S[c0:c0+3500]);s=np.array([c0*2+lw.project(Point(a_,b_)) for a_,b_ in zip(x[::10],z[::10])])
    d=[float(Point(a_,b_).distance(ln)) for a_,b_ in zip(x,z)];h=np.degrees(np.abs(np.diff(np.unwrap(np.arctan2(np.diff(z),np.diff(x))))))
    print(name,'T',t0,t1,'最大轉折/2m',round(float(h.max()),2),'與正線距離 起迄',round(d[0],2),round(d[-1],2),'分出處',[int(t[i]) for i in range(1,len(t)) if (d[i]>.4)!=(d[i-1]>.4)])
    q=lambda v:[int(c) for c in np.diff(np.round(np.asarray(v)*50).astype(int),prepend=0)]
    return dict(k=k,T0=int(t0),x=q(x),z=q(z),s=[int(round(v)) for v in s])
R={}
G_=lambda i:key(G[i][len(G[i])//2])
sh=ends(710709301)
m=ends(520359979);r1=path(near(off(225700,0)),m[1]);r2=path(G_(520359979),sh[1]);r=(r1[0]+r2[0],r1[1]+r2[1][r2[1].index(m[1])+1:],r1[2]+r2[2]);show('潮州入庫',r);R['czin']=mk('czin','S',r[1],(225700,226700),1)
r=path(sh[1],ends(520359978)[0],{227649755:3,520359979:3});show('潮州出庫',r);R['czout']=mk('czout','N',r[1],(NL-226760,NL-225700),1)
y=501184839
r=path(near(off(182400,4.1)),ends(y)[0],{501184835:1});show('機九入',r);R['j9in']=mk('j9in','N',r[1],(NL-182460,NL-181700),1)
r=path(ends(y)[0],near(off(182600,0)),{595516451:4});show('機九出',r);R['j9out']=mk('j9out','S',r[1],(181640,182600),1)
# 高雄 2B 拐股（順行）：貼著第二月台外側走，月台範圍內軌道中心＝月台邊＋1.62 m
import copy
_t=json.load(open((R3D+'/M/kh79.json')));_o=_t['o'];_pl=[p for p in _t['plat'] if len(p['p'])>150 and so((p['p'][0][0]+_o[0],p['p'][0][1]+_o[1]))[1]>4 and so((p['p'][0][0]+_o[0],p['p'][0][1]+_o[1]))[0]<191000][0]['p']
_e=sorted(so((a+_o[0],b+_o[1])) for a,b in _pl);_e=[(s,o) for s,o in _e if o>10]
_r=[so((a+_o[0],b+_o[1])) for a,b in json.load(open((R3D+'/M/kh79.json')))['R'][0]['p']]
es=np.array([e[0] for e in _e]);eo=np.array([e[1] for e in _e]);rs=np.array([e[0] for e in _r]);ro=np.array([e[1] for e in _r]);i_=np.argsort(rs);rs=rs[i_];ro=ro[i_]
sg=np.arange(190200,190900,2.0);no=np.interp(sg,np.arange(len(No))*2.0 if len(No)==len(S) else st5,No)
o_=np.where((sg>=es[0])&(sg<=es[-1]),np.interp(sg,es,eo)+1.62,np.interp(sg,rs,ro))
o_=np.where(sg<rs[0],no,np.where(sg>rs[-1],no,np.maximum(o_,no)))
def _sm(v,w):
    k=np.hanning(2*w+3)[1:-1];k/=k.sum();return np.convolve(np.pad(v,w,mode='edge'),k,'valid')
o_=_sm(o_,16);m_=(sg>=es[0]-6)&(sg<=es[-1]+10);ex=np.interp(sg,es,eo)+1.62
from scipy.ndimage import maximum_filter1d
ex=maximum_filter1d(ex,5)+.5*np.clip((sg-190690)/15,0,1)+.12*(sg<190450)+.55*np.clip((sg-190716)/14,0,1)
for _ in range(40):o_=np.where(m_,np.maximum(o_,ex),o_);o_=_sm(o_,5)
print('離月台邊',round(float((o_-np.interp(sg,es,eo))[m_].min()),2),round(float((o_-np.interp(sg,es,eo))[m_].max()),2))
pk=[off(s,o) for s,o in zip(sg,o_)]
nn=[tuple(p) for p in N_];ia=min(range(len(nn)),key=lambda i:math.dist(nn[i],off(191000,np.interp(191000,sg,no))));ib=min(range(len(nn)),key=lambda i:math.dist(nn[i],off(190060,np.interp(190060,sg,no))))
_seg=nn[min(ia,ib):max(ia,ib)+1]
if so(_seg[0])[0]<so(_seg[-1])[0]:_seg=_seg[::-1]
A_=[p for p in _seg if so(p)[0]>sg[-1]+2];B_=[p for p in _seg if so(p)[0]<sg[0]-2]
R['kh2b']=mk('kh2b','N',A_+pk[::-1]+B_,(-1e9,1e9),1)
_t['R'][0]['p']=[[round(a-_o[0],2),round(b-_o[1],2)] for (a,b),s,d in list(zip(pk,sg,o_-no))[::3] if d>1.0];_t['R'][0]['h']=[-12.5]*len(_t['R'][0]['p']);_t['kh']=1
# 高雄 1A 拐股（逆行）：貼著第一月台外側走
_pl1=[p for p in _t['plat'] if len(p['p'])>150 and 190300<so((p['p'][0][0]+_o[0],p['p'][0][1]+_o[1]))[0]<191000 and so((p['p'][0][0]+_o[0],p['p'][0][1]+_o[1]))[1]<0][0]['p']
_e1=sorted(so((a+_o[0],b+_o[1])) for a,b in _pl1);_e1=[(s,o) for s,o in _e1 if o<-6]
O1=[(190243,-.4),(190300,-4.2),(190340,-7.6),(190375,-10.6),(190391,-11.1),(190419,-11.8),(190462,-11.7),(190539,-12.7),(190584,-13.4),(190664,-14.1),(190712,-14.1),(190757,-11.8),(190800,-6.8),(190856,-.2)]
e1s=np.array([e[0] for e in _e1]);e1o=np.array([-e[1] for e in _e1]);os_=np.array([q[0] for q in O1]);oo_=np.array([-q[1] for q in O1])
o1=np.where((sg>=e1s[0])&(sg<=e1s[-1]),np.interp(sg,e1s,e1o)+1.76,np.interp(sg,os_,oo_));o1=np.where((sg<os_[0])|(sg>os_[-1]),0,np.maximum(o1,0));o1=_sm(o1,16)
m1=(sg>=e1s[0]-6)&(sg<=e1s[-1]+10);ex1=maximum_filter1d(np.interp(sg,e1s,e1o)+1.76,5)+.55*np.clip((sg-190712)/14,0,1)
for _ in range(40):o1=np.where(m1,np.maximum(o1,ex1),o1);o1=_sm(o1,5)
print('1A 離月台邊',round(float((o1-np.interp(sg,e1s,e1o))[m1].min()),2),round(float((o1-np.interp(sg,e1s,e1o))[m1].max()),2))
pk1=[off(s,-o) for s,o in zip(sg,o1)]
A1=[off(s,0) for s in range(190060,int(sg[0])-1,2)];B1=[off(s,0) for s in range(int(sg[-1])+2,191000,2)]
R['kh1a']=mk('kh1a','S',A1+pk1+B1,(-1e9,1e9),1)
def _rail(pk,d):
    p=[[round(a-_o[0],2),round(b-_o[1],2)] for (a,b),q in list(zip(pk,d))[::3] if q>1.0];return {**{k:v for k,v in _t['R'][0].items() if k not in('p','h')},'p':p,'h':[-12.5]*len(p)}
_t['R'].append(_rail(pk1,o1))
for r_ in _t['R']:r_['e']=1
for i,c in enumerate(_t['sec']):
    s=_t['s'][0]+i*8
    if c and 190150<=s<=190940:c[4]=round(min(c[4],-max(float(np.interp(s+k,sg,o1)) for k in(-8,-4,0,4,8))-2.45),2)
for c in _t['cat']:
    s=so((c[0]+_o[0],c[1]+_o[1]))[0]
    if 190290<s<190815:c[5]=c[5]+[[round(-float(np.interp(s,sg,o1))-1.8,2)],[round(float(np.interp(s,sg,o_)),2)]]
_t['k1']=[[int(s),round(-float(a),2),round(float(b),2)] for s,a,b in list(zip(sg,o1,o_))[70:281:5]]
n9=0
_w=[]
for i,c in enumerate(_t['sec']):
    if not c:_w.append(None);continue
    s=_t['s'][0]+i*8;_w.append(c[5] if s<190150 or s>190940 else max(c[5],max(float(np.interp(s+k,sg,o_)) for k in(-8,-4,0,4,8))+2.45));n9+=_w[-1]!=c[5]
for i,c in enumerate(_t['sec']):
    if c:c[5]=round(_w[i],2)
print('隧道牆外移',n9)
json.dump(_t,open((R3D+'/H/site/t/79.json'),'w'),separators=(',',':'),ensure_ascii=False)
json.dump(R,open((R3D+'/H/ref/alt.json'),'w'),separators=(',',':'));print(os.path.getsize((R3D+'/H/ref/alt.json')),'NL',NL)
