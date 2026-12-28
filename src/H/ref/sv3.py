import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.dirname(_o.path.abspath(__file__))))
# 用車次開：sv3.py out no from views...  view: d<dist>[@ext] 離停車點 dist 公尺；或 S,o,y,S2,o2,y2,fov
import sys;sys.path.insert(0,(R3D+'/H'))
from t import *
SVS="""async([no,from])=>{const $=i=>document.getElementById(i),ch=(e,v)=>{e.value=v;e.dispatchEvent(new Event('change'))};$('svcQ').value=no;$('svcGo').click();if($('selSvc').value!=no)throw 'no svc '+$('svcMsg').textContent;if(from){const pick=(s,n)=>{const o=[...s.options].find(o=>o.textContent.startsWith(n));if(!o)throw 'no '+n+[...s.options].map(o=>o.textContent);ch(s,o.value)};pick($('selFrom'),from)}ch($('selWx'),'clear');$('chkObs').checked=false;$('btnStart').click();for(let i=0;i<4000;i++){__step(1,16);if($('w3l').style.display=='none')break;if(i%4==0)await new Promise(r=>setTimeout(r,4))}return __g().sched.map(e=>[e.st.n,e.st.side,e.arr,e.dep,e.taihi,e.meet])}"""
GO="""async([d,ext,st])=>{const G=__g(),D=W3._();window.__cam=null;G.onc=null;G.ovt=null;G.nextOnc=1e12;G.paused=true;const e=G.sched.find(q=>q.st.n==st);G.k=G.sched.indexOf(e);G.doors=false;G.atIdx=-1;G.pos=e.st.pos-__fn.soAt(e.st)-d;G.v=0;__ext(ext);for(let i=0;i<4000;i++){__step(1,16);if(i>40&&document.getElementById('w3l').style.display=='none'&&[...D.TILES.values()].every(t=>t.state=='on'))break;if(i%2)await new Promise(r=>setTimeout(r,2))}for(let i=0;i<5;i++)__step(1,16);const T=__fn.M().p2t(G.pos),S=W3.sOf(T);return [+T.toFixed(1),+S.toFixed(1),'off',+W3.side(T).toFixed(2),JSON.stringify(G.sidings.map(g=>g.a))]}"""
CAM="""v=>{window.__cam=(cam,sc,T,F)=>{const f=(s,o,y)=>{const g=F.gat('S',s);return[g.gx-F.OO[0]+g.nx*o,g.h+y,g.gz-F.OO[1]+g.nz*o]};cam.position.set(...f(v[0],v[1],v[2]));cam.rotation.set(0,0,0);cam.lookAt(...f(v[3],v[4],v[5]));cam.clearViewOffset();cam.fov=v[6];cam.updateProjectionMatrix();cam.updateMatrixWorld()};__step(1,16)}"""
if __name__=='__main__':
    with sync_playwright() as p:
        b,pg,er=launch(p,960,540);out,no,fr,st=sys.argv[1:5]
        for e in pg.evaluate(SVS,[no,fr if fr!='-' else None]):print(e)
        ims=[]
        for a in sys.argv[5:]:
            if a[0]=='d':
                q=a[1:].split('@');print(a,pg.evaluate(GO,[float(q[0]),int(q[1]) if len(q)>1 else 0,st]))
            else:pg.evaluate(CAM,[float(x) for x in a.split(',')])
            c='/tmp/_sv3.png';grab(pg,c)
            if a[0]!='d':pg.evaluate("()=>{document.getElementById('_i').style.zIndex=99999}")
            pg.screenshot(path=c);pg.evaluate("()=>{document.getElementById('_i').style.zIndex=0}");ims.append(Image.open(c).convert('RGB'))
        o=Image.new('RGB',(960*2,540*((len(ims)+1)//2)))
        for i,m in enumerate(ims):o.paste(m,(960*(i%2),540*(i//2)))
        o.save(out,quality=85);print(er[:4]);b.close()
