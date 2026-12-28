import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 支線圖磚收尾＋給網頁用的線形
import json,numpy as np,pickle,os
from shapely.geometry import *;from shapely.ops import unary_union
from scipy.spatial import cKDTree
B=(R3D+'/MB/');H=(R3D+'/H/site/t/');D=pickle.load(open(B+'state.pkl','rb'));g=np.load(B+'path.npz')
arc=lambda P:np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]
S,N=np.array(D['S']),np.array(D['N']);cS,cN=arc(S),arc(N)
main=json.load(open(H+'line.json'));i0=next(i for i,s in enumerate(main['st']) if s['n']=='永樂')
def cut(P,c,a,b,off):
    k=np.where((c>=a)&(c<=b))[0][::2];w=np.interp(c[k],[579500,b],[0,1.05]);return dict(x=[round(float(v),3) for v in P[k,0]],z=[round(float(v),3) for v in P[k,1]],c=[round(float(v),2) for v in c[k]+w])
jS,jN=int(g['jS']),int(g['jN'])
# 圖磚用的里程（管線弧長）跟網頁正線的里程一致
A=lambda k:(lambda a:(a,np.r_[0,np.cumsum(np.hypot(*np.diff(a,axis=0).T))]))(np.array(main[k],float).reshape(-1,2).cumsum(0)/50)
def main_c(k):
    a,c=A(k);q=np.array(main['dc'][k]);return a,c+np.interp(np.arange(len(a))/250,np.arange(len(q)),q)
oS=0
for k,P,c,e in(('S',S,cS,580540),('N',N,cN,580440)):
    a,mc=main_c(k);i=np.where((mc>e)&(mc<e+300))[0];t=cKDTree(P[(c>e-50)&(c<e+400)]);d,_=t.query(a[i]);cc=c[(c>e-50)&(c<e+400)][_];print(k,'跟網頁正線差',d.max().round(3),(cc-mc[i]).min().round(2),(cc-mc[i]).max().round(2))
