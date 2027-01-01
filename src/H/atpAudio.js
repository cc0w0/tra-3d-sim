// 3231 次報告（PDF 第 40 頁）可確認告警與介入條件，沒有臺鐵實機音高。
// 參照 ERA_ERTMS_015560 v4 第 14 章的三種用途和參考訊號量測，自行合成。
// 資訊、常用、緊急的聲音對應屬遊戲推定。只讀面盤目標及 ATP 狀態。
const atpAudio=(()=>{
  const sounds=new WeakMap();
  let active=null,level=0;
  function waveform(A,kind){
    let bank=sounds.get(A);
    if(!bank)sounds.set(A,bank={});
    if(bank[kind])return bank[kind];
    const rate=24000,info=kind==='info',urgent=kind==='urgent';
    const length=info ? .38 : urgent ? .46 : 1.52;
    const buffer=A.createBuffer(1,Math.round(rate*length),rate),x=buffer.getChannelData(0);
    const pulse=(start,end,hz,amp,third=0)=>{
      const a=Math.round(rate*start),n=Math.round(rate*(end-start));
      const step=2*Math.PI*hz/rate;
      for(let i=0;i<n;i++){
        // 端點皆回零，播放、放開和緊急警示迴圈都沒有直流跳變。
        const volume=Math.min(1,i/(rate*.008),(n-1-i)/(rate*.028));
        x[a+i]+=volume*amp*(Math.sin(i*step)+third*Math.sin(3*i*step));
      }
    };
    if(info){
      for(const t of [0,.19])pulse(t,t+.166,940,.063,.026);
    }else if(urgent){
      pulse(0,.192,524,.113,.092);
      pulse(.158,.46,786,.081,.15);
    }else{
      for(const t of [0,.76]){
        pulse(t,t+.29,524,.086,.09);
        pulse(t+.224,t+.696,786,.064,.16);
      }
    }
    return bank[kind]=buffer;
  }
  function stop(){
    if(!active)return;
    const {A,source,gain}=active;
    active=null;
    const t=A.currentTime;
    gain.gain.setValueAtTime(1,t);
    gain.gain.linearRampToValueAtTime(0,t+.012);
    source.stop(t+.014);
  }
  function audible(){
    return G&&!G.paused&&!G.resultShown&&!G.done&&soundOn&&AU.ctx&&AU.master&&!away();
  }
  function play(kind,repeat=false){
    if(!audible())return;
    stop();
    const A=AU.ctx,source=A.createBufferSource(),gain=A.createGain();
    source.buffer=waveform(A,kind);
    source.loop=repeat;
    source.connect(gain);
    gain.connect(AU.master);
    active={A,source,gain,kind};
    source.onended=()=>{
      if(active?.source===source)active=null;
      source.disconnect();
      gain.disconnect();
    };
    source.start(A.currentTime);
  }
  function reset(){stop();level=0}
  function update(kmh,lim){
    if(!audible()){if(active||level)reset();return}
    const demand=G.atp?(G.atpEmergency?2:1):0;
    if(demand!==level){
      level=demand;
      if(level===2)play('urgent',true);
      else if(level===1)play('service');
      else stop();
      return;
    }
    // 只在有新的低速目標，且列車需要減速時提醒一次。停車站與險阻各有自己的提示。
    // 同一地點在多個物理步及不同倍速下只會觸發一次，不預先動到司軔閥。
    if(level||G.doors||G.v<=0||G.dir<=0||G.shunt||G.ebOn||G.stop30||G.sg?.wait)return;
    const cell=segOfZ(G.pos);
    if(cell===G.toneCell)return;
    G.toneCell=cell;
    const target=atpTarget();
    if(!target||target.v<=0||target.v>=lim||kmh<=target.v)return;
    const key=Math.round((G.pos+target.d)/SEG);
    if(key===G.toneTarget||active?.kind==='signal')return;
    G.toneTarget=key;
    play('info');
  }
  // 冒進的單次保護有自己的觸發點，不能打斷已在作用的緊急警示。
  function signal(){if(!level&&active?.kind!=='signal')play('signal')}
  return {update,signal,reset};
})();
