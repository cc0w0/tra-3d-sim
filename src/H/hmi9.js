
// ----- EMU900 車廂空調面板（Kinco 人機介面）：位置、顏色照 C11201844 圖 5-3～5-5 量。坐在車內點牆上的面板，或按右邊的「空調」鈕 -----
const hvS9=(S,c)=>TCX.T.emu900.hv(S,c),carP9=(S,c)=>TCX.T.emu900.cp(S,c);
const HM={pg:'0',lv:1,go:'',pw:0};
const hmC=()=>{if(!G||!R3.on||EXT<5||G.resultShown||cabKey()!=='emu900'||!window.W3||!W3.hmCar)return -1;return W3.hmCar();};
const hmOpen=c=>{if(c<0||!TCX.T.emu900)return;HM.pg='0';HM.lv=1;HM.go='';TCX.hm=c;tcxZoom(true);};
// 每台空調機兩個壓縮機：全冷兩個都轉、半冷一個、通風不轉
const HMM={OFF:['OFF',0],停電:['OFF',0],緊急:['Emergency',0],排煙:['Smoke',0],全冷:['FullCool',2],半冷:['HalfCool',1],通風:['Vent',0],全熱:['FullHeat',0]};
const hmD=c=>{const S=tcxS(),m=HMM[hvS9(S,c)[0]],hum=(G.rain||0)>.2&&m[1]<1;return{S,m:m[0],n:m[1],pw:carP9(S,c),hum,co:(Math.round(85+4*Math.sin(G.clock/300+c)-(G.doors?12:0))*10).toFixed(1),t:S.tc[c],s:S.ts9[c]};};
const HMQ='#84f2ee',HMO='#f4a64e',HMW='#fcfcfc';
// 點陣等寬字：cw＝一個字的寬
const hmT=(s,x,y,z,col=HMW,al='left',cw=6.75,w=600)=>{s=String(s);ctx.save();ctx.translate(x,y);ctx.scale(cw/(z*.6),1);ctx.font=w+' '+z+'px "DejaVu Sans Mono",Menlo,Consolas,"Courier New",monospace';ctx.textAlign=al;ctx.textBaseline='middle';ctx.fillStyle=col;ctx.fillText(s,0,0);ctx.restore();};
const hmF=(s,x,y,f,col,al='left')=>{ctx.font=f;ctx.textAlign=al;ctx.textBaseline='middle';ctx.fillStyle=col;ctx.fillText(s,x,y);};
const HMS='"Noto Serif TC","Songti TC",PMingLiU,"Noto Serif CJK TC",serif',HMA='Arial,"Liberation Sans",sans-serif';
const hmLed=(x,y,on,ring=1,r=9)=>{ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=on?'#36df25':'#dfe4f6';ctx.fill();if(ring){ctx.strokeStyle='#2f9a34';ctx.lineWidth=1.2;ctx.stroke();}};
const hmBx=(x,y,w,h,t,z=12,cw)=>{tcRect(x,y,w,h,'#000',HMW,1.2);hmT(t,x+w/2,y+h/2+.5,z,HMW,'center',cw);};
const hmLock=(x,y)=>{ctx.strokeStyle='#b9ada0';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x+8,y+26);ctx.lineTo(x+8,y+11);ctx.arc(x+16,y+11,8,3.14,6.28);ctx.lineTo(x+24,y+26);ctx.stroke();const g=ctx.createLinearGradient(x,0,x+30,0);g.addColorStop(0,'#7d4638');g.addColorStop(.35,'#c98a72');g.addColorStop(1,'#5f3328');ctx.fillStyle=g;ctx.fillRect(x,y+25,30,25);
  ctx.strokeStyle='#1583f2';ctx.lineCap='round';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x+36,y+28);ctx.lineTo(x+17,y+45);ctx.stroke();ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x+22,y+41);ctx.lineTo(x+27,y+46);ctx.stroke();ctx.lineCap='butt';ctx.fillStyle='#1583f2';ctx.beginPath();ctx.arc(x+41,y+23,9,0,7);ctx.fill();ctx.fillStyle='#000';ctx.beginPath();ctx.arc(x+44,y+20,2.4,0,7);ctx.fill();};
