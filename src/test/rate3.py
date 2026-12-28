import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys;sys.path.insert(0,(R3D+'/H'))
from t import *
with sync_playwright() as p:
    b,pg,er=launch(p,320,200)
    for c in(['south','f','local','彰化','枋寮','day','clear'],['south','r','local','枋寮','彰化','day','clear'],['southlink','f','local','枋寮','臺東','day','clear'],['southlink','r','local','臺東','枋寮','day','clear'],['taitung','f','local','臺東','玉里','day','clear'],['taitung','r','local','玉里','臺東','day','clear']):
        try:
            pg.evaluate("()=>{if(__g())document.getElementById('bToMenu').click()}");pg.evaluate(START,c)
            print(c[:2],pg.evaluate("""()=>{const G=__g(),M=__fn.M(),D=W3._(),k=W3.st?W3.st.k:0,a=G.sched[0].st.pos,z=G.sched[G.sched.length-1].st.pos,R=[];let n=0;const P=p=>{const T=M.p2t(p),q=D.gat(c,T);return [q.gx,q.gz,T]};const c=__fn.K?__fn.K():null;return 0}""") if 0 else '',pg.evaluate("""k=>{const G=__g(),M=__fn.M(),D=W3._(),a=G.sched[0].st.pos,z=G.sched[G.sched.length-1].st.pos,R=[];let mn=9,mx=0,n=0;const P=p=>{const T=M.p2t(p),q=D.gat(k,T);return [q.gx,q.gz,T]};for(let p=a;p<z-20;p+=20){const u=P(p),v=P(p+20),r=Math.hypot(u[0]-v[0],u[1]-v[1])/20;n++;mn=Math.min(mn,r);mx=Math.max(mx,r);if(Math.abs(r-1)>.02)R.push([Math.round(u[2]),+r.toFixed(3)])}return {n,mn,mx,bad:R.length,R:R.slice(0,30)}}""",'S' if c[1]=='f' else 'N'),flush=True)
        except Exception as e:print(c[:2],str(e)[:200])
    b.close()
