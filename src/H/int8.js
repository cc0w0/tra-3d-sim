// ===== EMU800 車內視角：座椅、顯示器照使用者 2026-12-25「車輛補充 2」（B1～B4、C1～C5、A2、A4、A5）；
// 尺寸照製造商規格表：地板離軌面 1.184、天花板高 2.15。沒有公布的（椅距、架子高度）用座位數和照片比例推 =====
const IN8S=new Map;let IN8=null;const inM8=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:true});NOCAST.add('in8');M.in8=inM8;
// LED 點矩陣：先畫在低解析度畫布，再放大加上格點
const dotM8=(()=>{const m={};return(w,h,k)=>m[w+','+h]??=(()=>{const c=document.createElement('canvas');c.width=w*k;c.height=h*k;const x=c.getContext('2d');x.fillStyle='#0d0d0d';for(let i=0;i<=w;i++)x.fillRect(i*k-k*.14,0,k*.28,h*k);for(let i=0;i<=h;i++)x.fillRect(0,i*k-k*.14,w*k,k*.28);return c})()})();
const LCF8='"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
// kind：mix＝長短途（藍頭 2～7 車）、long＝長條椅（黃頭 2～7 車）、ed＝1、8 車（兩批一樣）
function mkIn8(L,kind){
 const ED=kind=='ed',NL=ED?2.42:0,Lb=L-NL,P=[],N=[],C=[],I=[],G=new THREE.Group,F=1.184,HW=1.31,CE=F+2.15,D=DX8(ED?1:0,Lb),W=WX8(ED?1:0,Lb,0),Z=d=>L/2-NL-d,B=(...a)=>vbox(P,N,C,I,...a),rod=(a,b,w,c)=>prism(P,N,C,I,a,b,w,c),cy=(...a)=>cy8(P,N,C,I,...a),d0=ED?2.35:.12,d1=Lb-.12,Bz=(x0,x1,y0,y1,a,b,c)=>B(Math.min(x0,x1),Math.max(x0,x1),y0,y1,Z(b),Z(a),c);
 const cr=li8(0xe6e4dc),cr2=li8(0xd6d4cb),wh=li8(0xe6e6e1),sv=li8(0xc3c6c7),sv2=li8(0x8f9395),bu=li8(0x2a4272),bu2=li8(0x243a68),rd=li8(0xb83238),rd2=li8(0xa82c33),gy=li8(0x8a8e90),k=li8(0x16181a),yl=li8(0xe0a81c),ye=li8(0xe9c21d),am=li8(0xe8962a),kb=li8(0x5d7f9c),dk=li8(0x35383b),rb8=li8(0x3f66a8);
 const q=(v,n,c)=>{const b=P.length/3;for(const p of v){P.push(...p);N.push(...n);C.push(...c)}const[a,d,e]=[v[0],v[1],v[2]],u=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],w=[e[0]-a[0],e[1]-a[1],e[2]-a[2]],m=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],s=m[0]*n[0]+m[1]*n[1]+m[2]*n[2]>0;I.push(...(s?[b,b+1,b+2,b,b+2,b+3]:[b,b+2,b+1,b,b+3,b+2]))};
 const wall=(e,a,b,y0,y1,c)=>q([[e*HW,y0,Z(a)],[e*HW,y0,Z(b)],[e*HW,y1,Z(b)],[e*HW,y1,Z(a)]],[-e,0,0],c);
 const add=(m,w,h,x,y,z,ry,rx=0,to=G)=>{const g=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);g.position.set(x,y,z);g.rotation.set(rx,ry,0,'YXZ');to.add(g);return g};
 // 側牆（留窗、門洞）、下緣踢腳、上方轉角
 for(const e of[-1,1]){const O=[...W.map(x=>[x-.61,x+.61,2.09,2.8,0]),...D.map(x=>[x-.66,x+.66,F,3.02,1])].sort((a,b)=>a[0]-b[0]);let p=d0;for(const[a,b,y0,y1,dr]of O){wall(e,p,a,F,3.12,cr);if(!dr)wall(e,a,b,F,y0,cr);wall(e,a,b,y1,3.12,cr);p=b;
   if(!dr){for(const s of[a,b])B(e*HW-.03,e*HW+.09,y0,y1,Z(s)-.02,Z(s)+.02,k);for(const y of[y0,y1])B(e*HW-.03,e*HW+.09,y-.02,y+.02,Z(b),Z(a),k);if(W.indexOf((a+b)/2)%2)B(e*HW+.04,e*HW+.07,2.5,2.54,Z(b),Z(a),wh)}}
  wall(e,p,d1,F,3.12,cr);B(e*HW-(e>0?.03:0),e*HW+(e<0?.03:0),F,F+.1,Z(d1),Z(d0),kb);
  q([[e*HW,3.12,Z(d0)],[e*HW,3.12,Z(d1)],[e*1.12,CE,Z(d1)],[e*1.12,CE,Z(d0)]],[-e*.7,-.7,0],cr2);
  q([[e*.98,CE-.012,Z(d0+.35)],[e*.98,CE-.012,Z(d1-.35)],[e*.78,CE-.012,Z(d1-.35)],[e*.78,CE-.012,Z(d0+.35)]],[0,-1,.02],[3,3,2.9]);for(const x of[.76,1.0])B(e*x-.012,e*x+.012,CE-.035,CE,Z(d1-.3),Z(d0+.3),gy);for(let d=d0+1.4;d<d1-.9;d+=1.25)B(e*.88-.1,e*.88+.1,CE-.03,CE-.008,Z(d)-.02,Z(d)+.02,gy)}
 // 天花板：縱向細條板、冷氣出風口
 q([[-1.12,CE,Z(d0)],[1.12,CE,Z(d0)],[1.12,CE,Z(d1)],[-1.12,CE,Z(d1)]],[0,-1,0],wh);for(let x=-.7;x<=.71;x+=.1)B(x-.003,x+.003,CE-.004,CE,Z(d1),Z(d0),li8(0xaeb1b3));
 for(const d of[(D[0]*.55+D[1]*.45)-1.15,D[1]+1.25,D[2]+1.6]){if(d>d1-.6)continue;B(-.46,.46,CE-.022,CE,Z(d)-.36,Z(d)+.36,wh);B(-.37,.37,CE-.028,CE-.015,Z(d)-.27,Z(d)+.27,sv2);for(let i=0;i<13;i++)B(-.36,.36,CE-.036,CE-.026,Z(d)-.255+i*.041,Z(d)-.235+i*.041,wh);B(-.012,.012,CE-.04,CE-.026,Z(d)-.27,Z(d)+.27,wh)}
 // 地板：藍灰小碎點
 {const t=ctex(512,512,(c,w,h)=>{c.fillStyle='#6d8fae';c.fillRect(0,0,w,h);for(let i=0;i<2600;i++){c.fillStyle=['#a9c3d6','#4c6c8c','#d6dfe2','#c7bd8f','#587a9b'][i%5];c.globalAlpha=.55;c.fillRect(Math.random()*w,Math.random()*h,1.5+Math.random()*3,1.5+Math.random()*2.5)}c.globalAlpha=1;c.fillStyle='rgba(30,45,60,.35)';c.fillRect(0,0,2,h)});t.wrapS=t.wrapT=THREE.RepeatWrapping;const g=new THREE.PlaneGeometry(HW*2,d1-d0);g.rotateX(-Math.PI/2);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*2.6/1.3,u.getY(i)*L/1.3);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,color:0x9aa0a6}));m.position.set(0,F,Z((d0+d1)/2));G.add(m);
  const r=ctex(64,8,(c,w,h)=>{const a=c.createLinearGradient(0,0,w,0);a.addColorStop(0,'rgba(255,255,255,0)');a.addColorStop(.5,'rgba(255,255,255,.34)');a.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=a;c.fillRect(0,0,w,h)}),rm=new THREE.MeshBasicMaterial({map:r,transparent:true,depthWrite:false});for(const e of[-1,1]){const g=new THREE.PlaneGeometry(.4,d1-d0-.6);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,rm);m.position.set(e*.55,F+.006,Z((d0+d1)/2));G.add(m)}}
 // 座椅：側面輪廓往寬度方向拉
 const ext=(pr,o,f,w,c)=>{const n=pr.length,A=s=>pr.map(p=>[o[0]+f[0]*p[0]-f[1]*s,F+p[1],o[2]+f[1]*p[0]+f[0]*s]),a=A(-w),b=A(w);for(let i=0;i<n;i++){const j=(i+1)%n,dx=pr[j][0]-pr[i][0],dy=pr[j][1]-pr[i][1],l=Math.hypot(dx,dy)||1,nx=dy/l,ny=-dx/l;q([a[i],b[i],b[j],a[j]],[f[0]*nx,ny,f[1]*nx],c)}
   for(const[s,v]of[[-1,a],[1,b]]){const m=[-f[1]*s,0,f[0]*s];for(let i=1;i<n-1;i+=1)q([v[0],v[i],v[i+1],v[i+1]],m,c)}};
 // 優先席椅套上的淡色小人
 const FP=[],FU=[],FI=[],fig=(o,f,w,a,b)=>{const n=FP.length/3,R=(p,s)=>FP.push(o[0]+f[0]*p[0]-f[1]*s,F+p[1],o[2]+f[1]*p[0]+f[0]*s);R(a,-w);R(a,w);R(b,w);R(b,-w);FU.push(0,0,1,0,1,1,0,1);FI.push(n,n+1,n+2,n,n+2,n+3)};
 const SP=.441,cu=[[.02,.36],[.44,.38],[.48,.42],[.46,.475],[.05,.45]],ba=[[-.1,.4],[.03,.43],[.07,.62],[.02,.95],[-.03,1.1],[-.08,1.13],[-.15,1.1],[-.17,1.0]];
 const seat=(x,z,f,red)=>{const o=[x,0,z];ext(cu,o,f,.212,red?rd:bu);ext(ba,o,f,.212,red?rd2:bu2);if(red){fig(o,f,.2,[.452,.482],[.07,.459]);fig(o,f,.2,[.081,.63],[.034,.94])}};
 const base=(x,z,f,n)=>{const w=n*SP/2-.03;B(x-(f[1]?w:0)-(f[0]<0?.4:0),x+(f[1]?w:0)+(f[0]>0?.4:0),F+.32,F+.362,z-(f[0]?w:0)-(f[1]<0?.4:0),z+(f[0]?w:0)+(f[1]>0?.4:0),gy)};
 // 門旁直排：一次 n 張，red＝哪幾張是優先席
 const bench=(e,a,n,redAt)=>{const x=e*(HW-.12);for(let i=0;i<n;i++)seat(x,Z(a+(i+.5)*SP),[-e,0],redAt(i));base(x,Z(a+n*SP/2),[-e,0],n);Bz(e*(HW-.02),e*(HW-.3),F+.02,F+.33,a+.12,a+n*SP-.12,sv2)};
 // 橫排：2 張一組，靠走道椅背上有小把手
 const trans=(e,d,s)=>{for(const u of[-.5,.5])seat(e*(HW-.5)+u*SP,Z(d),[0,s],0);base(e*(HW-.5),Z(d),[0,s],2);const px=e*(HW-.5);B(px-.03,px+.03,F,F+.34,Z(d)+s*.2-.03,Z(d)+s*.2+.03,gy);const hx=px-e*.36;cy(hx,Z(d)-s*.09,.022,F+1.08,F+1.15,bu2,8);cy(hx,Z(d)-s*.09,.042,F+1.14,F+1.2,bu2,8)};
 // 優先席和藍椅之間的彎扶手、前面的橘黃地板
 const arm=(e,d)=>{const z=Z(d),p=[[e*(HW-.16),F+.92,z],[e*(HW-.36),F+.93,z],[e*(HW-.52),F+.84,z],[e*(HW-.62),F+.66,z],[e*(HW-.65),F+.4,z],[e*(HW-.65),F,z]];for(let i=0;i<5;i++)rod(p[i],p[i+1],.017,sv);cy(e*(HW-.65),z,.035,F,F+.02,sv2,10)};
 const mat=(e,a,b)=>q([[e*(HW-.56),F+.005,Z(a)],[e*(HW-.56),F+.005,Z(b)],[e*(HW-1.16),F+.005,Z(b)],[e*(HW-1.16),F+.005,Z(a)]],[0,1,0],am);
 const PR=[];// 優先席範圍（拉環用）：[側,起,迄]
 const pri=(e,a,b)=>{PR.push([e,a,b]);mat(e,a-.05,b+.05)};
 const G0=.9;// 門中心到第一張椅子
 if(!ED)for(const e of[-1,1]){// 四個區段：車端、1～2 門、2～3 門、車端
  const seg=[[D[0]-G0-6*SP,6,0,1],[D[0]+G0,8,1,1],[D[1]+G0,8,1,1],[D[2]+G0,6,1,0]];
  for(const[a,n,hd,tl]of seg){const b=a+n*SP,r0=e>0&&hd,r1=e<0&&tl;// 右側（e＝1）優先席在靠前一個門的那端，左側在靠後一個門的那端：左右錯開
   if(r0){pri(e,a,a+2*SP)}if(r1){pri(e,b-2*SP,b)}
   if(kind=='long'){bench(e,a,n,i=>r0&&i<2||r1&&i>=n-2);if(r0)arm(e,a+2*SP+.012);if(r1)arm(e,b-2*SP-.012)}
   else{if(hd)bench(e,a,2,()=>r0);if(tl)bench(e,b-2*SP,2,()=>r1);
    // 中間：背對背的成對橫排椅
    const u=hd?a+2*SP:a,v=tl?b-2*SP:b,m=(u+v)/2+(hd&&tl?0:hd?-.12:.12);trans(e,m-.13,1);trans(e,m+.13,-1)}}}
 else{// 1、8 車：1～2 門之間單側 4 張折疊椅＋腳踏車架；2～3 門之間單側 4 張博愛座＋輪椅區
  for(const e of[-1,1]){const a=e>0?D[0]+G0:D[1]-G0-4*SP,x=e*(HW-.12);for(let i=0;i<4;i++){const z=Z(a+(i+.5)*SP),o=[x,0,z],up=i%2;ext(ba,o,[-e,0],.212,bu2);if(up){B(Math.min(x-e*.08,x-e*.15),Math.max(x-e*.08,x-e*.15),F+.42,F+.87,z-.212,z+.212,bu);B(Math.min(x-e*.151,x-e*.158),Math.max(x-e*.151,x-e*.158),F+.4,F+.83,z-.175,z+.175,sv)}else ext(cu,o,[-e,0],.212,bu)}Bz(e*(HW-.02),e*(HW-.22),F+.3,F+.36,a+.05,a+4*SP-.05,gy);
   // 腳踏車架：彎的銀色管子包黑色護套
   const c=e>0?a+4*SP+.28:a-.28-1.2;for(const t of[0,.6,1.2]){const z=Z(c+t),h=[[e*(HW-.02),F+.72,z],[e*(HW-.2),F+.7,z],[e*(HW-.3),F+.92,z-.05],[e*(HW-.36),F+1.0,z-.1],[e*(HW-.42),F+.92,z-.14],[e*(HW-.42),F+.3,z-.14]];for(let i=0;i<5;i++)rod(h[i],h[i+1],.018,i>3?k:sv)}
   const a2=e>0?D[1]+G0:D[2]-G0-4*SP;bench(e,a2,4,()=>1);pri(e,a2,a2+4*SP);const c2=e>0?a2+4*SP:a2-1.5;rod([e*(HW-.07),F+.85,Z(c2+.15)],[e*(HW-.07),F+.85,Z(c2+1.35)],.017,sv)}
  // 靠隔壁車那端：無障礙廁所（在哪一側沒有資料，先放左邊）
  Bz(HW,-.12,F,CE,D[2]+1.15,d1,cr);Bz(-.115,-.13,F+.02,F+2,D[2]+1.35,D[2]+2.3,wh);Bz(-.125,-.14,F+.95,F+1.1,D[2]+1.42,D[2]+1.46,sv2);
 }
 {const fm=pane('fig8',256,256,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='rgba(246,176,170,.75)';for(let i=0;i<9;i++){const x=(i%3+.5+(((i/3)|0)%2?.25:-.15))*w/3,y=(((i/3)|0)+.5)*h/3;c.save();c.translate(x,y);c.rotate((i*1.7)%1-.5);c.beginPath();c.arc(-4,-22,7,0,7);c.fill();c.fillRect(-10,-14,12,24);c.fillRect(-6,4,22,8);c.fillRect(10,6,8,22);c.fillRect(-2,-8,16,5);c.restore()}},1),m=new THREE.MeshBasicMaterial({map:fm.map,transparent:true,depthWrite:false,side:THREE.DoubleSide}),g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(FP,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(FU,2));g.setIndex(FI);G.add(new THREE.Mesh(g,m))}
 // 門：門扇（可滑開）、門楣、三顆按鈕、扶手彎管、橘黃地貼
 const LV={};for(const e of[-1,1])for(const s of[-1,1]){const p=[],n=[],c=[],ix=[];const g=new THREE.Group;g.userData={e,s};LV[e+','+s]=g;G.add(g);
   for(const d of D){const x=e*(HW+.05),zc=Z(d)+s*.315,w=.315,wq=(z0,z1,y0,y1,col,dx=0)=>{const X=x-e*dx,b=p.length/3;for(const v of[[X,y0,z0],[X,y0,z1],[X,y1,z1],[X,y1,z0]]){p.push(...v);n.push(-e,0,0);c.push(...col)}ix.push(...(e>0?[b,b+1,b+2,b,b+2,b+3]:[b,b+2,b+1,b,b+3,b+2]))};const al=li8(0xa9abab),a0=2.12,a1=2.84;
    wq(zc-w,zc+w,F,a0,al);wq(zc-w,zc+w,a1,3.03,al);wq(zc-w,zc-.2,a0,a1,al);wq(zc+.2,zc+w,a0,a1,al);for(const[u0,u1,v0,v1]of[[-.225,-.2,a0-.025,a1+.025],[.2,.225,a0-.025,a1+.025],[-.2,.2,a0-.025,a0],[-.2,.2,a1,a1+.025]])wq(zc+u0,zc+u1,v0,v1,k,.004);
    wq(zc-w,zc+w,1.96,2.07,ye,.004);wq(zc-s*w-.012,zc-s*w+.012,F,3.03,k,.006);wq(zc-s*.22-.02,zc-s*.22+.02,1.8,1.93,sv,.012);for(const u of[-.2,.08])wq(zc+u,zc+u+.09,1.975,2.055,k,.007)}
   const m=new THREE.Mesh(cg8(p,n,c,ix),inM8);g.add(m)}
 const mat8=pane('mat800',512,150,(c,w,h)=>{c.fillStyle='#eb9a22';c.fillRect(0,0,w,h);c.fillStyle='#b4381a';c.textAlign='center';c.textBaseline='middle';c.font='800 62px "Noto Sans TC",sans-serif';c.fillText('注意月台間隙',w/2,56);c.font='700 26px Arial';c.fillText('Mind the platform gap',w/2,114)},1);
 // 車門上方 LED：兩側各一張（站名順序相反）；160×34 點
 const mk=(w,h,near)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return{c,t,m:new THREE.MeshBasicMaterial({map:t,toneMapped:false})}},HD={'-1':mk(800,170),'1':mk(800,170)},LC=mk(520,292),GL={'-1':new THREE.MeshBasicMaterial({color:0x0f6a48,toneMapped:false}),'1':new THREE.MeshBasicMaterial({color:0x0f6a48,toneMapped:false})},gg=new THREE.SphereGeometry(.02,10,8);
 for(const e of[-1,1])D.forEach(d=>{const z=Z(d),y0=3.0,y1=3.04,yt=CE-.02;
   q([[e*(HW-.02),y0,z-.72],[e*(HW-.02),y0,z+.72],[e*(HW-.2),y1,z+.72],[e*(HW-.2),y1,z-.72]],[0,-1,0],cr2);q([[e*(HW-.2),y1,z-.72],[e*(HW-.2),y1,z+.72],[e*(HW-.28),yt,z+.72],[e*(HW-.28),yt,z-.72]],[-e*.96,-.28,0],cr);for(const s of[-1,1])q([[e*HW,y0,z+s*.72],[e*(HW-.2),y1,z+s*.72],[e*(HW-.28),yt,z+s*.72],[e*HW,yt,z+s*.72]],[0,0,s],cr2);
   add(HD[e].m,.6,.1275,e*(HW-.247),3.185,z,-e*Math.PI/2,.29);for(const s of[-.42,.42]){const g=new THREE.Mesh(gg,GL[e]);g.position.set(e*(HW-.243),3.19,z+s);G.add(g);B(e*(HW-.232)-.006,e*(HW-.232)+.006,3.13,3.142,z+s-.05,z+s+.05,li8(0x5d6a60))}
   for(const s of[-1,1]){B(e*HW-.075,e*HW+.075,F,3.02,z+s*.7-.045,z+s*.7+.045,cr2);B(e*(HW-.08)-.012,e*(HW-.08)+.012,1.45,2.25,z+s*.67-.012,z+s*.67+.012,sv)}
   const br=z+e*.7;B(e*(HW-.08)-.012,e*(HW-.08)+.012,2.42,2.66,br-.035,br+.035,dk);[[2.62,k],[2.55,li8(0x2a9a5a)],[2.47,li8(0xd02a22)]].forEach(([y,c])=>B(e*(HW-.096)-.012,e*(HW-.096)+.012,y-.018,y+.018,br-.018,br+.018,c));B(e*(HW-.08)-.01,e*(HW-.08)+.01,2.55,2.85,z-e*.7-.035,z-e*.7+.035,li8(0x2a7a52));
   {const g=new THREE.PlaneGeometry(1.2,.36);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,mat8);m.position.set(e*(HW-.2),F+.004,z);m.rotation.y=e>0?-Math.PI/2:Math.PI/2;G.add(m)}
   for(const s of[-1,1]){const zz=z+s*.86,p=[[e*.8,F,zz],[e*.82,F+.9,zz],[e*.86,F+1.45,zz],[e*.93,F+1.66,zz],[e*1.06,F+1.78,zz],[e*HW,F+1.8,zz]];for(let i=0;i<5;i++)rod(p[i],p[i+1],.018,sv);B(e*.82-.03,e*.82+.03,F+.55,F+.63,zz-.03,zz+.03,sv2);B(e*.87-.03,e*.87+.03,F+1.4,F+1.48,zz-.03,zz+.03,sv2)}});
 // 天花板液晶：1～2 門、2～3 門中間各 2 台（背對背）
 for(const d of[(D[0]+D[1])/2,(D[1]+D[2])/2])for(const s of[-1,1]){const z=Z(d)+s*.09,y=CE-.235;B(-.37,.37,CE-.45,CE-.02,Z(d)+(s>0?.002:-.085),Z(d)+(s>0?.085:-.002),wh);B(-.275,.275,CE-.385,CE-.075,Z(d)+s*.086-.003,Z(d)+s*.086+.003,k);add(LC.m,.52,.292,0,y+.005,z+s*.002,s>0?0:Math.PI)}
 // 門廳中央立柱與橢圓吊環扶手
 {const z=Z(D[1]);rod([0,F,z],[0,CE-.02,z],.018,sv);const n=20,e=i=>{const a=i/n*6.2832;return[Math.cos(a)*.62,3.08,z+Math.sin(a)*.62]};for(let i=0;i<n;i++)rod(e(i),e(i+1),.015,sv);for(const a of[[.62,0],[-.62,0],[0,.62],[0,-.62]])rod([a[0],3.08,z+a[1]],[a[0],CE,z+a[1]],.014,sv);rod([-.62,3.08,z],[.62,3.08,z],.014,sv)}
 // 拉環：優先席上面是黃色，其他淺灰
 const strap=(x,y,z,c,yw)=>{B(x-.009,x+.009,y-.17,y,z-.005,z+.005,yw?yl:gy);const a=[x,y-.17,z-.0],l=[x,y-.3,z-.062],r=[x,y-.3,z+.062];rod(a,l,.008,c);rod(a,r,.008,c);rod(l,r,.009,c)};
 for(const e of[-1,1]){const x=e*.66;rod([x,3.05,Z(d0+.5)],[x,3.05,Z(d1-.5)],.014,sv);for(let d=d0+.9;d<d1-.9;d+=1.9)B(x-.018,x+.018,3.05,CE,Z(d)-.02,Z(d)+.02,cr2);for(let d=d0+.9;d<d1-.7;d+=.36){if(Math.abs(d-D[1])<.75||Math.abs(d-(ED?.79*Lb:.83*L))<.55||ED&&e>0&&d>D[2]+1)continue;const y=PR.some(v=>v[0]==e&&d>v[1]-.1&&d<v[2]+.1);strap(x,3.05,Z(d),y?yl:li8(0xc4c5bf),y)}}
 // 座位上方行李架：銀色細桿、前緣藍色飾條
 if(!ED)for(const e of[-1,1])for(const[a,b]of[[d0+.75,D[0]-.95],[D[0]+.95,D[1]-.95],[D[1]+.95,D[2]-.95],[D[2]+.95,d1-.55]]){for(let i=0;i<7;i++)Bz(e*(HW-.03-i*.042),e*(HW-.045-i*.042),2.9+i*.008,2.914+i*.008,a,b,gy);Bz(e*(HW-.32),e*(HW-.345),2.94,2.985,a,b,rb8);for(const d of[a+.05,b-.05])Bz(e*HW,e*(HW-.33),2.885,2.905,d-.012,d+.012,wh)}
 // 車端牆與貫通門（1、8 車前面是駕駛室隔間）
 for(const s of[-1,1]){const z=s>0?Z(d0):Z(d1),n=[0,0,-s],Q=(a,b,y0,y1,c,o=0)=>q([[a,y0,z-s*o],[b,y0,z-s*o],[b,y1,z-s*o],[a,y1,z-s*o]],n,c);
  if(ED&&s>0){Q(-HW,HW,F,CE,cr);Q(-.36,.36,F,F+1.92,wh,.006);for(const e of[-1,1])Q(e*.37-.012,e*.37+.012,F,F+1.93,sv2,.01);Q(-.37,.37,F+1.92,F+1.945,sv2,.01);Q(-.2,.2,F+1.05,F+1.7,k,.012);Q(.27,.31,F+.92,F+1.04,sv2,.014);continue}
  Q(-HW,-.42,F,CE,cr);Q(.42,HW,F,CE,cr);Q(-.42,.42,3.05,CE,cr);Q(-.42,.42,F,2.07,wh);Q(-.42,-.2,2.07,2.9,wh);Q(.2,.42,2.07,2.9,wh);Q(-.42,.42,2.9,3.05,wh);for(const e of[-1,1]){B(e*.43-.015,e*.43+.015,F,3.05,z-.02,z+.02,sv2);Q(e*.21-.018,e*.21+.018,2.05,2.92,k,.004)}Q(-.21,.21,2.05,2.08,k,.004);Q(-.21,.21,2.89,2.92,k,.004);Q(-.4,.4,3.08,3.17,k,.006);for(let i=0;i<5;i++)Q(-.34+i*.14,-.24+i*.14,3.09,3.16,i<2?li8(0xe8e8e8):li8(0xc22a22),.009);Q(.62,1.12,2.25,2.6,cr2,.008);Q(.7,1.04,2.34,2.52,k,.012);Q(-1.1,-.7,1.95,2.75,cr2,.008);Q(-.92,-.88,2.3,2.38,k,.012)}
 // 烘光：上方燈管往下打，靠地板、座位下面暗一點
 for(let i=0;i<P.length/3;i++){const y=P[i*3+1],ny=N[i*3+1],nx=N[i*3],nz=N[i*3+2];let l=.6+.3*Math.max(0,ny)+.07*Math.abs(nz)+.02*Math.abs(nx)-.16*Math.max(0,-ny);l*=.72+.28*Math.min(1,(y-F)/1.3);if(y>3.09&&ny<-.5)l=.66;if(C[i*3]>2)l=1;for(let j=0;j<3;j++)C[i*3+j]*=l}
 const sh=new THREE.Mesh(cg8(P,N,C,I),inM8);G.add(sh);
 const gm=new THREE.MeshBasicMaterial({color:0x10181c,transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide});for(const e of[-1,1])for(const x of W)add(gm,1.22,.71,e*(HW+.06),2.445,Z(x),e*Math.PI/2);
 G.traverse(m=>{m.castShadow=m.receiveShadow=false;m.frustumCulled=false});G.userData={LV,HD,LC,GL,lr:document.createElement('canvas'),t0:0,cam:[ED?.42:.27,Z(ED?.79*Lb:.83*L)]};return G}
