"""車次搜尋。預設用根目錄正式版，也可指定 --debug、--webkit、--all。"""
import argparse
import functools
import http.server
import os
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

from release_mobile import Quiet

ROOT = Path(__file__).resolve().parents[2]
READY = """()=>window.W3?.ok && !document.querySelector('#btnStart').disabled"""


def search(page, mode, no):
    page.fill('#svcQ', no)
    if mode == 'tap':
        page.tap('#svcGo')
    else:
        page.keyboard.press('Enter')


def check_selection(page, no):
    assert page.is_visible('#menu[data-p="go"]') and page.is_visible('#btnStart'), no
    assert page.input_value('#svcQ') == page.input_value('#selSvc') == no
    assert page.inner_text('#nHn') == no+' 次'
    assert page.input_value('#selTrain')
    assert int(page.input_value('#selFrom')) < int(page.input_value('#selTo'))


def test(browser, url, mode, all_services):
    mobile = mode == 'tap'
    page = browser.new_page(viewport={'width':844 if mobile else 1100, 'height':390 if mobile else 660},
                            is_mobile=mobile, has_touch=mobile)
    page.set_default_timeout(65000)
    pending, docs, errors, tiles = [], [], [], []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.on('crash', lambda _: errors.append('分頁當機'))

    def track(req):
        if req.resource_type == 'document':
            docs.append(req.url)
        if req.url.split('?',1)[0].rsplit('/',1)[-1].removesuffix('.js').isdigit():
            tiles.append(req.url)
    page.on('request', track)
    try:
        # 首頁有輸入框但貼圖還沒下載完成。舊版會導向 index.html? 而丟失輸入。
        page.route('**/t/tex0.js*', lambda route: pending.append(route))
        page.goto(url, wait_until='commit')
        page.wait_for_selector('#svcQ')
        assert page.evaluate("document.readyState==='loading'&&!window.W3")
        if mobile:
            search(page,mode,'22')
            assert page.get_attribute('#nQ','data-pending')=='22'
            page.fill('#svcQ','238')
            assert page.get_attribute('#nQ','data-pending') is None
            assert not page.inner_text('#svcMsg')
        search(page, mode, '217')
        assert page.is_visible('#svcMsg') and '載入' in page.inner_text('#svcMsg')
        assert len(pending) == len(docs) == 1, (mode, docs)
        pending[0].continue_()
        page.wait_for_function(READY, polling=100)
        check_selection(page, '217')
        assert page.input_value('#selLine') == 'taitung'
        assert page.eval_on_selector('#selFrom', "s=>s.selectedOptions[0].textContent.startsWith('花蓮')")
        page.evaluate("""()=>{
          window.calls={line:0,draw:0,tick:0};
          for(const key of Object.keys(calls)){
            const f=W3[key];
            W3[key]=function(...args){calls[key]++;return f.apply(this,args)};
          }
          window.home=()=>{
            for(let i=0;i<4&&document.querySelector('#menu').dataset.p!=='home';i++)
              document.querySelector('#nBack').click();
          };
          home();
        }""")
        # 失焦不搜尋。組字與無效輸入不能啟動駕駛，也不能殘留前一班的成功訊息。
        page.fill('#svcQ','238')
        page.locator('#svcQ').blur()
        assert page.is_visible('#menu[data-p="home"]') and page.evaluate('calls.line') == 0
        page.eval_on_selector('#svcQ', """q=>q.dispatchEvent(new KeyboardEvent('keydown',
          {key:'Enter',code:'Enter',isComposing:true,bubbles:true,cancelable:true}))""")
        assert page.is_visible('#menu[data-p="home"]') and page.evaluate('calls.line') == 0
        search(page, mode, '999999')
        assert '查無' in page.inner_text('#svcMsg')
        assert page.is_visible('#menu[data-p="home"]') and page.evaluate('calls.line') == 0
        for no in ['4003','22','3277','217']:
            page.evaluate('home();calls.line=0')
            search(page,mode,no)
            check_selection(page,no)
            assert page.evaluate('calls.line') == 1, (mode,no,'重複切換路線')
        # 模擬路線切換拋錯。保留可見的搜尋表單，重試同車次可以回到準備頁。
        page.evaluate("""()=>{
          home();
          document.getElementById('selSvc').value='';
          const line=W3.line;
          W3.line=function(){W3.line=line;throw Error('測試切線失敗')};
        }""")
        search(page,mode,'4003')
        assert page.is_visible('#menu[data-p="home"]') and '載入失敗' in page.inner_text('#svcMsg')
        assert page.input_value('#svcQ')=='4003'
        page.evaluate("calls.line=0")
        search(page,mode,'4003')
        check_selection(page,'4003')
        assert page.evaluate('calls.line')==1
        if all_services:
            total = page.locator('#svcDL option').count()
            assert total>0
            for i in range(0,total,15):
                bad = page.evaluate("""i=>{
                  const $=id=>document.getElementById(id);
                  const list=[...$('svcDL').options].slice(i,i+15),bad=[];
                  for(const {value:n} of list){
                    $('svcQ').value=n;calls.line=0;$('svcGo').click();
                    if(calls.line>1||$('selSvc').value!==n||!$('selTrain').value||
                       !(+$('selFrom').value<+$('selTo').value)||!$('btnStart').offsetWidth||
                       $('nHn').textContent!==n+' 次')bad.push(n);
                  }return bad;
                }""", i)
                assert not bad, bad
            print('查詢清單',total,flush=True)
        page.wait_for_timeout(400)
        assert page.evaluate('calls.tick===0&&calls.draw===0'), page.evaluate('calls')
        assert not tiles and docs==[url] and not errors, (tiles,docs,errors)
        print(mode,'冷啟動保留車次、單次搜尋、失焦與無效輸入、選單不建模通過',flush=True)
    finally:
        page.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--all',action='store_true')
    parser.add_argument('--debug',action='store_true')
    parser.add_argument('--webkit',action='store_true')
    args=parser.parse_args()
    root=ROOT/'src/H/site' if args.debug else ROOT
    handler=functools.partial(Quiet,directory=str(root))
    with http.server.ThreadingHTTPServer(('127.0.0.1',0),handler) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url=f'http://127.0.0.1:{server.server_port}/index.html'
        with sync_playwright() as pw:
            if args.webkit:
                browser=pw.webkit.launch(executable_path=os.getenv('WEBKIT'))
            else:
                browser=pw.chromium.launch(executable_path=os.environ['CHROME'],
                    args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
            try:
                for mode in ['tap','enter']:
                    test(browser,url,mode,args.all and mode=='tap')
            finally:
                browser.close()
                server.shutdown()
