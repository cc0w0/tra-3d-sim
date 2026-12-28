from playwright.sync_api import sync_playwright
import http.server,threading,functools,time
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory='/tmp/pf'));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME','/usr/bin/google-chrome'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);er=[]
    for w,h in((844,390),(390,844)):
        pg=b.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=2);pg.on('pageerror',lambda e:er.append(str(e.stack)[:300]));pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html');time.sleep(20);pg.click('#btnStart');time.sleep(28);pg.screenshot(path=f'/tmp/rel{w}.png')
        pg.evaluate("()=>{document.getElementById('bTT').click();document.getElementById('bInf').click()}");time.sleep(3);pg.screenshot(path=f'/tmp/rel{w}b.png');pg.close()
    print(er)
