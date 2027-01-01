// ===== 隔音、走行音、隧道回音、雨打玻璃；會車與被追越列車的馬達聲（VVVF／柴油引擎）=====
// 隧道不做風切（使用者 2026-12-27 指定），只有走行音轟隆聲和回音
// 行車一律以車頭所在的遊戲里程查詢。不要把 10 m 地形格、後弓或外部鏡頭當成駕駛位置。
// 各洞沿該股里程依序排列，洞口採 [進, 出)。地下化區間另由結構表取得。
const TNS={f:0,p:null};
function driverBore(p){
  const km=(p-OFF)/1000;
  let l=0,h=TUNS.length;
  while(l<h){const i=(l+h)>>1;if(TUNS[i][0]<=km)l=i+1;else h=i}
  return l&&km<TUNS[l-1][1]?TUNS[l-1]:null;
}
function driverTunnel(p){return !!driverBore(p)||structOff(p)<=-6.5}
function tunF(p){
  const b=driverBore(p);
  if(!b)return structOff(p)<=-6.5?[1,1,0]:[0,1,0];
  // 只在洞內漸強，讓 Web Audio 的短包絡處理音量交界，不跨過露天空隙。
  const d=p-(OFF+b[0]*1000),left=OFF+b[1]*1000-p;
  const f=.52+.48*clamp(Math.min(d/10,left/7),0,1);
  return [f,b[3]==='shed'?.45:Math.min(1,.55+(b[1]-b[0])*2),0];
}
// 只在第一次下雨時解碼內嵌音效。MP3 的頭尾補樣依解碼器而異，
// 在循環接點重疊 100 ms。保留約 24 kHz 的原音取樣率，避免隨音效卡膨脹。
async function rainLoop(ctx,src,data,offset,...outputs){
  const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
  const audio=await new Promise((ok,fail)=>ctx.decodeAudioData(bytes.buffer,ok,fail));
  if(ctx.state==='closed')return;
  const step=Math.max(1,Math.round(audio.sampleRate/24000));
  const sr=audio.sampleRate/step,fade=Math.round(.1*sr),n=Math.floor(audio.length/step)-fade;
  const loop=ctx.createBuffer(2,n,sr);
  for(let c=0;c<2;c++){
    const a=audio.getChannelData(c),out=loop.getChannelData(c);
    for(let i=0;i<n;i++){
      if(i<fade){
        const theta=i/fade*Math.PI/2;
        out[i]=Math.cos(theta)*a[(i+n)*step]+Math.sin(theta)*a[i*step];
      }else out[i]=a[i*step];
    }
  }
  // 解碼可能比雨量的淡入慢，音源接上時再從零起音以免爆點。
  const gain=ctx.createGain(),t=ctx.currentTime;
  gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(1,t+.045);
  src.connect(gain);
  for(const output of outputs)gain.connect(output);
  src.buffer=loop;src.loop=true;src.start(t,offset);
}
function sndInit(){const A=AU.ctx,S={};AU.x3=S;
  const noise=()=>{const s=A.createBufferSource();s.buffer=AU.buf;s.loop=true;s.start(0,Math.random()*1.5);return s},G_=(v=0)=>{const g=A.createGain();g.gain.value=v;return g},F_=(t,f,q=.7)=>{const b=A.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;return b};
  // 車外聲音全部先過「隔音」再進駕駛室：走行音、隧道、會車、平交道、轉轍器都走這條（xb）；車外視角才全開
  AU.xb=G_(1);S.il=F_('lowpass',1600,.5);S.ih=F_('highshelf',900);S.ih.gain.value=-8;S.ig=G_(.8);AU.xb.connect(S.il);S.il.connect(S.ih);S.ih.connect(S.ig);S.ig.connect(AU.master);
  AU.ng.disconnect();AU.ng.connect(AU.xb);
  // 走行音「轟隆隆」：低頻滾動聲，照轉向架通過的節奏起伏
  const n1=noise(),n2=noise();S.r1=F_('lowpass',150,.8);S.r2=F_('bandpass',250,.75);S.rm=G_(1);S.rg=G_();const q1=G_(1.5),q2=G_(1.15);n1.connect(S.r1);S.r1.connect(q1);n2.connect(S.r2);S.r2.connect(q2);q1.connect(S.rm);q2.connect(S.rm);S.rm.connect(S.rg);S.rg.connect(AU.xb);
  const lf=(d)=>{const o=A.createOscillator(),g=G_(d);o.type='sine';o.connect(g);g.connect(S.rm.gain);o.start();return o};S.l1=lf(.2);S.l2=lf(.13);
  // 隧道回音：短延遲來回反射＋低頻殘響，只收車外聲音和自己的馬達聲，提示音不會有回音
  const sr=A.sampleRate,L=Math.floor(sr*1.9),ir=A.createBuffer(2,L,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let y=0;for(let i=0;i<L;i++){const t=i/sr,k=Math.exp(-t*3)*(t<.02?0:1),a=.05+.3*Math.exp(-t*3);y+=(Math.random()*2-1-y)*a;d[i]=y*k}for(const[t,g]of[[.024,1],[.058,-.8],[.097,.7],[.151,-.55],[.228,.4]])d[Math.floor((t+c*.0031)*sr)]+=g*1.6}
  S.cv=A.createConvolver();S.cv.buffer=ir;S.snd=G_();S.mo=G_();AU.mg.connect(S.mo);AU.xb.connect(S.snd);S.mo.connect(S.snd);const lp=F_('lowpass',950,.5),hp=F_('highpass',55,.5),rv=G_(1);
  S.snd.connect(hp);hp.connect(S.cv);S.cv.connect(lp);lp.connect(rv);rv.connect(S.il);
  // 近處的水滴落在前窗，遠處的密雨走車體隔音。雨勢改變只動混音，
  // 雨滴數、幀率、換線及切視角不會增加音源。
  const rainHP=F_('highpass',215,.6);
  S.rainLP=F_('lowpass',3850,.6);S.rain=G_();S.rx=G_();
  S.scatter=G_();S.scatter.connect(rainHP);
  rainHP.connect(S.rainLP);S.rainLP.connect(S.rain);S.rain.connect(AU.master);
  S.rx.connect(S.il);
  S.startRain=()=>{
    S.taps=A.createBufferSource();S.wash=A.createBufferSource();
    // 兩種長度、起點和速率，輕雨以近處的落點為主，大雨才疊入密雨。
    S.rainReady=Promise.all([
      rainLoop(A,S.taps,'@@rain-drops@@',.21,rainHP),
      rainLoop(A,S.wash,'@@rain-surface@@',4.15,S.scatter,S.rx)
    ]).then(()=>true,()=>false);
  };
  // 雨刷膠條刮過濕玻璃
  const n3=noise();S.wb=F_('bandpass',1150,1.3);S.wp=G_();n3.connect(S.wb);S.wb.connect(S.wp);S.wp.connect(AU.master);
  // 對向車／追越車各一組馬達
  const bank=()=>{const B={},out=G_(),pan=A.createStereoPanner?A.createStereoPanner():null,lp=F_('lowpass',3200,.6);B.lp=lp;B.out=out;B.pan=pan;lp.connect(out);if(pan){out.connect(pan);pan.connect(AU.xb)}else out.connect(AU.xb);
    const os=(t,g)=>{const o=A.createOscillator();o.type=t;const q=G_(g);o.connect(q);q.connect(lp);o.start();return[o,q]};[B.c,B.cg]=os('sawtooth',0);[B.m,B.mg]=os('triangle',0);[B.g1,B.gg]=os('sine',0);[B.d,B.dg]=os('sawtooth',0);[B.d2,B.dg2]=os('square',0);return B};
  S.on=bank();S.ov=bank();S.k='';}
