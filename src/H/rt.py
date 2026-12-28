import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys;sys.path.insert(0,(R3D+'/H'))
from t import *
SV="""([no])=>{const q=document.getElementById('svcQ');q.value=no;document.getElementById('svcGo').click();return document.getElementById('selLine').value+' '+!!__g()}"""
if __name__=='__main__':
  with sync_playwright() as p:
    b,pg,er=launch(p,900,506)
    print(pg.evaluate("""()=>{const o=[];return [...document.querySelectorAll('#menu button')].map(b=>b.id+':'+b.textContent).join('|')}"""))
    for cfg in (['south','f','local','岡山','高雄','day','clear'],['south','r','local','高雄','臺南','day','clear'],['south','f','local','彰化','嘉義','morning','clear']):
        print(cfg,pg.evaluate(START,cfg))
        print(pg.evaluate("""()=>{const G=__g(),F=__fn;F.rtBuild();const RT=F.RTL();const o={n:RT.L.length,clock:G.clock/3600,ty:{}};for(const r of RT.L)o.ty[r.ty]=(o.ty[r.ty]||0)+1;
          // 連續性與速度檢查
          let mv=0,jump=0,bad=[];for(const R of RT.L){let p=null;for(let t=R.t0;t<=R.t1;t+=5){const q=F.rtAt(R,t);if(!q)continue;if(p){const d=(p[0]-q[0])/5;if(d>40||d<-.01)bad.push(R.no+' '+(t/3600).toFixed(3)+' '+d.toFixed(1)+' '+R.ty);mv=Math.max(mv,d)}p=q}}o.mv=mv*3.6;o.bad=bad.slice(0,12);o.nb=bad.length;
          // 模擬開 25 分鐘（平均 75 km/h）看遇到誰
          const met=[],c0=G.clock,p0=G.pos,on=G.onc;for(let t=0;t<1800;t+=2){for(const R of RT.L){const q=F.rtAt(R,c0+t),q2=F.rtAt(R,c0+t+2);if(!q||!q2)continue;const a=q[0]-(p0+t*18),b=q2[0]-(p0+(t+2)*18);if(a>0&&b<=0)met.push(R.no+R.nm+' '+R.ty+' '+(t/60).toFixed(1)+'分 '+(q[1]*3.6|0)+'km/h')}}o.met=met;return o}"""))
        pg.evaluate("()=>document.getElementById('bToMenu').click()")
    print(er)
