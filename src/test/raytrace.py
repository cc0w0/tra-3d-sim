"""DBG。用實際 WebGL 畫面檢查全線光追、雨天倒影、拍照累積與資源回收。

python3 src/test/raytrace.py
python3 src/test/raytrace.py --sweep          # 每個圖磚一個觀測點
python3 src/test/raytrace.py --sweep --reverse
python3 src/test/raytrace.py --sweep --cinema
python3 src/test/raytrace.py --benchmark --cinema
"""
import argparse
import json
import time

from scene_lifetime import LOAD
from t import START, launch, sync_playwright


# 用正式 draw 跑每個觀測點，保留圖磚和世界原點的更新。
# 從同一幀讀回幾個色彩，避免只測到程式建立而未實繪。
DRAW = """([mode,rain,night,ext=0])=>{
  const D=W3._(),ren=D.ren,g=ren.getContext();
  const settings={vw:400,vh:225,foc:275,hz:100,camX:0,camY:2.5,roll:0,
    ext,light:night?.15:rain?.76:1,top:night?'#101215':'#2684df',
    bot:night?'#101217':'#ddeef5',night,cloud:rain?.85:0,fogD:2080,
    hl:1,dt:.016,run:false,len:162,v:20,rainB:rain?1:0,rain:rain?.8:0,
    self:ext?{key:'emu800',n:8}:null};
  W3.rayTracing(mode);
  const base=ren.getRenderTarget();
  W3.draw(settings);
  const pixels=new Uint8Array(400*225*4);
  g.readPixels(0,0,400,225,g.RGBA,g.UNSIGNED_BYTE,pixels);
  let max=0,min=255;
  for(let i=0;i<pixels.length;i+=40){max=Math.max(max,pixels[i]);min=Math.min(min,pixels[i])}
  const gl=g.getError(),tiles=[...D.TILES.values()],s=Math.round(W3.sOf(D.st.s));
  if(gl||g.isContextLost()||base!==ren.getRenderTarget()||max-min<3)
    throw Error('繪圖狀態不符 '+[s,gl,min,max]);
  let bytes=0;
  for(const t of tiles){
    if(!t.rayIndex)continue;
    let n=0;
    if(t.rayIndex.near)throw Error('未釋放建模格網');
    for(const b of t.rayIndex.blocks.values()){
      if(b.rank||b.n*20!==b.buf.byteLength)throw Error('未壓縮圖磚');
      n+=b.buf.byteLength;
    }
    if(n>32768*20||n!==20*t.rayIndex.count)throw Error('圖磚容量異常');
    bytes+=n;
  }
  const r=D.rayStats();
  if(r.mode!==mode||r.active!==(mode!=='off'))throw Error('光追檔位錯誤 '+s);
  if(!r.active&&(r.bytes||r.materials||ren.info.programs.some(p=>/^Ray(Surface|Gather)$/.test(p.name))))
    throw Error('關閉後仍有光追資源');
  return {s,k:D.st.k,tiles:tiles.length,indexBytes:bytes,tf:W3.tun(),...r,...ren.info.memory};
}"""


# 暖機後推進相機，讀回像素等 GPU 結束。量的是 3D 繪製吞吐量，不含主迴圈或 UI。
BENCHMARK = """([mode,wet,ext])=>{
  const D=W3._(),g=D.ren.getContext(),origin=D.st.s,pixel=new Uint8Array(4);
  const view={vw:960,vh:540,hz:240,foc:624,camX:0,camY:2.5,roll:0,ext,night:false,
    top:wet?'#56687a':'#2684df',bot:wet?'#93a0ad':'#ddeef5',cloud:wet?.85:0,
    light:wet?.78:1,fogD:2100,hl:.6,dt:.016,run:false,len:159,v:20,
    rainB:wet?.92:0,rain:wet?.85:0,self:ext?{key:'emu800',n:8}:null};
  const finish=()=>g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,pixel);
  W3.rayTracing(mode);
  for(let i=0;i<8;i++)W3.draw(view);
  finish();
  const t=performance.now(),frames=48;
  for(let i=0;i<frames;i++){
    D.st.s=origin+.4*i;
    W3.draw(view);
  }
  finish();
  const elapsed=performance.now()-t;
  D.st.s=origin;
  if(g.getError()||g.isContextLost()||D.rayStats().mode!==mode)throw Error('無法量測 '+mode);
  return {mode,frameMs:+(elapsed/frames).toFixed(2),fps:+(1000*frames/elapsed).toFixed(1)};
}"""


