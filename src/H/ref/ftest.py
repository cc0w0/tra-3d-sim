import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.dirname(_o.path.abspath(__file__))))
# file:// 直接點開也要能跑
import sys,subprocess;sys.path.insert(0,(R3D+'/H'))
from t import *
import t as M
d='/tmp/ftest';subprocess.run(f'rm -rf {d};mkdir -p {d}/t;cp {R3D}/H/site/index.html {d}/;cp {R3D}/H/site/t/*.js {d}/t/',shell=True)
M.U='file:///tmp/ftest/index.html'
with sync_playwright() as p:
    b,pg,er=launch(p,1000,600);print(pg.evaluate("[location.protocol,document.getElementById('btnStart').textContent,document.getElementById('selLine').options.length]"))
    print(pg.evaluate(START,['south','f','express','臺南','高雄','day','clear']));grab(pg,'/tmp/ft.png');print(er[:5])
    pg.goto('file:///tmp/ftest/index.html');b.close()
    # 沒有 t 資料夾
    subprocess.run(f'rm -rf {d}/t',shell=True)
    try:
        b,pg,er=launch(p,1000,600);pg.evaluate("__step(5,16)");pg.wait_for_timeout(1200);print(pg.evaluate("[document.getElementById('btnStart').textContent,document.getElementById('w3n').innerText]"));pg.screenshot(path='/tmp/ft2.png')
    except Exception as e:print('E',str(e)[:300])
    b.close()
