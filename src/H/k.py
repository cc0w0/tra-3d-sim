import sys;sys.path.insert(0,'/tmp')
from f import *
with sync_playwright() as p:
    b,pg,er=launch(p,900,506);ims=[]
    print(pg.evaluate("""async()=>{const $=i=>document.getElementById(i);$('svcQ').value='7201';$('svcGo').click();await new Promise(r=>setTimeout(r,300));$('chkObs').checked=false;$('btnStart').click();const D=W3.draw;W3.draw=()=>{};for(let i=0;i<3000;i++){__step(1,16);if(i>30&&$('w3l').style.display=='none')break;await new Promise(r=>setTimeout(r,2))}W3.draw=D;const G=__g();return G&&[G.cfg.line,G.cfg.floco,G.sidings.map(g=>[Math.round(g.p),g.a,Object.keys(g).join()]),G.sched.map(q=>[q.st.n,Math.round(q.st.pos),q.taihi?.no])]}"""))
    def go(js,ext=0):
        pg.evaluate("async([js,ext])=>{const G=__g(),F=__fn;__ext(ext);G.doors=false;G.atIdx=-1;eval(js);const P=G.pos,w=document.getElementById('w3l'),D=W3.draw;W3.draw=()=>{};for(let i=0;i<3000;i++){__step(1,16);if(i>40&&w.style.display=='none'&&[...W3._().TILES.values()].every(t=>t.state=='on'))break;await new Promise(r=>setTimeout(r,2))}W3.draw=D;for(let i=0;i<5;i++)__step(1,16);for(const i of['cv','ctrl'])document.getElementById(i).style.visibility='hidden'}",[js,ext]);grab(pg,'/tmp/_f.png');ims.append(Image.open('/tmp/_f.png').convert('RGB'))
    go("window.q=G.sidings[0];const s=G.sched.find(z=>Math.abs(z.st.pos-q.p)<5);window.P0=s.st.pos-F.soAt(s.st);G.pos=P0-560;G.v=0;")
    go("G.pos=P0-300;G.v=0");go("G.pos=P0;G.v=0",1);go("G.pos=P0;G.v=0",2);go("G.pos=P0;G.v=0;G.ovt={z:P0+30,v:0,cars:12,ty:'emu3000r',no:'1',msgd:true}",3);go("G.pos=P0+350;G.v=0",0)
    print(er);o=Image.new('RGB',(1520,428*3))
    for i,m in enumerate(ims):o.paste(m.resize((760,428)),(760*(i%2),428*(i//2)))
    o.save('/tmp/k.jpg',quality=85)
