import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys;sys.path.insert(0,(R3D+'/H'))
from t import *
from PIL import Image
# out|line dir train from to tod wx | list of pos offsets(m from start) :ext
pg=None
def run(out,size,cfg,shots,ui=False,pre=''):

    w,h=size;pg.set_viewport_size({'width':w,'height':h});pg.evaluate("()=>{dispatchEvent(new Event('resize'));const m=document.getElementById('bToMenu');if(__g())m.click()}")
    print(pg.evaluate(START,cfg));ims=[]
    for s in shots:
        d,e=s
        pg.evaluate("""async([d,e])=>{const G=__g();window.__p0??=0;if(!G.__p0)G.__p0=G.pos;G.doors=d==0;if(d)G.v=20;G.pos=G.__p0+d;G.clock+=100;G.k=Math.max(1,G.sched.findIndex(q=>q.st.pos>G.pos+50));__ext(e);G.annNextAt=0;G.msgs=[];for(let i=0;i<3000;i++){__step(1,16);G.pos=G.__p0+d;const a=[...W3._().TILES.values()];if(a.length&&a.every(t=>t.state=='on'))break;await new Promise(r=>setTimeout(r,2))}for(let i=0;i<60;i++){__step(1,2);G.pos=G.__p0+d}}""",[d,e])
        if not ui:pg.evaluate("()=>{document.getElementById('cv').style.visibility='hidden';document.getElementById('ctrl').style.visibility='hidden'}")
        else:pg.evaluate("()=>{document.getElementById('cv').style.visibility='';document.getElementById('ctrl').style.visibility=''}")
        grab(pg,'/tmp/_q.png');ims.append(Image.open('/tmp/_q.png').convert('RGB'))
    C=2;R=(len(ims)+1)//2;o=Image.new('RGB',(w*C,h*R))
    for i,m in enumerate(ims):o.paste(m,(w*(i%C),h*(i//C)))
    o.save(out,quality=87)
if __name__=='__main__':
    with sync_playwright() as p:
        import __main__
        b,pg,er=launch(p,960,540)
        run('/tmp/s1.jpg',(960,540),['south','f','local','後壁','新營','day','clear'],[(1200,0),(2060,0),(3000,0),(5200,0)])
        run('/tmp/s2.jpg',(960,540),['south','f','puyuma','新左營','高雄','day','clear'],[(0,1),(0,3)]);print(er)
        run('/tmp/s3.jpg',(960,540),['south','f','express','嘉義','臺南','night','clear'],[(0,0),(3000,0),(0,1),(9000,1)]);print(er)
