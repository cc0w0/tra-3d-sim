import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 第 23～25 批（貢寮→八堵→南港→樹林調車場）設定檔產生器：地基用。股道、月台、橋、隧道取 OpenStreetMap，軌面高由高程推估；還沒逐站照影片核對
# 輸入：ns.json、p25.json、X/r25_*.json（鐵道圖資）。輸出：b25cfg.json（b25cfg／b26cfg／b27cfg.py 讀它）、rp25～27.json
import json,math,sys,numpy as np
sys.path.insert(0,R3D+'/M');import route;P=route.P
from shapely.geometry import LineString,Point,Polygon,box
from scipy.ndimage import gaussian_filter1d as gf,median_filter
ns=json.load(open(R3D+'/M/ns.json'));J=json.load(open(R3D+'/M/p25.json'));p=np.array(ns['p1']);c=np.r_[0,np.hypot(*np.diff(p,axis=0).T).cumsum()]
i0=int(np.searchsorted(c,612000));l=LineString(p[i0:]);C0=float(c[i0]);END=float(c[-1])
W={}
for f in('r25_a','r25_b','r25_c','r24'):
    for e in json.load(open(f'{R3D}/X/{f}.json'))['elements']:W.setdefault((e['type'],e['id']),e)
T=lambda e:e.get('tags') or {}
geo=lambda e:[P(q['lon'],q['lat']) for q in e['geometry']]
pj=lambda q:C0+l.project(Point(q))
def fr(s):a=l.interpolate(max(0,s-C0-4));b=l.interpolate(min(l.length,s-C0+4));q=l.interpolate(s-C0);d=math.dist((a.x,a.y),(b.x,b.y));return q.x,q.y,(b.x-a.x)/d,(b.y-a.y)/d
def so(q):s=pj(q);x,z,dx,dz=fr(min(max(s,C0+5),END-5));return s,(q[0]-x)*-dz+(q[1]-z)*dx
w21=json.load(open(R3D+'/M/w21.json'));NO=lambda s:float(np.interp(s,*w21))
ST0=ns_end=float(np.hypot(*np.diff(np.array(json.load(open(R3D+'/M/ns24.json'))['p1']),axis=0).T).sum())-250
B1=ST0;SPLT=[]
for n_ in('八堵','南港'):
    e=next(e for (t,_),e in W.items() if t=='node' and T(e).get('name')==n_ and T(e).get('railway')=='station' and T(e).get('station')!='subway' and l.distance(Point(P(e['lon'],e['lat'])))<120);SPLT.append(pj(P(e['lon'],e['lat']))+600)
CUT=[ST0]+SPLT+[END];print('分批',[round(v) for v in CUT])
def spans(ids,f):   # 路徑上符合條件的里程段
    o=[]
    for i in dict.fromkeys(ids):
        e=W.get(('way',i))
        if e is None or not f(T(e)):continue
        g=geo(e);a,b=sorted((pj(g[0]),pj(g[-1])));nm=T(e).get('tunnel:name') or T(e).get('bridge:name') or T(e).get('name') or '';o.append([a,b,nm])
    o.sort();r=[]
    for a,b,n in o:
        if r and a-r[-1][1]<3:r[-1][1]=max(b,r[-1][1]);r[-1][2]=r[-1][2] if len(r[-1][2])>=len(n) and '隧道' in r[-1][2] else n
        else:r.append([a,b,n])
    return r
isT=lambda t:t.get('tunnel') not in(None,'no','building_passage');isB=lambda t:t.get('bridge') not in(None,'no') and not isT(t)
TS,TN=spans(J['li'],isT),spans(J['ri'],isT);BS,BN=spans(J['li'],isB),spans(J['ri'],isB)
# 217 次 1:43:39.8、1:43:43.7 的洞額，按逆行順序。原圖資第一洞誤標龍鎮，第二洞漏名。
for spans_ in (TS,TN):
    ganping,longzhen = [r for r in spans_ if 660060 < r[0] < 660320]
    ganping[2],longzhen[2] = '柑坪隧道','龍鎮隧道'
