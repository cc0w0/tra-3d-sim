import json,math,numpy as np,el
from shapely.geometry import LineString
L=LineString(json.load(open('ns.json'))['p1'])
ss=np.arange(350100,394501,50.);v=[]
for s in ss:
    a=L.interpolate(s);b=L.interpolate(min(394499.5,s+3)) if s<394490 else a;a0=a if s<394490 else L.interpolate(s-5);d=math.hypot(b.x-a0.x,b.y-a0.y) or 1;dx,dz=(b.x-a0.x)/d,(b.y-a0.y)/d
    v.append(float(np.mean(el.smp(el.Z14,[a.x-dz*o for o in(-12,0,12)],[a.y+dx*o for o in(-12,0,12)]))))
v=np.array(v)
EX=[(350100,356900,[(350100,49.3),(350400,50.3),(350700,51.3),(351000,53.4),(351397,56.8),(356667,101.6),(356871,103.4)]),(358250,359450,[(358250,108.6),(358600,110),(359000,108.5),(359450,105.5)]),(360150,361550,[(360150,107.8),(360637,110.8),(361210,112),(361550,114.6)]),(361900,362300,[(362100,118.6)]),(366200,367350,[(366200,140.6),(366334,141.8),(366830,146.4),(367350,150.6)]),(370300,370700,[]),(373850,374100,[]),(374150,378050,[(374150,204.8),(374442,204.8),(374752,203.6),(375300,201.2),(375600,200.6),(376000,201.6),(377000,212),(378002,223.6)]),(378700,379260,[(378817,225),(378996,223.4),(379260,221)]),(387200,389150,[(387200,303.6),(387428,304.8),(388125,307.6),(388600,308.8),(388900,308.6),(389150,306.4)])]
ok=np.ones(len(ss),bool);X=[];Y=[]
for a,b,k in EX:ok&=~((ss>=a)&(ss<=b));X+=[q[0] for q in k];Y+=[q[1] for q in k]
X=np.array(X+list(ss[ok]));Y=np.array(Y+list(v[ok]));o=np.argsort(X,kind='stable');X,Y=X[o],Y[o];r=np.interp(ss,X,Y)
k=np.hanning(21)[1:-1];k/=k.sum();rs=np.convolve(np.pad(r,9,'edge'),k,'valid')
G=.0165
for _ in range(400):   # 坡度上限
    d=np.diff(rs);e=np.clip(d,-G*50,G*50);x=(d-e)/2
    if abs(x).max()<.01:break
    rs[:-1]+=x*.9;rs[1:]-=x*.9
rs[0]=49.3
print('最大坡度',np.abs(np.diff(rs)).max()/50*1000);kn=[(int(s),round(float(q),1)) for s,q in zip(ss,rs) if (s-350100)%150==0 and s>350400]
print([(int(s),round(float(q),1),round(float(t-q),1)) for s,q,t in zip(ss,rs,v)][::6])
json.dump(kn,open('rp15.json','w'))
