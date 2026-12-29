"""DBG。實繪兩趟 217 次場景並回臺東，監看圖磚內部物件、區段材質與 WebGL 計數。"""
import json
from tile_lifetime import INIT, MEM, START, STEP, launch, sync_playwright


TAG = """() => {
  const {M,TILES,tC,yardTemplates}=W3._();
  probe.interior??=[];probe.marked??=new WeakSet();
  function mark(o,kind){
    if(!o||probe.marked.has(o))return;
    probe.marked.add(o);
    probe.interior.push([kind,new WeakRef(o)]);
  }
  const shared=new Set(Object.keys(M).filter(k=>!k.startsWith('nl')).map(k=>M[k]?.map));
  for(const [key,m] of Object.entries(M)){
    if(!key.startsWith('nl'))continue;
    mark(m,key);
    if(!shared.has(m.map))mark(m.map,key+'.map');
  }
  for(const [k,t] of TILES){
    if(k<208||k>294)continue;
    t.g.traverse(o=>{
      if(!o.isMesh||o.isInstancedMesh||o.isSprite)return;
      mark(o,'mesh '+k);
      if(!o.geometry.keep)mark(o.geometry,'geometry '+k);
    });
    // 同一塊有時也停著其他區段共用的列車。按樣板識別碼追蹤各自的資源。
    for(const id of t.yard||[])if(yardTemplates.has(id)){
      tC[id].traverse(o=>{
        if(!o.isMesh)return;
        for(const m of Array.isArray(o.material)?o.material:[o.material]){
          mark(m.map,'parked '+id);
          mark(m.emissiveMap,'parked '+id);
        }
      });
    }
  }
}"""

END = """()=>{
  const {M,ren,tC,yardTemplates,WLM,TILES,TR_}=W3._();
  const live={},shared={},owners=new Set;
  const visit=o=>{
    if(!o.isMesh)return;
    for(const m of Array.isArray(o.material)?o.material:[o.material]){
      if(m.map)owners.add(m.map);
      if(m.emissiveMap)owners.add(m.emissiveMap);
    }
  };
  for(const t of TILES.values())t.g.traverse(visit);
  for(const r of TR_.values())for(const c of r.cars)c.traverse(visit);
  for(const [k,ref] of probe.interior){
    const o=ref.deref();
    if(!o)continue;
    const records=owners.has(o)?shared:live;
    records[k]=(records[k]||0)+1;
  }
  return {tracked:probe.interior.length,live,shared,region:Object.keys(M).filter(k=>k.startsWith('nl')),
    templates:Object.keys(tC).sort(),parked:[...yardTemplates.keys()].sort(),windows:WLM.length,
    programs:ren.info.programs.reduce((n,p)=>n+p.usedTimes,0)};
}"""


def main():
    with sync_playwright() as pw:
        browser, page, errors = launch(pw, 480, 270, is_mobile=True, has_touch=True)
        try:
            page.set_default_timeout(180000)
            page.evaluate(INIT)
            assert page.evaluate(START, ['taitung','f','local','臺東','南樹林','day','clear']) == 'none'
            cdp = page.context.new_cdp_session(page)
            results = []
            for turn in range(3):
                page.evaluate("probe.interior=[];probe.marked=new WeakSet()")
                for ti in ([] if turn == 0 else [208, 217, 225, 233, 241, 274, 294]):
                    step = page.evaluate(STEP, [(ti + .35)*2400, True])
                    assert not step['orphan'], step
                    page.evaluate(TAG)
                page.evaluate(STEP, [351240, True])
                cdp.send('HeapProfiler.collectGarbage')
                stats = {**page.evaluate(MEM), **page.evaluate(END)}
                results.append(stats)
                print('回到臺東', turn, json.dumps(stats, ensure_ascii=False), flush=True)
            assert not errors, errors[:3]
            for r in results[1:]:
                assert not r['held'] and not r['region'] and r['tracked'] > 100
                assert not r['live'], r['live']
                assert r['canvasMiB'] <= results[0]['canvasMiB'] + 1
            for k in ('geometries','textures','programs','canvasMiB','templates','parked','windows'):
                assert results[1][k] == results[2][k], (k, results)
        finally:
            browser.close()


if __name__ == '__main__':
    main()