// 車門上方：上排 目前這站（紅）→ 下一站 →→ 再下一站（綠）；下排橘字跑馬燈。兩側順序相反，跟著行車方向
function drawHd8(u,q,now){const W_=160,H_=34,l=u.lr;l.width=W_;l.height=H_;const x=l.getContext('2d'),mar=q.mar||'';x.textBaseline='middle';x.font='600 15px '+LCF8;const mw=x.measureText(mar).width,off=W_-((now*26)%(mw+W_));
 for(const e of[-1,1]){x.fillStyle='#120e0c';x.fillRect(0,0,W_,H_);const A=[[q.cur,'#ff3050'],q.nx&&['→','#38d860',1],q.nx&&[q.nx,'#38d860'],q.nx2&&['→→','#38d860',1],q.nx2&&[q.nx2,'#38d860']].filter(v=>v&&v[0]),s=e>0?A:A.slice().reverse().map(v=>v[2]?[v[0].replace(/→/g,'←'),v[1],1]:v);x.font='600 15px '+LCF8;x.textAlign='center';const w=s.map(v=>v[2]?v[0].length*8+6:Math.min(46,x.measureText(v[0]).width)),T=w.reduce((a,b)=>a+b,0),gap=s.length>1?(W_-6-T)/(s.length-1):0;let p=s.length>1?3:(W_-T)/2;s.forEach((v,i)=>{x.fillStyle=v[1];x.font=(v[2]?'700 11px ':'600 15px ')+LCF8;x.fillText(v[0],p+w[i]/2,9,w[i]);p+=w[i]+gap});
  x.textAlign='left';x.font='600 15px '+LCF8;x.fillStyle='#ff8a2a';x.fillText(mar,off,26);const h=u.HD[e],c=h.c.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(l,0,0,800,170);c.drawImage(dotM8(W_,H_,5),0,0);h.t.needsUpdate=true}}