nmT=lambda n:n.split('（')[0] if '隧道' in n else ''
K=dict(np=1,rim=1,W=5,T=8.5)
UG=[r for r in TS if r[1]-r[0]>12000];ug=lambda s:any(a<=s<=b for a,b,_ in UG);print('地下段',[[round(a),round(b)] for a,b,_ in UG])
tun=lambda R:[(round(a,1),round(b,1),'bore','臺北地下段' if b-a>12000 else nmT(n),20,K) for a,b,n in R if b-a>12]
# 軌面高：地面 → 橋、隧道內插 → 限坡度
import el
ss=np.arange(642000.,END,25.);fx=[fr(s) for s in ss];X=np.array([[x-dz*o,z+dx*o] for x,z,dx,dz in fx for o in(-14,0,8,22)]);g=np.median(el.smp(el.Z14,X[:,0],X[:,1]).reshape(-1,4),1);g=median_filter(g,9)
old=json.load(open(R3D+'/M/rp24.json'));h=g+.6;wt=np.ones(len(ss))
for a,b,_ in TS:
    if b-a<12000:wt[(ss>a-60)&(ss<b+60)]=0
for a,b,_ in BS+[r for r in BN]:wt[(ss>a-40)&(ss<b+40)]=0
VIA=spans(J['li'],lambda t:t.get('bridge')=='viaduct' or (t.get('bridge') and str(t.get('layer'))=='3'))
for a,b,_ in VIA:
    if b-a>400:m=(ss>a+150)&(ss<b-150);h[m]=g[m]+9;wt[m]=.6
for a,b,_ in UG:
    m=(ss>a-25)&(ss<b+25);h[m]=gf(g,30)[m]-13;wt[m]=1;e_=(np.abs(ss-a)<700)|(np.abs(ss-b)<700);wt[e_]=.02;q=(np.abs(ss-a)<30)|(np.abs(ss-b)<30);h[q]=gf(g,20)[q]-6.5;wt[q]=3
m=ss<old[-1][0]-150;h[m]=np.interp(ss[m],*zip(*old));wt[m]=50
for n_ in range(len(ss)):pass
import scipy.sparse as sp,scipy.sparse.linalg as sl
n=len(ss);D2=sp.diags([1.,-2.,1.],[0,1,2],shape=(n-2,n));D1=sp.diags([-1.,1.],[0,1],shape=(n-1,n));gmx=.0155*25;v=np.zeros(n-1);y=h.copy();A0=sp.diags(wt+1e-4)+900*(D2.T@D2)
pen=np.zeros(n-1)
for it in range(60):
    y=sl.spsolve((A0+D1.T@sp.diags(pen)@D1).tocsc(),wt*h+1e-4*h+D1.T@(pen*v));d=np.diff(y);bad=np.abs(d)>gmx*1.001
    if not bad.any():break
    pen=np.where(bad,np.maximum(pen,2)*1.8,pen);v=np.where(bad,np.sign(d)*gmx*.97,v)
print('最大坡度',round(float(np.abs(np.diff(y)).max()/25*1000),1),'‰ 在',int(ss[np.abs(np.diff(y)).argmax()]),'軌面',round(float(y.min()),1),round(float(y.max()),1))
R_=lambda s:float(np.interp(s,ss,y));G_=lambda s:float(np.interp(s,ss,g))
# 橋下深
def brd(R):
    o=[]
    for a,b,_ in R:
        if b-a<6 or ug((a+b)/2):continue
        q=np.linspace(a,b,max(3,int((b-a)/12)));d=np.percentile([R_(s)-G_(s) for s in q],80);o.append((round(a,1),round(b,1),round(float(np.clip(d,3.2 if b-a<40 else 5,16)),1)))
    return o
BRs,BRn=brd(BS),brd(BN);BR=[];
for a,b,d in sorted(BRs+[r for r in BRn if NO((r[0]+r[1])/2)<=12]):   # 左右股橋併成一座
    if BR and a<BR[-1][1]+2:BR[-1]=(BR[-1][0],max(b,BR[-1][1]),max(d,BR[-1][2]))
    else:BR.append((a,b,d))
