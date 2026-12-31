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
function tcxDraw(w,h){const T=TCX.T[cabKey()];if(!T)return;const S=tcxS();ctx.save();ctx.scale(w/640,h/480);TCX.B=[];T.draw(S);ctx.restore();}
function tcxPress(u,v){const x=u*640,y=v*480;for(let i=TCX.B.length-1;i>=0;i--){const b=TCX.B[i];if(x>=b.x-2&&x<=b.x+b.w+2&&y>=b.y-2&&y<=b.y+b.h+2){TCX.fl={id:b.id,t:performance.now()};sfx('click');b.fn&&b.fn();TCX.n=0;return true;}}return false;}
// 四邊形內的相對位置（透視）
function tcxUV(q,x,y){const[a,b,c,d]=q,dx1=b[0]-c[0],dx2=d[0]-c[0],sx=a[0]-b[0]+c[0]-d[0],dy1=b[1]-c[1],dy2=d[1]-c[1],sy=a[1]-b[1]+c[1]-d[1],D=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/D,h=(dx1*sy-sx*dy1)/D,A=b[0]-a[0]+g*b[0],B=d[0]-a[0]+h*d[0],C=a[0],E=b[1]-a[1]+g*b[1],F=d[1]-a[1]+h*d[1],I=a[1],p=A-g*x,r=B-h*x,s=x-C,t=E-g*y,w=F-h*y,z=y-I,K=p*w-r*t;return[(s*w-r*z)/K,(p*z-s*t)/K];}
// ----- 放大 -----
function tcxBox(){const vw=innerWidth,vh=innerHeight,p=vh>vw;const T=TCX.T[cabKey()],ar=T&&T.ar||.75;let w=p?Math.min(vw-16,vh*.5):T&&T.ar?Math.min(vw*.62,(vh-16)*.92/ar,970):Math.min(vw*.42,(vh-16)*.76/.75,640),h=w*ar;return p?{x:(vw-w)/2,y:Math.max(8,vh*.06),w,h}:{x:8,y:vh-8-h,w,h};}
function tcxZoom(on){if(!TCX.z){if(!on)return;const d=document.createElement('div'),c=document.createElement('canvas'),b=document.createElement('button');d.id='tcx';d.style.cssText='position:fixed;z-index:6;display:none;background:#0c0d0f;border:3px solid #2b2d30;border-radius:6px;box-shadow:0 6px 26px rgba(0,0,0,.6);touch-action:none;box-sizing:content-box';c.style.cssText='display:block;position:relative;left:0;top:0;inset:auto;z-index:auto;touch-action:none;cursor:pointer';b.className='btn';b.textContent='返回';b.style.cssText='position:absolute;right:-3px;top:-38px;width:64px;height:34px;min-height:0;padding:0;font-size:14px;flex:none';d.append(c,b);document.body.appendChild(d);TCX.z=d;TCX.cv=c;
    c.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audioInit();const r=c.getBoundingClientRect();tcxPress((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);tcxPaint(1);});b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('click',e=>{e.stopPropagation();tcxZoom(false);});}
  TCX.on=!!on;TCX.z.style.display=on?'block':'none';if(on){TCX.n=0;TCX.sz='';tcxPaint(1);}}
function tcxPaint(f){if(!TCX.on)return;const n=performance.now();if(!f&&n<TCX.n)return;TCX.n=n+200;const b=tcxBox(),d=Math.min(2,devicePixelRatio||1),k=[b.x|0,b.y|0,b.w|0,b.h|0,d].join(),c=TCX.cv;if(TCX.sz!==k){TCX.sz=k;TCX.z.style.left=b.x-3+'px';TCX.z.style.top=b.y-3+'px';c.style.width=b.w+'px';c.style.height=b.h+'px';c.width=Math.round(b.w*d);c.height=Math.round(b.h*d);}
  const o=ctx;ctx=c.getContext('2d');try{tcxDraw(c.width,c.height);}finally{ctx=o;}}
// 每格：離開駕駛室、沒在開車就收起來
const tcxOK=()=>!!G&&R3.on&&!EXT&&!!window.W3&&!!W3.cab&&!!TCX.T[cabKey()]&&!G.resultShown;
function tcxFrame(){if(TCX.on&&!tcxOK())tcxZoom(false);else tcxPaint();}
function tcxInit(){// 右邊的「TCMS」鈕：有新螢幕的車就開這一個（直式看不到駕駛室裡的螢幕，也靠它）；鍵盤 M 還是原本那個面板
  $('bTC').addEventListener('click',e=>{if(tcxOK()){e.stopImmediatePropagation();tcxZoom(!TCX.on);}},true);cv.addEventListener('pointerdown',e=>{if(TCX.on){tcxZoom(false);return;}const T=tcxT();if(!T||G.paused||G.resultShown)return;const r=cv.getBoundingClientRect(),q=W3.cab.quad(T.scr);if(!q)return;const p=tcxUV(q,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height),W=Math.hypot(q[1][0]-q[0][0],0)*r.width,m=e.pointerType==='mouse'&&W>=260?0:.04;if(!(p[0]>=-m&&p[0]<=1+m&&p[1]>=-m&&p[1]<=1+m))return;audioInit();if(e.pointerType==='mouse'&&W>=260&&tcxPress(p[0],p[1]))return;sfx('click');tcxZoom(true);});}
// ----- 故障記錄：只記遊戲真的發生的事 -----
const TCE=[['atp','ATP 強制制動',()=>G.atp],['over','超速',()=>G.over],['eb','緊急緊軔',()=>G.ebOn&&!G.atp],['door','車門未關即力行',()=>G.doors&&G.notch>0&&!G.done],['neut','中性區間未切斷動力',()=>G.neutPen!==G.tcx.np0&&(G.tcx.np0=G.neutPen,true)],['prs','防護無線電發報',()=>!!(G.prs&&G.prs.on)]];
function tcxLog(k,name,on){const S=G.tcx,at=G.atIdx>=0?STOPS[G.atIdx]:null,n=G.sched[G.k],p=G.sched[G.k-1];S.log.unshift({k,name,on,t:G.clock,v:Math.abs(G.v)*3.6,km:Math.max(0,(G.pos-G.sched[0].st.pos)/1000),st:at?at.n:p?p.st.n:n?n.st.n:''});if(S.log.length>200)S.log.pop();}
function tcxTick(){if(!R3.on||!TCX.T[cabKey()])return;const S=tcxS();if(S.np0==null)S.np0=G.neutPen;for(const[k,n,f]of TCE){const a=!!f();if(a!==!!S.act[k]){S.act[k]=a?G.clock:0;tcxLog(k,n,a);if(a)S.last={n,t:G.clock};}}}
const tcAct=S=>TCE.filter(e=>S.act[e[0]]);

// ----- 馬達隔離：S.iso['車_馬達']＝隔離，S.nm＝全列車幾顆。回傳還有出力的比例（線上版已有同名函式，合併時留線上版） -----
function tcxMot(r){const S=G&&G.tcx;if(!S||!S.iso||!S.nm)return 1;let n=0;for(const k in S.iso)if(S.iso[k])n++;return Math.max(0,1-n/S.nm);}
