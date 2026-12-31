// ===== EMU800 駕駛室的螢幕和防護無線電（2026-12-29 第三輪；只有 EMU800 用） =====
// 長相照維基共享的駕駛室照（2014、2015）和 4119 次影片（2021）；功能照高雄科大鐵道技術中心「開發實績」頁的說明（那是產品介紹，不是 EMU800 的手冊，也沒說 800 裝的就是那幾款）。
// 照片看不清楚的字一律留白，不編字；遊戲沒有模擬的數值顯示「--」
const c8b=(x,y,w,h,f,o,l=1)=>{if(f){ctx.fillStyle=f;ctx.fillRect(x,y,w,h);}if(o){ctx.strokeStyle=o;ctx.lineWidth=l;ctx.strokeRect(x+l/2,y+l/2,w-l,h-l);}};
const c8t=(t,x,y,s,al,col,mw,wt)=>{ctx.font=fnt(s,wt||700);if(mw){const w=ctx.measureText(t).width;if(w>mw)ctx.font=fnt(s*mw/w,wt||700);}ctx.textAlign=al;ctx.textBaseline='middle';ctx.fillStyle=col;ctx.fillText(t,x,y);};
const c8s=n=>n>0?n:0;
// 目前這站、下一站：跟門上 LED、廣播同一張感應子表（glue.js sensNow）。回傳 [本站, 下一站, 狀態, 閃]
function c8St(){const L=e8Is()?e8Led(e8Info(G.cfg.svc,(G.sched[G.sched.length-1]||{st:{}}).st.n).stops||G.sched.map(e=>e.st.n)):null,n=G.sched[G.k];if(!L){const p=G.atIdx>=0?STOPS[G.atIdx]:null;return[p?p.n:'',n&&n.st!==p?n.st.n:'',p?1:2,0];}
  return L.ph===1||L.ph===4?[L.c,L.n1,L.ph,0]:['',L.n1,L.ph,L.ph===3?1:0];}