const VTY={emu800:'local',emu800b:'local',emu900:'semi',emu3000:'express',emu3000r:'express',emu3000g:'express',emu3000b:'express',emu500s:'emu500',emu600s:'emu600'};
// ds=離這列車最近那一段的縱向距離、vr=接近速度（正＝靠近）
function passMotor(B,O,ds,vr,on,t){const st=(p,v,k=.05)=>p.setTargetAtTime(v,t,k);if(!on||!O){st(B.out.gain,0,.06);return 0;}
  const T=TRAINS[VTY[O.ty]||O.ty]||TRAINS[O.ty==='chukuang'?'pp500':'local'],v=Math.max(0,O.v||0),kh=v*3.6,dt=G.clock-(B.t??G.clock);
  if(B.o!==O){B.o=O;B.a=0;B.v=v;B.t=G.clock}else if(dt>.25){B.a+=((v-B.v)/dt-B.a)*Math.min(1,dt*1.6);B.v=v;B.t=G.clock}
  const d=Math.hypot(ds,4.2),near=1/(1+Math.pow(d/17,1.55)),dop=340/(340-clamp(vr*ds/d,-90,90)),a=B.a||0,ld=kh<1?0:a>.04?Math.min(1,.55+a*.9):a<-.12?Math.min(1,.6+Math.abs(a)*.4):.34;let L=0;
  if(T.diesel||T.de||T.ge){const rpm=700+ld*900,f=(T.de?rpm/30:rpm/20)*dop;st(B.d.frequency,f);st(B.d2.frequency,f/2);st(B.dg.gain,T.ge?0:.5);st(B.dg2.gain,T.ge?0:.28);st(B.cg.gain,0);st(B.mg.gain,0);st(B.g1.frequency,Math.max(30,kh*6.2*dop));st(B.gg.gain,T.ge?.5*Math.min(1,kh/30):.05);st(B.lp.frequency,520+ld*900);L=.27*(.4+ld*.6);}
  else{const vs=vvSound(T,kh),sq=T.vv==='gto'||T.vv==='siemens';if((B.c.type==='square')!==sq)B.c.type=sq?'square':'sawtooth';st(B.c.frequency,clamp(vs.c*dop,20,9000),.015);st(B.m.frequency,clamp((vs.sb||vs.fm*2)*dop,15,4000),.03);st(B.g1.frequency,clamp(kh*(T.fk||1.3)*7.6*dop,30,6000),.03);
    st(B.cg.gain,.34*Math.max(.42,vs.g));st(B.mg.gain,.6*Math.max(.35,vs.g));st(B.gg.gain,.16*Math.min(1,kh/70));st(B.dg.gain,0);st(B.dg2.gain,0);st(B.lp.frequency,3300);L=.44*ld*(VVG[T.vv]||1)*clamp((kh-.6)/3,0,1);}
  const g=L*near;st(B.out.gain,g,.04);if(B.pan)st(B.pan.pan,clamp((B.sd||.5)*(1.1-Math.abs(ds)/160),-.75,.75),.08);return g;}