// 預設畫面（405×229），車內牆上那塊也用這個
function hmHome(c){const d=hmD(c);ctx.fillStyle='#000';ctx.fillRect(0,0,405,239);
  ['三相電源','1#機組壓縮機1運轉','1#機組壓縮機2運轉','2#機組壓縮機1運轉','2#機組壓縮機2運轉','濕度','二氧化碳','室內溫度','室內設定溫度'].forEach((t,i)=>{const y=18.6+i*23.8;hmF(t,56,y,'600 19px '+HMS,HMQ);if(i<5)hmLed(244,y,i?d.n>(i-1)%2:d.pw,1,11);else{tcRect(233,y-10,70,22,'#000',HMW,1.2);hmF([d.hum?'>60%':'<=60%',d.co,d.t.toFixed(1),d.s.toFixed(1)][i-5],235,y+2,'700 17px '+HMA,HMW);if(i>5)i===6?hmF('ppm',305,y+1,'400 21px '+HMA,HMW):hmF('℃',308,y+3,'400 17px '+HMS,'#d8d8d8');}});
  hmLock(355,178);}
// 牆上那塊用：有變才重畫
const hmKey=c=>{const d=hmD(c);return[c,d.pw,d.n,d.hum,d.co,d.t.toFixed(1),d.s].join();};
const hmWall=(g,c,w,h)=>{const o=ctx;ctx=g;ctx.save();ctx.scale(w/405,h/229);try{hmHome(c);}finally{ctx.restore();ctx=o;}};
const HMT=[['1','Main Mode',0,75,37],['2','Unit1',75,75,111],['3','Unit2',150,65,181],['4','Temperature',215,82,254],['5','Alarm',297,51,322],['6','TCMS',348,57,377]];
const hmG=(x,y,w,h)=>{const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#6e6e6e');g.addColorStop(.42,'#1c1c1c');g.addColorStop(.6,'#1a1a1a');g.addColorStop(1,'#4a4a4a');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);};
const hmX=(x,y,w,h)=>{tcRect(x,y,w,h,'#7b7b7b','#a8a8a8',1.5);tcLine([[x+w*.28,y+h*.28],[x+w*.72,y+h*.72]],'#fff',3.6);tcLine([[x+w*.72,y+h*.28],[x+w*.28,y+h*.72]],'#fff',3.6);};
function hmDraw(){const c=TCX.hm,A=117,B=67,H=(id,x,y,w,h,f)=>tcHitB(id,A+x,B+y,w,h,f),t=hmT,EN=y=>{tcRect(355,y,50,24,'#000',HMW,1.2);t('ENGLISH',380,y+12.5,12,HMW,'center',6.5);};
  ctx.fillStyle='#575a5c';ctx.fillRect(0,0,640,372);tcRect(0,0,640,372,null,'#1e1a1c',5);tcRect(105,64,430,254,'#1e1a1c');
  [['PWR','#ffc000',484],['CPU','#70f000',531],['COM','#f80000',573]].forEach(([n,f,x],i)=>{ctx.beginPath();ctx.arc(x,32,6,0,7);ctx.fillStyle=f;ctx.fill();hmF(n,x,50,(i===1?'italic ':'')+'700 11px '+HMS,HMW,'center');});hmF('Kinco',328,344,'900 28px "Arial Black",'+HMA,HMW,'center');
  ctx.save();ctx.translate(A,B);ctx.beginPath();ctx.rect(0,0,405,239);ctx.clip();const d=hmD(c),S=d.S;ctx.fillStyle='#000';ctx.fillRect(0,0,405,239);
  if(HM.go){for(const[y,u]of[[64,''],[106,'ppm'],[147,'℃'],[189,'℃']]){tcRect(233,y-11,69,22,null,HMW,1.2);if(u)u==='ppm'?t(u,314,y,21,HMW,'left',14,400):hmF(u,307,y+1,'400 20px '+HMS,'#d8d8d8');}t('Internal Temp',55,189,22,HMQ,'left',13.1,400);t(d.t.toFixed(1),235,190,21,HMW,'left',13,400);EN(2);hmLock(355,185);
    ctx.fillStyle='#c0c0c0';ctx.fillRect(0,0,294,174);ctx.fillStyle='#0042c8';ctx.fillRect(3,2,250,24);t('User Rights Login',134,14,13,HMW,'center',6.8);const K='#101010',f=(y,h)=>{ctx.fillStyle='#fcfcfc';ctx.fillRect(79,y,140,h);tcLine([[79,y+h],[79,y],[219,y]],'#6a6a6a',1);};t('USER:',61,43,12,K,'right',6.6);f(30,23);t(HM.go==='1'?'usr':'merak',84,42,12,K);t('Password:',75,72,12,K,'right',6.6);f(61,21);t(HM.pw?'***********':'',149,73,12,K,'center');t('Login',90,103,12,K,'center');hmX(263,2,31,31);
    H('pw',74,56,150,32,()=>{HM.pw=1;});H('li',60,90,90,30,()=>{HM.pw=1;const g=HM.go;HM.go='';HM.lv=g==='1'?2:3;HM.pg=g;});H('lx',258,0,40,38,()=>{HM.go='';if(HM.lv<2)HM.pg='0';});}
  else if(HM.pg==='0'){hmHome(c);H('lk',345,170,60,69,()=>{HM.go='1';HM.pw=0;});}
  else{const cl=()=>{hmX(380,0,25,27);H('x',368,0,37,36,()=>{HM.pg='0';HM.lv=1;});};
    // 在面板上按過的算本地控制；之後 TCMS 又改過就算 TCMS
    const lk=()=>[S.ac[c],S.hm[c],S.ts9[c]].join(),L=S.hl||(S.hl={}),lo=L[c]===lk(),set=f=>()=>{f();L[c]=lk();},Y='#f0f000';
    if(HM.pg==='1'){t('Car Num:',6,19,12);hmBx(60,9,34,18,['ED','EM','EP','EM','EM','EP','EM','EP','EM','ED'][c]);t('APP Version:00.00',109,19,12);t('HMI Version:1.2',256,19,12);cl();t('Control Mode',5,51,12);hmBx(90,40,91,18,lo?'Local Contrl':'TCMS Contrl');t('Actual Mode',207,51,12);hmBx(287,40,101,18,d.m);t('Internal Temp',5,79,12);hmBx(122,68,53,19,d.t.toFixed(1));t('SetTemp',207,79,12);hmBx(287,68,42,19,d.s.toFixed(1));t('HMI Control Mode',121,103,12,HMW,'center');t('HMI Set Point',322,103,12,HMW,'center');
      hmG(2,114,77,80);hmG(85,117,152,35);hmG(85,158,152,36);t('OFF',41,154,12,S.ac[c]?HMW:Y,'center');H('o',2,114,77,80,set(()=>{S.ac[c]=S.ac[c]?0:1;}));for(const[id,s,x,y,k]of[['v','Vent',122,134,3],['h','HalfCool',198,134,2],['f','FullCool',122,176,1],['w','FullHeat',198,176,4]]){t(s,x,y,12,S.ac[c]&&S.hm[c]===k?Y:HMW,'center');H(id,x-37,y-19,75,38,set(()=>{S.ac[c]=1;S.hm[c]=S.hm[c]===k?0:k;}));}
      tcRect(261,147,68,30,'#000',HMW,1.2);t(d.s.toFixed(1),295,163,21,HMW,'center',13.4,700);tcRect(332,130,66,67,'#c0c0c0');
      for(const[id,y,k]of[['u',134,1],['n',165,-1]]){tcRect(339,y,52,27,'#c0c0c0');tcLine([[339,y+27],[339,y],[391,y]],'#fff',2);tcLine([[391,y],[391,y+27],[339,y+27]],'#5a5a5a',2);ctx.fillStyle='#808080';ctx.strokeStyle='#4a4a4a';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(365,y+(k>0?5:22));ctx.lineTo(380,y+(k>0?21:6));ctx.lineTo(350,y+(k>0?21:6));ctx.closePath();ctx.fill();ctx.stroke();H(id,332,k>0?126:164,70,36,set(()=>{S.ts9[c]=clamp(S.ts9[c]+k,20,28);}));}}
    else if(HM.pg==='2'||HM.pg==='3'){const em=d.m==='Emergency',fan=d.m!=='OFF'&&!em,R=(s,x,y,l,on,o)=>{t(s,x,y,12,o?HMO:HMQ);hmLed(l,y-1,on,!o);};t('ACD&Emergency',158,25,12,HMW,'center');R('ACD',8,53,121,d.pw);R('Emerg Inverter On',156,53,288,em,1);R('Humidity Switch',10,77,121,d.hum);R('Inverter FB',156,77,288,em);t('Supply Fan Motors',172,109,12,HMW,'center');R('CB OK',8,134,121,true);R('Fan Motor On',8,165,121,fan,1);R('Supply Fan Emerg On',190,165,337,em,1);R('Contactor FB',8,189,121,fan);R('Contactor FB',192,189,303,em);EN(1);hmG(355,100,50,34);t('DOWN',381,117,12,HMW,'center');t('Page 1/5',365,138,12,HMW,'center');}
    else{cl();const T=HM.pg==='4'?[['Return Air Temp',d.t.toFixed(1)],['Fresh Air Temp',S.out.toFixed(1)],['Supply Air Temp','--'],['Set point',d.s.toFixed(1)]]:HM.pg==='5'?(d.pw?[['No alarm','']]:[['3P-AC 440V','OFF']]):[['Operation mode',S.hm[c]||!S.ac[c]?d.m:'Auto'],['Target temp',d.s.toFixed(1)],['Smoke mode',S.smk?Math.ceil(S.smk)+' s':'OFF']];T.forEach(([a,b],i)=>{t(a,30,56+i*32,12,HMQ);if(b)hmBx(190,46+i*32,90,20,b);});}
    ctx.fillStyle='#000';ctx.fillRect(0,203,405,36);HMT.forEach(([p,s,x,w,m])=>{const on=HM.pg===p,g=ctx.createLinearGradient(0,on?226:203,0,on?239:219);if(on){g.addColorStop(0,'#000');g.addColorStop(1,'#d4d4d4');}else{g.addColorStop(0,'#f2f2dc');g.addColorStop(.35,'#a8a890');g.addColorStop(1,'#000');}ctx.fillStyle=g;ctx.fillRect(x,on?226:203,w,on?13:16);t(s,m,221,12,on?Y:HMW,'center');H('t'+p,x,196,w,43,()=>{if((p==='2'||p==='3')&&HM.lv<3){HM.go=p;HM.pw=0;}else HM.pg=p;});});}
  ctx.restore();}
// ----- 空笛：按住就響，往上滑高音、往下滑低音、中間兩支一起，放開就停 -----
const hornP=()=>cabKey()==='emu900'?[370,660]:[440,554];// EMU900 兩支汽笛 370、660 Hz（C11200934 第 40 頁）；其他車沿用原本的音
const HN={v:null,z:0,el:null};
function hornOn(){audioInit();const A=AU.ctx;if(!A||!soundOn)return;hornOff();const t=A.currentTime,g=A.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.3,t+.025);g.connect(AU.master);
  const ws=A.createWaveShaper(),c=new Float32Array(1024);for(let k=0;k<1024;k++)c[k]=Math.tanh((k/1023*2-1)*3.2)/Math.tanh(3.2);ws.curve=c;const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;lp.Q.value=.8;const pk=A.createBiquadFilter();pk.type='peaking';pk.frequency.value=1500;pk.Q.value=1;pk.gain.value=6;const pre=A.createGain();pre.gain.value=.55;pre.connect(ws);ws.connect(pk);pk.connect(lp);lp.connect(g);
  const os=[],vg=hornP().map(fr=>{const v=A.createGain();v.gain.value=1;v.connect(pre);for(const[ty,k]of[['sawtooth',.5],['square',.12]]){const o=A.createOscillator(),og=A.createGain();o.type=ty;o.frequency.setValueAtTime(fr*.95,t);o.frequency.exponentialRampToValueAtTime(fr,t+.04);og.gain.value=k;o.connect(og);og.connect(v);o.start(t);os.push(o);}return v;});
  if(AU.buf){const n=A.createBufferSource(),bp=A.createBiquadFilter(),ng=A.createGain();n.buffer=AU.buf;n.loop=true;bp.type='bandpass';bp.frequency.value=2200;bp.Q.value=.8;ng.gain.setValueAtTime(.06,t);ng.gain.linearRampToValueAtTime(.012,t+.08);n.connect(bp);bp.connect(ng);ng.connect(g);n.start(t,Math.random());os.push(n);}
  HN.v={g,os,vg,t};HN.z=0;}
