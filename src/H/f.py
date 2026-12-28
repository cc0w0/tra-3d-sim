import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys;sys.path.insert(0,(R3D+'/H'));sys.path.insert(0,'/tmp')
from t import *
S="""async([st,off,ext,ui,onc])=>{const G=__g(),F=__fn;G.__st??=[...G.sched,...G.passes];let s=G.__st.find(q=>q.st.n==st);if(!s)throw 'NO '+st+G.__st.map(q=>q.st.n);const P=s.st.pos-F.soAt(s.st)+off;G.doors=false;G.atIdx=-1;G.k=Math.max(1,G.sched.findIndex(q=>q.st.pos>P+50));G.pos=P;G.v=off?8:0;G.clock+=60;G.msgs=[];G.panel=null;G.passes=[];if(onc)G.onc={z:P+onc[1],v:0,cars:onc[2],ty:onc[0],lc:0};__ext(ext);
 const w=document.getElementById('w3l');const DR=W3.draw;W3.draw=()=>{};for(let i=0;i<5000;i++){__step(1,16);G.pos=P;if(i>40&&w.style.display=='none'&&W3.ready(F.M().p2t(P))){const a=[...W3._().TILES.values()];if(a.every(t=>t.state=='on'))break}await new Promise(r=>setTimeout(r,2))}W3.draw=DR;for(let i=0;i<6;i++){__step(1,16);G.pos=P}
 for(const i of['cv','ctrl'])document.getElementById(i).style.visibility=ui?'':'hidden';return w.style.display}"""
def sheet(out,cfgs,size=(900,506),C=2,tw=900):
  with sync_playwright() as p:
    b,pg,er=launch(p,*size);ims=[]
    for cfg,shots in cfgs:
        pg.evaluate("()=>{for(const i of['cv','ctrl'])document.getElementById(i).style.visibility='';const m=document.getElementById('bToMenu');if(__g())m.click()}");pg.evaluate(START,cfg)
        for s in shots:
            s=list(s)+[None]*(5-len(s))
            r=pg.evaluate(S,s);grab(pg,'/tmp/_f.png');ims.append(Image.open('/tmp/_f.png').convert('RGB'));
            if r!='none':print(cfg,s,'LOADING')
    print(er)
  th=int(tw*size[1]/size[0]);o=Image.new('RGB',(tw*C,th*((len(ims)+C-1)//C)))
  for i,m in enumerate(ims):o.paste(m.resize((tw,th)),(tw*(i%C),th*(i//C)))
  o.save(out,quality=85)
if __name__=='__main__':
  sheet('/tmp/f1.jpg',[(['south','f','emu500','楠梓','高雄','day','clear'],[('左營',0,1),('左營',0,2),('左營',0,3),('內惟',0,4),('高雄',-300,0,1),('新左營',-900,0,0,['emu700',90,8])]),(['south','r','local','高雄','岡山','dusk','rain'],[('楠梓',-60,0,1),('楠梓',0,1),('岡山',-1500,0,1,['dr3100',110,6]),('岡山',-1500,3)])],tw=760)
