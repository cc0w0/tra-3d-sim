// ===== EMU800：照使用者 2026-12-25「車輛補充」重做。形狀比例看實車照（維基共享資源 ED802／ED837／ED888、轉向架 FuTrain）
// 與田浦製作所-支社模型圖（只看比例，沒有拿來當貼圖）。實際公尺數沒有資料，用車寬、軌距與比例推 =====
const cg8=(P,N,C,I)=>{const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);return g},
 li8=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]},
 // 直立圓筒
 cy8=(P,N,C,I,x,z,r,y0,y1,c,n=12,r1=r)=>{const b=P.length/3;for(let i=0;i<=n;i++){const a=i/n*6.2832,u=Math.cos(a),v=Math.sin(a);P.push(x+u*r,y0,z+v*r,x+u*r1,y1,z+v*r1);N.push(u,0,v,u,0,v);C.push(...c,...c)}for(let i=0;i<n;i++){const k=b+i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}const t=P.length/3;P.push(x,y1,z);N.push(0,1,0);C.push(...c);for(let i=0;i<=n;i++){const a=i/n*6.2832;P.push(x+Math.cos(a)*r1,y1,z+Math.sin(a)*r1);N.push(0,1,0);C.push(...c)}for(let i=0;i<n;i++)I.push(t,t+2+i,t+1+i)};
// EMU800 的車頭、車側、車頂、車底、編組在 e800n.js；這裡留跟太魯閣、EMU700 共用的零件
// ---- 車頂、轉向架、車底 ----
const ac8=(G,z,s,o)=>{const{B,V,cy}=G,d=o.d||[.045,.04,.035];// s：機組朝向；o：顏色
 V(1.08,1.02,3.5,3.66,z-2.2,z+2.2,.12,d);V(.98,.7,3.6,o.h-.03,z-2.1,z+2.1,.62,o.hood);V(1.0,.9,3.62,o.h,z-1.36,z+1.36,.06,o.box);
 for(const e of[-1,1]){const zz=(a,b)=>s>0?[z-b,z-a]:[z+a,z+b];{const[a,b]=zz(-1.22,.32);B(e*.955-.035,e*.955+.035,3.7,o.h-.07,a,b,[.018,.018,.018]);for(let i=0;i<4;i++)B(e*.985-.02,e*.985+.02,3.725+i*.066,3.737+i*.066,a,b,[.16,.16,.15])}
  for(const t of[-1,1])for(let i=0;i<4;i++)B(e*.86-.035,e*.86+.035,3.7+i*.055,3.715+i*.055,z+t*1.42-.0*t-(t<0?.42:0),z+t*1.42+(t>0?.42:0),d)}
 for(const f of[-.52,.52]){cy(0,z+f,.4,o.h-.02,o.h+.015,[.09,.085,.08],16);cy(0,z+f,.1,o.h,o.h+.03,o.box,10);B(-.38,.38,o.h+.01,o.h+.022,z+f-.015,z+f+.015,[.3,.29,.27]);B(-.015,.015,o.h+.01,o.h+.022,z+f-.38,z+f+.38,[.3,.29,.27])}
 for(const e of[-.6,.6])for(const f of[-1.1,1.1])B(e-.05,e+.05,o.h,o.h+.05,z+f-.02,z+f+.02,d)};
