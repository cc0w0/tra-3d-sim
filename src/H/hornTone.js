// 笛聲只帶合成參數，第一次按鍵也不必等下載。來源和各型缺口見 verification/sound。
const HORN_BANK=/*@HORN_BANK@*/{};
const HORN_MODELS={
  local:'emu800',semi:'emu900',express:'emu3000',taroko:'temu1000',puyuma:'temu2000',
  pp:'e1000',pp500:'e500',chukuang:'e500',lanpi:'r100',emu600s:'emu600'
};
function hornModel(t,c={}){
  if(!t)return '';
  if(t.ge||(t.freight&&c.floco==='ge'))return ['e200','e300','e400'].includes(c.horn)?c.horn:'e400';
  if(t.freight)return c.floco||'r180';
  const id=t.comp||t.id;
  if(id==='emu500'||id==='emu500s')return c.horn==='emu500_retrofit'?c.horn:'emu500_unmod';
  return HORN_MODELS[id]||id;
}
function hornMenuKind(){
  const id=$('selTrain').value;
  if(id==='emu500'||id==='emu500s')return '500';
  if(id==='chukuangge'||(id==='chukuang'&&$('selSvc').value&&$('selLoco').value==='ge')||
     (id==='freight'&&$('selFLoco').value==='ge'))return 'GE';
  return '';
}
function chooseHorn(){
  const group=hornMenuKind();
  return group?$('selHorn'+group).value:'';
}
function syncHornMenu(){
  const group=hornMenuKind();
  for(const option of ['500','GE'])$('hornRow'+option).hidden=group!==option;
}

// 缺管時主按鍵只響辨識到的那一管。手動滑到未取證的一側，才用原遊戲暫用音。
const oldFlute=(hz,el=false)=>({
  hz,partials:el?[[1,0],[.09,0],[.04,0]]:[[1,0],[.71,.4],[.5,.85],[.28,1.1],[.21,1.3],[.14,1.4]],
  rise:el ? .015 : .034,settle:el ? .028 : .095,start:el?0:-31,overshoot:el?0:5,
  accent:1.07,decay:el ? .036 : .09,fall:el?0:-20,brightness:el?1:2,
  fm:[[el?12:8,el?2.4:1.5]],am:[[14,.015]]
});
const HORNS_OLD={lo:oldFlute(440),hi:oldFlute(554),el:[oldFlute(784,true),oldFlute(988,true)]};
function hornBank(){return HORN_BANK[hornModel(G?.T,G?.cfg)]||{}}