Object.assign(C3S,{
  // ATP 主控面盤：車速、速限、操作資訊。圓盤 0～180、白弧到速限、綠弧到車速、下面紫牌是下一站、右邊停站查詢 3 欄、最下一排藍鍵（照片和影片的排法）；速限數字的位置照片看不到，未確認
  atp8(w,h){const v=Math.abs(G.v)*3.6,lim=G.lim,ov=v>lim+.5,nr=!ov&&v>lim-5,eb=G.ebOn||G.notch===-9,P=(a,b)=>[w*a,h*b];ctx.fillStyle='#1b2029';ctx.fillRect(0,0,w,h);
    const d=new Date(),z=q=>String(q).padStart(2,'0');c8t(d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate()),w*.02,h*.05,h*.05,'left','#cfd8e3',0,600);c8t(fmtT(G.clock),w*.02,h*.115,h*.058,'left','#cfd8e3',0,600);
    c8t('ATP模式',w*.27,h*.055,h*.066,'left','#fff');const st=G.atp?'超速減速中':eb?'緊急緊軔':ov?'超速':G.neut?'中性區間':v<.1?'停車':'監控中';c8t(st,w*.27,h*.14,h*.085,'left',G.atp||eb?'#ff6b6b':ov?'#ffb74d':'#fff',w*.3,800);
    const cx=w*.265,cy=h*.51,r=Math.min(w*.245,h*.325),rw=r*.19,A=q=>Math.PI*.75+clamp(q/180,0,1)*Math.PI*1.5,arc=(a,b,c)=>{ctx.strokeStyle=c;ctx.lineWidth=rw;ctx.beginPath();ctx.arc(cx,cy,r-rw/2,A(a),A(b));ctx.stroke();};
    arc(0,180,'#39424d');arc(0,Math.min(180,lim),'#eef0ee');if(v>.3)arc(0,v,ov?'#e53935':nr?'#ffa726':'#2e9d4f');{const a=A(lim);ctx.strokeStyle='#ff4a3d';ctx.lineWidth=Math.max(2,r*.045);ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*(r-rw*1.15),cy+Math.sin(a)*(r-rw*1.15));ctx.lineTo(cx+Math.cos(a)*(r+rw*.12),cy+Math.sin(a)*(r+rw*.12));ctx.stroke();}
    const ri=r-rw;ctx.strokeStyle='#e8edf3';for(let q=0;q<=180;q+=10){const a=A(q),b=q%30===0;ctx.lineWidth=b?1.6:1;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*ri*.97,cy+Math.sin(a)*ri*.97);ctx.lineTo(cx+Math.cos(a)*ri*(b?.84:.9),cy+Math.sin(a)*ri*(b?.84:.9));ctx.stroke();if(b)c8t(String(q),cx+Math.cos(a)*ri*.66,cy+Math.sin(a)*ri*.66,ri*.2,'center','#e8edf3');}
    {const a=A(v);ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(2,ri*.06);ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*ri*.36,cy+Math.sin(a)*ri*.36);ctx.lineTo(cx+Math.cos(a)*ri*.98,cy+Math.sin(a)*ri*.98);ctx.stroke();}ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx,cy,ri*.43,0,6.283);ctx.fill();c8t(String(Math.min(999,Math.round(v))).padStart(3,'0'),cx,cy+ri*.02,ri*.42,'center','#22262b',0,800);
    const S=c8St(),nx=S[1];if(nx){const q=h*.092;c8b(cx-w*.105,h*.765,w*.21,q,'#d58ce6');c8t(nx,cx,h*.765+q*.54,q*.76,'center','#221030',w*.2);}
    c8t('速限',w*.6,h*.085,h*.07,'left','#cfd8e3');c8t(lim<900?String(Math.round(lim)):'--',w*.985,h*.1,h*.16,'right',ov?'#ff6b6b':'#fff',0,800);
    {const s=G.sched[G.k],q=s&&!G.doors?s.st.pos-soAt(s.st)-G.pos:null;c8t('下一站',w*.6,h*.235,h*.065,'left','#cfd8e3');c8t(q==null||q<0?'--':q<1000?Math.round(q)+' m':(q/1000).toFixed(1)+' km',w*.985,h*.235,h*.075,'right','#f3d64a');
     if(q!=null&&q>0&&q<1000){c8b(w*.548,h*.24,w*.014,h*.5,'#39424d');const f=clamp(q/1000,0,1);c8b(w*.548,h*(.74-.5*f),w*.014,h*.5*f,'#eef0ee');c8b(w*.535,h*.735,w*.04,h*.035,'#f3d64a');}}
    {const R=G.sched.slice(Math.max(G.k,0)).filter(e=>!e.boundary).map(e=>e.st.n),g=w*.008,X=w*.59,tw=(w*.985-X-2*g)/3,th=h*.125;c8t('停站查詢',w*.985,h*.325,h*.058,'right','#cfd8e3',0,600);R.slice(0,9).forEach((n,i)=>{const x=X+(i%3)*(tw+g),y=h*.37+Math.floor(i/3)*(th+g);c8b(x,y,tw,th,i?'#b878d0':'#e09af0');c8t(n,x+tw/2,y+th*.54,th*.6,'center','#1d1030',tw*.94);});if(R.length>9)c8t('另 '+(R.length-9)+' 站',w*.985,h*.8,h*.058,'right','#8c9aab',0,600);}
    {const y=h*.875,k=h*.125,W=w*.118;c8b(0,y,W,k,'#f4f4f1');c8t(String((G.cfg&&G.cfg.svc)||'----').slice(0,5),W/2,y+k*.54,k*.5,'center','#222',W*.92,800);['模式','測試','查詢','資料'].forEach((t,i)=>{const s=i===2;c8b(W*(i+1)+1,y,W-1,k,s?'#d6cf45':'#2f8ad8');c8t(t,W*(i+1.5),y+k*.54,k*.52,'center',s?'#2a2a10':'#eef6ff',W*.92);});for(let i=0;i<3;i++)c8b(w*(.985)-W*.92*(3-i)+1,y,W*.92-1,k,'#2f8ad8');}
    if(ov||G.atp){c8b(0,0,w,h,null,G.atp?'#ff4a3d':'#ffa726',Math.max(2,h*.02));}},
  // ATP 速度顯示單元：三位數車速（灰白框）、下面紅色小數字是行程（從這趟起點算的公里），左下綠燈。照片右邊的小字看不清楚，留白；「km/h」「km」是遊戲加的單位
  dsp8(w,h){const v=Math.abs(G.v)*3.6,ov=v>G.lim+.5;ctx.fillStyle='#14181d';ctx.fillRect(0,0,w,h);c8b(w*.05,h*.045,w*.9,h*.13,'#59605f');c8t(fmtT(G.clock),w*.92,h*.112,h*.115,'right','#ff6a5a',0,700);
    c8b(w*.05,h*.225,w*.7,h*.47,'#3c4242','#c9ccc8',Math.max(1.5,h*.018));ctx.globalAlpha=.16;c8seg('888',w*.09,h*.275,w*.62,h*.37,'#e8ebe6');ctx.globalAlpha=1;c8seg(String(Math.min(199,Math.round(v))).padStart(3,' '),w*.09,h*.275,w*.62,h*.37,ov?'#ff4636':'#ffd9cf');c8t('km/h',w*.965,h*.6,h*.095,'right','#c9cdc8',0,600);c8b(w*.8,h*.26,w*.13,h*.022,'#6d7371');c8b(w*.8,h*.305,w*.1,h*.022,'#6d7371');ctx.fillStyle=ov?'#ff4636':'#6dff4a';ctx.beginPath();ctx.arc(w*.86,h*.43,h*.028,0,7);ctx.fill();
    c8b(w*.05,h*.745,w*.5,h*.2,'#240b0b');const km=Math.max(0,(G.pos-G.sched[0].st.pos)/1000);c8t(km.toFixed(1),w*.53,h*.855,h*.19,'right','#ff4a3c',0,800);c8t('km',w*.58,h*.86,h*.1,'left','#c9cdc8',0,600);},
  // 左斜台黃綠字小顯示器：停車中輪流「本站／次站」，開車後次站，壓到接近感應子站名開始閃。實車顯示什麼未確認
  led8(w,h){const S=c8St(),two=S[2]===1&&S[1],pg=two&&G.clock%6>=3||S[2]===2||S[2]===3,n=pg?S[1]:S[0],t=pg?'次站':'本站';ctx.fillStyle='#0b0e08';ctx.fillRect(0,0,w,h);const k='#cdf53c';if(n){c8t(t[0],w*.075,h*.29,h*.4,'center',k,0,800);c8t(t[1],w*.075,h*.74,h*.4,'center',k,0,800);if(!(S[3]&&G.clock%1>=.5))c8t(n,w*.575,h*.54,h*.86,'center',k,w*.81,900);}
    ctx.fillStyle='rgba(0,0,0,.3)';const d=Math.max(2,h/20);for(let a=0;a<w;a+=d)ctx.fillRect(a,0,d*.25,h);for(let b=0;b<h;b+=d)ctx.fillRect(0,b,w,d*.25);},
  // 時刻表夾裡的紙（影片：橘黃色格線紙，要停的站塗黃）：只列現在前後 12 站，字才看得清楚
  tt8(w,h){const E=G.sched.filter(e=>!e.st.dep&&!e.boundary),i0=Math.max(0,Math.min(E.length-12,G.k-2)),R=E.slice(i0,i0+12),q=C3.lt==null?1:C3.lt,f=(a,b,c)=>`rgb(${a*q|0},${b*q|0},${c*q|0})`,y0=h*.105,rh=h*.072,ink=f(48,34,18);ctx.fillStyle=f(226,190,138);ctx.fillRect(0,0,w,h);c8t((G.cfg&&G.cfg.svc?G.cfg.svc+' 次':'列車時刻'),w/2,h*.055,h*.06,'center',ink,w*.9,800);
    R.forEach((e,i)=>{const y=y0+i*rh,cur=e===G.sched[G.k]&&!G.doors||G.doors&&e.st.i===G.atIdx;c8b(w*.04,y,w*.92,rh,cur?f(250,214,70):null,f(150,110,66),1);c8t(e.st.n,w*.07,y+rh*.54,rh*.66,'left',ink,w*.42,800);c8t(e.dep||e.arr?fmtT(e.dep||e.arr).slice(0,5):'--',w*.93,y+rh*.54,rh*.66,'right',ink,w*.42,700);});}
});
// 七段數字：每一段自己畫成斜角方條，大字比較清楚
function c8seg(s,x,y,w,h,col){const M={'0':63,'1':6,'2':91,'3':79,'4':102,'5':109,'6':125,'7':7,'8':127,'9':111},cw=w/s.length,a=cw*.78,t=h*.13,g=t*.18;ctx.fillStyle=col;[...s].forEach((c,i)=>{const m=M[c]||0,X=x+i*cw+(cw-a)/2,H=h/2,hz=(yy)=>{ctx.beginPath();ctx.moveTo(X+g+t*.5,yy);ctx.lineTo(X+a-g-t*.5,yy);ctx.lineTo(X+a-g-t*.05,yy+t/2);ctx.lineTo(X+a-g-t*.5,yy+t);ctx.lineTo(X+g+t*.5,yy+t);ctx.lineTo(X+g+t*.05,yy+t/2);ctx.fill();},vt=(xx,yy)=>{const L=H-t*.5-2*g;ctx.beginPath();ctx.moveTo(xx+t/2,yy);ctx.lineTo(xx+t,yy+t*.5);ctx.lineTo(xx+t,yy+L-t*.5);ctx.lineTo(xx+t/2,yy+L);ctx.lineTo(xx,yy+L-t*.5);ctx.lineTo(xx,yy+t*.5);ctx.fill();};
  if(m&1)hz(y);if(m&64)hz(y+H-t/2);if(m&8)hz(y+h-t);const T=y+t*.5+g,B=y+H+g;if(m&32)vt(X,T);if(m&2)vt(X+a-t,T);if(m&16)vt(X,B);if(m&4)vt(X+a-t,B);});}
