import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys;sys.path.insert(0,(R3D+'/H'))
from t import *
with sync_playwright() as p:
    b,pg,er=launch(p,320,200);pg.evaluate(START,['taitung','f','local','蘇澳新','頭城','day','clear'])
    for i in range(int(sys.argv[1]),int(sys.argv[2])):
        print(i,pg.evaluate("""async ti=>{const G=__g(),D=W3._(),P=__fn.M().t2p((ti+.5)*D.LI.TL);G.onc=null;G.nextOnc=1e12;G.v=0;const dr=W3.draw;W3.draw=()=>{};for(let i=0;i<6000;i++){G.pos=P;__step(1,16);if(D.TILES.get(ti)?.state=='on')break;if(i%3==0)await new Promise(r=>setTimeout(r,1))}W3.draw=dr;const t=D.TILES.get(ti);if(!t||!t.g)return 'x';const R=[];t.g.traverse(o=>{const a=o.geometry?.attributes?.position?.array;if(!a)return;for(let i=0;i<a.length;i++)if(a[i]!==a[i]){const nm=(Object.entries(D.M).find(e=>e[1]===o.material)||['?'])[0];let n=0;for(const v of a)if(v!==v)n++;let j=i-i%3;const g=[...a.slice(Math.max(0,j-6),j+15)].map(v=>+v.toFixed(1));R.push([nm,o.name,n,a.length,t.o,g]);break}});return R}""",i),flush=True)
    b.close()
