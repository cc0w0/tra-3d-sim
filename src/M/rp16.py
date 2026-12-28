import json,math,numpy as np,el
from shapely.geometry import LineString
L=LineString(json.load(open('ns.json'))['p1'])
S0=393600.;ss=np.arange(S0,420001,50.);v=[]
for s in ss:
    s=min(s,419995);a=L.interpolate(s);b=L.interpolate(s+4);d=math.hypot(b.x-a.x,b.y-a.y);dx,dz=(b.x-a.x)/d,(b.y-a.y)/d
    v.append(float(np.mean(el.smp(el.Z14,[a.x-dz*o for o in(-12,0,12)],[a.y+dx*o for o in(-12,0,12)]))))
v=np.array(v)
# 橋、高架、路塹：地面高不能直接當軌面，照影片目測高度給
EX=[(395750,396150,[(395750,241.6),(396150,238.6)]),(397650,397920,[(397650,229.2),(397920,229.2)]),(402700,402900,[(402700,213.),(402900,212.2)]),(404100,404300,[(404300,204.8)]),(404350,404850,[(404400,204),(404600,203.4),(404800,202.6)]),(404950,405250,[(405000,198.8),(405250,195.6)]),(409000,409250,[(409000,174.4),(409250,173.6)]),
 (410300,416950,[(410350,160.6),(410600,158.6),(410900,158.4),(411550,158.2),(412000,157),(413000,157.4),(413568,158),(413900,158.2),(414380,157),(415000,152.6),(415700,149.2),(416055,148),(416367,145.4),(416600,142.4),(416850,140.2),(416950,139.6)])]
ok=np.ones(len(ss),bool);X=[];Y=[]
for a,b,k in EX:ok&=~((ss>=a)&(ss<=b));X+=[q[0] for q in k];Y+=[q[1] for q in k]
X=np.array(X+list(ss[ok]));Y=np.array(Y+list(v[ok]));o=np.argsort(X,kind='stable');X,Y=X[o],Y[o];r=np.interp(ss,X,Y)
k=np.hanning(21)[1:-1];k/=k.sum();rs=np.convolve(np.pad(r,9,'edge'),k,'valid')
rs[0]=260.8;G=.0165
for _ in range(400):
    d=np.diff(rs);e=np.clip(d,-G*50,G*50);x=(d-e)/2
    if abs(x).max()<.01:break
    rs[:-1]+=x*.9;rs[1:]-=x*.9
rs[0]=260.8
print('最大坡度',np.abs(np.diff(rs)).max()/50*1000)
json.dump([(int(s),round(float(q),1)) for s,q in zip(ss,rs) if (s-S0)%150==0 and s>S0]+[(420300,round(float(rs[-1]),1))],open('rp16.json','w'))
print([(int(s),round(float(q),1),round(float(t-q),1)) for s,q,t in zip(ss,rs,v)][::5])
