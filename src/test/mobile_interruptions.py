"""DBG Chromium 故障注入。檢查中斷、載入、接續與舊 API，不是 iPhone 實機測試。"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'H'))
from t import START, launch, sync_playwright


def ready(page):
    page.wait_for_function("window.W3?.ok&&window.__raf&&!document.getElementById('btnStart').disabled", polling=80)
    page.evaluate("W3.draw=()=>{}")


def boot_loss(page):
    # 第一包路線資料還在下載，主選單沒有遊戲實例時就遺失繪圖資源。
    page.add_init_script("""
      if(!sessionStorage.getItem('bootDelay')){
        sessionStorage.setItem('bootDelay','1');
        const get=window.fetch;
        window.fetch=(url,...args)=>String(url).split('?')[0]==='t/line.js'?new Promise(()=>{}):get(url,...args);
      }
    """)
    page.set_viewport_size({'width':390,'height':844})
    page.reload()
    assert page.evaluate("""()=>{
      if(W3.ok||W3.fail||__g())return false;
      const gl=document.getElementById('gl').getContext('webgl2');
      window.loss=gl.getExtension('WEBGL_lose_context');loss.loseContext();return true
    }""")
    page.wait_for_function("document.getElementById('w3l').innerText.includes('繪圖已中斷')",polling=50)
    assert '接著開' not in page.inner_text('#w3l')
    assert page.evaluate("""()=>{
      const b=document.querySelector('#w3l button'),r=b.getBoundingClientRect();
      return b===document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
    }"""),'直式提示擋住重新載入'
    page.set_viewport_size({'width':844,'height':390})
    with page.expect_navigation():
        page.evaluate('loss.restoreContext()')
    ready(page)
    assert page.evaluate('!__g()')
    print('初始圖資未下載完成時遺失 WebGL、恢復後回到主選單')


def startup(page):
    # 首次取得遠景時回傳錯檔，後一次才成功。載入前同時拿掉舊 Safari 缺少的 API。
    calls = []

    def far(route):
        calls.append(route.request.url)
        if len(calls) == 1:
            route.fulfill(status=200, body='W3T("far",{});')
        else:
            route.continue_()

    page.route('**/t/far2.js*', far)
    page.add_init_script("delete CanvasRenderingContext2D.prototype.roundRect;delete Array.prototype.at;delete Array.prototype.findLast")
    page.reload()
    ready(page)
    page.unroute('**/t/far2.js*')
    assert len(calls) == 2, calls
    page.evaluate("()=>{const q=document.getElementById('svcQ');q.focus();q.value='999999'}")
    page.keyboard.press('Enter')
    page.keyboard.press('Enter')
    assert page.evaluate("!__g()&&document.getElementById('svcMsg').innerText.includes('查無')")
    print('啟動錯檔重試、查無車次連按 Enter 未誤開')


def interruptions(page):
    assert page.evaluate(START, ['taitung','f','lanpi','花蓮','蘇澳新','day','clear']) == 'none'
    page.wait_for_function("__AU().ctx?.state==='running'", polling=50)
    assert page.evaluate("__g()?.T.comp==='lanpi'&&document.getElementById('ctrl').offsetHeight>0")
    # 工具列佔據下方、上方也有偏移時，藍皮車 18 格都能放下文字。觸控最上兩格。
    hits = page.evaluate("""()=>{
      Object.defineProperties(visualViewport,{height:{configurable:true,value:220},offsetTop:{configurable:true,value:11}});
      visualViewport.dispatchEvent(new Event('resize'));
      const rows=[...document.getElementById('lever').children];
      return rows.reverse().map(d=>{
        const r=d.getBoundingClientRect();
        if(r.top<11||r.bottom>231||r.height<parseFloat(getComputedStyle(d).fontSize))throw Error('裁切 '+d.textContent);
        return [r.x+r.width/2,r.y+r.height/2,Number(d.dataset.n)];
      })
    }""")
    assert len(hits)==18
    for x,y,n in hits[:2]:
        page.touchscreen.tap(x,y)
        assert page.evaluate('__g().notch')==n
    page.evaluate("delete visualViewport.height;delete visualViewport.offsetTop;visualViewport.dispatchEvent(new Event('resize'))")
    snap=page.evaluate("""()=>{
      const G=__g();G.doors=false;G.atIdx=-1;G.pos=G.sched[0].st.pos+209;
      window.visibility=h=>{
        Object.defineProperty(document,'hidden',{configurable:true,value:h});
        document.dispatchEvent(new Event('visibilitychange'));
      };
      G.lights=1;
      window.spoken=[];
      speechSynthesis.speak=u=>spoken.push(u.text);
      document.querySelector('.vAnn').dispatchEvent(new Event('change',{bubbles:true}));
      dispatchEvent(new KeyboardEvent('keydown',{code:'KeyL'}));
      visibility(true);
      return JSON.parse(localStorage.getItem('r3d_runs')).runs[0].sv
    }""")
    assert (snap['a'],snap['dp'])==('花蓮',209),snap
    page.wait_for_function("__AU().ctx.state==='suspended'",polling=50)
    page.wait_for_timeout(2100)
    assert page.evaluate("spoken.length===0&&__g().lights===1")
    page.evaluate("visibility(false)")
    page.wait_for_function("__AU().ctx.state==='running'",polling=50)
    assert page.evaluate("""()=>{
      const G=__g(),t=G.clock;__t=performance.now()+100;
      dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
      __step(3,80);dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
      return t===G.clock
    }""")
    page.evaluate("document.getElementById('bPause').click();visibility(true)")
    page.wait_for_function("__AU().ctx.state==='suspended'",polling=50)
    page.evaluate("visibility(false)")
    assert page.evaluate("__g().paused&&__AU().ctx.state==='suspended'")
    page.keyboard.press('p')
    page.wait_for_function("!__g().paused&&__AU().ctx.state==='running'",polling=50)
    # 用原本的 AudioContext 送出通話中斷狀態。第一次恢復被瀏覽器阻止，觸控後再試。
    assert page.evaluate("""async()=>{
      const a=__AU().ctx;let wake=0,quiet=0,active=false;
      Object.defineProperties(a,{
        state:{configurable:true,writable:true,value:'interrupted'},
        resume:{configurable:true,value:async()=>{wake++;if(!active)throw Error('需要觸控');a.state='running'}},
        suspend:{configurable:true,value:async()=>{quiet++;a.state='suspended'}}
      });
      a.dispatchEvent(new Event('statechange'));await Promise.resolve();
      dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch'}));
      active=true;dispatchEvent(new PointerEvent('pointerup',{pointerType:'touch'}));
      const resumed=a.state==='running';
      visibility(true);
      a.state='running';a.dispatchEvent(new Event('statechange'));
      const ok=resumed&&wake>=2&&quiet===2&&a.state==='suspended';
      delete a.state;delete a.resume;delete a.suspend;visibility(false);return ok
    }""")
    print('220 px 橫式、209 m 存檔、背景靜音與時間凍結、暫停及音效中斷恢復')


def through(page):
    page.evaluate("""()=>{
      const $=id=>document.getElementById(id);
      $('bToMenu').click();$('svcQ').value='301';$('svcGo').click();
      $('chkThru').checked=true;$('btnStart').click();
      const G=__g(),i=G.sched.length-1,s=G.sched[i];
      G.pos=s.st.pos;G.doors=true;G.atIdx=s.st.i;G.k=i;
      G.clock=s.arr;G.done=true;G.endT=4;G.score=514;
      visibility(true);
    }""")
    page.reload()
    ready(page)
    state=page.evaluate("""()=>{
      document.getElementById('nCon').click();
      const G=__g();return G&&[G.cfg.svc,G.cfg.thruI,G.sched[0].st.n,G.sched[G.sched.length-1].st.n,G.score];
    }""")
    assert state==['301',1,'枋寮','臺東',514],state
    print('到達跨線交界、頁面被回收後接續',state)


def tiles(page):
    page.evaluate("document.getElementById('bToMenu').click()")
    path='**/t/s240.js*'
    page.route(path,lambda route:route.fulfill(status=200,body='W3T("s240",{"o":[1,2]});'))
    page.evaluate("""()=>{
      const $=id=>document.getElementById(id),pick=(id,v)=>{
        const s=$(id);s.value=v;s.dispatchEvent(new Event('change'))
      };
      pick('selLine','suao');pick('selDir','f');pick('selTrain','local');
      $('btnStart').click();__step(2,50);
    }""")
    page.wait_for_function("""()=>{__step(1,50);return document.getElementById('w3status').textContent.includes('s240 載入失敗（格式錯誤）')}""",polling=80)
    assert page.is_visible('#w3back')
    page.evaluate("document.getElementById('w3back').click()")
    page.unroute(path)
    assert page.evaluate(START,['taitung','f','local','永樂','宜蘭','day','clear'])=='none'
    assert page.evaluate("W3._().TILES.get(240)?.state==='on'")
    page.evaluate("document.getElementById('bToMenu').click()")
    assert page.evaluate(START,['suao','f','local','蘇澳','宜蘭','day','clear'])=='none'
    assert page.evaluate("W3._().TILES.get(240)?.state==='on'")
    print('蘇澳支線圖磚格式錯誤、返回選單、改開正線及再開支線')


def loss(page):
    # 真正讓 WebGL context 在鋪軌時失效。按底下的繼續、重新開始都不能改動存檔。
    page.evaluate("""()=>{
      const G=window.tripBeforeLoss=__g();
      G.pos=__fn.M().t2p(615000);__step(1,16);
      if(!document.getElementById('w3l').offsetWidth)throw Error('尚未開始鋪軌');
      window.loss=W3._().ren.getContext().getExtension('WEBGL_lose_context');
      loss.loseContext()
    }""")
    page.wait_for_function("__g().paused",polling=50)
    assert page.evaluate("""()=>{
      document.getElementById('bResume').click();document.getElementById('bRestart').click();
      return tripBeforeLoss===__g()&&__g().paused&&document.getElementById('w3l').innerText.includes('接著開')
    }""")
    with page.expect_navigation():
        page.evaluate('loss.restoreContext()')
    ready(page)
    page.evaluate("document.getElementById('nCon').click()")
    assert page.evaluate("__g()?.cfg.train==='local'&&__g().sched[0].st.n==='蘇澳'")
    # 模擬儲存空間已滿。資源恢復也不應自行重新載入、丟掉僅存在記憶體的行程。
    page.evaluate("""()=>{
      Storage.prototype.setItem=()=>{throw new DOMException('full','QuotaExceededError')};
      const gl=document.getElementById('gl');
      gl.dispatchEvent(new Event('webglcontextlost',{cancelable:true}));
      gl.dispatchEvent(new Event('webglcontextrestored'));
    }""")
    page.wait_for_timeout(300)
    assert '無法儲存' in page.inner_text('#w3l')
    print('鋪軌時遺失 WebGL、恢復後重載接續、儲存空間已滿不自動重載')


def main():
    with sync_playwright() as p:
        browser,page,errors=launch(p,844,390,is_mobile=True,has_touch=True)
        try:
            page.set_default_timeout(90000)
            for test in (boot_loss,startup,interruptions,through,tiles,loss):
                test(page)
                assert not errors,errors[:3]
        finally:
            browser.close()


if __name__=='__main__':
    main()
