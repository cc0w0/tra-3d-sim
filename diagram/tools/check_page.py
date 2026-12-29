"""離線測運行圖。需要 Playwright、Chromium，可用 CHROME 指定執行檔。
從 repo 根目錄執行 python3 diagram/tools/check_page.py，瀏覽器請求全由本機檔案回應。
"""
import datetime
import json
import os
from functools import cache
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
INFO = json.loads((ROOT/'data/days.json').read_bytes())
DAYS = [d['d'] for d in INFO['days']]

# 只在測試頁注入讀取畫面狀態的函式。逐張分線比對實際要畫的車線，而非全線資料。
PROBE = r"""
window.graph={
 refresh,load,
 state:()=>[DAYS[day]?.[0],VER,Math.round(v.t+(W-L)/v.sx/3),nowSec()],
 check(){
  const start=line,issues=[],junction={},seen=new Set;
  let count=0;
  for(line=0;line<LINES.length;line++){
   relist();seen.clear();
   const paths=new Map;
   for(const {t,s} of TL){
    if(!paths.has(t.n))paths.set(t.n,[]);
    paths.get(t.n).push(s);
   }
   const onLine=(n,t,k)=>paths.get(n)?.some(s=>s.some(([_,a,b,p],i)=>{
    if(p===k)return a-.51<=t&&t<=b+.51;
    if(!i)return false;
    const [,,d,q]=s[i-1];
    return (k-p)*(k-q)<0&&Math.abs(d+(a-d)*(k-q)/(p-q)-t)<.51;
   }));
   for(const e of EL){
    if(e[0]!=='待避'&&e[1]!=='彰化')continue;
    const key=[e[0],e[1],e[2],e[5],e[11]].join('/');
    if(seen.has(key))issues.push([line,'重複',key]);
    seen.add(key);
    if(e[1]==='彰化'&&e[0]==='交會')junction[rng()[6]]=(junction[rng()[6]]||0)+1;
    for(const n of [e[2],e[5]])if(!onLine(n,e[11],e[12]))issues.push([line,'缺車線',key,n]);
    count++;
   }
  }
  line=start;relist();
  return {count,junction,issues};
 }
};
"""


def at(day, hour, minute):
    local = datetime.datetime.strptime(day, '%Y%m%d').replace(
        hour=hour, minute=minute, tzinfo=datetime.timezone(datetime.timedelta(hours=8)))
    return int(local.timestamp()*1000)


@cache
def station_count(day):
    rows = json.loads((ROOT/f'data/t{day}.json').read_bytes())
    return sum(code == '1000' and 0 <= arrival < 86400
               for train in rows for code, arrival, _ in train[5])


