"""用單一 AudioContext 做實時按鍵、快速重按、中斷和清理檢查，計數不保留節點本身。"""
from loopmeet import START, launch, sync_playwright

SETUP="""()=>__ev(`(()=>{
 const a=AU.ctx,stats=window.soundCounts={nodes:0,ended:0,loops:0,loopsEnded:0,waves:0};
 if(!a||a.state!=='running')throw Error('無可用的音訊裝置');
 const wave=a.createPeriodicWave.bind(a);
 a.createPeriodicWave=(...args)=>{stats.waves++;return wave(...args)};
 for(const k of ['createOscillator','createBufferSource']){
   const build=a[k].bind(a);
   a[k]=(...args)=>{
     const node=build(...args);stats.nodes++;
     const start=node.start.bind(node);
     node.start=(...params)=>{
       if(node.loop)stats.loops++;
       node.addEventListener('ended',()=>{
         stats.ended++;if(node.loop)stats.loopsEnded++;
       },{once:true});
       return start(...params);
     };
     return node;
   };
 }
})()`)"""

CYCLE="""n=>__ev(`((n)=>{
 const t=TRAINS[['express','semi','emu500','dr1000','puyuma','pp500'][n%6]];
 Object.assign(G,{T:t,paused:false,doors:false,v:105/3.6,atp:false,atpEmergency:false,lim:100});
 const before=soundCounts.waves;
 for(let i=0;i<6;i++){horn();hornE()}
 hornOn();hornZ(1);hornZ(-1);hornOff();
 if(t.id==='express')horn(3);
 for(let i=0;i<60;i++)superviseATP(105,100);
 if(soundCounts.waves-before>12)throw Error('未重用波表');
 if(!G.atpEmergency)throw Error('缺少緊急告警');
})(${n})`)"""

CANCEL="""n=>__ev(`((n)=>{
 switch(n%4){
 case 0:
   window.dispatchEvent(new Event('blur'));
   break;
 case 1:
   setPause(true);setPause(false);
   break;
 case 2:
   $('chkSound').checked=false;$('chkSound').dispatchEvent(new Event('change'));
   $('chkSound').checked=true;$('chkSound').dispatchEvent(new Event('change'));
   break;
 default:
   resetCabSounds();
 }
 G.atp=G.atpEmergency=false;
})(${n})`)"""


def run():
    with sync_playwright() as pw:
        b,p,errors=launch(pw,844,390,is_mobile=True,has_touch=True)
        try:
            p.evaluate(START,['217','taitung','f','花蓮','樹林','w',False])
            p.keyboard.press('h')
            p.wait_for_function("__ev('AU.ctx?.state===\"running\"&&HN.active.size===0')",polling=40)
            p.evaluate(SETUP)
            cdp=p.context.new_cdp_session(p)
            for n in range(24):
                p.evaluate(CYCLE,n)
                p.wait_for_timeout(45)
                p.evaluate(CANCEL,n)
                p.wait_for_function("""()=>soundCounts.ended===soundCounts.nodes&&
                    __ev('!HN.v&&!HN.last&&HN.active.size===0&&HN.waves.size===0')""",
                    timeout=3500,polling=32)
                if n%6==5:
                    cdp.send('HeapProfiler.collectGarbage')
                    print(n+1,p.evaluate('soundCounts'),cdp.send('Memory.getDOMCounters'),flush=True)
            stats=p.evaluate('soundCounts')
            assert stats['nodes']>1000 and stats['nodes']==stats['ended']
            assert stats['loops']==stats['loopsEnded'] and stats['loops']>=24
            assert not errors,errors[:3]
        finally:b.close()

if __name__=='__main__':
    run()