const pan8=({B,V,cy},rod,Z)=>{const st=li8(0xb9bdbd),rb=li8(0x15140f);const T_=5.02,ins=(x,z,y0,h,r,c,n=5)=>{for(let i=0;i<n;i++)cy(x,z,r,y0+h*i/n,y0+h*(i+.55)/n,c,10,r*.8);cy(x,z,r*.55,y0,y0+h+.03,c,8)},ri=li8(0x7c3f30),wi=li8(0xd2d3cd),mg=li8(0x7c8488);
   B(-1.0,1.0,3.58,3.66,Z(3.35),Z(.05),li8(0x4d4b47));
   for(const e of[-.55,.55])for(const d of[2.02,2.9]){B(e-.14,e+.14,3.62,3.72,Z(d)-.14,Z(d)+.14,li8(0x5b5a56));ins(e,Z(d),3.72,.34,.075,ri)}
   for(const e of[-.55,.55])rod([e,4.1,Z(1.95)],[e,4.1,Z(2.98)],.035,mg);for(const d of[2.02,2.9])rod([-.62,4.1,Z(d)],[.62,4.1,Z(d)],.045,mg);
   rod([0,4.12,Z(2.75)],[0,4.5,Z(1.7)],.055,mg);rod([.0,4.5,Z(1.7)],[0,T_-.12,Z(2.78)],.028,mg);rod([.13,4.12,Z(2.55)],[.05,4.42,Z(1.75)],.014,st);B(-.09,.09,4.44,4.56,Z(1.76),Z(1.64),mg);
   for(const e of[-1,1])rod([0,T_-.12,Z(2.78)],[e*.42,T_-.04,Z(2.78)],.016,mg);
   for(const f of[-.17,.17]){const z=Z(2.78)+f;B(-.52,.52,T_-.03,T_,z-.025,z+.025,rb);for(const e of[-1,1]){rod([e*.5,T_-.015,z],[e*.74,T_-.05,z],.017,li8(0xd99a1f));rod([e*.74,T_-.05,z],[e*.86,T_-.2,z],.015,li8(0xd99a1f));rod([e*.86,T_-.2,z],[e*.82,T_-.3,z],.013,mg)}}
   // 高壓設備：網格箱、紅褐與白色礙子
   B(-.75,-.2,3.68,4.08,Z(.62),Z(.12),li8(0x9b9a93));for(let i=0;i<4;i++)B(-.76,-.19,3.72+i*.09,3.735+i*.09,Z(.625),Z(.115),li8(0x5d5c57));ins(.1,Z(.85),3.66,.4,.12,ri,6);ins(.5,Z(1.5),3.66,.3,.19,ri,5);cy(.5,Z(1.5),.26,3.64,3.7,li8(0x6a6965));ins(.62,Z(.75),3.66,.4,.1,wi,6);ins(.75,Z(.3),3.66,.5,.075,wi,8);B(-.6,-.25,3.68,3.8,Z(1.55),Z(1.25),li8(0xb9b3a6));rod([.1,4.08,Z(.85)],[.5,3.98,Z(1.5)],.012,rb);rod([.1,4.08,Z(.85)],[.62,4.08,Z(.75)],.012,rb);rod([.62,4.1,Z(.75)],[.75,4.2,Z(.3)],.012,rb);rod([.5,3.98,Z(1.5)],[.5,4.1,Z(2.0)],.012,rb)};
{const u8=underGeo;underGeo=function(key,L,panto,loco,fc=0,...r){
  if(key=='emu700'){// 冷氣：米灰本體、兩端橘褐斜坡、頂上兩個風扇、側面百葉
   const g=u8(key,L,panto,loco,fc,...r),p=g.attributes.position,I=[],ix=g.index.array,pz=L/2-3.2,z0=L*.27;for(let i=0;i<ix.length;i+=3){let h=1;for(let j=0;j<3;j++){const y=p.getY(ix[i+j]),z=Math.abs(p.getZ(ix[i+j]));if(!(y>3.42&&y<4.05&&z>z0-2.4&&z<z0+2.4))h=0}if(h&&panto){let k=1;for(let j=0;j<3;j++){const z=p.getZ(ix[i+j]);if(z<pz-.95||z>pz+.9)k=0}if(k)h=0}if(!h)I.push(ix[i],ix[i+1],ix[i+2])}
   const P=[...p.array],N=[...g.attributes.normal.array],C=[...g.attributes.color.array],G={B:(...a)=>vbox(P,N,C,I,...a),V:(...a)=>vtr(P,N,C,I,...a),cy:(...a)=>cy8(P,N,C,I,...a)},o={h:4.06,hood:li8(0x8c6046),box:li8(0xc2b9a4)};ac8(G,z0-(fc?.6:0),1,o);ac8(G,panto?-z0:-z0,-1,o);return cg8(P,N,C,I)}
  const TK=key=='taroko';if(!TK)return u8(key,L,panto,loco,fc,...r);const NL=TK?4.2:2.42,AX=TK?1.08:1.15;
  const P=[],N=[],C=[],I=[],B=(...a)=>vbox(P,N,C,I,...a),V=(...a)=>vtr(P,N,C,I,...a),cy=(...a)=>cy8(P,N,C,I,...a),rod=(a,b,w,c)=>prism(P,N,C,I,a,b,w,c),G={B,V,cy},H=fc>0,Z=d=>L/2-(H?NL:0)-d,
   g1=li8(TK?0x51463c:0x6b6d68),g2=li8(TK?0x3f362e:0x54564f),g3=li8(TK?0x665c50:0x747670),dk=li8(0x1f1e1b),rb=li8(0x15140f),st=li8(TK?0x8a8378:0xb9bdbd),rs=li8(TK?0x4a3a30:0x6a4a3a),lg=li8(TK?0x6b6257:0x7f807b),bk=li8(0x262521);
  B(-1.3,1.3,.9,1.03,-L/2+.1,L/2-.1-fc,dk);
  // 轉向架
  for(const[z,f]of[[H?(TK?Z(.15):-L/2+17.025):7.15,1],[H?-L/2+2.725:-7.15,-1]])for(const e of[-1,1]){
   B(e*1.02-.07,e*1.02+.07,.62,.78,z-.62,z+.62,g1);for(const s of[-1,1]){rod([e*1.02,.7,z+s*.6],[e*1.02,.82,z+s*.95],.08,g1);B(e*1.02-.07,e*1.02+.07,.74,.88,z+s*1.25-.42,z+s*1.25+.42,g1);
     whl(P,N,C,I,e*.6,.43,z+s*AX,.43,.065,dk,li8(0x4e443b));whl(P,N,C,I,e*1.08,.43,z+s*AX,.13,.07,g3,f*s>0?li8(0x8a4a38):g3);
     for(const t of[-1,1]){cy(e*1.05,z+s*AX+t*.27,.105,.46,.76,g2,10);cy(e*1.05,z+s*AX+t*.27,.125,.6,.64,g1,10);cy(e*1.05,z+s*AX+t*.27,.12,.42,.47,g1,10)}B(e*1.05-.06,e*1.05+.06,.36,.44,z+s*AX-.36,z+s*AX+.36,g1);B(e*1.05-.03,e*1.05+.05,.62,.86,z+s*AX-.05,z+s*AX+.05,g2)}
   cy(e*.98,z,.27,.8,.98,rb,14);B(e*1.06-.06,e*1.06+.07,.5,.66,z-.42,z+.38,rs);rod([e*1.2,.58,z-.1],[e*1.2,.6,z-.86],.045,st);rod([e*1.2,.6,z-.86],[e*1.2,.6,z-.98],.022,g3);B(e*1.12-.07,e*1.12+.11,.56,.94,z-1.06,z-.94,g1);B(e*1.12-.03,e*1.12+.03,.2,.86,z-.62,z-.56,g2)}
  // 車底設備：有空隙，看得到對面
  const e0=H?Z(TK?1.75:3.75):.365*L-1.75,e1=H?-L/2+4.35:-.365*L+1.75,K=[['t',.65],['t',.75],['b',1.35],['x',.42],['g',.35],['b',.85],['g',.3],['x',1.15],['x',1.15],['g',.45],['w',1.9],['g',.4],['b',.8],['x',.6],['t',.7],['x',.9]];
  for(const e of[-1,1]){let z=e0,i=e>0?0:7;while(1){const[k,w]=K[i++%K.length];if(z-w<e1)break;const m=z-w/2,X=e*1.2;
    if(k=='t'){whl(P,N,C,I,X-e*.1,.62,m,.29,.3,li8(0x77706a),li8(0x5a504a));whl(P,N,C,I,X+e*.2,.62,m,.1,.02,li8(0x3d3531),li8(0x3d3531))}
    if(k=='b'){B(X-.3,X+.02,.44,.84,z-w+.08,z-.08,bk);whl(P,N,C,I,X-e*.12,.6,m-w*.18,.21,.2,bk,li8(0x35332e));B(X-.02,X+.05,.55,.8,m+w*.2,m+w*.38,lg);B(X-.24,X-.02,.84,.92,z-w,z,dk)}
    if(k=='x'){B(X-.36,X+.06,.36,.89,z-w+.05,z-.03,i%3?lg:g3);for(let j=0;j<Math.floor(w/.4);j++)B(X+e*.06-.01,X+e*.06+.012,.44,.8,z-.1-j*.4-.28,z-.1-j*.4,i%3?g3:g1)}
    if(k=='w'){B(X-.42,X+.05,.32,.89,z-w+.05,z-.03,lg);for(let y=.4;y<.8;y+=.075)B(X+e*.05-.01,X+e*.05+.015,y,y+.03,z-w+.15,z-.8,dk);B(X+e*.05-.01,X+e*.05+.015,.42,.8,z-.7,z-.12,g3)}
    z-=w+.08}
   // 端部箱子、踏梯、軟管
   if(!H)B(e*1.1-.2,e*1.1+.14,.42,.88,L/2-.95,L/2-.4,g3);B(e*1.1-.2,e*1.1+.14,.42,.88,-L/2+.35,-L/2+.85,g3);for(const y of[.35,.6])B(e*1.3-.03,e*1.3+.05,y,y+.03,e0-.05,e0+.3,g3);for(const f of[-.05,.3])B(e*1.3-.02,e*1.3+.02,.33,.95,e0+f-.012,e0+f+.012,g3)}
  B(-.16,.16,.72,1.02,-L/2-.4,-L/2+.1,rs);B(-.09,.09,.8,.96,-L/2,-L/2+.7,dk);if(!H){B(-.16,.16,.72,1.02,L/2-.1,L/2+.12,rs)}
  tkRoof(P,N,C,I,L,H,panto,Z,rod,G);return cg8(P,N,C,I)}}
