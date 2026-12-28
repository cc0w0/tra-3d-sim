import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.dirname(_o.path.abspath(__file__))))
import sys,json;sys.path.insert(0,(R3D+'/H'));sys.path.insert(0,'/tmp')
from t import *
J="""async([i])=>{const G=__g(),D=W3._(),F=__fn,L=F.STOPS(),s=L[i];if(!s||!s.lay||s.lay.tai==null)return null;window.__cam=null;G.onc=null;G.ovt=null;G.nextOnc=1e12;G.paused=true;const key=s.pos;const T0=F.M().p2t(s.pos-42);if(!W3.covers(T0))return null;G.sidings=[{p:key,a:-s.lay.tai}];G.pos=s.pos-42;for(let k=0;k<3000;k++){__step(1,16);if(k>30&&document.getElementById('w3l').style.display=='none'&&[...D.TILES.values()].every(t=>t.state=='on'))break;if(k%2)await new Promise(r=>setTimeout(r,2))}__step(4,16);let mx=0;for(let T=T0-900;T<T0+900;T+=4)mx=Math.max(mx,Math.abs(W3.side(T+4)-W3.side(T))/4);const o=[];for(let T=T0-900;T<=T0+900;T+=50)o.push(+W3.side(T).toFixed(1));G.sidings=[];const has=W3.hasSide(key);return [s.n,s.lay.tai,String(has),'slope '+mx.toFixed(3),o.join(' ')]}"""
with sync_playwright() as p:
    b,pg,er=launch(p,800,450)
    LS=[('south','f','彰化','枋寮'),('south','r','枋寮','彰化'),('southlink','f','枋寮','臺東'),('southlink','r','臺東','枋寮')]
    for ln,dr,a,z in [LS[int(x)] for x in sys.argv[1:]]:
        pg.evaluate(START,[ln,dr,'express',a,z,'day','clear']);n=pg.evaluate("__fn.STOPS().length");print('==',ln,dr,flush=True)
        for i in range(n):
            r=pg.evaluate(J,[i])
            if r:print(*r,flush=True)
        pg.reload();pg.wait_for_function('window.__raf&&window.W3&&W3.ok&&document.getElementById("selTo").options.length>0',timeout=60000,polling=150)
    b.close()
