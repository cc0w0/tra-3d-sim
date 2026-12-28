# 知本－臺東 第二股工程（影片 2025-06-25 的樣子）：已鋪好的軌道
import json,sys
from mtn import *
LAID=[[343600,344775,[(343600,21),(343700,24),(343800,29),(343900,26.5),(344000,22),(344100,14),(344200,7.4),(344300,6.6),(344400,6.4),(344600,6),(344775,5.6)],1],[346010,347050,[(346010,-9),(346600,-8),(347050,-7.4)],0],[347900,348430,[(347900,-5.6),(348100,-4.4),(348430,-3.9)],0]]
for i in range(143,146):
    f=f't/{i}.json';t=json.load(open(f));ox,oz=t['o'];n=0
    if t.get('g14'):continue
    for a,b,O,e in LAID:
        u,v=max(a,t['s'][0]),min(b,t['s'][1])
        if v-u<12:continue
        P_=[]
        for s in np.arange(u,v+.1,8):
            x,z,dx,dz=fr(float(s));o=float(np.interp(s,[q[0] for q in O],[q[1] for q in O]));P_.append([round(float(x-dz*o-ox),2),round(float(z+dx*o-oz),2)])
        t['R'].append(dict(p=P_,h=None,g=0,e=e));b_=LineString(P_).buffer(2.3,cap_style=2).simplify(.12);t['bal'].append([[[round(x,1),round(z,1)] for x,z in list(b_.exterior.coords)[:-1]]]);n+=1
    t['g14']=1;json.dump(t,open(f,'w'),separators=(',',':'),ensure_ascii=False);print('第二股',i,n)
