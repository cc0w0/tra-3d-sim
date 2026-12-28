import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 用真的交會情境拍照：找班次、把列車開到交會前
import sys;sys.path.insert(0,(R3D+'/H'))
from t import *
CF=[(['south','f','local','岡山','高雄','day','clear'],400),(['south','r','express','高雄','臺南','day','cloudy'],300),(['south','f','emu700','新左營','高雄','day','clear'],0),(['south','f','pp500','臺南','高雄','dusk','clear'],500)]
with sync_playwright() as p:
    b,pg,er=launch(p,900,506);ims=[]
    for n,(cfg,t0) in enumerate(CF):
        try:
            pg.evaluate("()=>{if(__g())document.getElementById('bToMenu').click()}");pg.evaluate(START,cfg)
            r=pg.evaluate("""async(t0)=>{const G=__g(),F=__fn;G.doors=false;F.rtBuild();const L=F.RTL().L;G.clock+=t0;const p1=G.pos+2500;G.pos=p1;G.v=22;let best=null;for(let t=0;t<2400;t+=1)for(const R of L){const q=F.rtAt(R,G.clock+t);if(q&&Math.abs(q[0]-p1-38)<14&&q[1]>5&&(!best||t<best.t))best={t,R}}if(!best)return 'none';G.clock+=best.t;const q=F.rtAt(best.R,G.clock);G.onc={rt:best.R,z:q[0],v:q[1],cars:best.R.cars,len:best.R.len,ty:best.R.ty,lc:0};G.paused=true;for(let i=0;i<900;i++){__step(1,16);if(i>40&&document.getElementById('w3l').style.display=='none'&&[...W3._().TILES.values()].every(t=>t.state=='on'))break;await new Promise(r=>setTimeout(r,3))}__step(3,16);return [best.R.no,best.R.nm,best.R.ty,q[0]-G.pos,G.clock/3600]}""",t0);print(cfg,r)
            for e in(0,2 if n%2 else 3):
                pg.evaluate("e=>{__ext(e);__step(3,16)}",e);f=f'/tmp/mt{n}{e}.png';grab(pg,f);ims.append(Image.open(f).convert('RGB'))
            pg.evaluate("()=>{__ext(0);__g().paused=false}")
        except Exception as x:print('X',str(x)[:400])
    print(er[:8]);o=Image.new('RGB',(1800,506*((len(ims)+1)//2)))
    for i,m in enumerate(ims):o.paste(m,(900*(i%2),506*(i//2)))
    o.save('/tmp/mt.jpg',quality=88)
