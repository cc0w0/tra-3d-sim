import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys,time,threading,http.server,functools,json,base64
from playwright.sync_api import sync_playwright
from PIL import Image
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=(R3D+'/H/site')));threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{srv.server_port}/index.html'
def launch(p,w,h,**k):
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME','/usr/bin/google-chrome'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':w,'height':h},**k);er=[]
    pg.on('pageerror',lambda e:er.append('PE '+str(e.stack if hasattr(e,'stack') else e)[:600]));pg.on('console',lambda m:er.append(m.text[:400]) if m.type in('error','warning') and 'ReadPixels' not in m.text else None);pg.on('requestfailed',lambda r:er.append('RF '+r.url));pg.on('response',lambda r:er.append(f'{r.status} {r.url}') if r.status>=400 else None)
    # 動畫改由測試逐格推進
    pg.add_init_script("window.__raf=null;window.__t=1000;window.requestAnimationFrame=f=>{window.__raf=f;return 1};window.__step=(n,dt)=>{for(let i=0;i<n;i++){const f=window.__raf;if(!f)return;__t+=dt;f(__t)}}")
    pg.goto(U);pg.wait_for_function('window.__raf&&window.W3&&(W3.ok||W3.fail)&&document.getElementById("selTo").options.length>0',timeout=60000,polling=150);print('W3',pg.evaluate('[W3.ok,W3.fail]'));return b,pg,er
def grab(pg,out):
    pg.evaluate("()=>{__step(1,16);const g=document.getElementById('gl');const u=g.width?g.toDataURL('image/jpeg',.92):'';let i=document.getElementById('_i');if(!i){i=document.createElement('img');i.id='_i';g.after(i)}i.style.cssText='position:fixed;left:0;top:0;width:'+g.clientWidth+'px;height:'+g.clientHeight+'px';i.src=u}");pg.wait_for_timeout(250);pg.screenshot(path=out)
START="""async([line,dir,train,from,to,tod,wx])=>{const $=i=>document.getElementById(i),ch=(e,v)=>{e.value=v;e.dispatchEvent(new Event('change'))};ch($('selLine'),line);ch($('selDir'),dir);ch($('selTrain'),train);const pick=(s,n)=>{const o=[...s.options].find(o=>o.textContent==n);if(!o)throw 'no '+n;ch(s,o.value)};pick($('selFrom'),from);pick($('selTo'),to);ch($('selTod'),tod);ch($('selWx'),wx||'clear');$('chkObs').checked=false;$('btnStart').click();for(let i=0;i<4000;i++){__step(1,16);if($('w3l').style.display=='none')break;if(i%4==0)await new Promise(r=>setTimeout(r,4))}return $('w3l').style.display}"""
