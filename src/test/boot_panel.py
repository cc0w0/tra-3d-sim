"""出庫清單回歸測試。先編 DBG 3D，直接開啟 2D、3D 兩份 HTML。"""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

SRC = Path(__file__).resolve().parents[1]
SHOTS = SRC / '素材/217/bug_出庫清單'

# 沿用 H/t.py 的逐幀方式。準備期間略過 3D 中間幀繪製，截圖時用真正的 WebGL。
INIT = """
window.requestAnimationFrame=f=>{window.nextFrame=f;return 1};
window.nowMs=0;
window.tick=(frames=1,ms=16)=>{
  for(let i=0;i<frames;i++){nowMs+=ms;nextFrame(nowMs)}
};
window.hit=id=>document.getElementById(id).click();
"""
START = """([no,depot])=>{
  const el=id=>document.getElementById(id);
  el('svcQ').value=no;hit('svcGo');
  const from=el('selFrom');
  from.value=[...from.options].find(o=>o.textContent.split("　",1)[0]==='萬榮').value;
  from.dispatchEvent(new Event('change'));
  for(const id of ['chkObs','chkSound','chkAnn','chkDepot']){
    el(id).checked=id==='chkDepot'&&depot;el(id).dispatchEvent(new Event('change'));
  }
  hit('btnStart');
  return [el('selSvc').value,el('selTrain').value,from.selectedOptions[0].textContent];
}"""
READY = """async()=>{
  if(!window.W3)return;
  const t=__fn.M().p2t(__g().pos);
  for(let i=0;i<500;i++){
    W3.tick(t,40,0,.2);
    if(W3.ready(t))return;
    await new Promise(r=>setTimeout(r,4));
  }
  throw Error('圖磚尚未載入');
}"""


def visible(pg, *ids):
    return [key for key in ids if pg.locator('#'+key).is_visible()]


def check_closed(pg):
    leftover = visible(pg, 'bootP', 'bOvr', 'tcms')
    assert not leftover, leftover


def start(pg, no='4503', depot=True):
    service, train, station = pg.evaluate(START, [no,depot])
    assert (service, train)==(no,'emu500') and station.startswith('萬榮')
    pg.evaluate(READY)
    assert pg.locator('#bootP').is_visible()==depot


def complete(pg):
    # 先完成充氣及制動試驗。最後一步故意不等 0.25 秒的例行重畫。
    pg.evaluate("""()=>{
      hit('bMult');hit('bMult');
      bootAct('batt');bootAct('panto');tick(4,250);
      bootAct('vcb');tick(26,250);
    }""")
    assert '回位' in pg.locator('#bootP').inner_text()
    pg.keyboard.press('n')
    pg.keyboard.press('l')
    pg.keyboard.press('f')
    pg.evaluate('tick(1,5)')
    assert pg.locator('#bootP').inner_text().count('●')==7


def capture(pg, name):
    pg.evaluate("""()=>{
      if(window.W3)W3.draw=drawFrame;
      tick();
      if(window.W3)W3.draw=()=>{};
    }""")
    pg.screenshot(path=SHOTS/(name+'.png'))


def main_flow(pg, label):
    start(pg)
    pg.evaluate("hit('bPause')")
    check_closed(pg)
    pg.evaluate("hit('bResume')")
    assert visible(pg,'bootP')
    complete(pg)
    capture(pg,label+'-七步完成')
    pg.evaluate('tick(8,250)')
    assert visible(pg,'bootP'), '倍速不應縮短最後一步的顯示時間'
    for _ in range(3):
        pg.keyboard.press('z')
    pg.evaluate('tick(5,250)')
    check_closed(pg)
    if label=='3D':
        assert pg.evaluate('__g().shunt && __g().v>0')
    capture(pg,label+'-出庫中')
    pg.evaluate("hit('bPause');hit('bRestart')")
    pg.evaluate(READY)
    assert pg.locator('#bootP').inner_text().count('○')==7
    complete(pg)
    pg.evaluate("hit('bPause');hit('bToMenu')")
    assert visible(pg,'menu')
    check_closed(pg)
    capture(pg,label+'-完成即回選單')
    start(pg,'4517',False)
    check_closed(pg)
    pg.evaluate("hit('bPause');hit('bToMenu')")
    start(pg)
    pg.evaluate("hit('bTC')")
    assert visible(pg,'tcms')
    pg.evaluate("hit('bPause');hit('bRestart')")
    pg.evaluate(READY)
    pg.evaluate('tick(16,250)')
    assert visible(pg,'tcms','bootP')==['bootP'], '未完成整備應繼續顯示'
    pg.evaluate("hit('bPause');hit('bToMenu')")
    check_closed(pg)


