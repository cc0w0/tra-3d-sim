// EMU3000 TCMS。版面、字、顏色照《城際電聯車600輛購案 出國專業訓練第2梯次》（C11300348）圖 123～128：
// 一般、運轉、故障列表、SIV 轉供、馬達隔離、檢修選項選單。座標就是原圖像素（970×611）。
// SIV 440 V／60 Hz、電池 110 V 見同報告表 7（圖上的 50 Hz 是範例值）。
// 馬達電流用同報告圖 68 的電流曲線（四顆合計，部分出力時按比例縮小是推定）。
// 推定：車門開啟用黃色、動力格橘＝力行／藍＝電軔、手動轉供後接觸器的顏色。
// 故障只列遊戲真的發生的事，代碼不編；報告沒有的頁不畫。
{
 const W=970,H=611,F='#eef2f6',GR='#a9b0b9',LN='#8d949e',BL='#27a9ee',RD='#e3151b',OR='#f0924a',YE='#ffe63b',GN='#0f6b34',SEL='#7fb0f8',CK='#0b0d14';
 const EP=[3,7,10],EM=[2,4,6,8,9,11],AC=[1,5,12],PB=[1,3,5,7,10,12],TY=['ED1','EM1','EP1','EM2','ET1','EM3','EP2','EM4','EM5','EP3','EM6','ED2'],CX=c=>199.5+60.45*(c-1);
 const X=(t,x,y,s,c=F,al='left',o={})=>tcTx(t,x,y,s,c,al,Object.assign({k:1,w:500},o)),N=(t,x,y,s,c=F,al='left',o={})=>X(t,x,y,s,c,al,Object.assign({m:1,k:1.06},o));
 const hit=(id,x,y,w,h,fn)=>tcHitB(id,x*640/W,y*480/H,w*640/W,h*480/H,fn);
 const lin=(x,y,h,a,b)=>{const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g};
 const dot=(x,y,r,f,o='#fff')=>{ctx.beginPath();ctx.arc(x,y,r,0,6.2832);if(f){ctx.fillStyle=f;ctx.fill()}if(o){ctx.strokeStyle=o;ctx.lineWidth=1.6;ctx.stroke()}};
 // 深藍立體鍵；on＝亮藍黑字；off＝不能按
 function key(id,x,y,w,h,s,o={},fn){
  const on=o.on||tcOn(id),green=o.green;
  ctx.fillStyle=o.off?'#0c1030':on?lin(x,y,h,'#a9cbff','#6ea3f4'):green?lin(x,y,h,'#1b8a46','#0a5a29'):lin(x,y,h,'#2c5590','#132a55');ctx.fillRect(x,y,w,h);
  if(!o.off)tcRect(x,y,w,h,null,on?'#fff':green?'#5fd08a':'#7f9fcb',1.6);
  const c=o.off?'#6d7480':on?'#05070c':F;
  if(s)String(s).split('\n').forEach((t,i,a)=>X(t,x+w/2,y+h/2+(i-(a.length-1)/2)*18,o.s||17.5,c,'center',{mw:w-6}));
  if(fn&&!o.off)hit(id,x,y,w,h,fn);
 }
 // 一輛四顆馬達的電流合計（A）：報告圖 68 藍線，低速取 W1（空車）
 const MI=[[0,717],[57,717],[60,711],[66,700],[75,712],[82,641],[94,555],[109,476],[123,422],[137,382],[151,352]],mI=v=>tabAt(MI,Math.min(150,v));
 const kmh=()=>Math.abs(G.v)*3.6,front=()=>R3.k==='S'?1:12,live=()=>!G.neut&&!G.stop30&&!(G.boot&&G.shunt&&!G.boot.vcb),eb=()=>G.atp||G.ebOn||G.notch===-9;
 // 每節軔缸（kg/cm² → bar）；遊戲的第 0 節是車頭
 const bc=c=>{const a=G.air&&G.air.bc,i=front()===1?c-1:12-c,n=a?a.length:0;return Math.max(0,(n?a[Math.min(n-1,Math.round(i*(n-1)/11))]:G.bcAvg||0)*.980665)};
 const isoN=(S,c)=>[1,2,3,4].filter(m=>S.iso[c+'_'+m]).length;
 const pow=()=>live()?G.tr*(G.pf??1):0,reg=()=>live()&&!eb()&&kmh()>5?Math.min(1,(G.electricBrake||0)/G.T.brk):0;
 const note=(S,t)=>{S.nt=t;S.nt0=performance.now()};
 const names=()=>{
  const {current,nx,st,j,end}=displayCalls();
  return [current,j>=0&&st[j+1]||nx?.st.n||end,end];
 };
 let ptn=null;
 function grid(){// 螢幕底紋：8 點一格的細格
  if(!ptn){const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d');g.fillStyle='rgba(150,180,205,.13)';g.fillRect(0,0,16,3);g.fillRect(0,0,3,16);g.fillStyle='rgba(0,0,0,.16)';g.fillRect(8,8,5,5);ptn=c}
  ctx.fillStyle=ctx.createPattern(ptn,'repeat');ctx.fillRect(0,0,W,H);
 }
 function head(S,title){
  ctx.fillStyle='#3d4c59';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#0a0d12';ctx.fillRect(20,0,688,68);
  ctx.fillStyle=lin(0,100,480,'#07080c','#2b3556');ctx.fillRect(14,100,942,505);
  ctx.fillStyle=lin(0,74,30,'#2a4c6c','#12202f');ctx.fillRect(14,74,942,30);
  grid();
  const[a,b,z]=names();
  X('終點站',19,19,18);X(z,69,45,24,F,'center',{w:800,mw:92});
  tcLine([[136,0],[136,66]],'#cfd5da',2);dot(136,21,4.5,CK,'#cfd5da');dot(136,52,4.5,CK,'#cfd5da');
  ctx.fillStyle='#3d9df0';ctx.beginPath();ctx.moveTo(133,28);ctx.lineTo(139,28);ctx.lineTo(139,36);ctx.lineTo(144,36);ctx.lineTo(136,45);ctx.lineTo(128,36);ctx.lineTo(133,36);ctx.fill();
  X(a,153,24,18,F,'left',{mw:76});X(b,153,52,18,F,'left',{mw:76});
  for(const x of[236,340,481,596])tcLine([[x,8],[x,62]],'#9aa3ab',1.5);
  const d=new Date(),p=v=>String(v).padStart(2,'0'),t=((G.clock%86400)+86400)%86400|0;
  X('車次',242,19,18);N(G.cfg&&G.cfg.svc||'----',242,46,25);
  X('里程',346,19,18);N(Math.max(0,Math.abs(G.pos-G.sched[0].st.pos)/1000).toFixed(2)+'km',470,46,25,F,'right');
  N(d.getFullYear()+'/'+p(d.getMonth()+1)+'/'+p(d.getDate()),487,18,17.5);N(p(t/3600|0)+':'+p((t/60|0)%60)+':'+p(t%60),487,47,25);
  X('速度',602,19,18);N(Math.round(kmh())+'km/h',602,46,25);
  // 故障鍵：有還沒確認的就亮紅；S 鍵用途不明，保持熄滅
  const un=tcAct(S).length>0,on=un||S.log.some(e=>e.on&&!e.ak);
  ctx.fillStyle=S.pg==='fault'&&on?'#ff9d9d':on?RD:'#0c1030';ctx.fillRect(836,13,53,53);if(on)tcRect(836,13,53,53,null,'#ffd6d6',1.6);
  oct(849,39,9,on?'#c00':'#777d86');tri(873,40,10,on?YE:'#777d86',on);hit('fault',836,13,53,53,()=>tcGo('fault'));
  ctx.fillStyle='#0c1030';ctx.fillRect(896,13,53,53);dot(922,39,12,'#777d86',null);N('S',922,40,18,'#0c1030','center',{w:800});
  X(title,25,89,17);
 }
 const oct=(x,y,r,c)=>{ctx.beginPath();for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;ctx[i?'lineTo':'moveTo'](x+r*Math.cos(a)*1.08,y+r*Math.sin(a)*1.08)}ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='#e9e9e9';ctx.lineWidth=1.3;ctx.stroke();N('!',x,y+.5,r*1.6,'#fff','center',{w:800})};
 const tri=(x,y,r,c)=>{ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r,y+r*.75);ctx.lineTo(x-r,y+r*.75);ctx.closePath();ctx.fillStyle=c;ctx.fill();N('!',x,y+1.5,r*1.45,'#15161a','center',{w:800})};
 function train(S){
  const op=e3Open(),sd=e8Dr(),me=front(),L=String(e3Mine()).padStart(2,'0');
  // 前進方向和司機員所在車
  const ax=me===1?153:912,ds=me===1?1:-1;ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(ax-13*ds,124);ctx.lineTo(ax,113);ctx.lineTo(ax,119);ctx.lineTo(ax+12*ds,119);ctx.lineTo(ax+12*ds,129);ctx.lineTo(ax,129);ctx.lineTo(ax,135);ctx.fill();
  const px=me===1?178:887;dot(px,116,4.5,'#fff',null);ctx.fillRect(px-7,121,14,7);
  ctx.fillStyle=SEL;ctx.fillRect(CX(me)-30,130,61,19);
  for(const c of EP)N(c===10?'<':'>',CX(c),124,23,F,'center',{k:.9});
  // 車體
  ctx.beginPath();ctx.moveTo(158,152);ctx.lineTo(908,152);ctx.quadraticCurveTo(926,160,926,180);ctx.quadraticCurveTo(926,200,908,208);ctx.lineTo(158,208);ctx.quadraticCurveTo(140,200,140,180);ctx.quadraticCurveTo(140,160,158,152);ctx.fillStyle='#1a2338';ctx.fill();ctx.strokeStyle='#97a3b2';ctx.lineWidth=1.6;ctx.stroke();
  for(let i=0;i<=12;i++){const x=i===0?158:i===12?896:169.3+60.45*i;tcLine([[x,152],[x,208]],'#8a95a4',1.4)}
  const sq=(x,y,c=BL)=>tcRect(x-5,y-6,11,13,c,'#d6e6f2',1.2);
  for(let c=1;c<=12;c++){
   const x=CX(c);N(c,x+(c===me?0:0),140,18,c===me?'#0a1424':F,'center');
   N(TY[c-1].slice(0,2)+'3'+L+TY[c-1][2],x,180,15,F,'center',{mw:55});
   for(const e of[1,-1]){const o=op>0&&sd===e,y=(e>0)===(me===1)?201:158;for(const j of[-16,18])sq(x+j,y,o?YE:BL)}
   dot(x+1,195,5.6,CK);for(const j of[-15.5,15.5])dot(x+j+(c===12?-5:0)+(c===1?-6:0),213,5.6,CK);
  }
  for(const x of[149,914]){sq(x,159);sq(x,201)}sq(170,180);sq(894,180);
 }
 const TB=[['siv','SIV轉供',279,90],['iso','馬達隔離',375,91],['gen','一般畫面',472,91],['run','運轉畫面',569,92]];
 function bar(S,menu){
  ctx.fillStyle='rgba(120,140,155,.33)';ctx.beginPath();ctx.moveTo(0,525);ctx.lineTo(668,525);ctx.quadraticCurveTo(680,527,684,545);ctx.lineTo(700,598);ctx.lineTo(0,598);ctx.fill();
  key('menu',12,535,56,56,'',{on:menu},()=>menu?tcBack():tcGo('menu'));tcLine([[28,570],[40,557],[52,570]],menu?'#05070c':'#fff',7);
  tcLine([[78,536],[78,592]],'#06080b',4);
  key('lum',86,535,54,56,'',{},()=>{S.lu=S.lu%4+1});dot(113,558,6,'#fff',null);for(let i=0;i<8;i++){const a=i*Math.PI/4;tcLine([[113+9*Math.cos(a),558+9*Math.sin(a)],[113+13*Math.cos(a),558+13*Math.sin(a)]],'#fff',2)}for(let i=0;i<4;i++)tcRect(91+i*9.5,580,8,6,i<S.lu?'#fff':'#33415f');
  key('vol',145,535,54,56,'',{},()=>{S.vo=(S.vo+1)%5});ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(159,553);ctx.lineTo(164,553);ctx.lineTo(171,547);ctx.lineTo(171,571);ctx.lineTo(164,565);ctx.lineTo(159,565);ctx.fill();for(const r of[8,13]){ctx.beginPath();ctx.arc(171,559,r,-.8,.8);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()}for(let i=0;i<4;i++)tcRect(150+i*9.5,580,8,6,i<S.vo?'#fff':'#33415f');
  key('help',208,535,55,56,'',{off:['fault','iso','menu'].includes(S.pg)},()=>note(S,'說明頁沒有參考圖'));N('?',235.5,563,42,['fault','iso','menu'].includes(S.pg)?'#7a808a':'#fff','center',{w:800});
  for(const[k,t,x,w]of TB)if(!menu||k==='gen')key(k,x,535,w,56,t,{on:S.pg===k},()=>tcGo(k));
  if(S.nt&&performance.now()-S.nt0<2600)X(S.nt,706,570,17,'#5cc8f5','left',{mw:240});
 }
 const box=(x,y,w,h,s,c=F,f=CK,sz=18)=>{tcRect(x,y,w,h,f,LN,1.3);if(s!=='')X(s,x+w/2,y+h/2+1,sz,c,'center',{mw:w-6})};
 const reqV=()=>G.notch>0?notchLabel(G.notch):G.scOn?'0 km/h':'OFF',bvV=()=>eb()?'EB':G.notch<0?'B'+-G.notch:'OFF';
 function gen(S){
  head(S,'一般');train(S);
  const kv=(G.kv||0).toFixed(1),on=live(),cp=G.cmp&&on,amp=c=>Math.round(mI(kmh())*(pow()||reg())*(1-isoN(S,c)/4));
  const R=[['電車線電壓','kV',c=>EP.includes(c)?[kv]:0],['VCB','-',c=>EP.includes(c)?[on?'ON':'OFF',1]:0],['馬達電流','A',c=>EM.includes(c)?[amp(c)]:0],['SIV 輸出電壓','V',c=>EM.includes(c)?[on?440:0]:0],['110V 電池','V',c=>c===1||c===12?['110.0']:0],['BC 壓力','Bar',c=>[bc(c).toFixed(2)]],['ATP 狀態','-',c=>c===1||c===12?[c===front()?'ON':'OFF',1]:0],['主空氣壓縮機','-',c=>AC.includes(c)?[cp?'ON':'OFF',1]:0],['輔助空氣壓縮機','-',c=>EP.includes(c)?['OFF',1]:0],['停留軔機','-',c=>PB.includes(c)?['OFF',1]:0],['中性區間控制','-',null]];
  const rh=24.45,y0=226;ctx.fillStyle=CK;ctx.fillRect(25,y0,916,rh*11);
  R.forEach(([t,u,f],i)=>{const y=y0+i*rh+rh/2;X(t,32,y+1,17.5,GR,'left',{mw:134});N(u,918,y+1,17,GR,'center');
   if(f)for(let c=1;c<=12;c++){const v=f(c);if(!v)X('--',CX(c),y,16,GR,'center');else if(v[1])N(v[0],CX(c),y+1,18.5,F,'center');else N(v[0],CX(c)+28,y+1,18.5,F,'right')}
   else for(let g=0;g<3;g++)N(G.neut?'ON':'OFF',169.3+60.45*(4*g+2),y+1,18.5,F,'center')});
  for(let i=0;i<=11;i++)tcLine([[25,y0+i*rh],[941,y0+i*rh]],LN,1.2);for(const x of[25,941])tcLine([[x,y0],[x,y0+rh*11]],LN,1.2);
  for(let i=0;i<=12;i++){const x=169.3+60.45*i;tcLine([[x,y0],[x,y0+rh*(i%4?10:11)]],LN,1.2)}
  box(702,502,97,41,'要求車速',GR);box(702,543,97,42,reqV());box(811,502,97,41,'司軔閥',GR);box(811,543,97,42,bvV());bar(S);
 }
 function run(S){
  head(S,'運轉');train(S);
  // 左側：上到下 EB、B7…B1。目前段位以下亮
  const LV=['EB','B7','B6','B5','B4','B3','B2','B1'],C=['#e8201c','#f4503a','#f5643b','#f6763b','#f7883b','#f89a3a','#f9ac39','#fbc037'],lv=eb()?8:Math.min(7,Math.max(0,-G.notch));
  ctx.fillStyle='#0c1220';ctx.fillRect(23,201,45,241);if(lv){const h=241*lv/8;ctx.save();ctx.beginPath();ctx.rect(23,442-h,45,h);ctx.clip();ctx.fillStyle=lin(23,201,241,'#2a92f7','#a8fbff');ctx.fillRect(23,201,45,241);ctx.restore()}else if(pow()>.01){ctx.fillStyle=OR;ctx.fillRect(23,442-241*pow(),45,241*pow())}
  LV.forEach((t,i)=>{const y=201+i*30.5;ctx.globalAlpha=8-i<=lv?1:.42;ctx.fillStyle=C[i];ctx.fillRect(77,y,44,27);ctx.globalAlpha=1;N(t,99,y+14,18,8-i<=lv?i?'#1b1208':'#fff':'#c9cdd3','center')});
  const rq=reqV().split(' ');tcRect(18,447,54,42,CK,LN,1.3);rq.forEach((t,i)=>N(t,45,468+(i-(rq.length-1)/2)*20,17,F,'center'));box(72,447,55,42,bvV());box(18,489,54,25,'MC',GR);box(72,489,55,25,'BV',GR);
  const y0=226,rh=24.4,on=live(),cp=G.cmp&&on;ctx.fillStyle=CK;ctx.fillRect(169.3,y0,772,rh*10);
  const cell=(c,r,t,f,q=1)=>{const x=169.3+60.45*(c-1),y=y0+r*rh;if(f){ctx.fillStyle=f;ctx.fillRect(x,y,60.45*q,rh)}X(t,x+30.2,y+rh/2+1,17.5,F,'center',{mw:58})};
  for(const c of EP){N((G.kv||0).toFixed(1),CX(c),y0+rh/2+1,18,F,'center');cell(c,1,'VCB',on?BL:RD);cell(c,7,'輔助')}
  for(const c of[1,12])cell(c,2,'ATP',c===front()?BL:null);
  for(const c of EM){const k=1-isoN(S,c)/4,p=pow()*k,g=reg()*k;cell(c,3,'動力',p>.01?OR:g>.01?BL:null,Math.min(1,p>.01?p:g));cell(c,4,'SIV',on?BL:null)}
  for(let g=0;g<3;g++){const x=169.3+241.8*g,y=y0+5*rh;if(G.neut){ctx.fillStyle=OR;ctx.fillRect(x,y,241.8,rh)}X('中性區間控制',x+121,y+rh/2+1,17.5,F,'center')}
  for(const c of AC)cell(c,6,'空壓機',cp?BL:null);
  for(let c=1;c<=12;c++)cell(c,8,'BC',bc(c)>.05?BL:null,Math.min(1,bc(c)/4.5));for(const c of PB)cell(c,9,'PB');
  for(let i=0;i<10;i++)N(i?'-':'kV',918,y0+(i+.5)*rh+1,17,GR,'center');
  for(let i=0;i<=10;i++)tcLine([[169.3,y0+i*rh],[941,y0+i*rh]],'#c3c8ce',1.2);
  for(let i=0;i<=12;i++){const x=169.3+60.45*i;tcLine([[x,y0],[x,y0+rh*5]],'#c3c8ce',1.2);if(i%4===0)tcLine([[x,y0+rh*5],[x,y0+rh*6]],'#c3c8ce',1.2);tcLine([[x,y0+rh*6],[x,y0+rh*10]],'#c3c8ce',1.2)}tcLine([[941,y0],[941,y0+rh*10]],'#c3c8ce',1.2);bar(S);
 }
 function fault(S){
  head(S,'故障列表');oct(662,119,10,RD);X(': 嚴重',678,119,17);tri(759,121,9,YE);X(': 輕微',774,119,17);
  const L=S.log.filter(e=>e.on),pn=Math.max(1,Math.ceil(L.length/7));S.fp=Math.min(S.fp||0,pn-1);const xs=[25,86,146,819,952],y0=136,h0=25,rh=42.6;ctx.fillStyle=CK;ctx.fillRect(25,y0,927,h0+rh*7);
  ['代碼','車廂','故障','日期和時間'].forEach((t,i)=>X(t,(xs[i]+xs[i+1])/2,y0+13,17,GR,'center'));
  const d=new Date();
  L.slice(S.fp*7,S.fp*7+7).forEach((e,i)=>{const y=y0+h0+rh*i,m=y+rh/2+1,bad=['eb','atp','door'].includes(e.k),t=((e.t%86400)+86400)%86400|0,p=v=>String(v).padStart(2,'0');
   key('c'+i,xs[0]+1,y+1,59,rh-2,'--',{},()=>note(S,'代碼沒有資料'));N(front(),116,m,18,F,'center');bad?oct(163,m,10,RD):tri(163,m,9,YE);X(e.name,187,m,18,F,'left',{mw:560});
   if(!e.ak)key('ak'+i,762,y+1,56,rh-2,'確認',{green:1},()=>{e.ak=1});N(d.getMonth()+1+'/'+d.getDate()+' '+p(t/3600|0)+':'+p((t/60|0)%60)+':'+p(t%60),943,m,17.5,F,'right')});
  for(const x of xs)tcLine([[x,y0],[x,y0+h0+rh*7]],LN,1.2);tcLine([[25,y0],[952,y0]],LN,1.2);for(let i=0;i<=7;i++)tcLine([[25,y0+h0+rh*i],[952,y0+h0+rh*i]],LN,1.2);
  bar(S);N(S.fp+1,721,538,17,F,'center');tcLine([[704,549],[737,549]],F,1.2);N(pn,721,562,17,F,'center');
  key('newer',744,528,54,54,'上頁',{off:S.fp<1},()=>S.fp--);key('older',805,528,54,54,'下頁',{off:S.fp>=pn-1},()=>S.fp++);
 }
 function siv(S){
  head(S,'SIV轉供輸入');train(S);
  const y=254,on=live(),mx=S.sm;tcLine([[178,y],[888,y]],'#e6e9ec',2);
  // 接觸器：斷開＝兩短線；接通＝白方塊；手動轉供時以橘色標出（推定）
  for(const[t,x]of[['ASK1',285],['ASK2',356],['RSK',410],['ASK1',525],['ASK2',602],['RSK',666],['ASK2',704],['ASK1',782]]){N(t,x,235,15.5,F,'center');if(mx){ctx.fillStyle=t==='RSK'?OR:'#fff';ctx.fillRect(x-10,y-10,20,20)}else{ctx.fillStyle='#10131c';ctx.fillRect(x-7,y-4,14,8);tcLine([[x-8,y-10],[x-8,y+10]],'#fff',2);tcLine([[x+8,y-10],[x+8,y+10]],'#fff',2)}}
  for(const c of EM){const x=CX(c)+1;dot(x,y,5,'#fff',null);tcLine([[x,y],[x,291]],'#e6e9ec',2);box(x-30,291,61,26,'SIV',F,on?CK:RD)}
  const y0=323,rh=24.6;ctx.fillStyle=CK;ctx.fillRect(25,y0,916,rh*2);[['SIV 電壓','V',on?'440.0':'0.0'],['SIV 頻率','Hz',on?'60':'0']].forEach(([t,u,v],i)=>{const m=y0+rh*(i+.5)+1;X(t,30,m,17.5,GR);N(u,918,m,17,GR,'center');for(let c=1;c<=12;c++)EM.includes(c)?N(v,CX(c)+27,m,18.5,F,'right'):X('--',CX(c)+27,m,16,GR,'right')});
  for(let i=0;i<3;i++)tcLine([[25,y0+i*rh],[941,y0+i*rh]],LN,1.2);tcLine([[25,y0],[25,y0+rh*2]],LN,1.2);for(let i=0;i<=12;i++)tcLine([[169.3+60.45*i,y0],[169.3+60.45*i,y0+rh*2]],LN,1.2);tcLine([[941,y0],[941,y0+rh*2]],LN,1.2);
  if(mx)X('現在正在手動轉供中。',520,482,18,'#1e9be0');
  key('sivon',719,456,109,55,'手動轉供',{green:1},()=>{S.sm=1});key('sivoff',833,456,109,55,'停止轉供',{green:1},()=>{S.sm=0});bar(S);
 }
 function iso(S){
  head(S,'馬達隔離');
  const cw=51.9,X0=149,R=[134,160,184.2,208.4,232.6,257,297,337,377,417];ctx.fillStyle=CK;ctx.fillRect(X0,134,cw*12,26);ctx.fillRect(23,160,X0-23+cw*12,257);
  X('狀態',54,209,17,GR,'center');X('手動',54,325,17,GR,'center');X('隔離',54,348,17,GR,'center');
  for(let c=1;c<=12;c++){const x=X0+cw*(c-.5);N(c,x,148,16.5,F,'center');
   for(let m=1;m<=4;m++){const k=c+'_'+m,y=(R[m]+R[m+1])/2,yy=R[m+4];if(!EM.includes(c)){X('--',x,y,15,GR,'center');X('--',x,yy+20,15,GR,'center');continue}
    dot(x,y,9.5,S.iso[k]?'#fff':BL);key('m'+k,x-cw/2+1,yy+1,cw-2,38,'',{on:!!S.pd[k]},()=>{S.pd[k]=!S.pd[k]})}}
  for(let m=1;m<=4;m++){X('馬達'+m,118,(R[m]+R[m+1])/2+1,17,GR,'center');X('馬達'+m,118,R[m+4]+21,17,GR,'center')}
  tcLine([[X0,134],[X0+cw*12,134]],LN,1.2);R.slice(1).forEach((y,i)=>tcLine([[i===0||i===4||i===8?23:86,y],[X0+cw*12,y]],LN,1.2));for(let i=0;i<=12;i++)tcLine([[X0+cw*i,134],[X0+cw*i,417]],LN,1.2);for(const x of[23,86])tcLine([[x,160],[x,417]],LN,1.2);
  dot(158,449,9.5,BL);X('正常',176,449,17);dot(274,449,9.5,'#fff');X('手動隔離',293,449,17);dot(479,449,9.5,RD);X('自動故障隔離',496,449,17);
  const q=tcxMot();if(q<1)X('剩 '+Math.round(q*S.nm)+'／'+S.nm+' 顆馬達出力',720,425,17,'#5cc8f5');
  key('isogo',720,455,109,56,'執行',{green:1},()=>{for(const c of EM)for(let m=1;m<=4;m++)S.iso[c+'_'+m]=!!S.pd[c+'_'+m];const p=tcxMot();msg('馬達隔離',p<1?'剩 '+Math.round(p*S.nm)+'／'+S.nm+' 顆馬達，牽引力 '+Math.round(p*100)+'%':'全部恢復，牽引力 100%','#9fd3ff',3)});bar(S);
 }
 const TABS=['運轉選項','檢修選項','系統設定','系統測試'],MN=[['ATP'],['牽引'],['SIV','siv'],['追蹤記錄'],['軔機','brk'],['空調'],['PISC'],['事件記錄','evt'],['調度無線'],['上下車門','door'],['通道門'],['故障記錄','fault'],['電車線\n檢測',0,1],['TCMS'],null,['下載']];
 function menu(S){
  head(S,TABS[S.tb]);ctx.fillStyle='rgba(5,6,9,.75)';ctx.fillRect(14,104,942,420);
  ctx.fillStyle='rgba(60,78,92,.55)';ctx.fillRect(14,262,495,261);TABS.forEach((t,i)=>key('t'+i,[21,141,262,383][i],207,119,54,t,{on:S.tb===i},()=>{S.tb=i}));
  // 只有「檢修選項」有圖。「運轉選項」放客室監視（位置推定）；另兩頁沒有資料
  if(S.tb===1)MN.forEach((m,i)=>{if(m)key('n'+i,36+i%4*97,274+(i>>2)*60.4,92,55,m[0],{off:m[2]},()=>m[1]?tcGo(m[1]):note(S,m[0]+'頁沒有參考圖'))});
  else if(S.tb===0)key('cctv',36,274,92,55,'客室監視',{},()=>tcGo('cctv'));
  else X('沒有參考圖',36,300,18,GR);
  bar(S,1);
 }
 // 以下四頁報告沒有圖，只用同一套外觀顯示遊戲數據（版面推定）
 const est=()=>X('版面推定',944,89,16,GR,'right');
 function brk(S){head(S,'軔機');est();train(S);const y0=240;ctx.fillStyle=CK;ctx.fillRect(25,y0,916,150);[['BC 壓力 (Bar)',c=>bc(c).toFixed(2)]].forEach(([t,f])=>{X(t,32,y0+20,17,GR);for(let c=1;c<=12;c++){N(f(c),CX(c),y0+20,17.5,F,'center');const h=95*Math.min(1,bc(c)/5);ctx.fillStyle=BL;ctx.fillRect(CX(c)-14,y0+140-h,28,h)}});
  [['司軔閥',bvV()],['緊急開關',G.stop30?'作動':'未作動'],['總風缸',((G.mr||0)*.980665).toFixed(2)+' Bar'],['BP',((G.air?G.air.bp[0]:5)*.980665).toFixed(2)+' Bar']].forEach(([t,v],i)=>{box(25+i*229,410,110,42,t,GR);box(135+i*229,410,112,42,v)});bar(S)}
 function door(S){head(S,'上下車門');est();train(S);const op=e3Open(),sd=e8Dr();X(op>0?(sd>0?'左':'右')+'側車門 開度 '+Math.round(op*100)+'%':'車門全閉',485,310,30,op>0?YE:'#5cc8f5','center');bar(S)}
 function cctv(S){head(S,'客室監視');est();if(!S.photo)S.photo=W3.capture30(S.car,R3.k,e8In(),300+e3Mine());if(S.photo)ctx.drawImage(S.photo,170,112,630,339);
  key('prev',170,460,120,52,'上一車',{},()=>{S.car=(S.car+10)%12+1;S.photo=null});key('snap',300,460,370,52,S.car+' 車　更新畫面',{},()=>S.photo=null);key('next',680,460,120,52,'下一車',{},()=>{S.car=S.car%12+1;S.photo=null});bar(S)}
 function evt(S){head(S,'事件記錄');est();const L=S.log;if(!L.length)X('本趟尚無事件',485,300,22,GR,'center');L.slice(0,9).forEach((e,i)=>{const y=122+i*43;tcRect(25,y,916,43,CK,LN,1.2);N(fmtT(e.t),40,y+22,18,GR);X(e.name,180,y+22,18);X(e.on?'發生':'解除',820,y+22,18,e.on?OR:'#5cc8f5')});bar(S)}
 const PG={gen,run,fault,siv,iso,menu,brk,door,cctv,evt};
 function draw(S){
  ctx.save();ctx.scale(640/W,480/H);
  if(G.boot&&G.shunt&&!G.boot.batt){ctx.fillStyle='#07090c';ctx.fillRect(0,0,W,H)}
  else{(PG[S.pg]||gen)(S);if(S.lu<4){ctx.fillStyle='rgba(0,0,0,'+(4-S.lu)*.2+')';ctx.fillRect(0,0,W,H)}}
  ctx.restore();
 }
 TCX.T.e3000={home:'gen',scr:'tcms30',ar:H/W,init:()=>({iso:{},pd:{},nm:24,lu:4,vo:2,tb:1,fp:0,sm:0,car:R3.k==='S'?1:12,photo:null}),draw};
 C3W.tcms30=(c,w,h)=>{const old=ctx;ctx=c;try{tcxDraw(w,h)}finally{ctx=old}};
 // 1:06 站名顯示、無線電控制面板。站名切換時機推定，跟隨客室的實際停靠順序。
 C3W.sta30=(c,w,h)=>{
  const {at,current,st,j,nx}=displayCalls();
  const name=at?.st.n||(j>=0&&st[j+1])||nx?.st.n||current;
  c.fillStyle='#131a16';c.fillRect(0,0,w,h);
  if(!name)return;
  c.fillStyle='#c3e958';c.font=fnt(h*.94,700);c.textAlign='center';c.textBaseline='middle';
  c.fillText(name,w/2,h*.54,w*.94);
 };
 // 通電照可辨淺底、分欄與右側藍列，細字未確認。沿用遊戲行調畫面，區間略過通過點。
 C3W.rad30=(c,w,h)=>{
  const {current,st,j,nx}=displayCalls(),next=(j>=0&&st[j+1])||nx?.st.n;
  const section=current&&next&&next!==current?current+'-'+next:current||next||'';
  const old=ctx;ctx=c;c.save();
  try{
   c.scale(w/320,h/240);
   C3S.rad9(320,240,section);
   c.fillStyle='rgba(45,37,17,.14)';c.fillRect(0,0,320,240);
  }finally{c.restore();ctx=old}
 };
 C3W.speed30=(c,w,h)=>{
  const old=ctx;ctx=c;
  try{tcRect(0,0,w,h,'#141a24');c8seg('888',.07*w,.11*h,.87*w,.77*h,'#29303b');c8seg(String(Math.round(Math.abs(G.v)*3.6)).padStart(3,'0'),.07*w,.11*h,.87*w,.77*h,'#ff5647')}finally{ctx=old}
 };
 // 圖 1.5-2 的三合一開關獨立於 TCMS。切斷牽引、施加 EB，停妥後再按復位（復位方式推定）。
 cv.addEventListener('pointerdown',e=>{
  if(!G||G.paused||G.resultShown||EXT||!C3.on||C3.pt||cabKey()!=='e3000'||TCX.on)return;
  const r=cv.getBoundingClientRect();
  if(!W3.cab.hit('stop30',(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height))return;
  if(G.stop30){if(Math.abs(G.v)<.01){G.stopFrom30=e3Lower();G.stopTime30=G.clock;G.stop30=false;G.vcbT=2;msg('緊急開關復位','請確認司軔閥位置','#eabe64',3)}return}
  G.stopFrom30=e3Lower();G.stopTime30=G.clock;G.stop30=true;setNotch(-9);horn(3);
  msg('緊急緊軔','停妥後再按開關復位','#ff654e',5);
 });
}
