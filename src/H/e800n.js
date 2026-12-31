// ===== EMU800 精細化（2026-12-29）：外觀看使用者自己拍的照片（ED801、819、829、831、837、838、848、864、871、873、884～887、890、891），
// 門窗、冷氣、車底設備的位置用整節正側面照（ED847～ED848 八節）的比例推：轉向架中心距 14.3 m、軸距 2.3 m、車寬 2.89 m 是原廠規格，其餘公尺數都是推的 =====
const X8={};// EMU900 借用的零件產生器
// s：從兩個轉向架的中點算，往車尾為正；L／R：面向車頭時的左、右側
// 台鐵路徽：圓圈上緣有缺口、中間鋼軌斷面、兩道橫桿（照車側 ED848 和門玻璃的照片自己畫）。原點在圓心、半徑 1、y 往下
window.GL8??=1;
const emb8=(c,f)=>{c.fillStyle=c.strokeStyle=f;c.lineWidth=.17;c.beginPath();c.arc(0,0,.915,-Math.PI/2+.13,Math.PI*1.5-.13);c.stroke();const P=L=>{c.beginPath();L.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));L.slice().reverse().forEach(p=>c.lineTo(-p[0],p[1]));c.closePath();c.fill()};
 P([[.3,-.72],[.47,-.6],[.47,-.45],[.13,-.27],[.11,.4],[.5,.5],[.62,.66]]);P([[.84,-.17],[.84,-.01]]);P([[.56,.13],[.56,.27]])};
const T8={ED:{Lb:18.905,cx:9.03},EMA:{Lb:19.75,cx:9.875},EP:{Lb:19.75,cx:9.875},EMB:{Lb:19.75,cx:9.875}},
 D8S=t=>t=='ED'?[-4.83,.34,5.43]:[-5.36,0,5.36],
 // 車窗 [s, 種類]：0 固定、1 上緣可開（白色橫桿）、2 小圓角霧面窗
 W8S={ED:{L:[[-2.93,1],[-1.59,0],[2.22,1],[3.54,0],[7.26,2]],R:[[-2.91,0],[-1.59,1],[2.22,0],[3.56,0],[7.46,1]]},EMA:{L:[[-8.43,0],[-3.4,0],[-2,1],[2,0],[3.4,0],[8.43,1]],R:[[-8.5,1],[-3.4,0],[-2,0],[2.08,1],[3.48,0],[8.5,0]]},
  EP:{L:[[-8.42,0],[-3.44,0],[-2.05,1],[1.92,0],[3.31,1],[7.93,2]],R:[[-8.42,1],[-3.3,0],[-1.9,0],[2.1,1],[3.47,0],[8.05,2]]}};W8S.EMB=W8S.EMA;
