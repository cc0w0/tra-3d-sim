// ===== R100 柴電機車（海軍藍）＋藍皮客車：5898／5899 次 =====
// 出處：使用者 2026-12-25 的兩張照片（R101、R133 牽引藍皮客車）＋使用者說明「兩顆 R100 相反掛重聯＋4 輛藍皮」。
// 尺寸：全長 15.8 m（N 規模型商品說明的實車資料），其他用照片比例量。長引擎蓋端、車頂、藍皮客車窗數照片看不全，是推測。
SECT.spk=SECT.ck;ACC.spk=0x5b5852;ROOFC.spk=0xb4b8bb;LEN.spk=19.9;LEN.r100=15.8;LOCO.add('r100');MIR.add('spk');TL8.spk=[1.1,1.5];
// 藍皮客車側面：照使用者 2026-12-25 的兩張側面照（40TPK32217、35TPK32865）。看得到車號的只有這兩輛，另外兩輛只放局徽、不寫車號。
let SPKN=0;const SPK_Z=[4.72,L=>L-4.72],SPKB='#3e6680';
SIDE_.spk=SIDE_.ck;
{const s9=sidePaint;sidePaint=function(key,head,L,mir){if(key!='spk')return s9(key,head,L,mir);
  const K=mob?84:128,H=SY1-SY0,n=SPKN,WL=[],tx=ctex(Math.round(L*K),Math.round(H*K),(c,w,h)=>{const X=v=>v*K,Y=v=>h-(v-SY0)*K,R=(x,y,ww,hh,col,r)=>{c.fillStyle=col;c.beginPath();c.roundRect(X(x),Y(y+hh),X(ww),X(hh),(r||0)*K);c.fill()};
   R(0,SY0,L,H,SPKB);
   // 漆面：上半稍暗、白帶以下有天空和路面的反光
   {const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(10,30,48,.30)');g.addColorStop(.12,'rgba(10,30,48,.08)');g.addColorStop(.55,'rgba(0,0,0,0)');g.addColorStop(.7,'rgba(170,200,215,.13)');g.addColorStop(.8,'rgba(120,160,185,.05)');g.addColorStop(1,'rgba(6,20,34,.22)');c.fillStyle=g;c.fillRect(0,0,w,h)}
   for(let i=0;i<46;i++){c.fillStyle=i%2?'rgba(190,212,224,.014)':'rgba(8,24,38,.02)';c.fillRect(X((i*3.731)%L),0,X(.05+(i%5)*.09),h)}
   R(0,1.93,L,.18,'#eef0f1');R(0,1.915,L,.015,'rgba(12,28,42,.35)');
   const win=(x,sash)=>{const W=.72,B=2.2,T=.76;R(x-W/2-.045,B-.045,W+.09,T+.09,'#1b2a35',.09);R(x-W/2-.022,B-.022,W+.044,T+.044,sash?'#b9c0c3':'#5d6a72',.075);R(x-W/2+.008,B+.008,W-.016,T-.016,'#1d2b2d',.055);
     // 看得到車內：綠色椅背、對側窗的亮光
     c.save();c.beginPath();c.roundRect(X(x-W/2+.008),Y(B+T-.008),X(W-.016),X(T-.016),.055*K);c.clip();R(x-W*.3,B+.3,W*.62,T*.5,'rgba(166,190,184,.5)');R(x-W*.02,B+.3,.03,T*.5,'#26343a');R(x-W/2,B,W,.25,'#1b3a30');R(x-W*.44,B+.02,W*.36,.3,'#24503f',.05);R(x+W*.08,B+.02,W*.36,.3,'#24503f',.05);c.fillStyle='rgba(205,222,230,.16)';c.beginPath();c.moveTo(X(x-W*.5),Y(B+T));c.lineTo(X(x-W*.05),Y(B+T));c.lineTo(X(x-W*.3),Y(B));c.lineTo(X(x-W*.5),Y(B));c.fill();c.restore();
     if(sash){R(x-W/2+.005,B+T*.7,W-.01,.045,'#dfe3e4');R(x-W/2+.005,B-.012,W-.01,.035,'#d3d8da')}WL.push([x-W/2,B,W,T])};
   const D=[SPK_Z[0],SPK_Z[1](L)],o9=n==2?[1,1,1]:[0,0,0];
   for(let i=0;i<8;i++)win(L/2+(i-3.5)*.985,!(i==0||i>5));
   for(const e of[0,1]){const f=x=>e?L-x:x;win(f(.72),0);win(f(1.86),n==2?0:1);win(f(2.72),n==2?0:1);win(f(3.55),n==2?0:1)}
   for(const x of D){const W=1.32;R(x-W/2-.05,SY0-.2,W+.1,2.46,'#1c3d54',.12);R(x-W/2,SY0-.2,W,2.41,SPKB,.09);{c.fillStyle='rgba(8,26,42,.16)';c.fillRect(X(x-W/2),0,X(W),h)}R(x-W/2,1.945,W,.17,'#e6e9ea');R(x-.022,SY0-.1,.044,2.26,'#17242d');R(x+.0,SY0-.1,.012,2.26,'#6d8796');
     for(const s of[-1,1]){const a=x+s*.345;R(a-.215,2.13+.03,.43,.86,'#0f161b',.13);R(a-.18,2.16+.03,.36,.8,'#22312f',.11);R(a-.1,2.45,.24,.42,'rgba(170,194,190,.5)');R(a-.1,2.45,.24,.03,'#d5dcdc');WL.push([a-.18,2.19,.36,.8])}}
   // 局徽＋車號（在車身正中）
   {const x=X(L/2),y=Y(1.62),W='#eef1f2';c.strokeStyle=W;c.fillStyle=W;c.lineWidth=.036*K;c.beginPath();c.ellipse(x,y,.12*K,.185*K,0,0,7);c.stroke();const bx=(a,b,ww,hh)=>c.fillRect(x+(a-ww/2)*K,y-(b+hh/2)*K,ww*K,hh*K);bx(0,.005,.036,.3);bx(0,.06,.19,.03);bx(0,-.005,.22,.026);bx(0,-.1,.15,.05);c.beginPath();c.arc(x,y-.115*K,.032*K,0,7);c.fill();
    const t=['','40TPK|32217|T','35TPK|32865|T'][n];if(t){const q=t.split('|');c.save();c.translate(x,Y(1.28));if(mir)c.scale(-1,1);c.fillStyle=W;c.textBaseline='alphabetic';const f=[.085,.15,.085].map(v=>'700 '+v*K+'px Arial,sans-serif');let tw=0;const ws=q.map((s,i)=>{c.font=f[i];return c.measureText(s).width});tw=ws.reduce((a,b)=>a+b,0)+.03*K;let u=-tw/2;c.textAlign='left';q.forEach((s,i)=>{c.font=f[i];c.fillText(s,u,0);u+=ws[i]+.015*K});c.restore()}}
   R(L/2-.05,3.18,.05,.05,'#cfd6d9',.025);
  });tx.em=sideEm(WL,L);return tx}}
{const u9=underGeo;underGeo=function(key,L,panto,loco,fc=0,both){if(key!='spk'&&key!='r100')return u9(key,L,panto,loco,fc,both);const g=u9(key=='r100'?'emd':'ck',L,0,key=='r100'?1:0,fc,both),p=g.attributes.position;for(let i=0;i<p.count;i++){if(p.getY(i)>3.5)p.setY(i,3);if(key=='spk'&&p.getY(i)<1.02&&Math.abs(p.getX(i))>1)p.setX(i,p.getX(i)*.93)}if(key=='spk'){const c=g.attributes.color;for(let i=0;i<c.count;i++)c.setXYZ(i,c.getX(i)*.55,c.getY(i)*.58,c.getZ(i)*.65)}return g};
 const e9=endGeo;endGeo=function(key,t){const g=e9(key=='spk'?'ck':key,t);if(key!='spk')return g;const c=g.attributes.color,b=new THREE.Color(0x31505f);for(let i=0;i<c.count;i++)if(c.getX(i)>.4&&c.getY(i)>.04&&c.getZ(i)<.05)c.setXYZ(i,b.r,b.g,b.b);return g};
 const l9=lampPos;lampPos=k=>k=='r100'?[.001,3.66,.02]:l9(k);
 const m9=lamp9;lamp9=function(r,gl,f,b){m9(r,gl,f,b);if(f.userData.key=='r100')r.hl.forEach((m,i)=>{m.position.set(0,i?3.45:3.66,f.userData.L/2-1.62);m.userData.k=.62;m.userData.c=1})};
 const NV=0x2b3853,WH=0xe8e6df,SL=0x2c2724,BK=0x141518,GY=0x3f444b;
 const geo=(P,N,C,I)=>{const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);return g};
 // 截面沿 z 拉伸（頂面、斜面；側面另外貼圖）
 const ext=(P,N,C,I,O,z0,z1,c,cap)=>{for(let i=0;i<O.length-1;i++){const a=O[i],b=O[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,n=[-dy/l,dx/l],k=P.length/3;for(const[q,z]of[[a,z0],[b,z0],[b,z1],[a,z1]]){P.push(q[0],q[1],z);N.push(n[0],n[1],0);C.push(...c)}I.push(k,k+1,k+2,k,k+2,k+3)}
  if(cap)for(const s of[-1,1]){const k=P.length/3,z=s>0?z1:z0;for(const q of O){P.push(q[0],q[1],z);N.push(0,0,s);C.push(...c)}for(let i=1;i<O.length-1;i++)s>0?I.push(k,k+i+1,k+i):I.push(k,k+i,k+i+1)}};
 const PX=mob?150:250,TX=(id,x0,x1,y0,y1,f)=>{const c=document.createElement('canvas');c.width=Math.round((x1-x0)*PX);c.height=Math.round((y1-y0)*PX);const g=c.getContext('2d');g.scale(PX,-PX);g.translate(-x0,-y1);f(g);const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=an;return LAMB({map:T,alphaTest:.5,side:2})};
 const pl=(m,x0,x1,y0,y1)=>new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,y1-y0).translate((x0+x1)/2,(y0+y1)/2,0),m);
 const RR=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,r);g.fill()},TT_=(g,s,x,y,h,c,w)=>{g.save();g.translate(x,y);g.scale(.01,-.01);g.fillStyle=c;g.font='700 '+h*100+'px "Arial Narrow",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,0,w*100);g.restore()};
 const CB=[[1.375,1.6],[1.375,3.2],[.74,3.8],[-.74,3.8],[-1.375,3.2],[-1.375,1.6]],HD=[[1.17,1.6],[1.17,3.3],[1.02,3.52],[.55,3.62],[-.55,3.62],[-1.02,3.52],[-1.17,3.3],[-1.17,1.6]];
 const nvs=(g,x0,x1,y0,y1)=>{g.fillStyle='#2b3853';g.fillRect(x0,y0,x1-x0,y1-y0);for(let i=0;i<60;i++){g.fillStyle=i%2?'rgba(120,135,165,.025)':'rgba(5,8,20,.035)';g.fillRect(x0+(i*.377)%(x1-x0),y0,.03+(i%4)*.02,y1-y0)}};
 const wn=(g,x,y,w,h)=>{RR(g,x,y,w+.05,h+.05,.09,'#0e1118');RR(g,x,y,w,h,.075,'#3c4a4c');g.fillStyle='rgba(190,205,195,.28)';g.fillRect(x-w*.32,y-h*.42,w*.5,h*.34)};
 const nb=(g,no,long)=>{for(const e of[-1,1]){RR(g,e*.47,3.57,.46,.23,.1,'#0f1114');TT_(g,no,e*.47,3.565,.17,'#e8e6df',.38)}RR(g,0,3.555,.24,.46,.1,'#121a33');for(const y of[3.66,3.45]){g.fillStyle='#0d0f14';g.beginPath();g.arc(0,y,.1,0,7);g.fill();g.fillStyle='#e9dcc0';g.beginPath();g.arc(0,y,.08,0,7);g.fill()}};
 const cl=(g,e,y)=>{g.fillStyle='#e8e6df';g.beginPath();g.arc(e,y,.105,0,7);g.fill();g.fillStyle='#2a1216';g.beginPath();g.arc(e,y,.06,0,7);g.fill()};
 const band=(g,x0,x1)=>{g.fillStyle='#e8e6df';g.fillRect(x0,2.38,x1-x0,.16)};
 const tex=no=>({
  face:TX('f'+no,-1.4,1.4,1.6,3.82,g=>{g.beginPath();CB.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.clip();nvs(g,-1.4,1.4,1.6,3.82);band(g,-1.4,1.4);for(const e of[-1,1]){wn(g,e*.405,3.07,.62,.44);wn(g,e*1.07,2.83,.42,.62)}RR(g,0,3.09,.13,.2,.01,'#e8a21e');g.strokeStyle='#b3261e';g.lineWidth=.025;g.beginPath();g.moveTo(.02,3.15);g.lineTo(-.025,3.09);g.lineTo(.025,3.09);g.lineTo(-.02,3.03);g.stroke();nb(g,no)}),
  nose:TX('n'+no,-.83,.83,1.66,2.84,g=>{g.beginPath();g.roundRect(-.83,1.6,1.66,1.24,.13);g.clip();nvs(g,-.83,.83,1.66,2.84);g.fillStyle='#e8e6df';for(const e of[-1,1]){g.beginPath();g.moveTo(e*.84,2.54);g.lineTo(e*.62,2.54);g.quadraticCurveTo(e*.09,2.46,0,1.72);g.lineTo(0,1.7);g.quadraticCurveTo(e*.17,2.28,e*.6,2.37);g.lineTo(e*.84,2.38);g.fill();}
   g.fillStyle='rgba(8,12,28,.5)';g.fillRect(-.006,1.66,.012,1.16);for(const e of[-1,1])cl(g,e*.58,2.45)}),
  pil:TX('p',-1.38,1.38,.3,1.72,g=>{g.fillStyle='#17181a';g.fillRect(-1.38,.3,2.76,1.42);g.fillStyle='#ffc044';for(let i=-3;i<9;i++)for(const e of[-1,1]){const y=-1.0+i*.45;g.beginPath();g.moveTo(0,y);g.lineTo(e*1.4,y+1.4*.82);g.lineTo(e*1.4,y+1.4*.82+.24);g.lineTo(0,y+.24);g.fill()}g.fillStyle='#0f1012';g.beginPath();g.moveTo(-.68,1.73);g.lineTo(.68,1.73);g.lineTo(.3,1.5);g.lineTo(0,1.4);g.lineTo(-.3,1.5);g.fill()}),
  hend:TX('e'+no,-1.2,1.2,1.6,3.64,g=>{g.beginPath();HD.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.clip();nvs(g,-1.2,1.2,1.6,3.64);band(g,-1.2,1.2);g.save();g.translate(0,-.2);nb(g,no);g.restore();for(const e of[-1,1])cl(g,e*.62,2.46);RR(g,0,2.1,.7,.9,.03,'#18233f')}),
  ...Object.fromEntries([['cs',1],['csL',-1]].map(([K,M_])=>[K,TX(K+no,0,2.0,1.6,3.2,g=>{nvs(g,0,2,1.6,3.2);band(g,0,2);wn(g,.52,2.83,.5,.6);wn(g,1.35,2.86,.72,.5);g.save();g.translate(.6,0);g.scale(M_,1);TT_(g,no,0,1.78,.14,'#e8e6df',.5);g.restore();g.strokeStyle='#e8e6df';g.lineWidth=.025;g.beginPath();g.ellipse(.6,2.12,.085,.17,0,0,7);g.stroke();g.beginPath();g.moveTo(.6,1.96);g.lineTo(.6,2.28);g.moveTo(.53,2.12);g.lineTo(.67,2.12);g.stroke()})]))});
 // 引擎蓋側面：車門、百葉窗、進氣網；白帶從駕駛室往後、彎下來接到車架
 const hs=()=>TX('h',0,11.2,1.6,3.3,g=>{nvs(g,0,11.2,1.6,3.3);g.strokeStyle='#e8e6df';g.lineWidth=.15;g.beginPath();g.moveTo(0,2.46);g.lineTo(.62,2.46);g.bezierCurveTo(1.0,2.44,.92,2.0,1.12,1.76);g.quadraticCurveTo(1.2,1.67,1.45,1.67);g.lineTo(11.2,1.67);g.stroke();
   for(let i=0;i<10;i++){const x=1.5+i*.94;g.strokeStyle='#0f1730';g.lineWidth=.018;g.strokeRect(x,1.82,.88,1.42);g.fillStyle='#2a3a63';g.fillRect(x+.76,2.45,.03,.18);if(i==0||i==1){g.fillStyle='#3a322b';g.fillRect(x+.1,2.0,.68,.95);g.strokeStyle='#17130f';g.lineWidth=.012;for(let k=0;k<9;k++){g.beginPath();g.moveTo(x+.1+k*.085,2);g.lineTo(x+.1+k*.085,2.95);g.moveTo(x+.1,2+k*.118);g.lineTo(x+.78,2+k*.118);g.stroke()}}else if(i%3==0||i==9)for(let k=0;k<11;k++){g.fillStyle='#0e1529';g.fillRect(x+.14,2.05+k*.09,.6,.045)}}});
 let HS;const C1={},qc=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
 function r100(no){if(C1[no])return C1[no].clone();const g=new THREE.Group,L=15.8,Z=L/2,sh=m=>{m.castShadow=true;g.add(m);return m},T=tex(no);HS??=hs();const P=[],N=[],C=[],I=[],B=(...a)=>vbox(P,N,C,I,...a),nv=qc(NV),sl=qc(SL),bk=qc(BK),gy=qc(GY),wh=qc(WH),rd=qc(0xa8261c),rb=qc(0x24407a),rod=(a,b,w,c)=>prism(P,N,C,I,a,b,w,c);
  const zc1=Z-1.42,zc0=zc1-2.0,zh0=-Z+.62;// 駕駛室、引擎蓋
  ext(P,N,C,I,CB,zc0,zc1,nv,1);ext(P,N,C,I,HD,zh0,zc0+.02,nv,1);
  B(-.83,.83,1.6,2.72,zc1-.02,Z-.52,nv);B(-.72,.72,2.72,2.83,zc1-.02,Z-.6,nv);// 短鼻
  B(-.58,.58,3.8,3.93,zc0+.35,zc1-.3,nv);for(let i=0;i<3;i++)B(-.5,.5,3.6,3.72,-Z+1.6+i*1.5,-Z+2.6+i*1.5,qc(0x202a45));B(-.28,.28,3.6,3.8,1.2,2.3,bk);
  B(-1.36,1.36,1.3,1.6,-Z+.3,Z-.3,sl);B(-1.33,1.33,1.56,1.6,-Z+.3,Z-.3,qc(0x4a4038));// 車架
  for(const e of[-1,1]){B(e*1.05-.3,e*1.05+.22,.62,1.12,-1.7,.1,sl);B(e*1.05-.3,e*1.05+.22,.62,1.12,.3,1.7,qc(0x3a312b));
   for(const z of[1,-1]){const zf=z*(Z-.18),x=e*1.4;rod([x,.75,zf],[x,2.62,zf],.02,rb);rod([x,2.62,zf],[e*.8,2.66,z*(Z-.56)],.02,rb);rod([x,2.62,zf],[x,2.5,z*(Z-1.3)],.02,rb);rod([x,.8,z*(Z-.9)],[x,2.5,z*(Z-.9)],.02,rb)}
   for(let i=0;i<9;i++)B(e*1.3-.012,e*1.3+.012,1.6,2.5,-Z+.9+i*1.2,-Z+.925+i*1.2,rb);rod([e*1.3,2.5,-Z+.9],[e*1.3,2.5,-Z+10.5],.016,rb)}
  for(const s of[-1,1]){const z=s*Z;B(-1.12,1.12,.1,.56,Math.min(z,z-s*.16),Math.max(z,z-s*.16),gy);B(-.22,.22,.68,1.0,Math.min(z-s*.3,z+s*.18),Math.max(z-s*.3,z+s*.18),bk);
   for(const[x,c]of[[.36,rd],[.5,wh]]){rod([x,1.02,z+s*.03],[x+.06,.6,z+s*.12],.026,c);rod([x+.06,.6,z+s*.12],[x+(x<.4?-.4:.3),.36,z+s*.08],.026,bk)}for(const e of[-1,1]){rod([e*.95,1.22,z+s*.06],[e*.28,1.2,z+s*.06],.016,bk);rod([e*.95,1.22,z+s*.06],[e*1.0,.95,z+s*.05],.016,bk);B(e*.72-.04,e*.72+.04,1.42,1.62,Math.min(z,z+s*.09),Math.max(z,z+s*.09),bk);B(e*.24-.03,e*.24+.03,1.22,1.42,Math.min(z,z+s*.07),Math.max(z,z+s*.07),bk)}}
  rod([-1.0,3.42,zc1-.05],[-1.0,3.42,zc1+.22],.12,qc(0x111722));for(const[a,b]of[[[-.98,2.55],[-1.16,3.12]],[[.98,3.1],[1.15,2.6]],[[-.12,2.9],[-.42,3.24]]])rod([...a,zc1+.05],[...b,zc1+.05],.012,bk);
  sh(new THREE.Mesh(geo(P,N,C,I),UMAT));sh(new THREE.Mesh(underGeo('r100',L,0,1),UMAT));
  const ad=(m,x0,x1,y0,y1,x,z,ry)=>{const q=pl(m,x0,x1,y0,y1);q.position.set(x,0,z);q.rotation.y=ry||0;g.add(q);return q};
  ad(T.face,-1.4,1.4,1.6,3.82,0,zc1+.012);ad(T.nose,-.83,.83,1.66,2.84,0,Z-.508);ad(T.pil,-1.38,1.38,.3,1.72,0,Z-.03);ad(T.pil,-1.38,1.38,.3,1.72,0,-Z+.03,Math.PI);ad(T.hend,-1.2,1.2,1.6,3.64,0,zh0-.012,Math.PI);
  // 右側（x>0）：u 往車尾；左側鏡像
  const R1=ad(T.cs,0,2,1.6,3.2,1.388,zc1,Math.PI/2),L1=ad(T.csL,0,2,1.6,3.2,-1.388,zc1,Math.PI/2),hl=zc0-zh0,R2=pl(HS,0,hl,1.6,3.3);R2.position.set(1.182,0,zc0);R2.rotation.y=Math.PI/2;g.add(R2);const L2=R2.clone();L2.position.x=-1.182;g.add(L2);
  g.userData.L=L;g.userData.key='r100';return C1[no]=g,g.clone()}
 const c9=carOf;carOf=function(key,head,panto,opt){if(key=='r100')return UMAT??=LAMB({vertexColors:true}),r100(opt||'R101');if(key=='spk')SPKN={a:1,b:2}[opt]||0;const g=c9(key,head,panto,opt);if(key!='spk'||g.userData.x9)return g;
  const P=[],N=[],C=[],I=[],B=(...a)=>vbox(P,N,C,I,...a),L=19.9,q1=qc(0x365a72),q2=qc(0x30516a),ln=qc(0x14222c),sl=qc(0x5f87a1),vt=qc(0x44474b),v2=qc(0x2a2c2f),dk=qc(0x1b1c1e);
  // 車頂通風器：低矮深灰方箱，約 2.1 m 一個
  for(let i=0;i<9;i++){const z=(i-4)*2.12;B(-.4,.4,3.6,3.72,z-.52,z+.52,v2);B(-.33,.33,3.72,3.86,z-.46,z+.46,vt);for(let k=0;k<5;k++)for(const e of[-1,1])B(e*.335-.006,e*.335+.006,3.73,3.85,z-.4+k*.19,z-.33+k*.19,v2)}
  {const Y=outline(1,3.95,30,'spk'),c=qc(0x2f4f64);for(const s of[-1,1]){if(opt=='tail'&&s<0)continue;const k=P.length/3,z=s*(L/2+.006);P.push(0,2.2,z);N.push(0,0,s);C.push(...c);for(const p of Y){P.push(p[0]*.998,p[1]*.999,z);N.push(0,0,s);C.push(...c)}for(let i=0;i<=Y.length-1;i++){const a=k+1+i,b=k+1+(i+1)%Y.length;I.push(k,a,b,k,b,a)}}}
  // 車門處車身往下延伸的裙板（兩側斜邊）、門縫、踏階
  for(const s of[-1,1])for(const zc of[L/2-SPK_Z[0],-(L/2-SPK_Z[0])]){const x=s*1.449,a=zc-s*0-.66,b=zc+.66,yb=.47,yt=1.0,V=[[a-.62,yt],[a-.48,yb],[b+1.0,yb],[b+1.14,yt]],k=P.length/3;for(const[dx,nx]of[[0,s],[-s*.05,-s]])for(const[z,y]of V){P.push(x+dx,y,z);N.push(nx,0,0);C.push(...(nx==s?q1:dk))}
    for(const o of[0,4])I.push(k+o,k+o+1,k+o+2,k+o,k+o+2,k+o+3,k+o,k+o+2,k+o+1,k+o,k+o+3,k+o+2);
    B(x-.004,x+.004,yb,1.0,a,b,q2);for(const z of[a,b])B(x-.007,x+.007,yb,1.0,z-.025,z+.025,ln);B(x-.007,x+.007,yb,1.0,zc-.02,zc+.02,ln);B(Math.min(x-s*.02,x+s*.05),Math.max(x-s*.02,x+s*.05),yb-.035,yb+.02,a-.03,b+.03,sl);B(Math.min(x-s*.6,x-s*.06),Math.max(x-s*.6,x-s*.06),yb,yb+.05,a,b,dk)}
  const m=new THREE.Mesh(geo(P,N,C,I),UMAT);m.castShadow=true;g.add(m);g.userData.x9=1;tC['spk'+(opt||'')]=g.clone();return g};
 // 編組：R100（駕駛室朝前）＋R100（駕駛室朝後）＋4 輛藍皮
 const t9=trainOf;trainOf=function(type,opt={}){if(type!='lanpi')return t9(type,opt);const S=[carOf('r100',1,0,'R101'),carOf('r100',1,0,'R133'),...[0,1,2,3].map(i=>carOf('spk',0,0,['a','b','','tail'][i]))];let d=0;S.forEach((c,i)=>{const l=c.userData.L;c.userData={key:c.userData.key,L:l,d:d+l/2,flip:i==1};d+=l+.55});return{cars:S,len:d-.55,type}}}