// 一管一個週期波。用穩態頻譜的振幅及相位建立表，瞬態和顫動依各管獨立控制。
// 只留目前音訊環境與車型的表。切車、退回選單或測試更換環境時解除引用。
function pipeWave(a,v){
  if(HN.audio!==a){HN.audio=a;HN.waves.clear()}
  if(HN.waves.has(v))return HN.waves.get(v);
  const re=new Float32Array(v.partials.length+1),im=re.slice();
  let energy=0;
  v.partials.forEach(([weight,phase],i)=>{
    re[i+1]=weight*Math.cos(phase);
    im[i+1]=-weight*Math.sin(phase);
    energy+=weight*weight;
  });
  const norm=Math.sqrt(energy*.5)||1;
  for(let i=1;i<im.length;i++){re[i]/=norm;im[i]/=norm}
  // 音高和振幅分別使用兩秒週期內的多組微調，不複製兩秒長的錄音。
  function motion(rows){
    const real=new Float32Array(Math.max(...rows.map(r=>r[0]))+1),imag=real.slice();
    for(const [n,depth]of rows){
      real[n]=depth*Math.sin(n);
      imag[n]=depth*Math.cos(n);
    }
    return a.createPeriodicWave(real,imag,{disableNormalization:true});
  }
  const wave={core:a.createPeriodicWave(re,im,{disableNormalization:true}),fm:motion(v.fm),am:motion(v.am)};
  HN.waves.set(v,wave);
  return wave;
}
function hornPipe(v,p,output,amplitude,delay){
  const A=v.A,t=v.t+delay;
  const wave=pipeWave(A,p),main=A.createOscillator(),swell=A.createGain();
  const timbre=A.createBiquadFilter(),intensity=A.createGain();
  main.setPeriodicWave(wave.core);
  main.frequency.value=p.hz;
  main.detune.setValueAtTime(p.start,t);
  main.detune.linearRampToValueAtTime(p.overshoot,t+p.rise);
  main.detune.linearRampToValueAtTime(0,t+Math.max(p.settle,p.rise+.005));
  // 低頻調變接 detune（單位為音分），不要當成以 Hz 計的偏差。
  function modulate(curve,param){
    const mod=A.createOscillator();
    mod.frequency.value=.5;
    mod.setPeriodicWave(curve);
    mod.connect(param);keepHorn(v,mod);mod.start(t);
  }
  timbre.type='highshelf';timbre.frequency.value=2100;
  timbre.gain.setValueAtTime(p.brightness,t);
  timbre.gain.setTargetAtTime(0,t,p.rise*1.1);
  swell.gain.setValueAtTime(0,t);
  swell.gain.linearRampToValueAtTime(amplitude*p.accent,t+p.rise);
  swell.gain.setTargetAtTime(amplitude,t+p.rise,p.decay*.42);
  main.connect(timbre);timbre.connect(intensity);intensity.connect(swell);swell.connect(output);
  v.pipes.push([main,p,timbre]);
  keepHorn(v,main);main.start(t);
  modulate(wave.fm,main.detune);
  modulate(wave.am,intensity.gain);
}
function airHiss(v){
  if(!AU.buf)return;
  const A=v.A,t=v.t,jet=A.createBufferSource(),bp=A.createBiquadFilter(),ng=A.createGain();
  jet.buffer=AU.buf;jet.loop=true;bp.type='bandpass';bp.frequency.value=2000;bp.Q.value=.85;
  ng.gain.setValueAtTime(0,t);ng.gain.linearRampToValueAtTime(.043,t+.017);
  ng.gain.setTargetAtTime(.006,t+.017,.044);
  jet.connect(bp);bp.connect(ng);ng.connect(v.output);keepHorn(v,jet);
  v.jet=ng.gain;
  jet.start(t,(t%1)*Math.min(.95,AU.buf.duration));
}
function selectPipes(v,z,at){
  const weights=z>0?[0,1]:z<0?[1,0]:v.mix;
  const scale=Math.hypot(...weights)||1;
  v.vg.forEach((g,i)=>{
    const value=weights[i]/scale;
    if(at!=null)g.gain.setValueAtTime(value,at);
    else g.gain.setTargetAtTime(value,Math.max(v.t,v.A.currentTime),.012);
  });
}
function playHorn(kind,seconds,automatic=false){
  if(!G||G.done||G.paused||G.resultShown||away()||!soundOn)return;
  audioInit();
  const A=AU.ctx;
  if(!A||!AU.master)return;
  const bank=hornBank(),el=kind==='electric',held=seconds==null;
  const v=hornVoice(A,automatic);
  if(el){
    const pipes=bank.el?[bank.el]:HORNS_OLD.el;
    pipes.forEach(p=>hornPipe(v,p,v.output,.052/Math.sqrt(pipes.length),0));
  }else{
    // H 取該車的主音。滑動控制保留中間兩管同響，單管車中間只用已辨識的管。
    const both=bank.mix||[1,1];
    const primary=bank.main==='high'?[0,1]:bank.main==='low'?[1,0]:both;
    v.mix=held&&bank.lo&&bank.hi?both:primary;
    v.vg=[A.createGain(),A.createGain()];
    for(const out of v.vg)out.connect(v.output);
    selectPipes(v,automatic?1:0,v.t);
    // 緊急停車開關獨立鳴高音，不會被手動 H、J 連按截短。
    if(held||(!automatic&&v.mix[0]))hornPipe(v,bank.lo||HORNS_OLD.lo,v.vg[0],.095,0);
    if(held||automatic||v.mix[1])hornPipe(v,bank.hi||HORNS_OLD.hi,v.vg[1],.095,automatic?0:.004);
    airHiss(v);
  }
  if(held){HN.v=v;HN.z=0}
  else{
    const tail=el ? .065 : .15;
    fadeHorn(v,v.t+seconds-tail,tail);
  }
}
function horn(seconds=1){playHorn('air',seconds,seconds===3)}
function hornE(){playHorn('electric',.75)}
