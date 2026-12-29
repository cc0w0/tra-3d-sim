"""DBG 單線會車回歸。預設跑曾經同股的案例，--all 跑三種行車日設定。

python3 src/test/loopmeet.py
python3 src/test/loopmeet.py --all --line southlink

只在自動駕駛時省略繪圖。車身縱向重疊時，用 3D 畫車的座標、換股、側線內插算中心距。
行車日依遊戲規則處理，不行駛的車次會選下一個行駛日。
"""
import argparse
import json
from pathlib import Path
import sys

SRC = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SRC / 'H'))
from t import launch, sync_playwright

# 這些測例也要真的碰到兩班指定的車，避免刪掉或漏畫一列反而「通過」。
CASES = {
    'taitung': {'4521': ('w', '4516', '406'), '4516': ('w', '406', '4521'),
                '406': ('w', '4516', '4521'), '4537': ('w', '431', '324'),
                '21': ('u', '324', '4540'), '324': ('u', '21', '4540'),
                '4540': ('u', '443')},
    'south': {'3053': ('w', '3062'), '431': ('w', '132')},
    'southlink': {'3005': ('w',)},
}

# 第三股有些從奇數公尺開始，直接查實際畫面用的 sdOff，順行也要對得上。
OFFSETS = """()=>{
  const D=W3._(), keys=Object.keys(R3SIDE).filter(k=>k.startsWith('Xf|'));
  if(!keys.includes('Xf|關山'))throw Error('缺關山第三股');
  for(const k of keys){
    const [start,V]=R3SIDE[k],f=__yard.sdOff(k),r=__yard.sdOff('~'+k);
    for(let i=0;i<V.length;i++){
      const s=start+4*i;
      if(Math.abs(f(s)-V[i]/100)>.001||Math.abs(r(D.T_of('N',s))+V[i]/100)>.03)
        throw Error(k+' 兩向橫距不符 S'+s);
    }
  }
  return keys.length;
}"""

START = """async ([no,line,dir,a,b,day])=>{
  const $=id=>document.getElementById(id),choose=(id,value)=>{
    const s=$(id);s.value=value;
    if(s.value!==value)throw Error('選單缺項 '+id+' '+value);
    s.dispatchEvent(new Event('change'));
  };
  if(__g())$('bToMenu').click();
  W3.draw=()=>{};choose('selDay',day);$('svcQ').value=no;$('svcGo').click();
  choose('selLine',line);choose('selDir',dir);choose('selSvc',no);
  for(const [id,name] of [['selFrom',a],['selTo',b]]){
    const opt=[...$(id).options].find(x=>x.textContent.startsWith(name));
    if(!opt)throw Error(no+' 找不到 '+name);
    choose(id,opt.value);
  }
  for(const id of ['chkObs','chkDepot','chkThru'])$(id).checked=false;
  $('btnStart').click();
  if(__g()?.cfg.svc!==no)throw Error(no+' 開局失敗');
  for(let i=0;i<4000;i++){
    __step(1,16);
    if($('w3l').style.display==='none')return;
    if(i%4===0)await new Promise(r=>setTimeout(r,4));
  }
  throw Error(no+' 鋪軌逾時');
}"""

