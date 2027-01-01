// ===== 轉轍器細節（第 18 批）：尖軌、轍叉、護軌、翼軌、岔枕、轉轍機、連桿 =====
// 曲線半徑照運安會報告的 12 號轉轍器（243.2 m）；圖資的折線先順成圓弧。各站真正的號數、里程只有高雄北端有資料，其餘位置照 OpenStreetMap 岔心
const SWG=.5685,SWR=243.2,SWT=6.6;
function swArc(p){const c=[0];for(let i=1;i<p.length;i++)c.push(c[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return c}
function swAt(T,v){const c=T.c,n=c.length,u=Math.max(0,Math.min(c[n-1],v));let l=0,h=n-1;while(h-l>1){const m=(l+h)>>1;c[m]<=u?l=m:h=m}const a=T.p[l],b=T.p[h],L=c[h]-c[l]||1,f=(u-c[l])/L,i0=Math.max(0,l-1),i1=Math.min(n-1,h+1),t=(i,j)=>{const x=T.p[j][0]-T.p[i][0],z=T.p[j][1]-T.p[i][1],q=Math.hypot(x,z)||1;return[x/q,z/q]},A=t(i0,h),B=t(l,i1);let dx=A[0]*(1-f)+B[0]*f,dz=A[1]*(1-f)+B[1]*f;const q=Math.hypot(dx,dz)||1;dx/=q;dz/=q;const ex=v-u;return{x:a[0]+(b[0]-a[0])*f+dx*ex,z:a[1]+(b[1]-a[1])*f+dz*ex,dx,dz,h:T.h?T.h[l]+(T.h[h]-T.h[l])*f:0}}
function swFoot(T,x,z,a=0,b=1e9){let m=1e18,r=null;const p=T.p,c=T.c;for(let i=0;i<p.length-1;i++){if(c[i+1]<a||c[i]>b)continue;const X=p[i+1][0]-p[i][0],Z=p[i+1][1]-p[i][1],l=X*X+Z*Z||1,u=Math.max(0,Math.min(1,((x-p[i][0])*X+(z-p[i][1])*Z)/l)),d=(p[i][0]+X*u-x)**2+(p[i][1]+Z*u-z)**2;if(d<m){m=d;const L=Math.sqrt(l);r={d:Math.sqrt(d),v:c[i]+u*L,dx:X/L,dz:Z/L,o:((x-p[i][0])*-Z+(z-p[i][1])*X)/L}}}return r}
// 行車時只需要這組道岔的路徑，避免閉包帶著 swPrep 的整塊原始圖資。
function swPath(s){
  const {toe,u0,H,R,m,sd}=s;
  s.off=u=>u<=toe?0:u<u0+H?(u-toe)**2/2/R:m*(u-u0);
  const G2=2*SWG;s.uf=m*H>G2?toe+Math.sqrt(2*R*G2):u0+G2/m;
  s.P=(u,o,yy=0)=>{const q=swAt(s.Q,s.v0+s.f*u),k=s.f*sd;return[q.x-q.dz*k*o,q.h+yy,q.z+q.dx*k*o]};
}
function swPrep(t){if(t.SW)return;t.SW=[];if(!t.R.length)return;const TR=[{p:t.S1.p,h:t.S1.h,k:'S'}];if(t.N1.p.some((p,i)=>i%3==0&&t.S1.p.every(q=>(q[0]-p[0])**2+(q[1]-p[1])**2>2)))TR.push({p:t.N1.p,h:t.N1.h,k:'N'});
 for(const r of t.R)if(!r.g&&!r.old&&r.p.length>1)TR.push({p:r.p,h:r.h&&r.h.length==r.p.length?r.h:null,r});for(const T of TR){T.c=swArc(T.p);T.L=T.c[T.c.length-1];T.x0=1e9;T.x1=-1e9;T.z0=1e9;T.z1=-1e9;for(const p of T.p){T.x0=Math.min(T.x0,p[0]);T.x1=Math.max(T.x1,p[0]);T.z0=Math.min(T.z0,p[1]);T.z1=Math.max(T.z1,p[1])}}
 const J=[];
 for(let i=0;i<TR.length;i++){const T=TR[i];if(!T.r||T.L<14)continue;for(const e of[0,1]){const E=T.p[e?T.p.length-1:0],q=swAt(T,e?T.L-6:6),dl=Math.hypot(q.x-E[0],q.z-E[1])||1,vx=(q.x-E[0])/dl,vz=(q.z-E[1])/dl;let B=null;
   for(let j=0;j<TR.length;j++){if(j==i)continue;const Q=TR[j];if(E[0]<Q.x0-3||E[0]>Q.x1+3||E[1]<Q.z0-3||E[1]>Q.z1+3)continue;const f=swFoot(Q,E[0],E[1]);if(!f||f.d>(Q.k?1.7:.9))continue;const co=f.dx*vx+f.dz*vz,an=Math.acos(Math.min(1,Math.abs(co)));if(an>.3)continue;const sg=co>0?1:-1,room=sg>0?Q.L-f.v:f.v;if(room<24)continue;const end=!Q.k&&(f.v<1.5||f.v>Q.L-1.5);if(end&&j>i)continue;const sc=(Q.k?0:1)+f.d+(end?2:0);if(!B||sc<B.sc)B={Q,f,sg,sc,room}}
   if(!B)continue;
   // 側線相對母線的橫移 → 斜率與理論岔點
   const W=[];for(let w=0;w<=Math.min(T.L-1,120);w+=2){const p=swAt(T,e?T.L-w:w),g=swFoot(B.Q,p.x,p.z,B.f.v-12-(B.sg<0?w+8:0),B.f.v+12+(B.sg>0?w+8:0));if(!g)break;W.push([B.sg*(g.v-B.f.v),g.o*B.sg,w]);if(Math.abs(g.o)>8)break}
   const y=W.filter(a=>Math.abs(a[1])>.5&&Math.abs(a[1])<3.4);if(y.length<2)continue;const a=y[0],b=y[y.length-1];if(b[0]-a[0]<3)continue;const sd=Math.sign(b[1]);let m=(b[1]-a[1])*sd/(b[0]-a[0]);// 永樂順行進出待避股的南端分岔角度較小，側線、圖資節點及 43:29.7 同位置。
   const shallow=!brOn&&t.s[0]===573600&&B.Q.k==='N'&&Math.abs(ptN(t,...E)-574745)<3;
   if(!(m>(shallow?.018:.03)))continue;m=Math.min(.22,m);const u0=Math.max(-14,Math.min(16,a[0]-Math.abs(a[1])/m)),H=Math.max(5,Math.min(m*SWR/2,17)),R=2*H/m,toe=u0-H;if(B.f.v+B.sg*toe<1||B.f.v+B.sg*toe>B.Q.L-1)continue;
   const s={Q:B.Q,T,e,room:!brOn&&t.s[0]>=499200&&t.s[0]<580800?B.room:undefined,v0:B.f.v,f:B.sg,sd,m,u0,H,R,toe,W};swPath(s);s.ug=swAt(B.Q,s.v0).h<-5;J.push(s)}}
 // 圖資折線 → 圓弧起步
 for(const T of TR){const js=J.filter(s=>s.T==T);if(!js.length)continue;let P=T.p.map((p,i)=>[p[0],p[1],T.h?T.h[i]:0,T.c[i]]);for(const s of js){const W=s.W,ub=Math.max(s.u0+s.H,s.uf+1.8),wm=W[W.length-1][0],last=Math.min(ub+16,wm-.5),act=u=>{let i=0;while(i<W.length-2&&W[i+1][0]<u)i++;const a=W[i],b=W[i+1],f=Math.max(0,Math.min(1,(u-a[0])/((b[0]-a[0])||1)));return Math.abs(a[1]+(b[1]-a[1])*f)};let w=T.L;for(const a of W)if(a[0]>last){w=a[2];break}if(w>=T.L*.8)w=T.L*.5;const pre=[];for(let u=s.toe;u<last;u+=1.5){const k=Math.max(0,Math.min(1,(u-ub)/Math.max(4,last-ub))),q=s.P(u,s.off(u)*(1-k*k*(3-2*k))+act(u)*k*k*(3-2*k));pre.push([q[0],q[2],q[1],-1])}s.n=pre.length;
   P=s.e?[...P.filter(p=>p[3]<0||p[3]<T.L-w),...pre.reverse()]:[...pre,...P.filter(p=>p[3]<0||p[3]>w)]}
  T.r.p=P.map(p=>[p[0],p[1]]);if(T.r.h)T.r.h=P.map(p=>p[2]);
  // 尖軌段另外畫，這段先不畫鋼軌
  const c=swArc(T.r.p),L=c[c.length-1],a=js.some(s=>!s.e)?SWT:0,b=js.some(s=>s.e)?L-SWT:L,q=[],h=[];if(b-a>4){const X={p:T.r.p,c,h:T.r.h||null},ad=v=>{const g=swAt(X,v);q.push([g.x,g.z]);h.push(g.h)};ad(a);for(let i=0;i<c.length;i++)if(c[i]>a+.3&&c[i]<b-.3){q.push(T.r.p[i]);h.push(T.r.h?T.r.h[i]:0)}ad(b);T.r.q=q;T.r.qh=T.r.h?h:null}}
 for(const s of J){const a=s.P(s.toe,0),f=s.P(s.uf,0),g=s.P(s.toe+3,0);s.s=ptN(t,a[0],a[2]);s.sf=ptN(t,f[0],f[2]);const o=offS(t,[a[0],a[2]]);s.po=o[1];t.SW.push(s)}CTX.SW=t.SW}
const SWM=()=>SWM.m??=new THREE.MeshLambertMaterial({color:0x8d8a86});
function swBlade(s,rev){ // 曲尖軌：定位時離基本軌 11 cm，反位時密貼
 const V=[],I=[],n=11;for(let i=0;i<=n;i++){const u=s.toe+SWT*i/n,k=i/n,w=.008+.026*Math.min(1,k*1.4),o=Math.max(s.off(u)-SWG+(rev?0:.115*(1-k)),-SWG+.036+w),y=-.012*(1-k);for(const[a,b]of[[o-w,y],[o+w,y],[o+w+.012,-.15],[o-w-.012,-.15]])V.push(...s.P(u,a,b));if(i<n)for(const[a,b]of[[0,1],[1,2],[3,0]])I.push(i*4+a,i*4+b,i*4+4+a,i*4+b,i*4+4+b,i*4+4+a,i*4+a,i*4+4+a,i*4+b,i*4+b,i*4+4+a,i*4+4+b)}
 // 同一根拉桿帶動兩側尖軌。直尖軌在反位時退讓，保留輪緣槽。
 if(!brOn&&s.s>=499200&&s.s<580800){
   for(let i=0;i<=n;i++){
     const f=i/n,w=.008+.026*Math.min(1,f*1.4),o=SWG-.035-w-(rev?.115*(1-f):0),j=V.length/3;
     for(const [v,y] of [[o-w,-.01*(1-f)],[o+w,-.01*(1-f)],[o+w+.01,-.15],[o-w-.01,-.15]])V.push(...s.P(s.toe+SWT*f,v,y));
     if(i<n)for(const [a,b] of [[0,1],[1,2],[3,0]])I.push(j+a,j+b,j+4+a,j+4+b,j+4+a,j+b,j+4+a,j+b,j+a,j+b,j+4+a,j+4+b);
   }
 }
 const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setIndex(I);g.computeVertexNormals();return g}
function*swDraw(t){let n=0;const rl=(s,a,b,fo,y=0,w=.034,st=1.5)=>{const P=[],H=[];for(let u=a;;u=Math.min(b,u+st)){const q=s.P(u,fo(u),0);P.push([q[0],q[2]]);H.push(q[1]);if(u>=b)break}if(P.length<2)return;ribbon('rail',P,H,y,-w,w,[1,1]);const c=[.19,.14,.11];ribbon('col',P,H,y-.004,-w,-w-.014,[1,1],c,n=>[-n[0],0,-n[1]],-.17);ribbon('col',P,H,y-.004,w,w+.014,[1,1],c,n=>[n[0],0,n[1]],-.17)};
 for(const s of t.SW){const main=!!s.Q.k,g=SWG,uf=s.uf,ue=Math.min(uf+9,s.room||1e9),c0=s.P(s.toe,0),st=s.P(s.toe+.8,0),yaw=(()=>{const q=swAt(s.Q,s.v0+s.f*(s.toe+10));return Math.atan2(-q.dx,-q.dz*-1)})();
  // 底：蓋掉原本貼圖的枕木，再鋪一根根的長岔枕
  const bm="ballast",bc=t.s[0]>=283000?[1.07,.95,.84]:W1;for(let u=s.toe-.6;u<ue;u+=2.4){const v=Math.min(ue,u+2.4),a=s.P(u,-1.56,-.162),b=s.P(u,s.off(u)+1.56,-.162),c=s.P(v,s.off(v)+1.56,-.162),d=s.P(v,-1.56,-.162);quad(bl(bm,a[0],a[2]),a,b,c,d,[a[0]/2.6,a[2]/2.6,b[0]/2.6,b[2]/2.6,c[0]/2.6,c[2]/2.6,d[0]/2.6,d[2]/2.6],[0,1,0],bc)}
  for(let u=s.toe-.3,i=0;u<ue;u+=.6,i++){const o1=s.off(u)+1.24,a=s.P(u,-1.22),b=s.P(u,o1),x=(a[0]+b[0])/2,z=(a[2]+b[2])/2,L=Math.hypot(b[0]-a[0],b[2]-a[2]),y=Math.atan2(-(b[2]-a[2]),b[0]-a[0]),v=.92+(i*37%9)*.02,k=s.ug?[.15*v,.148*v,.14*v]:main?[.6*v,.585*v,.54*v]:[.3*v,.255*v,.21*v];box(s.ug?'col':'conc',x,a[1]-.2,z,L,.075,s.ug?.2:.235,y,k,3)}
  // 基本軌（分岔側那支跟著彎出去）
  rl(s,s.toe,s.toe+SWT,u=>s.off(u)+g);
  // 尖軌：正線的兩個位置都做，實際照進路切換
  if(main||(!brOn&&s.s>=499200&&s.s<580800)){s.mN=new THREE.Mesh(swBlade(s,0),SWM());s.mR=new THREE.Mesh(swBlade(s,1),SWM());s.mR.visible=false;for(const m of[s.mN,s.mR]){m.castShadow=false;add(m)}}else rl(s,s.toe,s.toe+SWT,u=>Math.max(s.off(u)-g+.115*(1-(u-s.toe)/SWT),-g+.055),-.004,.02);
  for(const d of[.35,1.1,2.3]){const a=s.P(s.toe+d,-g+.1,-.1),b=s.P(s.toe+d,g-.04,-.1);bar('steel',a,b,.035,[.1,.1,.105])}
  // 轍叉：心軌、翼軌、間隔槽
  {const X=u=>s.off(u)-g,W_=[],nose=u=>Math.max(0,X(u)-g);for(let u=uf-1.5;u<uf+2;u+=.5){const v=u+.5,lo=q=>Math.min(g,X(q))-.13,hi=q=>Math.max(g,X(q))+.13,a=s.P(u,lo(u),-.03),b=s.P(u,hi(u),-.03),c=s.P(v,hi(v),-.03),d=s.P(v,lo(v),-.03);quad(bl('col',a[0],a[2]),a,b,c,d,[0,0,0,0,0,0,0,0],[0,1,0],[.13,.115,.105])}
   for(let u=uf+.12;u<uf+2;u+=.47){const v=Math.min(uf+2,u+.47),a=s.P(u,g-.02,.001),b=s.P(u,X(u)+.02,.001),c=s.P(v,X(v)+.02,.001),d=s.P(v,g-.02,.001);quad(bl('rail',a[0],a[2]),a,b,c,d,[0,0,1,0,1,1,0,1],[0,1,0])}
   const sm=(u,a,b)=>{const k=Math.max(0,Math.min(1,(u-(uf-1.1))/1.1));return a+(b-a)*k};rl(s,uf-1.1,uf+1.7,u=>sm(u,g,X(u)+.113)+Math.max(0,u-uf-1.2)*.07,.001,.03,.4);rl(s,uf-1.1,uf+1.7,u=>sm(u,X(u),g-.113)-Math.max(0,u-uf-1.2)*.07,.001,.03,.4)}
  // 護軌：轍叉對面兩支外軌的內側
  {const fl=u=>.113+Math.max(0,Math.abs(u-uf)-1.45)*.11;rl(s,uf-1.95,uf+1.95,u=>-g+fl(u),.012,.028,.45);rl(s,uf-1.95,uf+1.95,u=>s.off(u)+g-fl(u),.012,.028,.45);for(const o of[u=>-g+.06,u=>s.off(u)+g-.06])for(let u=uf-1.2;u<=uf+1.3;u+=.6){const a=s.P(u,o(u)-.03,-.09),b=s.P(u,o(u)+.03,-.09);bar('col',a,b,.05,[.14,.11,.09])}}
  // 岔前、岔後接頭（地下段長焊，不畫魚尾鈑）
  if(!s.ug)for(const[u,o]of[[s.toe-1.4,-g],[s.toe-1.4,g],[uf+2.9,-g],[uf+2.9,g],[uf+2.9,s.off(uf+2.9)-g],[uf+2.9,s.off(uf+2.9)+g]])for(const e of[-.05,.05]){const a=s.P(u-.28,o+e,-.075),b=s.P(u+.28,o+e,-.075);bar('col',a,b,.045,[.2,.15,.12])}
  // 轉轍機：放在不分岔那一側，太擠就放另一側
  {let o=-1.62,p=s.P(s.toe+.55,o);const busy=(q)=>altNear(q[0],q[2],t)<1.2||t.R.some(r=>r!=s.T.r&&r!=s.Q.r&&r.p.some(a=>(a[0]-q[0])**2+(a[1]-q[2])**2<1.9))||[t.S1.p,t.N1.p].some((l,i)=>s.Q.k!='SN'[i]&&l.some(a=>(a[0]-q[0])**2+(a[1]-q[2])**2<1.7));if(busy(p)){o=1.66;p=s.P(s.toe+.55,o)}if(!busy(p)&&!(t.plat.some(q=>inside(q.p,p[0],p[2])))){const q=swAt(s.Q,s.v0+s.f*(s.toe+.55)),y=Math.atan2(-q.dx,q.dz),w=o<0?-1:1,b=p[1]-.3,k=[.05,.053,.057],Y_=pointCase217(s)||(s.ug?[.4,.28,.05]:[.78,.5,.08]),yw=Math.atan2(-q.dx,-q.dz);
    box('col',p[0],b,p[2],.44,.27,1.25,yw,k);for(const d of[-.36,.2]){const m=s.P(s.toe+.55+d,o);box('col',m[0],b+.27,m[2],.42,.055,d<0?.46:.62,yw,Y_)}
    for(const[d,yy,wd]of[[.3,-.1,.05],[.75,-.12,.03],[1.0,-.12,.03]])bar('steel',s.P(s.toe+d,o-w*.2,yy),s.P(s.toe+d,-w*-0+(o<0?-g+.1:g-.05),yy),wd,[.1,.1,.105]);
    const j=s.P(s.toe+1.7,o+w*.05);box('col',j[0],b,j[2],.07,.36,.07,0,k);box('col',j[0],b+.34,j[2],.22,.17,.26,yw,Y_)}}
  if(++n%3==0)yield}}
// 尖軌方向：照自己車的進路（還沒開通就維持定位）；整列過完回定位
let swN=0;function swTick(k,T,len,wait,state){
 const Sx=S_of(k,T);
 if(!brOn&&Sx>=498900&&Sx<581100&&state)return switches217(k,T,len,wait,state);
 if(++swN%20)return;for(const t of TILES.values()){if(t.state!='on'||!t.SW)continue;for(const s of t.SW){if(!s.mN||Math.abs(s.s-Sx)>900)continue;const Tf=T_of(k,s.sf+s.f*3),Tt=T_of(k,s.s),a=at(k,Tf),so=sideAt(Tf)||0,px=a.gx+a.nx*so-t.o[0],pz=a.gz+a.nz*so-t.o[1],A=s.P(s.uf+3,0),B=s.P(s.uf+3,s.off(s.uf+3)),da=(A[0]-px)**2+(A[2]-pz)**2,db=(B[0]-px)**2+(B[2]-pz)**2,far=Math.max(Tf,Tt)<T-len,r=db<da&&db<.8&&!far&&!(wait&&Math.min(Tf,Tt)>T);s.mN.visible=!r;s.mR.visible=r;s.rv=r}}}
// 車頭附近會壓到的岔尖、轍叉（給聲音用）：[T, 0 岔尖／1 轍叉, 是否拐股]
function swHits(k,T0,T1){const o=[];for(const t of TILES.values()){if(t.state!='on'||!t.SW)continue;for(const s of t.SW){if(!s.Q.k)continue;const a=T_of(k,s.s),b=T_of(k,s.sf);if(Math.max(a,b)<T0-2||Math.min(a,b)>T1+2)continue;const Q=at(k,a),so=sideAt(a)||0,P=gat(s.Q.k,T_of(s.Q.k,s.s));if((Q.gx+Q.nx*so-P.gx)**2+(Q.gz+Q.nz*so-P.gz)**2>1.7)continue;if(a>T0&&a<=T1)o.push([a,0,!!s.rv]);if(b>T0&&b<=T1)o.push([b,1,!!s.rv])}}return o}
Object.assign(W3,{swTick,swHits,prepareSide:sideOf,ugAt:T=>westKey?westBore(S_of(st.k,T)):HhS(S_of(st.k,T))<-5});