TUN=tun(TS);TUNN=tun(TN);BRN=BRn
inT=lambda s:any(a<=s<=b for a,b,*_ in TUN)
# 側線、渡線
main=set(J['li'])|set(J['ri']);L=[];X=[]
for (t,i),e in W.items():
    tg=T(e)
    if t!='way' or i in main or tg.get('railway')!='rail' or tg.get('gauge')!='1067' or 'geometry' not in e:continue
    q=geo(e)
    while len(q)>2:   # 圖資有亂跳的節點（跳出去又折回來），拿掉
        d_=np.diff(np.array(q),axis=0);b_=[k+1 for k in range(len(d_)-1) if d_[k]@d_[k+1]<0 and min(np.hypot(*d_[k]),np.hypot(*d_[k+1]))>5]
        if not b_:break
        k=max(b_,key=lambda k:np.hypot(*d_[k-1])+np.hypot(*d_[k])-np.hypot(*(np.array(q[k+1])-np.array(q[k-1]))));print('拿掉亂跳節點',i,k);q=q[:k]+q[k+1:]
    ln=LineString(q);dm=min(l.distance(Point(z)) for z in q)
    if dm>300 or ln.length<1.5:continue   # 小涵洞上的短軌（9 公尺左右）也要留，不然側線會斷
    if tg.get('usage')!='main' and not isT(tg) and dm>40:continue   # 這種 line.py 會自己留
    k=max(2,int(ln.length//9)+1);S=[so((z.x,z.y)) for z in(ln.interpolate(v,normalized=True) for v in np.linspace(0,1,k))]
    if S[0][0]>S[-1][0]:S=S[::-1]
    if S[0][0]<CUT[0] or S[-1][0]>END-8:continue
    r=[S[0]]
    for s,o in S[1:]:
        if s>r[-1][0]+1 and abs(o)<60:r.append((s,o))
    if len(r)<2 or r[-1][0]-r[0][0]<1.5 or abs(r[0][1])>60:continue
    a,b=r[0],r[-1];na,nb=NO(a[0]),NO(b[0])
    if ln.length<140 and ((abs(a[1])<1 and abs(b[1]-nb)<1.2) or (abs(b[1])<1 and abs(a[1]-na)<1.2)):
        X.append((round(a[0]),round(b[0])) if abs(b[1])<1 else (round(b[0]),round(a[0])));continue
    f=[abs(o)<1.4 or abs(o-NO(s))<1.4 for s,o in r]
    if np.mean(f)>.8:continue   # 跟正線重疊
    L.append([(round(s,1),round(o,2)) for s,o in r])
# 小涵洞上的短軌太短會被後面略過，併進端點相同的鄰段
for r in [r for r in L if r[-1][0]-r[0][0]<12]:
    for q in L:
        if q is r:continue
        if abs(q[-1][0]-r[0][0])<.2 and abs(q[-1][1]-r[0][1])<.2:q+=r[1:];L.remove(r);break
        if abs(q[0][0]-r[-1][0])<.2 and abs(q[0][1]-r[-1][1])<.2:q[:0]=r[:-1];L.remove(r);break
# 同一股被圖資拆成好幾段的併成一條，平滑時接頭才不會有折角。三條以上交會的（道岔）不併
def _same(u,v):return abs(u[0]-v[0])<.25 and abs(u[1]-v[1])<.25
_go=True
while _go:
    _go=False
    for q in L:
        n_=[r for r in L if r is not q and _same(q[-1],r[0])]
        if len(n_)==1 and not any(r is not q and r is not n_[0] and (_same(r[0],q[-1]) or _same(r[-1],q[-1])) for r in L):
            q+=n_[0][1:];L.remove(n_[0]);_go=True;break
L.sort(key=lambda r:r[0][0])
# 車站、月台
NM=['雙溪','牡丹','三貂嶺','猴硐','瑞芳','四腳亭','暖暖','八堵','七堵','百福','五堵','汐止','汐科','南港','松山','臺北','萬華','板橋','浮洲','樹林','南樹林'];ST={}
for (t,i),e in W.items():
    n_=T(e).get('name','').replace('台北','臺北').replace('台','臺') if t=='node' else ''
    if n_ in NM and T(e).get('railway') in('station','halt') and T(e).get('station')!='subway' and T(e).get('subway')!='yes':
        q=P(e['lon'],e['lat']);D=l.distance(Point(q))
        if D<150 and D<ST.get(n_,(9e9,))[0]:ST[n_]=(D,round(pj(q)),T(e).get('ref'))
print('車站',len(ST),'缺',[n for n in NM if n not in ST],{k:v[1:] for k,v in ST.items()})
PL={};seen=[]
for (t,i),e in W.items():
    tg=T(e)
    if t!='way' or 'geometry' not in e or not(tg.get('railway')=='platform' or tg.get('public_transport')=='platform') or 'yes' in(tg.get('subway'),tg.get('bus'),tg.get('light_rail')) or tg.get('highway'):continue
    q=geo(e);d=LineString(q).length
    if d<120 or l.distance(LineString(q))>60:continue
    if not(len(q)>3 and math.dist(q[0],q[-1])<.5):q=list(LineString(q).buffer(2.4,cap_style=2).exterior.coords)
    ln=LineString(q);S=[so((z.x,z.y)) for z in(ln.interpolate(v,normalized=True) for v in np.linspace(0,1,160))];a,b=min(s for s,_ in S),max(s for s,_ in S)
    if not 90<b-a<460:continue
    n_=min(ST,key=lambda k:abs(ST[k][1]-(a+b)/2))
    if abs(ST[n_][1]-(a+b)/2)>330:continue
    m=[(s,o) for s,o in S if a+25<s<b-25];mid=np.median([o for _,o in m]);le=float(np.median([o for _,o in m if o<mid]));ri=float(np.median([o for _,o in m if o>=mid]));w=NO((a+b)/2)
    if ri-le<1.5 or ri-le>20:continue
    if any(n_==u and min(ri,z)-max(le,x)>.5*min(ri-le,z-x) for u,x,z in seen) or le<-29 or le>32:continue   # 重疊、高鐵、捷運的不要
    seen.append((n_,le,ri))
    if abs(ri+1.6)<1.8:ri='S'
    elif le>.6 and le<3 and abs(ri-w+1.62)<1.8 and w>5:le,ri=1.6,'N'
    elif abs(le-w-1.62)<1.6:le=w+1.62
    poly=Polygon(q).buffer(0);E=[]   # 每 15 公尺量一次兩緣，靠正線的那緣貼到 1.6 公尺
    for s in np.r_[np.arange(a+3,b-3,15.),b-3]:
        x,z,dx,dz=fr(s);g_=LineString([(x+dz*45,z-dx*45),(x-dz*45,z+dx*45)]).intersection(poly)
        if g_.is_empty:continue
        v=[(p_[0]-x)*-dz+(p_[1]-z)*dx for h_ in(g_.geoms if hasattr(g_,'geoms') else [g_]) for p_ in h_.coords];u,v_=min(v),max(v);c=(u+v_)/2;n=NO(s)
        for t in(0.,n):
            if c>t and u<t+2.9:u=t+1.6
            if c<t and v_>t-2.9:v_=t-1.6
        if v_-u>1.2:E.append((round(float(s),1),round(float(u),2),round(float(v_),2)))
    if len(E)<5:continue
    PL.setdefault(n_,[]).append((round(a,1),round(b,1),[(s,u) for s,u,_ in E],[(s,v) for s,_,v in E]))
# 217 影片量到的月台起迄（圖資太短或位置偏）：站、第幾座、起、迄、延長段寬度（None＝沿用原寬）
for n_,j,a,b,w in(('暖暖',0,668331,668564,None),('暖暖',1,668399,668623,None),('三貂嶺',1,654172,654371,2.4),('八堵',0,670070,670371,None),('八堵',1,670025,670372,None),('牡丹',1,650530,650748,None),('牡丹',0,650535,650798,None)):
    a0,b0,l,r=PL[n_][j]
    def cut(q):
        q=[p for p in q if a+2<p[0]<b-2];return [(a+3,q[0][1])]+q+[(b-3,q[-1][1])]
    l,r=cut(l),cut(r)
    if w:l=[p for p in l if p[0]<654312]+[(b-3,6.45)];r=[p for p in r if p[0]<654300]+[(654326,6.45+w),(b-3,6.45+w)]
    PL[n_][j]=(float(a),float(b),l,r)
# 圖資月台在彎道上畫太直、離軌道 3～6 公尺的：靠軌道那側補到 1.6 公尺（站、第幾座、哪一側、橫距；順行股旁的會被股道淨空切齊）
for n_,j,e_,o_ in(('汐止',0,2,1.6),('板橋',1,3,-1.6),('五堵',0,2,1.6),('樹林',1,2,None)):
    q=list(PL[n_][j]);q[e_]=[(p[0],o_ if o_ is not None else round(float(NO(p[0]))+1.64,2)) for p in q[e_]];PL[n_][j]=tuple(q)
# 月台緣改貼著停靠股：站、第幾座、哪一側（2 左 3 右）、那股（'N'＝順行股；(里程, 橫距)＝那附近的側線）。圖資月台多邊形離股道 2～5 公尺，南港取到的是下層高鐵月台
# 五堵依 217 次影片 1:56:49：逆行股、第一月台 1A／1B、順行股、待避股、第二月台
def trk(k):
    if k=='N':return lambda s:float(NO(s))
    r=min((r for r in L if r[0][0]<=k[0]<=r[-1][0]),key=lambda r:abs(np.interp(k[0],*zip(*r))-k[1]));x,y=zip(*r);assert abs(np.interp(k[0],x,y)-k[1])<1.5,(k,);return lambda s:float(np.interp(s,x,y))
for n_,j,e_,k in(('五堵',0,3,'N'),('五堵',1,2,(678200,18.3)),('南港',0,2,(685600,-12.6)),('南港',1,2,(685600,6.4)),('南港',1,3,'N'),('板橋',0,2,(701900,14.4)),('板橋',0,3,(701900,28.3)),('板橋',1,2,(701900,-15.4))):
    f=trk(k);q=list(PL[n_][j]);q[e_]=[(p[0],round(f(p[0])+(1.64 if e_==2 else -1.64),2)) for p in q[e_]];PL[n_][j]=tuple(q)
q=list(PL['五堵'][1]);q[3]=[(p[0],round(u[1]+5.4,2)) for p,u in zip(q[3],q[2])];PL['五堵'][1]=tuple(q)
for k in NM:print(k,ST.get(k,(0,0))[1],PL.get(k))
PF=[]
for k,q in PL.items():
    a,b=min(v[0] for v in q)-120,max(v[1] for v in q)+120
    if ug((a+b)/2):continue
    o=[y_ for r in L for s,y_ in r if a<s<b];lo=min([0]+[min(o_ for _,o_ in v[2]) for v in q]+[v for v in o if v<0]);hi=max([0]+[max(o_-NO(s_) for s_,o_ in v[3]) for v in q]+[v-NO((a+b)/2) for v in o]);PF.append((round(a),round(b),round(min(45,-lo+5)),round(min(45,hi+5))))
RC=[(round(a),round(min(END,a+500)),-7,11) for a in np.arange(CUT[0],END,500)]
for a,b,x,z in PF:RC.append((a,b,-x-2,z+6))
js=dict(CUT=CUT,TUN=TUN,TUNN=TUNN,BR=BR,BRN=BRN,L=L,X=X,PX=PL,PF=PF,RC=RC,ST={k:v[1] for k,v in ST.items()},RIV=[(a-5,b+5,350,round(R_((a+b)/2)-d*.45,1)) for a,b,d in BR if b-a>70 and any(k in ''.join(n for x,y_,n in BS if a-5<=x<=b) for k in('溪','河')) ])
json.dump(js,open(R3D+'/M/b25cfg.json','w'),ensure_ascii=False)
for b,(a_,b_) in enumerate(zip(CUT,CUT[1:])):json.dump([[int(s),round(float(v),1)] for s,v in zip(ss,y) if s>=(642700 if b==0 else a_) and (s<b_) and int(s)%100==0],open(f'{R3D}/M/rp{25+b}.json','w'))
print('隧道',len(TUN),len(TUNN),'橋',len(BR),len(BRN),'側線',len(L),'渡線',len(X),'月台',sum(map(len,PL.values())),'平地',len(PF))
