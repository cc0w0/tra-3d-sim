// ===== 客車車尾：莒光號 10600 型、藍皮 40TPK32200 型 =====
// 莒光：照使用者 2026-12-26 的彰化站照片（正後方）＋Commons「A TRA FPK10600 coach at Qidu Station」（側面近照）。玻璃裡的「莒光號」牌是別人放的，不做。
// 藍皮：照 2013 年枋寮站 3671 次車尾照片（blog.udn.com/MoWangMi/11986849）＋Commons 40TPK32206／32202。改成解憂號以後的車尾沒找到照片，端板顏色跟著車側。
// 尺寸由照片比例量（車寬當 2.9 m），深度與車內景是估的。
SECT.ck=[[1.45,3.17],[1.43,3.23],[1.36,3.31],[1.2,3.43],[.92,3.545],[.5,3.63],[0,3.66]];SECT.spk=SECT.ck;TL8.ck=[1.13,1.46];TL8.spk=[1.15,1.42];
{const K0=SIDE_.ck;SIDE_.ck=q=>{K0(q);q.R(0,3.2,q.L,.45,'#aeada8');q.R(0,3.17,q.L,.03,'#5f5a52')};
 const s8=sidePaint;sidePaint=function(key,head,L,mir){const t=s8(key,head,L,mir);if(key=='spk'){const c=t.image,g=c.getContext('2d'),k=c.height/(SY1-SY0);g.fillStyle='#a9adae';g.fillRect(0,0,c.width,(SY1-3.2)*k);g.fillStyle='#22394a';g.fillRect(0,(SY1-3.2)*k,c.width,.035*k)}return t};
 const u8=underGeo;underGeo=function(key,L,panto,loco,fc=0,both){const g=u8(key,L,panto,loco,fc,both);if(key=='ck'){const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>3.5)p.setY(i,3)}return g};
 const V=(...a)=>new THREE.Vector3(...a),RD=12,cc=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
 // 收集幾何：方塊、棒、任意幾何
 const kit=()=>{const P=[],N=[],C=[],I=[],m=new THREE.Matrix4,o={P,B:(x0,x1,y0,y1,z0,z1,c)=>vbox(P,N,C,I,x0,x1,y0,y1,z0,z1,cc(c)),
   rod:(a,b,w,c)=>prism(P,N,C,I,a,b,w,cc(c)),line(L,w,c){for(let i=1;i<L.length;i++)o.rod(L[i-1],L[i],w,c)},
   G(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){m.makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z);g=g.clone().applyMatrix4(m);const k=P.length/3,q=cc(c),n=g.attributes.position.count;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<n;i++)C.push(...q);if(g.index)for(const i of g.index.array)I.push(k+i);else for(let i=0;i<n;i++)I.push(k+i)},
   cyl(r,h,c,x,y,z,ax,n=RD){o.G(new THREE.CylinderGeometry(r,r,h,n),c,x,y,z,ax=='z'?Math.PI/2:0,0,ax=='x'?Math.PI/2:0)},
   hose(L,r,c){o.G(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map(p=>V(...p))),18,r,6),c)},
   mesh(){const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);const h=new THREE.Mesh(g,UMAT);h.castShadow=true;return h}};return o};
 const PX=mob?150:260,rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
 const TXC=(x0,x1,y0,y1,f)=>{const c=document.createElement('canvas');c.width=Math.round((x1-x0)*PX);c.height=Math.round((y1-y0)*PX);const g=c.getContext('2d');g.scale(PX,-PX);g.translate(-x0,-y1);f(g);const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=an;return T};
 const uvB=(g,x0,x1,y0,y1)=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)-x0)/(x1-x0),(p.getY(i)-y0)/(y1-y0));return g};
 const tx=(g,s,x,y,h,c,w,f='700')=>{g.save();g.translate(x,y);g.scale(.01,-.01);g.fillStyle=c;g.font=f+' '+h*100+'px "Noto Sans TC","PingFang TC",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,0,w*100);g.restore()};
 const rr=(s,x,y,w,h,r)=>{const a=x-w/2,b=x+w/2,c=y-h/2,d=y+h/2;s.moveTo(a+r,c);s.lineTo(b-r,c);s.absarc(b-r,c+r,r,-Math.PI/2,0);s.lineTo(b,d-r);s.absarc(b-r,d-r,r,0,Math.PI/2);s.lineTo(a+r,d);s.absarc(a+r,d-r,r,Math.PI/2,Math.PI);s.lineTo(a,c+r);s.absarc(a+r,c+r,r,Math.PI,Math.PI*1.5);return s};
 const arch=(s,x,y0,y1,r)=>{s.moveTo(-x,y0);s.lineTo(x,y0);s.lineTo(x,y1-r);s.absarc(x-r,y1-r,r,0,Math.PI/2);s.lineTo(-x+r,y1);s.absarc(-x+r,y1-r,r,Math.PI/2,Math.PI);s.lineTo(-x,y0);return s};
 const body=y0=>{const s=new THREE.Shape,O=SECT.ck.map(p=>[p[0]*1.002,p[1]+.004]);s.moveTo(-O[0][0],y0);s.lineTo(O[0][0],y0);for(const p of O)s.lineTo(...p);for(const p of O.slice(0,-1).reverse())s.lineTo(-p[0],p[1]);s.closePath();return s};
 const dirt=(g,x0,x1,y0,y1,n,a,dk)=>{for(let i=0;i<n;i++){const x=x0+rnd()*(x1-x0),y=y1-rnd()*(y1-y0)*.7,h=.1+rnd()*.7;g.fillStyle=`rgba(${dk?'20,14,10':'255,225,200'},${a*rnd()})`;g.fillRect(x,y-h,.006+rnd()*.05,h)}};
 // 從門上的玻璃看進去：走道、兩側椅背、燈（畫的示意，不是照片）；夜間照車廂燈的亮度發光
 const cabin=ck=>{const X=.9,f=(g,em)=>{const y0=1.0,y1=3.2,vy=2.28,F=(c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()},b=(x0,x1,a,c,col)=>{g.fillStyle=col;g.fillRect(x0,a,x1-x0,c-a)};
   const w=ck?['#b8ad98','#8f8674','#5a2a26','#d9d4c6']:['#c2b48e','#9b8c66','#50605a','#d8d0b8'];b(-X,X,y0,y1,w[0]);F(w[3],[-X,y1],[X,y1],[.16,vy+.3],[-.16,vy+.3]);F(w[2],[-X*.62,y0],[X*.62,y0],[.09,vy-.42],[-.09,vy-.42]);
   for(const e of[-1,1]){F(w[1],[e*X,y1-.28],[e*X,vy+.32],[e*.2,vy+.1],[e*.2,vy+.26]);F(em?'#000':'#9fb6be',[e*X,vy+.3],[e*X,vy-.22],[e*.2,vy-.06],[e*.2,vy+.09]);for(let i=0;i<7;i++){const t=.2+.8*Math.pow(.66,i),t2=t*.88;F(ck?(i%2?'#22333f':'#2b3f4d'):(i%2?'#2f6a50':'#3a7a5d'),[e*X*t,vy-.12*t-.02],[e*X*t,vy-1.2*t],[e*.4*t,vy-1.2*t],[e*.4*t,vy-.16*t-.02]);if(ck)F('#c9a53a',[e*X*t,vy-.12*t-.02],[e*X*t,vy-.34*t],[e*.44*t,vy-.36*t],[e*.44*t,vy-.16*t-.02])}
     for(let i=0;i<6;i++){const t=.22+.78*Math.pow(.62,i);F('#fffbea',[e*.34*t,vy+.3+.55*t],[e*.5*t,vy+.3+.5*t],[e*.5*t*.8,vy+.3+.5*t*.8],[e*.34*t*.8,vy+.3+.55*t*.8])}}
   b(-.13,.13,vy-.42,vy+.3,ck?'#8d8f8c':'#a9a284');b(-.07,.07,vy-.05,vy+.2,em?'#20242a':'#cfdfe4');if(!ck){b(-.012,.012,y0,y1,'#d6d9d6')}
   if(em){g.fillStyle='rgba(0,0,0,.32)';g.fillRect(-X,y0,2*X,y1-y0)}else{g.fillStyle='rgba(12,14,18,.42)';g.fillRect(-X,y0,2*X,y1-y0)}};
  const t=TXC(-X,X,1,3.2,g=>f(g,0));t.em=TXC(-X,X,1,3.2,g=>f(g,1));return new THREE.Mesh(new THREE.PlaneGeometry(2*X,2.2).translate(0,2.1,-1.25),SLAM(t))};
 let GLS;const glass=(g,x0,x1,y0,y1,z)=>{GLS??=new THREE.MeshLambertMaterial({map:(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const q=c.getContext('2d');q.fillStyle='rgba(120,150,160,.16)';q.fillRect(0,0,64,128);q.fillStyle='rgba(235,244,248,.30)';q.beginPath();q.moveTo(10,0);q.lineTo(34,0);q.lineTo(6,128);q.lineTo(0,128);q.lineTo(0,50);q.fill();q.fillStyle='rgba(235,244,248,.14)';q.beginPath();q.moveTo(46,0);q.lineTo(54,0);q.lineTo(26,128);q.lineTo(18,128);q.fill();const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;return T})(),transparent:true,depthWrite:false});const m=new THREE.Mesh(uvB(g,x0,x1,y0,y1),GLS);m.position.z=z;m.renderOrder=3;return m};
 let LON,LOF;const lens=(lit,x,y,z,r)=>{LON??=new THREE.MeshBasicMaterial({color:0xff3a26});LOF??=LAMB({color:0x4a0f10});const m=new THREE.Mesh(new THREE.SphereGeometry(r,12,8,0,Math.PI*2,0,Math.PI/2).rotateX(Math.PI/2).scale(1,1,.7),lit?LON:LOF);m.position.set(x,y,z);return m};
 const room=(k,y0,y1,c)=>{const x=.9;for(const e of[-1,1])k.B(e*.9-.012,e*.9+.012,1.95,2.75,-.95,-.45,'#b9ccd2'); // 門後的小空間（向內看得到四面）
  k.B(-x-.03,-x,y0,y1,-1.26,-.02,c);k.B(x,x+.03,y0,y1,-1.26,-.02,c);k.B(-x,x,y1,y1+.03,-1.26,-.02,'#8b8779');k.B(-x,x,y0-.03,y0,-1.26,-.02,'#3b2f2b')};
 const coup=k=>{ // 自動連結器、解鎖桿、緩衝樑
  k.B(-1.3,1.3,.7,.99,-.42,-.03,'#1b1a19');k.B(-.17,.17,.66,.94,-.3,.12,'#2a2725');{const H=new THREE.Shape([[-.15,.1],[-.2,.2],[-.21,.37],[-.13,.44],[-.05,.4],[-.05,.3],[-.02,.25],[.05,.24],[.08,.33],[.16,.36],[.19,.28],[.17,.14],[.12,.1]].map(p=>new THREE.Vector2(p[0],-p[1]))),G=new THREE.ExtrudeGeometry(H,{depth:.33,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1}).rotateX(-Math.PI/2);k.G(G,'#3a3531',0,.63,0)}k.B(-.05,.03,.98,1.05,.14,.24,'#24211f');
  k.line([[-1.12,.86,.05],[-1.12,.68,.12],[-.95,.72,.12],[-.3,.76,.12],[-.1,1.02,.2]],.012,'#4b443e');for(const e of[-1,1])k.B(e*.62-.12,e*.62+.12,.5,.72,-.4,-.1,'#201e1c')};
 function tailCK(lit){const g=new THREE.Group,k=kit(),O='#dc6039',OD='#a8421f',R='#2d3033',R2='#383b3f',yB=1.0,mm=(ge,m,z)=>{const q=new THREE.Mesh(ge,m);q.position.z=z;q.castShadow=q.receiveShadow=true;g.add(q);return q};
  // 端板：橘紅色，開門洞
  const s=body(yB);s.holes.push(new THREE.Path().setFromPoints([V(-.5,1.12),V(-.5,2.96),V(.5,2.96),V(.5,1.12)]));
  mm(uvB(new THREE.ShapeGeometry(s),-1.46,1.46,1,3.68),LAMB({map:TXC(-1.46,1.46,1,3.68,q=>{q.fillStyle=O;q.fillRect(-1.5,.9,3,3);const v=q.createLinearGradient(0,3.68,0,1);v.addColorStop(0,'rgba(60,20,8,.20)');v.addColorStop(.25,'rgba(255,150,110,.07)');v.addColorStop(1,'rgba(40,12,6,.24)');q.fillStyle=v;q.fillRect(-1.5,.9,3,3);dirt(q,-1.45,1.45,1,3.6,70,.07,1);dirt(q,-1.45,1.45,1,3.6,30,.05,0);
    q.fillStyle='rgba(70,22,10,.55)';for(const e of[-1,1]){q.fillRect(e*.73-.006,1.1,.012,2.0);for(let i=0;i<13;i++){q.beginPath();q.arc(e*.76,1.15+i*.155,.009,0,7);q.fill()}}
    // 左上黃色高壓電警告牌
    q.fillStyle='#e8c21c';q.fillRect(-1.2,2.92,.115,.2);q.strokeStyle='#4b3a10';q.lineWidth=.006;q.strokeRect(-1.2,2.92,.115,.2);q.fillStyle='#c4261c';q.beginPath();q.moveTo(-1.125,3.1);q.lineTo(-1.175,3.02);q.lineTo(-1.14,3.025);q.lineTo(-1.16,2.955);q.lineTo(-1.105,3.04);q.lineTo(-1.14,3.036);q.fill();q.fillStyle='#5a4a14';q.fillRect(-1.19,2.93,.095,.012);
    q.strokeStyle='rgba(70,22,10,.5)';q.lineWidth=.008;q.strokeRect(-1.29,1.09,.07,.07)})}),0);
  room(k,1.12,2.96,'#8f8676');g.add(cabin(1));
  for(const e of[-1,1])k.B(e*.5-.012,e*.5+.012,1.12,2.97,-.1,.01,'#a8421f');k.B(-.5,.5,2.955,2.98,-.1,.01,'#5a2414');
  // 門洞兩側橘色門柱、灰色車門（橢圓洞是真的洞）
  for(const e of[-1,1])k.B(e*.43-.075,e*.43+.075,1.12,2.93,-.1,-.05,'#cf5630');k.B(-.5,.5,2.9,2.97,-.1,.02,'#5a2414');for(const y of[2.31,2.4,2.26])k.B(-.465,-.415,y,y+.05,-.05,-.035,'#d8d6cf');
  const d=new THREE.Shape;d.moveTo(-.355,1.12);d.lineTo(.355,1.12);d.lineTo(.355,2.9);d.lineTo(-.355,2.9);d.closePath();const h=new THREE.Path;h.absellipse(0,2.41,.225,.365,0,Math.PI*2);d.holes.push(h);
  mm(uvB(new THREE.ShapeGeometry(d,28),-.36,.36,1.1,2.92),LAMB({map:TXC(-.36,.36,1.1,2.92,q=>{q.fillStyle='#a9acab';q.fillRect(-.4,1,.8,2);const v=q.createLinearGradient(0,2.9,0,1.1);v.addColorStop(0,'rgba(40,44,46,.22)');v.addColorStop(.4,'rgba(255,255,255,.10)');v.addColorStop(1,'rgba(40,40,40,.26)');q.fillStyle=v;q.fillRect(-.4,1,.8,2);dirt(q,-.35,.35,1.12,2.9,26,.10,1);
    q.fillStyle='#dfe1df';q.fillRect(-.355,1.12,.035,1.78);q.fillStyle='rgba(30,30,30,.4)';q.fillRect(-.32,1.12,.006,1.78);
    // 小心夾手貼紙
    q.fillStyle='#e9e8e2';q.fillRect(-.19,1.87,.38,.115);q.strokeStyle='#8e8f8c';q.lineWidth=.004;q.strokeRect(-.19,1.87,.38,.115);tx(q,'小心夾手',0,1.935,.062,'#4a3f63',.25);q.fillStyle='#b0453c';q.fillRect(-.085,1.882,.17,.01);q.fillStyle='#55506a';q.fillRect(-.175,1.9,.035,.05);q.fillRect(.14,1.9,.035,.05);
    q.fillStyle='#6b6f70';q.fillRect(-.3,1.78,.045,.13);q.fillStyle='#2c2f31';q.fillRect(-.286,1.795,.018,.1);q.beginPath();q.arc(-.29,2.76,.014,0,7);q.fill()})}),-.085);
  {const e=new THREE.EllipseCurve(0,0,.232,.372,0,Math.PI*2),L=e.getPoints(36).slice(0,-1).map(p=>V(p.x,p.y+2.41,-.075));k.G(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L,true),40,.019,6,true),'#131415')}
  {const s=new THREE.Shape;s.absellipse(0,2.41,.228,.368,0,Math.PI*2);g.add(glass(new THREE.ShapeGeometry(s,28),-.23,.23,2.04,2.78,-.08))}
  // 黑色直筒橡膠風擋、上方橫筒遮簷、下方踏板
  for(const e of[-1,1]){k.cyl(.12,1.86,R,e*.565,2.02,.15,'y',16);k.B(e*.565-.05,e*.565+.05,1.1,2.95,0,.12,R2);k.cyl(.123,.03,'#0d0e0f',e*.565,1.1,.15,'y',16)}
  k.cyl(.125,1.46,R,0,3.0,.17,'x',16);k.B(-.77,.77,2.885,2.925,.05,.3,'#1d1f21');k.B(-.71,.71,3.1,3.128,.06,.27,R2);for(const e of[-1,1]){k.cyl(.105,.02,'#050506',e*.735,3.0,.17,'x',16);k.B(e*.8-.05,e*.8+.05,2.95,3.05,0,.05,'#2b2320')}
  k.line([[-.5,1.33,.02],[.5,1.33,.02]],.02,R2);{const q=[[-.56,1.07,.2],[.56,1.07,.2],[.47,1.34,.04],[-.47,1.34,.04]],G=new THREE.BufferGeometry;G.setAttribute('position',new THREE.Float32BufferAttribute(q.flat(),3));G.setIndex([0,1,2,0,2,3]);G.computeVertexNormals();k.G(G,'#26292b');k.B(-.56,.56,1.03,1.075,.0,.21,'#141516')}
  // 黃色橫桿、鏈條
  k.rod([-.46,2.09,.16],[.46,2.085,.16],.012,'#c8952a');{const n=26,L=[];for(let i=0;i<=n;i++){const u=i/n*2-1;L.push([u*.46,1.52+.115*u*u,.16])}for(let i=0;i<n;i++)k.rod(L[i],L[i+1],i%2?.0105:.0065,i%2?'#a98746':'#7e6330')}
  // 尾燈座
  for(const e of[-1,1]){const x=e*1.13,y=1.46;k.cyl(.13,.05,'#7a2c1b',x,y,.035,'z',20);k.cyl(.098,.03,'#5b2016',x,y,.068,'z',20);k.B(x-.012,x+.012,y+.12,y+.17,.02,.06,OD);for(const f of[-1,1])k.B(x+f*.13-.018,x+f*.13+.018,y-.012,y+.012,.03,.07,'#3b2018');g.add(lens(lit,x,y,.08,.068))}
  // 右邊三支彎把手、左邊一排小踏階、兩側扶手、燈鉤
  for(const y of[2.15,1.69,1.24])k.line([[.94,y+.06,.02],[.945,y-.02,.08],[1.02,y-.035,.09],[1.14,y-.012,.09],[1.27,y+.04,.09],[1.335,y+.085,.08],[1.335,y+.14,.02]],.014,'#5a2c22');for(const y of[2.13,1.67,1.22])k.B(1.3,1.36,y+.06,y+.17,.012,.03,'#3a1d16');
  for(const y of[3.25,2.81,2.38,1.95,1.53,1.13]){const a=y>3.2?-.88:-1.03,b=y>3.2?-.62:-.8;k.rod([a,y,.075],[b,y-.012,.075],.012,'#c24c28');for(const x of[a,b])k.rod([x,y,.0],[x,y,.075],.009,OD)}
  for(const e of[-1,1]){k.rod([e*1.415,.92,.06],[e*1.415,1.98,.06],.014,e<0?'#4b4744':'#54433c');for(const y of[.94,1.96])k.rod([e*1.38,y,.0],[e*1.415,y,.06],.01,'#4b4744')}
  for(const y of[2.24,1.79,1.34])k.B(-1.335,-1.29,y,y+.075,.012,.05,'#2a1a15');
  // 下緣：四個小撐板、兩側下垂的角
  for(const e of[-1,1]){k.B(e*1.35-.1,e*1.35+.1,.8,1.0,-.05,.012,'#d2582f');k.B(e*1.36-.09,e*1.36+.09,.72,.84,-.62,-.02,'#1e1b1a');for(const x of[.42,1.13])k.B(e*x-.055,e*x+.055,.9,1.02,-.03,.02,'#c9502b')}
  coup(k);
  // 空氣軟管（右）、車間電力與訊號跳線（左）
  k.cyl(.035,.09,'#8a1f22',.6,.86,.12,'z');k.hose([[.6,.84,.16],[.62,.7,.24],[.5,.48,.27],[.28,.34,.26],[.1,.3,.24]],.026,'#141416');k.hose([[.66,.84,.1],[.63,.66,.2],[.42,.42,.2],[.2,.34,.2]],.02,'#1f1d1c');k.cyl(.03,.09,'#8d6a30',.08,.3,.24,'x');k.hose([[.08,.3,.24],[-.05,.42,.24],[-.1,.62,.2]],.008,'#8a8a84');
  for(const x of[-1.12,-.98]){k.cyl(.075,.2,'#4b4a47',x,.78,.02,'z');k.cyl(.055,.12,'#64625d',x,.75,.13,'z')}k.hose([[-1.1,.74,.18],[-1.14,.45,.24],[-1.0,.26,.2],[-.86,.42,.12],[-.8,.66,.04]],.03,'#1d1d1e');for(let i=0;i<3;i++)k.hose([[-.98,.74,.18],[-.82+i*.05,.52-i*.05,.24],[-.7+i*.06,.42-i*.04,.18],[-.62+i*.04,.66,.02]],.014,'#242426');
  g.add(k.mesh());return g}
 function tailSPK(lit){const g=new THREE.Group,k=kit(),B='#3a6078',BD='#2c4c60',CV='#3a2b20',yB=1.0,mm=(ge,m,z)=>{const q=new THREE.Mesh(ge,m);q.position.z=z;q.castShadow=q.receiveShadow=true;g.add(q);return q},pnt=q=>{const v=q.createLinearGradient(0,3.68,0,1);v.addColorStop(0,'rgba(200,225,240,.12)');v.addColorStop(.35,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(6,18,28,.28)');q.fillStyle=v;q.fillRect(-1.5,.9,3,3)};
  const s=body(yB);s.holes.push(arch(new THREE.Path,.47,1.12,3.0,.2));
  mm(uvB(new THREE.ShapeGeometry(s,8),-1.46,1.46,1,3.68),LAMB({map:TXC(-1.46,1.46,1,3.68,q=>{q.fillStyle=B;q.fillRect(-1.5,.9,3,3);pnt(q);dirt(q,-1.45,1.45,1,3.6,60,.06,1);q.strokeStyle='rgba(12,30,42,.55)';q.lineWidth=.008;q.strokeRect(-1.27,1.08,.07,.07)})}),0);
  room(k,1.12,2.97,'#8d8468');g.add(cabin(0));
  // 折篷（棕黑色帆布）、外框（藍色、上緣圓角）
  const ring=(xo,yo,xi,yi,y0,z0,z1,c,ro,ri)=>{const f=arch(new THREE.Shape,xo,y0,yo,ro);f.holes.push(arch(new THREE.Path,xi,y0+.001,yi,ri));k.G(new THREE.ExtrudeGeometry(f,{depth:z1-z0,bevelEnabled:false,curveSegments:6}),c,0,0,z0)};
  for(let i=0;i<4;i++){ring(.56,3.12,.47,3.0,1.11,.012+i*.05,.04+i*.05,CV,.22,.18);ring(.53,3.09,.47,3.0,1.11,.04+i*.05,.062+i*.05,'#241a14',.2,.18)}
  ring(.6,3.17,.44,2.97,1.09,.212,.24,B,.2,.2);ring(.6,3.17,.57,3.14,1.09,.19,.212,BD,.2,.18);
  for(const e of[-1,1])for(const[y,x]of[[2.74,.8],[1.87,.86],[1.215,.82]])k.B(Math.min(e*.46,e*x),Math.max(e*.46,e*x),y-.115,y+.115,.24,.258,B);
  ring(.5,3.03,.462,2.99,1.11,-.1,.02,BD,.22,.19);
  // 車門（窗洞是真的洞）
  k.B(-.47,-.36,1.12,2.97,-.09,-.055,BD);k.B(.36,.47,1.12,2.97,-.09,-.055,BD);k.B(-.47,.47,2.9,3.0,-.09,-.055,BD);
  const d=new THREE.Shape;d.moveTo(-.365,1.12);d.lineTo(.365,1.12);d.lineTo(.365,2.91);d.lineTo(-.365,2.91);d.closePath();d.holes.push(rr(new THREE.Path,0,2.48,.38,.74,.08));
  mm(uvB(new THREE.ShapeGeometry(d,8),-.37,.37,1.1,2.92),LAMB({map:TXC(-.37,.37,1.1,2.92,q=>{q.fillStyle=B;q.fillRect(-.4,1,.8,2);pnt(q);dirt(q,-.36,.36,1.12,2.9,16,.07,1);q.fillStyle='rgba(10,26,38,.5)';q.fillRect(-.365,1.12,.008,1.79);q.fillRect(.357,1.12,.008,1.79)})}),-.085);
  {const f=rr(new THREE.Shape,0,2.48,.41,.77,.09);f.holes.push(rr(new THREE.Path,0,2.48,.345,.705,.07));k.G(new THREE.ExtrudeGeometry(f,{depth:.02,bevelEnabled:false,curveSegments:5}),'#15171a',0,0,-.085);g.add(glass(new THREE.ShapeGeometry(rr(new THREE.Shape,0,2.48,.37,.73,.07)),-.19,.19,2.1,2.86,-.078))}
  // 下方收起的渡板
  {const f=new THREE.Shape;f.moveTo(-.28,1.08);f.lineTo(.28,1.08);f.lineTo(.28,1.24);f.absarc(.18,1.26,.1,0,Math.PI/2);f.lineTo(-.18,1.36);f.absarc(-.18,1.26,.1,Math.PI/2,Math.PI);f.closePath();k.G(new THREE.ExtrudeGeometry(f,{depth:.02,bevelEnabled:false}),'#191b1c',0,0,.17);for(const x of[-.12,.12])k.B(x-.02,x+.02,1.06,1.16,.18,.21,'#2e2f2f')}
  // 尾燈：紅色圓環、中間燈罩；上方小燈架
  for(const e of[-1,1]){const x=e*1.15,y=1.42;k.G(new THREE.RingGeometry(.08,.15,28),'#b3201c',x,y,.045);k.cyl(.15,.03,'#7c1613',x,y,.028,'z',28);k.cyl(.088,.05,'#17181a',x,y,.05,'z',18);for(const f of[-1,1])k.B(x+f*.125-.03,x+f*.125+.03,y-.006,y+.006,.045,.055,'#2a0b0a');k.B(x-.02,x+.02,y+.23,y+.36,.012,.03,BD);k.B(x-.045,x-.02,y+.23,y+.25,.012,.045,BD);g.add(lens(lit,x,y,.074,.072))}
  // 兩側落水管、管夾、簷槽端
  for(const e of[-1,1]){k.cyl(.032,2.42,BD,e*1.415,1.94,.055,'y',8);for(const y of[2.98,2.1,1.12,.82])k.B(e*1.415-.05,e*1.415+.05,y-.012,y+.012,.01,.095,B);k.B(e*1.42-.09,e*1.42+.09,3.12,3.18,-.12,.1,B)}
  coup(k);k.B(-1.25,1.25,.93,1.0,-.1,.01,'#141312');
  // 右：紅色考克、黑色空氣軟管；左：淺灰色跳線
  k.cyl(.035,.1,'#a3201d',.36,.86,.2,'z');k.hose([[.36,.84,.24],[.4,.66,.32],[.26,.44,.32],[.06,.36,.28],[-.04,.36,.26]],.026,'#141416');k.cyl(.03,.09,'#7f8180',-.08,.36,.26,'x');k.cyl(.06,.1,'#1e1c1b',.52,.74,.1,'z');
  k.cyl(.05,.12,'#7d7a72',-1.12,.84,.08,'z');k.cyl(.06,.12,'#24211f',-.8,.82,.06,'z');k.hose([[-1.12,.8,.14],[-1.08,.56,.2],[-.98,.36,.2],[-.84,.36,.17],[-.79,.56,.12],[-.8,.78,.1]],.026,'#a39f92');
  g.add(k.mesh());return g}
 // 莒光號車頂冷氣：兩端各一具，梯形罩（Commons 七堵 10600、彰化 2021/12/30 照片）
 const acCK=L=>{const k=kit(),M='#918d85',D='#2a2a2a';for(const s of[-1,1]){const a=s*(L/2-.75),b=s*(L/2-3.3),z0=Math.min(a,b),z1=Math.max(a,b),q=[[-.86,3.5],[-.8,3.62],[-.5,3.93],[.5,3.93],[.8,3.62],[.86,3.5]],P=[],I=[],e=.34;const r=[[z0,q.map(p=>[p[0],p[1]>3.7?3.68:p[1]])],[z0+e,q],[z1-e,q],[z1,q.map(p=>[p[0],p[1]>3.7?3.68:p[1]])]];
    for(let i=0;i<3;i++)for(let j=0;j<5;j++){const n=P.length/3;P.push(...r[i][1][j],r[i][0],...r[i][1][j+1],r[i][0],...r[i+1][1][j+1],r[i+1][0],...r[i+1][1][j],r[i+1][0]);I.push(n,n+2,n+1,n,n+3,n+2)}
    const G=new THREE.BufferGeometry;G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setIndex(I);G.computeVertexNormals();k.G(G,M);for(const f of[-1,1]){{const Q=new THREE.PlaneGeometry(1.05,.3).rotateY(f*Math.PI/2).rotateZ(f*.80);k.G(Q,D,f*.665,3.79,z0+.98);k.G(Q,'#7b776f',f*.662,3.785,z0+1.9)}k.B(f*.86-.03,f*.86+.03,3.44,3.52,z0+.1,z1-.1,'#4a443c')}k.B(-.5,.5,3.93,3.94,z0+.42,z1-.42,'#7f7b73')}return k.mesh()};
 const cut=(m,L)=>{ // 拿掉車體 -z 端的封板，才看得進去
  const G=m.geometry.clone(),p=G.attributes.position,ix=[...G.index.array],gs=G.groups.map(g=>({...g})),out=[],ng=[];for(const g of gs){const s=out.length;for(let i=g.start;i<g.start+g.count;i+=3){const t=[ix[i],ix[i+1],ix[i+2]];if(t.every(v=>Math.abs(p.getZ(v)+L/2)<.002))continue;out.push(...t)}ng.push([s,out.length-s,g.materialIndex])}G.setIndex(out);G.clearGroups();ng.forEach(g=>G.addGroup(...g));m.geometry=G};
 {const l8=lamp9;lamp9=function(r,gl,f,b){l8(r,gl,f,b);if(/^(ck|spk)$/.test(b.userData.key))r.tl.forEach(m=>m.position.z=-b.userData.L/2-.15)}}
 const T9={},c8=carOf;carOf=function(key,head,panto,opt){if(key=='ckx')return carOf('ck',0,0,'tailx');if(key!='ck'&&key!='spk')return c8(key,head,panto,opt);const id=key+(opt||'');if(T9[id])return T9[id].clone();const tl=opt=='tail'||opt=='tailx',g=c8(key,head,panto,opt=='tailx'?'tail':opt),L=g.userData.L;
  if(tl){g.children.filter(m=>m.geometry&&Math.abs(m.position.z+L/2)<.01).forEach(m=>g.remove(m));const tb=g.children.find(m=>Array.isArray(m.material));cut(tb,L);const t=(key=='ck'?tailCK:tailSPK)(opt=='tail');t.rotation.y=Math.PI;t.position.z=-L/2;g.add(t)}
  if(key=='ck')g.add(acCK(L));T9[id]=g;return g.clone()}}
