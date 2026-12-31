// 駕駛位置與月台都換成同方向的 3D 軌道里程。倒車不會把列車兩端對調。
function atDoorPlatform(e,manual=false){
  if(!e||e.boundary||e.st.dep)return false;
  const m=R3.map,a=m?.pl[e.st.n];
  if(!a||!(a.q>a.p))return false;
  const head=r3T(),tail=head-G.T.len;
  if(!(head>a.p&&tail<a.q))return false;
  // 貨列沿用時刻表的停等，不提供旅客就地開門。
  if(G.T.freight)return !manual;
  // 就地開門採保守條件，整列名目長度都要在本站月台內。
  if(manual)return head<=a.q&&tail>=a.p;
  // 部分停車標有機車越端或圖資月台較短。保留既有正確對標位置，
  // 只容許原有越端量與完美停車的 0.25 m 誤差，不改停車標與月台。
  const target=m.p2t(e.st.pos-soAt(e.st));
  return head<=Math.max(a.q,target)+.25&&tail>=Math.min(a.p,target-G.T.len)-.25;
}
function canOpenHere(){
  if(!G||!G.ovr||G.shunt||G.paused||G.done||G.resultShown||G.doors||G.v!==0)return false;
  const e=nextCall();
  if(!e||e.st.i!==G.ovrStation)return false;
  const past=G.pos-(e.st.pos-soAt(e.st));
  return past>12&&past<=100&&atDoorPlatform(e,true);
}
function overrunButton(show){
  if(!!G.ovrBtn===show)return;
  G.ovrBtn=show;$('bOvr').style.display=show?'block':'none';
}
function endOverrun(){
  G.ovr=false;G.ovrStation=null;overrunButton(false);
}
function allowCorrection(e,past){
  if(G.ovr&&G.ovrStation===e.st.i)return;
  G.ovr=true;G.ovrStation=e.st.i;sfx('click');
  const tip=canOpenHere()?'，或「就地開門」（O）':'，車門暫時鎖定';
  msg('過走 '+past.toFixed(1)+' m','逆轉機切「後」（R）倒車對標'+tip,'#ffd54f',7);
}
function ovrOpen(){
  // 快捷鍵與觸控都要在執行當下再查，不採信先前顯示的按鈕。
  if(!canOpenHere())return;
  const e=nextCall();
  arrive(G.pos-(e.st.pos-soAt(e.st)));
}
// 出庫原本只判定「剩餘距離 ≤12 m」，越過始發站任意遠也會算到站。
function checkStartPlatform(){
  const e=G.sched[0],d=e.st.pos-soAt(e.st)-G.pos;
  if(G.ovr&&(d>12||d< -100))endOverrun();
  if(G.v!==0){G.hintShown=false;return}
  if(!G.boot?.done)return;
  if(Math.abs(d)<=12&&atDoorPlatform(e)){
    endOverrun();G.ovrUsed=false;
    const pts=Math.max(0,Math.round(30-Math.abs(d)*3));
    G.score+=pts;G.shunt=false;G.k=1;G.doors=true;G.atIdx=e.st.i;
    G.pendingAdv=G.bellDone=G.closeDone=false;
    G.dwellEnd=Math.max(G.clock+40,e.dep);G.sndQ.push('open');bootUI();
    msg('出庫完成　+'+pts,'始發站開門載客，預定 '+fmtT(e.dep)+' 發車','#9be7a1',6);
  }else if(d<0&&d>=-100)allowCorrection(e,-d);
  else if(!G.hintShown&&d<300){
    G.hintShown=true;
    if(d< -100)msg('已越過始發站','超過倒車對標範圍，請重新開始','#ff8a80',5);
    else msg('尚未到達停車位置','還有 '+d.toFixed(1)+' m','#ffd54f',2.5);
  }
}
function checkStationArrival(){
  if(G.shunt){checkStartPlatform();return}
  endPassPoint(G.sched[G.k]);
  const s=nextCall();
  if(!s||s.st.dep||G.done){
    if(G.ovr)endOverrun();
    if(s?.st.dep&&!G.done)depStep(s,s.st.pos-soAt(s.st)-G.pos);
    return;
  }
  const dist=s.st.pos-soAt(s.st)-G.pos;
  if(G.ovr&&G.v<0)G.ovrUsed=true;
  if(G.ovr&&(G.ovrStation!==s.st.i||dist>12||G.doors))endOverrun();
  if(dist<-100&&!G.doors){
    endOverrun();G.ovrUsed=false;miss(s);return;
  }
  if(G.v!==0)G.hintShown=false;
  else if(!G.doors){
    if(Math.abs(dist)<=12&&atDoorPlatform(s))arrive(-dist);
    else if(dist<0)allowCorrection(s,-dist);
    else if(dist<350&&!G.hintShown){
      msg('尚未到達停車位置','還有 '+dist.toFixed(1)+' m，請慢速前進','#ffd54f',2.5);G.hintShown=true;
    }
  }
  overrunButton(canOpenHere());
}