def check(browser, width, height):
    page = browser.new_page(viewport={'width':width, 'height':height}, is_mobile=width<600)
    errors, requests = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    html = (ROOT/'index.html').read_text(encoding='utf-8').replace(
        '\n}\n</script>', '\n'+PROBE+'\n}\n</script>')
    info = dict(INFO)
    # 網頁先上線、下一次排程尚未執行時，日期清單只有 updated。
    info.pop('revision', None)
    fail = {'/data/days.json': dict(json={'days': []})}

    def respond(route):
        url = urlsplit(route.request.url)
        if url.hostname != 'diagram.invalid':
            return route.fulfill(body='', content_type='text/css')
        requests.append(url.path+'?'+url.query)
        if url.path in fail:
            return route.fulfill(**fail[url.path])
        if url.path == '/index.html':
            return route.fulfill(body=html, content_type='text/html')
        if url.path == '/data/days.json':
            return route.fulfill(json=info)
        path = ROOT/url.path.lstrip('/')
        assert path.parent == ROOT/'data' and path.suffix == '.json'
        return route.fulfill(path=path)

    page.route('**/*', respond)
    page.add_init_script(f"window.nowMs={at(DAYS[0],18,22)};Date.now=()=>nowMs;localStorage.setItem('diagramHint','1')")
    page.goto('https://diagram.invalid/index.html')
    page.wait_for_function('document.querySelector("#msg").textContent.includes("讀不到日期")')
    page.click('#list')
    fail.clear()
    page.evaluate('graph.refresh()')
    page.wait_for_function('window.graph&&graph.state()[0]')
    page.fill('#q','臺北')
    page.press('#q','Enter')

    def station(i):
        label = f'停靠 {station_count(DAYS[i])} 班'
        assert page.locator('#day').input_value() == str(i)
        assert page.evaluate('graph.state()[0]') == DAYS[i]
        assert page.locator('#side').is_visible() and label in page.locator('#body').inner_text()
        assert page.locator('#body tr').count()-1 == station_count(DAYS[i])

    def change(i):
        page.select_option('#day', str(i))
        page.wait_for_function('!document.querySelector("#msg").textContent.includes("讀取時刻中")')

    station(0)
    old_version = ''.join(c for c in info['updated'] if c.isdigit())
    assert page.evaluate('graph.state()[1]') == old_version
    # 第一次轉檔後，即使日期、班數及時間戳都沒變，也要換用內容版本。
    info['revision'] = INFO.get('revision', 'first-build')
    page.evaluate('window.nowMs+=120000;graph.refresh()')
    station(0)
    assert page.evaluate('graph.state()[1]') == info['revision']
    for kind in ('t','e'):
        assert f'/data/{kind}{DAYS[0]}.json?v={info["revision"]}' in requests
    fail[f'/data/t{DAYS[1]}.json'] = dict(status=503,body='')
    change(1)
    station(0)
    assert '讀不到' in page.locator('#msg').inner_text()
    # 跨日遇到合法 JSON 空陣列也要保留上一日，重試成功才換日及定位。
    fail.clear()
    fail[f'/data/e{DAYS[1]}.json'] = dict(json=[])
    page.evaluate('ms=>{window.nowMs=ms;return graph.refresh()}',at(DAYS[1],7,42))
    station(0)
    fail.clear()
    page.evaluate('graph.refresh()')
    station(1)
    state = page.evaluate('graph.state()')
    assert state[2] == state[3] == 7*3600+42*60, state
    page.wait_for_function("""()=>{
      const g=document.querySelector('#c').getContext('2d');
      const row=g.getImageData(0,5,g.canvas.width,1).data;
      for(let i=0;i<row.length;i+=4)if(row[i]===229&&row[i+1]===0&&row[i+2]===43)return true;
      return false;
    }""")
    change(0)
    station(0)
    change(1)
    station(1)
    # 同班數的新版本下載到一半失敗，下一次必須重新取齊兩張表。
    last_version = info['revision']
    info['revision'] = 'changed'
    fail[f'/data/e{DAYS[1]}.json'] = dict(json=[])
    page.evaluate('window.nowMs+=120000;graph.refresh()')
    assert page.evaluate('graph.state()[1]') == last_version
    station(1)
    fail.clear()
    page.evaluate('graph.refresh()')
    assert page.evaluate('graph.state()[1]') == info['revision']
    for kind in ('t','e'):
        assert requests.count(f'/data/{kind}{DAYS[1]}.json?v=changed') == 2
    print(width, '臺北', station_count(DAYS[0]), station_count(DAYS[1]), '跨日定位', state[2])
    if len(DAYS) >= 3:
        # 已快取的日期先顯示後，晚到的舊請求不能搶回選單和圖。
        page.evaluate('Promise.all([graph.load(2),graph.load(1)])')
        station(1)
        page.evaluate('ms=>{window.nowMs=ms;return graph.refresh()}',at(DAYS[2],0,0))
        station(2)
        page.wait_for_function("""()=>{
          const g=document.querySelector('#c').getContext('2d');
          const c=g.getImageData(95,5,1,1).data;
          return c[0]===229&&c[1]===0&&c[2]===43;
        }""")
    if width > 600:
        for i, day in enumerate(DAYS):
            change(i)
            station(i)
            result = page.evaluate('graph.check()')
            assert not result['issues'], (day, result['issues'][:3])
            assert all(result['junction'].get(line) for line in ('山線','西部幹線南段'))
            print(day, '分線待避與彰化標記', result['count'], result['junction'])
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv('CHROME'))
        check(browser, 1366, 768)
        check(browser, 390, 844)
        browser.close()
