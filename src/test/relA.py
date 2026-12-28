import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys,time;sys.path=[q for q in sys.path if q!="/tmp"];sys.path.insert(0,(R3D+'/H'))
from t import *
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME','/usr/bin/google-chrome'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,user_agent='Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36');pg=c.new_page();er=[]
    pg.on('pageerror',lambda e:er.append(str(e.stack)[:500]));pg.on('response',lambda r:er.append(f'{r.status} {r.url}') if r.status>=400 else None)
    pg.goto(U);pg.wait_for_function("window.W3&&W3.ok",timeout=60000);time.sleep(1)
    pg.click('[data-m=svc]');time.sleep(.6);pg.evaluate("()=>document.querySelector('[data-l=suao]').scrollIntoView()");time.sleep(.5);pg.screenshot(path='/tmp/ra1.png')
    pg.click('[data-l=suao][data-d=r]');time.sleep(.8);pg.screenshot(path='/tmp/ra2.png')
    pg.evaluate("()=>document.getElementById('bToMenu')&&0")
    pg.fill('#svcQ','4003') if pg.is_visible('#svcQ') else None
    pg.click('#nBack');time.sleep(.3);pg.click('[data-l=suao][data-d=f]');time.sleep(.6);pg.click('.nT >> nth=0');time.sleep(.5);pg.click('#btnStart');time.sleep(16);pg.screenshot(path='/tmp/ra3.png')
    pg.evaluate("()=>document.getElementById('bToMenu').click()");time.sleep(.5)
    # 換回臺東線
    pg.evaluate("()=>{const $=i=>document.getElementById(i),ch=(e,v)=>{e.value=v;e.dispatchEvent(new Event('change'))};ch($('selLine'),'taitung');ch($('selDir'),'f');ch($('selTrain'),'semi');const pick=(s,n)=>ch(s,[...s.options].find(o=>o.textContent==n).value);pick($('selFrom'),'蘇澳新');pick($('selTo'),'頭城');$('btnStart').click()}");time.sleep(18);pg.screenshot(path='/tmp/ra4.png')
    print(er);b.close()
from PIL import Image
I=[Image.open(f'/tmp/ra{i}.png').convert('RGB') for i in(1,2,3,4)];o=Image.new('RGB',(1688,780));[o.paste(m,(844*(i%2),390*(i//2))) for i,m in enumerate(I)];o.save('/tmp/ra.jpg',quality=86)
