"""DBG 版圖磚的生命週期測試。以 --full 檢查臺東至南樹林全段，--render 另驗 WebGL。"""
import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'H'))
from t import START, launch, sync_playwright

INIT = """() => {
  const {ren} = W3._();
  window.probe = {draw: W3.draw, tiles: [], seen: new WeakSet(), canvases: []};
  const create = document.createElement;
  document.createElement = function(tag,...args) {
    const e=create.call(this,tag,...args);
    if(tag==='canvas')probe.canvases.push(new WeakRef(e));
    return e;
  };
  W3.draw=()=>{};
  ren.shadowMap.enabled=false;
}"""
STEP = """async ([s, paint]) => {
  const D=W3._(),g=__g(),T=W3.tOf(s);
  g.paused=true;g.onc=g.onc2=g.ovt=g.wt=null;g.nextOnc=1e12;
  g.pos=__fn.M().t2p(T);g.v=0;
  for(let i=0;;i++){
    W3.tick(T,38,0,.15);
    if(i>3 && W3.ready(T) && [...D.TILES.values()].every(t=>t.state==='on'))break;
    if(i>2400)throw Error('圖磚載入逾時 '+s);
    if(i%3===0)await new Promise(ok=>setTimeout(ok,3));
  }
  if(paint){
    try { W3.draw=probe.draw; __step(1,16) } finally { W3.draw=()=>{} }
  }
  for(const [k,t] of D.TILES){
    if(probe.seen.has(t.g))continue;
    probe.seen.add(t.g);
    probe.tiles.push([k,new WeakRef(t.g)]);
  }
  const active=new Set([...D.TILES.values()].flatMap(t=>t.sig));
  const orphan={};
  for(const sig of Object.values(W3.sigs()).flat()){
    if(active.has(sig))continue;
    for(const k of ['lamp','go','rv','dwl','lamp2','pre']){
      if(k==='pre'?sig[k]?.length:sig[k]) orphan[k]=(orphan[k]||0)+1;
    }
  }
  return {s, active:[...D.TILES.keys()], orphan, sampled:probe.tiles.length};
}"""
MEM = """() => {
  const D=W3._(),alive=new Set([...D.TILES.values()].map(t=>t.g)),stale=[];
  for(const [key,ref] of probe.tiles){
    const g=ref.deref();
    if(g&&!alive.has(g))stale.push(key);
  }
  let bytes=0;
  for(const ref of probe.canvases){
    const c=ref.deref();
    if(c)bytes+=c.width*c.height*4;
  }
  return {held:stale.length, example:stale.slice(0,6),canvasMiB:+(bytes/1048576).toFixed(1), ...D.ren.info.memory};
}"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--full', action='store_true')
    parser.add_argument('--render', action='store_true')
    parser.add_argument('--west', action='store_true')
    args = parser.parse_args()
    # 位在每塊 35% 處會同時載入前一塊及後兩塊。
    points = list(range(146, 297, 4)) if args.full else [146, 158, 174, 202, 214, 229, 241, 264, 295]
    line = ['taitung', 'f', 'local', '臺東', '南樹林', 'day', 'clear']
    points += [174, 146]
    if args.west:
        line = ['south', 'f', 'local', '彰化', '枋寮', 'night', 'rain']
        points = (list(range(1, 105, 4)) if args.full else [1, 8, 19, 38, 53, 75, 79, 91, 103]) + [79, 1]
    with sync_playwright() as pw:
        browser, page, errors = launch(pw, 568, 320, is_mobile=True, has_touch=True)
        page.set_default_timeout(180000)
        page.evaluate(INIT)
        page.evaluate(START, line)
        cdp = page.context.new_cdp_session(page)
        results = []
        for i, tile in enumerate(points):
            data = page.evaluate(STEP, [(tile + .35) * 2400, args.render])
            if not args.full or i % 4 == 0 or i >= len(points)-3:
                cdp.send('HeapProfiler.collectGarbage')
                data.update(page.evaluate(MEM))
                data['heapMiB'] = round(cdp.send('Runtime.getHeapUsage')['usedSize']/1048576, 1)
                print(json.dumps(data, ensure_ascii=False), flush=True)
            results.append(data)
        browser.close()
        assert not errors, errors[:4]
        assert not any(r['orphan'] for r in results), '卸載圖磚後號誌仍保留燈具'
        assert not any(r.get('held') for r in results), '仍有已卸載的圖磚群組存活'
        # 繞行後回到原處，保留第一次出現的共用車種與引擎材質，不能累積沿途站牌。
        if args.full:
            assert results[-1]['canvasMiB'] < results[0]['canvasMiB'] + 64, '沿途貼圖畫布未回收'


if __name__ == '__main__':
    main()
