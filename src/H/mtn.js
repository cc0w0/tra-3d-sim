// ===== 南迴線山線：地形、隧道、明隧道、橋、擋土牆 =====
const mtT=s=>{for(const r of(LI&&LI.mt||[]))if(s>=r[0]&&s<r[1])return r;return null};
// 第 20 批：崇德–蘇澳新左右股分開走的路段（右股離左股 >12 公尺），右股有自己的隧道表 LI.tn、橋表 LI.brn
const splS=s=>s>523000&&nOff(s)>12;
const mtTN=s=>{for(const r of(LI&&LI.tn||[]))if(s>=r[0]&&s<r[1])return r;return null};
const mtTo=(s,o)=>{if(s>523000){const n=nOff(s);if(n>12&&o>n/2)return mtTN(s)}return mtT(s)};
// 以右股（單線）為準畫東西：里程改用右股里程、沒有另一股
const LFn=(t,n,o,y=0)=>{const q=ptF(PA.N,n),Q={gx:q[0],gz:q[1],dx:q[2],dz:q[3],nx:-q[3],nz:q[2],h:0};return[Q.gx-t.o[0]+Q.nx*o,y,Q.gz-t.o[1]+Q.nz*o,Q]};
const inN=f=>{const a=LF,b=nOff;LF=LFn;nOff=()=>0;try{return f()}finally{LF=a;nOff=b}},in1=f=>{const b=nOff;nOff=()=>0;try{return f()}finally{nOff=b}},all9=g=>{for(const _ of g);};
// 進洞變暗、快出洞前先亮起來
// 內外鏡頭各自取所在股的弧長。分洞兩端不能用相鄰股的斷面或兩股間距判定。
function portalLight(T){
  let depth=0;
  for(const [a,b,k] of H?.bores||[]){
    if(a>T)break;
    if(T<b)depth=Math.max(depth,k*Math.min(1,.25+(T-a)/28)*Math.min(1,.42+(b-T)/170));
  }
  return depth;
}
// 高位與側拍相機進入隧道前收回淨空範圍，出洞再逐漸拉遠。
function portalClearance(T){
  let w=0;
  for(const [a,b] of H?.bores||[]){
    if(a>T+36)break;
    w=Math.max(w,1-Math.max(0,a-T,T-b)/36);
  }
  return w*w*(3-2*w);
}
{const cx=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const T=new THREE.CanvasTexture(c);T.wrapS=T.wrapT=THREE.RepeatWrapping;T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=4;return T};
 M.fen=L({map:cx(128,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#c9ced0';for(let i=0;i<8;i++)c.fillRect(i*16+5,6,5,h-12);c.fillStyle='#dadedf';c.fillRect(0,0,w,11);c.fillRect(0,h-22,w,8);c.fillStyle='#b7bcbe';c.fillRect(0,0,11,h)}),alphaTest:.35,side:THREE.DoubleSide});
 M.fen3=L({map:cx(128,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#d5d8d6';for(let i=0;i<4;i++)c.fillRect(0,4+i*31,w,9);c.fillRect(0,0,9,h)}),alphaTest:.35,side:THREE.DoubleSide});
 M.net9=L({map:cx(64,64,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='rgba(14,16,17,.5)';c.fillRect(0,0,w,h);c.fillStyle='rgba(6,7,8,.95)';for(let i=0;i<8;i++){c.fillRect(i*8,0,2,h);c.fillRect(0,i*8,w,2)}}),transparent:true,depthWrite:false,side:THREE.DoubleSide});
 M.rib9=L({map:cx(128,64,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#4a4b48';c.lineWidth=7;for(let i=0;i<3;i++){c.beginPath();c.arc(w*(i+.5)/3,h/2,17,0,7);c.stroke()}c.fillStyle='#4a4b48';c.fillRect(0,0,w,8);c.fillRect(0,h-8,w,8)}),alphaTest:.35,side:THREE.DoubleSide});
 M.cnp=L({map:cx(512,512,(c,w,h)=>{c.fillStyle='#2f4422';c.fillRect(0,0,w,h);let q=7;const R=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<1500;i++){const x=R()*w,y=R()*h,r=(7+R()*13)*(1-i/2600),k=.72+R()*.36,H_=R();for(const[a,b]of[[0,0],[w,0],[-w,0],[0,h],[0,-h]]){if(x+a<-40||x+a>w+40||y+b<-40||y+b>h+40)continue;const g=c.createRadialGradient(x+a-r*.3,y+b-r*.4,r*.1,x+a,y+b,r),C=(m)=>`rgba(${(62+34*H_)*k*m|0},${(94+24*H_)*k*m|0},${(46+14*H_)*k*m|0},`;g.addColorStop(0,C(1.15)+'1)');g.addColorStop(.6,C(.9)+'.9)');g.addColorStop(1,C(.6)+'0)');c.fillStyle=g;c.beginPath();c.arc(x+a,y+b,r,0,7);c.fill()}}for(let i=0;i<9000;i++){const k=R();c.fillStyle=k<.5?'rgba(20,34,14,.35)':'rgba(150,178,92,.28)';c.fillRect(R()*w,R()*h,1.6,1.6)}})});
 M.sea=new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x0a2430,vertexColors:true});
 M.peb=L({map:cx(256,256,(c,w,h)=>{c.fillStyle='#8f8b84';c.fillRect(0,0,w,h);let q=5;const R=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<5200;i++){const k=95+R()*95|0,r=.7+R()*2.1;c.fillStyle=`rgb(${k},${k-3},${k-9})`;c.beginPath();c.ellipse(R()*w,R()*h,r*1.3,r,R()*3,0,7);c.fill()}})});
 M.tent=L({color:0xffffff});M.tent.emissive=new THREE.Color(0x6a5638);M.foam=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,color:0xf4f8f8,map:cx(256,64,(c,w,h)=>{c.clearRect(0,0,w,h);let q=9;const R=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<900;i++){const y=h*.5+(R()-.5)*(R()-.2)*h*.95,a=.5*(1-Math.abs(y/h-.5)*1.9);if(a<=0)continue;c.fillStyle=`rgba(255,255,255,${a})`;c.beginPath();c.ellipse(R()*w,y,4+R()*16,1+R()*2.4,0,0,7);c.fill()}})});NOCAST.add('gnt24');NOCAST.add('cl24');NOCAST.add('foam');NOCAST.add('sea');
 M.fen8=L({map:cx(128,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#d3d6d6';c.fillRect(0,2,w,10);c.fillRect(0,h-20,w,7);for(let i=0;i<6;i++)c.fillRect(i*21+12,6,5,h-22);c.fillStyle='#c4c8c9';c.fillRect(0,0,11,h)}),alphaTest:.35,side:THREE.DoubleSide});
 M.lat9=L({map:cx(256,256,(c,w,h)=>{c.fillStyle='#4b4a45';c.fillRect(0,0,w,h);let q=3;const R=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<1500;i++){const k=40+R()*55|0;c.fillStyle=`rgba(${k},${k},${k-6},.4)`;c.fillRect(R()*w,R()*h,2+R()*9,1+R()*5)}for(let i=0;i<2;i++)for(let j=0;j<2;j++){c.fillStyle='rgba(24,25,21,.4)';c.fillRect(i*128+22,j*128+26,84,76);c.fillStyle='#5c5a54';c.fillRect(i*128+48,j*128+44,34,40);c.fillStyle='#6a6861';c.fillRect(i*128+54,j*128+52,20,20)}c.fillStyle='#a9aba9';for(const y of[14,142])c.fillRect(0,y,w,5)})});
 M.wdf=L({map:cx(128,64,(c,w,h)=>{c.clearRect(0,0,w,h);for(let i=0;i<8;i++){c.fillStyle=i%2?'#6b4a34':'#5b3f2d';c.fillRect(i*16+2,(i%3)*2,11,h)}c.fillStyle='#4a3324';c.fillRect(0,14,w,7);c.fillRect(0,44,w,7)}),alphaTest:.35,side:THREE.DoubleSide});}
const lift9=(fn,dy)=>{const o=new Map;for(const[k,b]of BK)o.set(k,b.p.length);const T0=typeof tanks=='object'?tanks.length:0;fn();if(typeof tanks=='object')for(let i=T0;i<tanks.length;i++)tanks[i][1]+=dy;for(const[k,b]of BK){for(let i=(o.get(k)||0)+1;i<b.p.length;i+=3)b.p[i]+=dy}};
const OF9=[3.1,4.6,4.9,7,10,14,19,25,32,40,52];
// 斷面高度查詢（s、離左線橫距）
function mtY(t,s,o){const m=t.mt;if(!m)return GY;for(const q of m.st)if(s>=q[0]&&s<=q[1]){const f=(s-q[0])/(q[1]-q[0]||1);if(q[7]){const a=q[7][2],b=q[7][3],O=i=>a[i]+(b[i]-a[i])*f;for(let i=0;i<a.length-1;i++){if(i==21&&O(22)-O(21)>.5)continue;if(o>=O(i)&&o<=O(i+1)&&O(i+1)>O(i)){const u=(o-O(i))/(O(i+1)-O(i)),y=i=>q[5][i]+(q[6][i]-q[5][i])*f;return y(i)+(y(i+1)-y(i))*u}}return null}const n=q[3]+(q[4]-q[3])*f,O=i=>i<11?-OF9[10-i]:n+OF9[i-11],y=i=>q[5][i]+(q[6][i]-q[5][i])*f;for(let i=0;i<21;i++)if(o>=O(i)&&o<=O(i+1)){const u=(o-O(i))/(O(i+1)-O(i)||1);return y(i)+(y(i+1)-y(i))*u}return null}return null}
// 山坡植物：顏色照影片偏亮的黃綠
function mveg(x,y,z,k,s,one){const height=k===4?2.5+2.6*s:VH[k]*s;if(sideClear.plant(x,y,z,height*(k===4?1.7:VR[k]),height))return;if(TDG&&TDG(x,z)<(k==4?4.2:5.4))return;const H=k==4?2.5+2.6*s:VH[k]*s,W=k==4?H*1.7:H*VR[k],cv=(one?.52:.82)+rnd()*(one?.2:.34),c=[cv*(.84+rnd()*.2),cv*1.02,cv*.88],a=rnd()*3.14;for(let t=0;t<(one?1:2);t++)card(x,y-(k==4?.5:H*.2),z,Math.cos(a+t*1.57),Math.sin(a+t*1.57),W,H,VK[k],...(rnd()<.5?[0,1]:[1,0]),c)}
// 圖磚 219。16:43 小清水溪橋前兩股之間是草地，軌道外側逐漸降低。
// 只修正露天斷面，避開隧道、橋段及另一股橋台。先修斷面再由 mtY 取草根高度。
function approach217(t){
  if(brOn||t.s[0]!==525600)return;
  for(const [s,e,k,n,m,a,b,split] of t.mt.st){
    if(!split||k!=='o'||s<526198||e>526228.5)continue;
    for(const [heights,offsets,gap] of [[a,split[2],n],[b,split[3],m]]){
      for(let i=0;i<offsets.length;i++){
        const x=offsets[i];
        // 相鄰股橋頭早兩公尺。重複取樣的中線頂點也要壓低，否則接縫會冒尖。
        if(i>=22&&split[1]!=='o'){
          if(split[1]==='b'&&x<=gap/2+.01)heights[i]=-2.2;
          continue;
        }
        if(x>=-14&&x< -3){
          heights[i]=Math.min(heights[i],GY+Math.max(0,-x-7)*.34);
          continue;
        }
        if(x<3.1||x>gap-3.1)continue;
        heights[i]=GY-.11*Math.max(0,Math.min(x,gap-x)-3.1);
      }
    }
  }
  // 網外雜木沿原山腳，採用既有灌木圖集。
  for(let s=526201;s<526228;s+=2.15){
    const o=-8.6-rand217(s)*2,[x,,z,q]=LF(t,s,o);
    card(x,mtY(t,s,o)-.25,z,q.nx,q.nz,4,2.3+rand217(s+1)*1.3,'b1',0,1,[.76,.96,.64]);
  }
  for(let s=526200;s<526228;s+=.96)for(let x=-6.4;x<9;x+=1.35){
    if(x>-3.65&&x<2.85)continue;
    const u=s+rand217(s+x)*.72,d=x+rand217(s-x)*.6;
    const [px,,pz,q]=LF(t,u,d),y=mtY(t,u,d);
    if(y==null)continue;
    const w=1.17,h=.37+rand217(u)*.42,uv=TUF(false,Math.floor(rand217(d)*4));
    const a=Math.atan2(q.nz,q.nx)+rand217(u)-.5,dx=Math.cos(a)*w,dz=Math.sin(a)*w;
    quad(bl('veg',px,pz),[px-dx,y-.14,pz-dz],[px+dx,y-.14,pz+dz],[px+dx,y+h,pz+dz],[px-dx,y+h,pz-dz],
      [uv[0],uv[2],uv[1],uv[2],uv[1],uv[3],uv[0],uv[3]],null,[.68,1.08,.61],VN);
  }
}

function*mtTile(t){const m=t.mt;if(!m)return;linkTerrain.shape(t);linkLine.approach(t);linkBridges.prepare(t);approach217(t);linkRoads.prepare(t);const[x0,z0,nx,nz]=m.g,C=25,H=(i,j)=>m.h[Math.max(0,Math.min(nz-1,j))*nx+Math.max(0,Math.min(nx-1,i))]/10;
 const VG=mob?.5:1;const mat={f:'cnp',F:'cnp',E:'cnp',g:'grass',o:'grass',r:'earth',b:'earth',v:'earth',p:'peb',w:'peb'},cl={f:[1,1,1],F:[1,1,1],E:[1,1,1],g:[.86,.96,.72],o:[.78,.92,.6],r:[.74,.71,.66],b:[.86,.81,.72],v:[.8,.76,.68],p:[.98,.97,.94],w:[.72,.72,.7]},us={f:18,F:18,E:18,g:9,o:9,r:12,b:12,v:12,p:7,w:7};
 const WH=m.w?(u,v)=>{const[g,n,,V]=m.w,a=u/g,b=v/g,i=Math.min(n-2,a|0),j=Math.min(m.w[2]-2,b|0),f=a-i,e=b-j,q=(x,y)=>V[y*n+x];return(q(i,j)*(1-f)+q(i+1,j)*f)*(1-e)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*e}:null,
 SC=d=>{const u=Math.max(0,Math.min(1,d/5)),v=Math.max(0,Math.min(1,(d-3)/14)),A=[.13,.3,.395],B=[.052,.2,.33],C=[.03,.145,.265];return[0,1,2].map(i=>(A[i]+(B[i]-A[i])*u)*(1-v)+C[i]*v)},
 water=(i,j)=>{const b=bl('sea',x0+i*C,z0+j*C),k=b.k;for(const[u,v]of[[i,j],[i+1,j],[i+1,j+1],[i,j+1]]){const y=WH(u,v);b.p.push(x0+u*C,y,z0+v*C);b.n.push(0,1,0);b.u.push(0,0);b.c.push(...SC(y-H(u,v)))}b.i.push(k,k+2,k+1,k,k+3,k+2);b.k+=4};
 for(let j=0;j<nz-1;j++){for(let i=0;i<nx-1;i++){const y=m.t[j*(nx-1)+i];if(y=='.')continue;if(WH&&(y=='s'||y=='w'||y=='v')){water(i,j);if(y=='s')continue}const b=bl(mat[y],x0+i*C,z0+j*C),k=b.k,c=cl[y],q=us[y];for(const[u,v]of[[i,j],[i+1,j],[i+1,j+1],[i,j+1]]){const a=(H(u-1,v)-H(u+1,v)),e=(H(u,v-1)-H(u,v+1)),l=Math.hypot(a,2*C,e),X=x0+u*C,Z=z0+v*C;b.p.push(X,H(u,v)-(y=='s'?0:0),Z);if(y=='s')b.n.push(0,1,0);else b.n.push(a/l,2*C/l,e/l);b.u.push(X/q,Z/q);const w=mat[y]=='cnp'?.92+.2*Math.sin(X*.013+Z*.021)*Math.sin(X*.031-Z*.017):1;b.c.push(c[0]*w,c[1]*w,c[2]*w)}b.i.push(k,k+2,k+1,k,k+3,k+2);b.k+=4;if(y=='F'||y=='E'){for(let e=(y=='F'?5:2)*VG+rnd();e>1;e--){const u=rnd(),v=rnd(),h0=(H(i,j)*(1-u)+H(i+1,j)*u)*(1-v)+(H(i,j+1)*(1-u)+H(i+1,j+1)*u)*v,z=.5+rnd()*.45;mveg(x0+(i+u)*C,h0,z0+(j+v)*C,rnd()<.5?4:[0,1,1,2][rnd()*4|0],z,y=='E')}}}if(j%4==0)yield}
 for(let i=0;i<m.T.length;i++){const q=m.T[i];mveg(q[0],q[4]-1.25+.2,q[1],q[2],q[2]==4?q[3]*.7:q[3]);if(i%150==0)yield}
 for(const f of m.sf||[]){const h=f.map(q=>WH((q[0]-x0)/C,(q[1]-z0)/C)+.16);ribbon('foam',f,h,0,-9,7,[1,22],[1,1,1]);yield}
 // 近軌道斷面
 let pv=null,n=0;for(const q of m.st){const[s0,s1,k,n0,n1,Ya,Yb]=q,Q7=q[7],M9=Q7?43:21,O=Q7?i=>Q7[2][i]:(i,n)=>i<11?-OF9[10-i]:n+OF9[i-11],Ob=Q7?i=>Q7[3][i]:i=>O(i,n1),A=LF(t,s0,0),B=LF(t,s1,0),P=(R,o,y)=>[R[0]+R[3].nx*o,y,R[2]+R[3].nz*o];
  let va=0,vb=0;const kS=k;for(let j=0;j<M9;j++){if(Q7&&j==21)continue;const i=j,k=Q7&&j>21?Q7[1]:kS,ii=Q7?j%22:j,va0=va,vb0=vb;va+=Math.hypot(O(i+1,n0)-O(i,n0),Ya[i+1]-Ya[i]);vb+=Math.hypot(Ob(i+1)-Ob(i),Yb[i+1]-Yb[i]);const a0=O(i,n0),a1=O(i+1,n0),b0=Ob(i),b1=Ob(i+1),mid=ii==10;if(Q7&&a1-a0<.04&&b1-b0<.04)continue;if(mid&&k=='b'&&s0<418000)continue;const p=P(A,a0,Ya[i]),r=P(A,a1,Ya[i+1]),c=P(B,b1,Yb[i+1]),d=P(B,b0,Yb[i]);const in_=ii>=9&&ii<=11,wl=Math.abs(a1-a0)<.4,dh=Math.abs(Ya[i+1]-Ya[i])/(a1-a0||1),dw=Math.max(Math.abs(Ya[i+1]-Ya[i]),Math.abs(Yb[i+1]-Yb[i]));
   // 只略過會從地面斜穿洞口的網格。整格都在隧道上方時，陡坡也要連起來。
   const above=linkTerrain.active(t)&&k==='t'&&Math.min(Ya[i],Ya[i+1],Yb[i],Yb[i+1])>8;
   if(s0>523000&&in_&&!above&&Math.max(Math.abs(Ya[i]-Yb[i]),Math.abs(Ya[i+1]-Yb[i+1]))>1.6)continue;
   if(wl&&dw>.5&&k=='o'){const g=ii<10?1:-1,v=.8+.25*Math.sin(s0*.7),h=g>0?Ya[i]:Ya[i+1],h2=g>0?Yb[i]:Yb[i+1];const T=g>0?[p,d]:[r,c],u=s0/6,w=(s1-s0)/6,ba=[T[0][0],GY-.3,T[0][2]],bb=[T[1][0],GY-.3,T[1][2]];quad(bl('conc',p[0],p[2]),ba,bb,T[1],T[0],[u,0,u+w,0,u+w,(h2-GY)/6,u,(h-GY)/6],[A[3].nx*g,0,A[3].nz*g],brOn&&s0<579460?[.2*v,.2*v,.185*v]:s0>457000?[.56*v,.555*v,.53*v]:[.27*v,.265*v,.25*v]);const e=LF(t,(s0+s1)/2,(g>0?a0:a1)-g*.12);quad(bl('conc',p[0],p[2]),[T[0][0]+A[3].nx*g*.04,T[0][1],T[0][2]+A[3].nz*g*.04],[T[1][0]+A[3].nx*g*.04,T[1][1],T[1][2]+A[3].nz*g*.04],[T[1][0]-A[3].nx*g*.4,T[1][1],T[1][2]-A[3].nz*g*.4],[T[0][0]-A[3].nx*g*.4,T[0][1],T[0][2]-A[3].nz*g*.4],[0,0,1,0,1,.1,0,.1],[0,1,0],[.42,.41,.38]);continue}
   const rv_=k=='b'&&(LI.rv||[]).some(r=>s0>=r[0]&&s0<r[1]),M_=!brOn&&k==='b'&&(s0>=526226&&s0<526275||s0>=528706&&s0<528777||linkRiver.active(t,s0))?'peb':!brOn&&s0>=526198&&s1<=526228.5&&k==='o'&&Q7&&((a0>=3.09&&a1<=n0-3.09)||(a0>=-7.1&&a1<0))?'grass':in_&&k!='t'&&!(brOn&&ii!=10&&s0<579460)?'earth':rv_?(s0>599500?'grass':'peb'):dh>.18||k=='b'||k=='t'?'cnp':'grass',U=M_=='cnp'?18:M_=='grass'||M_=='peb'?7:9,col=M_=='earth'?[.62,.57,.52]:M_=='grass'?[.98,1.12,.76]:[1,1,1];quad(bl(M_,p[0],p[2]),p,r,c,d,[s0/U,va0/U,s0/U,va/U,s1/U,vb/U,s1/U,vb0/U],k=='t'&&!in_?(()=>{const e=(Ya[i+1]-Ya[i])/(a1-a0||1),g=(Yb[i]-Ya[i])/(s1-s0||1),l=Math.hypot(e,1,g);return[(-A[3].nx*e-A[3].dx*g)/l,1/l,(-A[3].nz*e-A[3].dz*g)/l]})():[0,1,0],col)}
  if(pv&&Math.abs(pv[1]-s0)<.5&&!!pv[7]==!!Q7){const Yp=pv[6];for(let i=0;i<M9;i++){if(Q7&&i==21)continue;const ii=Q7?i%22:i,k=Q7&&i>21?Q7[1]:kS,pk=Q7&&i>21?pv[7][1]:pv[2],a=Math.max(Math.abs(Yp[i]-Ya[i]),Math.abs(Yp[i+1]-Ya[i+1]));if(a<.3)continue;const o0=O(i,n0),o1=O(i+1,n0),nr=Math.min(Math.abs(o0),Math.abs(o1-n0))<9;if(Q7&&o1-o0<.04)continue;const pt=(k=='t')!=(pk=='t'),lo=pt&&s0>579300&&s0<579460?(ii>=6&&ii<=(brOn?11:15)?6.2:-99):pt&&ii>=9&&ii<=11?8.4:-99;for(const f of[1,-1])quad(bl(nr&&!(pt&&s0>523000)&&(k=='b'||pk=='b')?'conc':'cnp',A[0],A[2]),P(A,o0,Math.max(lo,Yp[i])),P(A,o1,Math.max(lo,Yp[i+1])),P(A,o1,Math.max(lo,Ya[i+1])),P(A,o0,Math.max(lo,Ya[i])),[o0/12,Yp[i]/12,o1/12,Yp[i+1]/12,o1/12,Ya[i+1]/12,o0/12,Ya[i]/12],[A[3].dx*f,0,A[3].dz*f],nr&&!(pt&&s0>523000)&&(k=='b'||pk=='b')?[.45,.44,.41]:[.9,.92,.9])}}
  pv=q;if(++n%12==0)yield}
 for(const r of m.rd){
  // 圖磚 233 的農路在 35:59～36:06 貼著左股。只截掉這段，保留橋下和其餘道路。
  if(!brOn&&t.s[0]===559200&&r.f===2&&r.w===3){
    const from=ptN(t,...r.p[0]),to=ptN(t,...r.p[r.p.length-1]);
    if(Math.abs(from-559840)<10&&Math.abs(to-559514)<15){
      const first=r.p.findIndex(p=>ptN(t,...p)<559556);
      if(first<0)continue;
      r.p=r.p.slice(first);r.y=r.y.slice(first);
    }
  }
  ribbon(r.f==1?'conc':r.f==2?'earth':r.k==0?'asph':r.k==1?'road1':'road2',r.p,r.y,.1,-r.w/2,r.w/2,r.k==0?[r.w/5,5]:[1,14],r.f==2?[.8,.76,.7]:W1);if(r.k>1){
   const start=r.openFirst?1:0,end=r.p.length-(r.openLast?1:0);
   if(end-start>=2)for(const s of[-1,1])for(const f of[1,-1])ribbon('fen3',r.p.slice(start,end),r.y.slice(start,end),.15,s*(r.w/2+.4),s*(r.w/2+.4),[1,1],[.9,.9,.88],n=>[n[0]*f,0,n[1]*f],.95);
  }if(++n%8==0)yield}
 for(let i=0;i<m.B.length;i++){lift9(()=>polyB(m.B[i],i),m.B[i].y-GY);if(i%6==0)yield}for(let i=0;i<m.H.length;i++){const h=m.H[i];lift9(()=>house(h),h[h.length-1]-GY);if(i%10==0)yield}
 for(const q of m.tw){if(linkBridges.hpTower(t,q))continue;lift9(()=>tower(q[0],q[1]),q[2]-GY);yield}}
// ---- 構造物 ----
const TC9=[.24,.23,.21];
const mtRing=(w,sp,top,o)=>{const p=[[o-w,-.75],[o-w,sp]];for(let i=1;i<12;i++){const a=Math.PI*(1-i/12);p.push([o+Math.cos(a)*w,sp+Math.sin(a)*(top-sp)])}p.push([o+w,sp],[o+w,-.75]);return p};
const mtGeo=(s,ty)=>{if(ty[4]==14){const n=nOff(s);if(s<ty[0]+70)return[[-3.3,-.75],[-3.3,6.7],[n/2,6.75],[n+3.3,6.7],[n+3.3,-.75]];return mtRing(n/2+3.6,2.6,8.1,n/2)}const n=nOff(s),d=ty[4]==6||ty[4]==7||ty[4]==15||ty[4]==18||ty[4]==5&&s<ty[0]+42;if(ty[4]==22)return[[-3.4,-.75],[-3.4,6.1],[n/2,6.15],[n+3.4,6.1],[n+3.4,-.75]];return ty[4]==9?mtRing(3.35,3.3,7.2,0):d?mtRing(n/2+3.6,2.6,8.1,Math.max(n,3.8)/2):mtRing(2.95,3.5,6.75,0)};
const PT_=(t,s,o,y)=>LF(t,s,o,y).slice(0,3);
function*mtBore(t,r,a,b){
 if(!brOn&&r[4]===22)return; // 聖湖兩側開口、頂板皆由 shenghu 繪製
 if(linkTunnel.active(t,r)){yield*linkTunnel.bore(t,r,a,b);return}
 const N9=r[0]>523250,TC=N9?(r[4]==22?[.42,.42,.39]:[.4,.385,.33]):TC9,CG=!N9?[-1,1]:r[4]==22?[]:r[4]==18?(r[3]=='新和平隧道'?[-1,1]:[-1]):[1];const st=10;let n=0;for(let s=a;s<b-.01;s=Math.min(b,s+st)){const e=Math.min(b,s+st),R=mtGeo((s+e)/2,r),A=LF(t,s-.25,0),B=LF(t,e+.25,0),P=(Q,p)=>[Q[0]+Q[3].nx*p[0],p[1],Q[2]+Q[3].nz*p[0]];let u=0;for(let i=0;i<R.length-1;i++){
  const p=R[i],q=R[i+1],l=Math.hypot(q[0]-p[0],q[1]-p[1]),mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,cx=(R[0][0]+R[R.length-1][0])/2,nx=cx-mx,ny=my>3.6?3.6-my:0,L_=Math.hypot(nx,ny)||1,v=.86+.2*Math.sin(s*.13+i*.9)*Math.sin(s*.041+i);quad(bl('conc',A[0],A[2]),P(A,p),P(B,p),P(B,q),P(A,q),[s/5,u/5,e/5,u/5,e/5,(u+l)/5,s/5,(u+l)/5],[A[3].nx*nx/L_,ny/L_,A[3].nz*nx/L_],[TC[0]*v,TC[1]*v,TC[2]*v]);u+=l}
  const w0=R[0][0],w1=R[R.length-1][0];quad(bl('conc',A[0],A[2]),P(A,[w0,-.62]),P(A,[w1,-.62]),P(B,[w1,-.62]),P(B,[w0,-.62]),[0,0,1,0,1,2,0,2],[0,1,0],[.2,.19,.17]);
  for(const[y,c]of[[.95,.05],[1.35,.04],[1.75,.05],[2.3,.045]])for(const g of CG){const o=g<0?w0+.14:w1-.14;bar('col',P(A,[o,y]),P(B,[o,y]),.075,[c,c,c])}
  for(const g of[-1,1]){const o=g<0?w0+.35:w1-.35;lbox(t,'conc',s,e,o-.35,o+.35,-.62,-.2,[.24,.23,.21])}
  const tp=Math.max(...R.map(p=>p[1]));bar('col',P(A,[(w0+w1)/2,tp-.12]),P(B,[(w0+w1)/2,tp-.12]),.16,[.05,.05,.052]);
  {const q=PT_(t,s+4,w0+.12,.62);box('col',q[0],q[1],q[2],.05,.3,.42,YAW(A[3]),[.85,.86,.84])}
  if(++n%5==0)yield}}
// 洞口牆：拱形開口
function mtFace(t,r,s,d){if(r[4]==14&&d<0){// 山里隧道：方形白色水泥門＋黑底黃字名牌
  const n=nOff(s+2),q=LF(t,s,0),c=[.72,.71,.67],o0=-4.9,o1=n+4.9;lbox(t,'conc',s-.5,s+.6,o0,-3.3,-.8,9.4,c);lbox(t,'conc',s-.5,s+.6,n+3.3,o1,-.8,9.4,c);lbox(t,'conc',s-.5,s+.6,-3.3,n+3.3,6.7,9.4,c);lbox(t,'conc',s-.9,s+.6,o0-.3,o1+.3,9.4,9.9,[.66,.65,.61]);for(const g of[-1,1])lbox(t,'conc',s-9,s-.5,g<0?o0-.5:o1,g<0?o0:o1+.5,-.8,4.6,[.6,.59,.55]);
  const p=LF(t,s-.56,n/2,8.1);plane(pane('mt15sl',560,110,(c,w,h)=>{c.fillStyle='#14161a';c.fillRect(0,0,w,h);[...'山里隧道'].forEach((x,i)=>txt(c,x,w*(i+.5)/4,h*.53,h*.68,'#d9b23e','"Noto Serif TC9","Songti TC9","DFKai-SB",serif',800))}),6,1.18,p[0],p[1],p[2],Math.atan2(-q[3].dx,-q[3].dz));for(const g of[-3.1,n+3.1])for(let y=.4;y<3;y+=.8){const z=LF(t,s-.53,g,y);box('col',z[0],y,z[2],.18,.5,.04,YAW(z[3]),[.85,.62,.08])}return}const R=mtGeo(d<0?s+1:s-1,r),dbl=R[R.length-1][0]-R[0][0]>7,k=r[4],X9=k==18?Object.assign({W:7.4,T:11.4,c:[.43,.42,.38]},r[5]):r[5]||{},cx=(R[0][0]+R[R.length-1][0])/2;
 // 1:43:40～1:43:47 瑞芳前短洞的兩股間距接近 5.8 m。原來固定半寬 5 m，
 // 連同內縮 0.6 m 的端柱，比洞身窄。雙線端牆需包住拱圈，不能截在軌邊。
 if(k===18&&dbl&&s>=580134&&s<=707500){
   const rim=X9.rim?.75:.42;
   X9.W=Math.max(X9.W,cx-R[0][0]+rim+.6);
   X9.T=Math.max(X9.T,3+(Math.max(...R.map(p=>p[1]))-3)*(1+rim/4.4));
   // 三座逆行入口皆為深色混凝土端牆。抬高牆頂，讓右起金字匾額貼在拱圈上方。
   if(d<0&&['柑坪隧道','龍鎮隧道','龍潭隧道'].includes(r[3])){
     X9.W=Math.max(X9.W,r[3]==='龍潭隧道'?10.4:9.36);
     X9.T=10.31;
     X9.c=[.221,.21,.203];
   }
 }
 const W=X9.W||(k==15?11.5:k==3?11:k==1?5.6:dbl?(k==7?13:9):k==9?5.2:7.2),T=X9.T||(k==15?11.2:k==3?8.9:k==1?8.6:dbl?(k==7?12:11):k==9?9.4:9.3),q=LF(t,s,0),f=[q[3].dx*d,0,q[3].dz*d],P=(o,y,e=0)=>[q[0]+q[3].nx*o+q[3].dx*e*d,y,q[2]+q[3].nz*o+q[3].dz*e*d],c=X9.c||(k==15||k==23?[.95,1.02,.86]:k==20?[.36,.355,.33]:k==9?[.5,.49,.46]:[.23,.225,.21]),m=k==15||k==23?'cnp':'conc';
 const out=p=>{const x=p[0]-cx;if(p[1]<3)return[cx+Math.sign(x)*W,p[1]];const a=Math.atan2(p[1]-3,x),u=Math.min(W/Math.max(.001,Math.abs(Math.cos(a))),(T-3)/Math.max(.001,Math.sin(a)));return[cx+Math.cos(a)*u,3+Math.sin(a)*u]};
 if(!X9.bare||k==15||k==23)for(let i=0;i<R.length-1;i++){const a=R[i],b=R[i+1],A=out(a),B=out(b),qd=(p1,p2,p3,p4)=>quad(bl(m,q[0],q[2]),P(...p1,.05),P(...p2,.05),P(...p3,.05),P(...p4,.05),[p1[0]/5,p1[1]/5,p2[0]/5,p2[1]/5,p3[0]/5,p3[1]/5,p4[0]/5,p4[1]/5],f,c);qd(a,b,B,A);if((A[1]<T-.01)!=(B[1]<T-.01)&&a[1]>=3){const C=[cx+Math.sign((A[0]+B[0])/2-cx)*W,T];quad(bl(m,q[0],q[2]),P(...A,.05),P(...B,.05),P(...C,.05),P(...C,.05),[0,0,1,0,1,1,1,1],f,c)}}
 // 拱圈
 for(let i=0;i<R.length-1;i++){const e=X9.rim?.75:.42,rc=k==15?[.74,.74,.71]:k==18?[.4,.39,.36]:X9.rim?[.44,.43,.4]:k==9?[.55,.54,.51]:[.17,.165,.155],sc=p=>[cx+(p[0]-cx)*(1+e/Math.abs(R[0][0]-cx)),p[1]>3?3+(p[1]-3)*(1+e/4.4):p[1]];quad(bl('conc',q[0],q[2]),P(...R[i],.28),P(...R[i+1],.28),P(...sc(R[i+1]),.28),P(...sc(R[i]),.28),[0,0,.4,0,.4,.1,0,.1],f,rc);const w=[R[i],R[i+1]];quad(bl('conc',q[0],q[2]),P(...w[0],.28),P(...w[1],.28),P(...w[1],-.4),P(...w[0],-.4),[0,0,.4,0,.4,.2,0,.2],[0,-1,0],[.15,.145,.14])}
 const S=(e0,e1)=>d<0?[s-e1,s-e0]:[s+e0,s+e1];const bx=(o0,o1,y0,y1,e0,e1,cc=c)=>{const[a,b]=S(e0,e1);lbox(t,m,a,b,o0,o1,y0,y1,cc)};
 if(!X9.bare){bx(cx-W-.25,cx+W+.25,T,T+.35,-.9,.3,k==9?[.55,.54,.5]:[.3,.295,.28]);bx(cx-W-.25,cx-W+.6,-.7,T,-.9,.25);bx(cx+W-.6,cx+W+.25,-.7,T,-.9,.25)}
 if(k==1){bx(cx-3.6,cx+3.6,T,T+.9,-.9,.12);bx(cx-3.8,cx+3.8,T+.9,T+1.15,-.9,.25,[.3,.295,.28]);for(let i=0;i<9;i++){const p=P(cx-4+i,T+1.1,-.4);tuft(p[0],p[1],p[2],.5+rnd()*.7,.9,0,[.7,.95,.6])}}
 if(k==3){const[a,b]=S(-.3,-.25);for(const g of[1])quad(bl('rib9',q[0],q[2]),P(cx-W,T+.35,.1),P(cx+W,T+.35,.1),P(cx+W,T+1.2,.1),P(cx-W,T+1.2,.1),[0,0,W/1.3,0,W/1.3,1,0,1],f,[.6,.6,.58]);for(const g of[-1,1]){const p=P(cx+g*8,0,.3);bar('col',P(cx+g*8-.25,.2,.3),P(cx+g*8-.25,T+1,.3),.05,[.1,.1,.1]);bar('col',P(cx+g*8+.25,.2,.3),P(cx+g*8+.25,T+1,.3),.05,[.1,.1,.1]);for(let y=.6;y<T+1;y+=.4)bar('col',P(cx+g*8-.25,y,.3),P(cx+g*8+.25,y,.3),.035,[.1,.1,.1]);if(g*d>0)break}}
 if(r[3]&&k==9&&d<0){const p=P(cx,8.35,.34);plane(pane('mt9'+r[3],640,140,(c,w,h)=>{c.fillStyle='#b9c0be';c.fillRect(0,0,w,h);c.fillStyle='#1c2b2b';c.fillRect(12,12,w-24,h-24);[...r[3]].forEach((q,i)=>txt(c,q,w*(i+.75)/(r[3].length+.5),h*.52,h*.5,'#dfe5dd','"Noto Serif TC9","Songti TC9","DFKai-SB",serif',800))}),5.4,1.18,p[0],p[1],p[2],Math.atan2(f[0],f[2]))}
 if(r[3]&&!X9.np&&!(d>0&&r[0]>283000)&&(k==0||k==1||k==3||k==7)){const p=P(cx,k==1?8.35:k==7?9.7:7.65,.34),nm=r[3];plane(pane('mt'+nm,512,86,(c,w,h)=>{c.fillStyle='#20342b';c.fillRect(0,0,w,h);c.strokeStyle='#4c5c52';c.lineWidth=3;c.strokeRect(3,3,w-6,h-6);const a=[...nm].reverse();a.forEach((q,i)=>txt(c,q,w*(i+.5)/a.length,h*.52,h*.62,'#c9cfc4','"Noto Serif TC9","Songti TC9","DFKai-SB",serif',800))}),k==1?4.6:5,.84,p[0],p[1],p[2],Math.atan2(f[0],f[2]))}}
// 水泥框架式明隧道入口（紅底金字）
function mtFrame(t,r,a,b,d){const n=Math.max(...[a,b].map(s=>nOff(s))),o0=-3.9,o1=n+3.9,c=[.4,.39,.37],s=d<0?a:b;lbox(t,'conc',a,b,o0-.3,o1+.3,7.15,7.5,c);const e=.5;lbox(t,'conc',d<0?a-.15:b-e,d<0?a+e:b+.15,o0-.4,o1+.4,6.55,8,[.47,.46,.43]);lbox(t,'col',a,b,o0,o1,6.95,7.15,[.09,.1,.1]);
 for(let x=a+.4;x<b;x+=4){for(const o of[o0,o1])lbox(t,'conc',x-.3,x+.3,o-.35,o+.35,-.7,6.6,[.42,.41,.38]);lbox(t,'col',x-.16,x+.16,o0,o1,6.45,6.95,[.1,.11,.11]);if(x+4<b)for(const o of[o0,o1]){bar('col',PT_(t,x,o,0),PT_(t,x+4,o,6.3),.16,[.16,.17,.17])}}
 const q=LF(t,s+d*.2,(o0+o1)/2,7.27),nm=r[3];plane(pane('mf'+nm,512,96,(c,w,h)=>{c.fillStyle='#7c2620';c.fillRect(0,0,w,h);const a=[...nm];a.forEach((q,i)=>txt(c,q,w*(i+.5)/a.length,h*.52,h*.66,'#d9b35a','"DFKai-SB","BiauKai","Noto Serif TC9",serif',800))}),nm.length*.62,.66,q[0],q[1],q[2],Math.atan2(q[3].dx*d,q[3].dz*d));
 for(let i=0;i<nm.length;i++){const p=LF(t,s+d*.05,(o0+o1)/2+(i-(nm.length-1)/2)*.75,6.72);box('col',p[0],p[1]-.17,p[2],.36,.36,.05,YAW(p[3]),[.3,.31,.31]);box('col',p[0]+p[3].dx*d*.03,p[1]-.13,p[2]+p[3].dz*d*.03,.27,.28,.05,YAW(p[3]),[.1,.11,.11])}}
function*mtGal2(t,r,a,b){const k=r[4],n=k==10||k==31?nOff((r[0]+r[1])/2):0,o0=-3.35,o1=n+3.35,pc=k==11&&r[0]>300000?[.5,.42,.4]:[.44,.43,.4],st=[.1,.11,.115],wl=[.25,.245,.225],T=6.35;
 lbox(t,'conc',a,b,o0-.6,o1+.6,T+.75,T+1.15,[.4,.39,.36]);lbox(t,'corr',a,b,o0,o1,T+.66,T+.74,[.12,.125,.13]);
 for(const e of[r[0],r[1]-.6])if(e>=a-1&&e<b){lbox(t,'conc',e,e+.6,o0-1.1,o1+.8,T+.45,T+2,[.42,.41,.38]);lbox(t,'col',e-.05,e+.65,o0-.9,o1+.6,T+.1,T+.45,[.3,.31,.31])}
 let i=0;for(let s=Math.max(a,r[0]+.5);s<b-.3;s+=4.4,i++){for(const o of[o0,o1]){lbox(t,'conc',s,s+.55,o-.27,o+.27,-.75,T+.1,pc);lbox(t,'conc',s-.25,s+.8,o-.5,o+.5,-.75,.05,[.4,.39,.36])}lbox(t,'col',s+.1,s+.45,o0,o1,T+.1,T+.66,st);if(s+4.4<b)for(let z=0;z<5;z++){const o=o0+(o1-o0)*(z+.5)/5;lbox(t,'col',s,s+4.4,o-.07,o+.07,T+.42,T+.66,st)}
  if(k==11&&s+4.4<b){const c=[.13,.14,.145];bar('col',PT_(t,s+.3,o1,.1),PT_(t,s+4.6,o1,T),.17,c);bar('col',PT_(t,s+4.6,o1,.1),PT_(t,s+.3,o1,T),.17,c);bar('col',PT_(t,s+.3,o0,.1),PT_(t,s+4.6,o0,T),.15,c)}
  if(k==10)for(const[o,g]of[[o0,1],[o1,-1]])bar('conc',PT_(t,s+.27,o,4.6),PT_(t,s+.27,o+g*2.2,T+.2),.3,[.4,.39,.36])}yield;
 if(k==10)lbox(t,'conc',a,b,o1+.6,o1+1.4,-.75,T+.7,wl);if(k==31)lbox(t,'conc',a,b,o0-1.4,o0-.6,-.75,T+.7,wl);if(k==11)lbox(t,'conc',a,b,-6.3,-5.3,-.75,T-.4,wl);
 if(k==13)for(let s=a;s<b;s+=6){const e=Math.min(b,s+6),A=LF(t,s,0),B=LF(t,e,0),P=(q,o,y)=>[q[0]+q[3].nx*o,y,q[2]+q[3].nz*o];quad(bl('lat9',A[0],A[2]),P(A,-4.7,-.7),P(B,-4.7,-.7),P(B,-6.4,4.7),P(A,-6.4,4.7),[s/3,0,e/3,0,e/3,2,s/3,2],[A[3].nx,.4,A[3].nz],[.9,.9,.86])}
 for(const o of[o0,o1])lbox(t,'conc',a,b,o-.36,o+.36,-.75,-.25,[.42,.41,.38]);
 if((k==11&&r[0]>300000||k==13&&r[0]<309000)&&r[0]>=a-.1){const c=[.5,.52,.53],o=o1+1.05;for(const e of[0,.5])bar('col',PT_(t,r[0]+.2+e,o,-.4),PT_(t,r[0]+.2+e,o,T+3),.05,c);for(let y=0;y<T+2.8;y+=.35)bar('col',PT_(t,r[0]+.2,o,y),PT_(t,r[0]+.7,o,y),.03,c);for(let y=2.4;y<T+3;y+=.9){let l=null;for(let z=0;z<=6;z++){const w=z/6*Math.PI,p=PT_(t,r[0]+.45-Math.cos(w)*.36,o+Math.sin(w)*.62,y);if(l)bar('col',l,p,.03,c);l=p}}}yield}
function*mtGal(t,r,a,b){if(r[4]==21){yield*linkPortal.gallery(t,r,a,b);return}if(r[4]==16){yield*box17(t,r,a,b);return}if(r[4]>=10){yield*mtGal2(t,r,a,b);return}const L1=r[4]==1,o0=-3.3,o1=3.3,c=[.46,.45,.42];lbox(t,'conc',a,b,o0-.6,o1+.6,6.95,7.25,[.36,.35,.33]);lbox(t,'corr',a,b,o0,o1,6.9,6.96,[.2,.2,.19]);
 for(const e of[r[0],r[1]-.5])if(e>=a-1&&e<b)lbox(t,'conc',e,e+.5,o0-.7,o1+.7,6.4,7.9,[.44,.43,.4]);
 for(let s=Math.max(a,r[0]+.3);s<b;s+=4.6){for(const o of[o0,o1]){if(o<0&&L1&&0)continue;lbox(t,'conc',s,s+.44,o-.24,o+.24,-.75,6.5,c);lbox(t,'conc',s-.2,s+.8,o-.5,o+.5,-.75,.15,[.4,.39,.36])}lbox(t,'col',s+.1,s+.5,o0,o1,6.4,6.92,[.12,.12,.12]);if(s+4.6<b)for(const o of[-1.7,0,1.7])lbox(t,'col',s,s+4.6,o-.1,o+.1,6.62,6.92,[.13,.13,.13])}
 for(const o of[o0,o1])lbox(t,'conc',a,b,o-.4,o+.4,-.75,-.15,[.44,.43,.4]);if(L1){lbox(t,'conc',a,b,-6,-5.1,-.75,7,[.2,.195,.18]);yield}yield}
function*mtBox(t,r,a,b){const n=6;for(let s=a;s<b-.01;s=Math.min(b,s+10)){const e=Math.min(b,s+10),A=LF(t,s,0),B=LF(t,e,0),P=(Q,o,y)=>[Q[0]+Q[3].nx*o,y,Q[2]+Q[3].nz*o],R=[[-2.95,-.75],[-2.95,5.6],[-1.7,6.7],[1.7,6.7],[2.95,5.6],[2.95,-.75]];for(let i=0;i<5;i++){const p=R[i],q=R[i+1],v=.9+.16*Math.sin(s*.3+i*2),mx=(p[0]+q[0])/2,nx=-Math.sign(Math.abs(mx)>.2?mx:0),ny=i==0||i==4?0:-1;quad(bl('conc',A[0],A[2]),P(A,...p),P(B,...p),P(B,...q),P(A,...q),[s/6,p[1]/6+p[0]/6,e/6,p[1]/6+p[0]/6,e/6,q[1]/6+q[0]/6,s/6,q[1]/6+q[0]/6],[A[3].nx*nx,ny,A[3].nz*nx],[.42*v,.4*v,.37*v])}
  for(const g of[-1,1]){for(const y of[1.1,1.7,2.2])bar('col',P(A,g*2.8,y),P(B,g*2.8,y),.09,[.1,.1,.1]);lbox(t,'conc',s,e,g>0?2.95:-3.9,g>0?3.9:-2.95,-.75,7.4,[.3,.29,.27])}lbox(t,'conc',s,e,-3.9,3.9,6.72,7.5,[.3,.29,.27])}
 for(const e of[r[0],r[1]])if(e>=a-.1&&e<=b+.1){const d=e==r[0]?-1:1,u=d<0?e-.4:e,v=d<0?e:e+.4;for(const g of[-1,1])lbox(t,'conc',u,v,g>0?2.95:-4.6,g>0?4.6:-2.95,-.75,8.1,[.27,.265,.25]);lbox(t,'conc',u,v,-4.6,4.6,6.7,8.1,[.27,.265,.25])}yield}
// 弧形水泥擋棚（左側，沒有蓋過軌道）
function*mtRib(t,a,b){const C=[[-3.8,-.7],[-4.5,.9],[-5,2.6],[-5,4.2],[-4.45,5.6],[-3.4,6.7],[-2.35,7.4]],N=C.length-1;for(let s=a;s<b-.01;s=Math.min(b,s+6)){const e=Math.min(b,s+6),A=LF(t,s,0),B=LF(t,e,0),P=(Q,p,k=0)=>[Q[0]+Q[3].nx*(p[0]-k),p[1],Q[2]+Q[3].nz*(p[0]-k)];for(let i=0;i<N;i++)for(const f of[1,-1])quad(bl('conc',A[0],A[2]),P(A,C[i],f<0?.3:0),P(B,C[i],f<0?.3:0),P(B,C[i+1],f<0?.3:0),P(A,C[i+1],f<0?.3:0),[s/5,i/4,e/5,i/4,e/5,(i+1)/4,s/5,(i+1)/4],[A[3].nx*f,i>3?-.7*f:0,A[3].nz*f],[.27,.265,.25])}
 for(let s=a;s<b;s+=2.5){const Q=LF(t,s,0),R=LF(t,s+.42,0),P=(q,p,k)=>[q[0]+q[3].nx*(p[0]+k),p[1],q[2]+q[3].nz*(p[0]+k)],D=i=>.55+.5*Math.sin(i/N*Math.PI);for(let i=0;i<N;i++){const a0=C[i],a1=C[i+1],k0=D(i),k1=D(i+1),c=[.42,.41,.385],b_=bl('conc',Q[0],Q[2]);quad(b_,P(Q,a0,0),P(Q,a1,0),P(Q,a1,k1),P(Q,a0,k0),[0,0,1,0,1,.1,0,.1],[-Q[3].dx,0,-Q[3].dz],c);quad(b_,P(R,a0,0),P(R,a1,0),P(R,a1,k1),P(R,a0,k0),[0,0,1,0,1,.1,0,.1],[Q[3].dx,0,Q[3].dz],c);quad(b_,P(Q,a0,k0),P(R,a0,k0),P(R,a1,k1),P(Q,a1,k1),[0,0,.1,0,.1,.4,0,.4],[Q[3].nx,0,Q[3].nz],[.5,.49,.46])}}yield}
const rail9=(t,a,b,o,y,m='fen',h=1.2,c=[.92,.93,.92])=>{const n=Math.max(1,Math.round((b-a)/12));for(let i=0;i<n;i++){const s=a+(b-a)*i/n,e=a+(b-a)*(i+1)/n,f=v=>typeof o=='function'?o(v):o,A=LF(t,s,f(s),y),B=LF(t,e,f(e),y);quad(bl(m,A[0],A[2]),A.slice(0,3),B.slice(0,3),[B[0],y+h,B[2]],[A[0],y+h,A[2]],[s/h,0,e/h,0,e/h,1,s/h,1],[-A[3].nx*.3,.9,-A[3].nz*.3],c)}};
function mtSea(t,a,b){for(let s=a;s<b-.01;s=Math.min(b,s+24)){const e=Math.min(b,s+24);lbox(t,'conc',s,e,-4.25,4.25,-1.15,-.72,[.6,.59,.55]);lbox(t,'conc',s,e,-2.6,2.6,-3.1,-1.15,[.5,.49,.46]);for(const g of[-1,1]){lbox(t,'conc',s,e,g<0?-4.25:2.45,g<0?-2.45:4.25,-.72,-.3,[.64,.62,.57]);lbox(t,'col',s,e,g<0?-2.6:2.45,g<0?-2.45:2.6,-.72,-.27,[.16,.15,.14]);lbox(t,'conc',s,e,g<0?-4.3:3.95,g<0?-3.95:4.3,-.3,-.18,[.66,.65,.61]);rail9(t,s,e,g*4.1,-.18,'fen8',1.25,[.86,.88,.89])}lbox(t,'conc',s,e,-.17,.17,-.3,-.19,[.55,.42,.32]);for(const g of[-1,1])lbox(t,'col',s,e,g*.33-.035,g*.33+.035,-.3,-.06,[.24,.13,.08])}}
function*mtBridge(t,a,b,L_){for(const[p,q]of LI.sb||[]){const u=Math.max(a,p),v=Math.min(b,q);if(v-u>1){mtSea(t,u,v);yield;if(u-a>1)yield*mtBridge(t,a,u-.01,L_);if(b-v>1)yield*mtBridge(t,v+.01,b,L_);return}}for(const[p,q]of LI.bw||[]){const u=Math.max(a,p),v=Math.min(b,q);if(v-u>1&&(u-a>.02||b-v>.02)){if(u-a>.02)yield*mtBridge(t,a,u,L_);yield*mtBridge(t,u,v,L_);if(b-v>.02)yield*mtBridge(t,v,b,L_);return}}if(b-a>9&&Math.abs(nOff(a)-nOff(b))>1.2){const k=Math.ceil((b-a)/8);for(let i=0;i<k;i++)yield*mtBridge(t,a+(b-a)*i/k,a+(b-a)*(i+1)/k,L_);return}if((a>=512600&&b<=513000||a>=599880&&b<=600185)&&nOff(a)>6.4){for(const w of[0,1]){const f=S=>w?nOff(S):0,m=(f(a)+f(b))/2,c=[.5,.49,.46];lbox(t,'conc',a,b,m-2.9,m+2.9,-1.1,GY,c);lbox(t,'conc',a,b,m-1.9,m+1.9,-3,-1.1,[.44,.43,.4]);for(const g of[-2.9,2.4])lbox(t,'conc',a,b,m+g,m+g+.5,GY,-.12,[.56,.55,.52])}yield;return}const LJ=a>=341700&&b<=342200||a>=375250&&b<=377950||a>=356640&&b<=356860||a>=374405&&b<=374535||a>=366305&&b<=366815||a>=386820&&b<=386915||a>=378790&&b<=378980,LL=a>=360600&&b<=361195;const BW=(LI.bw||[]).find(r=>a>=r[0]-.05&&b<=r[1]+.05),n=Math.max(nOff(a),nOff(b)),o0=Math.min(...[a,(a+b)/2,b].map(s=>sideClear.outer(t,s,BW?BW[2]:-2.9,2.35))),o1=sideClear.width(t,a,b,Math.max(...[a,(a+b)/2,b].map(s=>sideClear.outer(t,s,BW?BW[3]:n+2.9,2.35)))),c=[.5,.49,.46];lbox(t,'conc',a,b,o0,o1,-1.1,GY,c);if(BW)lbox(t,'ballast',a,b,o0+.7,o1-.7,GY,-.34,[1,.93,.86],2.6);lbox(t,'conc',a,b,-1.9,n+1.9,-3,-1.1,[.44,.43,.4]);if(BW&&BW[0]==312449){yield;return}for(const g of[-1,1]){const p=g<0?o0:o1;lbox(t,'conc',a,b,g<0?p-.05:p-.55,g<0?p+.55:p+.05,GY,a>=375250&&b<=377950?-.4:LJ&&b<350000?.35:-.12,[.56,.55,.52]);if(LJ&&a>350000&&!(a>=375250&&b<=377950)&&!(a>=374405&&b<=374535))for(let u=a;u<b-.05;u+=6){const e=Math.min(b,u+6),k=[.54,.53,.495];for(const y of[.32,.76])bar('conc',LF(t,u,p,y).slice(0,3),LF(t,e,p,y).slice(0,3),.15,k);for(let v=u;v<e;v+=2){const z=LF(t,v,p);box('conc',z[0],-.2,z[2],.24,1.2,.24,YAW(z[3]),k)}}if(!LJ&&!(LL&&g>0)&&!NR16.some(r=>a>=r[0]&&b<=r[1])){if(a>580300&&!brOn)rail217n(t,a,b,p,g);else rail9(t,a,b,p,-.12)}}yield}
// 右股自己的隧道和橋（分線段）
function*mtStructN(t){if(t.s[1]<523000||!LI.tn)return;const A=s2n(t.s[0]),B=s2n(Math.min(t.s[1],LI.L[0]-1));
 for(const r of LI.tn){const a=Math.max(A,r[6]),b=Math.min(B,r[7]);if(b-a<.2)continue;const q=[r[6],r[7],...r.slice(2,6)];for(let u=a;u<b;u+=60){inN(()=>all9(mtBore(t,q,u,Math.min(b,u+60))));yield}if(r[6]>=A&&r[6]<B)inN(()=>pf21(t,q,r[6],-1));if(r[7]>=A&&r[7]<B)inN(()=>pf21(t,q,r[7],1));yield}
 for(const[s0,s1,n0,n1]of LI.brn||[]){const a=Math.max(A,n0),b=Math.min(B,n1);if(b-a<.2)continue;if(b21X(t,s0,s1,'N',a,b))continue;inN(()=>all9(mtBridge(t,a,b,n1-n0)));const L=n1-n0;if(L>40)for(let s=n0+L/3;s<n1-5;s+=L/3)if(s>=A&&s<B){const q=LFn(t,s,0);box('conc',q[0],-34,q[2],3,31,1.7,YAW(q[3]),[.4,.39,.36],5)}yield}}
// 西正線分洞在行車線之外。沿現有西正線放樣，採既有單線隧道斷面。
function westBores(t){
  for(const r of t.R)if(r.westJoin){
    ribbon('ballast',r.p,null,-.20,-2.15,2.15,[1.7,2.6],[.80,.75,.67]);
    for(const d of [-1,1])ribbon('ballast',r.p,null,-.20,2.15*d,2.85*d,[.35,2.6],[.65,.61,.53],[0,1,0],GY-.05);
  }
  for(const p of t.westBores||[]){
    const ring=mtRing(3.35,3.3,7.2,0),outer=mtRing(3.9,3.3,7.75,0),N=norms(p);
    // 分洞外側也可能從中正線看見，內襯與外殼分開，兩端接合成洞口。
    function wall(section,j,side,color){
      const [a,y]=section[j-1],[b,h]=section[j],k=side/Math.hypot(h-y,a-b);
      ribbon('conc',p,null,y,a,b,[.4,4],color,n=>[(h-y)*n[0]*k,(a-b)*k,(h-y)*n[1]*k],h);
    }
    for(let j=1;j<ring.length;j++){
      wall(ring,j,1,[.28,.27,.25]);
      wall(outer,j,-1,[.50,.49,.46]);
      for(const i of [0,p.length-1]){
        const [x,z]=p[i],[nx,nz]=N[i],d=i===0?-1:1;
        const point=([o,y])=>[x+o*nx,y,z+o*nz];
        quad(bl('conc',x,z),point(ring[j-1]),point(ring[j]),point(outer[j]),point(outer[j-1]),
          UV(0,.6,0,.25),[nz*d,0,-nx*d],[.68,.66,.60]);
      }
    }
    ribbon('conc',p,null,-.55,-3.35,3.35,[1.6,4],[.29,.28,.26]);
  }
}
function*mtStruct(t){
 if(t.westBores)westBores(t);
 const mt=LI.mt;if(!mt||t.s[1]<258000)return;const A=t.s[0],B=t.s[1],cl=(a,b)=>[Math.max(a,A),Math.min(b,B)],has=v=>v>=A&&v<B;
 for(const r of mt){const[a,b]=cl(r[0],r[1]);if(b-a<.2)continue;
  if(r[2]=='gal')yield*mtGal(t,r,a,b);else if(r[2]=='box')yield*mtBox(t,r,a,b);
  else if(r[4]==17)yield*stn18(t,r,a,b);
  else if(r[4]==30){yield*ug30(t,r,a,b);if(has(r[0]))mtFace30(t,r[0],-1);if(has(r[1]))mtFace30(t,r[1],1)}
  else{const F=r[4]==4?14:r[4]==6?31:r[4]==8?22:0,[u,v]=cl(r[0]+F,r[1]);if(v>u)yield*mtBore(t,r,u,v);if(F&&has(r[0])){mtFrame(t,r,r[0],r[0]+F,-1);mtFace(t,[r[0],r[1],r[2],'',r[4]],r[0]+F,-1)}else if(has(r[0])&&!(r[5]&&r[5].f0)){if(r[0]>523250)pf21(t,r,r[0],-1);else mtFace(t,r,r[0],-1)}if(r[4]==14&&has(r[0]+70)){const S=r[0]+70,A=mtGeo(S-1,r),R=mtGeo(S+1,r),n=nOff(S),q=LF(t,S,0),P=(o,y)=>[q[0]+q[3].nx*o,y,q[2]+q[3].nz*o],f=[-q[3].dx,0,-q[3].dz],T=8.6,W0=-5.5,W1_=n+5.5;for(const fs of[1,-1]){const fn=f.map(v=>v*fs);for(let i=0;i<R.length-1;i++){const a=R[i],b=R[i+1],hi=o=>[Math.max(W0,Math.min(W1_,n/2+(o-n/2)*1.9)),T];quad(bl('conc',q[0],q[2]),P(...a),P(...b),P(i==R.length-2?W1_:hi(b[0])[0],i==R.length-2?b[1]:T),P(i==0?W0:hi(a[0])[0],i==0?a[1]:T),[0,0,1,0,1,1,0,1],fn,[.17,.165,.155]);if(i==0)quad(bl('conc',q[0],q[2]),P(...b),P(W0,a[1]),P(W0,T),P(hi(b[0])[0],T),[0,0,1,0,1,1,0,1],fn,[.17,.165,.155]);if(i==R.length-2)quad(bl('conc',q[0],q[2]),P(...a),P(W1_,b[1]),P(W1_,T),P(hi(a[0])[0],T),[0,0,1,0,1,1,0,1],fn,[.17,.165,.155])}}lbox(t,'conc',S-.6,S+14,W0,W1_,T-.05,T+.3,[.15,.145,.14]);lbox(t,'conc',S-.6,S+14,W0-.2,W0,-.7,T,[.15,.145,.14]);lbox(t,'conc',S-.6,S+14,W1_,W1_+.2,-.7,T,[.15,.145,.14])}if(has(r[1])&&r[1]<LI.L[0]&&!(r[5]&&r[5].f1))(r[0]>523250?pf21:mtFace)(t,r[4]==4||r[4]==5||r[4]==8?[r[0],r[1],r[2],'',0]:r,r[1],1);
   if(r[2]=='shed'){for(let s=a;s<b;s+=12){const e=Math.min(b,s+12);for(const g of[-1,1])lbox(t,'conc',s,e,g<0?-5.9:3.05,g<0?-3.05:5.9,-.75,7.2,[.23,.225,.21]);lbox(t,'conc',s,e,-5.9,5.9,7.1,7.6,[.25,.245,.23])}for(let s=a+3;s<b-3;s+=3){const p=LF(t,s,(rnd()-.5)*9);(rnd()<.35?(x,y,z)=>bush(x,y,z,1.3+rnd()*1.4,2.4,[.8,1,.7]):(x,y,z)=>tuft(x,y,z,.6+rnd()*.8,1.2,0,[.8,1,.65]))(p[0],7.55,p[2])}
    if(has(r[0]))lbox(t,'conc',r[0]-34,r[0],5.7,6.1,-.7,3.6,[.2,.195,.18])}}
  yield}
 {const e=LI.L[0]-3;if(has(e)&&mtT(e)){const p=LF(t,e,0),P=(o,y)=>[p[0]+p[3].nx*o,y,p[2]+p[3].nz*o];quad(bl('col',p[0],p[2]),P(-9,-1),P(14,-1),P(14,12),P(-9,12),[0,0,1,0,1,1,0,1],[-p[3].dx,0,-p[3].dz],[.004,.004,.005])}}
 yield*mtStructN(t);
 for(const[a0,b0]of LI.br||[]){const[a,b]=cl(a0,b0);if(b-a<.2)continue;if(b21X(t,a0,b0,'S',a,b)){yield;continue}const sp1=splS((a0+b0)/2);if(sp1)in1(()=>all9(mtBridge(t,a,b,b0-a0)));else yield*mtBridge(t,a,b,b0-a0);const L_=b0-a0,sp=L_>120?30:L_>50?22:99;for(let s=a0+sp;s<b0-8;s+=sp)if(has(s)){const q=LF(t,s,sp1?0:nOff(s)/2);box('conc',q[0],-34,q[2],3.4,31,1.7,YAW(q[3]),[.4,.39,.36],5);box('conc',q[0],-3.9,q[2],5,1,2.2,YAW(q[3]),[.44,.43,.4],5)}
  if(L_>90&&(brOn||a0<500300||a0>=580134))for(let s=a0+38;s<b0-10;s+=52)if(has(s)){const g=1,o=sideClear.bridgeSide(t,s,sideClear.outer(t,s,(sp1?0:nOff(s))+2.9,2.15));lbox(t,'conc',s,s+2.6,o,o+1.25,-.3,-.12,[.5,.49,.46]);rail9(t,s,s+2.6,o+1.25,-.12);for(const e of[s,s+2.6]){const p=LF(t,e,o),q=LF(t,e,o+1.25);bar('col',[p[0],1.02,p[2]],[q[0],1.02,q[2]],.06,[.7,.72,.72]);bar('col',[p[0],.4,p[2]],[q[0],.4,q[2]],.04,[.7,.72,.72])}}
  yield}
 // 格子護坡、矮水泥邊牆
 for(const[a0,b0,o,h]of LI.lat||[]){const[a,b]=cl(a0,b0);for(let s=a;s<b-.1;s+=6){const e=Math.min(b,s+6),A=LF(t,s,0),B=LF(t,e,0),P=(q,x,y)=>[q[0]+q[3].nx*x,y,q[2]+q[3].nz*x];quad(bl('lat9',A[0],A[2]),P(A,o+.14,GY),P(B,o+.14,GY),P(B,o+.05,GY+h),P(A,o+.05,GY+h),[s/3,0,e/3,0,e/3,h/2.7,s/3,h/2.7],[A[3].nx,.25,A[3].nz],[.88,.88,.84]);for(let y=1.1;y<h-.4;y+=1.9){bar('col',P(A,o+.34,y),P(B,o+.34,y),.07,[.6,.62,.62]);const q=P(A,o+.2,y-.06);box('conc',q[0],q[1]-.12,q[2],.45,.3,.3,YAW(A[3]),[.5,.49,.45])}}yield}
 for(const[a0,b0,o,h]of LI.cb||[]){const[a,b]=cl(a0,b0);if(b-a>1){lbox(t,'conc',a,b,o,o+.24,GY-.3,GY+h,[.42,.41,.37]);yield}}
 for(const[a0,b0]of LI.pf||[]){const[a,b]=cl(a0,b0);if(b-a>1){lbox(t,'conc',a,b,2.3,4.1,GY-.4,-.42,[.6,.58,.53]);rail9(t,a,b,4,-.42,'fen8',1.25,[.86,.88,.89]);yield}}
 for(const[a0,b0]of LI.rib||[]){const[a,b]=cl(a0,b0);if(b-a>1)yield*mtRib(t,a,b)}
 // 欄杆、柵欄 [起,迄,橫距,型式]
 for(const[a0,b0,o,m,h]of LI.rl||[]){const[a,b]=cl(a0,b0);if(b-a<1)continue;rail9(t,a,b,s=>sideClear.outer(t,s,o<0?o:nOff(s)+o,2.4),-.62,m,h||1.15,m=='fen3'?[.9,.9,.87]:m=='wdf'?[.8,.75,.7]:[.9,.92,.92])}
 // 黑網鋼橋
 if(LI.net){const[a,b]=cl(LI.net[0],LI.net[1]);if(b-a>1){for(const g of[-1,1]){for(let s=a;s<b;s+=6){const e=Math.min(b,s+6),P=(q,o,y)=>[q[0]+q[3].nx*o,y,q[2]+q[3].nz*o],p=LF(t,s,0),q=LF(t,e,0),K=[[3.3,-.4],[3.9,2.2],[5.1,3.7]];for(let i=0;i<2;i++)quad(bl('net9',p[0],p[2]),P(p,g*K[i][0],K[i][1]),P(q,g*K[i][0],K[i][1]),P(q,g*K[i+1][0],K[i+1][1]),P(p,g*K[i+1][0],K[i+1][1]),[0,i,3,i,3,i+1,0,i+1],[-p[3].nx*g,.3,-p[3].nz*g],[1,1,1]);for(let i=0;i<2;i++)bar('col',P(p,g*K[i][0],K[i][1]),P(p,g*K[i+1][0],K[i+1][1]),.13,[.05,.055,.058])}yield}
   for(const s of LI.net.slice(2))if(has(s)){const c=[.09,.1,.105],T=6.9,w=3.05;for(const g of[-1,1]){for(const e of[0,1.5]){const p=LF(t,s+e,g*w);box('col',p[0],-.6,p[2],.34,T+.6,.34,YAW(p[3]),c)}for(let y=.2;y<T-1;y+=1.4){bar('col',PT_(t,s,g*w,y),PT_(t,s+1.5,g*w,y+1.4),.11,[.35,.36,.36]);bar('col',PT_(t,s+1.5,g*w,y),PT_(t,s,g*w,y+1.4),.11,[.35,.36,.36])}}for(const e of[0,1.5])for(const y of[T,T-.95])bar('col',PT_(t,s+e,-w,y),PT_(t,s+e,w,y),.26,c);for(let i=0;i<4;i++){const x=-w+i*w/2;bar('col',PT_(t,s,x,T),PT_(t,s+1.5,x+w/2,T),.1,c);bar('col',PT_(t,s+1.5,x,T),PT_(t,s,x+w/2,T),.1,c)}}}}}
// 遠山與海（南迴段，150 m 網格）
let FAR2=null;function buildFar2(f,add_){
 // 遠山採現有高度網格，讓脊線受光、林相和空氣透視隨深度變化。
 FAR.m.uniforms.north217??={value:0};
 FAR.m.uniforms.leaves217??={value:M.cnp.map};
 FAR.m.uniforms.reach??={value:0};
 // 北迴只把近軌粗網格壓到 25 m 近景的後方。保留遠山自然深度，防止稜線
 // 被更遠一層的霧色山面蓋掉，從新城望向立霧溪特別明顯。
 // 每個格點離正線多遠：圖磚已經載入的範圍內，遠山一律排在近景後面（粗網格會切到近山前面，漢本左側那塊斜面；整片拿掉的話，近景缺格的地方會破洞）
 const near=new Float32Array(f.nx*f.nz).fill(9999);{const p=PA.S;for(let s=0;s<p.L;s+=100){const q=gat('S',s),a=(q.gx-f.x0)/f.st,b=(q.gz-f.z0)/f.st,r=Math.ceil(1600/f.st);if(a<-r||b<-r||a>f.nx+r||b>f.nz+r)continue;for(let j=Math.max(0,Math.ceil(b-r));j<=Math.min(f.nz-1,b+r);j++)for(let i=Math.max(0,Math.ceil(a-r));i<=Math.min(f.nx-1,a+r);i++){const d=Math.hypot(i-a,j-b)*f.st,k=j*f.nx+i;if(d<near[k])near[k]=d}}}
 const S='1',H=(i,j)=>f.h[Math.max(0,Math.min(f.nz-1,j))*f.nx+Math.max(0,Math.min(f.nx-1,i))],m=new THREE.ShaderMaterial({fog:false,uniforms:FAR.m.uniforms,vertexShader:'uniform float north217;attribute float w;attribute float nr;varying float NR;varying vec2 hillside;varying float d;varying vec3 n;varying float y;varying float W;void main(){NR=nr;n=normal;W=w;y=position.y;hillside=position.xz+vec2(.43,-.59)*y;vec3 terrain=position;float scale=north217*(1.-W)*smoothstep(90.,500.,y);terrain.y+=scale*(13.*sin(position.x*.012+position.z*.004)+8.*sin(position.z*.024-position.x*.013));float inset=north217*(1.-W)*(1.-smoothstep(1280.,2160.,nr));terrain.y=mix(terrain.y,min(terrain.y-max(0.,145.-y*.16),max(-30.,(nr-490.)*.44)),inset);vec4 p=modelViewMatrix*vec4(terrain,1.);d=-p.z;gl_Position=projectionMatrix*p;}',fragmentShader:`uniform float reach;varying float NR;uniform vec3 h;uniform vec3 sd;uniform float dk;uniform float north217;uniform sampler2D leaves217;varying vec2 hillside;varying float d;varying vec3 n;varying float y;varying float W;void main(){gl_FragDepth=NR<1470.&&d<reach?mix(.9999995,gl_FragCoord.z,north217):gl_FragCoord.z;float l=.42+.72*max(0.,dot(normalize(n),sd));vec3 c=mix(vec3(.075,.115,.05),vec3(.10,.13,.12),smoothstep(300.,1500.,y))*l*1.75;c=mix(c,vec3(.035,.2,.33),W);float f=mix(.07+.68*smoothstep(1800.,17000.,d),.08+.55*smoothstep(1500.,16000.,d),W);if(north217>0.&&W<.5){
   float canopy=texture2D(leaves217,hillside*.0041).g;
   canopy=.68*canopy+.32*texture2D(leaves217,vec2(hillside.y,-hillside.x)*.0012).g;
   float ridge=.5+.5*sin(hillside.x*.022+hillside.y*.012+sin(y*.026)*2.);
   vec3 shade=mix(vec3(.034,.071,.053),vec3(.101,.145,.085),ridge)*(.57+canopy*3.2)*l;
   c=mix(c,shade,north217);
   f=mix(f,.063+.71*smoothstep(945.,8800.,d),north217);
 }gl_FragColor=vec4(mix(c,h,f)*dk,1.);
 #include <colorspace_fragment>
 }`});const G0=new THREE.Group;FAR2=G0;for(let a=0;a<f.nz-1;a+=24){const p=[],n=[],w=[],nr=[],ix=[];let k=0;for(let j=a;j<Math.min(f.nz-1,a+24);j++)for(let i=0;i<f.nx-1;i++){const c=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];if(c.some(q=>H(...q)<=-999))continue;for(const[u,v]of c){p.push(f.x0+u*f.st,H(u,v),f.z0+v*f.st);const g=(x,y)=>{const e=H(x,y);return e<=-999?H(u,v):e},gx=g(u+1,v)-g(u-1,v),gz=g(u,v+1)-g(u,v-1),l=Math.hypot(gx,2*f.st,gz);n.push(-gx/l,2*f.st/l,-gz/l);w.push(f.s[v*f.nx+u]=='1'?1:0);nr.push(near[v*f.nx+u])}ix.push(k,k+2,k+1,k,k+3,k+2);k+=4}if(!k)continue;const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('w',new THREE.Float32BufferAttribute(w,1));g.setAttribute('nr',new THREE.Float32BufferAttribute(nr,1));g.setIndex(k>65535?new THREE.Uint32BufferAttribute(ix,1):ix);FAR2.add(new THREE.Mesh(g,m))}
 // 原本的遠山在這個範圍內讓開
 const G=FAR.children.filter(o=>o.geometry);FAR.add(FAR2);for(const o of G){const P=o.geometry.attributes.position,I=o.geometry.index,x1=f.x0+(f.nx-1)*f.st,z1=f.z0+(f.nz-1)*f.st,A=[];for(let i=0;i<I.count;i+=3){const v=I.getX(i),X=P.getX(v),Z=P.getZ(v);if(X>f.x0-210&&X<x1-210&&Z>f.z0+210&&Z<z1)continue;A.push(I.getX(i),I.getX(i+1),I.getX(i+2))}o.geometry.setIndex(A)}}
