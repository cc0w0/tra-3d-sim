// 每次重新按下先結束上一聲，留下可以分辨的斷音。單按保留原音長，觸控按住可滑動選管。
// 計時使用 Web Audio 的時間軸。畫面暫停、倍速或兩次操作落在同一幀都不改變節奏。
const HN={v:null,last:null,active:new Set(),waves:new Map(),audio:null,z:0,el:null,end:null};
function fadeHorn(v,at,seconds){
  const until=at+seconds;
  if(v.until<=until)return;
  const gain=v.output.gain;
  const initial=v.fadeAt!=null&&at>v.fadeAt?
    Math.max(0,(v.until-at)/(v.until-v.fadeAt)):1;
  gain.cancelScheduledValues(at);
  gain.setValueAtTime(initial,at);
  gain.linearRampToValueAtTime(0,until);
  v.fadeAt=at;v.until=until;
  if(seconds>.03){
    // 空壓消退時高次諧波先弱下來。快速連按的 12 ms 斷音不疊加洩氣。
    for(const [node,p,filter]of v.pipes){
      node.detune.setTargetAtTime(p.fall,at,seconds*.52);
      filter.gain.setTargetAtTime(-6,at,seconds*.45);
    }
    v.jet?.setTargetAtTime(.026,at,.024);
  }
  for(const node of v.os)node.stop(until+.004);
}
function hornVoice(A,automatic=false){
  const old=HN.last,now=A.currentTime;
  let t=now;
  if(!automatic&&old&&old.A===A&&old.until>now){
    // 連點至少保留 56 ms 起音，12 ms 退音，稍停再響。沒有丟棄第二次按鍵的冷卻時間。
    fadeHorn(old,Math.max(now,old.t+.056),.012);
    t=old.until+.024;
  }
  const output=A.createGain();
  output.connect(AU.master);
  const v={A,output,t,os:[],pipes:[],until:Infinity};
  if(!automatic)HN.last=v;
  HN.active.add(v);
  return v;
}
function keepHorn(v,node){
  if(!v)return;
  v.os.push(node);
  if(v.os.length===1)node.addEventListener('ended',()=>{
    v.output.disconnect();HN.active.delete(v);
    if(HN.v===v)HN.v=null;
    if(HN.last===v)HN.last=null;
  },{once:true});
}
function hornOff(){
  if(!HN.v)return;
  const v=HN.v;HN.v=null;
  fadeHorn(v,Math.max(v.A.currentTime,v.t+.22),.09);
}
function resetCabSounds(){
  atpAudio.reset();
  HN.end?.();
  for(const v of HN.active)fadeHorn(v,v.A.currentTime,.012);
  HN.last=HN.v=HN.audio=null;
  HN.waves.clear();
}
function hornOn(){hornOff();playHorn('air')}
function hornZ(z){
  if(HN.z===z)return;
  HN.z=z;
  if(HN.v)selectPipes(HN.v,z);
  hornBar();
}
function hornBar(){if(HN.el)[...HN.el.children].forEach((e,i)=>{const on=HN.z===1-i;e.style.background=on?'#ffb300':'transparent';e.style.color=on?'#111':'#e8edf3';});}
function hornInit(){const b=$('bHorn');b.style.touchAction='none';let y0=null,id=null;const end=HN.end=()=>{if(y0==null)return;y0=null;hornOff();HN.el.style.display='none';b.classList.remove('on');};
  b.addEventListener('pointerdown',e=>{if(!G||G.paused||G.resultShown||y0!=null||e.button>0)return;e.preventDefault();y0=e.clientY;id=e.pointerId;try{b.setPointerCapture(id);}catch(_){}
    if(!HN.el){const d=document.createElement('div');d.id='hnS';d.style.cssText='position:fixed;z-index:9;width:62px;height:150px;display:none;flex-direction:column;background:#10151ce8;border:1px solid #54616f;border-radius:12px;overflow:hidden;pointer-events:none;font:700 14px system-ui,sans-serif';d.innerHTML=['高音','兩音','低音'].map(s=>'<div style="flex:1;display:flex;align-items:center;justify-content:center">'+s+'</div>').join('');document.body.appendChild(d);HN.el=d;}
    const bank=hornBank(),paired=bank.lo&&bank.hi;
    const modes=[bank.hi?'高音':'高＊',paired?'兩音':'主音',bank.lo?'低音':'低＊'];
    modes.forEach((label,i)=>HN.el.children[i].textContent=label);
    const r=b.getBoundingClientRect(),s=HN.el.style;s.display='flex';s.left=Math.max(6,r.left-72)+'px';s.top=clamp(e.clientY-75,6,innerHeight-156)+'px';hornOn();HN.z=0;hornBar();b.classList.add('on');xevHorn();});
  b.addEventListener('pointermove',e=>{if(y0==null||e.pointerId!==id)return;const d=y0-e.clientY;hornZ(d>25?1:d<-25?-1:0);});
  for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,e=>{if(e.pointerId===id)end();});addEventListener('blur',resetCabSounds);
  addEventListener('pagehide',resetCabSounds);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)resetCabSounds()});
  // Enter 長按焦點中的按鈕會轉成多次 click，保留鍵盤和輔助操作的單次啟用。
  for(const button of [b,$('bHornE')]){
    button.style.touchAction='none';
    button.addEventListener('keydown',e=>{if(e.repeat&&(e.key==='Enter'||e.key===' '))e.preventDefault()});
  }
  // 鍵盤操作按鈕（沒有手指位置）照舊響一聲
  b.addEventListener('click',e=>{if(e.detail===0&&!e.pointerType&&G&&!G.paused&&!G.resultShown){horn();xevHorn();}});}