function hornZ(z){if(HN.z===z)return;HN.z=z;const V=HN.v;if(V){const t=AU.ctx.currentTime;V.vg[0].gain.setTargetAtTime(z>0?0:1,t,.02);V.vg[1].gain.setTargetAtTime(z<0?0:1,t,.02);}hornBar();}
function hornOff(){const V=HN.v;if(!V)return;HN.v=null;const t=Math.max(AU.ctx.currentTime,V.t+.22);V.g.gain.setValueAtTime(.3,t);V.g.gain.linearRampToValueAtTime(0,t+.09);for(const o of V.os)o.stop(t+.12);V.os[0].onended=()=>V.g.disconnect();}
function hornBar(){if(HN.el)[...HN.el.children].forEach((e,i)=>{const on=HN.z===1-i;e.style.background=on?'#ffb300':'transparent';e.style.color=on?'#111':'#e8edf3';});}
function hornInit(){const b=$('bHorn');b.style.touchAction='none';let y0=null,id=null;const end=()=>{if(y0==null)return;y0=null;hornOff();HN.el.style.display='none';b.classList.remove('on');};
  b.addEventListener('pointerdown',e=>{if(y0!=null||e.button>0)return;e.preventDefault();y0=e.clientY;id=e.pointerId;try{b.setPointerCapture(id);}catch(_){}
    if(!HN.el){const d=document.createElement('div');d.id='hnS';d.style.cssText='position:fixed;z-index:9;width:62px;height:150px;display:none;flex-direction:column;background:#10151ce8;border:1px solid #54616f;border-radius:12px;overflow:hidden;pointer-events:none;font:700 14px system-ui,sans-serif';d.innerHTML=['高音','兩音','低音'].map(s=>'<div style="flex:1;display:flex;align-items:center;justify-content:center">'+s+'</div>').join('');document.body.appendChild(d);HN.el=d;}
    const r=b.getBoundingClientRect(),s=HN.el.style;s.display='flex';s.left=Math.max(6,r.left-72)+'px';s.top=clamp(e.clientY-75,6,innerHeight-156)+'px';hornOn();HN.z=0;hornBar();b.classList.add('on');xevHorn();});
  b.addEventListener('pointermove',e=>{if(y0==null||e.pointerId!==id)return;const d=y0-e.clientY;hornZ(d>25?1:d<-25?-1:0);});
  for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,e=>{if(e.pointerId===id)end();});addEventListener('blur',end);document.addEventListener('visibilitychange',()=>{if(document.hidden)end();});
  // 鍵盤操作按鈕（沒有手指位置）照舊響一聲
  b.addEventListener('click',e=>{if(e.detail===0){horn();xevHorn();}});}
