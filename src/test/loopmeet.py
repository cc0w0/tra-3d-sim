"""DBG 單線會車回歸。預設跑曾經同股的案例，--all 跑三種行車日設定。

python3 src/test/loopmeet.py
python3 src/test/loopmeet.py --all --line southlink

只在自動駕駛時省略繪圖。車身縱向重疊時，用 3D 畫車的座標、換股、側線內插算中心距。
行車日依遊戲規則處理，不行駛的車次會選下一個行駛日。
"""
import argparse
from pathlib import Path
import sys

SRC = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SRC / 'H'))
from t import launch, sync_playwright

# 這些測例也要真的碰到兩班指定的車，避免刪掉或漏畫一列反而「通過」。
CASES = {
    'north': {'127': ('w',), '110': ('s',), '1122': ('w',), '1127': ('w',)},
    'sea': {'171': ('w',), '178': ('s',), '2543': ('u',),'2558': ('w','145'),'2610': ('s','119')},
    'cheng': {'2600': ('w',), '2601': ('w',)},
    'taitung': {'4521': ('w', '4516', '406'), '4516': ('w', '406', '4521'),
                '408': ('w', '411'), '411': ('w', '408'),
                '406': ('w', '4516', '4521'), '4537': ('w', '431', '324'),
                '21': ('u', '324', '4540'), '324': ('u', '21', '4540'),
                '4540': ('u', '443'), '445': ('w', '4548'), '2': ('s', '419'),
                '4534': ('w',), '217': ('w',), '273': ('w',), '283': ('w',),
                '4027': ('w',), '4037': ('w',)},
    'south': {'3053': ('w', '3062'), '431': ('w', '132'), '3158': ('w', '3171'),
              '3218': ('w', '3231'), '554': ('w', '3217'), '3277': ('w', '386'),
              '3067': ('s', '2'), '2153': ('w',), '3117': ('w',), '3191': ('w',),
              '415': ('w', '7802'), '7201': ('w',), '3238': ('s','154','150')},
    'southlink': {'3005': ('w',), '306': ('w', '7801'), '301': ('w','7802'),
                  '3003': ('w','7802')},
    'suao': {'4112': ('w', '4123'), '4123': ('w', '4112')},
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

START = """async ([no,line,dir,a,b,day,skipTiles=false])=>{
  const $=id=>document.getElementById(id),choose=(id,value)=>{
    const s=$(id);s.value=value;
    if(s.value!==value)throw Error('選單缺項 '+id+' '+value);
    s.dispatchEvent(new Event('change'));
  };
  if(__g())$('bToMenu').click();
  W3.draw=()=>{};choose('selDay',day);$('svcQ').value=no;$('svcGo').click();
  choose('selLine',line);choose('selDir',dir);choose('selSvc',no);
  for(const [id,name] of [['selFrom',a],['selTo',b]]){
    const opt=[...$(id).options].find(x=>x.textContent.split("　",1)[0]===name);
    if(!opt)throw Error(no+' 找不到 '+name);
    choose(id,opt.value);
  }
  for(const id of ['chkObs','chkDepot','chkThru'])$(id).checked=false;
  $('btnStart').click();
  if(__g()?.cfg.svc!==no)throw Error(no+' 開局失敗');
  const actual=__g().sched.filter(e=>!e.st.dep);
  if(actual[0].st.n!==a||actual.at(-1).st.n!==b)throw Error(no+' 首末站不符 '+a+' '+b);
  if(skipTiles)return;
  for(let i=0;i<4000;i++){
    __step(1,16);
    if($('w3l').style.display==='none')return;
    if(i%4===0)await new Promise(r=>setTimeout(r,4));
  }
  throw Error(no+' 鋪軌逾時');
}"""

# 在有推算交會的站間檢查通過順序，其餘通過時刻必須和原始列一致。
CHECK_ROWS = """()=>{
  const rows=__ev('ttRows()');
  const passes=new Map(rows.filter(q=>!q.sg&&q.k==null).map(q=>[q.pos,q.pass]));
  const plans=__sg().L.filter(r=>r.pace?.reference&&!r.skip).map(r=>r.pace.reference);
  for(const p of __g().passes){
    if(!plans.some(a=>a.from<p.st.pos&&p.st.pos<a.to)&&passes.get(p.st.pos)!==p.t)
      throw Error(p.st.n+' 非交會區間的通過時刻被改動');
  }
  for(const a of plans){
    let last=a.start;
    for(const q of rows){
      if(q.k!=null||q.pos<=a.from||q.pos>=a.to)continue;
      if(!(q.pass>last&&q.pass<a.end))throw Error(q.n+' 交會通過順序');
      last=q.pass;
    }
  }
}"""

DRIVE = """options=>{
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
    const T=M.p2t(z),t=car.k===M.k?T:D.T_of(car.k,W3.sOf(T)),p=car.no===self?D.at(car.k,t):D.otherAt(car.k,t),o=car.off?.(t)??0;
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
  let late=0;
  for(let i=0;i<165000&&!G.done;i++){
    const next=G.sched[G.k];if(!next)break;
    if(!G.doors){
      const d=next.st.pos-F.soAt(next.st)-G.pos;
      let v=G.shunt||next.st.dep?Math.max(3,G.lim-.5)/3.6:
        Math.min((options?.speed||Infinity)/3.6,Math.min(G.T.max,F.limitAt(G.pos,G.T.len,F.la()))/3.6-1);
      if(!next.boundary&&d>-3)v=Math.min(v,Math.sqrt(1.24*Math.max(0,d-.2)));
      if(G.sg?.lim<900)v=Math.min(v,Math.max(0,G.sg.lim/3.6-.5));
      for(const [a,b] of limits)if(G.pos<b+G.T.len&&G.pos>a-600)
        v=Math.min(v,Math.sqrt(144+1.1*Math.max(0,a-G.pos)));
      const delta=v-G.v;
      if(!next.boundary&&d<.25&&d>-3){F.setNotch(-7);if(G.v<1.2)G.v=0}
      else if(v<.06&&G.v<.4){F.setNotch(-5);G.v=0}
      else if(delta<-.05){F.setNotch(-1);G.v=Math.max(0,v,G.v-.3)}
      else if(G.scMode)F.setNotch(delta>.3?Math.min(F.NP(G.T),Math.ceil(v*.36)*10):0);
      else F.setNotch(Math.round(F.NP(G.T)*(delta>1?1:delta>.3?.4:0)));
    }
    const stop=G.doors&&G.sched.find(e=>e.st.i===G.atIdx);
    F.update(step);
    if(options?.yard!=null&&G.dep?.i&&!G.done){
      const entry=G.dep.i,clearing=G.doors&&G.atIdx===entry.gi;
      if(options.yard<0?clearing:G.sched[G.k]?.st.dep&&G.pos-entry.P>=options.yard){
        __rl()[3]();
        window.dispatchEvent(new Event('pagehide'));
        return {key:entry.key,pos:G.pos,clock:G.clock,day:G.serviceDay,score:Math.round(G.score),
          results:G.results.length,doors:G.doors,max:(G.sched.length-1+(G.carryStops||0))*150};
      }
    }
    if(options?.saveAt&&G.clock>=options.saveAt){
      const s=F.sgSec().find(s=>G.pos>s.hp+2&&G.pos-G.T.len<s.cz);
      if(!s||s.hi?.n!==options.station)throw Error('未重現單線內讀檔 '+G.pos+' '+G.clock);
      __rl()[2](true);
      return [G.clock,G.pos,s.z0,s.z1];
    }
    if(stop&&!G.doors&&stop.dep!=null)late=Math.max(late,G.clock-stop.dep);
    if(G.done)break;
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
    if(G.ovt&&(W3.side(M.p2t(G.pos))||G.kh||G.ovt.path)){
      const o=G.ovt;
      cars.push({no:o.rt.no,begin:o.z,end:o.z+o.len,k:M.k,off:o.path&&__yard.sdOff(o.path)});
    }
    for(let j=1;j<cars.length;j++)for(let i=0;i<j;i++)check(cars[i],cars[j]);
  }
  if(!G.done)throw Error(self+' 未到終點 '+G.sched[G.k]?.st.n+' '+G.clock);
  if(maxSpeed>45.05)throw Error(self+' 對向拐股超速 '+maxSpeed);
  seen.delete(self);
  if(G.results.some(q=>q.est&&(q.boundary?(!q.pass||q.tot!==0):q.ts!==50)))throw Error(self+' 推算時間被扣分');
  if(['273','283','4027','4037'].includes(self)&&G.sched.at(-1).st.n==='南樹林'&&
     !G.results.some(q=>q.n==='南樹林'&&q.est))throw Error(self+' 缺推算終點');
  if(self==='217'&&G.results.some(q=>q.n==='八堵'))throw Error('217 八堵列入停靠');
  return {trains:[...seen],min:nearest.toFixed(2),max:maxSpeed.toFixed(2),late};
}"""


def cases(page,full,only_line):
    # 取遊戲合併支線後的實際端點，涵蓋西部幹線全部待避站、蘇澳支線和跨線列車。
    for row in page.evaluate('__TT().map(r=>[r[0],r[5]])'):
        no = row[0]
        for segment in row[1].split(';'):
            route, a, b = segment.split(':')
            line = route.removesuffix('~r')
            if line not in CASES or (only_line and line != only_line):
                continue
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
    with sync_playwright() as pw:
        browser, page, errors = launch(pw, 320, 200)
        try:
            jobs=list(cases(page,args.all,args.line))
            assert jobs
            print('第三股雙向', page.evaluate(OFFSETS), '站')
            for job, expected in jobs:
                # --all 仍走選單與開局流程，只省略繪圖和等待非必要圖磚。
                page.evaluate(START,[*job,args.all])
                page.evaluate(CHECK_ROWS)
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