DRIVE = """()=>{
  const G=__g(),F=__fn,D=W3._(),M=F.M(),other=M.k==='S'?'N':'S',step=.25;
  const self=G.cfg.svc,seen=new Set(),prev=new Map(),limits=G.sidings.flatMap(q=>F.r3Zone(q));
  let nearest=Infinity,maxSpeed=0,seed=7;
  Math.random=()=>(seed=seed*16807%2147483647)/2147483647;
  for(const q of G.sidings){
    if(q.kh)continue;
    const key=q.nm||F.sideK(F.STOPS().find(st=>st.pos===q.p).n);
    if(R3SIDE[key])W3.prepareSide(q.p,M.p2t(q.p-42),q.a,key);
  }
  function point(car,z){
    const T=M.p2t(z),t=car.k===M.k?T:D.T_of(car.k,W3.sOf(T)),p=D.at(car.k,t),o=car.off?.(t)??0;
    return [p.gx+p.nx*o,p.gz+p.nz*o];
  }
  function check(a,b){
    const start=Math.max(a.begin,b.begin),end=Math.min(a.end,b.end);
    if(end<=start)return;
    seen.add(a.no);seen.add(b.no);
    for(let z=start;z<=end;z+=8){
      const p=point(a,z),q=point(b,z),gap=Math.hypot(p[0]-q[0],p[1]-q[1]);
      if(!(gap>=3))throw Error([self,a.no,b.no,'中心距',gap,'S',W3.sOf(M.p2t(z)),'秒',G.clock].join(' '));
      nearest=Math.min(nearest,gap);
    }
  }
  for(let i=0;i<90000&&!G.done;i++){
    const next=G.sched[G.k];if(!next)break;
    if(!G.doors){
      const d=next.st.pos-F.soAt(next.st)-G.pos;
      let v=F.limitAt(G.pos,G.T.len)/3.6-1;
      if(d>-3)v=Math.min(v,Math.sqrt(1.24*Math.max(0,d-.2)));
      if(G.sg?.lim<900)v=Math.min(v,Math.max(0,G.sg.lim/3.6-.5));
      for(const [a,b] of limits)if(G.pos<b+G.T.len&&G.pos>a-600)
        v=Math.min(v,Math.sqrt(144+1.1*Math.max(0,a-G.pos)));
      const delta=v-G.v;
      if(d<.25&&d>-3){F.setNotch(-7);if(G.v<1.2)G.v=0}
      else if(v<.06&&G.v<.4){F.setNotch(-5);G.v=0}
      else if(delta<-.05){F.setNotch(-1);G.v=Math.max(0,v,G.v-.3)}
      else F.setNotch(delta>1?5:delta>.3?2:0);
    }
    F.update(step);
    const cars=[{no:self,begin:G.pos-G.T.len,end:G.pos,k:M.k,off:W3.side}];
    for(const o of [G.onc,G.onc2]){
      if(!o?.rt)continue;
      const key=F.loopDraw(o.rt,o.z),last=prev.get(o.no);
      cars.push({no:o.no,begin:o.z,end:o.z+o.len,k:other,off:key&&__yard.sdOff(key)});
      if(key&&last&&Math.abs(last.clock+step-G.clock)<.001&&G.sg?.path)
        for(const {R,w,l} of G.sg.path.values())
          if(R===o.rt&&w!=='m'&&o.z<l.zh&&o.z+o.len>l.zl)
            maxSpeed=Math.max(maxSpeed,(last.z-o.z)*3.6/step);
      prev.set(o.no,{z:o.z,clock:G.clock});
    }
    if(G.wt){
      const o=G.wt;
      cars.push({no:o.no.split(' ').at(-2),begin:o.z-o.len,end:o.z,k:M.k,off:__yard.sdOff(F.sideK(o.n))});
    }
    if(G.ovt&&(W3.side(M.p2t(G.pos))||G.kh)){
      const o=G.ovt;
      cars.push({no:o.rt.no,begin:o.z,end:o.z+o.len,k:M.k});
    }
    for(let j=1;j<cars.length;j++)for(let i=0;i<j;i++)check(cars[i],cars[j]);
  }
  if(!G.done)throw Error(self+' 未到終點 '+G.sched[G.k]?.st.n+' '+G.clock);
  if(maxSpeed>45.05)throw Error(self+' 對向拐股超速 '+maxSpeed);
  seen.delete(self);
  return {trains:[...seen],min:nearest.toFixed(2),max:maxSpeed.toFixed(2)};
}"""


def cases(full, only_line):
    for row in json.loads((SRC / 'H/ref/tt.json').read_text()):
        no = row[0]
        for segment in row[5].split(';'):
            route, a, b = segment.split(':')
            line = route.removesuffix('~r')
            if line not in CASES or (only_line and line != only_line):
                continue
            if line == 'south':
                if '枋寮' not in (a, b):
                    continue
                if '潮州' in {x.split()[0] for x in row[6].split(',')}:
                    a, b = ('潮州', b) if b == '枋寮' else (a, '潮州')
            focus = CASES[line].get(no)
            if not full and not focus:
                continue
            for day in ('wsu' if full else focus[0]):
                expected = focus[1:] if focus and day == focus[0] else ()
                yield [no, line, 'r' if route.endswith('~r') else 'f', a, b, day], expected


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--all', action='store_true', help='含所有車次與三種行車日設定')
    parser.add_argument('--line', choices=CASES)
    args = parser.parse_args()
    jobs = list(cases(args.all, args.line))
    assert jobs
    with sync_playwright() as pw:
        browser, page, errors = launch(pw, 320, 200)
        try:
            print('第三股雙向', page.evaluate(OFFSETS), '站')
            for job, expected in jobs:
                page.evaluate(START, job)
                result = page.evaluate(DRIVE)
                missing = set(expected) - set(result['trains'])
                assert not missing, (job, '漏車', missing)
                assert not errors, (job, errors[:3])
                print(*job, result, flush=True)
        finally:
            browser.close()
    print(len(jobs), '組通過')


if __name__ == '__main__':
    main()