// 天花板液晶：左邊車廂號、設施、時間，右邊到站資訊，下面黃字跑馬燈
function drawLc8(u,q,now){const c=u.LC.c.getContext('2d');c.fillStyle='#0d1a33';c.fillRect(0,0,520,292);c.textAlign='center';c.textBaseline='middle';c.strokeStyle='#f3d21c';c.lineWidth=5;c.beginPath();c.roundRect(9,8,72,52,7);c.stroke();c.fillStyle='#f3d21c';c.font='800 44px Arial';c.fillText(q.n||'',45,37);
 if(q.ed){const bx=(y,f)=>{c.save();c.translate(45,y);c.fillStyle='#1f4fa8';c.beginPath();c.roundRect(-34,-26,68,52,5);c.fill();f();c.restore()};bx(94,()=>{c.fillStyle='#fff';c.fillRect(-30,-22,60,44);for(const[o,k]of[[-15,'#d8342c'],[15,'#2c6fd0']]){c.fillStyle=k;c.beginPath();c.arc(o,-14,5,0,7);c.fill();c.fillRect(o-6,-8,12,16);c.fillRect(o-5,6,4,13);c.fillRect(o+1,6,4,13)}});bx(152,()=>{c.strokeStyle='#fff';c.fillStyle='#fff';c.lineWidth=4;c.beginPath();c.arc(0,7,12,.2,4.2);c.stroke();c.beginPath();c.arc(-3,-17,4.5,0,7);c.fill();c.beginPath();c.moveTo(-3,-11);c.lineTo(-2,3);c.lineTo(10,3);c.lineTo(15,15);c.stroke()});bx(210,()=>{c.fillStyle='#fff';c.font='800 24px Arial';c.fillText('P',-20,-8);c.strokeStyle='#fff';c.lineWidth=3;for(const o of[-2,20]){c.beginPath();c.arc(o,12,8,0,7);c.stroke()}c.beginPath();c.moveTo(-2,12);c.lineTo(5,0);c.lineTo(15,0);c.lineTo(20,12);c.moveTo(5,0);c.lineTo(9,12);c.lineTo(-2,12);c.stroke()})}
 c.fillStyle='#e9eef2';c.font='700 26px Arial';const f=v=>String(v).padStart(2,'0'),t=q.t||0;c.fillText(f((t/3600|0)%24)+(Math.floor(now)%2?' ':':')+f((t/60|0)%60),45,266);
 c.fillStyle='#f4f7fa';c.fillRect(92,10,420,226);c.fillStyle='#1d4f9e';c.fillRect(92,10,420,40);c.fillStyle='#fff';c.font='700 26px '+LCF8;c.fillText(q.at?'本站':'下一站',302,31);c.fillStyle='#14212e';c.font='800 78px '+LCF8;c.fillText(q.show||'',302,122,400);c.font='600 34px Arial';c.fillStyle='#3c4a58';c.fillText(q.en||'',302,196,400);
 c.save();c.beginPath();c.rect(92,240,420,48);c.clip();c.textAlign='left';c.font='700 32px '+LCF8;c.fillStyle='#ffe23a';const m=q.mar||'',w=c.measureText(m).width;c.fillText(m,512-((now*70)%(w+420)),266);c.restore();u.LC.t.needsUpdate=true}
