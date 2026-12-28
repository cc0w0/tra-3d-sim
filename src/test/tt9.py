import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys;sys.path.insert(0,(R3D+'/H'))
from t import *
with sync_playwright() as p:
    b,pg,er=launch(p,640,360)
    print(pg.evaluate("""async()=>{const O={};for(const id of ['south','south~r','southlink','southlink~r','taitung','taitung~r']){__ll(id);let n=0,adj=[],fk=[],rt=0;for(const s of __TT()){if(!s[5].split(';').some(q=>q.split(':')[0]===id))continue;const sv=__svc().find(x=>x.no===s[0]);const r=sv||null;let sc;try{const v=r||(()=>{const seg={};for(const p of s[5].split(';')){const q=p.split(':');seg[q[0]]=[q[1],q[2]]}return{no:s[0],cat:s[1],label:s[2],train:s[3],od:s[4],seg,st:s[6]}})();sc=__bs(__TR()[v.train],v,null)}catch(e){continue}n++;if(sc.adj>0||sc.some(e=>0))adj.push(s[0]+':'+sc.adj);for(const e of sc)if(e.taihi){if(e.taihi.no==='對號列車')fk.push(s[0]+'@'+e.st.n);else rt++}}O[id]=[n,'延後',adj.length,adj.slice(0,60).join(' '),'假待避',fk.length,fk.join(' '),'真待避',rt];await new Promise(r=>setTimeout(r))}return JSON.stringify(O,null,1)}"""))
    print(er[:3]);b.close()
