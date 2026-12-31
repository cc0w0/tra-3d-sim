"""DBG。原生 2560 × 1440 司機位，包含世界、駕駛台、天氣和儀表的繪製時間。
用固定速度移動鏡頭，省略物理進程和截圖傳輸，讀回像素等待 GPU 完成。
"""
from scene_lifetime import START, launch, sync_playwright

CASES = [
    ('taitung', 'express', '花蓮', '蘇澳新', 560965, 'day', 'heavy', 49),
    ('taitung', 'local', '花蓮', '蘇澳新', 561027, 'day', 'clear', 53),
    ('south', 'semi', '屏東', '枋寮', 218691, 'night', 'heavy', 42),
]

PREP = """async ([s,speed])=>{
  const g=__g(),D=W3._(),t=W3.tOf(s);
  let seed=1317;
  Math.random=()=>(seed=seed*16807%2147483647)/2147483647;
  Object.assign(g,{paused:true,pos:__fn.M().t2p(t),v:speed/3.6,atIdx:-1,notch:0,scOn:false,
    doors:false,lights:2,boot:null,onc:null,onc2:null,ovt:null,wt:null,bcAvg:0,
    wipMode:g.rainBase?3:0,wipP:0,wipT:0});
  g.k=Math.max(1,g.sched.findIndex(v=>v.st.pos>g.pos+6));
  __ext(0);
  for(let i=0;i<2300;i++){
    W3.tick(t,50,0,.2);
    if(i>6&&W3.ready(t)&&[...D.TILES.values()].every(v=>v.state==='on'))break;
    if(i===2299)throw Error('駕駛台測試圖磚未載入');
    if(i%3===0)await new Promise(r=>setTimeout(r,4));
  }
  W3.draw=window.paint;
  __step(1,10);
  const start=performance.now();
  try{
    for(let i=0;i<24;i++){
      performance.now=()=>start+i*1000/24;
      __ev('wxStep(1/24,W,H)');
      if(i%6===0||i===23)__step(1,1000/24);
    }
  }finally{delete performance.now}
}"""

MEASURE = """([mode,s])=>{
  const D=W3._(),g=__g(),gl=D.ren.getContext(),pixel=new Uint8Array(4);
  const pos=__fn.M().t2p(W3.tOf(s)),n=24,now=performance.now.bind(performance);
  W3.rayTracing(mode);
  const start=now(),step=1/24,weather=__ev('wxStep');
  const frame=i=>{
    performance.now=()=>start+(i+12)*1000*step;
    g.pos=pos+i*g.v*step;
    weather(step,innerWidth,innerHeight);__step(1,1000*step);
  };
  const finish=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
  try{
    for(let i=-8;i<0;i++)frame(i);
    finish();
    const t=now();
    for(let i=0;i<n;i++)frame(i);
    finish();
    const ms=now()-t;
    const stats=D.rayStats(),a=D.ren.domElement;
    if(stats.mode!==mode||!__ev('C3.on')||__ev('EXT')||gl.getError()||
       gl.isContextLost()||a.width!==2560||a.height!==1440)
      throw Error('解析度、鏡頭或 WebGL 狀態錯誤');
    if(g.rainBase>0&&!__ev('DROPS.length'))throw Error('擋風玻璃沒有雨滴');
    if(mode==='cinema'){
      const [lo,hi]=stats.film.band;
      if(!(lo>0&&hi>lo&&hi<=1))throw Error('前窗範圍錯誤');
      if(!W3.cab._scr().every(s=>s.q>=2))throw Error('儀表解析度不足');
    }
    return {mode,cab:__ev('cabKey()'),fps:+(1000*n/ms).toFixed(1),ms:+(ms/n).toFixed(1)};
  }finally{delete performance.now}
}"""


def main():
    with sync_playwright() as pw:
        browser,page,errors=launch(pw,2560,1440,device_scale_factor=1)
        page.set_default_timeout(180000)
        try:
            print(page.evaluate("""()=>{
              W3.qm('max');window.paint=W3.draw;
              window.AudioContext=window.webkitAudioContext=undefined;
              const g=W3._().ren.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');
              return g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER);
            }"""),flush=True)
            for line,train,a,b,s,tod,wx,speed in CASES:
                page.evaluate("""()=>{
                  if(__g())document.getElementById('bToMenu').click();
                  W3.draw=()=>{};W3.rayTracing('off');
                }""")
                page.evaluate(START,[line,'f',train,a,b,tod,wx])
                page.evaluate(PREP,[s,speed])
                for grade in ['off','ultra','cinema']:
                    print(s,wx,page.evaluate(MEASURE,[grade,s]),flush=True)
                assert not errors,errors[:4]
        finally:
            browser.close()


if __name__=='__main__':
    main()
