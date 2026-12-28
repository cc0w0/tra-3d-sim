import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 圖磚後處理：磚邊斷面補齊、基地引道路堤加寬
import json,sys
for i in range(217,242):
    f=f'{R3D}/M/t/{i}.json';t=json.load(open(f));S=t['sec'];s0=t['s'][0]
    if not S:continue
    n=0
    for a,b,c in((0,1,2),(len(S)-1,len(S)-2,len(S)-3)):
        if S[a] and S[b] and S[c]:
            for k,m in((4,min),(5,max)):
                for z in(b,a):
                    v=m(S[z][k],S[c][k]) if abs(S[z][k]-S[c][k])>1.2 else S[z][k]
                    if v!=S[z][k]:S[z][k]=v;n+=1
    for k,q in enumerate(S):
        s=s0+k*8
        if q and 228200<=s<=228380:q[4]=round(min(q[4],-18-(s-228200)*.19),2);n+=1
    # 寬度突變：往外多出來的股道從岔心開始，邊緣逐步放寬
    for _ in range(3):
        for k in range(1,len(S)-1):
            a,q,b=S[k-1],S[k],S[k+1]
            if a and q and b:
                for e,g in((4,-1),(5,1)):
                    m=max(a[e]*g,b[e]*g)-3
                    if q[e]*g<m:q[e]=round(m*g,2);n+=1
    json.dump(t,open(f,'w'),separators=(',',':'),ensure_ascii=False)
    if n:print(i,n)
# 月台貼近實際行駛線的邊再修一次
import pickle,numpy as np
from shapely.geometry import Polygon,LineString
D=pickle.load(open((R3D+'/M/state.pkl'),'rb'))
for i in range(217,242):
    f=f'{R3D}/M/t/{i}.json';t=json.load(open(f));ox,oz=t['o'];a=int(t['s'][0]/2)-200;b=int(t['s'][1]/2)+200
    from shapely.ops import unary_union
    U=unary_union([LineString(D['S'][max(0,a):b]-[ox,oz]).buffer(1.56),LineString(D['N'][max(0,a-200):b]-[ox,oz]).buffer(1.56)]);n=0
    for k in('plat','edge','tact'):
        o=[]
        for q in t[k]:
            p=Polygon(q['p']).buffer(0)
            if p.intersection(U).area>.02:
                g=p.difference(U);g=max(g.geoms,key=lambda z:z.area) if hasattr(g,'geoms') else g;n+=1
                if g.is_empty:continue
                q=dict(q,p=[[round(x,2),round(z,2)] for x,z in list(g.exterior.coords)[:-1]])
            o.append(q)
        t[k]=o
    if n:json.dump(t,open(f,'w'),separators=(',',':'),ensure_ascii=False);print('月台',i,n)
