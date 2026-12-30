// ===== EMU900 精細化（2026-12-30）=====
// 門窗、標誌、號碼、車頂、車下位置：東側照 EMU907 十節正側面照（B，只看樣子量比例），西側照維基共享 EMU902 十節（CC BY-SA 4.0，只看樣子自己畫），近況用使用者照片核對。貼圖全部自己畫。
// 第 1 車在南端、第 10 車在北端。u：站在那一側面向車，離中間車門往右的公尺數。東側 u 往北、西側 u 往南
// 每側兩端的東西：w 大窗、o 小橢圓窗（用途未確認）、g 路徽、G 路徽下面接車號、q 路徽旁的橢圓窗、n 車號在綠帶下、c 圓圈 1／2（用途未確認）、t 重量表。第 3 車東側、第 4 車東側照片看不到車號，不畫
const S9={E:{1:['ct','wgn'],2:['oct','wgn'],3:['wct','w'],4:['wct','wg'],5:['wgn','oct'],6:['w','wgnc'],7:['wgn','wct'],8:['wgn','wct'],9:['wgn','oct'],10:['wgn','ct']},
 W:{1:['wgn','c'],2:['wgn','o'],3:['wgn','w'],4:['wgn','w'],5:['wc','wG'],6:['wGc','o'],7:['wct','wgn'],8:['wct','wgn'],9:['qgnc','w'],10:['ct','wgn']}};
