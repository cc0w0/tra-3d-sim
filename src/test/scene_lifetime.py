"""DBG 版。實際畫出夜間會車、進出臺東、返回選單，核對物件所有權與回收。"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'H'))
from t import START, launch, sync_playwright


# glowT 會在第一次繪圖時才建立光斑和第二層光暈。只呼叫 train() 會漏測。
NIGHT = """() => {
  const {ren, scene, cam, TR_, st} = W3._();
  ren.shadowMap.enabled=false;
  __ll('south');
  st.s=2000;
  window.night={vw:320,vh:180,hz:75,foc:150,camX:0,camY:2.5,roll:0,ext:0,
    light:.15,top:'#101215',bot:'#101217',night:true,cloud:0,fogD:2100,
    hl:.5,dt:.016,run:false,len:160};
  const stats=()=>({...ren.info.memory,refs:ren.info.programs.reduce((n,p)=>n+p.usedTimes,0)});
  let pools=0,halos=0,visible=0,shared=0;
  const keep=new Set();
  function watch(x){
    if(keep.has(x))return;
    keep.add(x);
    x.addEventListener('dispose',()=>shared++);
  }
  function pass(){
    for(const ty of ['emu800','emu500']){
      W3.draw({...night,onc:{T:st.s+60,ty,n:4}});
      const r=TR_.get('on');
      if(r.pool.visible&&r.hl2.every(p=>p.visible))visible++;
      watch(r.pool.material);
      watch(r.pool.material.map);
      r.pool.geometry.addEventListener('dispose',()=>pools++);
      for(const p of r.hl2){
        watch(p.geometry);
        p.material.addEventListener('dispose',()=>halos++);
      }
    }
    W3.resetTrip();
    ren.render(scene,cam);
    return stats();
  }
  const base=pass();
  let end;
  for(let i=0;i<11;i++)end=pass();
  return {visible,pools,halos,shared,base,end};
}"""

# 即使尚未離開，完成後也無須保留供建模用的整份 JSON 和索引。
LOAD = """async ([id,s]) => {
  __ll(id);
  const {TILES}=W3._();
  window.visit=async s=>{
    const T=W3.tOf(s);
    for(let i=0;i<1200;i++){
      W3.tick(T,38,0,.15);
      if(i>3 && W3.ready(T) && [...TILES.values()].every(t=>t.state==='on'))return;
      if(i%4===0)await new Promise(r=>setTimeout(r,4));
    }
    throw Error('圖磚載入逾時 '+s);
  };
  window.tileRefs=[];
  const parse=JSON.parse;
  JSON.parse=function(text,...args){
    const data=parse(text,...args);
    if(data?.o&&data?.R)tileRefs.push([data.s[0],new WeakRef(data)]);
    return data;
  };
  try{await visit(s)}finally{JSON.parse=parse}
  return tileRefs.length;
}"""

# 臺東站附近有停放的 EMU3000，與運行中的同款車共用車體。駛離時保留運行車。
YARD = """async () => {
  const {TILES,train,ren,scene,cam,TR_}=W3._();
  const r=train('me','emu3000b',{n:12}),active=new Set(),common=new Set(),lost=new Set();
  const people=new Set(),released=new Set();
  for(const c of r.cars)c.traverse(o=>{if(o.geometry&&!o.isSprite)active.add(o.geometry)});
  for(const t of TILES.values())t.g.traverse(o=>{
    if(active.has(o.geometry))common.add(o.geometry);
    if(o.isInstancedMesh&&!o.geometry.keep&&o.instanceColor)people.add(o.material);
  });
  for(const g of common)g.addEventListener('dispose',()=>lost.add(g));
  for(const m of people)m.addEventListener('dispose',()=>released.add(m));
  const view={...night,ext:1,self:{key:'emu3000b',n:12}};
  W3.draw(view);
  const tiles=[...TILES.keys()];
  await visit(383000);
  W3.draw(view);
  if(TR_.get('me')!==r||TILES.has(145)||!ren.info.render.triangles)throw Error('停放車卸載條件不符');
  __ll('south');
  ren.render(scene,cam);
  return {tiles,common:common.size,lost:lost.size,people:people.size,released:released.size};
}"""

# 中斷載入後馬上換線，舊回呼不得保留圖磚或覆蓋同一編號的新圖磚。
CANCEL = """async () => {
  const {TILES}=W3._(),old=window.fetch,requests=[];
  window.fetch=(path,{signal})=>new Promise((resolve,reject)=>{
    requests.push(signal);
    signal.addEventListener('abort',()=>reject(signal.reason));
  });
  try{
    for(let i=0;i<5;i++){
      __ll('south');
      W3.tick(2600,1,0,.16);
    }
    __ll('south');
    const count=requests.length,pending=requests.filter(s=>!s.aborted).length;
    await new Promise(r=>setTimeout(r,0));
    return {count,pending,remaining:TILES.size,message:W3.tileMessage(2600)};
  }finally{window.fetch=old}
}"""

CAB = """() => {
  __step(1,16);
  const screens=W3.cab._scr(),canvases=new Set(),root=screens[0].M.parent;
  root.traverse(o=>{
    const c=o.material?.map?.image;
    if(c?.getContext)canvases.add(c);
  });
  if(![...canvases].some(c=>c.width===2048&&c.height===2048))throw Error('缺駕駛室貼圖冊');
  window.cabRefs=[...canvases].map(c=>new WeakRef(c));
  const before={...W3._().ren.info.memory};
  document.getElementById('bToMenu').click();
  if(__g())throw Error('沒有返回選單');
  return {before,after:{...W3._().ren.info.memory},screens:screens.length};
}"""
ALIVE = """() => {
  const live=cabRefs.map(ref=>ref.deref()).filter(Boolean);
  return {held:live.length,canvasMiB:live.reduce((v,c)=>v+c.width*c.height*4,0)/1048576};
}"""


def main():
    with sync_playwright() as pw:
        browser, page, errors = launch(pw, 320, 180, is_mobile=True, has_touch=True)
        try:
            page.set_default_timeout(180000)
            cdp = page.context.new_cdp_session(page)
            night = page.evaluate(NIGHT)
            print('夜間', json.dumps(night), flush=True)
            raw = {}
            for line, s in [('south',190450), ('taitung',349600)]:
                count = page.evaluate(LOAD, [line,s])
                assert count >= 3
                cdp.send('HeapProfiler.collectGarbage')
                raw[line] = page.evaluate("tileRefs.filter(([,r])=>r.deref()).map(([s])=>s)")
                heap = cdp.send('Runtime.getHeapUsage')['usedSize']/1048576
                print('建模後', line, count, '原始圖磚殘留', raw[line], 'heapMiB', round(heap,2), flush=True)
            yard = page.evaluate(YARD)
            print('停放車', json.dumps(yard), flush=True)
            cancel = page.evaluate(CANCEL)
            print('取消讀取', json.dumps(cancel), flush=True)
            cabs = []
            for style in ['local', 'local', 'semi', 'express']:
                assert page.evaluate(START, ['south','f',style,'彰化','枋寮','night','clear']) == 'none'
                data = page.evaluate(CAB)
                cdp.send('HeapProfiler.collectGarbage')
                data.update(page.evaluate(ALIVE))
                cabs.append(data)
                print('選單', style, json.dumps(data), flush=True)
            assert not errors, errors[:5]
            assert night['visible'] == night['pools'] == 24 and night['halos'] == 48
            assert night['shared'] == 0 and night['end'] == night['base']
            assert not any(raw.values()), raw
            assert yard['common'] > 0 and yard['lost'] == 0
            assert yard['people'] == 1 and yard['released'] == 0
            assert cancel['count'] >= 10 and not any(cancel[k] for k in ('pending','remaining','message'))
            assert all(d['screens'] > 0 and not d['held'] and d['before']['textures'] > d['after']['textures'] for d in cabs)
        finally:
            browser.close()


if __name__ == '__main__':
    main()
