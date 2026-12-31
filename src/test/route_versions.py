"""用 DBG 版的手機選單開車，測試快取混版、指定起站及頭城後的圖磚串流。"""
import json
import os
from pathlib import Path
import sys
from urllib.parse import parse_qs, urlparse

SRC = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SRC/'H'))
from t import launch, sync_playwright


def old_line():
    # 本機有舊版時可直接餵舊檔。一般回歸保留格式，將雙股長度改成延伸前的數值。
    if os.getenv('STALE_LINE'):
        return Path(os.environ['STALE_LINE']).read_text()
    line = json.loads((SRC/'H/site/t/line.json').read_text())
    line['L'] = [614420.762750411, 614292.458401012]
    return 'W3T("line",'+json.dumps(line,ensure_ascii=False,separators=(',',':'))+');'


START = """async ([no,name,next])=>{
  const $=k=>document.getElementById(k);
  if(__g())$('bToMenu').click();
  $('svcQ').value=no;$('svcGo').click();
  const from=$('selFrom'),option=[...from.options].find(e=>e.textContent.startsWith(name+'　'));
  if(!option)throw Error(no+' 無法選擇 '+name);
  from.value=option.value;from.dispatchEvent(new Event('change'));
  $('chkObs').checked=false;
  $('btnStart').click();
  const G=__g(),M=__fn.M();
  if(G.cfg.svc!==no||G.sched[0].st.n!==name||G.sched[1].st.n!==next)throw Error(no+' 時刻表起站錯誤');
  const step=W3.tick,positions=[];
  W3.tick=function(t,...rest){positions.push(t);return step.call(this,t,...rest)};
  try{
    for(let i=0;i<2600;i++){
      __step(1,16);
      if(positions.length&&W3.ready(positions[0])&&!$('w3l').offsetWidth)break;
      if(i%4===0)await new Promise(r=>setTimeout(r,4));
    }
  }finally{W3.tick=step}
  const D=W3._(),T=positions[0],S=W3.sOf(T),st=D.LI.st.find(s=>s.n===name);
  if(!Number.isFinite(S)||!W3.ready(T)||!st)throw Error(no+' 圖磚未就緒');
  const pos=M.k==='S'?T:D.LI.L[1]-T,[a,b]=st[M.k];
  if(pos<a-.1||pos>b+.1||Math.abs(S-st.s)>400||Math.abs(T-M.p2t(G.pos))>.01)
    throw Error(JSON.stringify({no,name,T,S,pos,a,b}));
  return [no,name,next,M.k,Math.round(S)];
}"""

TOUCHENG = """async ()=>{
  const G=__g(),F=__fn,M=F.M(),D=W3._(),marks=[];
  if(M.p2t(G.pos)>614200)throw Error('未從頭城站出發');
  let before=null;
  for(let i=0;i<4000;i++){
    if(!G.doors)F.setNotch(G.v*3.6<80?(G.scMode?80:Math.round(F.NP(G.T)*.8)):0);
    F.update(.125);
    const t=M.p2t(G.pos);
    if(i%48===0||t>=617300){
      for(let j=0;j<900;j++){
        W3.tick(t,38,0,.1);
        if(W3.ready(t))break;
        if(j%3===0)await new Promise(r=>setTimeout(r,4));
      }
      const p=D.gat('S',t),k=Math.floor(t/2400);
      if(!W3.ready(t)||D.TILES.get(k)?.state!=='on'||t>D.PA.S.L)
        throw Error('頭城後路線中斷 '+t);
      if(before&&t>before.t+10&&Math.hypot(p.gx-before.x,p.gz-before.z)<(t-before.t)*.95)
        throw Error('位置停滯 '+t);
      before={x:p.gx,z:p.gz,t};
      if(!marks.includes(k))marks.push(k);
      if(t>=617300)return [Math.round(t),marks];
    }
  }
  throw Error('未抵達外澳');
}"""


def main():
    payload = old_line()
    with sync_playwright() as pw:
        browser,page,errors=launch(pw,844,390,is_mobile=True,has_touch=True)
        page.set_default_timeout(90000)
        try:
            calls=[]
            def line(route):
                calls.append(parse_qs(urlparse(route.request.url).query))
                if len(calls)==2:
                    route.continue_()
                else:
                    route.fulfill(status=200,content_type='text/javascript',body=payload)

            page.route('**/t/line.js*',line)
            page.reload()
            page.wait_for_function('!!window.__raf&&(W3.ok||!!W3.fail)',polling=100)
            assert page.evaluate('W3.ok'),(calls,page.evaluate('W3.fail'))
            assert len(calls)==2 and calls[0].get('v') and calls[1].get('retry')==['1'],calls
            page.evaluate('W3.draw=()=>{}')
            for row in [('22','臺北','松山'),('238','樹林','板橋'),('4003','頭城','福隆')]:
                print(page.evaluate(START,row),flush=True)
            s,tiles=page.evaluate(TOUCHENG)
            assert s>=617300 and {255,256,257}<=set(tiles),(s,tiles)
            print('4003 次頭城到外澳',s,tiles,flush=True)
            assert not errors,errors[:4]
            page.reload()
            page.wait_for_function('window.W3?.fail&&document.getElementById("btnStart").disabled',polling=100)
            assert len(calls)==4 and page.evaluate("!W3.ok&&W3.fail.includes('版本不符')&&!__g()"),calls
            print('重抓仍是舊線形時，阻止錯站出發')
        finally:
            browser.close()


if __name__=='__main__':
    main()
