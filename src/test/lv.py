import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys,json;sys.path.insert(0,(R3D+'/H'));sys.path.insert(0,(R3D+'/M'))
from t20 import V20 as V19,sp
from t import *
A=[(round(V19(a)),b) for a,b in sp if V19(a)>489000]
with sync_playwright() as p:
    b,pg,er=launch(p,320,200)
    for tr in ('express','local'):
        try:pg.evaluate(START,['taitung','f',tr,'玉里','崇德','day','clear'])
        except Exception as x:print(tr,str(x)[:80]);continue
        R=pg.evaluate("L=>{const D=W3._(),M=__fn.M(),f=__lim();return L.map(q=>f(M.t2p(D.T_of('S',q[0]))))}",A)
        print(tr,len(R));print(' '.join(f'{a[0]}:{a[1]:.0f}/{r}' for a,r in zip(A,R) if a[1]>r+1));pg.evaluate("()=>document.getElementById('bToMenu').click()")
    b.close()