for(const k of['atp8','dsp8','led8','tt8'])C3W[k]=(g,w,h)=>{const o=ctx;ctx=g;try{C3S[k](w,h);}finally{ctx=o;}};
// ----- 列車防護無線電：按紅色防護按鈕發報，再按一次解除。燈、警示音、訊息；附近列車跟著減速還沒做（待辦） -----
// 操作：點駕駛室裡那台米黃色機器、右下「防護」鍵，或鍵盤 P
const PRS8={n:0,b:''};
const prsOK=()=>!!G&&R3.on&&/^emu(?:[89]00|3000)/.test(r3Self().key)&&!G.resultShown;// EMU800、EMU900、EMU3000 共用；外觀各畫各的
function prsToggle(){if(!prsOK()||G.paused)return;G.prs=G.prs||{on:false,n:0};G.prs.on=!G.prs.on;PRS8.n=0;sfx('click');if(G.prs.on){G.prs.n++;msg('防護無線電發報中','警示約 2 公里內的列車；再按一次解除','#ff6b6b',6);}else msg('防護無線電已解除','','#9be7a1',3);prsUI();}
function prsUI(){const b=document.getElementById('bPrs');if(!b)return;const s=prsOK()?(G.prs&&G.prs.on?'2':'1'):'0';if(s===PRS8.b)return;PRS8.b=s;b.style.display=s==='0'?'none':'';for(const q of b.parentNode.children)q.style.fontSize=s==='0'?'':'11px';for(const q of b.parentNode.children)q.style.padding=s==='0'?'':'0 1px';document.getElementById('bWip').style.flex=s==='0'?'':'1.4';b.classList.toggle('on',s==='2');b.textContent=s==='2'?'防護 ●':'防護';}
// 警示音：防護無線電發報和梅花燈告警是同一套系統，聲音一樣（使用者 2026-12-30）。連續短嗶聲；兩邊同時響也只響一份
function prsBeep(){const n=performance.now();if(n-(G.xwT||0)<165)return;G.xwT=n;if(!soundOn||!AU.ctx)return;tone(2350,.095,'square',.045,0);tone(2350,.095,'sine',.05,0);}
// 每格呼叫：暫停、結束、關聲音就停
function prsTick(){prsUI();if(!prsOK()||!G.prs||!G.prs.on||G.paused)return;prsBeep();}
function prsUIInit(){const r=document.getElementById('wxRow');if(!r||document.getElementById('bPrs'))return;const b=document.createElement('button');b.className='btn';b.id='bPrs';b.style.display='none';b.textContent='防護';b.addEventListener('click',()=>{audioInit();prsToggle();});r.appendChild(b);
  cv.addEventListener('pointerdown',e=>{if(prsOK()&&!EXT&&C3.on&&!C3.pt){const q=cv.getBoundingClientRect();if(W3.cab.hit('prs',(e.clientX-q.left)/q.width,(e.clientY-q.top)/q.height)){audioInit();prsToggle();}}});}
