// 只在 DBG 的 __ev 作用域使用。以真實 Web Audio 節點渲染後讀取 PCM。
// 訊號時間由同一個離線 AudioContext 排程，不依賴測試主機的繪圖速度。
async ({model,kind,rate})=>{
  const t=G.T,c=G.cfg;
  const mock=kind.startsWith('atp-');
  const seconds=kind.startsWith('emergency')||mock?3.35:1.55;
  const ctx=new OfflineAudioContext(1,Math.ceil(seconds*rate),rate);
  const master=ctx.createGain();master.connect(ctx.destination);
  let now=.025,seed=71;
  Object.defineProperty(ctx,'currentTime',{get:()=>now});
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  const buf=ctx.createBuffer(1,rate,rate);
  const noise=buf.getChannelData(0);
  for(let i=0;i<noise.length;i++)noise[i]=rand()*2-1;
  const old={audioInit,soundOn,random:Math.random,ctx:AU.ctx,master:AU.master,buf:AU.buf,G};
  const check=(ok,reason)=>{if(!ok)throw Error([model,kind,reason].join(' '))};
  try{
    resetCabSounds();
    Object.assign(AU,{ctx,master,buf});
    audioInit=()=>{};soundOn=true;Math.random=rand;
    G={...old.G,cfg:{...c,horn:model},paused:false,done:false,resultShown:false,
       dir:1,shunt:false,doors:false,sg:null,dep:null,stop30:false,ebOn:false,
       atp:false,atpEmergency:false,atpN:0,notch:0,v:0,score:100,msgs:[],lim:100};
    if(mock){
      const tick=(time,speed)=>{
        now=time;G.v=speed/3.6;
        superviseATP(speed,100);
      };
      switch(kind){
        case 'atp-info':{
          const arr=limArr(t),save=arr.slice();
          try{
            arr.fill(100);
            const pos=G.pos,i=segOfZ(pos+1000);
            arr.fill(75,i,i+20);
            tick(.05,60);
            for(let j=0;j<20;j++){G.pos+=10;tick(.2+.1*j,92)}
            check(G.toneTarget===i&&!G.atp&&G.score===100,'降限提示改變制動或未偵測目標');
          }finally{arr.set(save)}
          break;
        }
        case 'atp-tolerance':
          // 此例只測容許值，關閉前方路線音響提示。
          G.doors=true;
          tick(.05,103);
          check(!G.atp&&G.score===100,'+3 告警');
          break;
        case 'atp-service':
          G.doors=true;
          tick(.1,103);tick(.2,103.01);tick(.85,104.99);tick(1.9,104);
          check(G.atp&&!G.atpEmergency&&G.atpN===1,'常用制動');
          tick(2.5,96);
          break;
        case 'atp-upgrade':
          G.doors=true;
          tick(.1,104);tick(.52,105);tick(1,107);tick(2.2,102);
          check(G.atpEmergency&&G.atpN===1&&G.score===80,'常用升緊急重複扣分');
          tick(2.6,96);
          check(!G.atp,'未解除');
          break;
        case 'atp-stop':
          tick(.1,105);
          now=.7;resetCabSounds();
          break;
        case 'atp-signal':
          now=.1;atpAudio.signal();atpAudio.signal();break;
        case 'atp-reverse':
          now=.1;G.dir=-1;G.v=-16/3.6;superviseATP(16,100);
          now=1.15;G.v=-11/3.6;superviseATP(11,100);
          check(!G.atp&&G.atpN===1,'倒車');
          break;
        default:throw Error(kind);
      }
    }else{
      const keys={emu500_unmod:'emu500',emu500_retrofit:'emu500s',emu800:'local',emu900:'semi',
        emu3000:'express',e1000:'pp',e500:'pp500',temu2000:'puyuma',temu1000:'taroko'};
      if(/^r\d/.test(model)){G.T=makeFreight(model,'frt');G.cfg.floco=model}
      else if(/^e[234]00$/.test(model))G.T=TRAINS.chukuangge;
      else G.T=TRAINS[keys[model]||model]||{id:model};
      check(hornModel(G.T,G.cfg)===model,'車型配對失敗');
      if(kind==='air')horn();
      else if(kind==='el'){
        check(ehOK(),'實際未提供電笛按鈕');hornE();
      }else if(kind==='emergency-only')horn(3);
      else if(kind==='emergency'){
        horn(3);
        now=.38;hornE();
      }else if(kind==='muted'){
        soundOn=false;horn();hornE();atpAudio.signal();
      }else{
        hornOn();
        if(kind==='hi'||kind==='lo'){
          selectPipes(HN.v,kind==='hi'?1:-1,HN.v.t);
        }else if(kind==='slide'){
          now=.28;hornZ(1);now=.62;hornZ(-1);now=.93;hornZ(0);
        }else throw Error(kind);
        now=1.17;hornOff();
      }
    }
    const data=(await ctx.startRendering()).getChannelData(0);
    const pcm=new Int16Array(data.length);
    let peak=0;
    for(let k=0;k<data.length;k++){
      const v=data[k];check(Number.isFinite(v),'非數值訊號');
      peak=Math.max(peak,Math.abs(v));pcm[k]=Math.round(v*32767);
    }
    const bytes=new Uint8Array(pcm.buffer);
    let encoded='';
    for(let i=0;i<bytes.length;i+=16384)encoded+=String.fromCharCode(...bytes.subarray(i,i+16384));
    return {pcm:btoa(encoded),peak};
  }finally{
    resetCabSounds();
    audioInit=old.audioInit;soundOn=old.soundOn;Math.random=old.random;
    G=old.G;AU.ctx=old.ctx;AU.master=old.master;AU.buf=old.buf;
  }
}
