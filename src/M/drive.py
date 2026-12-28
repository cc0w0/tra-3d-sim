import sys;args=sys.argv[1:];sys.argv=['x']
import shot,json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b,pg,er=shot.launch(p,390,780,has_touch=True)
    pg.evaluate("()=>{document.getElementById('gl').style.background='#9ab'}");pg.screenshot(path='/tmp/m.png')
    for a in args:
        f,t,x=a.split('|')
        r=pg.evaluate("""async([f,t,x])=>{const R=__r3,st=R.st,I=n=>R.LI.st.findIndex(s=>s.n==n);window.__start0?0:0;await __start(I(f),I(t),x=='1');const T=R.trip;let vm=0,i=0,late=0,maxP=0,hits=0,atp=0;const res=document.getElementById('res');const w=document.getElementById('wait');
          for(;i<20*3600*4&&res.hidden;i++){const p=T.stops[T.i];if(!p)break;const d=p.x-st.s,v=st.v,S=R.S_of(st.k,st.s);let lim=130/3.6;for(const q of[0,150,300,500,700,900])lim=Math.min(lim,(q==0?st.lim||130:(__lim(R.S_of(st.k,st.s+q))**2+ (q*2*.55*3.6*3.6))**.5)/3.6);
            let n;const need=v*v/(2*Math.max(.3,d-.5));if(T.dwell>0)n=4;else if(d<.25)n=0;else if(need>.62)n=need>.86?1:3;else if(v>lim-.6)n=v>lim+.3?5:8;else if(d<60&&v>3)n=8;else n=d<3?9:12;R.setN(n);R.phys(.05);if(st.atp)atp++;vm=Math.max(vm,v*3.6);
            if(i%8==0){R.camera();R.crossings(.05*8,i/20);R.setSig()}if(i%8==0)R.want();const t0=performance.now();if(i%1==0)R.pump(4);maxP=Math.max(maxP,performance.now()-t0);if(i%40==0){R.ui();if(!R.ready(S))late++;await new Promise(r=>setTimeout(r,0))}
            if(isNaN(st.s)||isNaN(R.cam.position.x)||isNaN(R.cam.position.y))return 'NaN '+i}
          return [st.k,res.hidden?'未完':'完',(st.t/60).toFixed(1)+'分',vm.toFixed(0),T.log.map(l=>l[0]+l[1].toFixed(1)).join(' '),'未就緒',late,'單次最長ms',maxP.toFixed(0),'atp',atp,R.XS.length,R.TILES.size,document.getElementById('resD').textContent]}""",[f,t,x]);print(r,flush=True)
        pg.screenshot(path='/tmp/r.png')
    print('ERR',er[:5],pg.evaluate("()=>performance.memory&&Math.round(performance.memory.usedJSHeapSize/1e6)"))