function sndPost(){const A=AU.ctx;if(!A||!AU.buf||!AU.master)return;if(!AU.x3){try{sndInit()}catch(e){AU.x3={bad:1}}}const S=AU.x3;if(S.bad)return;const t=A.currentTime,live=!!(G&&!G.paused&&soundOn&&!G.resultShown),st=(p,v,k=.05)=>p.setTargetAtTime(v,t,k);
  if(AU.pw&&!AU.pw.x){AU.pw.x=1;AU.pw.g.disconnect();AU.pw.g.connect(AU.xb)}
  if(!live){for(const g of[S.rg,S.snd,S.wp])st(g.gain,0,.045);st(S.rain.gain,0,.012);st(S.rx.gain,0,.012);S.gl=0;passMotor(S.on,null,0,0,false,t);passMotor(S.ov,null,0,0,false,t);TNS.p=null;return;}
  const v=Math.abs(G.v),k=v*3.6,[f,sh]=tunF(G.pos),sp=clamp(k/110,0,1.2),p0=TNS.p,jump=p0==null||Math.abs(G.pos-p0)>60;TNS.p=G.pos;S.dbg=[f,sh];
  // 隔音：每一種車都是關著窗的駕駛室。[低通 Hz, 高頻衰減 dB, 音量]
  {const T=G.T,q=EXT>4?(G.doors?[4200,-4,.95]:[1550,-8,.86])/* 坐在車內：關著門窗，跟駕駛室一樣悶，開門才透進來 */:EXT?[15000,0,1]:T.ge||T.de||T.diesel?[1700,-7,.86]:/^(express|puyuma|taroko)$/.test(T.id)?[1250,-10,.74]:[1450,-9,.8];st(S.il.frequency,q[0],.1);st(S.ih.gain,q[1],.1);st(S.ig.gain,q[2],.1);}
  // 走行音：洞裡變大、變悶，沒有風切
  const w=f*sh;st(S.rg.gain,Math.pow(sp,1.15)*(.17+.24*w),.09);S.r2.frequency.setTargetAtTime(170+k*.95,t,.1);S.r1.frequency.setTargetAtTime(110+k*.5,t,.1);S.l1.frequency.setTargetAtTime(Math.max(.2,v/10.2),t,.15);S.l2.frequency.setTargetAtTime(Math.max(.13,v/6.7),t,.15);
  st(AU.ng.gain,Math.min(1,k/90)*.15*(1-.45*w),.09);AU.nf.frequency.setTargetAtTime(230+k*4.6-w*k*1.6,t,.1);
  st(S.snd.gain,(f>.02?.3+.7*f:0)*(sh>.5?.5*sh:.15),f>.02?.05:.09);
  // 與水珠共用駕駛位置及左中右遮雨區。只在車外開放的部分保留雨聲。
  const mask=covAt(),open=1-(mask[0]+mask[1]+mask[2])/3;
  const wet=G.rainBase>0&&f<.02&&!(FL[segOfZ(G.pos)]&F_TUN)?open:0;
  const rain=clamp(G.rain*wet,0,1),intensity=EXT?0:rain,speed=Math.min(1,k/90);
  S.gl=intensity;
  if(rain>0&&!S.rainReady)S.startRain();
  if(S.taps){
    st(S.taps.playbackRate,.96+.055*speed+.025*rain,.35);
    st(S.wash.playbackRate,.91+.04*speed+.025*rain,.35);
  }
  st(S.rx.gain,rain*(EXT?.248:.018),rain?.075:.012);
  st(S.scatter.gain,.06+intensity**2*1.38+speed*.075,.14);
  st(S.rain.gain,intensity*(.325-.117*intensity+.042*speed),intensity?.065:.012);
  st(S.rainLP.frequency,3350+intensity*735+speed*180,.12);
  // 刷片摩擦音按實際角速度控制，避免低幀率下音量隨每幀的擺幅變大。
  st(S.wp.gain,EXT?0:Math.min(1,Math.abs(G.wipRate||0)*.5)*(intensity>.02?.035:.015),.018);
  st(S.wb.frequency,950+500*(G.wipP||0),.025);
  // 洞口：只留很輕的一下悶聲
  if(!jump&&k>25){const e=TNS.f<.5&&f>=.5;if(e){const q=clamp((k-20)/90,.08,1)*sh,n=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();n.buffer=AU.buf;b.type='lowpass';b.frequency.value=170;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.3*q,t+.06);g.gain.exponentialRampToValueAtTime(.001,t+.55);n.connect(b);b.connect(g);g.connect(AU.xb);n.start(t,Math.random());n.stop(t+.6);S.ev=(S.ev||0)+1}}TNS.f=f;
  // 會車、被追越
  const seg=(a,b)=>a<=0&&b>=0?0:a>0?a:b,O=G.onc,Q=G.ovt,ln=o=>o.len||o.cars*20;S.on.sd=.5;S.ov.sd=.5;
  {const a=O?O.z-G.pos:0,b=O?a+ln(O):0,ds=O?seg(a,b):999;S.g1=passMotor(S.on,O,ds,O?(O.v||0)+v:0,!!O&&Math.abs(ds)<420,t);}
  {const a=Q?Q.z-G.pos:0,b=Q?a+ln(Q):0,ds=Q?seg(a,b):999;S.g2=passMotor(S.ov,Q,ds,Q?v-(Q.v||0):0,!!Q&&Math.abs(ds)<420,t);}}

