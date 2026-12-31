// ===== 可以按的 TCMS：共用底層（EMU800 用 tc8.js 的外觀；之後 EMU900 用自己的外觀） =====
// 畫面一律用 640×480 的座標畫；每次畫的時候把鍵的位置記進 TCX.B，點到就執行。只改畫面，不碰主控、軔機、車門、ATP、評分。
// 駕駛室裡的螢幕夠大（滑鼠、寬 260 px 以上）就直接按；不夠大先放大到畫面左下角，列車照跑。點旁邊或「返回」縮回。
const TCX={B:[],T:{},fl:null,z:null,cv:null,n:0,kind:''};
const tcxT=()=>{if(!G||!R3.on||EXT||!C3.on)return null;return TCX.T[cabKey()]||null;};
// 這一趟的畫面狀態（換車次、重開就重來）
const tcxS=()=>{const T=TCX.T[cabKey()];if(!G.tcx||G.tcx.k!==cabKey())G.tcx=Object.assign({k:cabKey(),pg:T?T.home:'',hist:[],log:[],act:{}},T&&T.init?T.init():{});return G.tcx;};
const tcGo=(pg,back)=>{const S=tcxS();if(!back&&S.pg!==pg)S.hist.push(S.pg);if(S.hist.length>12)S.hist.shift();S.pg=pg;S.sc=0;};
const tcBack=()=>{const S=tcxS();tcGo(S.hist.pop()||TCX.T[S.k].home,1);};
const tcRect=(x,y,w,h,f,o,l=1.5)=>{if(f){ctx.fillStyle=f;ctx.fillRect(x,y,w,h);}if(o){ctx.strokeStyle=o;ctx.lineWidth=l;ctx.strokeRect(x+l/2,y+l/2,w-l,h-l);}};
const tcLine=(P,c,l=1.5)=>{ctx.strokeStyle=c;ctx.lineWidth=l;ctx.beginPath();P.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();};
const TCF='"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif',TCM='"Roboto Condensed","Arial Narrow",Arial,sans-serif';
// 細長字：實機是點陣細長字，這裡用一般字壓窄
const tcTx=(t,x,y,s,col,al='left',o={})=>{t=String(t);ctx.save();ctx.translate(x,y);const k=o.k||.78;ctx.scale(k,1);ctx.font=(o.w||500)+' '+s+'px '+(o.m?TCM:TCF);ctx.textAlign=al;ctx.textBaseline='middle';ctx.fillStyle=col;if(o.mw){const w=ctx.measureText(t).width*k;if(w>o.mw)ctx.scale(o.mw/w,1);}ctx.fillText(t,0,0);ctx.restore();};
const tcOn=id=>TCX.fl&&TCX.fl.id===id&&performance.now()-TCX.fl.t<260;
const tcHitB=(id,x,y,w,h,fn)=>TCX.B.push({id,x,y,w,h,fn});
const tcxH=()=>TCX.hm!=null?372:480;// 車廂空調面板是寬的
function tcxDraw(w,h){const T=TCX.T[cabKey()];if(!T)return;const S=tcxS();ctx.save();ctx.scale(w/640,h/tcxH());TCX.B=[];if(TCX.hm!=null)hmDraw();else T.draw(S);ctx.restore();}
function tcxPress(u,v){const x=u*640,y=v*tcxH();for(let i=TCX.B.length-1;i>=0;i--){const b=TCX.B[i];if(x>=b.x-2&&x<=b.x+b.w+2&&y>=b.y-2&&y<=b.y+b.h+2){TCX.fl={id:b.id,t:performance.now()};sfx('click');b.fn&&b.fn();TCX.n=0;return true;}}return false;}
// 四邊形內的相對位置（透視）
function tcxUV(q,x,y){const[a,b,c,d]=q,dx1=b[0]-c[0],dx2=d[0]-c[0],sx=a[0]-b[0]+c[0]-d[0],dy1=b[1]-c[1],dy2=d[1]-c[1],sy=a[1]-b[1]+c[1]-d[1],D=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/D,h=(dx1*sy-sx*dy1)/D,A=b[0]-a[0]+g*b[0],B=d[0]-a[0]+h*d[0],C=a[0],E=b[1]-a[1]+g*b[1],F=d[1]-a[1]+h*d[1],I=a[1],p=A-g*x,r=B-h*x,s=x-C,t=E-g*y,w=F-h*y,z=y-I,K=p*w-r*t;return[(s*w-r*z)/K,(p*z-s*t)/K];}
// ----- 放大 -----
function tcxBox(){const vw=innerWidth,vh=innerHeight,p=vh>vw;const T=TCX.T[cabKey()],ar=T&&T.ar||tcxH()/640;let w=p?Math.min(vw-16,vh*.5):T&&T.ar?Math.min(vw*.62,(vh-16)*.92/ar,970):Math.min(vw*.42,(vh-16)*.76/.75,640),h=w*ar;return p?{x:(vw-w)/2,y:Math.max(8,vh*.06),w,h}:{x:8,y:vh-8-h,w,h};}
function tcxZoom(on){if(!TCX.z){if(!on)return;const d=document.createElement('div'),c=document.createElement('canvas'),b=document.createElement('button');d.id='tcx';d.style.cssText='position:fixed;z-index:6;display:none;background:#0c0d0f;border:3px solid #2b2d30;border-radius:6px;box-shadow:0 6px 26px rgba(0,0,0,.6);touch-action:none;box-sizing:content-box';c.style.cssText='display:block;position:relative;left:0;top:0;inset:auto;z-index:auto;touch-action:none;cursor:pointer';b.className='btn';b.textContent='返回';b.style.cssText='position:absolute;right:-3px;top:-38px;width:64px;height:34px;min-height:0;padding:0;font-size:14px;flex:none';d.append(c,b);document.body.appendChild(d);TCX.z=d;TCX.cv=c;
    c.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audioInit();const r=c.getBoundingClientRect();tcxPress((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);tcxPaint(1);});b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('click',e=>{e.stopPropagation();tcxZoom(false);});}
  TCX.on=!!on;if(!on)TCX.hm=null;TCX.z.style.display=on?'block':'none';if(on){TCX.n=0;TCX.sz='';tcxPaint(1);}}
