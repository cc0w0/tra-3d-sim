import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.dirname(_o.path.abspath(__file__))))
import sys;sys.path.insert(0,(R3D+'/H'));sys.path.insert(0,'/tmp')
from t import *
from sv3 import SVS
PREP="""async([st,d])=>{const G=__g(),D=W3._();const e=G.sched.find(q=>q.st.n==st)||{st:__fn.STOPS().find(s=>s.n==st)};G.paused=true;const i=G.sched.indexOf(e);if(i>=0)G.k=i;G.doors=false;G.atIdx=-1;G.ovt=null;G.wt=null;G.onc=null;G.ovtDone=-1;G.itl=null;G.itlK=-1;G.shunt=false;window.__e=e;G.pos=e.st.pos-__fn.soAt(e.st)-d;for(let i=0;i<4000;i++){__step(1,16);if(i>40&&document.getElementById('w3l').style.display=='none'&&[...D.TILES.values()].every(t=>t.state=='on'))break;if(i%2)await new Promise(r=>setTimeout(r,2))}return 1}"""
RUN="""([clk,cond,ext])=>{const G=__g(),u=__fn.update;G.paused=false;if(clk!=null)G.clock=clk<0?__e.arr-2:clk;G.v=0;G.notch=-8;G.br=1;const c=new Function('G','e','return '+cond);let i=0;for(;i<40000&&!c(G,__e);i++)u(.05);G.paused=true;__ext(ext);for(let j=0;j<4;j++)__step(1,16);return [i,G.clock,G.itl&&G.itl.ph,G.ovt&&[G.ovt.no,G.ovt.z-G.pos],G.wt&&[G.wt.no,G.wt.z-G.pos],G.onc&&[G.onc.no,G.onc.z-G.pos],[...W3._().SIG[W3._().st.k]].filter(s=>Math.abs(s.s-W3._().st.s)<900).map(s=>s.kind+Math.round(s.s-W3._().st.s)+s.a).join(' ')]}"""
S=json.loads(sys.argv[2]);ims=[]
with sync_playwright() as p:
    b,pg,er=launch(p,960,540)
    for no,fr,st,d,L in S:
        try:
            print('##',no,[x for x in pg.evaluate(SVS,[no,fr]) if x[4] or x[5]][:5]);pg.evaluate(PREP,[st,d])
            for clk,cond,ext in L:
                print(pg.evaluate(RUN,[clk,cond,ext]));c='/tmp/_sh.png';grab(pg,c);pg.screenshot(path=c);ims.append(Image.open(c).convert('RGB'))
        except Exception as x:print('ERR',str(x)[:500])
        pg.reload();pg.wait_for_function('window.__raf&&window.W3&&W3.ok&&document.getElementById("selTo").options.length>0',timeout=60000,polling=150)
    o=Image.new('RGB',(1920,540*((len(ims)+1)//2)))
    for i,m in enumerate(ims):o.paste(m,(960*(i%2),540*(i//2)))
    o.save(sys.argv[1],quality=86);print(er[:4]);b.close()