const L8S=t=>t=='ED'?[-3.1,3.75]:[-3.57,3.57],E8S=(t,R)=>t=='ED'?(R?-1.57:2.2):(R?-1.93:1.97);
{SECT.emu800b=SECT.emu800=[[1.4,.95],[1.445,1.12],[1.445,3.15],[1.42,3.33],[1.32,3.46],[1.1,3.545],[.6,3.62],[0,3.65]];ROOFC.emu800=0x565049;
 // ---- 車側貼圖：自己畫的，沒有用照片 ----
 const K=mob?60:96,H_=SY1-SY0;
 const LF8={},LM8={};
 const side8=(t,rt,yb)=>{const{Lb:L,cx}=T8[t],WL=[],tx=ctex(Math.round(L*K),Math.round(H_*K),(c,w,h)=>{const X=v=>v*K,Y=v=>h-(v-SY0)*K,R=(x,y,ww,hh,col,r)=>{c.fillStyle=col;if(r){c.beginPath();c.roundRect(X(x),Y(y+hh),X(ww),X(hh),r*K);c.fill()}else c.fillRect(X(x),Y(y+hh),X(ww),X(hh))},
   grd=(y0,y1,...q)=>{const g=c.createLinearGradient(0,Y(y0),0,Y(y1));q.forEach((v,i)=>g.addColorStop(i/(q.length-1),v));return g};const ft=c.fillText.bind(c);if(rt)c.fillText=(q,x,y)=>{const w=c.measureText(q).width;c.save();c.translate(2*x+w,0);c.scale(-1,1);ft(q,x,y);c.restore()};let sd=7+t.length*13+(rt?5:0);const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,YL='#ecc02c',BL='#4862a8',ln=(x0,y0,x1,y1,col,lw)=>{c.strokeStyle=col;c.lineWidth=lw*K;c.beginPath();c.moveTo(X(x0),Y(y0));c.lineTo(X(x1),Y(y1));c.stroke()};
   // 不鏽鋼側板：上亮下髒、直向髒痕、下緣收進去的一折
   R(0,SY0,L,3,grd(3.45,.95,'#a2a19a','#9b9a93','#94928a','#87827a'));for(let i=0;i<L*9;i++){const x=rnd()*L,a=rnd();c.fillStyle=i%2?`rgba(255,253,246,${.05*a})`:`rgba(62,52,42,${.07*a})`;c.fillRect(X(x),0,(1+rnd()*14)*K/54,h)}
   R(0,.9,L,.22,grd(1.12,.95,'#7c766d','#615a51'));ln(0,1.12,L,1.12,'#6a655d',.012);for(let i=0;i<L*3;i++)R(i/3+.05,1.06,.014,.014,'#5f5a52');ln(0,1.935,L,1.935,'#7e7b73',.012);ln(0,1.95,L,1.95,'#b7b5ad',.01);
   // 車頂線：黃；黃頭多一條藍
   R(0,3.39,L,.09,YL);R(0,3.48,L,.14,'#4b443f');if(yb)R(0,3.325,L,.065,BL);
   const w1=yb?.131:.0875,w0=yb?.044:.0875,wb=(x,w)=>{R(x,1.73+w0,w,w1,YL);R(x,1.73,w,w0,BL)};wb(0,L);
   const gls=(x,y,ww,hh,r)=>{/* GL8＝玻璃半透明，要同時放車內模型才開；駕駛室那段沒有車內，照舊 */if(window.GL8&&!(t=='ED'&&x<2.6)){c.globalCompositeOperation='destination-out';R(x,y,ww,hh,'#000',r);c.globalCompositeOperation='source-over';R(x,y,ww,hh,grd(y+hh,y,'rgba(14,22,26,.46)','rgba(20,30,34,.34)','rgba(34,46,50,.3)'),r)}else R(x,y,ww,hh,grd(y+hh,y,'#10161a','#1b252b','#2c373c'),r);R(x+ww*.12,y+hh*.12,ww*.2,hh*.7,'rgba(165,185,195,.07)',.05);WL.push([x,y,ww,hh])};
   const win=(x,k)=>{if(k==2){R(x-.315,2.23,.63,.47,'#1a1c1d',.2);R(x-.27,2.275,.54,.38,'#8d9b9b',.16);WL.push([x-.27,2.275,.54,.38]);R(x-.05,2.59,.1,.03,'#23282a',.01);return}
     R(x-.625,2.06,1.25,.75,'#c3c3bd',.21);R(x-.612,2.073,1.224,.724,'#141617',.2);gls(x-.565,2.115,1.13,.64,.16);if(k){R(x-.555,2.46,1.11,.055,'#e4e5e2');c.strokeStyle='#d6d8d5';c.lineWidth=.022*K;c.beginPath();c.roundRect(X(x-.55),Y(2.745),X(1.1),X(.28),[.15*K,.15*K,0,0]);c.stroke()}};
   for(const[s,k]of W8S[t][rt?'R':'L'])win(cx+s,k);
   // 車側顯示器外框、兩顆小燈
   for(const s of L8S(t)){R(cx+s-.255,3.02,.51,.2,'#6f6e69',.02);R(cx+s-.235,3.04,.47,.16,'#17181a',.01)}{const x=cx+(t=='ED'?2.07:1.84);for(const y of[3.05,3.13]){R(x-.035,y,.07,.055,'#55534e');R(x-.022,y+.012,.044,.03,'#7b2a20')}}
   for(const s of D8S(t)){const x=cx+s;// 門：深一點的不鏽鋼、上緣黃底細字、兩片直長窗
     for(const e of[-.675,.675])ln(x+e,.95,x+e,3.36,'#6d6a62',.014);R(x-.66,1.06,1.32,2.07,'#4a4842',.05);
     const g=c.createLinearGradient(X(x-.62),0,X(x+.62),0);[['0','#6f6c64'],['.12','#8f8c83'],['.42','#98958c'],['.5','#7d7a72'],['.62','#9a978e'],['.9','#8b887f'],['1','#6a675f']].forEach(v=>g.addColorStop(+v[0],v[1]));R(x-.62,1.1,1.24,1.99,g,.03);R(x-.62,1.1,1.24,.62,'rgba(58,50,40,.2)');
     wb(x-.62,1.24);/* 門上黃條另外貼（doorTop8） */R(x-.62,3.07,1.24,.03,'rgba(12,11,8,.6)');
     for(const e of[-1,1]){const u=x+e*.31;R(u-.232,2.055,.464,.85,'#c0beb6',.13);R(u-.22,2.067,.44,.826,'#121415',.12);gls(u-.185,2.1,.37,.76,.09);R(u-e*.235-.012,1.4,.024,.12,'#3b3933')}R(x-.014,1.1,.028,1.99,'#1f1f1c');R(x-.64,1.05,1.28,.05,'#c9c9c4');R(x-.66,.93,1.32,.12,'rgba(104,76,54,.26)');for(let i=0;i<26;i++){const u=x-.65+rnd()*1.28;R(u,.93+rnd()*.03,.012+rnd()*.03,.05+rnd()*.07,`rgba(${i%3?'96,62,40':'58,46,36'},${.12+rnd()*.22})`,.004)}
     // 車廂號碼牌的底色（號碼另外貼）
     }
   {// 路徽：圓圈、中間鋼軌斷面、左右各一條橫桿（照 801 出廠照的樣子畫）
    const x=cx+E8S(t,rt),y=1.46,r=.168;c.save();c.translate(X(x),Y(y));c.scale(r*K,r*K);emb8(c,BL);c.restore()}
   // 車端小字：形式、皮重、座位、立位只寫照片確認的：ED 皮重 39.59 重 45 空 40；EMA／EMB 座位 56 立位 113；EP 座位 48 立位 115（EP890）；EMB 皮重 39.47 重 50 空 40（第 5 車照片，被貼紙擋到一點，只拍到這一側）；EMA、EP 的皮重沒有照片，不寫
   {const T=(tt,x,y,z)=>{c.fillStyle='rgba(58,84,150,.8)';c.font=`600 ${z*K}px "Noto Sans TC",sans-serif`;c.textAlign='left';c.textBaseline='alphabetic';c.fillText(tt,X(x),Y(y))},nr=rt?L-.55:.3,ne=rt?nr-.15:nr+.4;if(t=='ED'){const q=rt?.62:.5;T('形式 800',q,1.3,.045);T('皮重 39.59公噸',q,1.24,.045);T('　重 45　空 40',q,1.18,.045)}else{const E=t=='EP';T(E?'座位 48':'座位 56',nr,1.25,.05);T(E?'立位 115':'立位 113',nr,1.185,.05);T('E',ne,1.19,.06);if(t=='EMB'&&rt){T('形式 800',.4,1.3,.045);T('皮重 39.47公噸',.4,1.24,.045);T('　重 50　空 40',.4,1.18,.045)}}}
   if(rt&&(t=='EP'||t=='EMB')){const x=cx-8.27,y=1.2;c.strokeStyle='rgba(58,84,150,.85)';c.lineWidth=.007*K;c.beginPath();c.arc(X(x),Y(y),.04*K,0,7);c.stroke();c.fillStyle='rgba(58,84,150,.85)';c.font=`700 ${.055*K}px Arial`;c.textAlign='left';c.textBaseline='alphabetic';c.fillText('2',X(x-.015),Y(y-.02))}
   if(t=='ED'){// 駕駛室側窗（黑底，中間一扇拉窗）、乘務員門
     c.fillStyle='#0d1012';c.beginPath();c.roundRect(X(0),Y(3.14),X(1.27),X(.88),[0,.1*K,.1*K,0]);c.fill();R(-.1,2.26,.3,.88,'#141a1e');gls(.42,2.34,.68,.7,.07);c.strokeStyle='#33383b';c.lineWidth=.03*K;c.beginPath();c.roundRect(X(.4),Y(3.06),X(.72),X(.74),.08*K);c.stroke();ln(.76,2.33,.76,3.05,'#4a5053',.02);
     const x=1.93;R(x-.4,1.02,.8,2.12,'#6b6860',.03);R(x-.355,1.06,.71,2.06,'#918e85',.02);wb(x-.355,.71);R(x-.215,2.16,.43,.85,'#c0beb6',.09);R(x-.2,2.175,.4,.82,'#121415',.08);gls(x-.165,2.21,.33,.75,.05);R(x-.31,1.87,.2,.035,'#33312c',.015);R(x-.33,1.93,.05,.07,'#33312c');R(x-.24,1.18,.48,.15,'#7a776e');for(let i=0;i<4;i++)R(x-.21,1.2+i*.032,.42,.014,'#3d3a34');for(const e of[-.42,.42])ln(x+e,.95,x+e,3.3,'#6d6a62',.012)}
   R(0,SY0,.02,3,'#5e5a53');R(L-.02,SY0,.02,3,'#5e5a53');
   // 車門是獨立的門扇：把畫好的門截下來當門板貼圖，車側挖洞
   {const x0=cx+D8S(t)[0]-.62;LF8[+yb]??=(()=>{const q=ctex(Math.round(1.24*K),Math.round(H_*K),(d,a,b)=>d.drawImage(c.canvas,X(x0),0,X(1.24),h,0,0,a,b));q.em=sideEm([[.125,2.1,.37,.76],[.745,2.1,.37,.76]],1.24);return q})();c.save();c.globalCompositeOperation='destination-out';for(const s of D8S(t)){c.beginPath();c.roundRect(X(cx+s-.615),Y(3.085),X(1.23),X(1.98),.03*K);c.fill()}c.restore()}});tx.em=sideEm(WL,L);return tx};
 // ---- 車門：兩扇對開，開門時往兩邊滑進車體側板後面。sx：往車尾那扇是 +1；userData.s＝開門時往 z 的方向 ----
 const DG8={},leaf8=(t,e,sx,cz)=>DG8[[t,e,sx]]??=(()=>{const P=[],N=[],U=[],I=[],X=e*1.427,v=y=>(y-SY0)/(SY1-SY0),y0=1.09,y1=3.09,Q=(p,nn,uu)=>{const b=P.length/3;p.forEach((q,i)=>{P.push(...q);N.push(...nn);U.push(...uu[i])});const a=p[1].map((x,i)=>x-p[0][i]),d=p[2].map((x,i)=>x-p[0][i]),s=(a[1]*d[2]-a[2]*d[1])*nn[0]+(a[2]*d[0]-a[0]*d[2])*nn[1]+(a[0]*d[1]-a[1]*d[0])*nn[2]>0;I.push(...(s?[b,b+1,b+2,b,b+2,b+3]:[b,b+2,b+1,b,b+3,b+2]))};
  for(const s of D8S(t)){const z=cz-s,z1=z-sx*.618,u1=.5+sx*.618/1.24;Q([[X,y0,z],[X,y0,z1],[X,y1,z1],[X,y1,z]],[e,0,0],[[.5,v(y0)],[u1,v(y0)],[u1,v(y1)],[.5,v(y1)]]);Q([[X,y0,z],[X-e*.04,y0,z],[X-e*.04,y1,z],[X,y1,z]],[0,0,sx],[[.5,v(1.3)],[.501,v(1.3)],[.501,v(1.4)],[.5,v(1.4)]])}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g})();
 // ---- 車頭塗裝 ----
 const I=cvs(cur9([[0,1.40],[.35,1.445],[.66,1.565],[.82,1.72],[.96,1.93],[1.12,2.24],[1.25,2.55],[1.345,2.9],[1.395,3.2],[1.42,3.45],[1.46,3.9]])),O=cvs(cur9([[0,1.06],[.4,1.115],[.745,1.275],[.98,1.51],[1.135,1.735],[1.285,2.06],[1.375,2.42],[1.42,2.85],[1.437,3.2],[1.4448,3.42],[1.46,4]])),
  W=[[0,2.26],[.9,2.26],...cur9([[.97,2.28],[1.02,2.36],[1.17,2.95],[1.175,3.04],[1.12,3.085]]),[0,3.105]],Wi=[[0,2.32],[.89,2.32],...cur9([[.935,2.335],[.97,2.39],[1.11,2.95],[1.112,3.0],[1.08,3.03]]),[0,3.05]],
  // 「800」標誌：花體 8、拱形的 0、當輪子的 0、彎腰騎車的人。照 n01 正側面照和 ED801 描的筆畫 [x,y,半寬]（y 已扣掉照片裡的斜度）
  LG=[[[370,551,2],[430,513,3],[490,468,6],[525,421,10],[530,391,9],[512,368,5],[475,361,3],[425,376,3],[370,413,6],[325,456,11],[308,492,15],[318,535,20],[350,573,24],[385,611,24],[405,656,16],[400,700,11],[375,744,6],[330,788,4],[270,818,3],[205,823,4],[160,810,8],[133,778,10],[132,738,9],[155,689,6],[200,640,4],[260,605,3],[320,575,2],[370,551,2]],[[572,530,2],[535,564,4],[500,605,6],[472,658,9],[458,705,10],[465,741,8]],[[617,500,5],[632,516,10],[636,549,10],[628,592,8],[605,651,6],[570,703,4],[530,738,3],[495,747,3]],[[555,639,4],[600,625,5],[650,608,7],[690,593,8]],[[800,442,2],[838,430,4],[860,445,8],[864,481,8],[850,538,6],[820,600,4],[785,651,3],[745,676,3],[718,675,6],[705,646,9],[708,602,7],[728,547,5],[760,485,3],[800,442,2]],[[815,349,10],[780,375,20],[735,409,24],[700,445,26],[688,487,22],[685,541,16],[668,587,12],[650,633,11],[635,661,8]],[[700,465,22],[745,441,14],[780,430,6]],[[760,445,8],[725,491,10],[700,530,5]],[[815,354,10],[825,401,7],[830,428,6]],[[795,394,6],[812,433,6],[835,421,5]],[[805,431,4],[760,500,4],[700,555,4]],[[848,322,10],[862,306,16],[878,288,8]],[[832,336,4],[830,340,5]]];
 const logo=(p,q)=>{for(const s of LG)for(let i=0;i<s.length-1;i++){const[a,b,w]=s[i],[c,d,v]=s[i+1],l=(c-a)**2+(d-b)**2,t=Math.max(0,Math.min(1,((p-a)*(c-a)+(q-b)*(d-b))/l));if(Math.hypot(p-a-(c-a)*t,q-b-(d-b)*t)<w+(v-w)*t)return 1}return 0};
 const mix=(a,b,t)=>{const p=hx3(a),q=hx3(b);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*Math.max(0,Math.min(1,t))).toString(16).padStart(2,'0')).join('')},sil=y=>mix('#8b8982','#acaba5',Math.round(Math.max(0,Math.min(1,(y-.22)/.85))*200)/200);
 const lens=(a,y,cx,cy,r,on)=>{const d=Math.hypot(a-cx,y-cy)/r;if(d>1)return null;if(d>.8)return d>.95?'#1c1f22':'#3b3f43';if(on){return d<.16?'#dfe2de':d<.42?'#8b9193':d<.48?'#565c5f':'#6d7376'}return d<.22?'#7b8184':d<.3?'#3f4447':d<.55?'#54595c':'#474c4f'};
 // 色帶在側窗上方往後彎到車頂邊，那一段用 x 分不出來，改用離接縫的距離（ED872、ED881 照片反推）：高度 → 外緣、內緣離接縫多遠
 let BO8,BI8;const bd8=()=>{const z=NOSE.emu800.plan.z,o=z(1.375,2.42);BO8=zc([[2.42,o],[2.6,Math.min(.95,o-.12)],[2.75,.83],[3,.665],[3.1,.575],[3.155,.49],[3.23,.4],[3.28,.28],[3.32,.13],[3.345,0]]);BI8=zc([[3.2,z(1.395,3.2)],[3.3,.41],[3.355,.28],[3.39,.13],[3.42,0]])};
 // 車鉤蓋外框 [離中線, 高度]：ED881、ED872、ED829 三張實車斜面照上的黑線，用同一組相機反推回曲面，三張差 1～2 公分。上緣兩端往下彎、側邊微微外鼓、下面內收大圓角
 const HC8=cur9([[0,1.570],[.3,1.568],[.55,1.563],[.68,1.555],[.78,1.540],[.86,1.510],[.907,1.465],[.935,1.405],[.950,1.30],[.955,1.15],[.955,.98],[.952,.86],[.938,.73],[.908,.61],[.868,.51],[.820,.43],[.755,.355],[.690,.312],[.62,.290],[.45,.282],[0,.282]]),
  hc8=(a,y)=>{if(a<.6&&y>.34&&y<1.51||a<.86&&y>.62&&y<1.44)return 9;let m=9;for(let i=0;i<HC8.length-1;i++){const[p,q]=HC8[i],u=HC8[i+1][0]-p,v=HC8[i+1][1]-q,t=Math.max(0,Math.min(1,((a-p)*u+(y-q)*v)/(u*u+v*v||1)));m=Math.min(m,(a-p-u*t)**2+(y-q-v*t)**2)}return Math.sqrt(m)};
 const F8=(A,B)=>(x,y,z)=>{if(!BO8)bd8();const a=Math.abs(x),up=y>3.2?(y>3.42||z>BI8(y)):y>I(a),bd=y>2.42?(y>3.345||z>BO8(y)):y>O(a);
  // 車鉤蓋縫線：外框和中縫（壓在色帶上面）
  if(a<1&&y<1.62&&y>.24){if(hc8(a,y)<.011)return'#131416';if(a<.0055&&y>.282&&y<1.57)return'#232424'}
  if(up){
   if(inR(a,y,.77,3.315,.255,.172,.09)){if(!inR(a,y,.77,3.315,.215,.132,.065))return'#1b1e21';const r=Math.hypot(a-.765,y-3.312);return r<.028?'#eceee9':r<.075?'#a5aaa8':r<.1?'#c9ccc8':r<.113?'#5a5f61':y>3.4?'#62645f':'#777973'}
   if(inR(x,y,0,3.3,.325,.165,.09)){if(!inR(x,y,0,3.3,.283,.123,.062))return'#1b1e21';return'#4b4c48'}
   if(pol(a,y,W)){if(!pol(a,y,Wi))return'#101214';
    // 玻璃裡面：上緣黑底（貼車號）、白色遮陽捲簾、後牆、深灰操作台和頭枕（照 ED801、ED837 畫的）
    if(y>2.925)return'#101315';if(y>2.72)return mix('#6d7677','#828a8a',(y-2.72)/.2);if(y>2.7)return'#59636a';const dy=x<-.42?2.585:x>.42&&x<.98?2.555:2.5;if(y<dy)return y>dy-.012?'#49535a':x>-.424&&x<-.416||x>.416&&x<.424?'#1b2024':'#2a3136';
    if(Math.hypot((x+.1)/.1,(y-2.58)/.115)<1)return'#69726f';if(x>.66&&x<.82&&y>2.6)return'#737d80';if(Math.abs(x+.36)<.01||Math.abs(x-.18)<.01)return'#48535a';return mix('#465158','#546066',(y-2.5)/.2)}
   if(Math.hypot(x,y-2.185)<.016)return'#14161a';
   return lens(a,y,.707,1.915,.178,0)||lens(a,y,.32,1.845,.178,1)||A}
  if(bd)return B;
  // 鉤蓋四條散熱孔（圓角長孔）
  for(let i=0;i<4;i++)if(inR(a,y,.575,.505+i*.052,.125,.014,.013))return'#101214';
  if(a>.95){// 側窗（連到車身的黑色玻璃）、800 標誌
   if(z<1.1&&y>2.2&&y<3.16){const dl=(z-1.03+(y-2.26)*.93)/1.366,q=dl+.09,v=y-3.055,e=q>0&&v>0?Math.hypot(q,v)-.09:Math.max(dl,y-3.145,2.255-y);if(e<.009)return e<-.012?(y<2.45?'#20292e':'#12171b'):'#0b0d0f'}
   // 左右兩側都是字正著讀、人在右邊（右側照 n01、左側照 847 側面照）
   if(y<2.06&&y>1.4&&z>.16&&z<1.2){const p=x>0?120+(1.12-z)/.000967:120+(z-.23)/.000967,q=280+(2.02-y)/.000877;if(p>60&&p<900){if(q<830&&logo(p,q))return'#2b459c';if(q>878&&q<936&&TXT(p,-q,'Taiwan Railways Administration',80,850,-932,-882,'italic 600 78px Arial'))return'#3a529a'}}
   if(z<.012)return'#75736c'}
  return sil(y)};
 Object.assign(HLEN,{emu800:21.325});
 const Z=[[.18,1.95],[.35,2.15],[.81,2.42],[1.2,2.33],[1.5,2.13],[1.86,1.83],[2.52,1.33],[3.12,.84],[3.5,.46],[3.6,.3],[3.65,0]],o={taper:[.9,.09,.12]};
 NOSE.emu800=N3('emu800',2.42,.18,4.4,Z,{...o,id:'emu800',f:F8('#324eac','#f0cd2e')});NOSE.emu800b=N3('emu800',2.42,.18,4.4,Z,{...o,id:'emu800b',f:F8('#f3d633','#30489f')});
 // ---- 車頭平面（俯視）曲線 ----
 // 每個高度一條：正面緩弧到轉折（色帶外緣、鉤蓋邊線），再慢慢放寬，到駕駛室側窗附近才接全寬。數字是用三張實車斜面照（ED872、ED881、ED829）連相機一起反推的，誤差約 1～2 公分；側面輪廓沒有動
 const dk8=zc([[.25,.424],[.65,.476],[1.05,.422],[1.5,.216],[2,.249],[2.5,.27],[3,.247],[3.5,.072]]),pm8=zc([[.2,2.56],[1.05,2.56],[2,4.75],[3.6,2.64]]),pn8=zc([[.2,2.52],[1,2.52],[1.7,3.27],[2.6,1.76],[3.6,2]]),
  // 車頭裙板下緣：離車身接縫多遠、多高（ED881 照片反推）
  sk8=zc([[-.1,.95],[.08,.94],[.476,.673],[.671,.512],[.834,.391],[.984,.299],[1.162,.225],[1.349,.188],[1.7,.18],[3,.18]]);
 const plan8=d=>{const y0=d.yb,y1=d.H,NR=200,NK=72,KS=34,OI=[];for(let i=0;i<=400;i++){const a=i/400*1.4448;OI.push([O(a),a])}
  const xk=y=>{if(y<=OI[0][0])return .945;let l=0,h=400;while(l<h-1){const m=(l+h)>>1;OI[m][0]<=y?l=m:h=m}return Math.max(.945,OI[l][1]+(OI[h][1]-OI[l][1])*Math.min(1,(y-OI[l][0])/((OI[h][0]-OI[l][0])||1)))};
  // 各高度的參數先上下抹順，鉤蓋邊線才不會波浪
  const sm=f=>{let a=[];for(let j=0;j<=NR;j++)a.push(f(y0+(y1-y0)*j/NR));for(let q=0;q<70;q++)a=a.map((v,j)=>j&&j<NR?(a[j-1]+2*v+a[j+1])/4:v);return a},DK=sm(dk8),PM=sm(pm8),PN=sm(pn8),XK=sm(xk);
  let T=[];for(let j=0;j<=NR;j++){const y=y0+(y1-y0)*j/NR,w=Math.max(.001,d.w(y)),zf=d.zf(y),x1=Math.min(XK[j],w*.97),zk=Math.max(zf*.3,zf-DK[j]),m=PM[j],n=PN[j],r=[];
   for(let k=0;k<=NK;k++){if(k<=KS){const t=k/KS;r.push([x1*t,zf-(zf-zk)*Math.pow(t,m)])}else{const t=1-(k-KS)/(NK-KS);r.push([w-(w-x1)*Math.pow(t,n),zk*t])}}
   for(let q=0;q<7;q++){const c=r.map(v=>v.slice());for(let k=0;k<NK;k++){const a=k?c[k-1]:[-c[1][0],c[1][1]],b=c[k+1];r[k][0]=k?(a[0]+2*c[k][0]+b[0])/4:0;r[k][1]=(a[1]+2*c[k][1]+b[1])/4}}T.push(r)}
  // 上下也抹順（去掉一條一條的橫紋），最上緣不動
  for(let q=0;q<10;q++){const c=T.map(r=>r.map(v=>v.slice()));for(let j=1;j<NR-24;j++)for(let k=0;k<=NK;k++)for(const i of[0,1])T[j][k][i]=(c[j-1][k][i]+2*c[j][k][i]+c[j+1][k][i])/4}
  const row=y=>{const v=Math.max(0,Math.min(NR,(y-y0)/(y1-y0)*NR)),j=Math.min(NR-1,v|0);return[j,v-j]},tp=(y,z)=>nzTap(d,y,Math.min(1,z/Math.max(.01,d.zf(y))));
  const at=(k,y)=>{const[j,f]=row(y),q=Math.min(NK-1,k|0),g=k-q,o=[0,0];for(const i of[0,1])o[i]=(T[j][q][i]*(1-g)+T[j][q+1][i]*g)*(1-f)+(T[j+1][q][i]*(1-g)+T[j+1][q+1][i]*g)*f;return o};
  const z=(x,y)=>{x=Math.abs(x);const[j,f]=row(y),g=r=>{let l=0,h=NK;if(x>=r[NK][0])return 0;while(l<h-1){const m=(l+h)>>1;r[m][0]<=x?l=m:h=m}return r[l][1]+(r[h][1]-r[l][1])*(x-r[l][0])/((r[h][0]-r[l][0])||1)},v=g(T[j])*(1-f)+g(T[j+1])*f;return v-tp(y,v)[1]};
  // 網格用：u -1～1（車頭右到左），y 高度 → 含下緣收窄和往上斜的底邊
  const pos=(u,y,raw)=>{const a=at(Math.abs(u)*NK,y),t=tp(y,a[1]),z=a[1]-t[1];return[Math.sign(u)*a[0]*t[0],y<.95&&!raw?.95-(.95-y)*(.95-sk8(z))/(.95-y0):y,z]};return{at,z,pos,NK}};
 for(const k of['emu800','emu800b'])NOSE[k].plan=plan8(NOSE[k]);
 {const g0=noseGeo;noseGeo=function(d){if(!d.plan)return g0(d);if(d.cache)return d.cache;const BK=window.NTX&&NTX[d.id]&&!window.NOBAKE,y0=d.yb,y1=d.H,{at,pos,NK}=d.plan;let T_;
  if(BK){T_=new THREE.Texture(NIMG[d.id]);T_.flipY=false;T_.needsUpdate=true}else{const W=mob?704:1152,H=mob?576:896,S=3;T_=ctex(W,H,c=>{const im=c.createImageData(W,H),cc={},F=(i,j)=>{const u=i/W*2-1,y=y0+(y1-y0)*j/H,a=at(Math.abs(u)*NK,y);const q=d.f(Math.sign(u)*a[0],y,a[1]);return cc[q]??=hx3(q)};
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){let r=0,g=0,b=0;for(let m=0;m<S*S;m++){const p=F(i+(m%S+.5)/S,j+((m/S|0)+.5)/S);r+=p[0];g+=p[1];b+=p[2]}const o=(j*W+i)*4,n=S*S;im.data[o]=r/n;im.data[o+1]=g/n;im.data[o+2]=b/n;im.data[o+3]=255}c.putImageData(im,0,0)});T_.flipY=false;T_.needsUpdate=true}
  T_.colorSpace=THREE.SRGBColorSpace;T_.anisotropy=an;const nu=48,nv=36,P=[],N=[],U=[],I=[],vy=t=>y0+(y1-y0)*(t<.72?t/.72*.8:.8+(t-.72)/.28*.2),s3=(a,b)=>a.map((v,i)=>v-b[i]);
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const y=vy(j/nv),u=i/nu*2-1,h=.012,p=pos(u,y),e=.02,ya=Math.max(y0,Math.min(y1-.05,y-h)),yb=Math.min(y1-.01,ya+2*h);const a=s3(pos(Math.min(1,u+e),(ya+yb)/2,1),pos(Math.max(-1,u-e),(ya+yb)/2,1)),b=s3(pos(u,yb,1),pos(u,ya,1));
   let n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];if(Math.abs(u)==1&&y<=3.15)n=[u,0,0];const l=Math.hypot(...n)||1;P.push(...p);N.push(n[0]/l,n[1]/l,n[2]/l);U.push(i/nu,(y-y0)/(y1-y0))}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,e=a+nu+1,f=e+1;I.push(a,b,e,b,f,e)}
  const b0=P.length/3;P.push(0,.9,0);N.push(0,-1,0);U.push(.03,.3);for(let i=0;i<nu;i++)I.push(b0,i+1,i);
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return d.cache=[g,T_]}}
 // ---- 立體零件 ----
 const q8=(P,N,C,I,v,c)=>{const b=P.length/3,u=[0,1,2].map(k=>v[1][k]-v[0][k]),w=[0,1,2].map(k=>v[2][k]-v[0][k]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1;for(const p of v){P.push(...p);N.push(n[0]/l,n[1]/l,n[2]/l);C.push(...c)}I.push(b,b+1,b+2,b,b+2,b+3)};
 const gr1=li8(0x5a332a),gr2=li8(0x54504b),dn=li8(0x231f1b),fr=li8(0x6c6a64),fr2=li8(0x4f4b45),spr=li8(0x6e665c),bx=li8(0x777a78),bx2=li8(0x6a6d6b),bk=li8(0x211f1c),slv=li8(0x8f8b82),rst=li8(0x5b4334),bg1=li8(0x8a8982),bg2=li8(0x706e67),sst=li8(0x85837c);
 const mk=()=>{const P=[],N=[],C=[],I=[];return{P,N,C,I,B:(a,b,c,d,e,f,g)=>vbox(P,N,C,I,Math.min(a,b),Math.max(a,b),c,d,Math.min(e,f),Math.max(e,f),g),cy:(...a)=>cy8(P,N,C,I,...a),rod:(a,b,w,c)=>prism(P,N,C,I,a,b,w,c),wh:(...a)=>whl(P,N,C,I,...a),q:(v,c)=>q8(P,N,C,I,v,c),
  add(g,z,flip){const b=P.length/3,p=g.attributes.position.array,n=g.attributes.normal.array,c=g.attributes.color.array,s=flip?-1:1;for(let i=0;i<p.length;i+=3){P.push(p[i]*s,p[i+1],p[i+2]*s+z);N.push(n[i]*s,n[i+1],n[i+2]*s);C.push(c[i],c[i+1],c[i+2])}for(const i of g.index.array)I.push(b+i)},geo:()=>cg8(P,N,C,I)}};
 // 冷氣：外端平直的棕色面、兩側斜的銀色格柵板、往車中央一路斜下去。t：離外端的距離，dir：往車中央的 z 方向
 const ac=(G,z0,dir,D=G)=>{const br=li8(0x74604e),be=li8(0x8b7e70),tp=li8(0x81776c),si=li8(0xa3a7a9),gk=li8(0x35332f),gl=li8(0x5d5c57),dk=li8(0x2b2724),
   S=[[0,[[.98,3.54],[.93,3.7],[.81,3.85],[.73,3.92]]],[3.43,[[.98,3.54],[.93,3.7],[.81,3.85],[.73,3.92]]],[4.12,[[.86,3.54],[.8,3.6],[.66,3.655],[.52,3.67]]]],
   Q=(v,c,g=G)=>g.q(dir>0?v:v.slice().reverse(),c),pt=(e,p,t)=>[e*p[0],p[1],z0+dir*t];
  for(let k=0;k<2;k++){const[t0,a]=S[k],[t1,b]=S[k+1];for(const e of[-1,1])for(let i=0;i<3;i++){const v=[pt(e,a[i],t0),pt(e,b[i],t1),pt(e,b[i+1],t1),pt(e,a[i+1],t0)];Q(e>0?v.reverse():v,i==2?tp:be)}Q([pt(-1,a[3],t0),pt(-1,b[3],t1),pt(1,b[3],t1),pt(1,a[3],t0)],tp)}
  {const a=S[0][1],f=[...a.map(p=>pt(-1,p,0)),...a.slice().reverse().map(p=>pt(1,p,0))];Q([f[0],f[1],f[6],f[7]],br);Q([f[1],f[2],f[5],f[6]],br);Q([f[2],f[3],f[4],f[5]],br)}
  for(const e of[-1,1]){// 銀色斜板：t .87～3.43；格柵 .91～2.4；外端小百葉
   const A=[1.2,3.505],Bp=[.815,3.905],L=(u,t,o=0)=>{const x=A[0]+(Bp[0]-A[0])*u+.72*o,y=A[1]+(Bp[1]-A[1])*u+.69*o;return[e*x,y,z0+dir*t]},F=(u0,u1,t0,t1,c,o,g)=>{const v=[L(u0,t0,o),L(u0,t1,o),L(u1,t1,o),L(u1,t0,o)];Q(e>0?v.reverse():v,c,g)};
   F(0,1,.87,3.43,si,0);F(.16,.88,.95,2.38,gk,.008);for(let i=0;i<6;i++)F(.2+i*.115,.235+i*.115,.97,2.36,gl,.014,D);F(.3,.62,2.62,2.86,gk,.008,D);
   for(const t of[.87,3.43]){const v=[[e*1.2,3.505,z0+dir*t],[e*.815,3.905,z0+dir*t],[e*.8,3.8,z0+dir*t],[e*.95,3.5,z0+dir*t]];Q((e>0)==(t<1)?v.reverse():v,be)}
   G.B(e*1.06,e*1.205,3.47,3.508,z0+dir*.87,z0+dir*3.43,li8(0x6b675f));for(const t of[1.1,1.75,2.4,3.05])D.B(e*1.17,e*1.225,3.485,3.545,z0+dir*t-.03,z0+dir*t+.03,dk);
   for(let i=0;i<4;i++)D.B(e*.9,e*(.965-i*.012),3.62+i*.05,3.645+i*.05,z0+dir*.2,z0+dir*.78,dk)}
  for(const t of[.5,3])for(const e of[-.6,.6])D.B(e-.035,e+.035,3.92,3.965,z0+dir*t-.012,z0+dir*t+.012,dk)};
 // 車底設備表 [種類, s0, s1]：b 箱、B 深色內縮箱、g 格柵箱、t 一對銀色風缸端面、k 黑色橫筒、m 管閥、u 只有上半的箱、w 圓形風罩、e 車端箱、n 小箱
 const U8={ED:{L:[['b',-2.9,-2.14],['b',-1.82,-.9],['u',-.84,1.56],['m',-.2,.95],['r',1.82,.22],['n',2.3,2.48],['b',2.67,2.92],['t',4.26,.3],['t',4.9,.3],['n',8.55,9.05]],R:[]},
  EMA:{L:[['B',-4.05,-3],['b',-3,-2.03],['B',-2,-1.6],['b',-1.58,-.7],['b',.14,1.2],['g',1.22,1.66],['b',1.71,2.88],['g',2.98,3.62],['b',3.71,4.31],['n',5.03,5.3],['n',8.9,9.3]],R:[]},
  EP:{L:[],R:[]},
  EMB:{L:[['n',-9.2,-8.8],['B',-4.05,-3.1],['b',-3.08,-2.09],['B',-2.05,-1.6],['b',.12,.73],['g',.79,1.64],['b',1.69,2.83],['g',2.93,3.62],['b',3.7,4.3],['n',5.04,5.35],['n',8.9,9.3]]}};U8.EMB.R=[];
 const under=(G,t,L,cz,D=G,lab=[])=>{under8R(G,D,t,cz,lab);under8R(G,D,t,cz,lab,1,U8L);const{B,cy,rod,wh}=G,d_=D,half=L/2;B(-1.28,1.28,.9,1.0,-half+.1,half-(t=='ED'?2.6:.1),dn);
  // 轉向架照 n12（第 4、3 車）：各車廂其實有差，使用者說先共用這一種。側梁中間低、軸箱是圓蓋加弧形托座、兩側疊層圓錐彈簧、灰色抗蛇行阻尼器、中間圓筒牽引座、垂下的煞車吊臂
  for(const[z,f]of[[cz+7.15,1],[cz-7.15,-1]]){B(-.86,.86,.5,.72,z-.18,z+.18,fr2);for(const e of[-1,1]){const X=e*.9;
    B(e*.8,e*.97,.58,.76,z-.5,z+.5,fr);
    for(const s of[-1,1]){const w=z+s*1.15;rod([e*.885,.67,z+s*.42],[e*.885,.86,z+s*.8],.085,fr);B(e*.8,e*.97,.79,.94,z+s*.74,z+s*1.74,fr);
     if(e>0&&t[1]=='M'){const q=f*s>0?.3:-.3;wh(q,.45,w,.3,.1,gr1,gr2);B(q-.08,q+.08,.45,.74,w-s*.42,w-s*.02,gr2);d_.wh(q+Math.sign(q)*.11,.6,w-s*.26,.1,.03,gr1,gr1)}
     wh(e*.6,.43,w,.43,.065,li8(0x332c27),li8(0x4a4038));wh(e*1.0,.43,w,.16,.06,bg2,bg2);d_.wh(e*1.075,.43,w,.115,.022,bg1,bg1);
     for(let i=0;i<4;i++){const a=i*1.571+.785;d_.B(e*1.05,e*1.07,.43+Math.sin(a)*.137-.012,.43+Math.sin(a)*.137+.012,w+Math.cos(a)*.137-.012,w+Math.cos(a)*.137+.012,fr2)}
     d_.B(e*.95,e*1.05,.56,.9,w-.075,w-.035,fr);d_.B(e*.95,e*1.05,.56,.9,w+.035,w+.075,fr);d_.B(e*.95,e*1.05,.82,.9,w-.075,w+.075,fr);
     for(const d of[-1,1]){const q=w+d*.285;cy(e*.97,q,.09,.47,.81,bg1,6,.12);d_.cy(e*.97,q,.1,.47,.56,bg2,9,.112);d_.cy(e*.97,q,.112,.56,.68,bg1,9,.134);d_.cy(e*.97,q,.142,.68,.71,bg2,9);d_.cy(e*.97,q,.116,.71,.81,bg1,9,.14)}
     for(const d of[-1,1]){d_.rod([e*.98,.29,w],[e*.98,.32,w+d*.17],.042,bg2);d_.rod([e*.98,.32,w+d*.17],[e*.98,.45,w+d*.29],.045,bg2)}}
    cy(e*.985,z,.3,.8,.96,bk,14);B(e*.92,e*1.04,.42,.66,z-.34,z+.3,fr);for(const y of[.47,.54])for(const q of[-.26,.22])d_.B(e*1.03,e*1.055,y,y+.03,z+q,z+q+.03,fr2);
    wh(e*1.1,.66,z+.2*f,.095,.13,bg1,bg2);rod([e*1.14,.63,z+.1*f],[e*1.14,.6,z-.34*f],.058,bg1);rod([e*1.14,.6,z-.34*f],[e*1.14,.575,z-.72*f],.045,bg1);d_.rod([e*1.14,.575,z-.72*f],[e*1.14,.57,z-.84*f],.02,fr2);
    G.q((v=>e>0?v.reverse():v)([[e*1.18,.97,z-1.0*f],[e*1.18,.97,z-.72*f],[e*1.18,.53,z-.8*f],[e*1.18,.53,z-.9*f]].slice()[f>0?'slice':'reverse']()),bg1);B(e*1.02,e*1.178,.53,.97,z-.92*f,z-.8*f,fr);
    d_.B(e*.98,e*1.04,.16,.72,z-.56*f,z-.48*f,fr2);d_.B(e*.9,e*1.02,.2,.42,z-.5*f,z-.42*f,bk);d_.rod([e*.98,.98,z+.52*f],[e*.98,.78,z+.5*f],.05,bg2)}}
  // 車底設備
  for(const[sd,e]of[['L',1],['R',-1]])for(const[k,a,b]of U8[t][sd]){const z0=cz-a,z1=cz-b,X=e*1.24;
   if(k=='b'||k=='B'||k=='g'||k=='e'){const d=k=='B',Y0=k=='e'?.33:.27;B(d?e*.6:e*.66,d?e*1.0:X,Y0,.88,z0,z1,d?bk:k=='e'?li8(0x85857d):(a*10|0)%2?bx:bx2);if(!d){const m=Math.max(1,Math.round((b-a)/.8));for(let i=0;i<m;i++){const u0=z0+(z1-z0)*(i+.06)/m,u1=z0+(z1-z0)*(i+.94)/m;if(k=='g'){D.B(X,X+e*.012,Y0+.08,.82,u0,u1,bk);for(let j=0;j<4;j++)D.B(X+e*.008,X+e*.022,Y0+.08+j*.156,Y0+.1+j*.156,u0,u1,sst);for(let j=0;j<4;j++)D.B(X+e*.008,X+e*.022,Y0+.08,.82,u0+(u1-u0)*j/3-.008,u0+(u1-u0)*j/3+.008,sst)}else{D.B(X,X+e*.014,Y0+.05,.84,u0,u1,k=='e'?li8(0x92938b):(a*10|0)%2?bx2:bx);for(const j of[.18,.82])D.B(X+e*.01,X+e*.035,.62,.74,u0+(u1-u0)*j-.014,u0+(u1-u0)*j+.014,fr2)}}D.B(X-e*.01,X+e*.02,.86,.9,z0,z1,fr2)}}
   if(k=='n')B(e*.8,X,.62,.88,z0,z1,bx);if(k=='u')B(e*.7,X,.64,.88,z0,z1,bx2);
   if(k=='t'){wh(e*.98,.6,z0,b,.26,slv,li8(0x7a756c));D.wh(e*1.245,.6,z0,b*.42,.012,fr2,fr);D.B(e*1.24,e*1.27,.585,.615,z0-.14,z0+.04,bk);D.B(e*.9,e*1.1,.86,.94,z0-.03,z0+.03,fr2)}
   if(k=='r')wh(e*1.0,.64,z0,b,.2,bk,li8(0x3a3732));
   if(k=='w'){wh(e*.98,.58,z0,b,.24,bx2,bk);for(let i=-3;i<4;i++)D.B(e*1.22,e*1.235,.58+i*.09,.6+i*.09,z0-Math.sqrt(b*b-(i*.09)**2)*.92,z0+Math.sqrt(b*b-(i*.09)**2)*.92,bx)}
   if(k=='k'){G.rod([e*1.0,.6,z0],[e*1.0,.6,z1],.2,bk);for(const z of[z0,z1])B(e*.84,e*1.16,.44,.9,z-.02,z+.02,fr2)}
   if(k=='m'){const n=Math.max(2,Math.round((b-a)/.24));for(let i=0;i<n;i++){const z=z0+(z1-z0)*(i+.5)/n;B(e*.95,e*(1.12+(i%2)*.08),.4+(i%3)*.07,.86,z-.08,z+.07,i%2?fr:bx2);if(i%2)D.wh(e*1.2,.46,z,.07,.03,spr,bx)}}}
  // 端部管線、踏梯
  for(const z of t=='ED'?[-half]:[-half,half]){const s=z>0?-1:1;B(-.15,.15,.72,1.0,z-s*.36,z+s*.12,rst);for(const e of[-1,1]){for(let i=0;i<3;i++)D.rod([e*(.42+i*.13),.86,z+s*.1],[e*(.42+i*.13),.5+i*.04,z-s*.12],.022,bk);for(const y of[.4,.64])D.B(e*1.22,e*1.3,y,y+.025,z+s*1.05,z+s*1.35,fr);for(let i=0;i<3;i++){const x=e*(.95+i*.11),P0=[[x,.92,z+s*.1],[x,.55,z+s*.02],[x,.36+i*.03,z-s*.13],[x,.33+i*.03,z-s*.27]];for(let j=0;j<3;j++)D.rod(P0[j],P0[j+1],.024,bk)}}}};
 // 集電弓在 EP 車靠編組中間那一端：從車端往內是白礙子、格柵箱、紅褐礙子、單臂弓（照 2013 年出廠側面照的順序）
 const pan=(G,L)=>{const Z=d=>-L/2+d,{B,cy,rod}=G,mg=li8(0x4b4d4d),k=li8(0x1b1b1b),ri=li8(0x6d3527),wi=li8(0xc9cbc7),T_=5.02,ins=(x,z,y0,h,r,c,n)=>{for(let i=0;i<n;i++)cy(x,z,r,y0+h*i/n,y0+h*(i+.55)/n,c,9,r*.72);cy(x,z,r*.5,y0,y0+h+.03,c,7)};
  B(-1.0,1.0,3.56,3.63,Z(.1),Z(3.6),li8(0x453f3a));ins(.55,Z(.4),3.64,.62,.13,wi,9);cy(.55,Z(.4),.1,4.27,4.34,li8(0x8d6b34),10);ins(.35,Z(.75),3.64,.42,.12,wi,6);rod([.55,4.3,Z(.4)],[.35,4.1,Z(.75)],.02,li8(0x8a4a2a));rod([-.1,3.63,Z(.95)],[-.1,4.15,Z(.95)],.02,sst);
  B(-.7,.15,3.72,4.06,Z(1.18),Z(1.75),li8(0x6f706c));for(let i=0;i<5;i++){B(-.71,.16,3.76+i*.06,3.772+i*.06,Z(1.175),Z(1.755),k)}
  for(const e of[-.55,.55])for(const d of[2.05,3.15])ins(e,Z(d),3.63,.34,.085,ri,5);for(const e of[-.55,.55])rod([e,4.02,Z(1.95)],[e,4.02,Z(3.25)],.035,mg);for(const d of[2.05,3.15])rod([-.62,4.02,Z(d)],[.62,4.02,Z(d)],.045,mg);
  rod([0,4.06,Z(3.0)],[0,4.5,Z(1.85)],.05,mg);rod([.13,4.06,Z(2.8)],[.05,4.42,Z(1.9)],.014,sst);rod([0,4.5,Z(1.85)],[0,T_-.12,Z(2.75)],.03,mg);B(-.09,.09,4.44,4.56,Z(1.78),Z(1.92),mg);for(const e of[-1,1])rod([0,T_-.12,Z(2.75)],[e*.42,T_-.04,Z(2.75)],.016,mg);
  for(const f of[-.17,.17]){const z=Z(2.75)+f;B(-.52,.52,T_-.03,T_,z-.025,z+.025,k);for(const e of[-1,1]){rod([e*.5,T_-.015,z],[e*.74,T_-.05,z],.016,mg);rod([e*.74,T_-.05,z],[e*.88,T_-.22,z],.014,mg)}}
  rod([.35,4.08,Z(.75)],[-.25,4.1,Z(1.45)],.012,k);rod([-.25,4.08,Z(1.75)],[-.4,4.05,Z(2.05)],.012,k)};
 const front=G=>{const d=NOSE.emu800,Z0=(x,y)=>noseZ(d,x,y),{B,rod}=G,k=li8(0x101113),oz=T8.ED.Lb/2-1.21,Q=(x,y,h)=>[x,y,oz+Z0(x,y)+h];// 車頭：雨刷兩支（軸在玻璃下緣、往左上收）、排障板
  for(const p of[-.15,.6]){const tip=[p-.77,2.44],arm=[p-.36,2.345],seg=(a,b,w,h,n=4)=>{for(let i=0;i<n;i++){const f=t=>Q(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,h);rod(f(i/n),f((i+1)/n),w,k)}};seg([p,2.215],arm,.016,.075);seg([p+.03,2.2],[p-.34,2.32],.008,.07);seg(tip,[p-.02,2.29],.011,.04,6);const z=Q(p,2.2,0)[2];B(p-.04,p+.04,2.165,2.235,z-.02,z+.09,k)}
  B(-.02,.02,2.17,2.2,Q(0,2.185,0)[2],Q(0,2.185,.04)[2],k);B(-.62,.62,.07,.22,oz+1.35,oz+1.47,li8(0x2a2825));for(const e of[-1,1]){B(e*.5,e*.9,.1,.4,oz+.3,oz+.9,li8(0x232220));B(e*.5,e*.66,.05,.3,oz+1.1,oz+1.46,li8(0x3a342e))}
  // 車頂天線座
  const z=oz-.12;B(-.16,.36,3.66,3.7,z-.2,z+.2,li8(0x6a4a36));G.cy(.22,z,.085,3.7,3.8,li8(0x5d574f),10)};
 const roofY=x=>{const S=SECT.emu800;x=Math.abs(x);for(let i=S.length-1;i>0;i--)if(x<=S[i-1][0])return S[i][1]+(S[i-1][1]-S[i][1])*(x-S[i][0])/((S[i-1][0]-S[i][0])||1);return 3.3};
 const roof=(G,t,L,cz,D=G)=>{const U=t=='EP'?[[-9.47,1],[6.05,-1]]:t=='ED'?[[-7.4,1],[7.95,-1]]:[[-9.5,1],[9.55,-1]];for(const[s,d]of U)ac(G,cz-s,-d,D);
  // 兩台冷氣中間：順著車身方向的波浪板
  const a=cz-U[0][0]-4.2,b=cz-U[1][0]+4.2,c1=li8(0x665b54),c2=li8(0x423a36);for(let i=-7;i<8;i++){const x=i*.13,y=roofY(x);G.B(x-.038,x+.038,y-.02,y+.02,a,b,c1);D.B(x+.05,x+.08,y-.02,y+.004,a,b,c2)}
  for(const e of[-1,1])G.B(e*1.2,e*1.235,3.485,3.535,-L/2+.05,cz+T8[t].cx-.05,li8(0x3f3935));if(t=='EP')pan(G,L)};
 // 門楣（弧形凸出）、門檻踏條、乘務員門扶手
 const doors=(G,t,cz,D=G)=>{for(const e of[-1,1]){for(const[s,w]of[...D8S(t).map(v=>[v,.66]),...(t=='ED'?[[1.93-9.03,.4]]:[])]){const z=cz-s,n=7;let p=null;for(let i=0;i<=n;i++){const u=i/n*2-1,y=3.2+(w>.5?.13:.09)*(1-u*u),q=[z+u*w,y];if(p){const x0=e*1.44,x1=e*1.475,v=[[x0,p[1]+.02,p[0]],[x1,p[1],p[0]],[x1,q[1],q[0]],[x0,q[1]+.02,q[0]]];G.q(e>0?v.reverse():v,sst);const f=[[x1,p[1],p[0]],[x1,p[1]-.028,p[0]],[x1,q[1]-.028,q[0]],[x1,q[1],q[0]]];D.q(e>0?f.reverse():f,li8(0x8e8b83))}p=q}
    if(w>.5){G.B(e*1.42,e*1.5,1.03,1.075,z-.64,z+.64,sst);G.B(e*1.315,e*1.405,1.02,1.18,z-.63,z+.63,sst);G.B(e*1.32,e*1.42,3.095,3.14,z-.63,z+.63,sst);for(const d of[-.63,.63])G.B(e*1.325,e*1.378,1.18,3.1,z+d-.01,z+d+.01,sst)}else{G.B(e*1.42,e*1.48,1.0,1.03,z-.36,z+.36,sst);for(const d of[-.46,.46]){G.rod([e*1.485,1.25,z+d],[e*1.485,2.75,z+d],.013,sst);for(const y of[1.27,2.73])D.B(e*1.44,e*1.49,y-.015,y+.015,z+d-.012,z+d+.012,sst)}}}}};
 // 車端（n07～n10 照片）：直條折棚一邊 5 摺、白色門框條、爬梯把手、直立方管和灰色頂蓋、上下兩片橡膠擋板各四顆螺絲
 const end8=(G,z,d,D=G)=>{const{B}=G,{rod}=D,bl=li8(0x37322e),b2=li8(0x57504a),st=li8(0x7d7a73),gy=li8(0x65635f),rb=li8(0x34373a),wt=li8(0x9b9c98);B(-.64,.64,1,3.16,z,z+d*.27,li8(0x231f1b));B(-1.4,1.4,.98,1.06,z,z+d*.02,gy);
  for(let i=0;i<5;i++){const y=z+d*(.032+i*.054);for(const e of[-1,1]){D.B(e*.63,e*(i%2?.7:.715),1.02,3.12,y-.017,y+.017,i%2?b2:bl)}D.B(-.68,.68,3.1,3.2-(i%2)*.012,y-.017,y+.017,i%2?b2:bl)}
  for(const e of[-1,1]){B(e*.74,e*.77,1.02,3.24,z,z+d*.05,wt);B(e*.77,e*1.36,1,3.38,z,z+d*.012,st);B(e*1.33,e*1.4,1,3.36,z,z+d*.055,gy);B(e*1.16,e*1.41,3.36,3.47,z,z+d*.075,wt);
   for(const y of[1.3,1.78,2.26,2.74,3.12]){const a=z+d*.09;rod([e*.95,y,a],[e*1.15,y,a],.009,wt);for(const x of[.95,1.15])rod([e*x,y,z],[e*x,y,a],.009,wt)}
   for(const[y0,y1]of[[1.36,1.6],[1.84,2.14]]){B(e*1.3,e*1.425,y0,y1,z,z+d*.09,st);B(e*1.18,e*1.42,y0+.01,y1-.01,z+d*.09,z+d*.262,rb);for(let i=0;i<4;i++)D.B(e*1.42,e*1.436,y0+(y1-y0)*(i+.5)/4-.009,y0+(y1-y0)*(i+.5)/4+.009,z+d*.036,z+d*.054,wt)}}
  B(-.66,.66,3.24,3.42,z,z+d*.014,gy)};
 // 車外門上緣黃條：關門時勿強行進出／Please stay clear of closing doors，靠門縫是夾人圖，兩扇門都不鏡像，外側上角是圓的（2023-01 台中站 4K 影片、EMB847 正側面照）
 let DT8=null;const doorTop8=(t,cz,e,sx)=>{DT8??=LAMB({map:ctex(mob?992:1984,mob?80:160,(c,w,h)=>{const k=w/1.24,a=.61;c.fillStyle='#8b887f';c.fillRect(0,0,w,h);c.fillStyle='#ecc02c';c.beginPath();c.roundRect(0,0,w,h,[.055*k,.055*k,0,0]);c.fill();
   const T=(q,x,ww,y,f)=>{c.save();c.font=f;c.fillStyle='#2a2620';c.textAlign='left';c.textBaseline='middle';c.translate(x*k,y*k);c.scale(ww*k/c.measureText(q).width,1);c.fillText(q,0,0);c.restore()};
   for(const[x,ix]of[[.079,.503],[.767,.644]]){T('關門時勿強行進出',x,.4,.036,'700 '+.042*k+'px "Noto Sans TC",sans-serif');T('Please stay clear of closing doors',x,.4,.071,'600 '+.0245*k+'px Arial,sans-serif');DEC8.icon(c,DEC8.man,ix*k,.004*k,.093*k,.092*k,700,600)}
   c.fillStyle='#1f1f1c';c.fillRect(a*k,0,.02*k,h)})});
  const g=DG8[['t',t,e,sx]]??=(()=>{const P=[],N=[],U=[],I=[],x=e*1.4285;for(const s of D8S(t)){const z=cz-s,b=P.length/3;for(const[k,y,v]of[[0,2.97,0],[1,2.97,0],[1,3.07,1],[0,3.07,1]]){P.push(x,y,z-sx*.618*k);N.push(e,0,0);U.push(.5+e*sx*.618/1.24*k,v)}I.push(...(e*sx>0?[b,b+1,b+2,b,b+2,b+3]:[b,b+2,b+1,b,b+3,b+2]))}
   const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g})();return new THREE.Mesh(g,DT8)};
 // 開門時從外面看得到的車內（簡化版；坐進車內時換成 int8.js 的完整模型）。座位排法跟 int8.js 同一套，z＝−s
 const SH8={},SHM8=new THREE.MeshBasicMaterial({vertexColors:true}),shell8=(t,yb)=>SH8[t+yb]??=(()=>{const G=mk(),F=1.184,HW=1.31,CE=3.334,ED=t=='ED',cx=T8[t].cx,D=D8S(t),a=ED?-6.0:-9.7,b=9.7,SP=.441,[wl,fl,ce,wn,st,bu,rd,yl,wt,sv,yb8]=[0xd9d8d2,0x8399a6,0xc9c8c1,0x232b30,0x8f8d86,0x26355a,0x96303a,0xd8a52c,0xf6f8f8,0xa9adaf,0xe0b92a].map(li8),
  // 只畫朝車內的一面：開門那側不會擋住視線
  W=(e,x,s0,s1,y0,y1,c)=>{const v=[[e*x,y0,-s1],[e*x,y0,-s0],[e*x,y1,-s0],[e*x,y1,-s1]];G.q(e>0?v:v.slice().reverse(),c)},q=(v,c)=>{G.q(v,c);G.q(v.slice().reverse(),c)},bx=(x0,x1,y0,y1,s0,s1,c)=>G.B(x0,x1,F+y0,F+y1,-s1,-s0,c),
  bench=(e,s0,n,red)=>{bx(e*.81,e*1.3,0,.3,s0,s0+n*SP,sv);for(let i=0;i<n;i+=2){const c=red(i)?rd:bu,u=s0+i*SP+.01,v=s0+(i+2)*SP-.01;bx(e*.74,e*1.27,.36,.48,u,v,c);bx(e*1.14,e*1.28,.48,1.1,u,v,c)}},
  trans=(e,s,d)=>{bx(e*.36,e*1.25,.36,.48,Math.min(s,s+d*.46),Math.max(s,s+d*.46),bu);bx(e*.36,e*1.25,.45,1.12,Math.min(s,s-d*.09),Math.max(s,s-d*.09),bu);bx(e*.76,e*.84,0,.36,s+d*.2-.03,s+d*.2+.03,sv)};
  q([[-HW,F,-b],[HW,F,-b],[HW,F,-a],[-HW,F,-a]],fl);q([[-1.12,CE,-b],[1.12,CE,-b],[1.12,CE,-a],[-1.12,CE,-a]],ce);
  for(const e of[-1,1]){let p=a;const w=W8S[t][e>0?'L':'R'].filter(v=>v[1]!=2);for(const d of[...D,99]){const n=Math.min(b,d-.66);W(e,HW,p,n,F,CE,wl);for(const[s]of w)if(s>p&&s<n)W(e,HW-.004,s-.6,s+.6,2.09,2.8,wn);if(d<90){W(e,1.36,d-.63,d+.63,F,3.03,st);W(e,1.356,d-.63,d+.63,1.77,1.91,yb8);for(const k of[-.31,.31])W(e,1.356,d+k-.19,d+k+.19,2.1,2.86,wn);W(e,HW,d-.66,d+.66,3.02,CE,wl);bx(e*.9,e*1.3,.001,.006,d-.6,d+.6,yl);for(const k of[-.86,.86])G.rod([e*.72,F+.35,-d-k],[e*.86,CE-.05,-d-k],.017,sv)}p=d+.66}
   q([[e*.98,CE-.012,-b+.4],[e*.98,CE-.012,-a-.4],[e*.78,CE-.012,-a-.4],[e*.78,CE-.012,-b+.4]],wt);G.rod([e*.6,F+1.86,-b+.2],[e*.6,F+1.86,-a-.2],.014,sv);
   if(!ED)for(const[s0,n,hd,tl]of[[D[0]-.9-6*SP,6,0,1],[D[0]+.9,8,1,1],[D[1]+.9,8,1,1],[D[2]+.9,t=='EP'?2:6,1,0]]){const r0=e>0&&hd,r1=e<0&&tl,z=s0+n*SP;if(r0)bx(e*.42,e*.8,.001,.006,s0-.2,s0+2*SP,yl);if(r1)bx(e*.42,e*.8,.001,.006,z-2*SP,z+.2,yl);if(yb)bench(e,s0,n,i=>r0&&i<2||r1&&i>=n-2);else{if(hd)bench(e,s0,2,()=>r0);if(tl)bench(e,z-2*SP,2,()=>r1);if(n>2){const u=hd?s0+2*SP:s0,v=tl?z-2*SP:z,m=(u+v)/2+(hd&&tl?0:hd?-.12:.12);trans(e,m-.13,-1);trans(e,m+.13,1)}}}
   else{const s0=e>0?D[0]+.9:D[1]-.9-4*SP;bx(e*1.08,e*1.28,.42,1.1,s0,s0+4*SP,bu);bench(e,D[1]+.9,4,()=>1);bx(e*.42,e*.8,.001,.006,D[1]+.7,D[1]+.9+4*SP,yl)}}
  for(const d of D)G.rod([0,F,-d],[0,CE,-d],.018,sv);if(t=='EP')for(const e of[-1,1])q([[e*.5,F,-(D[2]+2.0)],[e*HW,F,-(D[2]+2.0)],[e*HW,CE,-(D[2]+2.0)],[e*.5,CE,-(D[2]+2.0)]],wl);if(ED)q([[-HW,F,-(D[2]+.8)],[.35,F,-(D[2]+.8)],[.35,CE,-(D[2]+.8)],[-HW,CE,-(D[2]+.8)]],wl);
  for(const s of[a,b])q([[-HW,F,-s],[HW,F,-s],[HW,CE,-s],[-HW,CE,-s]],wl);return G.geo()})();
 X8.mk=mk;const cache={},car8=(key,t)=>{const id=key+t;if(cache[id])return cache[id].clone();UMAT??=LAMB({vertexColors:true});const ED=t=='ED',yb=key=='emu800b',{Lb,cx}=T8[t],L=ED?21.325:19.75,bz=ED?-1.21:0,cz=bz+Lb/2-cx,g=new THREE.Group,sh=m=>{m.castShadow=true;g.add(m);return m},M=r=>{const m=SLAM(side8(t,r,yb));m.alphaTest=window.GL8?.05:.5;if(window.GL8)m.transparent=true;return m};
  const tb=new THREE.Mesh(tubeGeo(Lb,'emu800'),[M(0),car8.rf??=LAMB({color:ROOFC.emu800}),M(1)]);tb.position.z=bz;if(window.GL8)tb.renderOrder=-5;sh(tb);
  for(const e of[1,-1])for(const sx of[1,-1]){const m=new THREE.Mesh(leaf8(t,e,sx,cz),LM8[+yb]??=(()=>{const q=SLAM(LF8[+yb]);q.polygonOffset=true;q.polygonOffsetFactor=2;q.polygonOffsetUnits=2;/* 門板往後讓一點，門上黃條才不會閃，也不會透出車側 */if(window.GL8){q.transparent=true;q.alphaTest=.05}return q})());m.name='dr';m.userData={e,s:-sx};if(window.GL8)m.renderOrder=-6;m.add(doorTop8(t,cz,e,sx));g.add(m)}
  {const m=new THREE.Mesh(shell8(t,yb),SHM8);m.name='sh';m.visible=!!window.GL8;m.position.z=cz;g.add(m)}
  if(ED){const[ng,nt]=noseGeo(NOSE[key]),n=new THREE.Mesh(ng,LAMB({map:nt}));n.position.z=bz+Lb/2;sh(n)}
  const uk=t;let ug=car8.u?.[uk];if(!ug){const G=mk(),D=mk(),W=[];under(G,t,L,cz,D,W);roof(G,t,L,cz,D);doors(G,t,cz,D);if(ED)front(G);end8(G,bz-Lb/2,-1,D);if(!ED)end8(G,Lb/2,1,D);ug=[G.geo(),D.geo(),uv8(W,512,128)];(car8.u??={})[uk]=ug}
  sh(new THREE.Mesh(ug[0],UMAT));{const m=new THREE.Mesh(ug[1],UMAT);m.name='near';m.add(new THREE.Mesh(ug[2],un8Tex()));g.add(m)}g.userData={L,key,t8:t};return(cache[id]=g).clone()};
 {const c0=carOf;carOf=function(k,h,p,opt,...r){return k=='emu800'||k=='emu800b'?car8(k,h?'ED':p?'EP':opt||'EMA'):c0(k,h,p,opt,...r)}}
 // 編組：ED＋EMA＋EP＋EMB＋EMB＋EP＋EMA＋ED，後半反向（集電弓都在靠編組中間那端）
 {const t0=trainOf;trainOf=function(type,opt={}){if(type!='emu800'&&type!='emu800b')return t0(type,opt);const n=opt.n||8,Q=['ED','EMA','EP','EMB'],L=[];for(let i=0;i<n;i++){const j=Math.min(i,n-1-i);L.push(car8(type,Q[Math.min(3,j)]))}let d=0;L.forEach((c,i)=>{const u=c.userData,l=u.L;c.userData={key:u.key,t8:u.t8,L:l,d:d+l/2,flip:i>0&&i>=n/2};d+=l+.55});return{cars:L,len:d-.55,type}}}}
