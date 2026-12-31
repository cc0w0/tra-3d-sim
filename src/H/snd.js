// ===== 隔音、走行音、隧道回音、雨打玻璃；會車與被追越列車的馬達聲（VVVF／柴油引擎）=====
// 全部合成。隧道不做風切（使用者 2026-12-27 指定），只有走行音轟隆聲和回音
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
function sndInit(){const A=AU.ctx,S={};AU.x3=S;
  const noise=()=>{const s=A.createBufferSource();s.buffer=AU.buf;s.loop=true;s.start(0,Math.random()*1.5);return s},G_=(v=0)=>{const g=A.createGain();g.gain.value=v;return g},F_=(t,f,q=.7)=>{const b=A.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;return b};
  // 車外聲音全部先過「隔音」再進駕駛室：走行音、隧道、會車、平交道、轉轍器都走這條（xb）；車外視角才全開
  AU.xb=G_(1);S.il=F_('lowpass',1600,.5);S.ih=F_('highshelf',900);S.ih.gain.value=-8;S.ig=G_(.8);AU.xb.connect(S.il);S.il.connect(S.ih);S.ih.connect(S.ig);S.ig.connect(AU.master);
  AU.ng.disconnect();AU.ng.connect(AU.xb);S.rx=G_(.45);if(AU.rg){AU.rg.disconnect();AU.rg.connect(S.rx);S.rx.connect(S.il)}
  // 走行音「轟隆隆」：低頻滾動聲，照轉向架通過的節奏起伏
  const n1=noise(),n2=noise();S.r1=F_('lowpass',150,.8);S.r2=F_('bandpass',250,.75);S.rm=G_(1);S.rg=G_();const q1=G_(1.5),q2=G_(1.15);n1.connect(S.r1);S.r1.connect(q1);n2.connect(S.r2);S.r2.connect(q2);q1.connect(S.rm);q2.connect(S.rm);S.rm.connect(S.rg);S.rg.connect(AU.xb);
  const lf=(d)=>{const o=A.createOscillator(),g=G_(d);o.type='sine';o.connect(g);g.connect(S.rm.gain);o.start();return o};S.l1=lf(.2);S.l2=lf(.13);
  // 隧道回音：短延遲來回反射＋低頻殘響，只收車外聲音和自己的馬達聲，提示音不會有回音
  const sr=A.sampleRate,L=Math.floor(sr*1.9),ir=A.createBuffer(2,L,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let y=0;for(let i=0;i<L;i++){const t=i/sr,k=Math.exp(-t*3)*(t<.02?0:1),a=.05+.3*Math.exp(-t*3);y+=(Math.random()*2-1-y)*a;d[i]=y*k}for(const[t,g]of[[.024,1],[.058,-.8],[.097,.7],[.151,-.55],[.228,.4]])d[Math.floor((t+c*.0031)*sr)]+=g*1.6}
  S.cv=A.createConvolver();S.cv.buffer=ir;S.snd=G_();S.mo=G_();AU.mg.connect(S.mo);AU.xb.connect(S.snd);S.mo.connect(S.snd);const lp=F_('lowpass',950,.5),hp=F_('highpass',55,.5),rv=G_(1);
  S.snd.connect(hp);hp.connect(S.cv);S.cv.connect(lp);lp.connect(rv);rv.connect(S.il);
  // 雨打在玻璃上：一滴一滴敲玻璃的聲音（先算好兩段循環：疏、密），不經過隔音，因為就敲在面前
  // 每一滴都是很短的「答」：高頻雜訊一下就收，偶爾帶一點玻璃的悶響；不用會滑音的純音（那會變成水泡聲）
  const drop=(rate,sec)=>{const N=Math.floor(sr*sec),b=A.createBuffer(2,N,sr);for(let h=0;h<rate*sec;h++){const big=Math.random()<.16,dc=big?.0016+Math.random()*.0018:.0004+Math.random()*.0011,a=(big?.9:.7)*Math.pow(Math.random(),2.2)+.05,p=Math.random()*N|0,pn=Math.random(),n=Math.floor(dc*8*sr),lo=big?.25+Math.random()*.2:.5+Math.random()*.4,q=Array.from({length:n},()=>Math.random()*2-1);
      for(let c=0;c<2;c++){const d=b.getChannelData(c),g=a*(c?.4+.6*pn:1-.6*pn);let y=0,z=0;for(let i=0;i<n;i++){y+=(q[i]-y)*lo;z+=(y-z)*.06;d[(p+i)%N]+=g*Math.exp(-i/sr/dc)*Math.min(1,(i+1)/3)*(y-z)*1.7}}}return b},
    lp_=(b,g)=>{const s=A.createBufferSource();s.buffer=b;s.loop=true;s.connect(g);g.connect(AU.master);s.start();return s};
  S.d1=G_();S.d2=G_();S.s1=lp_(drop(20,7.3),S.d1);S.s2=lp_(drop(95,5.9),S.d2);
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
  if(!live){for(const g of[S.rg,S.snd,S.d1,S.d2,S.wp])st(g.gain,0,.06);passMotor(S.on,null,0,0,false,t);passMotor(S.ov,null,0,0,false,t);TNS.p=null;return;}
  const v=Math.abs(G.v),k=v*3.6,[f,sh]=tunF(G.pos),sp=clamp(k/110,0,1.2),p0=TNS.p,jump=p0==null||Math.abs(G.pos-p0)>60;TNS.p=G.pos;S.dbg=[f,sh];
  // 隔音：每一種車都是關著窗的駕駛室。[低通 Hz, 高頻衰減 dB, 音量]
  {const T=G.T,q=EXT>4?(G.doors?[4200,-4,.95]:[1550,-8,.86])/* 坐在車內：關著門窗，跟駕駛室一樣悶，開門才透進來 */:EXT?[15000,0,1]:T.ge||T.de||T.diesel?[1700,-7,.86]:/^(express|puyuma|taroko)$/.test(T.id)?[1250,-10,.74]:[1450,-9,.8];st(S.il.frequency,q[0],.1);st(S.ih.gain,q[1],.1);st(S.ig.gain,q[2],.1);}
  // 走行音：洞裡變大、變悶，沒有風切
  const w=f*sh;st(S.rg.gain,Math.pow(sp,1.15)*(.17+.24*w),.09);S.r2.frequency.setTargetAtTime(170+k*.95,t,.1);S.r1.frequency.setTargetAtTime(110+k*.5,t,.1);S.l1.frequency.setTargetAtTime(Math.max(.2,v/10.2),t,.15);S.l2.frequency.setTargetAtTime(Math.max(.13,v/6.7),t,.15);
  st(AU.ng.gain,Math.min(1,k/90)*.15*(1-.45*w),.09);AU.nf.frequency.setTargetAtTime(230+k*4.6-w*k*1.6,t,.1);
  st(S.snd.gain,(f>.02?.3+.7*f:0)*(sh>.5?.5*sh:.15),f>.02?.05:.09);
  // 雨打玻璃、雨刷
  {const c_=covAt(),cv=(c_[0]+c_[1]+c_[2])/3,R=!EXT&&G.rainBase>0&&f<.02&&!(FL[segOfZ(G.pos)]&F_TUN)?G.rain*(1-cv):0,q=.6+.4*Math.min(1,k/80);S.gl=R;st(S.d1.gain,R>.02?(.5+.4*R)*q*Math.min(1,R*4):0,.04);st(S.d2.gain,Math.max(0,R-.2)*.85*q,.04);st(S.rx.gain,.45*(1-cv)*(f>.02?0:1),.05);S.s1.playbackRate.setTargetAtTime(1+k*.0009,t,.3);
   const p=G.wipP||0,dp=Math.abs(p-(S.p0||0));S.p0=p;S.wv=(S.wv||0)*.7+.3*Math.min(1,dp*22);st(S.wp.gain,EXT?0:S.wv*(S.gl>.02?.035:.015),.03);S.wb.frequency.setTargetAtTime(950+500*p,t,.05);}
  // 洞口：只留很輕的一下悶聲
  if(!jump&&k>25){const e=TNS.f<.5&&f>=.5;if(e){const q=clamp((k-20)/90,.08,1)*sh,n=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();n.buffer=AU.buf;b.type='lowpass';b.frequency.value=170;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.3*q,t+.06);g.gain.exponentialRampToValueAtTime(.001,t+.55);n.connect(b);b.connect(g);g.connect(AU.xb);n.start(t,Math.random());n.stop(t+.6);S.ev=(S.ev||0)+1}}TNS.f=f;
  // 會車、被追越
  const seg=(a,b)=>a<=0&&b>=0?0:a>0?a:b,O=G.onc,Q=G.ovt,ln=o=>o.len||o.cars*20;S.on.sd=.5;S.ov.sd=.5;
  {const a=O?O.z-G.pos:0,b=O?a+ln(O):0,ds=O?seg(a,b):999;S.g1=passMotor(S.on,O,ds,O?(O.v||0)+v:0,!!O&&Math.abs(ds)<420,t);}
  {const a=Q?Q.z-G.pos:0,b=Q?a+ln(Q):0,ds=Q?seg(a,b):999;S.g2=passMotor(S.ov,Q,ds,Q?v-(Q.v||0):0,!!Q&&Math.abs(ds)<420,t);}}

