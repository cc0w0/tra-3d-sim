// 手機切到背景、通話中斷或繪圖資源被系統回收。pagehide 和 visibilitychange 的順序不固定。
let contextLost=false,pageHidden=false,annTimer=null;
const away=()=>contextLost||pageHidden||document.hidden;
function cancelAnnouncement(){
  clearTimeout(annTimer);
  try{speechSynthesis.cancel()}catch{}
}
function cancelLit(){
  clearTimeout(LIT.t);LIT.t=null;
}
async function syncAudio(starting=false){
  const a=AU.ctx;
  if(!a)return;
  try{
    if(away()){
      if(a.state==='running'||a.state==='interrupted')await a.suspend();
    }else if(soundOn&&(starting||G&&!G.paused&&!G.resultShown)&&
             (a.state==='suspended'||a.state==='interrupted')){
      await a.resume();
    }
  }catch{} // 瀏覽器可能要求再次觸控才允許恢復，保留下一次操作重試。
}
function watchAudio(a){
  // 通話結束不一定伴隨 focus。也要處理快速切換時較晚才完成的 suspend / resume。
  a.addEventListener('statechange',()=>{if(a===AU.ctx)syncAudio()});
}
{
  const glCanvas=$('gl'),cover=$('w3l');
  function background(){
    cancelLit();
    cancelAnnouncement();
    syncAudio();
    // 手機可能在背景直接被回收，出發未滿 300 公尺也要留下本次進度。
    if(G&&!contextLost)rlSave(true);
  }
  function foreground(){
    last=performance.now();
    syncAudio();
  }
  addEventListener('pagehide',()=>{pageHidden=true;background()});
  addEventListener('pageshow',()=>{pageHidden=false;foreground()});
  document.addEventListener('visibilitychange',()=>document.hidden?background():foreground());
  // 手指或觸控筆要等放開才算有效操作，滑鼠則在按下時就能解鎖聲音。
  addEventListener('pointerdown',()=>syncAudio(),{capture:true,passive:true});
  addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')syncAudio()},{capture:true,passive:true});
  addEventListener('focus',()=>syncAudio());
  addEventListener('blur',cancelLit);
  let saved=false;
  glCanvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();
    if(contextLost)return;
    contextLost=true;
    background();
    if(G&&!G.resultShown){
      setPause(true);
      rlSave(true);
    }
    const current=rlRec();
    saved=!G||G.resultShown||!!(current&&!RLG.bad&&(current.sv||G.done));
    // 上傳過的頂點已不在 CPU，重新載入前不允許誤觸底下的繼續、重新開始或出發。
    const block=e=>{
      if(cover.contains(e.target))return;
      e.preventDefault();e.stopImmediatePropagation();
    };
    for(const type of ['click','pointerdown','pointermove'])document.addEventListener(type,block,true);
    // 直式的旋轉提示也必須在中斷通知下方。
    cover.style.zIndex='10000';cover.style.display='block';
    cover.setAttribute('role','alert');
    const text=saved?(G&&!G.resultShown&&current?.sv?'已儲存進度。畫面恢復後會重新載入，請按「接著開」。':'畫面恢復後會重新載入。'):
      '裝置無法儲存目前進度，重新載入可能失去本次進度。';
    cover.textContent='3D 繪圖已中斷。'+text;
    const reload=document.createElement('button');
    reload.type='button';reload.className='btn';reload.textContent='重新載入';
    reload.addEventListener('click',()=>location.reload());
    cover.appendChild(reload);
    reload.focus({preventScroll:true});
  });
  glCanvas.addEventListener('webglcontextrestored',()=>{
    if(contextLost&&saved)location.reload();
  });
}

// 有障礙時可能從特殊信號亮起就停車。電力車只在整段煞停範圍能再開的地點出題。
// 原有電分相位置、切電、VCB、扣分和柴油牽引不變。
function crossingCanRestart(T,z){
  if(T.de||T.diesel||!T.pantos.length)return true;
  const front=Math.min(...T.pantos)*T.len,rear=Math.max(...T.pantos)*T.len;
  return !NEUTRAL.some(n=>z>=n.a+front&&z-1300<n.b+rear);
}

// 橫式時網址列、工具列會改變實際可見高度，按剩餘空間分配段位與按鈕。
function fitLever(){
  const ctrl=$('ctrl'),cover=$('w3l'),v=window.visualViewport;
  const h=Math.min(innerHeight,v?.height||innerHeight),top=v?.offsetTop||0;
  // 失敗提示中的「返回選單」和「重新載入」也必須能按到。
  if(cover.offsetHeight)cover.style.top=Math.max(top,Math.min(innerHeight*.34,top+h-cover.offsetHeight-6))+'px';
  if(!G||!ctrl.offsetWidth)return;
  ctrl.style.setProperty('--panel-height',h+'px');
  ctrl.style.setProperty('--panel-offset',Math.max(0,innerHeight-h-top)+'px');
  const help=$('helpRow').offsetHeight>0;
  const compact=innerWidth>h&&(h<380||h<412&&help);
  ctrl.classList.toggle('compact',compact);
  // 直式切回橫式或工具列展開時，仍須容得下字高 7 px、分隔線和外框。
  const space=ctrl.clientHeight-8*lever.children.length-2;
  ctrl.classList.toggle('short',compact&&space<4*30);
  ctrl.classList.toggle('shorter',compact&&space<3*30);
  ctrl.style.setProperty('--side-offset',30*(1+Number(help)+Number($('scRow').offsetHeight>0))+'px');
  leverFs();
}
{
  const ctrl=$('ctrl');
  const observer=new ResizeObserver(fitLever);
  observer.observe(lever);observer.observe(ctrl);observer.observe($('w3l'));
  addEventListener('resize',fitLever);
  window.visualViewport?.addEventListener('resize',fitLever);
  window.visualViewport?.addEventListener('scroll',fitLever);
  $('w3back').addEventListener('click',()=>{if(G)toMenu();$('w3l').style.display='none';R3.wait=false});
}