def benchmark(page,cinema=False):
    print(page.evaluate("""()=>{
      const g=W3._().ren.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');
      return g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER);
    }"""),flush=True)
    for line,s,wet,ext in [('taitung',561020,False,0), ('southlink',319440,False,0),
                            ('taitung',560963,True,0), ('south',168916,True,1)]:
        page.evaluate(LOAD,[line,s])
        modes=['off','balanced','high','ultra']
        if cinema:
            modes.append('cinema')
        for mode in modes:
            print(line,s,page.evaluate(BENCHMARK,[mode,wet,ext]),flush=True)


def sweep(page, reverse, quality="ultra"):
    n, length, size = page.evaluate("()=>{const {LI}=W3._();return [LI.NT,LI.L[0],LI.TL]}")
    targets = []
    for i in range(n):
        s = min(length-600, (i+.5)*size)
        line = 'south' if s < 251900 else 'southlink' if s < 349500 else 'taitung'
        targets.append((line, i, s))
    targets += [('suao', 240, 576850), ('suao', 241, 579900)]
    if reverse:
        targets.reverse()
    previous = None
    start = time.monotonic()
    summary = []
    for line, idx, s in targets:
        if line != previous:
            page.evaluate(LOAD, [line+('~r' if reverse else ''), s])
            previous = line
        else:
            page.evaluate("s=>visit(s)", s)
        row = page.evaluate(DRAW, [quality, True, idx % 2 != 0])
        assert row['k'] == ('N' if reverse else 'S') and abs(row['s']-s)<2, row
        assert row['tiles']<=4 and row['faces'] and row['materials'], row
        if quality=='cinema':
            assert row['film']['atlas'] and row['film']['bloom'][0],row
        if row['tf'] == 1:
            assert not row['mirrors'], row
        summary.append(row)
        print(json.dumps(dict(line=line, tile=idx, **row)), flush=True)
    print(len(summary), '個圖磚', '順行' if reverse else '逆行',
          '光追索引峰值', max(r['indexBytes'] for r in summary), 'bytes',
          '耗時', round(time.monotonic()-start, 1), '秒', flush=True)


# 不動可見模型。在相機上方放一片只存在於求交資料中的遮棚，檢查真實陰影。
# 它未畫入色彩或深度緩衝，單純螢幕後製或固定調色無法通過。
SHADOW = """()=>{
  const D=W3._(),r=D.ren,gl=r.getContext(),t=D.TILES.get(Math.floor(W3.sOf(D.st.s)/2400));
  const cam=D.cam.position,x=cam.x-t.g.position.x,z=cam.z-t.g.position.z;
  const settings={vw:400,vh:225,foc:275,hz:100,camX:0,camY:2.5,roll:0,ext:0,
    light:1,top:'#2684df',bot:'#ddeef5',night:false,cloud:0,fogD:2080,
    hl:0,dt:.016,run:false,len:162,v:0,rainB:0,rain:0};
  const all=[...D.TILES.values()],old=all.map(t=>t.rayIndex);
  function shot(height,mode){
    const buf=new Int16Array([ -4096,height*64,-4096, 4096,height*64,-4096,
      -4096,height*64,4096, 32768+15000 ]);
    t.rayIndex={count:1,blocks:new Map([[0,{cx:x,cz:z,n:1,buf}]])};
    W3.rayTracing('off');W3.rayTracing(mode);
    W3.draw(settings);
    const pixels=new Uint8Array(300*60*4);
    gl.readPixels(50,12,300,60,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
    return pixels;
  }
  function darker(a,b){
    let n=0;
    for(let i=0;i<a.length;i+=4)if(a[i]+a[i+1]+a[i+2]-b[i]-b[i+1]-b[i+2]>12)n++;
    return n;
  }
  try{
    for(const q of all)q.rayIndex=null;
    const y=Math.ceil(cam.y);
    const off=darker(shot(y+28,'off'),shot(y+5,'off'));
    const on=darker(shot(y+28,'balanced'),shot(y+5,'balanced'));
    return {off,on};
  }finally{
    W3.rayTracing('off');
    all.forEach((q,i)=>q.rayIndex=old[i]);
  }
}"""


