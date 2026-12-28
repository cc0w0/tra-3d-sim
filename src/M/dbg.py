import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys;sys.argv=['x']
sys.path.insert(0,(R3D+'/L'));import shot
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME','/usr/bin/google-chrome'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page();pg.goto(shot.U);pg.wait_for_function('window.__e||window.__r3',timeout=60000);print(pg.evaluate('window.__e'))
