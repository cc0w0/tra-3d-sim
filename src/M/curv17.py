import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
from curv15 import *
import re
C=[[int(a),int(b),int(round(r)),d] for a,b,r,d in curves('S',419300,451000)]
import json as J
R=[[a,b] for a,b in J.load(open((R3D+'/M/rp17.json'))) if a>418900]
p=(R3D+'/H/glue.js');s=open(p).read()
for nm,new,cut in(('CV15',C,419300),('RP15',R,418900)):
    i=s.index('const '+nm+'=')+len('const '+nm+'=');j=s.index(';\n',i);A=J.loads(s[i:j]);A=[q for q in A if q[0]<cut]+new;s=s[:i]+J.dumps(A,separators=(',',':'))+s[j:];print(nm,len(A),A[-1])
open(p,'w').write(s);print(C)