# 南澳露天月台。相機在車頭前，檢查畫面下方積水的燈色，避開車體與頭燈本身。
REFLECTION = """async (grade='ultra')=>{
  const D=W3._(),g=D.ren.getContext(),t=W3.tOf(560972),a=D.at('S',t+10),b=D.at('S',t-9);
  const pos=new D.THREE.Vector3(a.x-4.3*a.nx,a.h+1.81,a.z-4.3*a.nz);
  const photo={position:pos,yaw:Math.atan2(pos.x-b.x,pos.z-b.z),pitch:-.115,
    turn:0,tilt:0,zoom:1.05,travel:0};
  const o={vw:400,vh:225,ext:1,photo,light:.15,night:true,top:'#101215',bot:'#101217',
    cloud:.85,fogD:2100,dt:.016,run:false,len:162,v:0,rainB:1,rain:0,
    self:{key:'emu800',n:8}};
  // 車外取景會多要後方的圖磚，要等它也建完才核對釋放。
  for(let i=0;i<1600;i++){
    W3.tick(t,36,1,.15);
    if(i>4&&W3.ready(t)&&[...D.TILES.values()].every(q=>q.state==='on'))break;
    if(i===1599)throw Error('近車取景圖磚逾時');
    if(i%4===0)await new Promise(r=>setTimeout(r,4));
  }
  const amber=(mode,hl)=>{
    W3.rayTracing(mode);
    for(let i=0;i<3;i++)W3.draw({...o,hl});
    const rgb=new Uint8Array(180*84*4);
    g.readPixels(85,0,180,84,g.RGBA,g.UNSIGNED_BYTE,rgb);
    let lit=0;
    for(let i=0;i<rgb.length;i+=4)if(rgb[i]>120&&rgb[i]>rgb[i+2]+22)lit++;
    return lit;
  };
  const off=amber('off',1),lit=amber(grade,1),dark=amber(grade,0);
  return {off,lit,dark,mirror:D.rayStats().mirrors,error:g.getError()};
}"""


