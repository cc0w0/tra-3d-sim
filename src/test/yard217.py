"""北迴線站場整合測試。只使用已編好的 DBG，不含私人圖片。"""
from drive217 import WORK, START, VIEW, sync_playwright, launch
import json

OUT=WORK/'第七輪'
CARS="""()=>{
  const G=__g(),F=__fn,D=W3._(),M=F.M(),results=[];
  const types={emu500s:'emu500s',emu500:'emu500',emu600:'emu600',emu700:'emu700',local:'emu800',semi:'emu900',
    express:'emu3000b',puyuma:'puyuma',taroko:'taroko',pp:'pp',pp500:'pp500',chukuang:'chukuang',dr3100:'dr3100'};
  G.sidings=[];G.xev=[];G.passes=[];G.doors=false;G.v=0;G.paused=false;
  for(const [id,key] of Object.entries(types)){
    const r=D.trainOf(key),T=__TR()[id];G.T=T;F.setNotch(-F.NB(T));
    if(T.air){const n=T.nCars+1;G.air={n,bp:Array(n).fill(3.6),ar:Array(n).fill(5),ref:Array(n).fill(5),bc:Array(n).fill(3.5),st:Array(n).fill(1)}}
    else G.air=null;
    for(const s of F.STOPS()){
      const rec=R3DATA.yard[s.n];if(!rec)continue;
      const a=M.pl[s.n],X=F.r3X(T,s);
      const j=G.sched.findIndex(e=>e.st.n===s.n);if(j<0)throw Error(s.n);
      G.k=j;G.done=false;G.doors=false;G.lamp=null;G.atIdx=-1;G.v=0;G.tr=0;G.itl=null;
      G.pos=s.pos-F.soAt(s);G.clock=G.sched[j].arr||40000;
      const target=M.p2t(G.pos);
      F.update(.02);
      const err=M.p2t(G.pos)-X;
      if(!G.doors||G.atIdx!==s.i||Math.abs(err)>.25||Math.abs(target-X)>.01)throw Error('停點 '+[id,s.n,target,X,err,G.doors]);
      const cars=r.cars.map(c=>c.userData),hasLoco=/^pp|^chukuang/.test(id);
      const passenger=cars.slice(+hasLoco,id.startsWith('pp')?-1:undefined);
      const car1=X-(M.k==='S'?passenger[0]:passenger.at(-1)).d;
      // 以整節客車外緣保守檢查所有門是否在月台縱向區間，未套用未知的逐扇門中心。
      const outside=passenger.filter(c=>X-c.d+c.L/2>a.q+.01||X-c.d-c.L/2<a.p-.01).length;
      const mark=M.k==='S'&&rec.stops?.find(b=>b[5]!==false&&b[2]&&(b[2]==='4'?T.cars===4:[8,10].includes(T.cars))&&/^(emu|local|semi)/.test(id));
      const drift=mark?X-mark[4]:null;
      const order=M.k==='S'&&rec.first&&/^(express|puyuma|taroko|pp|chukuang|dr3100)/.test(id)?car1-rec.first:null;
      if(drift!=null&&Math.abs(drift)>.25)throw Error('未對上電車標 '+[id,s.n,drift]);
      if(r.len<=a.q-a.p&&(X>a.q+.01||X-r.len<a.p-.01))throw Error('可避免的越界 '+[id,s.n]);
      if(order!=null&&rec.first+passenger[0].d<=a.q-.25&&Math.abs(order)>.25)throw Error('第 1 車偏差 '+[id,s.n,order]);
      results.push({k:M.k,id,station:s.n,X,err,side:s.side,open:G.doors,body:r.len,margin:Math.min(a.q-X,X-r.len-a.p),outside,car1,order,drift});
    }
  }
  return results;
}"""
LAMPS="""()=>{
 const D=W3._(),F=__fn,G=__g(),M=F.M(),rows=[];
 for(const e of G.sched){
  const station=R3DATA.yard[e.st.n];if(!station)continue;
  G.k=G.sched.indexOf(e);G.atIdx=e.st.i;G.doors=true;G.done=false;G.sidings=[];
  G.pre=G.lamp=G.itl=G.ovt=G.sg=null;G.paused=true;G.pos=e.st.pos-F.soAt(e.st);G.clock=e.dep||43200;
  const ready=()=>F.departure217()?.road||'';
  if(ready())throw Error('開門亮燈');
  F.depart();G.clock+=2.9;F.lampUpdate();if(ready())throw Error('提前亮燈');
  G.clock+=.2;F.lampUpdate();
  const ok=ready(),rd=G.lamp.rd;
  const valid=station.lamps?.some(([,s,,k,r])=>k===M.k&&r==='本線'&&M.p2t(G.pos)<W3.tOf(s));
  if(!!ok!==!!valid||rd!==(station.radio||''))throw Error('燈或通告 '+[e.st.n,rd,ok]);
  G.pre={pos:G.lamp.p+42,len:160};if(ready())throw Error('閉塞佔用');
  G.pre=null;G.itl={ph:2,i:e.st.i,p:G.lamp.p};if(ready())throw Error('未開放');
  G.itl=null;G.lamp=null;if(ready())throw Error('通過誤亮');
  rows.push([e.st.n,rd,ok]);
 }
 return rows;
}"""
if __name__=='__main__':
    OUT.mkdir(exist_ok=True,parents=True)
    result={}
    with sync_playwright() as pw:
        for d in 'fr':
            b,g,er=launch(pw,844,390,has_touch=True,is_mobile=True)
            g.evaluate('W3.draw=()=>{}')
            g.evaluate(START,['taitung',d,'local',*(['吉安','新馬'] if d=='f' else ['新馬','吉安']),'day','clear'])
            result[d]=dict(lamps=g.evaluate(LAMPS),cars=g.evaluate(CARS))
            print(d,len(result[d]['cars']),result[d]['lamps'],er)
            assert not er
            b.close()
    (OUT/'停車測試.json').write_text(json.dumps(result,ensure_ascii=False))
