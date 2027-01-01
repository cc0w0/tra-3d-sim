"""以真實選單和手把操作重現常用與緊急介入，不改里程、速限或速度。"""
from loopmeet import START,launch,sync_playwright

SET="""()=>__ev(`(()=>{
  const C=window.countCues=[];
  const A=AU.ctx,make=A.createBufferSource.bind(A);
  A.createBufferSource=()=>{
    const node=make(),start=node.start.bind(node);
    node.start=(...args)=>{
      if(node.buffer?.sampleRate===24000){
        const z=G.pos,s=W3.sOf(R3.map.p2t(z)),target=atpTarget();
        C.push([node.buffer.duration,!!node.loop,Math.round(s),+(G.v*3.6).toFixed(2),G.lim,G.atp,G.atpEmergency,
              target?Math.round(target.d+z):null,target?.v]);
      }
      return start(...args);
    };
    return node;
  };
})()`)"""
TEST="""()=>__ev(`(()=>{
  let events=[],old=0;
  for(let i=0;i<4000&&!G.done;i++){
   if(G.doors||G.lamp&&!G.lamp.ok)setNotch(-NB(G.T));
   else setNotch(G.atp?0:140);
   update(.05);
   const state=G.atp?(G.atpEmergency?2:1):0;
   if(state!==old){
     events.push([i,state,+(G.v*3.6).toFixed(2),G.lim,G.atpN,G.score]);
     if(state===0)break;
     old=state;
   }
  }
  return {events,cues:countCues,model:G.T.id};
})()`)"""

CASES=[
    ('217','taitung','f','臺北','樹林',1),
    ('1127','north','f','七堵','樹林',1),
    ('22','taitung','r','樹林','松山',2),
    ('2103','north','f','五權','大慶',1)
]


def run():
    with sync_playwright() as w:
        browser,page,errors=launch(w,844,390,is_mobile=True,has_touch=True)
        try:
            for i,(*job,demand) in enumerate(CASES):
                page.evaluate(START,[*job,'w',True])
                if not i:page.evaluate(SET)
                page.evaluate('countCues.length=0')
                trace=page.evaluate(TEST)
                print(job[0],trace,flush=True)
                transitions=trace['events']
                assert [q[1] for q in transitions]==[demand,0],trace
                assert all(q[4]==1 for q in transitions),trace
                alerts=[q for q in trace['cues'] if q[5]]
                assert len(alerts)==1 and alerts[0][1]==(demand==2),trace
                assert alerts[0][0]==(1.52 if demand==1 else .46)
                seen=set()
                for duration,loop,_,speed,limit,active,_,target,value in trace['cues']:
                    if active:continue
                    assert duration==.38 and not loop and target not in seen,trace
                    assert 0<value<min(speed,limit),trace
                    seen.add(target)
                assert not errors,errors[:2]
        finally:browser.close()


if __name__=='__main__':
    run()
