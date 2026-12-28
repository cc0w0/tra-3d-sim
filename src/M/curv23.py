import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
from curv15 import *
import re
C=[[int(a),int(b),int(round(r)),d] for a,b,r,d in curves('S',450600,614300)]
import json as J
# 跟影片車速衝突的彎道照影片放寬（同 gc.py 的做法）
from t20 import V20 as _V,sp as _sp
from t19 import V19 as _V9,sp as _sp9
from t21 import V21 as _V1,sp as _sp1
from t23 import V23 as _V3,sp as _sp3
_T=[(1000,130),(870,125),(800,120),(700,110),(600,100),(500,90),(450,85),(400,80)]
_v=lambda R:next((v for r,v in _T if R>=r-(45 if r<870 else 0)),70);_vs=[(_V9(a),b) for a,b in _sp9 if a<4940]+[(_V(a),b) for a,b in _sp]+[(_V1(a),b) for a,b in _sp1]+[(_V3(a),b) for a,b in _sp3]
for c in C:
    m=max([b for S,b in _vs if c[0]-40<S<c[1]+40] or [0])
    if m>_v(c[2])+1:
        r=next((r for r,v in _T[::-1] if v>=m-1),1000);print('放寬',c,'影片',m,'→',r);c[2]=r
R=[[a,b] for a,b in J.load(open((R3D+'/M/rp20.json'))) if 450900<a<523000]+[[a,b] for a,b in J.load(open((R3D+'/M/rp21.json'))) if a<580000]+[[a,b] for a,b in J.load(open((R3D+'/M/rp22.json')))]
p=(R3D+'/H/glue.js');s=open(p).read()
for nm,new,cut in(('CV15',C,450600),('RP15',R,450900)):
    i=s.index('const '+nm+'=')+len('const '+nm+'=');j=s.index(';\n',i);A=J.loads(s[i:j]);A=[q for q in A if q[0]<cut]+new;s=s[:i]+J.dumps(A,separators=(',',':'))+s[j:];print(nm,len(A),A[-1])
open(p,'w').write(s);print(C)