// 車內、顯示器共用的門窗位置（離車體前端的距離）
const DX8=(H,L)=>{const t=H?'ED':'EMA';return D8S(t).map(s=>T8[t].cx+s)},WX8=(H,L,p)=>{const t=H?'ED':'EMA';return W8S[t].R.map(v=>T8[t].cx+v[0])};
const door8t=(c,on,dt,op)=>{const q0=performance.now(),jump=!(q0-(c.dAt??0)<700);c.dAt=q0;/* 剛才沒在畫（人在駕駛室）：門直接是現在該有的樣子，不要切出來才慢慢關 */const d=c.d8o??={1:0,[-1]:0},L=c.l8d??=c.children.filter(m=>m.name=='dr'||m.name=='sh');for(const e of[1,-1]){const t=on(e)?1:0;if(op!=null)d[e]=t*op;/* 自己這列：照開關門聲音的時間走（glue.js doorOp） */else if(jump)d[e]=t;else if(d[e]!=t)d[e]=t?Math.min(1,d[e]+dt/2.4):Math.max(0,d[e]-dt/2.6)}for(const m of L)if(m.name=='sh')m.visible=!!window.GL8||d[1]>0||d[-1]>0;else{const t=d[m.userData.e];m.position.z=m.userData.s*.585*t*t*(3-2*t)}};
