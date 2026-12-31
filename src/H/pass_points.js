// 到開同時的中間點只用來對時。若剛好是兩個可玩路段的交界，保留里程與時間，
// 不在月台開門。真正始發、終到只有一個時刻，不能因此當成通過。
function nextCall(){
  const e=G?.sched[G.k];
  return e?.boundary?null:e;
}
function scoredStops(list){
  return list.reduce((n,e,i)=>n+Number(i>0&&!e.boundary),0);
}
function beginPassPoint(carry){
  const e=G.sched[0];
  if(!e.boundary)return;
  G.doors=G.pendingAdv=G.bell=G.shunt=false;
  G.atIdx=-1;G.dwellEnd=0;G.dOpen=G.dClose=null;
  G.clock=carry?.contig?carry.clock:e.dep;
  if(carry?.contig&&carry.motion){
    const m=carry.motion;
    G.pos+=m.overshoot;G.v=m.v;G.notch=m.notch;G.br=m.br;G.tr=m.tr;G.tBd=m.tBd;
    G.scMode=m.scMode;G.scTgt=m.scTgt;G.scOn=m.scOn;G.inchCut=m.inchCut;G.e5Dyn=m.e5Dyn;
  }
  G.annNextAt=G.clock+12;
  if(!carry)msg('區間起點　'+e.st.n,'通過點，車門關閉，可直接起步','#9be7a1',5);
}
function endPassPoint(e){
  if(!e?.boundary||G.done||G.doors||G.pos<e.st.pos)return;
  G.done=true;G.endT=0;G.ovr=false;
  G.results.push({n:e.st.n,pass:true,est:e.est,boundary:true,td:G.clock-e.arr,tot:0});
}
function carryMotion(){
  const e=G.sched[G.sched.length-1];
  if(!e.boundary)return;
  return {overshoot:G.pos-e.st.pos,v:G.v,br:G.br,tr:G.tr,notch:G.notch,
          tBd:G.tBd,scMode:G.scMode,scTgt:G.scTgt,scOn:G.scOn,inchCut:G.inchCut,e5Dyn:G.e5Dyn};
}