// ---- 頭燈：近燈＝上面兩顆；遠燈＝上面兩顆＋中下方一起亮（使用者 2026-12-25 指定） ----
// 沒列在這裡的（R200、GE E200–E400、柴電、DR1000）還不確定，維持原樣，等使用者確認
// 黃光燈泡：中間亮、外圈琥珀黃，近燈遠燈都是（EMU800：使用者 2026-12-30 指定，ED838 夜間照、ED871 日間照）
let YL8=null;const LZ8=[];const yl8=m=>{YL8??=ctex(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);for(const[p,f]of[[0,'rgba(255,250,224,1)'],[.17,'rgba(255,233,160,1)'],[.3,'rgba(255,196,84,.96)'],[.4,'rgba(255,170,56,.5)'],[.6,'rgba(255,150,40,.16)'],[1,'rgba(255,140,30,0)']])g.addColorStop(p,f);c.fillStyle=g;c.fillRect(0,0,128,128)});const q=m.material;q.map=YL8;q.blending=THREE.NormalBlending;q.toneMapped=false;q.color.setHex(0xffffff);m.userData.y=1};
const HB8={emu500:{lo:[.15,3.565,.12],hi:[[.77,1.61]]},emu600:{lo:[.15,3.565,.12],hi:[[.77,1.61]]},emu700:{lo:[.15,3.35],hi:[[.615,1.86]]},emu800:{lo:[.765,3.312],hi:[[.32,1.845]],y:1},emu800b:{lo:[.765,3.312],hi:[[.32,1.845]],y:1},emu3000:{lo:[.15,3.385],hi:[[.78,2.0]],w:1,c:1},taroko:{lo:[.125,3.44,.6],hi:[[.86,2.1]]},puyuma:{lo:[.776,3.45],hi:[[.79,2.04]]},e1000:{lo:[.09,3.16],hi:[[.6,1.25]],c:1},e500:{lo:[.155,3.77],hi:[[.945,2.045]]},r200:{lo:[.058,3.73],hi:[[1.1,2.09]]}};
for(const k in HB8)HLP[k]=HB8[k].lo.slice(0,2);
// 尾燈：放在各車車頭自己那顆紅燈上；ck＝莒光客車車尾兩個紅燈、貨車放車架兩側
const TL8={emu500:[1.08,1.61],emu600:[1.08,1.61],emu700:[.89,1.86],emu800:[.707,1.915],emu800b:[.707,1.915],emu3000:[.64,1.86],taroko:[.58,2.02],puyuma:[.47,1.99],e500:[.71,2.045],e1000:[.8,1.25],dr3100:[1.12,1.52],dr1000:[1,1.43],ck:[1.1,1.55]};
{const l9=lamp9;lamp9=function(r,gl,f,b){l9(r,gl,f,b);{const kb=b.userData.key||'',kt=kb.startsWith('emu3000')?'emu3000':kb,q=r.type=='freight'?[1.05,1.02]:TL8[kt],d=b.userData.flip&&(NOSE[kb]||NOSE[kt]);if(q)r.tl.forEach((m,i)=>m.position.set((i?1:-1)*q[0],q[1],d?b.userData.L/2+noseZ(d,q[0],q[1])-d.L+.12:m.position.z))}const k0=f.userData.key||'',k=k0.startsWith('emu3000')?'emu3000':k0,h=HB8[k];if(!h)return;const d=NOSE[k0]||NOSE[k];if(h.lo[2])r.hl.forEach(m=>m.position.z+=h.lo[2]);if(h.lo[0]<.2)r.hl.forEach(m=>m.userData.k=.58);if(h.c)r.hl.forEach(m=>m.userData.c=1);if(h.y)r.hl.forEach(yl8);r.hi=[];for(const e of[-1,1])for(const[x,y]of h.hi){const m=gl(f,0xfff4cf,e*x,y,f.userData.L/2+noseZ(d,x,y)-d.L+.2,.8);m.userData.k=h.hi.length>1?1.2:1.6;m.userData.w=h.w;if(h.y)yl8(m);r.hi.push(m)}
  if(k0.startsWith('emu800')){led8init(r,d);
   // 亮燈時整個燈罩都亮（ED838 遠燈、ED836、ED872 近燈照片）：貼著車頭曲面的發亮片，[0] 上面兩顆、[1] 中下兩顆；光暈每格往鏡頭方向挪 0.7 公尺（light.js），斜看也對準燈罩、不會被車頭切掉
   for(const m of[...r.hl,...r.hi])m.userData.p0=[m.position.x,m.position.y,f.userData.L/2-d.L+noseZ(d,m.position.x,m.position.y)];const z0=f.userData.L/2-d.L;r.lz=[[.77,3.315,.21,.127,.06],[.32,1.845,.143,.143,.143]].map(([x0,y0,hw,hh,rr],n)=>{const P=[],U=[],I=[];for(const e of[-1,1]){const b=P.length/3;for(let j=0;j<=2;j++)for(let i=0;i<=4;i++){const x=e*x0+(i/2-1)*hw,y=y0+(j-1)*hh;P.push(x,y,z0+noseZ(d,x,y)+.014);U.push(i/4,1-j/2)}for(let j=0;j<2;j++)for(let i=0;i<4;i++){const a=b+j*5+i;I.push(a,a+1,a+5,a+1,a+6,a+5)}}
    const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
    const m=new THREE.Mesh(g,LZ8[n]??=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,map:ctex(128,Math.round(128*hh/hw),(c,w,h)=>{c.beginPath();c.roundRect(1,1,w-2,h-2,rr/hw*w/2-1);c.clip();const q=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.52);for(const[p,k]of n?[[0,'#fffdf0'],[.45,'#fff3cc'],[.8,'#ffd98c'],[1,'#e9a44c']]:[[0,'#fffbe6'],[.35,'#ffe9a8'],[.62,'#ffc866'],[1,'#b8742c']])q.addColorStop(p,k);c.fillStyle=q;c.fillRect(0,0,w,h)})}));m.material.keep=1;m.visible=false;m.renderOrder=2;f.add(m);return m})}
  
  }}
