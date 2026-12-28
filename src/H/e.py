import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys;sys.path.insert(0,(R3D+'/H'));sys.path.insert(0,'/tmp')
from t import *
AP="""async(jump)=>{const F=__fn,G0=__g();const out=[];const W=async()=>{for(let i=0;i<3000;i++){__step(1,16);const a=[...W3._().TILES.values()];if(i>40&&a.length&&document.getElementById('w3l').style.display=='none'&&a.every(t=>t.state=='on'))break;await new Promise(r=>setTimeout(r,2))}};
 const G=G0;if(G.doors){G.dwellEnd=G.clock;for(let i=0;i<400&&G.doors;i++)F.update(.05)}
 const s=G.sched[G.k];const tg=()=>s.st.pos-F.soAt(s.st)-G.pos;if(jump&&tg()>jump){G.pos+=tg()-jump;G.v=15}
 await W();G.atpEB=0;let n=0;const nm=s.st.n;while(!G.doors&&!G.done&&n++<9000){const d=tg(),vt=d>3?Math.min(16,Math.sqrt(Math.max(0,2*.42*(d-1.0)))+.25):d>.35?.5:0;let k=G.v<vt-.6?3:G.v<vt-.15?1:G.v>vt+1?-6:G.v>vt+.35?-4:G.v>vt+.05?-2:0;if(d<=.35)k=-4;F.setNotch(k);F.update(.05)}
 await W();const M=F.M(),r=G.results[G.results.length-1]||{};const T=M.p2t(G.pos),a=M.pl[nm];return {st:nm,n,err:r.err,T:+T.toFixed(1),plat:a&&[a.p.toFixed(0),a.q.toFixed(0)],front2end:a&&+(a.q-T).toFixed(1),rear:a&&+(T-G.T.len-a.p).toFixed(1),len:G.T.len,side:s.st.side,v:G.v,doors:G.doors,k:G.k}}"""
if __name__=='__main__':
  with sync_playwright() as p:
    b,pg,er=launch(p,900,506);n=0
    for cfg in (['south','f','emu500','楠梓','高雄','day','clear'],['south','r','emu800' if 0 else 'local','高雄','岡山','dusk','rain'],['south','f','express','嘉義','高雄','day','cloudy'],['south','r','pp','高雄','臺南','night','clear']):
        try:
            pg.evaluate("()=>{const m=document.getElementById('bToMenu');if(__g())m.click()}")
            print(cfg,pg.evaluate(START,cfg))
            for i in range(3):
                print(pg.evaluate(AP,700))
                pg.evaluate("()=>{__ext(0);__step(3,16)}");grab(pg,f'/tmp/e{n}.png');pg.evaluate("()=>{__ext(2);__step(4,16)}");grab(pg,f'/tmp/e{n}b.png');pg.evaluate("()=>__ext(0)");n+=1
        except Exception as x:print('X',str(x)[:500])
    print(er)
    ims=[Image.open(f'/tmp/e{i}{s}.png').convert('RGB').resize((600,337)) for i in range(n) for s in('','b')]
    o=Image.new('RGB',(2400,337*((len(ims)+3)//4)))
    for i,m in enumerate(ims):o.paste(m,(600*(i%4),337*(i//4)))
    o.save('/tmp/e.jpg',quality=85)
