// ===== 地下站：天花板本色＋月台邊紅色警示地燈的反光 =====
// 依據：103 次路程影片（2026-10-16，南下）與 110 次（2025-09-04，北上）同站亮／暗兩種畫面、維基共享資源月台照片
// k＝反光強弱；bm＝邊樑本色；ct＝軌道上方天花板本色；cof＝中段方形凹洞；both＝亮時兩側一起亮
const UGR={左營:{k:.6,bm:[.33,.32,.3],ct:[.2,.195,.18]},內惟:{k:.45,bm:[.29,.275,.25],ct:[.15,.14,.125],vt:2},美術館:{k:.95,bm:[.38,.37,.345],ct:[.3,.288,.26],cof:[.3,.72],both:1,vt:2},鼓山:{k:.9,bm:[.35,.338,.31],ct:[.255,.243,.215],vt:2},三塊厝:{k:.95,bm:[.36,.342,.305],ct:[.265,.25,.22],vt:2},高雄:{k:.32,ch:.8,bm:[.13,.125,.12],ct:[.13,.127,.12],rib:1},民族:{k:.65,bm:[.27,.265,.255],ct:[.21,.205,.195]},科工館:{k:.95,bm:[.27,.265,.255],ct:[.21,.205,.195],both:1},正義:{k:.3,bm:[.255,.272,.185],ct:[.2,.195,.185]},林榮新光:{k:.85,both:0},鳳山:{k:.5,rib:1,bm:[.25,.235,.19],ct:[.19,.185,.17]}};
const REDL=new Map;
const redGrad=(()=>{let T;return()=>{if(T)return T;const d=new Uint8Array(4*64*4);for(let y=0;y<64;y++)for(let x=0;x<4;x++){const j=(y*4+x)*4,v=y/63;d[j]=d[j+1]=d[j+2]=255;d[j+3]=255*Math.pow(1-v,1.7)}T=new THREE.DataTexture(d,4,64);T.magFilter=T.minFilter=THREE.LinearFilter;T.needsUpdate=true;T.wrapS=THREE.RepeatWrapping;return T}})();
function redOf(n,tr,alt){const K=n+tr+(alt||'');let r=REDL.get(K);if(r)return r;const U=UGR[n]||{k:.4},s=LI.st.find(x=>x.n==n);
 const lm=new THREE.MeshBasicMaterial({color:0xb9bab4}),gm=new THREE.MeshBasicMaterial({map:redGrad(),vertexColors:true,transparent:true,opacity:Math.min(1,U.k),depthWrite:false,side:THREE.DoubleSide,visible:false});
 r={n,tr,U,s0:s.S?s.S[0]:s.s-100,s1:s.S?s.S[1]:s.s+100,lm,gm,alt,L:'rl'+K,G:'rg'+K,on:false};M[r.L]=lm;M[r.G]=gm;NOCAST.add(r.L);NOCAST.add(r.G);REDL.set(K,r);return r}
// 亮 1.2 秒、暗 1.2 秒；只有列車接近、停靠、離開的那一側會閃（美術館、科工館影片裡兩側一起亮）
let redT=0;
function redTick(k,S,o){redT+=o.dt||0;const lit=W3.redF!=null?W3.redF:redT%2.4<1.2,P=[[k,S,(o.self&&o.self.len)||170,1]],kA=altA.find(q=>q===ALTP.kh1a||q===ALTP.kh2b),kO=(t,w)=>w?kA:t=='S'?ALTP.kh1a:null;if(o.onc)P.push([k=='S'?'N':'S',S_of(k,o.onc.T),o.onc.len||170]);
 for(const r of REDL.values()){let a=false;for(const[t,p,l,w]of P)if(r.n=='高雄'?(r.alt?kO(t,w)===ALTP[r.alt]:t==r.tr&&!kO(t,w)):t==r.tr||r.U.both)a=a||(t=='S'?p>r.s0-420&&p<r.s1+l+30:p<r.s1+420&&p>r.s0-l-30);const on=a&&lit;if(on!=r.on){r.on=on;r.lm.color.set(on?0xff2a1c:0xb9bab4);r.gm.visible=on}}}