const LN9=1.7,L9=19.75,LE9=19.6+LN9,C9=n=>n==1||n==10?9.38:9.875,ED9=n=>n==1||n==10,D9S=n=>ED9(n)?5.5:5.42,W9U=n=>ED9(n)?[-3.48,-2.06,2.07,3.52]:[-3.46,-2.05,2.02,3.43],P9N={1:'50ED',2:'50EM',3:'45EP',4:'50EM',5:'45EM',6:'45EP',7:'50EM',8:'45EP',9:'50EM',10:'50ED'};
// 同一個工廠型號在一組裡的流水號：ED 1、2，EM 1～5，EP 1～3
const T9N={1:1,2:1,3:1,4:2,5:3,6:2,7:4,8:3,9:5,10:2};
// 車體前端是 +z。第 1～9 車的前端朝南、第 10 車的前端朝北。e＝1 是 x>0 那側
const sd9=(n,e)=>(n==10?e<0:e>0)?'E':'W',x9=(n,e,u)=>C9(n)+e*u;
let led9=()=>{};const X9={},MK=i=>[i%8*128,260+(i>>3)*128,128,128];// 給車內用的點矩陣工具
{const IM9=new Image;if(window.TEX&&TEX.e9mk){pend++;IM9.onload=IM9.onerror=()=>loaded++;IM9.src=TEX.e9mk}
 const K=mob?60:96,H_=SY1-SY0,GN='#70d62c',DK='#44484b',GM=(GB9[0]+GB9[1])/2,GH=GB9[1]-GB9[0];
 const side9=(n,e)=>{const E=sd9(n,e),ED=ED9(n),L=ED?LE9-LN9:L9,WL=[],q=S9[E][n],rt=e<0,tx=ctex(Math.round(L*K),Math.round(H_*K),(c,w,h)=>{const X=v=>v*K,Y=v=>h-(v-SY0)*K,ux=u=>x9(n,e,u);
   const R=(x,y,ww,hh,col,r)=>{c.fillStyle=col;if(r){c.beginPath();c.roundRect(X(x),Y(y+hh),X(ww),X(hh),r*K);c.fill()}else c.fillRect(X(x),Y(y+hh),X(ww),X(hh))},B=(x,y,ww,hh,col,r)=>R(x-ww/2,y-hh/2,ww,hh,col,r),ln=(x0,y0,x1,y1,col,lw)=>{c.strokeStyle=col;c.lineWidth=lw*K;c.beginPath();c.moveTo(X(x0),Y(y0));c.lineTo(X(x1),Y(y1));c.stroke()},
    T=(s,x,y,z,f='600',al='left')=>{c.save();c.translate(X(x),Y(y));if(rt)c.scale(-1,1);c.font=`${f} ${z*K}px "Noto Sans TC",Arial,sans-serif`;c.textAlign=al;c.textBaseline='middle';c.fillText(s,0,0);c.restore()};let sd=11+n*17+(rt?5:0);const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
   const g=c.createLinearGradient(0,Y(3.5),0,Y(.95));['#b3b5b5','#a9abab','#a0a1a0','#918f8b'].forEach((v,i)=>g.addColorStop(i/3,v));R(0,SY0,L,3,g);
   for(let i=0;i<L*7;i++){const x=rnd()*L,a=rnd();c.fillStyle=i%2?`rgba(255,255,250,${.06*a})`:`rgba(60,56,50,${.05*a})`;c.fillRect(X(x),0,(1+rnd()*16)*K/54,h)}
   R(0,.9,L,.13,'#77736c');ln(0,3.3,L,3.3,'#85837c',.014);ln(0,3.316,L,3.316,'#d3d2cc',.01);ln(0,2.03,L,2.03,'rgba(110,108,102,.45)',.008);ln(0,2.022,L,2.022,'rgba(214,213,207,.5)',.006);R(0,3.42,L,.2,'#a19f99');
   R(0,SY0,.02,3,'#6d6a64');R(L-.02,SY0,.02,3,'#6d6a64');R(0,GB9[0],L,GH,GN);// 端緣先畫，綠帶蓋過去才不會在接縫斷掉
   const gls=(x,y,ww,hh,r)=>{const g=c.createLinearGradient(0,Y(y+hh/2),0,Y(y-hh/2));g.addColorStop(0,'#0e1316');g.addColorStop(1,'#263036');B(x,y,ww,hh,g,r);R(x-ww*.36,y-hh*.36,ww*.2,hh*.7,'rgba(165,185,195,.07)',.05);WL.push([x-ww/2,y-hh/2,ww,hh])},
    win=(x,ww=1.24,hh=.74)=>{B(x,2.49,ww+.03,hh+.03,'#cfcfca',.23);B(x,2.49,ww,hh,'#15181a',.215);gls(x,2.49,ww-.11,hh-.11,.165)};
   for(const u of W9U(n))win(ux(u));
   // 兩端
   q.forEach((s,i)=>{const d=i?1:-1,cab=ED&&s.indexOf('w')<0;if(cab){// 駕駛室側窗（直的長圓窗）、乘務員門
      const a=ux(d*8.68),b=ux(d*7.93);B(a,2.52,.53,.92,'#cfcfca',.22);B(a,2.52,.5,.89,'#15181a',.2);gls(a,2.52,.4,.79,.16);
      B(b,2.05,.74,2.14,'#7d7b76',.03);B(b,2.03,.6,2.04,'#3c3d3c',.02);B(b-.012,2.12,.54,1.86,'#8f8e89',.02);B(b,GM,.54,GH,GN);B(b,1.93,.16,.022,'#cfcfca');B(b,2.57,.44,.84,'#d2d2cd',.1);B(b,2.57,.41,.81,'#15181a',.09);gls(b,2.57,.35,.75,.07);B(b,1.095,.58,.05,'#cfcfca');B(b,1.135,.58,.03,'#77766f');B(b,1.24,.3,.02,'#8d8c86')}
     else if(s.includes('w'))win(ux(d*(ED?7.67:7.46)));if(/[oq]/.test(s)){const x=ux(d*(s.includes('q')?7.9:8.15));B(x,2.5,.68,.48,'#c9c9c4',.2);B(x,2.5,.65,.45,'#15181a',.19);gls(x,2.5,.56,.36,.15)}
     const lx=ux(d*(ED?9.15:9.02));if(/[gG]/.test(s)){const y=2.47,r=.17;c.strokeStyle=DK;c.lineWidth=.026*K;for(const[a,b]of[[-1.42,-.1],[Math.PI+.1,Math.PI+1.42],[.12,Math.PI-.12]]){c.beginPath();c.arc(X(lx),Y(y),r*K,a,b);c.stroke()}B(lx,y+.105,.1,.05,DK,.02);B(lx,y+.0,.028,.2,DK);B(lx,y-.09,.17,.024,DK,.008);B(lx,y-.078,.08,.024,DK);for(const f of[-1,1])B(lx+f*.09,y+.024,.165,.024,DK);B(lx,y-.026,.34,.024,DK)}
     if(s.includes('c')){const x=ux(d*(cab?8.43:ED?7.9:8.3)),y=1.27;c.strokeStyle='#5a5c5c';c.lineWidth=.008*K;c.beginPath();c.arc(X(x),Y(y),.042*K,0,7);c.stroke();c.fillStyle='#55585a';T((E=='E')==(n<5)?'1':'2',x,y,.062,'600','center')}
     if(s.includes('t')){// 重量表：只寫照片讀得到的；第 5 車照片 900、36.52、45、35
      const x=ux(d*(cab?8.95:9.3)-.12);c.fillStyle='#5a5c5c';T('形式 900',x,1.33,.042);if(n==5){T('皮重 36.52公噸',x,1.28,.042);T('重 45　空 35',x,1.23,.042)}else{T('皮重',x,1.28,.042);T('重'+(P9N[n][0]=='5'?' 50　空 40':''),x,1.23,.042)}}});
   // 車側顯示器外框（黑色圓角）、上下兩顆側燈
   for(const u of[-3.45,3.45]){const x=ux(ED?u*1.02:u);B(x,3.12,.98,.27,'#8a8983',.085);B(x,3.12,.96,.25,'#0b0c0d',.075)}{const x=ux(1.52);B(x,3.13,.075,.17,'#75736d',.012);B(x,3.165,.04,.04,'#54201b',.02);B(x,3.095,.036,.036,'#2b2c2d',.018)}
   // 綠帶下面的小扣件
   for(const u of ED?[-3.95,1.55,7.1]:[-3.9,1.5,6.95]){const x=ux(u);c.strokeStyle='rgba(74,74,68,.85)';c.lineWidth=.008*K;c.strokeRect(X(x-.036),Y(1.425),X(.072),X(.15));B(x,1.285,.072,.014,'#33332f')}
   for(const v of[-1,0,1]){const x=ux(v*D9S(n));for(const s of[-1,1])ln(x+s*.7,.95,x+s*.7,3.3,'#8b8982',.012);B(x,2.06,1.36,2.02,'#7a7873',.07);B(x,2.06,1.31,1.98,'#b7b5ae',.05);B(x,2.05,1.24,1.93,'#55534f',.03);
     const g=c.createLinearGradient(X(x-.6),0,X(x+.6),0);[['0','#85837d'],['.15','#aaa8a2'],['.45','#a3a19b'],['.5','#8a8882'],['.6','#aaa8a2'],['1','#807e78']].forEach(k=>g.addColorStop(+k[0],k[1]));B(x,2.05,1.2,1.9,g,.02);B(x,GM,1.2,GH,GN);
     for(const s of[-1,1]){const y=x+s*.305;B(x+s*.312,2.925,.46,.078,'#585d62',.008);B(y,2.47,.46,.78,'#8e8c86',.115);B(y,2.47,.445,.765,'#15181a',.1);gls(y,2.47,.37,.69,.07);B(x+s*.077,1.3,.048,.105,'#c3c1ba',.02);B(x+s*.077,1.3,.024,.076,'#55524c',.012)}
     B(x,2.05,.04,1.9,'#1c1f22');B(x,1.06,1.3,.05,'#cfd0cd');B(x,1.0,1.36,.08,'#8d8a83')}
   for(let i=0;i<4;i++)B(L*(i+.5)/4+.3,1.09,.03,.03,'#4b4c4b');
   if(!car9.lf){const x0=ux(0)-.62;car9.lf=ctex(Math.round(1.24*K),Math.round(H_*K),(d,a,b)=>d.drawImage(c.canvas,X(x0),0,X(1.24),h,0,0,a,b));car9.lf.em=sideEm([[.08,2.125,.37,.69],[.79,2.125,.37,.69]],1.24)}
   c.save();c.globalCompositeOperation='destination-out';for(const v of[-1,0,1]){c.beginPath();c.roundRect(X(ux(v*D9S(n))-.615),Y(3.02),X(1.23),X(1.95),.055*K);c.fill()}c.restore();
   });tx.em=sideEm(WL,L);return tx};
 // ---- 車門：每扇是獨立的門板，開門時滑進車體側板後面 ----
 // sx：往車尾那扇（圖上往右）是 +1。userData.s＝開門時往 z 的方向
 const leaf9=(n,e,sx,zq9)=>(car9.lg9??={})[[n==1||n==10,n==10?-e:e,sx,n==10]]??=(()=>{const P=[],N=[],U=[],I=[],X=e*1.427,v=y=>(y-SY0)/(SY1-SY0),Q=(p,nn,uu)=>{const b=P.length/3;p.forEach((q,i)=>{P.push(...q);N.push(...nn);U.push(...uu[i])});const a=p[1].map((x,i)=>x-p[0][i]),d=p[2].map((x,i)=>x-p[0][i]),s=(a[1]*d[2]-a[2]*d[1])*nn[0]+(a[2]*d[0]-a[0]*d[2])*nn[1]+(a[0]*d[1]-a[1]*d[0])*nn[2]>0;I.push(...(s?[b,b+1,b+2,b,b+2,b+3]:[b,b+2,b+1,b,b+3,b+2]))};
  for(const w of[-1,0,1]){const z=zq9(w*D9S(n)),z1=z-sx*.615,u1=.5+sx*.615/1.24,y0=1.06,y1=3.03;Q([[X,y0,z],[X,y0,z1],[X,y1,z1],[X,y1,z]],[e,0,0],[[.5,v(y0)],[u1,v(y0)],[u1,v(y1)],[.5,v(y1)]]);Q([[X,y0,z],[X-e*.045,y0,z],[X-e*.045,y1,z],[X,y1,z]],[0,0,sx],[[.5,v(1.5)],[.501,v(1.5)],[.501,v(1.6)],[.5,v(1.6)]])}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g})();
 // ---- 冷氣（外端是蒸發器、內端是冷凝器和兩個風扇）、車頂 ----
 const sv=li8(0xb9b8b2),sv2=li8(0xa3a19b),dk=li8(0x2b2c2d),gy=li8(0x7d7f7e),rfc=li8(0x6e6f6d),wt=li8(0xa9aaa6);
 const ac9=(G,D,zc,d)=>{const P=(e,x,y,t)=>[e*x,y,zc+d*t],Q=(g,v,c,f)=>g.q(f?v:v.slice().reverse(),c);// t：離中心往外端
  const A=[1.02,3.55],B1=[1.02,3.72],C1=[.72,4.0],t1=1.2,t0=-1.12,o1=1.52,o0=-1.55;
  for(const e of[-1,1]){const f=(e>0)==(d<0);Q(G,[P(e,...A,o0),P(e,...A,o1),P(e,...B1,o1-.05),P(e,...B1,o0+.12)],sv2,f);Q(G,[P(e,...B1,o0+.12),P(e,...B1,o1-.05),P(e,...C1,t1),P(e,...C1,t0)],sv,f);
   // 內半邊：斜板是長條格柵，直板是網子；外半邊：小百葉
   const S=(u,t,o=.008)=>P(e,B1[0]+(C1[0]-B1[0])*u+.68*o,B1[1]+(C1[1]-B1[1])*u+.72*o,t);Q(D,[S(.14,-1.02),S(.14,.16),S(.88,.16),S(.88,-.98)],dk,f);for(let i=0;i<5;i++)Q(D,[S(.16+i*.15,-1.02,.016),S(.16+i*.15,.16,.016),S(.23+i*.15,.16,.016),S(.23+i*.15,-1.02,.016)],sv,f);for(const t of[-.62,-.22])Q(D,[S(.14,t-.02,.018),S(.14,t+.02,.018),S(.88,t+.02,.018),S(.88,t-.02,.018)],sv,f);
   const V=(y0,y1,a,b,c,o)=>Q(D,[P(e,1.02+o,y0,a),P(e,1.02+o,y0,b),P(e,1.02+o,y1,b),P(e,1.02+o,y1,a)],c,f);V(3.58,3.69,-1.05,.02,dk,.006);V(3.58,3.69,.2,.62,sv2,.012);for(let i=0;i<4;i++)V(3.59+i*.026,3.6+i*.026,.22,.6,dk,.016);
   for(const t of[-1.3,.1,1.32])D.B(e*1.02,e*1.12,3.54,3.7,zc+d*t-.05,zc+d*t+.05,gy);
   // 兩側斜斜蓋到車頂邊的白板
   Q(G,[P(e,1.42,3.4,o0-.2),P(e,1.42,3.4,o1+.12),P(e,1.04,3.63,o1),P(e,1.04,3.63,o0-.1)],sv,f);for(const[t,t2,k]of[[o1+.12,o1,1],[o0-.2,o0-.1,0]])Q(G,[P(e,1.42,3.4,t),P(e,1.0,3.5,t),P(e,1.04,3.63,t2),P(e,1.04,3.63,t2)],sv2,f==!!k)}
  for(const[a,b,c0]of[[o1,t1,1],[o0,t0,0]]){const f=(d>0)==!!c0,b0=c0?a-.05:a+.12;Q(G,[P(-1,...A,a),P(1,...A,a),P(1,...B1,b0),P(-1,...B1,b0)],sv2,f);Q(G,[P(-1,...B1,b0),P(1,...B1,b0),P(1,...C1,b),P(-1,...C1,b)],c0?sv:sv2,f)}
  {const v=[P(-1,...C1,t0),P(1,...C1,t0),P(1,...C1,t1),P(-1,...C1,t1)];Q(G,v,sv,d<0)}
  for(const t of[-.72,-.02]){D.cy(0,zc+d*t,.31,4.0,4.012,dk,14);D.cy(0,zc+d*t,.09,4.0,4.02,sv2,8);for(let i=0;i<6;i++){const a=i*1.047;D.rod([Math.cos(a)*.08,4.016,zc+d*t+Math.sin(a)*.08],[Math.cos(a)*.3,4.016,zc+d*t+Math.sin(a)*.3],.018,sv2)}}
  for(const x of[-.4,.4])D.B(x-.1,x+.1,3.585,3.68,zc+d*(o1-.01)-.01,zc+d*(o1-.01)+.01,dk)};
 const roofY9=x=>{const S=SECT.emu900;x=Math.abs(x);for(let i=S.length-1;i>0;i--)if(x<=S[i-1][0])return S[i][1]+(S[i-1][1]-S[i][1])*(x-S[i][0])/((S[i-1][0]-S[i][0])||1);return 3.3};
 // 集電弓在 z0 那端：灰格子箱、白色大礙子、紅礙子、單臂弓，弓頭朝車中央
 const pan9=(G,D,z0,d)=>{const Z=t=>z0-d*t,k=li8(0x1f2021),mg=li8(0x55585a),ri=li8(0x7d3a2b),wi=li8(0xc4c6c2),T_=5.02,b2=(g,x0,x1,y0,y1,a,b,c)=>g.B(x0,x1,y0,y1,Math.min(Z(a),Z(b)),Math.max(Z(a),Z(b)),c),ins=(x,t,y0,h,r,c,m)=>{for(let i=0;i<m;i++)G.cy(x,Z(t),r,y0+h*i/m,y0+h*(i+.55)/m,c,9,r*.72);G.cy(x,Z(t),r*.45,y0,y0+h+.03,c,6)};
  b2(G,-1.05,1.05,3.6,3.66,.15,3.5,rfc);b2(G,-.9,-.3,3.68,4.12,.55,1.2,li8(0x8b8e8e));for(let i=0;i<4;i++){b2(D,-.906,-.294,3.74+i*.1,3.79+i*.1,.54,1.21,dk)}
  ins(.45,.55,3.66,.5,.15,wi,7);ins(-.6,.3,3.66,.34,.07,ri,5);ins(.85,.95,3.66,.42,.08,ri,6);G.cy(.45,Z(.55),.1,4.18,4.24,mg,9);
  for(const x of[-.5,.5])for(const t of[1.65,2.6])ins(x,t,3.66,.24,.1,ri,4);for(const x of[-.5,.5])G.rod([x,3.96,Z(1.5)],[x,3.96,Z(2.75)],.03,mg);for(const t of[1.65,2.6])G.rod([-.56,3.96,Z(t)],[.56,3.96,Z(t)],.04,mg);
  G.rod([0,4.0,Z(2.75)],[0,4.55,Z(1.35)],.055,mg);D.rod([.14,4.0,Z(2.6)],[.05,4.47,Z(1.4)],.014,wi);G.rod([0,4.55,Z(1.35)],[0,T_-.1,Z(2.75)],.032,mg);G.B(-.1,.1,4.49,4.61,Z(1.35)-.07,Z(1.35)+.07,mg);
  for(const e of[-1,1])D.rod([0,T_-.1,Z(2.75)],[e*.42,T_-.03,Z(2.75)],.016,mg);for(const f of[-.18,.18]){G.B(-.52,.52,T_-.03,T_,Z(2.75)+f-.025,Z(2.75)+f+.025,k);for(const e of[-1,1]){D.rod([e*.5,T_-.015,Z(2.75)+f],[e*.76,T_-.06,Z(2.75)+f],.016,mg);D.rod([e*.76,T_-.06,Z(2.75)+f],[e*.88,T_-.24,Z(2.75)+f],.014,mg)}}
  D.rod([.45,4.24,Z(.55)],[.85,4.1,Z(.95)],.014,li8(0x8a3a2c));D.rod([.85,4.1,Z(.95)],[.5,3.98,Z(1.6)],.014,li8(0x8a3a2c));D.rod([-.6,4.02,Z(.3)],[.45,4.22,Z(.55)],.012,li8(0x8a3a2c))};
 const roof9=(G,D,n,zq,La,Lb)=>{const ED=ED9(n),q=ED?4.84:4.78;ac9(G,D,zq(-q),1);ac9(G,D,zq(q),-1);
  const a=zq(q-1.65),b=zq(-q+1.65);for(let i=-6;i<7;i++){const x=i*.15,y=roofY9(x);(i%2?D:G).B(x-.03,x+.03,y-.015,y+.018,a,b,rfc)}
  for(const[u,p]of[[-1,PN9[n]=='F'],[1,PN9[n]=='R']]){if(p){pan9(G,D,u<0?Lb:La,u<0?1:-1);continue}if(ED&&u<0)continue;for(const x of[-.62,.62]){const z=zq(u*(ED?8.6:8.7));G.B(x-.17,x+.17,3.6,3.7,z-.22,z+.22,gy)}}
  for(const u of[-1.9,2.1])D.B(.45,.72,3.62,3.74,zq(u)-.16,zq(u)+.16,sv2);for(const e of[-1,1])G.B(e*1.27,e*1.31,3.45,3.5,La+.03,Lb-.03,gy)};
 // 集電弓：第 3 車北端、第 6 和第 8 車南端（第 2～9 車的前端朝南）
 const PN9={3:'R',6:'F',8:'F'};
 // ---- 門楣（弧形）、門檻、乘務員門扶手、車端 ----
 const door9=(G,D,n,zq)=>{const br=li8(0xa9a7a0),b2=li8(0x8a8881);for(const e of[-1,1]){const W=[-1,0,1].map(v=>[v*D9S(n),.7,3.2]);if(ED9(n))W.push([-7.93,.4,3.2]);for(const[u,w,y0]of W){const z=zq(u);let p=null;for(let i=0;i<=6;i++){const v=i/3-1,q=[z+v*w,y0+(w>.5?.1:.06)*(1-v*v)];if(p){const x0=e*1.44,x1=e*1.476,a=[[x0,p[1]+.02,p[0]],[x1,p[1],p[0]],[x1,q[1],q[0]],[x0,q[1]+.02,q[0]]];G.q(e>0?a.reverse():a,br);const f=[[x1,p[1],p[0]],[x1,p[1]-.03,p[0]],[x1,q[1]-.03,q[0]],[x1,q[1],q[0]]];D.q(e>0?f.reverse():f,b2)}p=q}
    if(w>.5){G.B(e*1.33,e*1.495,1.02,1.07,z-.62,z+.62,li8(0xd3d4d1));for(const d of[-1,1])G.B(e*1.31,e*1.412,1.07,3.03,z+d*.618-.006,z+d*.618+.006,b2);G.B(e*1.31,e*1.412,3.02,3.05,z-.62,z+.62,b2)}else{G.B(e*1.42,e*1.48,.99,1.02,z-.36,z+.36,br);for(const d of[-.42,.42]){G.rod([e*1.485,1.25,z+d],[e*1.485,2.75,z+d],.013,wt);for(const y of[1.27,2.73])D.B(e*1.44,e*1.49,y-.015,y+.015,z+d-.012,z+d+.012,wt)}}}}};
 // 車端：灰色側板和頂蓋、黑色折棚、兩側伸出的擋板（上下是灰板、中間黑膠）
 const end9=(G,D,z,d)=>{const B=G.B,ds=li8(0x8f918f),bl=li8(0x26282a),b2=li8(0x3a3d3f),pl=li8(0xa7a9a7),rb=li8(0x2c3032);{/* 中間是空的，通道門那裡真的走得過去 */const V=(a,b,y0,y1,t,c)=>B(a,b,y0,y1,Math.min(z,z+d*t),Math.max(z,z+d*t),c);for(const e of[-1,1]){V(Math.min(e*.42,e*1.42),Math.max(e*.42,e*1.42),.98,3.42,.012,ds);V(Math.min(e*.46,e*.66),Math.max(e*.46,e*.66),1.0,3.12,.275,bl)}V(-.42,.42,3.08,3.42,.012,ds);V(-.46,.46,3.08,3.12,.275,bl);V(-.46,.46,1.0,1.12,.275,bl)}
  for(let i=0;i<4;i++){const y=z+d*(.04+i*.065);for(const e of[-1,1])D.B(e*.65,e*.72,1.02,3.1,y-.018,y+.018,i%2?b2:bl);D.B(-.7,.7,3.08,3.17,y-.018,y+.018,i%2?b2:bl)}
  for(const e of[-1,1]){B(e*1.36,e*1.42,1.18,2.72,Math.min(z,z+d*.2),Math.max(z,z+d*.2),pl);D.B(e*1.27,e*1.36,1.4,2.62,Math.min(z,z+d*.265),Math.max(z,z+d*.265),rb);B(e*1.1,e*1.42,3.0,3.42,Math.min(z,z+d*.1),Math.max(z,z+d*.1),pl);
   for(const x of[.9,1.0])D.rod([e*x,1.5,z+d*.05],[e*x,2.9,z+d*.05],.022,li8(0x6f7372))}};
 // ---- 車頭外殼：連結器那塊是真的洞；下裙後低前高、角落收圓，照使用者 ED903 1、1163 次、1232 次照片 ----
 const nose9=()=>{const d=NOSE.emu900,y0=d.yb,y1=d.H,M_=400,Lr=Math.max(.3,d.L*.8),raw=[];let s=0,px=-1,pz=0;for(let i=0;i<=M_;i++){const t=i/M_*Math.PI,c=Math.cos(t),n=Math.max(0,Math.sin(t)),x=-Math.sign(c)*Math.pow(Math.abs(c),2/d.p),z=Math.pow(n,2/d.p);if(i)s+=Math.hypot((x-px)*1.45,(z-pz)*Lr);px=x;pz=z;raw.push([s,x,z])}
  const uv=u=>{const v=Math.max(0,Math.min(1,u))*s;let l=0,h=M_;while(l<h-1){const m=(l+h)>>1;raw[m][0]<=v?l=m:h=m}const f=(v-raw[l][0])/((raw[h][0]-raw[l][0])||1);return[raw[l][1]+(raw[h][1]-raw[l][1])*f,raw[l][2]+(raw[h][2]-raw[l][2])*f]},
   hw=y=>.7+Math.max(0,1.2-y)*.14-(y>1.19?.12-Math.sqrt(Math.max(0,.0144-(y-1.19)**2)):0),ss=t=>(t=Math.max(0,Math.min(1,t)))*t*(3-2*t),
   S=(u,y)=>{const a=uv(u),T=nzTap(d,y,a[1]),x=a[0]*d.w(y)*T[0],z=d.zf(y)*a[1]-T[1];let Y=y;if(y<.9){let l=.55+.3*(1-ss(z/.62));const q=(Math.abs(x)-hw(y))/.24;if(z>.7&&q<1)l+=.13*(1-Math.max(0,q))**2;Y=l+(y-y0)/(.9-y0)*(.9-l)}return[x,Y,z]},
   uAt=(y,x)=>{let a=.5,b=1;for(let i=0;i<26;i++){const m=(a+b)/2;S(m,y)[0]<x?a=m:b=m}return(a+b)/2},
   P=[],N=[],U=[],I=[],nm=(u,y)=>{const h=1e-3,a=S(Math.min(1,u+h),y),b=S(Math.max(0,u-h),y),c=S(u,Math.min(y1-1e-4,y+.004)),e=S(u,Math.max(y0,y-.004)),A=a.map((v,i)=>v-b[i]),B=c.map((v,i)=>v-e[i]),n=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]],l=Math.hypot(...n)||1;return y>y1-.012?[0,1,.02]:n.map(v=>v/l)},
   patch=(Y,F,nu)=>{const b=P.length/3;for(const y of Y)for(let i=0;i<=nu;i++){const u=F(i/nu,y);P.push(...S(u,y));N.push(...nm(u,y));U.push(u,(y-y0)/(y1-y0))}for(let j=0;j<Y.length-1;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i,e=a+nu+1;I.push(a,a+1,e,a+1,e+1,e)}};
  const up=Array.from({length:39},(_,j)=>{const t=j/38;return j==0?1.3085:1.31+(y1-1.31)*(t<.68?t/.68*.78:.78+.22*(1-(1-(t-.68)/.32)**1.7))}),lo=[.5,.56,.63,.71,.8,.9,1.0,1.1,1.19,1.23,1.262,1.287,1.302,1.31];
  patch(up,t=>t,56);patch(lo,(t,y)=>t*(1-uAt(y,hw(y))),20);patch(lo,(t,y)=>{const a=uAt(y,hw(y));return a+(1-a)*t},20);
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
  const R=lo.map(y=>S(uAt(y,hw(y)),y));g.edge=[...R,...R.slice().reverse().map(p=>[-p[0],p[1],p[2]])];return g};
 const front9=(G,D,zF,edge)=>{const d=NOSE.emu900,k=li8(0x141517),dg=li8(0x2a2c2e),g1=li8(0x7d8184),g2=li8(0x5a5e61),cs=li8(0x74706a),c2=li8(0x575049),c3=li8(0x3e3832),bx=li8(0x7b7a74),pw=li8(0x8b8f93),p2=li8(0x65696d),Z=z=>zF+z,F=(x,y,o)=>[x,y,Z(noseZ(d,x,y)+o)],two=(g,v,c)=>{g.q(v,c);g.q(v.slice().reverse(),c)},
   tb=(g,a,b,r0,r1,c,n=10)=>{const u=b.map((v,i)=>v-a[i]),l=Math.hypot(...u)||1;u.forEach((v,i)=>u[i]=v/l);const t=Math.abs(u[1])>.9?[1,0,0]:[0,1,0],p=[u[1]*t[2]-u[2]*t[1],u[2]*t[0]-u[0]*t[2],u[0]*t[1]-u[1]*t[0]],m=Math.hypot(...p);p.forEach((v,i)=>p[i]=v/m);const q=[u[1]*p[2]-u[2]*p[1],u[2]*p[0]-u[0]*p[2],u[0]*p[1]-u[1]*p[0]],V=(o,r,i)=>{const w=i/n*6.2832;return o.map((v,j)=>v+(p[j]*Math.cos(w)+q[j]*Math.sin(w))*r)};for(let i=0;i<n;i++){g.q([V(a,r0,i),V(a,r0,i+1),V(b,r1,i+1),V(b,r1,i)],c);if(r1>.004)g.q([b,V(b,r1,i),V(b,r1,i+1),b],c)}},
   path=(g,L,r,c,n=7)=>{for(let i=0;i<L.length-1;i++)tb(g,L[i],L[i+1],r,r,c,n)},cur=(L,m=5)=>{const o=[];for(let i=0;i<L.length-1;i++){const a=L[Math.max(0,i-1)],b=L[i],c=L[i+1],e=L[Math.min(L.length-1,i+2)];for(let j=0;j<m;j++){const t=j/m;o.push(b.map((_,q)=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-e[q])*t*t+(3*b[q]-a[q]-3*c[q]+e[q])*t*t*t)))}}o.push(L[L.length-1]);return o};
  // 洞的內壁：外緣灰漆、往裡變黑
  for(let i=0;i<edge.length-1;i++){const a=edge[i],b=edge[i+1],A=z=>[a[0],a[1],Z(a[2]-z)],B=z=>[b[0],b[1],Z(b[2]-z)];two(G,[A(0),B(0),B(.06),A(.06)],g1);two(G,[A(.06),B(.06),B(.42),A(.42)],g2);two(G,[A(.42),B(.42),[b[0],b[1],Z(.6)],[a[0],a[1],Z(.6)]],dg)}
  two(G,[[-.86,.5,Z(.62)],[.86,.5,Z(.62)],[.86,1.32,Z(.62)],[-.86,1.32,Z(.62)]],dg);G.B(-.36,.36,.62,1.16,Z(.62),Z(.66),k);G.B(-.8,.8,1.0,1.05,Z(.64),Z(.8),k);
  // 車鉤：緩衝桿、蛇腹、鑄鐵鉤頭（右邊導臂往前凸，左邊是圓的鉤舌）
  tb(G,[0,.88,Z(.6)],[0,.88,Z(1.12)],.1,.1,k,12);for(let i=0;i<5;i++)tb(G,[0,.88,Z(1.12+i*.055)],[0,.88,Z(1.155+i*.055)],.125,.112,dg,12);tb(G,[0,.88,Z(1.38)],[0,.88,Z(1.5)],.085,.085,c3,10);
  {const kx=v=>v*1.22,kz=v=>1.44+(v-1.44)*1.28,ky=v=>.87+(v-.88)*1.18,L=(y0,y1,P,c)=>{P=P.map(p=>[kx(p[0]),kz(p[1])]);y0=ky(y0);y1=ky(y1);const n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];two(G,[[a[0],y0,Z(a[1])],[b[0],y0,Z(b[1])],[b[0],y1,Z(b[1])],[a[0],y1,Z(a[1])]],i%2?c:c.map(v=>v*.86))}for(let i=1;i<n-1;i++)for(const y of[y0,y1])two(G,[[P[0][0],y,Z(P[0][1])],[P[i][0],y,Z(P[i][1])],[P[i+1][0],y,Z(P[i+1][1])],[P[0][0],y,Z(P[0][1])]],c)};
   // 照實車近照：一整塊鑄鐵。左邊直立圓柱鉤舌、中間凹槽和凸塊、右邊導臂斜著往前收、上緣小凸塊；下面操作桿彎到右邊再勾回
   L(.74,1.02,[[-.14,1.46],[.14,1.46],[.2,1.6],[.215,1.75],[-.2,1.75],[-.2,1.6]],cs);L(.77,.99,[[-.21,1.73],[-.03,1.73],[-.015,1.83],[-.05,1.89],[-.16,1.89],[-.215,1.83]],c2);tb(G,[-.14,ky(.735),Z(kz(1.855))],[-.14,ky(1.03),Z(kz(1.855))],.082,.082,cs,16);tb(G,[-.14,ky(1.03),Z(kz(1.855))],[-.14,ky(1.045),Z(kz(1.855))],.05,.045,c2,12);
   L(.8,.97,[[-.035,1.73],[.1,1.73],[.1,1.775],[-.035,1.79]],c3);tb(G,[.035,ky(.885),Z(kz(1.75))],[.035,ky(.885),Z(kz(1.83))],.06,.045,cs,12);L(.78,1.0,[[.085,1.73],[.215,1.745],[.262,1.86],[.24,1.97],[.195,1.995],[.155,1.93],[.115,1.82]],cs);L(.84,.94,[[.2,1.76],[.262,1.86],[.268,1.87],[.215,1.76]],c2);
   D.B(-.05,.09,1.05,1.085,Z(1.5),Z(1.7),c2);D.B(-.005,.045,1.085,1.115,Z(1.55),Z(1.63),c3);tb(D,[-.05,.7,Z(1.6)],[-.05,.6,Z(1.62)],.028,.022,c3,7);path(D,cur([[-.2,.62,Z(1.6)],[0,.6,Z(1.64)],[.22,.6,Z(1.64)],[.36,.62,Z(1.62)],[.4,.68,Z(1.6)],[.35,.73,Z(1.6)]]),.011,c2,6)}
  // 電氣連結座、軟管
  for(const e of[-1,1]){const x=e*.47;G.B(x-.065,x+.065,.88,1.03,Z(1.2),Z(1.34),bx);D.B(x-.07,x+.07,1.02,1.045,Z(1.19),Z(1.36),cs);tb(D,[x-e*.09,1.0,Z(1.36)],[x-e*.1,.82,Z(1.4)],.013,.013,bx,6);tb(D,[x,.88,Z(1.3)],[x+.01,.8,Z(1.34)],.026,.022,cs,8);
   path(G,cur([[x+.01,.8,Z(1.34)],[x+.03*e,.6,Z(1.4)],[x-.04*e,.42,Z(1.42)],[x-.16*e,.33,Z(1.4)],[x-.28*e,.36,Z(1.34)],[x-.33*e,.47,Z(1.24)]]),.025,k,7);D.B(e*.72-.05,e*.72+.05,.92,.98,Z(1.0),Z(1.12),g2)}
  path(G,cur([[-.62,.5,Z(1.3)],[-.52,.3,Z(1.42)],[-.3,.22,Z(1.46)],[-.08,.27,Z(1.42)],[.02,.46,Z(1.3)],[.03,.66,Z(1.2)]]),.024,k,7);D.rod([-.24,.62,Z(1.3)],[-.18,.26,Z(1.44)],.006,cs);D.rod([.2,.7,Z(1.3)],[.42,.62,Z(1.34)],.008,cs);
  // 排障板：中間平、兩邊往後斜，灰色
  {const T=.5,B0=.1,W=[[-1.09,.7],[-.42,1.2],[.42,1.2],[1.09,.7]];for(let i=0;i<3;i++){const a=W[i],b=W[i+1];two(G,[[a[0]*.98,B0,Z(a[1])],[b[0]*.98,B0,Z(b[1])],[b[0],T,Z(b[1]+.03)],[a[0],T,Z(a[1]+.03)]],i==1?pw:p2.map((v,j)=>(v+pw[j])/2))}for(const e of[-1,1])G.B(e*1.02,e*1.06,.12,.55,Z(.3),Z(.7),p2);G.B(-1.0,1.0,.48,.53,Z(.62),Z(1.18),dg)}
  // 雨刷：兩支同方向，臂從右下斜上去，刮片橫在玻璃下緣
  for(const[t,e,p]of[[[-.95,2.4],[-.65,2.445],[.04,2.16]],[[-.27,2.42],[.065,2.45],[.77,2.19]]]){const m=[e[0]*2-t[0],e[1]*2-t[1]-.045],n=8;for(let i=0;i<n;i++){const q=j=>{const u=j/n;return F(t[0]+(m[0]-t[0])*u,t[1]+(m[1]-t[1])*u+.02*Math.sin(u*3.14),.022)};tb(G,q(i),q(i+1),.0085,.0085,k,5)}for(let i=0;i<6;i++){const q=(j,o)=>{const u=j/6;return F(e[0]+(p[0]-e[0])*u,e[1]+(p[1]-e[1])*u+o,.05+.03*Math.sin(u*3.14))};tb(G,q(i,0),q(i+1,0),.0095,.0095,k,5);if(i>1)tb(D,q(i,-.03),q(i+1,-.03),.006,.006,k,4)}tb(G,F(...p,-.01),F(...p,.06),.028,.022,g2,9)}
  // 車頂前緣：兩塊扁六角蓋、天線
  for(const e of[-1,1]){const x=e*.74;for(const[w,y0,y1]of[[.17,3.6,3.66],[.22,3.66,3.69],[.15,3.69,3.71]])G.B(x-w,x+w,y0,y1,Z(-.36),Z(-.16),li8(0x5f5447))}G.B(-.02,.02,3.66,3.9,Z(-.2),Z(-.12),k)};
 // 開門時看得到的車內大樣（車外視角、從通道門看隔壁車都用這個）
 const shell9=(n,end)=>car9.sl?.[n]??((car9.sl??={})[n]=(()=>{const G=X8.mk(),F=1.15,C=[0xcfd0cc,0xb4b0a9,0x5b5d5b,0x757fb0,0x8fb8c4,0xa8657c,0xb27883,0x9c9a93,0x5a4f45,0xf4f6f6,0xb7b6b2,0x2b3136].map(li8),ED=ED9(n),D9=D9S(n),a=-9,b=ED?7.38:9,LG='3478'.includes(''+n),RM={2:[[1,1],[-1,1]],9:[[1,-1],[-1,-1]],6:[[-1,1]],5:[[1,-1]]}[n]||[],hasR=(e,z)=>RM.some(v=>v[0]==e&&v[1]*z>D9),q=(v,c)=>{G.q(v,c);G.q(v.slice().reverse(),c)};
  q([[-1.33,F,a],[1.33,F,a],[1.33,F,b],[-1.33,F,b]],C[2]);q([[-.66,3.28,a],[.66,3.28,a],[.66,3.28,b],[-.66,3.28,b]],C[1]);for(const e of[-1,1]){q([[e*1.33,2.98,a],[e*1.33,2.98,b],[e*.66,3.28,b],[e*.66,3.28,a]],C[1]);for(let z=a+.2;z<b-1;z+=1.22)q([[e*1.0,3.12,z],[e*1.0,3.12,z+1.05],[e*.74,3.235,z+1.05],[e*.74,3.235,z]],C[9]);let p=a;for(const d of[-D9,0,D9,99]){const t=Math.min(b,d-.66);q([[e*1.33,F,p],[e*1.33,F,t],[e*1.33,2.12,t],[e*1.33,2.12,p]],C[0]);q([[e*1.33,2.86,p],[e*1.33,2.86,t],[e*1.33,3,t],[e*1.33,3,p]],C[0]);q([[e*1.33,2.12,p],[e*1.33,2.12,t],[e*1.33,2.86,t],[e*1.33,2.86,p]],C[11]);for(const y of[p,(p+t)/2,t])G.B(e*1.29,e*1.33,2.12,2.86,y-.12,y+.12,C[0]);{const mid=p>-D9&&t<D9,rw=(z,s,r)=>{for(const[y0,y1,w,c]of[[.3,.45,.46,r],[.45,1,.1,r],[1,1.22,.1,r+1]])G.B(e*.42,e*1.3,F+y0,F+y1,Math.min(z,z+s*w),Math.max(z,z+s*w),C[c])},bn=(z0,z1,r)=>{G.B(e*.8,e*1.3,F+.32,F+.45,Math.min(z0,z1),Math.max(z0,z1),C[r]);G.B(e*1.18,e*1.3,F+.45,F+1,Math.min(z0,z1),Math.max(z0,z1),C[r])};if(mid){const k=p<-1?1:0,A=t-.31,B1=p+.31;if(LG)bn(B1,A,3);else if(ED&&!k)bn(e>0?A-.95:B1,e>0?A:B1+.95,5);else if(n==6)bn((p+t)/2-.6,(p+t)/2+.6,5);else{const o=k?A:B1,s=k?-1:1;rw(o+s*.57,-s,(k==1)==(e>0)?5:3);rw(o+s*.965,s,3);rw(o+s*2.12,s,3);bn(k?B1:A-.46,k?B1+.46:A,5)}}else if(!(ED&&p>1)){const f=p>1?1:-1,d0=f*D9;if(hasR(e,f*99)){const z=d0+f*(n==6?1.06:1.94);q([[e*.47,F,z],[e*.47,F,f*9],[e*.47,3.28,f*9],[e*.47,3.28,z]],C[0]);q([[e*.47,F,z],[e*1.33,F,z],[e*1.33,3.28,z],[e*.47,3.28,z]],C[0])}if(!(n==6&&f>0))bn(d0+f*1.01,d0+f*1.91,3);if(!hasR(e,f*99)){if(n==6){if(f<0)rw(d0+f*3.3,-f,3)}else{rw(d0+f*2.41,-f,3);if((n==3&&e<0&&f<0)||(n==8&&e>0&&f>0))G.B(e*.44,e*1.32,F,3.28,Math.min(f*8.05,f*8.99),Math.max(f*8.05,f*8.99),C[8]);else rw(d0+f*2.805,f,3)}}}}p=d+.66;if(d<90)for(const s of[-1,1])G.rod([e*.71,F+.3,d+s*.93],[e*.8,3.0,d+s*.93],.018,C[7])}G.rod([e*.52,F+1.9,a],[e*.52,F+1.9,b],.014,C[7])}
  for(const d of[-D9,0,D9])if(!ED&&n!=6)G.rod([0,F,d],[0,3.28,d],.018,C[7]);for(const[z,o]of[[a,1],[b,!ED]]){if(o){for(const e of[-1,1])q([[e*.38,F,z],[e*1.33,F,z],[e*1.33,3.28,z],[e*.38,3.28,z]],C[8]);q([[-.38,F+1.92,z],[.38,F+1.92,z],[.38,3.28,z],[-.38,3.28,z]],C[8])}else q([[-1.33,F,z],[1.33,F,z],[1.33,3.28,z],[-1.33,3.28,z]],C[0])}
  return G.geo()})());X9.shell9=shell9;
 const cache={},TXS={};
 // t：第幾車（1～10）
 const SHM=new THREE.MeshBasicMaterial({vertexColors:true});
 var car9=n=>{if(cache[n])return cache[n].clone();UMAT??=LAMB({vertexColors:true});const ED=ED9(n),L=ED?LE9:L9,Lb=ED?LE9-LN9:L9,bz=ED?-LN9/2:0,zF=bz+Lb/2,zq=u=>zF-C9(n)-u,g=new THREE.Group,sh=m=>{m.castShadow=true;g.add(m);return m},key=e=>S9[sd9(n,e)][n].join('|')+(e<0)+ED+((sd9(n,e)=='E')==(n<5))+(n==5)+(P9N[n][0]),M=e=>TXS[key(e)]??=(()=>{const m=SLAM(side9(n,e));m.alphaTest=.5;return m})();
  const tb=new THREE.Mesh((car9.t??={})[Lb]??=(()=>{const g=tubeGeo(Lb,'emu900'),I=[...g.index.array],N=g.attributes.normal,G=g.groups.map(v=>({...v})),O=[];g.clearGroups();for(const v of G){const a=O.length;for(let i=v.start;i<v.start+v.count;i+=3)if(Math.abs(N.getZ(I[i]))<.9)O.push(I[i],I[i+1],I[i+2]);g.addGroup(a,O.length-a,v.materialIndex)}g.setIndex(O);return g})(),[M(1),car9.rf??=LAMB({color:0x7f807e}),M(-1)]);tb.position.z=bz;sh(tb);
  const G=X8.mk(),D=X8.mk();if(ED){const nt=noseGeo(NOSE.emu900)[1],ng=car9.ng??=nose9(),m=new THREE.Mesh(ng,car9.nm??=LAMB({map:nt}));m.position.z=zF;sh(m);front9(G,D,zF,ng.edge)}
  for(const e of[1,-1]){for(const sx of[1,-1]){const m=new THREE.Mesh(leaf9(n,e,sx,zq),car9.lm??=SLAM(car9.lf));m.name='dr';m.userData={e,s:-sx};g.add(m)}}{const m=new THREE.Mesh(shell9(n),SHM);m.name='sh';m.visible=false;m.position.z=zq(0);g.add(m)}
  under9(G,D,n,zq,bz-Lb/2,zF);roof9(G,D,n,zq,bz-Lb/2,zF);door9(G,D,n,zq);end9(G,D,bz-Lb/2,-1);if(!ED)end9(G,D,zF,1);
  sh(new THREE.Mesh(G.geo(),UMAT));{const m=new THREE.Mesh(D.geo(),UMAT);m.name='near';m.visible=false;g.add(m)}g.userData={L,key:'emu900',t9:n};return(cache[n]=g).clone()};
 {const c0=carOf;carOf=function(k,h,p,...r){return k=='emu900'?car9(h?1:p?8:4):c0(k,h,p,...r)}}
 // ---- 編組：往南第 1 車在前、往北第 10 車在前 ----
 let DR9='S';{const t0=trainOf;trainOf=function(type,opt={}){if(type!='emu900')return t0(type,opt);const n=opt.n||10,L=[];let d=0;for(let i=0;i<n;i++){const S=DR9=='S',t=n==10?(S?i+1:10-i):i==0?(S?1:10):i==n-1?(S?10:1):S?i+1:10-i,c=car9(t),l=ED9(t)?LE9:L9;c.userData={key:'emu900',t9:t,L:l,d:d+l/2,flip:S?t==10:t!=10};d+=l+.55;L.push(c)}return{cars:L,len:d-.55,type}}}
 {const t0=train;train=function(slot,key,opt){if(!/^emu900/.test(key))return t0(slot,key,opt);const k=slot=='on'||slot=='on2'?(st.k=='S'?'N':'S'):st.k,o=TR_.get(slot);if(o&&o.key==key&&o.k9!=k){o.cars.forEach(c=>scene.remove(c));TR_.delete(slot)}DR9=k;const r=t0(slot,key,opt);if(!r.l9){r.k9=k;l9init(r)}return r}}
 // ---- 顯示器：彩色點矩陣。車側一面 160×40 點（左邊車廂號 30 點寬），車頭 120×30 點。整列共用一張圖，換頁時重畫 ----
 const AW=1024,AH=512,PX=4,FN='"Noto Sans TC","Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif',GC='#25d585',RC='#ff3a2c',WC='#ffeef0',PG=new Map;
 const dots=(w,h,f)=>{const s=document.createElement('canvas');s.width=w;s.height=h;const g=s.getContext('2d',{willReadFrequently:true}),o=document.createElement('canvas');o.width=w*PX;o.height=h*PX;const x=o.getContext('2d');x.fillStyle='#08090a';x.fillRect(0,0,o.width,o.height);const on=new Array(w*h).fill('');
   const put=(t,cx,cy,z,col,wt=600,mw=0,al='center')=>{g.clearRect(0,0,w,h);g.fillStyle='#fff';g.font=`${wt} ${z}px ${FN}`;g.textAlign=al;g.textBaseline='middle';const m=g.measureText(t).width,k=mw&&m>mw?mw/m:1;g.save();g.translate(cx,cy);g.scale(k,1);g.fillText(t,0,0);g.restore();const d=g.getImageData(0,0,w,h).data;for(let i=0;i<w*h;i++)if(d[i*4+3]>118)on[i]=col},
    box=(a,b,c,d,col,cut=0)=>{for(let j=b;j<b+d;j++)for(let i=a;i<a+c;i++){const p=Math.min(i-a,a+c-1-i),q=Math.min(j-b,b+d-1-j);if(p+q>=cut)on[j*w+i]=col}};
   f(put,box);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const c=on[j*w+i];if(c){x.fillStyle=c;x.beginPath();x.arc((i+.5)*PX,(j+.5)*PX,PX*.49,0,7);x.fill()}}return o};
 Object.assign(X9,{dots,PX,RC,GC,WC});
 const page=(k,f)=>{let c=PG.get(k);if(!c){if(PG.size>60)PG.clear();PG.set(k,c=f())}return c};
 const l9init=r=>{r.l9=[];const mkT=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};r.a9=mkT(AW,AH);r.n9=mkT(1024,640);const LM=new THREE.MeshBasicMaterial({map:r.a9,toneMapped:false}),NM=LAMB({map:r.n9,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),d=NOSE.emu900;
  r.cars.forEach(c=>{const n=c.userData.t9,ED=ED9(n),Lb=ED?LE9-LN9:L9,zF=(ED?-LN9/2:0)+Lb/2,zq=u=>zF-C9(n)-u;const g=(car9.lg??={})[n]??=(()=>{const A=[],N=[],DN={};
     for(const e of[1,-1]){const q=S9[sd9(n,e)][n],X=o=>e*(1.4455+o),Q=(u,y,w,h,o=.006)=>{const z=v=>zF-x9(n,e,v),a=u-w/2,b=u+w/2;return[[X(o),y-h/2,z(a)],[X(o),y-h/2,z(b)],[X(o),y+h/2,z(b)],[X(o),y+h/2,z(a)]]};
      for(const s of[-3.45,3.45]){const u=ED?s*1.02:s;A.push([Q(u-.36,3.12,.165,.22,.004),[((n-1)%8)*120,n>8?320:160,120,160]]);A.push([Q(u+.0875,3.12,.715,.22,.004),[0,0,520,160]])}
      const NR=sd9(n,e)=='W'||n<5,bk=n==1||n==10,wc=n==6;for(const v of[-1,0,1]){const u=v*D9S(n);N.push([Q(u+(NR?.845:-.845),2.42,.205,.205),MK(n-1)]);for(const s of[-1,1])(DN[e+','+(-e*s)]??=[]).push([Q(u+s*.312,2.925,.46,.08,-.0145),[s<0?0:512,522,512,89]]);
       if(bk&&(sd9(n,e)=='W'||v!=(n==1?1:-1)))N.push([sd9(n,e)=='W'?Q(u+.845,2.18,.2,.2):Q(u+(NR?-.85:.85),2.42,.2,.2),MK(11)]);if(wc)N.push([Q(u+(NR?-.85:.85),2.42,.235,.235),MK(10)])}
      q.forEach((s,i)=>{const w=i?1:-1,y=s.includes('G')?2.19:1.33;if(/[nG]/.test(s))N.push([Q(w*(ED?9.15:9.02)-w*.12,y,.72,.144),[((n-1)%5)*200,n>5?40:0,200,40]])})}
     if(ED){const f=(x,y,o)=>[x,y,LE9/2-d.L+noseZ(d,x,y)+o];const m=12,K=6;/* 顯示器直向也要分段貼著弧面，不然中間會被車頭蓋住 */for(let j=0;j<m;j++)for(let i=0;i<K;i++){const a=-.45+.9*j/m,b=-.45+.9*(j+1)/m,y0=3.252+.217*i/K,y1=3.252+.217*(i+1)/K;A.push([[f(a,y0,.014),f(b,y0,.014),f(b,y1,.014),f(a,y1,.014)],[540+480*j/m,120-120*(i+1)/K,480/m,120/K]])}
      for(let j=0;j<5;j++){const a=-.955+.51*j/5,b=-.955+.51*(j+1)/5;N.push([[f(a,3.035,.014),f(b,3.035,.014),f(b,3.14,.014),f(a,3.14,.014)],[(n==1?0:270)+52*j,86,52,52]])}}
     return[uv8(A,AW,AH),uv8(N,1024,640),Object.entries(DN).map(([k,L])=>[k.split(',').map(Number),uv8(L,1024,640)])]})();
   const m=new THREE.Mesh(g[0],LM);c.add(m);r.l9.push(m);c.add(new THREE.Mesh(g[1],NM));for(const[[e,s],q]of g[2]){const m=new THREE.Mesh(q,NM);m.name='dr';m.userData={e,s};c.add(m)}
   // 開門那側的紅燈
   SLM9??=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,90,60,1)');g.addColorStop(.16,'rgba(255,30,20,.65)');g.addColorStop(1,'rgba(255,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending})})();
   const o=c.sl9={};for(const e of[1,-1]){const X=e*1.456,z=zF-x9(n,e,1.52);const q=o[e]=new THREE.Mesh((car9.sg??={})[ED+''+e]??=quads8([e>0?[[X,2.985,z+.18],[X,2.985,z-.18],[X,3.345,z-.18],[X,3.345,z+.18]]:[[X,2.985,z-.18],[X,2.985,z+.18],[X,3.345,z+.18],[X,3.345,z-.18]]]),SLM9);q.visible=false;c.add(q)}});
  lab9(r,930)};let SLM9;
 const lab9=(r,set)=>{if(r.b9===set)return;r.b9=set;const x=r.n9.image.getContext('2d');x.clearRect(0,0,1024,256);x.textBaseline='alphabetic';x.textAlign='left';
  for(let n=1;n<=10;n++){const X=((n-1)%5)*200,Y=n>5?40:0;x.fillStyle='#3d4144';x.font='600 20px Arial';const a=P9N[n],w=x.measureText(a).width;x.fillText(a,X+10,Y+32);x.font='700 33px Arial';x.fillText(set,X+14+w,Y+32);const v=x.measureText(set+'').width;x.fillText(T9N[n],X+14+w+v+9,Y+32);}
  if(IM9.width)x.drawImage(IM9,0,260);
  for(const i of[0,1]){const X=i*270;x.fillStyle='rgba(206,214,216,.82)';x.fillRect(X,86,260,52);x.fillStyle='#2a3034';x.font='700 47px Arial';x.save();x.translate(X+8,129);x.scale(1.05,1);x.fillText('ED'+set,0,0);const w=x.measureText('ED'+set).width;x.fillText(i?2:1,w+12,0);x.restore()}
  // 腳踏車、無障礙標誌：深灰底白圖，自己畫
  x.save();x.translate(384,388);x.scale(2,2);const P=L=>{x.beginPath();L.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke()},O=(a,b,r)=>{x.beginPath();x.arc(a,b,r,0,6.3);x.stroke()};x.fillStyle='#626c7c';x.beginPath();x.roundRect(.5,.5,63,63,2);x.fill();x.strokeStyle='#f2f4f2';x.lineWidth=3.6;x.lineCap=x.lineJoin='round';x.translate(0,-144);
  O(17,187,9.5);O(47,187,9.5);P([[17,187],[27,170],[41,170],[47,187]]);P([[27,170],[33,187],[41,170]]);P([[23,165],[30,165]]);P([[41,170],[39,162],[45,162]]);P([[17,187],[33,187]]);x.restore();r.n9.needsUpdate=true};
 // 頁：中文、英文輪流；車頭：車種、車次輪流。區間快英文沒有照片，寫 Fast Local（未確認）
 const door9t=(c,on,dt)=>{const d=c.d9??={1:0,[-1]:0},L=c.l9d??=c.children.filter(m=>m.name=='dr'||m.name=='sh');for(const e of[1,-1]){const t=on(e)?1:0;if(d[e]!=t)d[e]=t?Math.min(1,d[e]+dt/2.4):Math.max(0,d[e]-dt/2.6)}for(const m of L)if(m.name=='sh')m.visible=d[1]>0||d[-1]>0;else{const t=d[m.userData.e];m.position.z=m.userData.s*.585*t*t*(3-2*t)}};let lt9=0;X9.door9t=door9t;
 led9=o=>{const now=performance.now()/1000,pg=Math.floor(now/3)%2,dt=Math.max(0,Math.min(.2,now-lt9));lt9=now;for(const[slot,f]of[['me',o.self],['on',o.onc],['on2',o.onc2],['ov',o.ovt],['wt',o.wt]]){const r=TR_.get(slot);if(!r||!r.l9||!f)continue;const I=f.l9||{},kq=I.kq!=null?I.kq:r.key.includes('|k')?1:0,TC=kq?RC:GC,BG=kq?'#e8281f':'#16b56c',tk=[I.no,kq,I.via,I.to,pg].join('/');lab9(r,I.set||930);
   for(const c of r.cars){const nr=c.nr8??=c.children.find(m=>m.name=='near');if(nr){const a=c.position,b=cam.position,R=mob?38:80;nr.visible=(a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2<R*R}if(c.sl9)for(const e of[1,-1])c.sl9[e].visible=!!I.dr&&(c.userData.flip?-e:e)==I.dr;door9t(c,e=>!!I.dr&&(c.userData.flip?-e:e)==I.dr,dt)}
   if(r.p9===tk)continue;const x=r.a9.image.getContext('2d');if(r.q9!==kq){r.q9=kq;for(let n=1;n<=10;n++)x.drawImage(page('n'+n+kq,()=>dots(30,40,(p,b)=>{b(1,1,28,38,WC,4);b(3,3,24,34,BG,3);p(n,15,21,n>9?24:32,WC,500,22)})),((n-1)%8)*120,n>8?320:160)}
   r.p9=tk;const via=I.via=='經山線'?['山線','Mountain']:I.via=='經海線'?['海線','Coast']:0;
   x.drawImage(page('s'+tk,()=>dots(130,40,(p,b)=>{if(pg){if(I.no)p(I.no,30,10,13,WC,500);b(54,2,74,18,BG);p(kq?'Fast Local':'Local Train',91,11.5,13,WC,600,70);if(I.en){if(via){p(via[1],20,25,9,WC,500,38);p('Line',20,34,9,WC,500)}p('To',48,32,12,RC,700);p(I.en,92,30,16,WC,500,68)}}
     else{if(I.no)p(I.no+' 次',30,10,13,WC,500);b(62,2,66,19,BG);p(kq?'區間快車':'區間車',95,12,18,WC,600,62);if(I.to){if(via)p([...via[0]].join(' '),18,32,11,WC,500);p('往',48,32,14,RC,600);p(I.to.length==2?I.to[0]+' '+I.to[1]:I.to,95,31,18,WC,600,66)}}})),0,0);
   x.drawImage(page('f'+(pg&&I.no?I.no:'k')+kq,()=>dots(120,30,p=>{pg&&I.no?p(I.no+' 次',60,16,20,TC,600):p(kq?'區間快車':'區間車',60,16,24,TC,600,112)})),540,0);r.a9.needsUpdate=true}};
 {const g9=glowT;glowT=function(o){g9(o);led9(o)}}
}