# 使用實際雨絲的頂點和片段著色器，測試遮雨、移動時重投影與換鏡後捨棄歷史。
CINEMA = """()=>{
  const D=W3._(),{ren,cam,scene,THREE:T,st}=D,g=ren.getContext();
  const rain=scene.children.find(m=>m.geometry?.attributes.sd&&m.material?.uniforms?.vel);
  const original=rain.material,hook=rain.onBeforeRender,start=st.s;
  const sky=scene.children.find(m=>m.material?.uniforms?.bl&&m.material?.uniforms?.dim);
  const skyMat=sky.material,proj=cam.projectionMatrix.clone();
  let actual;
  rain.onBeforeRender=(r,s,c,geometry,m)=>{if(m.name==='RayRain')actual=m};
  const view={vw:400,vh:225,foc:275,hz:100,camX:0,camY:2.5,roll:0,ext:0,
    light:.74,top:'#6279a1',bot:'#959dad',night:false,cloud:.9,fogD:2000,hl:1,
    dt:.016,run:false,len:162,v:20,rainB:1,rain:1};
  const render=delta=>{
    st.s=start+delta;W3.draw(view);
    if(!proj.equals(cam.projectionMatrix)||rain.material!==original||sky.material!==skyMat)
      throw Error('鏡頭或共用材質未還原');
    return D.rayStats().film.history;
  };
  W3.rayTracing('cinema');
  try{
    const history=[render(0),render(.4),render(18)];
    if(!actual)throw Error('雨絲未使用電影級材質');
    const geo=rain.geometry.clone(),sd=geo.attributes.sd;
    // 將樣本置於同一高度，測試遮棚只出現在求交樹中，不加入可見場景。
    geo.instanceCount=1600;
    for(let i=0;i<geo.instanceCount;i++){sd.setY(i,.5);sd.setW(i,.4)}
    const sc=new T.Scene,mesh=new T.Mesh(geo,actual);
    mesh.frustumCulled=false;sc.add(mesh);
    const u=actual.uniforms;
    const old=[u.off.value.clone(),u.ctr.value.clone(),u.al.value];
    const sample=height=>{
      const a=u.rtTree.value.image.data;
      a.set([-24,height-.01,-24,5,24,height+.01,24,1,-24,height,-24,32768,
             48,0,0,0,0,0,48,0]);
      u.rtTree.value.needsUpdate=true;u.rtEnd.value=5;
      u.off.value.set(0,0,0);
      cam.getWorldDirection(u.ctr.value);u.ctr.value.y=0;
      u.al.value=1;
      ren.render(sc,cam);
      const pixels=new Uint8Array(400*225*4);
      g.readPixels(0,0,400,225,g.RGBA,g.UNSIGNED_BYTE,pixels);
      let n=0;
      for(let i=0;i<pixels.length;i+=4)if(pixels[i]+pixels[i+1]+pixels[i+2]>9)n++;
      return n;
    };
    try{return {history,open:sample(30),roof:sample(3),gl:g.getError()}}
    finally{
      u.off.value.copy(old[0]);u.ctr.value.copy(old[1]);u.al.value=old[2];geo.dispose();
    }
  }finally{
    st.s=start;rain.onBeforeRender=hook;W3.rayTracing('off');
  }
}"""


