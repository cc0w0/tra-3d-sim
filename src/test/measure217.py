"""在同一台機器單獨執行，R3D 可指定保留的 DBG 版。輸出逐格測量。"""
import json
import sys
from pathlib import Path
from statistics import mean

sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'H'))
from t import R3D, launch, START, sync_playwright

# 車站、平地、橋面、山區、長隧道、南澳前、永樂後、短隧道入口
POINTS = [505040,511790,518315,523345,548600,559770,575856,576105]
BENCH = """async s=>{
 const g=__g(),d=W3._(),m=__fn.M(),ren=d.ren,gl=ren.getContext();
 g.paused=true;g.onc=g.ovt=null;g.v=0;
 for(let i=0;i<500;i++){
   g.pos=m.t2p(s);W3.tick(s,45,0,.1);
   if(i>4&&W3.ready(s)&&[...d.TILES.values()].every(t=>t.state==='on'))break;
   if(i===499)throw Error("圖磚未就緒 "+s);
   await new Promise(r=>setTimeout(r,3));
 }
 const pixel=new Uint8Array(4),rows=[];
 W3.draw=window.paint;
 for(let i=-2;i<5;i++){
   g.pos=m.t2p(s+i*.5);
   ren.info.autoReset=false;ren.info.reset();const start=performance.now();
   __step(1,16);
   // 強制等待這一幀完成，避免把 GPU 排隊時間當成 FPS
   gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
   const ms=performance.now()-start,info=ren.info.render;
   if(i>=0)rows.push([s,i,info.triangles,info.calls,ms]);
 }
 W3.draw=()=>{};
 return rows;
}"""

if __name__=='__main__':
    with sync_playwright() as pw:
        b,pg,errors=launch(pw,844,390,is_mobile=True,has_touch=True)
        pg.evaluate('window.paint=W3.draw;void(W3.draw=()=>{})')
        pg.evaluate(START,['taitung','f','local','花蓮','蘇澳新','day','clear'])
        rows=[]
        for s in POINTS:
            frames=pg.evaluate(BENCH,s)
            assert all(f[2] and f[3] for f in frames)
            rows.extend(frames)
            print(s,frames,flush=True)
        b.close()
        assert not errors,errors
    print(json.dumps(dict(bytes=(Path(R3D)/'H/site/index.html').stat().st_size,
                          triangles=mean(r[2] for r in rows),calls=mean(r[3] for r in rows),
                          fps=1000/mean(r[4] for r in rows),frames=rows)))
