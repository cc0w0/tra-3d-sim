"""實跑清車、入庫及終點結算中斷，並重查重新選同班車的聯鎖車站。"""
from loopmeet import START, DRIVE, launch, sync_playwright


CHECK = """before=>{
  const G=__g(),log=__rl()[1].runs[0],entry=G?.dep?.i;
  if(!entry||entry.key!==before.key||!log.sv?.yard||log.ok)throw Error('入庫進度遺失');
  if(Math.abs(G.pos-before.pos)>.05||Math.abs(G.clock-before.clock)>.52||
     G.results.length!==before.results||Math.round(G.score)!==before.score||
     G.doors!==before.doors||G.pendingAdv!==before.doors||G.serviceDay!==before.day||
     (G.sched.length-1+G.carryStops)*150!==before.max)
    throw Error(JSON.stringify([before,G.pos,G.clock,G.score,G.results.length,G.serviceDay,G.carryStops]));
  if(G.doors?G.atIdx!==entry.gi||G.dwellEnd<G.clock:!G.sched[G.k].st.dep)
    throw Error('站內階段錯誤');
  return [entry.key,Math.round(G.pos-entry.P),G.doors,G.serviceDay,G.score];
}"""

DONE = """max=>{
  const G=__g(),entry=G.dep.i;
  if(!G.done||G.resultShown)throw Error('未能在結算前測試');
  window.dispatchEvent(new Event('pagehide'));
  const r=JSON.parse(localStorage.getItem('r3d_runs')).runs[0];
  if(r.sv||!r.ok||r.mx!==max||r.sc!==Math.round(G.score)||
      G.results.filter(s=>s.n===entry.st).length!==1||G.results.filter(s=>s.dp).length!==1)
    throw Error(JSON.stringify([r,G.results]));
  return [r.no,r.at,r.sc,r.mx,r.rk];
}"""

STATIONS = """()=>{
  const F=__fn,rt=F.RTL(),stops=F.STOPS();
  let count=0;
  for(const r of rt.L.concat(rt.F))for(const e of r.A){
    if(e.st!==stops[e.st.i])throw Error('重用舊車站 '+[r.no,e.st.n]);
    count++;
  }
  if(!count)throw Error('缺其他車');
  return count;
}"""


def reload(page):
    page.reload()
    page.wait_for_function("window.W3?.ok&&!!window.__raf", polling=100)
    page.evaluate("W3.draw=()=>{}")


def main():
    with sync_playwright() as pw:
        browser, page, errors = launch(pw, 640, 360, is_mobile=True, has_touch=True)
        try:
            page.set_default_timeout(120000)
            for no,d,a,b in [('3191','f','嘉義','潮州'),('3320','r','枋寮','新左營')]:
                page.evaluate(START, [no,'south',d,a,b,'u',True])
                assert page.evaluate("!!__g()?.dep?.i"), no
                print('出發',no,flush=True)
                for stop in [-1, 85, 325]:
                    before=page.evaluate(DRIVE, {'yard':stop})
                    print('存檔',before,flush=True)
                    assert before.get('doors')==(stop<0) and before['day']==0, before
                    # 新選單選平日，接續的原趟仍用週日。
                    page.evaluate("localStorage.setItem('r3d_day','w')")
                    reload(page)
                    page.evaluate("document.getElementById('nCon').click()")
                    print(no,stop,page.evaluate(CHECK,before),flush=True)
                page.evaluate(DRIVE,{})
                result=page.evaluate(DONE,before['max'])
                reload(page)
                assert page.evaluate("__rl()[1].runs[0].ok&&!__rl()[1].runs[0].sv")
                print('結算前已存',result,flush=True)
            again=START.replace("choose('selDay',day);","")
            assert again!=START
            for no,d,a,b in [('4516','r','宜蘭','臺東'),('406','r','樹林','臺東'),('4521','f','臺東','花蓮')]:
                args=[no,'taitung',d,a,b,'w',True]
                page.evaluate(START,args)
                page.evaluate(again,args)
                print(no,'重新選車',page.evaluate(STATIONS),page.evaluate(DRIVE,{}),flush=True)
            assert not errors,errors[:3]
        finally:
            browser.close()


if __name__ == '__main__':
    main()