function in8(r,o){const on=o.ext>=5,fr=o.ext==6,c=r.cars[fr?0:1];const kind=fr?'ed':r.key.split('|')[0]=='emu800b'?'long':'mix',nw=on&&c&&r.key.startsWith('emu800')?(IN8S.get(kind)||(()=>{const g=mkIn8(c.userData.L,kind);IN8S.set(kind,g);return g})()):null;if(IN8&&(IN8!==nw||IN8.parent!==c)){IN8.parent&&IN8.parent.remove(IN8);IN8=null}if(!nw)return;IN8=nw;if(IN8.parent!==c)c.add(IN8);c.visible=true;const u=IN8.userData,q=o.in8||{},op=q.open||0,now=performance.now()/1000;
 for(const k in u.LV){const g=u.LV[k];g.position.z=g.userData.e==q.sd?g.userData.s*.6*op:0}
 for(const e of[-1,1]){const a=e==q.sd&&op>0&&(op>=1||(now*2.2)%1<.55);u.GL[e].color.setHex(a?0x35ffa8:0x0f6a48)}
 if(now-u.t0>.09){u.t0=now;q.ed=fr;q.n=(st.k=='S')==fr?(fr?1:r.cars.length-1):(fr?r.cars.length:2);drawHd8(u,q,now);drawLc8(u,q,now)}
 const n=o.night?.92:1;inM8.color.setScalar(n);
 c.updateMatrixWorld(true);const p=new THREE.Vector3(u.cam[0],2.66,u.cam[1]).applyMatrix4(c.matrixWorld);cam.position.copy(p);cam.rotation.set(look[1]-.07,c.rotation.y+Math.PI+look[0]+(fr?.03:.05),0,'YXZ');cam.updateMatrixWorld()}