function tcxPaint(f){if(!TCX.on)return;const n=performance.now();if(!f&&n<TCX.n)return;TCX.n=n+200;const b=tcxBox(),d=Math.min(2,devicePixelRatio||1),k=[b.x|0,b.y|0,b.w|0,b.h|0,d].join(),c=TCX.cv;if(TCX.sz!==k){TCX.sz=k;TCX.z.style.left=b.x-3+'px';TCX.z.style.top=b.y-3+'px';c.style.width=b.w+'px';c.style.height=b.h+'px';c.width=Math.round(b.w*d);c.height=Math.round(b.h*d);}
  const o=ctx;ctx=c.getContext('2d');try{tcxDraw(c.width,c.height);}finally{ctx=o;}}
// 每格：離開駕駛室、沒在開車就收起來
const tcxOK=()=>TCX.hm!=null?hmC()===TCX.hm:!!G&&R3.on&&!EXT&&!!window.W3&&!!W3.cab&&!!TCX.T[cabKey()]&&!G.resultShown;
function tcxFrame(){if(window.W3&&!W3.hmWall){W3.hmWall=hmWall;W3.hmKey=hmKey;}const lb=hmC()>=0?'空調':'TCMS';if(TCX.lb!==lb){TCX.lb=lb;$('bTC').textContent=lb;}if(TCX.on&&!tcxOK())tcxZoom(false);else tcxPaint();}
function tcxInit(){// 右邊的「TCMS」鈕：有新螢幕的車就開這一個（直式看不到駕駛室裡的螢幕，也靠它）；鍵盤 M 還是原本那個面板
  let hd=null;cv.addEventListener('pointerdown',e=>{hd=TCX.on||hmC()<0?null:[e.clientX,e.clientY,performance.now()];});addEventListener('pointerup',e=>{const p=hd;hd=null;if(!p||performance.now()-p[2]>400||Math.hypot(e.clientX-p[0],e.clientY-p[1])>8)return;const r=cv.getBoundingClientRect(),c=hmC();if(c>=0&&W3.hmTap((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)){sfx('click');hmOpen(c);}});
  $('bTC').addEventListener('click',e=>{const c=hmC();if(c>=0){e.stopImmediatePropagation();TCX.on?tcxZoom(false):hmOpen(c);return;}if(tcxOK()){e.stopImmediatePropagation();tcxZoom(!TCX.on);}},true);cv.addEventListener('pointerdown',e=>{if(TCX.on){tcxZoom(false);return;}const T=tcxT();if(!T||G.paused||G.resultShown)return;const r=cv.getBoundingClientRect(),q=W3.cab.quad(T.scr);if(!q)return;const p=tcxUV(q,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height),W=Math.hypot(q[1][0]-q[0][0],0)*r.width,m=e.pointerType==='mouse'&&W>=260?0:.04;if(!(p[0]>=-m&&p[0]<=1+m&&p[1]>=-m&&p[1]<=1+m))return;audioInit();if(e.pointerType==='mouse'&&W>=260&&tcxPress(p[0],p[1]))return;sfx('click');tcxZoom(true);});}
// ----- 車外溫度：各地測站 1991～2020 年月平均最高、最低氣溫，照列車位置（站與站之間內插）、日期、遊戲時間和天氣算 -----
const TCW={基隆:[[18.4,19.1,21,24.7,28,31.2,33.3,32.5,29.8,26.1,23.6,20.1],[14.2,14.3,15.7,19,22.3,25,26.7,26.5,25,22.4,19.6,16.1]],臺北:[[19.4,20.3,22.7,26.4,29.7,32.7,34.8,34.2,31.5,27.6,24.8,21],[14.2,14.4,16,19.3,22.6,25.1,26.6,26.4,25,22.4,19.7,16]],新竹:[[19.1,19.4,21.6,25.6,28.9,31.5,33.2,32.8,31.2,28,25.1,21.1],[13.1,13.4,15.2,18.9,22.2,24.9,26,25.8,24.4,21.8,18.8,15.1]],臺中:[[22.3,22.9,25.2,28.1,30.7,32.3,33.3,32.7,32.2,30.3,27.6,23.9],[13.4,14.2,16.4,20.1,23.1,24.9,25.5,25.3,24.6,22.2,19,15.1]],嘉義:[[22.5,23,25.4,28.4,30.9,32.8,33.4,32.8,32.1,30.1,27.6,23.9],[12.9,14.1,16.2,19.5,22.6,24.7,25.4,25.2,24,21.1,18,14.2]],臺南:[[22.9,24,26.5,29.3,31.4,32.4,33.1,32.6,32.5,30.8,28.1,24.4],[14.5,15.5,18,21.7,24.7,26.3,26.7,26.3,26,23.3,20.3,16.3]],高雄:[[24.2,25,27,29.3,31,32.1,32.7,32.1,31.8,30.1,28.1,25.3],[16.2,17.2,19.7,22.8,25.2,26.3,26.7,26.3,25.9,24.4,21.6,17.9]],恆春:[[24.4,25.5,27.3,29.5,31.2,31.8,32.1,31.8,31.3,29.7,27.8,25.1],[18.6,19,20.5,22.6,24.5,25.8,26,25.6,25.1,24.1,22.5,20]],大武:[[23.7,24.4,26.2,28.7,30.7,32.6,32.8,32.3,31.2,29.4,27.4,24.6],[17.7,18.2,19.6,21.6,23.5,25,25.3,25.1,24.3,23,21.4,19]],臺東:[[23.2,23.8,25.4,27.8,30,31.8,32.6,32.2,31.3,29.4,27.1,24.3],[17.1,17.5,19,21.3,23.7,25.5,26.2,26.1,25,23.2,21.1,18.3]],花蓮:[[21.4,21.9,23.6,26.2,28.7,30.9,32.4,32.2,30.7,28.3,25.8,22.8],[15.8,16.2,17.6,20.1,22.5,24.7,25.6,25.4,24.2,22.2,19.9,17.2]],蘇澳:[[19.3,19.9,22,24.9,27.6,30.4,31.8,31.5,29.7,26.5,23.8,20.6],[14.3,14.7,16.3,19.1,22,24.6,26,25.7,24.3,21.8,19,15.8]],宜蘭:[[19.7,20.4,22.7,25.7,28.5,31.4,33.2,32.8,30.6,27.1,24.2,20.9],[14,14.4,16,18.8,21.7,24.3,25.6,25.4,24,21.3,18.7,15.5]]};
// 沒有測站的車站用鄰近測站代替
const TCS={八堵:'基隆',瑞芳:'基隆',福隆:'基隆',八斗子:'基隆',菁桐:'基隆',竹南:'新竹',內灣:'新竹',六家:'新竹',沙鹿:'臺中',臺中港:'臺中',彰化:'臺中',二水:'臺中',車埕:'臺中',沙崙:'臺南',枋寮:'高雄',枋山:'恆春',蘇澳新:'蘇澳'};
function tcxOut(){const L=STOPS.filter(q=>q&&q.n&&(TCW[q.n]||TCS[q.n]));let a=null,b=null;for(const q of L){if(q.pos<=G.pos&&(!a||q.pos>a.pos))a=q;if(q.pos>=G.pos&&(!b||q.pos<b.pos))b=q;}a=a||b;b=b||a;const d=new Date(),h=((G.clock/3600)%24+24)%24,m=d.getMonth()+(d.getDate()-15)/30,i=Math.floor(m),f=m-i,
  mv=A=>A[(i+12)%12]*(1-f)+A[(i+1+12)%12]*f,W=q=>TCW[q?TCW[q.n]?q.n:TCS[q.n]:'臺北'].map(mv),A=W(a),B=W(b),k=a&&b&&b.pos>a.pos?(G.pos-a.pos)/(b.pos-a.pos):0;let hi=A[0]+(B[0]-A[0])*k,lo=A[1]+(B[1]-A[1])*k;const r=G.rain||0;hi-=(hi-lo)*.5*r;
  // 清晨 6 點最低、下午 2 點最高
  const c=h>=6&&h<14?(1-Math.cos((h-6)/8*Math.PI))/2:(1+Math.cos(((h<6?h+24:h)-14)/16*Math.PI))/2;return lo+(hi-lo)*c;}
// 車內：停機時比車外高一點；通風時最低抓 20 度
const tcxVent=o=>Math.max(20,o+4);
// ----- 馬達隔離：S.iso['車_馬達']＝隔離，S.nm＝全列車幾顆。回傳還有出力的比例；r＝算電軔用（900 另有「電軔隔離」鍵） -----
// EMU900 的四種操作模式：速控開著＝速度控制（有電軔），關著＝牽引力控制（只有氣軔）；EO、BP 要另外選
function tcxMd(){return G&&G.tcx&&G.tcx.k==='emu900'&&cabKey()==='emu900'?G.tcx.md||(G.scMode?'速度控制':'牽引力控制'):'';}
function tcxMot(r){const S=G&&G.tcx;if(!S||!S.iso||!S.nm)return 1;if(r&&tcxMd()&&tcxMd()!=='速度控制')return 0;if(r&&S.edx)return 0;let n=0;for(const k in S.iso)if(S.iso[k])n++;return Math.max(0,1-n/S.nm);}
function tcxIso(S,k){S.iso[k]=!S.iso[k];const q=tcxMot();msg('馬達隔離',q<1?'剩 '+Math.round(q*S.nm)+'／'+S.nm+' 顆馬達，牽引力 '+Math.round(q*100)+'%':'全部恢復，牽引力 100%','#9fd3ff',3);}
// ----- 運轉記錄、事件記錄、統計：每秒一筆，只讀遊戲的狀態。pw＝扭力 %（力行正、電軔負），D＝訊號清單 -----
const tcxR0=()=>({op:[],ev:[],tr:[],st:{km:0,kd:0,kr:0,cp:0,vc:0}});
function tcxRec(S,pw,D){const t=G.clock;if(S.lc==null||t<S.lc){S.lc=t;S.lp=G.pos;S.lo=0;S.dv=null;return 0;}const d=Math.min(10,t-S.lc);if(d<=0)return 0;S.lc=t;const s=S.st,P=(G.amp||0)*25;s.km+=Math.abs(G.pos-S.lp)/1000;S.lp=G.pos;if(P>0)s.kd+=P*d/3600;else s.kr-=P*d/3600;if(!G.neut)s.vc+=d;if(G.cmp&&!G.neut)s.cp+=d;
  const km=Math.max(0,(G.pos-G.sched[0].st.pos)/1000),v=Math.abs(G.v)*3.6;if(t-S.lo>=1){S.lo=t;S.op.push({t,v,kv:G.kv||0,km,pw,n:G.notch>0?'P'+G.notch:G.notch===-9?'EB':G.notch<0?'B'+-G.notch:'N'});if(S.op.length>600)S.op.shift();}
  if(S.dv)D.forEach(([n,on],i)=>{if(on!==S.dv[i]){S.ev.push({t,n,on,v,km});if(S.ev.length>200)S.ev.shift();}});S.dv=D.map(e=>e[1]);return d;}
// 主要訊號和數值：DI／AI 頁、事件記錄共用
const tcxDI=()=>[['車門全關',!G.doors],['VCB 投入',!G.neut],['逆轉機 前',G.dir>0],['逆轉機 後',G.dir<0],['主控 力行',G.notch>0],['司軔閥 常用緊軔',G.notch<0&&G.notch>-9],['緊急緊軔',!!(G.ebOn||G.notch===-9)],['空壓機 運轉',!!G.cmp&&!G.neut],['頭燈',G.lights>0],['防護無線電 發報',!!(G.prs&&G.prs.on)]];
const tcxDur=v=>{v=Math.floor(v);return (v>=3600?(v/3600|0)+' 時 ':'')+((v/60|0)%60)+' 分 '+String(v%60).padStart(2,'0')+' 秒';};
// ----- 故障記錄：只記遊戲真的發生的事 -----
const TCE=[['atp','ATP 強制制動',()=>G.atp],['over','超速',()=>G.over],['eb','緊急緊軔',()=>G.ebOn&&!G.atp],['door','車門未關即力行',()=>G.doors&&G.notch>0&&!G.done],['neut','中性區間未切斷動力',()=>G.neutPen!==G.tcx.np0&&(G.tcx.np0=G.neutPen,true)],['prs','防護無線電發報',()=>!!(G.prs&&G.prs.on)],['siv','SIV 故障中',()=>{const x=G.tcx.sx;for(const k in x||{})if(x[k]){G.tcx.sv=+k+1;return true;}return false;}]];
function tcxLog(k,name,on){const S=G.tcx,at=G.atIdx>=0?STOPS[G.atIdx]:null,n=G.sched[G.k],p=G.sched[G.k-1];S.log.unshift({k,name,on,t:G.clock,v:Math.abs(G.v)*3.6,km:Math.max(0,(G.pos-G.sched[0].st.pos)/1000),st:at?at.n:p?p.st.n:n?n.st.n:''});if(S.log.length>200)S.log.pop();}
function tcxTick(){if(!R3.on||!TCX.T[cabKey()])return;const S=tcxS(),T=TCX.T[S.k];if(T.tick)T.tick(S);if(S.np0==null)S.np0=G.neutPen;for(const[k,n,f]of TCE){const a=!!f();if(a!==!!S.act[k]){S.act[k]=a?G.clock:0;tcxLog(k,n,a);if(a)S.last={n,t:G.clock};}}}
const tcAct=S=>TCE.filter(e=>S.act[e[0]]);

// ----- 馬達隔離：S.iso['車_馬達']＝隔離，S.nm＝全列車幾顆。回傳還有出力的比例（線上版已有同名函式，合併時留線上版） -----
function tcxMot(r){const S=G&&G.tcx;if(!S||!S.iso||!S.nm)return 1;let n=0;for(const k in S.iso)if(S.iso[k])n++;return Math.max(0,1-n/S.nm);}
