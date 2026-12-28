import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys,base64,time,threading,http.server,functools,json
from playwright.sync_api import sync_playwright
from PIL import Image
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=(R3D+'/L/site')));threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{srv.server_port}/index.html'
def launch(p,w,h,**k):
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME','/usr/bin/google-chrome'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':w,'height':h},**k);er=[]
    pg.on('pageerror',lambda e:er.append(str(e)[:400]));pg.on('console',lambda m:er.append(m.text[:300]) if m.type in('error','warning') and 'ReadPixels' not in m.text else None)
    pg.add_init_script("window.__hold=1;try{localStorage.setItem('r3d_q','2')}catch(e){}");t=time.time();pg.goto(U)
    try:pg.wait_for_function('window.__r3',timeout=90000)
    except Exception:print('NOLOAD',er[:6],pg.inner_text('#lb'));sys.exit(1)
    print('boot',round(time.time()-t,1));return b,pg,er
PROF='''()=>{}'''
if __name__=='__main__':
    # out WxH "站|S/N|偏移|view|lx|ly"
    out=sys.argv[1];w,h=map(int,sys.argv[2].split('x'));ims=[]
    with sync_playwright() as p:
        b,pg,er=launch(p,w,h)
        for a in sys.argv[3:]:
            if a[0]=='E':pg.evaluate("e=>__r3.setEra(e)",a[1:]);continue
            n,k,o,v,lx,ly=a.split('|')
            r=pg.evaluate("""async([n,k,o,v,lx,ly])=>{const R=__r3,st=R.st,L=R.LI.st,i=L.findIndex(s=>s.n==n),e=k=='S'?L.length-1:0;const t0=performance.now();document.getElementById('menu').hidden=true;await __start(i==e?(k=='S'?i-1:i+1):i,e);const T=R.trip;const x=T.stops.find(s=>s.idx==i).x;st.s=x+ +o;st.view=+v;st.t=99;await R.loadAt(R.S_of(k,st.s));R.view(+v);while(R.TILES.size&&[...R.TILES.values()].some(t=>t.state!='on')){R.want();R.pump(500);await new Promise(r=>setTimeout(r,5))}st.lx=+lx;st.ly=+ly;st.v=0;st.ox=R.T_of(k=='S'?'N':'S',R.S_of(k,st.s))-60;R.phys(0);for(let i=0;i<80;i++)R.env(R.S_of(k,st.s));R.camera();for(let i=0;i<60;i++)R.crossings(.05,1.1);R.setSig();R.ui();R.ren.render(R.scene,R.cam);const I=R.ren.info.render;return [Math.round(R.S_of(k,st.s)),Math.round(performance.now()-t0),I.calls,I.triangles,[...R.TILES.keys()].join()]}""",[n,k,o,v,lx,ly])
            u=pg.evaluate("()=>{const R=__r3;document.getElementById('note').classList.remove('on');R.ren.render(R.scene,R.cam);return R.ren.domElement.toDataURL('image/jpeg',.9)}")
            open('/tmp/_c.jpg','wb').write(base64.b64decode(u.split(',')[1]));im=Image.open('/tmp/_c.jpg').convert('RGB').resize((w,h))
            if '-ui' in out:
                pg.evaluate("u=>{const i=document.createElement('img');i.id='_i';i.src=u;i.style.cssText='position:fixed;inset:0;width:100%;height:100%';document.getElementById('gl').after(i)}",u);pg.wait_for_timeout(200);pg.screenshot(path='/tmp/_s.png');pg.evaluate("()=>document.getElementById('_i').remove()");im=Image.open('/tmp/_s.png').convert('RGB')
            print(a,r,flush=True);ims.append(im)
        print('ERR',er[:6])
    C=2 if len(ims)>1 else 1;R=(len(ims)+C-1)//C;o=Image.new('RGB',(w*C,h*R))
    for i,m in enumerate(ims):o.paste(m,(w*(i%C),h*(i//C)))
    o.save(out,quality=86)