// 軌道上方天花板：方形凹洞（美術館中段）
function cofMat(){if(!M.cof9){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,128,128);const R=(a,b,f)=>{g.fillStyle=f;g.fillRect(a,a,b-a,b-a)};R(30,98,'#a8a8a8');g.fillStyle='#7c7c7c';g.fillRect(36,36,56,56);g.fillStyle='#626262';g.beginPath();g.moveTo(30,30);g.lineTo(98,30);g.lineTo(92,40);g.lineTo(36,40);g.fill();const T=new THREE.CanvasTexture(c);T.wrapS=T.wrapT=THREE.RepeatWrapping;T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=4;M.cof9=new THREE.MeshBasicMaterial({map:T,vertexColors:true});NOCAST.add('cof9')}return'cof9'}
function*ugRed(t,c,s,sq,{P,Q4,lft,yaw}){const U=UGR[s.n];if(!U)return;const a=c.c,m=a.length,f=lft?1:-1,Z4=4.42+(U.ch||0),e=r=>lft?r[5]-.1:r[4]+.1,g=Math.min(1,U.k),cr=[.92,.2,.15],cl=[.72,.1,.075];
 // 這座月台服務哪一股
 {const p=a[m>>1],S=(sq[m>>1]),n=nOff(S),edge=lft?p[5]:p[4];var tr=Math.abs(edge-(lft?-1.6:1.6))<1?'S':Math.abs(edge-(n+(lft?-1.6:1.6)))<1?'N':lft?'S':'N'}
 const R=redOf(s.n,tr);
 for(let i=0;i<m-1;i++){const p=a[i],q=a[i+1];if(p[5]-p[4]<1.6)continue;const S=(sq[i]+sq[i+1])/2,en=i<4||i>m-6,Yw=yaw(p),n0=nOff(sq[i]),n1=nOff(sq[i+1]),near=lft&&tr=='S'&&n0<9;
  // 軌道上方天花板本色（南下側負責畫到對面月台）
  if(near){const o0=e(p),o1=e(q),z0=n0+1.7,z1=n1+1.7,cf=U.cof&&i>m*U.cof[0]&&i<m*U.cof[1];
   if(cf){const l=Math.hypot(q[0]-p[0],q[1]-p[1]),y=6.2,A=P(p,o0,y),mt=cofMat();quad(bl(mt,A[0],A[2]),A,P(p,z0,y),P(q,z1,y),P(q,o1,y),[0,0,Math.round((z0-o0)/1.85),0,Math.round((z1-o1)/1.85),l/1.85,0,l/1.85].map((v,j)=>j%2?v+(sq[i]%1.85)/1.85:v),[0,-1,0],U.ct)}
   else Q4('lamp',P(p,o0,6.2),P(p,z0,6.2),P(q,z1,6.2),P(q,o1,6.2),[0,-1,0],U.ct.map(v=>v*(.96+.05*Math.sin(i*2.3))));
   if(U.rib){const x=(o0+z0)/2;const X=P(p,x,5.86);box('lamp',X[0],X[1],X[2],z0-o0,.36,.7,Yw,[.175,.17,.16])}}
  // 邊樑上緣的黑色通風口（鼓山、三塊厝、美術館、內惟影片與照片都有）
  if(U.vt&&i%U.vt==0){const Z=(u,y)=>{const w=(y-4.42)/(8.2-4.42),A=P(p,e(p)+f*(.02+.05*w)+f*.03,y),B=P(q,e(q)+f*(.02+.05*w)+f*.03,y);return[A[0]+(B[0]-A[0])*u,A[1],A[2]+(B[2]-A[2])*u]},l=Math.hypot(q[0]-p[0],q[1]-p[1]),w=Math.min(.45,.55/l);Q4('lamp',Z(.5-w,5.72),Z(.5+w,5.72),Z(.5+w,5.98),Z(.5-w,5.98),[p[2]*f,0,p[3]*f],[.05,.05,.05])}
  if(UGS[s.n]?.island){
    const edge=(r,x,y)=>P(r,r[lft?4:5]+f*x,y);
    if(i%2===0){
      const A=edge(p,-.02,5.72),B=edge(q,-.02,5.72);
      const point=(v,h)=>[A[0]+(B[0]-A[0])*v,A[1]+h,A[2]+(B[2]-A[2])*v];
      Q4('lamp',point(.38,0),point(.62,0),point(.62,.26),point(.38,.26),
         [-p[2]*f,0,-p[3]*f],[.05,.05,.047]);
    }
    if(!en){
      const A=edge(p,.37,PY),B=edge(q,.37,PY);
      for(const u of [.25,.75]){
        const X=A.map((v,j)=>v+(B[j]-v)*u);
        disc9('lamp',X,.12,.012,[.2,.2,.2]);disc9(R.L,X,.085,.024,W1);
      }
      quad(bl(R.G,p[0],p[1]),edge(p,.015,PY+.025),edge(q,.015,PY+.025),edge(q,1.23,PY+.025),
           edge(p,1.23,PY+.025),[0,.45,0,.45,0,1,0,1],null,[.9,.45,.42]);
    }
  }
  if(en)continue;
  // 地燈：平常是白色玻璃圓燈，警示時變紅
  const d=Math.hypot(q[0]-p[0],q[1]-p[1]),w=Math.max(1,Math.round(d/2.4));for(let j=0;j<w;j++){const u=(j+.5)/w,A=P(p,e(p)-f*.36,PY),B=P(q,e(q)-f*.36,PY),X=A.map((v,h)=>v+(B[h]-v)*u);disc9('lamp',X,.12,.012,[.2,.2,.2]);disc9(R.L,X,.085,.024,W1)}
  if(s.n=='鼓山'&&tr=='S')Q4('lamp',P(p,e(p)+f*.08,PY+.012),P(q,e(q)+f*.08,PY+.012),P(q,e(q)-f*.1,PY+.012),P(p,e(p)-f*.1,PY+.012),[0,1,0],[.5,.07,.07]);
  // 反光：邊樑整面、軌道天花板靠月台那一側、月台邊地面
  const k=f*.035;Q4b(R.G,P(p,e(p)+k,Z4),P(q,e(q)+k,Z4),P(q,e(q)+f*.085,8.2),P(p,e(p)+f*.085,8.2),6.2,cr);
  const W=Math.min(U.both?4.2:3.4,Math.max(2,n0+1));quad(bl(R.G,p[0],p[1]),P(p,e(p)+f*.05,6.17),P(q,e(q)+f*.05,6.17),P(q,e(q)+f*W,6.17),P(p,e(p)+f*W,6.17),[0,0,0,0,0,1,0,1],null,cl);
  quad(bl(R.G,p[0],p[1]),P(p,e(p)-f*.02,PY+.02),P(q,e(q)-f*.02,PY+.02),P(q,e(q)-f*1.3,PY+.02),P(p,e(p)-f*1.3,PY+.02),[0,.45,0,.45,0,1,0,1],null,[.9,.45,.42]);
  if(i%8==0)yield}
 if(s.n=='內惟'){// 月台天花板：一片一片橫向吊掛的灰色吸音板（2019-09-09 照片）
  for(let i=4;i<m-6;i++){const p=a[i],q=a[i+1],b=r=>lft?r[4]:r[5],d=Math.hypot(q[0]-p[0],q[1]-p[1]),w=Math.max(1,Math.round(d/1.25));for(let j=0;j<w;j++){const u=j/w,I=(o,y)=>{const A=P(p,o(p),y),B=P(q,o(q),y);return[A[0]+(B[0]-A[0])*u,A[1],A[2]+(B[2]-A[2])*u]},B0=r=>b(r)+f*.2,E0=r=>e(r)-f*.5;for(const g of[1,-1])Q4('lamp',I(B0,3.82),I(E0,3.82),I(E0,4.09),I(B0,4.09),[-p[3]*g,0,p[2]*g],[.33,.34,.335])}if(i%8==0)yield}}}
// 邊樑是略往外斜的平面，反光照樣貼著它；上緣截在天花板高度
function Q4b(m,A,B,C,D,y,c){const T=(U,V)=>{const f=Math.min(1,(y-4.42)/(8.2-4.42));return[U[0]+(V[0]-U[0])*f,U[1]+(y-4.42),U[2]+(V[2]-U[2])*f]};quad(bl(m,A[0],A[2]),A,B,T(B,C),T(A,D),[0,.0,0,.0,0,.62,0,.62],null,c)}
const disc9=(m,X,r,dy,c)=>{const b=bl(m,X[0],X[2]),V=i=>[X[0]+Math.cos(i*.7854)*r,X[1]+dy,X[2]+Math.sin(i*.7854)*r];for(const[a,q,d,e]of[[0,1,2,3],[0,3,4,7],[4,5,6,7]])quad(b,V(a),V(q),V(d),V(e),[0,0,1,0,1,1,0,1],[0,1,0],c)};