def test(page,cinema=False):
    grade="cinema" if cinema else "ultra"
    assert page.evaluate("W3.rayTracing()") == 'off'
    page.evaluate(LOAD, ['taitung', 560963])
    page.evaluate(DRAW, ['off', False, False])
    shadow = page.evaluate(SHADOW)
    assert shadow['off'] == 0 and shadow['on'] > 300, shadow
    print('遮擋測試，變暗的像素',shadow,flush=True)
    if cinema:
        result=page.evaluate(CINEMA)
        print('雨絲和重投影',result,flush=True)
        assert result['history']==[False, True, False],result
        assert result['open']>120 and not result['roof'] and not result['gl'],result
    # led8.js 每三秒切換車外字樣，第一次繪製會額外上傳 360 × 130 的圖。
    # 只在固定位置重畫期間凍結時鐘，比對同一組圖，繼續載入前恢復計時。
    page.evaluate('performance.now=()=>12000')
    counts=[]
    for cycle in range(3):
        for mode in ['balanced','high','ultra']+(['cinema'] if cinema else [])+['off']:
            row = page.evaluate(DRAW,[mode, True, True, 1])
            assert row['mirrors'] == (0 if mode=='off' else 2), row
            if mode=='off':
                counts.append((row['textures'],row['geometries']))
            else:
                assert row['cars']>0 and row['faces']>0, row
    page.evaluate('delete performance.now')
    print('三輪全部關閉後貼圖、幾何',counts,flush=True)
    assert counts[1]==counts[2],counts
    reflection=page.evaluate(REFLECTION,grade)
    print('頭燈倒影暖色像素', reflection,flush=True)
    assert reflection['mirror']==2 and not reflection['error'],reflection
    assert reflection['lit']>max(reflection['off'],reflection['dark'])+30,reflection
    indices = page.evaluate("""()=>{
      window.refs=[...W3._().TILES.values()].map(t=>new WeakRef(t.rayIndex));
      return refs.length;
    }""")
    assert indices>1
    for line, s in [('taitung~r',528260),('south',190521),('south~r',218705),
                    ('southlink',319440),('southlink~r',307000),
                    ('suao',576850),('suao~r',579900)]:
        page.evaluate(LOAD,[line,s])
        row=page.evaluate(DRAW,[grade,True,True])
        assert row['k']==('N' if '~r' in line else 'S') and row['faces'],row
        assert not row['tf'] or not row['mirrors'],row
        print(line,s,'面數',row['faces'],'雨天反射面',row['mirrors'],flush=True)
    page.evaluate("W3.resetTrip(true)")
    page.context.new_cdp_session(page).send('HeapProfiler.collectGarbage')
    assert page.evaluate("refs.every(ref=>!ref.deref())&&!W3._().rayStats().active&&!W3._().TILES.size")
    page.evaluate("window.AudioContext=window.webkitAudioContext=undefined;W3.rayTracing('off')")
    page.tap('[data-g=set]')
    page.select_option('#menu .vRT',grade)
    page.tap('#nBack')
    page.evaluate(START,['taitung','f','semi','南澳','蘇澳新','night','heavy'])
    page.tap('#bPause')
    assert page.input_value('#pause .vRT')==grade
    for w,h in [(568,268),(640,360),(844,390)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(100)
        assert page.evaluate("""()=>[...document.querySelectorAll('#pause button,#pause select')].every(e=>{
          const r=e.getBoundingClientRect();
          return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        })"""),(w,h)
    page.select_option('#pause .vRT','balanced')
    assert page.input_value('#menu .vRT')=='balanced'
    page.select_option('#pause .vRT',grade)
    page.tap('#bPhoto')
    # 車外視角會增載圖磚。取樣須等本次鏡位該載的圖磚建完才開始計數。
    page.evaluate('''async()=>{
        const t=W3._().st.s;
        for(let i=0;i<1200;i++){
          W3.tick(t,54,1,.2);
          if(i>5&&W3.prog(t)>=.999) return;
          if(i%4===0)await new Promise(r=>setTimeout(r,4));
        }
        throw Error('照片圖磚逾時');
    }''')
    limit=32 if cinema else 16
    result=page.evaluate("n=>{__step(n+2,16);return W3._().rayStats()}",limit)
    assert result['photoSamples']==limit,result
    if cinema:
        assert result['film']['photoFrames']==32 and result['film']['side'],result
        assert page.locator('#photoSave.exposed').count()==1
        assert page.evaluate('''()=>{
          const {ren,cam}=W3._();
          __step(1,16);
          const a=ren.domElement.toDataURL(),proj=cam.projectionMatrix.clone();
          __step(4,16);
          return a===ren.domElement.toDataURL()&&proj.equals(cam.projectionMatrix);
        }'''),'拍照完成後畫面改變或投影未還原'

    page.keyboard.down('w')
    assert page.evaluate("()=>{__step(1,55);return W3._().rayStats().photoSamples}") == 1
    page.keyboard.up('w')
    page.tap('#photoExit')
    page.tap('#bToMenu')
    assert page.evaluate("!W3._().TILES.size&&!W3._().rayStats().active")
    page.reload()
    page.wait_for_function('window.W3?.ok', polling=150)
    assert page.input_value('#menu .vRT')==grade
    print('雙向、觸控、拍照取樣、換線回收與偏好保存通過', flush=True)


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    mode=cli.add_mutually_exclusive_group()
    mode.add_argument('--sweep',action='store_true')
    mode.add_argument('--benchmark',action='store_true')
    cli.add_argument('--reverse',action='store_true')
    cli.add_argument('--cinema',action='store_true')
    opt=cli.parse_args()
    with sync_playwright() as pw:
        if opt.benchmark:
            browser,page,errors=launch(pw,960,540)
        else:
            browser,page,errors=launch(pw,568,320,is_mobile=True,has_touch=True)
        try:
            page.set_default_timeout(180000)
            if opt.benchmark:
                benchmark(page,opt.cinema)
            elif opt.sweep:
                sweep(page,opt.reverse,'cinema' if opt.cinema else 'ultra')
            else:
                test(page,opt.cinema)
            assert not errors,errors[:5]
        finally:
            browser.close()
