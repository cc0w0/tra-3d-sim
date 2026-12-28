import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.dirname(_o.path.abspath(__file__))))
import sys;sys.path.insert(0,(R3D+'/H'))
from t import *
J="""async([S,v,ext])=>{const G=__g(),D=W3._();window.__cam=null;G.onc=null;G.nextOnc=1e12;G.paused=false;__ext(ext);G.sched.forEach(e=>{});G.doors=false;G.atIdx=-1;G.pos=__fn.M().t2p(D.T_of(__k,S));G.paused=true;for(let i=0;i<4000;i++){__step(1,16);if(i>40&&document.getElementById('w3l').style.display=='none'&&[...D.TILES.values()].every(t=>t.state=='on'))break;if(i%2)await new Promise(r=>setTimeout(r,2))}
 G.v=v;const p=G.pos;const n=ext?70:130;let t0=performance.now();for(let i=0;i<n;i++){G.v=v;G.pos=p-60+(ext?((performance.now()-t0)/1000*v)%60:i*.46);__step(1,16);await new Promise(r=>setTimeout(r,0))}const c=D.cam.rotation;return [S,ext,'cam.z',(c.z*57.3).toFixed(2)]}"""
with sync_playwright() as p:
    b,pg,er=launch(p,960,540);ims=[]
    for dr,k,tr in (('f','S','puyuma'),('r','N','taroko')):
        pg.evaluate("k=>{window.__k=k}",k);pg.evaluate(START,['southlink',dr,tr]+(['枋寮','臺東'] if dr=='f' else ['臺東','枋寮'])+['day','clear'])
        for S,e in [tuple(map(float,a.split(','))) for a in sys.argv[2:]]:
            print(dr,pg.evaluate(J,[S,30,int(e)]));c='/tmp/_ti.png';grab(pg,c);pg.screenshot(path=c);ims.append(Image.open(c).convert('RGB'));ims[-1].save('/tmp/ti%d.jpg'%len(ims))
        pg.reload();pg.wait_for_function('window.__raf&&window.W3&&W3.ok&&document.getElementById("selTo").options.length>0',timeout=60000,polling=150)
    o=Image.new('RGB',(1920,540*((len(ims)+1)//2)))
    for i,m in enumerate(ims):o.paste(m,(960*(i%2),540*(i//2)))
    o.save(sys.argv[1],quality=86);print(er[:4]);b.close()
