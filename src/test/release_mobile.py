"""在根目錄正式版用手機橫式觸控，從找車到進入駕駛室。需要先執行 bash src/release.sh。"""
import functools
import http.server
import os
from pathlib import Path
import threading

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def drive(browser, url, no, station):
    page = browser.new_page(viewport={'width': 844, 'height': 390}, is_mobile=True, has_touch=True)
    page.set_default_timeout(90000)
    errors = []
    tiles = set()

    def response(r):
        if r.status >= 400:
            errors.append((r.status, r.url))
        elif '/t/' in r.url:
            tiles.add(r.url.split('/')[-1].split('?',1)[0])

    page.on('response', response)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('requestfailed', lambda r: errors.append((r.url, r.failure)))
    try:
        page.goto(url)
        page.wait_for_function("window.W3 && (W3.ok || W3.fail)", polling=150)
        assert page.evaluate("W3.ok && !window.__fn && !window.__g"), '正式版 3D 未就緒或混入 DBG'
        page.fill('#svcQ', no)
        page.tap('#svcGo')
        page.wait_for_selector('#btnStart:visible')
        # 161 搜尋先帶到南港所在的可玩路段。從路線頁切到彰化往枋寮，
        # 再選同一班，不能讓兩種入口或兩個路段互相替代。
        if no=='161' and station=='彰化':
            assert page.input_value('#selLine')=='north'
            page.tap('#nBack')
            page.tap('#nBack')
            page.tap('#nLines [data-l="south"][data-d="f"]')
            page.tap('#nCars [data-no="161"]')
            assert page.input_value('#selLine')=='south'
            assert page.input_value('#selTrain')=='express'
        if no in ('2600','2601'):
            direction='r' if no=='2600' else 'f'
            page.tap('#nBack')
            page.tap('#nBack')
            page.tap(f'#nLines [data-l="cheng"][data-d="{direction}"]')
            page.tap(f'#nCars [data-no="{no}"]')
            assert page.input_value('#selLine')=='cheng'
        assert page.input_value('#selSvc')==no
        value = page.eval_on_selector(
            '#selFrom', '(s,n)=>[...s.options].find(o=>o.textContent.split("　",1)[0]===n)?.value', station)
        assert value is not None, (no, station)
        page.select_option('#selFrom', value)
        # 不依賴 DBG。直接記錄遊戲進入駕駛室後交給串流器的第一個位置。
        page.evaluate("""()=>{
          const tick=W3.tick;
          W3.tick=function(t,...args){
            const result=tick.call(this,t,...args);
            if(!document.getElementById('menu').offsetWidth&&window.startS==null)
              window.startS=W3.sOf(t);
            return result;
          };
        }""")
        page.tap('#btnStart')
        for _ in range(240):
            if errors:
                raise AssertionError((no, station, errors))
            ready = page.evaluate("""()=>{
              const visible=id=>document.getElementById(id).offsetWidth>0;
              return !visible('menu')&&!visible('w3l')&&visible('gl')&&visible('bView')&&visible('bPause')
            }""")
            if ready:
                break
            page.wait_for_timeout(250)
        else:
            raise RuntimeError((no, station, '駕駛室未開啟', errors))
        page.tap('#bPause')
        page.wait_for_selector('#bResume:visible')
        page.tap('#bResume')
        page.wait_for_selector('#pause', state='hidden')
        assert not errors, errors
        assert {'line.js','far3.js'} <= tiles, tiles
        prefix={'1117':'k','1122':'w','127':'m','171':'c','2558':'c','2600':'j','2601':'j'}.get(no,'')
        assert any(t.startswith(prefix) and t[len(prefix):-3].isdigit() for t in tiles),tiles
        pos=page.evaluate('window.startS')
        expected={'彰化':1486.2,'臺北':694783.6,'樹林':707329.6,'頭城':613643.8,
                  '基隆':666407,'中壢':733763,'臺中':859555,'龍港':810470,'大甲':845806,
                  '成功':914700,'追分':912445}
        if station in expected:
            assert abs(pos-expected[station])<250,(no,station,pos)
        print(no, station, round(pos,1), '駕駛室、暫停、繼續正常', sorted(tiles), flush=True)
    finally:
        page.close()


if __name__ == '__main__':
    handler = functools.partial(Quiet, directory=str(ROOT))
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_port}/index.html'
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.environ['CHROME'],
                args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
            try:
                for no, station in [('217','花蓮'),('4521','關山'),('4516','關山'),
                                    ('22','臺北'),('238','樹林'),('4003','頭城'),('161','彰化'),
                                    ('1117','基隆'),('1122','中壢'),('127','臺中'),('171','大甲'),
                                    ('2558','龍港'),('2600','成功'),('2601','追分')]:
                    drive(browser, url, no, station)
            finally:
                browser.close()
                server.shutdown()
