"""DBG 會車回歸。驗證車頭相遇時的旗標，以及 sfx('pass') 實際送到 Web Audio 的 2.5 秒音源。"""
import base64
from drive217 import WORK, START, VIEW, launch, sync_playwright

FIND = """()=>{
 const G=__g(),F=__fn;F.rtBuild();G.onc=null;G.doors=false;G.v=18;G.paused=true;G.notch=0;G.br=0;G.panel=null;
 G.k=G.sched.findIndex(q=>q.st.pos>G.pos);G.atIdx=G.sched[G.k-1].st.i;
 for(let t=0;t<7200;t+=.5)for(const R of F.RTL().L){
   if(R.skip||R.ty==='freight')continue;
   const clock=G.clock+t,q=F.rtAt(R,clock);
   if(!q||q[1]<10||Math.abs(q[0]-G.pos-95)>10)continue;
   G.clock=clock;G.rtN=11;F.rtStep();
   return G.onc.no;
 }
 throw Error('找不到對向');
}"""
PASS = """()=>{
 const G=__g(),F=__fn,O=G.onc,initial=O.z-G.pos;
 G.passQ=false;G.paused=false;window.passSounds=0;
 let flags=0,gap=1e6;
 for(let k=0;k<2000;k++){
   F.update(.02);
   if(G.passQ){flags++;__step(1,0)}
   gap=Math.min(gap,W3.nOff(W3.sOf(F.M().p2t(G.pos))));
   if(!G.onc)return {initial,gap,tail:O.z-G.pos+O.len,flags,sounds:window.passSounds,state:__AU().ctx.state};
 }
 throw Error('對向車尾未通過')
}"""

if __name__=='__main__':
    dest=WORK/'第七輪/會車'
    dest.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        for direction in 'fr':
            b,pg,errors=launch(pw,840,440)
            pg.evaluate("""()=>{
              window.paint=W3.draw;W3.draw=()=>{};
              const start=AudioBufferSourceNode.prototype.start;
              AudioBufferSourceNode.prototype.start=function(...args){
                if(args[2]===2.5&&this.buffer===__AU().buf)window.passSounds++;
                return start.apply(this,args);
              }
            }""")
            names=['花蓮','蘇澳新']
            pg.evaluate(START,['taitung',direction,'local',*(names if direction=='f' else names[::-1]),'day','clear'])
            pg.evaluate('__AU().ctx.resume()')
            for s in (508050,548600):
                pg.evaluate(VIEW,s)
                no=pg.evaluate(FIND)
                frame=pg.evaluate("""()=>{
                  let frame;W3.draw=o=>{paint(o);frame=document.getElementById('gl').toDataURL('image/jpeg',.94)};
                  __step(1,16);W3.draw=()=>{};return frame
                }""")
                (dest/f'{direction}-{s}.jpg').write_bytes(base64.b64decode(frame.split(',')[1]))
                r=pg.evaluate(PASS)
                print(direction,s,no,r,flush=True)
                assert r['initial']>0 and r['tail']<0 and r['gap']>3.5
                assert r['flags']==r['sounds']==1 and r['state']=='running'
            b.close()
            assert not errors,errors
