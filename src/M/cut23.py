import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 工地、站場、新橋墩旁的樹清掉（照衛星圖）
import json,numpy as np
from scipy.spatial import cKDTree
l=json.load(open((R3D+'/H/site/t/line.json')));P=np.array(l['S']).reshape(-1,2).cumsum(0)/50.;c=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(P,axis=0).T))])
o=l['dc']['S'][-1];c=c+o;m=c>580000;P=P[m];c=c[m];d=np.gradient(P,axis=0);d/=np.hypot(*d.T)[:,None];tr=cKDTree(P)
from t23 import Ar
RC=[(Ar(a),Ar(b),l,r) for a,b,l,r in [(580400, 580760, -15, 17), (580760, 581440, -24, 26), (581440, 582040, -7, 17), (582040, 582640, -7, 12), (582640, 585020, -8, 11), (585020, 585640, -26, 30), (585640, 585740, -10, 12), (585740, 586300, -8, 11), (586300, 589640, -7, 10), (589640, 590440, -16, 34), (590440, 591760, -8, 10), (591760, 592280, -14, 15), (592280, 593090, -9, 11), (593090, 593700, -17, 17), (593700, 598420, -7, 11), (598420, 598800, -12, 16), (598800, 599560, -18, 52), (599560, 600240, -10, 22), (600240, 602520, -7, 12), (602520, 603000, -14, 16), (603000, 607180, -7, 11), (607180, 607760, -18, 30), (607760, 611200, -7, 11), (611200, 611540, -12, 14), (611540, 613330, -7, 10), (613330, 613980, -28, 18), (613980, 614440, -9, 10)]]
n=0
for i in range(241,257):
    f=f'{R3D}/H/site/t/{i}.json';t=json.load(open(f));O=t['o'];T=t['mt']['T']
    if t['mt'].get('fd'):   # 推估的農田：離軌道 150 公尺內拿掉
        Fd=t['mt']['fd'];X_=np.array([q[1:3] for q in Fd])+O;t['mt']['fd']=[q for q,v in zip(Fd,tr.query(X_)[0]) if v>150]
    if not T:continue
    X=np.array([q[:2] for q in T])+O;D,k=tr.query(X);w=X-P[k];s=c[k]+(w*d[k]).sum(1);a=w[:,0]*-d[k,1]+w[:,1]*d[k,0];b=np.zeros(len(T),bool)
    for r in RC:b|=(s>r[0])&(s<r[1])&(a>r[2])&(a<r[3])
    t['mt']['T']=[q for q,v in zip(T,b) if not v];n+=int(b.sum());json.dump(t,open(f,'w'),separators=(',',':'),ensure_ascii=False)
print('清掉',n)

# 宜蘭河橋：左右股各一座，中間的道碴挖掉
from shapely.geometry import Polygon,LineString
from shapely.ops import unary_union
N_=np.array(l['N']).reshape(-1,2).cumsum(0)/50.
for i in(249,250):
    f=f'{R3D}/H/site/t/{i}.json';t=json.load(open(f));O=np.array(t['o'][:2]);B=unary_union([Polygon(q[0],q[1:]).buffer(0) for q in t['bal']]);ch=0
    for a_,b_ in((599922,600129),(600161,600204)):
        u,v=Ar(a_),Ar(b_);m=(c>u)&(c<v)
        if m.sum()<3:continue
        S_=P[m]-O;nr=N_[np.hypot(*(N_[:,None]-P[m][len(P[m])//2]).transpose(2,0,1)).min(1)<260]-O;z=LineString(S_).buffer(2.75,cap_style=2);z2=LineString(nr).buffer(2.75);g=LineString(S_).buffer(26,cap_style=2);B=unary_union([B.difference(g),B.intersection(g).intersection(unary_union([z,z2]))]);ch=1
    if ch:t['bal']=[[[[round(x,1),round(y,1)] for x,y in r.coords] for r in [q.exterior,*q.interiors]] for q in(B.geoms if hasattr(B,'geoms') else [B]) if q.geom_type=='Polygon' and q.area>1];json.dump(t,open(f,'w'),separators=(',',':'),ensure_ascii=False);print('道碴',i,len(t['bal']))

# 待避股彎進站的地方，月台邊緣照待避股修（離待避股中心 1.55）
SD=json.load(open((R3D+'/H/ref/side.json')));Pa={}
for k in 'SN':
    a=np.array(l[k]).reshape(-1,2).cumsum(0)/50.;Pa[k]=(a,np.concatenate([[0],np.cumsum(np.hypot(*np.diff(a,axis=0).T))]))
CV=[]
for k in('Tf|冬山','Tr|冬山','Tr|羅東','Tr|宜蘭','Tf|四城','Tr|四城','Tf|礁溪','Tr|礁溪','Tf|頭城'):
    v=SD[k];f=k[1]=='f';a,c_=Pa['S' if f else 'N'];s=v[0]+4*np.arange(len(v[1]));s=s if f else c_[-1]-s
    I=lambda s:np.stack([np.interp(s,c_,a[:,0]),np.interp(s,c_,a[:,1])],1)
    b=I(s+1)-I(s-1);b/=np.hypot(*b.T)[:,None];b=b if f else -b;CV.append(LineString(I(s)+np.stack([-b[:,1],b[:,0]],1)*(np.array(v[1])/100)[:,None]).buffer(1.55))
U=unary_union(CV);w=0
for i in range(241,257):
    f=f'{R3D}/H/site/t/{i}.json';t=json.load(open(f));O=t['o'];ch=0
    for q in t.get('plat',[]):
        p=Polygon([(x+O[0],z+O[1]) for x,z in q['p']]).buffer(0);r=p.difference(U)
        if p.area-r.area>.3:
            r=max(r.geoms,key=lambda g:g.area) if hasattr(r,'geoms') else r;w+=p.area-r.area;q['p']=[[round(x-O[0],2),round(z-O[1],2)] for x,z in list(r.exterior.coords)[:-1]];ch=1
    if ch:json.dump(t,open(f,'w'),separators=(',',':'),ensure_ascii=False)
print('月台修',round(w,1),'平方公尺')

# 蘇澳新站南的跨越道路：路面維持 7.3 公尺（跟上一版一樣）
f=(R3D+'/H/site/t/241.json');t=json.load(open(f));PP=np.array(l['S']).reshape(-1,2).cumsum(0)/50.;cc=np.r_[0,np.cumsum(np.hypot(*np.diff(PP,axis=0).T))]+o;Q=PP[(cc>579250)&(cc<579500)]-np.array(t['o'][:2]);L_=LineString(Q)
for q in t['mt']['rd']:
    if q['k']==2 and LineString(np.array(q['p'])[:,:2]).distance(L_)<.5:
        e=np.array([np.hypot(*(Q-x).T).min() for x in np.array(q['p'])[:,:2]]);print('路面',q['y'][0],q['y'][-1],e[[0,-1]].round());q['y']=[round(max(y,7.3-max(0,v-14)*.12),2) for y,v in zip(q['y'],e)]
json.dump(t,open(f,'w'),separators=(',',':'),ensure_ascii=False)
