// 每次重新按下先結束上一聲，留下可以分辨的斷音。保留單按的原音色與時長、空笛滑動選音。
// 計時使用 Web Audio 的時間軸。畫面暫停、倍速或兩次操作落在同一幀都不改變節奏。
const HN={v:null,last:null,active:new Set(),z:0,el:null,end:null};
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
  for(const node of v.os)node.stop(until+.004);
}
function hornVoice(A,duration=Infinity){
  const old=HN.last,now=A.currentTime;
  let t=now;
  if(old&&old.A===A&&old.until>now){
    // 連點至少保留 56 ms 起音，12 ms 退音，稍停再響。沒有丟棄第二次按鍵的冷卻時間。
    fadeHorn(old,Math.max(now,old.t+.056),.012);
    t=old.until+.024;
  }
  const output=A.createGain();
  output.connect(AU.master);
  const v={A,output,t,os:[],until:t+duration};
  HN.last=v;HN.active.add(v);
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
function resetHorns(){
  HN.end?.();
  for(const v of HN.active)fadeHorn(v,v.A.currentTime,.012);
  HN.last=HN.v=null;
}
function hornOn(){audioInit();const A=AU.ctx;if(!A||!soundOn)return;hornOff();const V=hornVoice(A),t=V.t,g=A.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.3,t+.025);g.connect(V.output);
  const ws=A.createWaveShaper(),c=new Float32Array(1024);for(let k=0;k<1024;k++)c[k]=Math.tanh((k/1023*2-1)*3.2)/Math.tanh(3.2);ws.curve=c;const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;lp.Q.value=.8;const pk=A.createBiquadFilter();pk.type='peaking';pk.frequency.value=1500;pk.Q.value=1;pk.gain.value=6;const pre=A.createGain();pre.gain.value=.55;pre.connect(ws);ws.connect(pk);pk.connect(lp);lp.connect(g);
  const vg=hornP().map(fr=>{const v=A.createGain();v.gain.value=1;v.connect(pre);for(const[ty,k]of[['sawtooth',.5],['square',.12]]){const o=A.createOscillator(),og=A.createGain();o.type=ty;o.frequency.setValueAtTime(fr*.95,t);o.frequency.exponentialRampToValueAtTime(fr,t+.04);og.gain.value=k;o.connect(og);og.connect(v);o.start(t);keepHorn(V,o);}return v;});
  if(AU.buf){const n=A.createBufferSource(),bp=A.createBiquadFilter(),ng=A.createGain();n.buffer=AU.buf;n.loop=true;bp.type='bandpass';bp.frequency.value=2200;bp.Q.value=.8;ng.gain.setValueAtTime(.06,t);ng.gain.linearRampToValueAtTime(.012,t+.08);n.connect(bp);bp.connect(ng);ng.connect(g);n.start(t,Math.random());keepHorn(V,n);}
  V.vg=vg;HN.v=V;HN.z=0;}
function hornZ(z){if(HN.z===z)return;HN.z=z;const V=HN.v;if(V){const t=AU.ctx.currentTime;V.vg[0].gain.setTargetAtTime(z>0?0:1,t,.02);V.vg[1].gain.setTargetAtTime(z<0?0:1,t,.02);}hornBar();}
function hornBar(){if(HN.el)[...HN.el.children].forEach((e,i)=>{const on=HN.z===1-i;e.style.background=on?'#ffb300':'transparent';e.style.color=on?'#111':'#e8edf3';});}
function hornInit(){const b=$('bHorn');b.style.touchAction='none';let y0=null,id=null;const end=HN.end=()=>{if(y0==null)return;y0=null;hornOff();HN.el.style.display='none';b.classList.remove('on');};
  b.addEventListener('pointerdown',e=>{if(!G||G.paused||G.resultShown||y0!=null||e.button>0)return;e.preventDefault();y0=e.clientY;id=e.pointerId;try{b.setPointerCapture(id);}catch(_){}
    if(!HN.el){const d=document.createElement('div');d.id='hnS';d.style.cssText='position:fixed;z-index:9;width:62px;height:150px;display:none;flex-direction:column;background:#10151ce8;border:1px solid #54616f;border-radius:12px;overflow:hidden;pointer-events:none;font:700 14px system-ui,sans-serif';d.innerHTML=['高音','兩音','低音'].map(s=>'<div style="flex:1;display:flex;align-items:center;justify-content:center">'+s+'</div>').join('');document.body.appendChild(d);HN.el=d;}
    const r=b.getBoundingClientRect(),s=HN.el.style;s.display='flex';s.left=Math.max(6,r.left-72)+'px';s.top=clamp(e.clientY-75,6,innerHeight-156)+'px';hornOn();HN.z=0;hornBar();b.classList.add('on');xevHorn();});
  b.addEventListener('pointermove',e=>{if(y0==null||e.pointerId!==id)return;const d=y0-e.clientY;hornZ(d>25?1:d<-25?-1:0);});
  for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,e=>{if(e.pointerId===id)end();});addEventListener('blur',resetHorns);
  addEventListener('pagehide',resetHorns);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)resetHorns()});
  // Enter 長按焦點中的按鈕會轉成多次 click，保留鍵盤和輔助操作的單次啟用。
  for(const button of [b,$('bHornE')]){
    button.style.touchAction='none';
    button.addEventListener('keydown',e=>{if(e.repeat&&(e.key==='Enter'||e.key===' '))e.preventDefault()});
  }
  // 鍵盤操作按鈕（沒有手指位置）照舊響一聲
  b.addEventListener('click',e=>{if(e.detail===0&&!e.pointerType&&G&&!G.paused&&!G.resultShown){horn();xevHorn();}});}
