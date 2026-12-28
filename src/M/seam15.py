import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 站場平地與路基斷面的接縫：垂直斷差改成 10 公尺緩坡
import json,sys
D=(R3D+'/H/site/t/');PF=[[357400.,358040.],[363700.,364300.],[369070.,369760.],[371950.,372250.],[379220.,379960.],[385620.,386300.],[391440.,392170.]]
T={}
for n in range(148,165):T[n]=json.load(open(D+f'{n}.json'))
L=sorted([(q[0],n,i) for n in T for i,q in enumerate(T[n]['mt']['st'])]);c=0
for a,b in zip(L,L[1:]):
    p=T[a[1]]['mt']['st'][a[2]];q=T[b[1]]['mt']['st'][b[2]]
    if abs(p[1]-q[0])>.5 or p[2]!='o' or q[2]!='o' or p[0]<352000:continue
    d=[abs(x-y) for x,y in zip(p[6],q[5])]
    if max(d)<.2:continue
    if any(abs(q[0]-r[1])<1 for r in PF):q[5]=list(p[6])
    else:p[6]=list(q[5])
    c+=1;print(round(q[0]),round(max(d),2),end=' ')
for n in T:json.dump(T[n],open(D+f'{n}.json','w'),ensure_ascii=False,separators=(',',':'))
print('\n',c)