def end_flow(pg, label):
    start(pg)
    complete(pg)
    # 不需跑到終點，讓下一幀走遊戲本身的結算路徑。
    pg.evaluate("""()=>{
      hit('bTC');
      const g=__g();g.done=true;g.endT=0;
      tick();
    }""")
    assert visible(pg,'result')
    check_closed(pg)
    assert pg.evaluate('!__g().panel&&!__g().msgs.length')
    capture(pg,label+'-成績')
    pg.evaluate("hit('bAgain')")
    pg.evaluate(READY)
    assert pg.locator('#bootP').inner_text().count('○')==7
    complete(pg)
    pg.evaluate("""()=>{
      const g=__g(),st=g.sched[0].st;
      g.pos=st.pos-(window.__so?__so(st):g.so);g.v=0;
      if(window.__fn)__fn.setNotch(-__fn.NB(g.T));else g.notch=-8;
    }""")
    pg.evaluate(READY)
    pg.evaluate('tick()')
    assert pg.evaluate('!__g().shunt&&__g().doors')
    check_closed(pg)
    # 定位到下一站停車點後 20 公尺，觸發「就地開門」。
    pg.evaluate("""()=>{
      const g=__g(),st=g.sched[1].st;
      g.pos=st.pos-(window.__so?__so(st):g.so)+20;
      g.doors=false;g.atIdx=-1;g.v=0;
    }""")
    pg.evaluate(READY)
    pg.evaluate('tick()')
    assert visible(pg,'bOvr')
    pg.evaluate("hit('bPause')")
    check_closed(pg)
    pg.evaluate("hit('bResume')")
    assert visible(pg,'bOvr')
    pg.evaluate("hit('bPause');hit('bToMenu')")
    check_closed(pg)

    # 另走一次終點停妥的正常結算，停車提示應收起，成績表仍須保留。
    start(pg, depot=False)
    pg.evaluate("""()=>{
      const g=__g();g.k=g.sched.length-1;
      const st=g.sched[g.k].st;
      g.pos=st.pos-(window.__so?__so(st):g.so);
      g.doors=false;g.atIdx=-1;g.v=0;
    }""")
    pg.evaluate(READY)
    pg.evaluate('tick()')
    assert pg.evaluate('!!__g().panel && __g().done')
    pg.evaluate('tick(17,250)')
    assert visible(pg,'result') and '花蓮' in pg.locator('#resBody').inner_text()
    assert pg.evaluate('!__g().panel && !__g().msgs.length')
    check_closed(pg)
    pg.evaluate("hit('bMenu2')")
    check_closed(pg)
    assert visible(pg,'menu')


def resume_flow(pg):
    start(pg)
    complete(pg)
    # 運轉紀錄累積超過 300 m 才會存檔，分段定位後走正常的存檔與接續入口。
    pg.evaluate("tick();for(let i=0;i<5;i++){__g().pos+=75;tick()}")
    assert visible(pg,'bootP')
    pg.evaluate("hit('bPause');hit('bToMenu')")
    check_closed(pg)
    assert visible(pg,'nCon')
    pg.evaluate("hit('nCon')")
    pg.evaluate(READY)
    assert pg.evaluate("__g().cfg.svc==='4503'&&__g().cfg.carry.res&&!__g().boot")
    check_closed(pg)
    capture(pg,'3D-接著開')


def check(browser, three):
    label='3D' if three else '2D'
    pg=browser.new_page(viewport={'width':1280,'height':591},is_mobile=True,has_touch=True)
    errors=[]
    pg.on('pageerror',lambda error:errors.append(str(error)))
    pg.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    pg.add_init_script(INIT)
    pg.goto((SRC/('H/site/index.html' if three else 'tra_sim.html')).as_uri())
    pg.wait_for_function('!!window.nextFrame && !!window.bootAct',polling=100)
    if three:
        pg.wait_for_function('W3.ok || !!W3.fail',polling=100)
        assert pg.evaluate("W3.ok && typeof __g==='function'"), '請先編 DBG 測試版'
        pg.evaluate("window.drawFrame=W3.draw;void(W3.draw=()=>{})")
    pg.evaluate('tick(1,0)')
    main_flow(pg,label)
    print(label,'整備、延時收起、暫停、重新開始、回選單、換車通過',flush=True)
    if not three:
        # 2D 獨立檔沒有 DBG。只對後續定位測試在記憶體加上同名讀取入口。
        html=(SRC/'tra_sim.html').read_text().replace('window.bootAct=bootAct;',
                                                      'window.bootAct=bootAct;window.__g=()=>G;')
        pg.route('http://127.0.0.1/boot-test',lambda route:route.fulfill(content_type='text/html',body=html))
        pg.goto('http://127.0.0.1/boot-test')
        pg.evaluate('tick(1,0)')
    end_flow(pg,label)
    if three:
        resume_flow(pg)
    assert not errors,errors[:4]
    print(label,'成績、再駕駛、到始發站、過走按鈕'+('、接著開' if three else '')+'通過',flush=True)
    pg.close()


if __name__=='__main__':
    SHOTS.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.environ['CHROME'],
            args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        for three in (False, True):
            check(b,three)
        b.close()