R=dict(S=cut(S,cS,cS[0]+576240,580538,0),N=cut(N,cN,576140,580438,0))
LN=LineString(N[280000:]);n0=cN[280000]
nf=[];s0=main['nf']['s0'];st=80;k0=int(np.ceil((576240-s0)/80));k1=int((580500-s0)//80)
for k in range(k0,k1+1):
    s=s0+80*k;p=np.array([np.interp(s,cS,S[:,j]) for j in(0,1)]);nf.append(round(float(n0+LN.project(Point(p))),1))
print('nf',nf[:3],nf[-2:],main['nf']['n'][k1-1:k1+3],min(np.diff(nf)),max(np.diff(nf)))
R['nf']=[s0+80*k0,nf];R['st']=[dict(n=a['n'],en=a['en'],s=round(a['s'],1),S=[round(v,1) for v in a['S']],N=[round(v,1) for v in a['N']],h=0) for a in D['STN'][:2]]
R['mt']=[[578190,578308,'bore','',22,dict(np=1,bare=1,f0=1,f1=1,br=1)]];R['br']=[[577031,577041]]
t0=json.load(open(B+'t/240.json'));t1=json.load(open(B+'t/241.json'));m1=json.load(open(H+'241.json'))
fr=lambda s:(lambda p,q:(p,(q-p)/np.hypot(*(q-p))))(*[np.array([np.interp(v,cS,S[:,j]) for j in(0,1)]) for v in(s,s+1)])
pt=lambda s,o:(lambda p,d:(p[0]-d[1]*o,p[1]+d[0]*o))(*fr(s))
# 蘇澳站月台
o0=np.array(t0['o']);tr1=1.58
r1a=next(r for r in D['RL'] if r['i']==1033291384);l1a=LineString(r1a['p'])
wid=[(576600,4.95),(576664,4.95),(576664.01,13.2),(576757,13.2),(576757.01,5.9),(576882,5.9)]
ss=sorted(set(list(np.arange(576600,576882.1,6))+[a for a,_ in wid]))
pl=Polygon([pt(s,1.58) for s in ss]+[pt(s,float(np.interp(s,*zip(*wid)))) for s in ss[::-1]]).buffer(0).difference(l1a.buffer(1.58)).difference(LineString(S[(cS>576500)&(cS<577000)]).buffer(1.56))
pl=max(pl.geoms,key=lambda z:z.area) if hasattr(pl,'geoms') else pl;print('蘇澳月台',round(pl.area),'1A 端',l1a.length)
loc=lambda q,o:[round(float(q[0]-o[0]),2),round(float(q[1]-o[1]),2)]
t0['plat']=[dict(p=[loc(q,o0) for q in list(pl.simplify(.05).exterior.coords)[:-1]],h=0)];t0['tact']=[];t0['edge']=[];c=[]
for s in np.arange(576602,576881,4):
    p,d=fr(s);nx,nz=-d[1],d[0];y=LineString([p,(p[0]+nx*30,p[1]+nz*30)]).intersection(pl);o=[(u-p[0])*nx+(v-p[1])*nz for u,v in y.coords];c.append(loc(p,o0)+[round(float(nx),3),round(float(nz),3),round(min(o),2),round(max(o),2)])
t0['can']=[dict(st=i0,c=c,h=0,cov=0)]
R['st'][0]['S']=[576600,576882]
# 蘇澳新月台等：用正線那一塊的
dx=np.array(m1['o'])-np.array(t1['o']);sh=lambda p:[round(p[0]+float(dx[0]),2),round(p[1]+float(dx[1]),2)]
for k in('plat','tact','edge'):t1[k]=[dict(q,p=[sh(p) for p in q['p']]) for q in m1[k]]
t1['can']=[dict(q,c=[sh(p)+p[2:] for p in q['c']]) for q in m1['can']];t1['scol']=[sh(p) for p in m1['scol']];t1['SB']=[dict(q,p=[sh(p) for p in q['p']]) for q in m1['SB']]
# 樹：站場、擋土牆、軌道旁清掉
tr=cKDTree(S);tg=np.gradient(S,axis=0);tg/=np.hypot(*tg.T)[:,None];NO=lambda s:np.interp(s,D['st5'],D['No'])
def lat(X):
    d,i=tr.query(X);w=X-S[i];return cS[i]+(w*tg[i]).sum(1),w[:,0]*-tg[i,1]+w[:,1]*tg[i,0]
RC=[(576300,577060,-46,15),(577060,577560,-31,9),(577560,578190,-26,8),(578180,578320,-60,60),(578310,578540,-9,9),(578540,579070,-26,9),(579070,579340,-6.5,9),(579340,579460,-22,12),(579460,580800,-46,46)]
WAT=unary_union([p for p in D['WG'] if p.area<1e8])
for t in(t0,t1):
    T=t['mt']['T'];X=np.array([q[:2] for q in T],float)+t['o'];s,o=lat(X);n=NO(s);b=np.zeros(len(T),bool)
    for a,e,l,r in RC:b|=(s>=a)&(s<e)&(o>l)&(o<n+r)
    b|=(s>578560)&(s<579335)&(o>4)&(o<130);b|=(s>579335)&(s<579800)&(o>4)&(o<24)
    t['mt']['T']=[q for q,v in zip(T,b) if not v];print('樹',len(T),'→',len(t['mt']['T']))
    f=t['mt'].get('fd',[]);X=np.array([q[1:3] for q in f],float).reshape(-1,2)+t['o'];s,o=lat(X);k=((o>8)&(o<150)&(((s>578895)&(s<579080))|((s>579158)&(s<579325))))&(np.abs(o)<150);t['mt']['fd']=[(['paddy']+q[1:] if abs(o_)<150 else q) for q,v,o_ in zip(f,k,o) if v];print('田',len(f),len(t['mt']['fd']))
    # 房屋：軌道旁、路上、照片另外畫的位置
    for key in('B','H'):
        L=[]
        for q in t['mt'][key]:
            p=q['p'] if key=='B' else [[q[i],q[i+1]] for i in(0,2,4,6)];P=Polygon(np.array(p)+t['o']);s,o=lat(np.array([P.centroid.coords[0]]));s,o=s[0],o[0]
            if any(a<s<e and l<o<r for a,e,l,r in((576570,576665,12,26),(576690,576757,8,17),(577100,577200,-116,-60),(578610,578640,10,24),(579410,579460,-20,-6),(576300,577030,-46,6))):continue
            if key=='H' and abs(o)<26:continue
            if key=='B' and abs(o)<24 and s<579400:q=dict(q,h=min(q['h'],4.6 if q['k']=='shed' else 7.3))
            L.append(q)
        print(key,len(t['mt'][key]),len(L));t['mt'][key]=L
t0['XG']=[q for q in t0['XG'] if q['s']>576900]
# 平交道：右股里程照實際線形
for t in(t0,t1):
    for q in t['XG']:
        p_,d_=fr(q['s']);q['p']=loc(p_,t['o']);g_=np.array(q['d']);l=LineString([p_-g_*12,p_+g_*12]);v=[0.]
        for L_ in[LN]+[LineString(r['p']) for r in D['RL'] if not r['hs']]:
            y=L_.intersection(l)
            for u in(y.geoms if hasattr(y,'geoms') else [y]):
                if u.geom_type=='Point':v.append(round(float((np.array(u.coords[0])-p_)@g_),2))
        v=sorted(v);w_=[v[0]]
        for a_ in v[1:]:
            if a_-w_[-1]>1.2:w_.append(a_)
        q['t']=w_;q['sn']=round(float(n0+LN.project(Point(p_))),1);print('平交道',q)
R['xr']=[[q['s'],q['sn']] for t in(t0,t1) for q in t['XG']];print(R['xr'],R['st'])
json.dump(t0,open(H+'s240.json','w'),ensure_ascii=False,separators=(',',':'));json.dump(t1,open(H+'s241.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(R,open((R3D+'/H/ref/r3br.json'),'w'),ensure_ascii=False,separators=(',',':'));print(os.path.getsize((R3D+'/H/ref/r3br.json'))//1000,'KB')