// ===== 擋風玻璃水膜：一格一格記錄哪裡有水，雨刷刷過歸零，再慢慢積回來 =====
const GF={W:192,H:108,a:null,b:null,n:null,on:0};GF.a=new Float32Array(GF.W*GF.H);GF.b=new Uint8Array(GF.W*GF.H);GF.n=new Float32Array(GF.W*GF.H).map(()=>.55+Math.random()*.9);
// 頭頂有沒有東西擋雨（路橋、跨線站房、月台雨棚…）：離線從 3D 模型量好的區段表，左／中／右三格
let CVC=null;function covAt(){if(!G||!R3.on||!window.W3||!W3.sOf)return[0,0,0];if(CVC&&CVC.p===G.pos&&CVC.g===R3.map)return CVC.v;const M=R3.map,L=COV[M.k],S=W3.sOf(M.p2t(G.pos));let a=0,b=L.length/3;while(a<b){const m=(a+b)>>1;L[m*3+1]<S*2?a=m+1:b=m}const h=a<L.length/3&&L[a*3]<=S*2?L[a*3+2]:0,v=[h&1,h>>1&1,h>>2&1];CVC={p:G.pos,g:M,v};return v}
function gfStep(dt,rk,kmh,cv=[0,0,0]){if(GF.g!==G){GF.g=G;GF.a.fill(0)}GF.t=(GF.t||0)+dt;if((GF.c=((GF.c||0)+1)%3)&&GF.t<.12)return;dt=GF.t;GF.t=0;const a=GF.a,mx=rk>0?Math.min(1,.5+.55*rk):0,up=rk*(.2+kmh*.0052)*dt,dn=(.03+kmh*.0009)*dt;let m=0;const op=Array.from({length:GF.W},(_,x)=>{const u=x/GF.W*3-.5,i=Math.max(0,Math.min(1,Math.floor(u))),f=clamp(u-i,0,1);return 1-(cv[i]*(1-f)+cv[i+1]*f)});for(let i=0;i<a.length;i++){let v=a[i];const o_=op[i%GF.W];if(o_<.02){v=Math.max(0,v-dn*.5*GF.n[i])}else if(v<mx)v=Math.min(mx,v+up*o_*GF.n[i]);else v=Math.max(mx,v-dn*GF.n[i]);a[i]=v;if(v>m)m=v;GF.b[i]=v*255}GF.on=m;}
function gfWipe(w,lo,hi,vw,vh,turn){if(!GF.on)return;const{W,H,a}=GF,x0=Math.max(0,Math.floor((w.px-w.len)/vw*W)),x1=Math.min(W-1,Math.ceil((w.px+w.len)/vw*W)),y0=Math.max(0,Math.floor((w.py-w.len)/vh*H)),y1=Math.min(H-1,Math.ceil(w.py/vh*H));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const dx=(x+.5)/W*vw-w.px,dy=(y+.5)/H*vh-w.py,r=Math.hypot(dx,dy);if(r>w.len||r<w.len*.1)continue;const q=Math.atan2(dy,dx);if(q<lo||q>hi)continue;a[y*W+x]=turn&&(q-lo<.05||hi-q<.05)?.8:.0;}}
