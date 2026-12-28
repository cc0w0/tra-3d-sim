# 古莊：左邊側線、北端右側側線（影片看得到，圖資沒有）
import json,sys
from mtn import *
i=121;f=f't/{i}.json';t=json.load(open(f));ox,oz=t['o']
def ln(s0,s1,o,d0,d1,base=0):
    P=[]
    s=s0
    while s<=s1+.1:
        u=min(1,(s-s0)/d0 if d0 else 1);v=min(1,(s1-s)/d1 if d1 else 1);w=min(u,v);w=w*w*(3-2*w);x,z,dx,dz=fr(s);q=(NO(s) if base else 0)+o*w;P.append([round(float(x-dz*q-ox),2),round(float(z+dx*q-oz),2)]);s+=6
    return P
if not t.get('gz'):
    A=[ln(291925,292291,-4.2,62,52),ln(291985,292110,4.3,48,0,1)]
    for p in A:
        t['R'].append(dict(p=p,h=None,g=0,e=1));b=LineString(p).buffer(2.35,cap_style=2).simplify(.12);t['bal'].append([[[round(x,1),round(z,1)] for x,z in list(b.exterior.coords)[:-1]]])
    t['gz']=1;json.dump(t,open(f,'w'),separators=(',',':'),ensure_ascii=False);print('古莊側線')