// ===== 擋風玻璃水膜：一格一格記錄哪裡有水，雨刷刷過歸零，再慢慢積回來 =====
const GF={W:192,H:108,a:null,b:null,n:null,on:0};GF.a=new Float32Array(GF.W*GF.H);GF.b=new Uint8Array(GF.W*GF.H);GF.n=new Float32Array(GF.W*GF.H).map(()=>.55+Math.random()*.9);
// 頭頂有沒有東西擋雨（路橋、跨線站房、月台雨棚…）：離線從 3D 模型量好的區段表，左／中／右三格
let CVC=null;function covAt(){if(!G||!R3.on||!window.W3||!W3.sOf)return[0,0,0];if(CVC&&CVC.p===G.pos&&CVC.g===R3.map)return CVC.v;const M=R3.map,S=W3.sOf(M.p2t(G.pos)),code=R3.D.code;
 const ref=!code||inWestCore(S)?COV:R3.DA.westCover[code==='L'?'L':S<672000?'K':S<789600?'M':code];
 const L=ref[M.k];let a=0,b=L.length/3;while(a<b){const m=(a+b)>>1;L[m*3+1]<S*2?a=m+1:b=m}const h=a<L.length/3&&L[a*3]<=S*2?L[a*3+2]:0,v=[h&1,h>>1&1,h>>2&1];CVC={p:G.pos,g:M,v};return v}
function gfStep(dt,rk,kmh,cv=[0,0,0]){GF.t=(GF.t||0)+dt;if((GF.c=((GF.c||0)+1)%3)&&GF.t<.12)return;dt=GF.t;GF.t=0;const a=GF.a,mx=rk>0?Math.min(1,.5+.55*rk):0,up=rk*(.2+kmh*.0052)*dt,dn=(.03+kmh*.0009)*dt;let m=0;const op=Array.from({length:GF.W},(_,x)=>{const u=x/GF.W*3-.5,i=Math.max(0,Math.min(1,Math.floor(u))),f=clamp(u-i,0,1);return 1-(cv[i]*(1-f)+cv[i+1]*f)});for(let i=0;i<a.length;i++){let v=a[i];const o_=op[i%GF.W];if(o_<.02){v=Math.max(0,v-dn*.5*GF.n[i])}else if(v<mx)v=Math.min(mx,v+up*o_*GF.n[i]);else v=Math.max(mx,v-dn*GF.n[i]);a[i]=v;if(v>m)m=v;GF.b[i]=a[i]*255}GF.on=m;}
