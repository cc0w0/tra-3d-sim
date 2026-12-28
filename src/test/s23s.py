import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys,json;sys.path.insert(0,(R3D+'/H'))
from t import *
# 實際停到每一站：車速 0 停在停車位置，按開門鍵，看狀態；外觀圖
J="""async([n,ext,door])=>{const G=__g(),D=W3._(),s=__fn.STOPS().find(q=>q.n==n);window.__cam=null;G.onc=null;G.nextOnc=1e12;G.over=false;G.paused=true;G.doors=false;G.atIdx=s.i-1;G.pendingAdv=false;{const j=G.sched.findIndex(e=>e.st===s);if(j<0)return s.n+' 不在班表';G.k=j}G.v=0;G.pos=s.pos-__so(s);let i=0;__ext(ext);for(;i<1400;i++){G.pos=s.pos-__so(s);__step(1,16);if(i>8&&document.getElementById('w3l').style.display=='none'&&[...D.TILES.values()].every(t=>t.state=='on'))break;if(i%2)await new Promise(r=>setTimeout(r,2))}
G.paused=false;if(0){const b=document.getElementById('bDoor')||[...document.querySelectorAll('button')].find(b=>/開門|車門/.test(b.textContent));if(b)b.click();else return 'no btn'}G.v=.4;G.pos=s.pos-__so(s)-.3;for(let j=0;j<30;j++){if(G.v>0&&G.pos>=s.pos-__so(s)-.02)G.v=0;__step(1,50)}
return [s.n,i,'doors',G.doors,'atIdx',G.atIdx,s.i,JSON.stringify([G.doorT,G.stopErr,G.arr]).slice(0,80),'side',s.side,'v',G.v,'d',+(G.pos-s.pos+__so(s)).toFixed(2),G.panel&&G.panel.title]}"""
from PIL import Image
with sync_playwright() as p:
    b,pg,er=launch(p,1040,585);pg.set_default_timeout(300000);k=sys.argv[2];tod=sys.argv[3]
    pg.evaluate(START,['taitung',k,'local']+(['蘇澳新','頭城'] if k=='f' else ['頭城','蘇澳新'])+[tod,'clear']);ims=[]
    for a in sys.argv[4:]:
        n,x=a.split(':');print(pg.evaluate(J,[n,int(x),1]),flush=True);grab(pg,'/tmp/_s20.png');pg.evaluate("()=>{document.getElementById('_i').style.zIndex=99999}");pg.screenshot(path='/tmp/_s20.png');pg.evaluate("()=>{document.getElementById('_i').style.zIndex=0}");ims.append(Image.open('/tmp/_s20.png').convert('RGB').resize((960,540)))
    o=Image.new('RGB',(1920,540*((len(ims)+1)//2)))
    for i,m in enumerate(ims):o.paste(m,(960*(i%2),540*(i//2)))
    o.save(sys.argv[1],quality=87);print(er[:4]);b.close()
