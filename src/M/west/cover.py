"""以和原路線相同的方式在 DBG 版對西部模擬場景取樣。只掃圖磚，不把列車當屋頂。"""
import sys,json,time
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from b28cfg import WORK,SRC,OUT,TL
from mkcov import compress
from cvscan import F
from t import launch,sync_playwright
PREP=F.replace('const M=__R3(),mp=M.map,st=.5,s0=Math.round(W3.sOf(mp.p2t(p0))),s1=Math.round(W3.sOf(mp.p2t(p1)))',
               'const st=.5,s0=p0,s1=p1')
# 細接觸線、吊弦和軌旁欄杆的垂直投影不構成可遮雨的屋頂。
PREP=PREP.replace('if(Math.abs(ar)<.02)', 'if(Math.abs(ar)<.20*Math.max(.1,x1-x0,z1-z0))')
SCAN="""async ([start,end])=>{
  const D=W3._(),g=D.TILES,t=W3.tOf((start+end)/2);
  for(let i=0;;i++){
    W3.tick(t,45,0,.12);
    if(i>=5&&W3.ready(t)&&[...g.values()].every(v=>v.state==='on'))break;
    if(i>1400||W3.tileMessage(t))throw Error('無法載入 '+start+' '+W3.tileMessage(t));
    if(i%4===0)await new Promise(r=>setTimeout(r,4));
  }
  const root=g.get(Math.floor(start/2400));
  window.__H={...D,OO:[root.o[0]-root.g.position.x,root.o[1]-root.g.position.z]};
  window.__3=D.THREE;
  window.__SC={updateMatrixWorld(){D.scene.updateMatrixWorld(true)},traverse(fn){
    for(const b of g.values())b.g.traverse(fn)
  }};
  return __scan(start,end);
}"""
def main(keys):
    start=time.monotonic()
    with sync_playwright() as pw:
        b,p,err=launch(pw,320,200)
        try:
            p.evaluate('window.__keep=1;W3.draw=()=>{}')
            p.evaluate(PREP)
            for k in keys:
                rows=[]
                line={'K':'north','M':'north','C':'sea','L':'cheng'}[k]
                p.evaluate('id=>__ll(id)',line)
                route=json.loads((SRC/'H/ref/west.json').read_text())[k]
                for i in range(int(route['start']//TL),int(route['SL']//TL)+1):
                    a=max(round(route['start']),i*TL);e=min(round(route['SL']),(i+1)*TL)
                    if a>=e:continue
                    points=p.evaluate(SCAN,[a,e])
                    rows.extend(points)
                    print(k,i,len(points),round(time.monotonic()-start,2),flush=True)
                assert not err,err[:4]
                (WORK/(k+'-cover-scan.json')).write_text(json.dumps(compress(rows)))
        finally:b.close()
    refs={k:json.loads((WORK/(k+'-cover-scan.json')).read_text())for k in 'KMCL'}
    (SRC/'H/ref/west_cover.json').write_text(json.dumps(refs,separators=(',',':')))
if __name__=='__main__':main(sys.argv[1]if len(sys.argv)>1 else 'KMCL')
