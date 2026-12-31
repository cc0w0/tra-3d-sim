const h9=c=>c.h||0;
// ===== 第 3 批（保安、仁德、中洲、大湖、路竹）：照路程影片重做的雨棚、天橋、站房 =====
// 雨棚分段：[站, 起, 迄, o 下限, o 上限, 型式, 參數]；y=雨棚底中心、up=邊緣翹起、fc 收邊、un 底面、tp 頂面
const PH={
 保安:[[151424,151462,1,10,'gull',{y:4.35,up:.75,fc:[.7,.71,.68],un:[.34,.33,.31],pc:[.62,.59,.54],ev:3,foot:1}],[151462,151498,1,10,'flat',{y:4.15,up:.12,th:.2,fc:[.66,.68,.66],un:[.3,.29,.28],pc:[.6,.57,.52],ev:3}],[151498,151582,1,10,'gull',{y:4.35,up:.75,fc:[.7,.71,.68],un:[.34,.33,.31],pc:[.62,.59,.54],ev:3,foot:1,step:1}],
  [151420,151524,-14,-4,'flat',{y:4.05,up:.1,th:.24,fc:[.68,.7,.67],un:[.3,.29,.28],pc:[.6,.6,.57],ev:2,o1:-1.6}],[151446,151606,13,24,'flat',{y:3.95,up:.05,th:.34,fc:[.3,.47,.4],un:[.27,.27,.26],pc:[.45,.46,.45],ev:2}]],
 仁德:[[152764,152872,-8,-1,'flat',{y:4.2,up:.28,th:.28,fc:[.74,.62,.4],un:[.43,.37,.3],bm:[.2,.2,.19],pc:[.27,.42,.56],w:.42,ev:3,beam:[.25,.4,.54]}],[152764,152872,5,16,'flat',{y:4.2,up:.28,th:.28,fc:[.74,.62,.4],un:[.43,.37,.3],bm:[.2,.2,.19],pc:[.27,.42,.56],w:.42,ev:3,beam:[.25,.4,.54]}]],
 中洲:[[155318,155494,-8,-1,'flat',{y:4.15,up:.22,th:.3,fc:[.47,.43,.39],un:[.42,.4,.38],bm:[.18,.17,.16],pc:[.66,.66,.69],c2:[.08,.13,.32],round:.31,ev:3}],[155290,155494,4,13,'flat',{y:4.15,up:.22,th:.3,fc:[.47,.43,.39],un:[.42,.4,.38],bm:[.18,.17,.16],pc:[.66,.66,.69],c2:[.08,.13,.32],round:.31,ev:3}],[155346,155474,19,27,'flat',{y:4.15,up:.15,th:.3,fc:[.5,.52,.54],un:[.36,.36,.36],pc:[.66,.68,.7],c2:[.1,.24,.5],ev:3}]],
 大湖:[[158216,158254,1,8,'flat',{y:3.95,up:0,th:.5,fc:[.6,.52,.45],un:[.5,.4,.33],pc:[.62,.56,.5],w:.34,two:.9,ev:2}],[158254,158284,1,8,'flat',{y:4.6,up:.25,th:.3,fc:[.16,.165,.18],un:[.12,.12,.13],pc:[.66,.66,.64],w:.4,ev:3}],[158284,158318,1,8,'flat',{y:3.95,up:0,th:.5,fc:[.66,.62,.56],rib:1,un:[.5,.41,.35],pc:[.64,.6,.55],w:.4,two:.9,ev:2}],[158182,158322,13,22,'flat',{y:4,up:.05,th:.4,fc:[.4,.42,.4],un:[.27,.28,.27],pc:[.5,.5,.48],ev:3}]],
 路竹:[[161230,161262,1,8,'flat',{y:4,up:0,th:.55,fc:[.33,.31,.28],un:[.42,.37,.32],pc:[.6,.55,.47],w:.36,two:.9,ev:2}],[161262,161308,1,8,'tilt',{y:4.15,up:.7,th:.2,fc:[.42,.39,.35],un:[.36,.33,.29],pc:[.62,.57,.48],w:.3,ev:3,foot:1}],[161206,161272,-14,-5,'gable',{y:4.9,up:-.85,th:.2,fc:[.33,.3,.26],un:[.38,.33,.26],pc:[.5,.44,.34],w:.28,two:1.6,ev:2,foot:1}]]};
const phAt=(n,S,o)=>{const L=PH[n];if(!L)return null;for(const e of L)if(S>=e[0]&&S<e[1]&&o>e[2]&&o<e[3])return e;return null};
function*photoCan(t,c,s,sq,{P,Y,mid,yaw,Q4,lft,mat}){const a=c.c,m=a.length;
 for(let i=0;i<m-1;i++){const p=a[i],q=a[i+1],S=(sq[i]+sq[i+1])/2,op=mid(p),oq=mid(q),E=phAt(s.n,S,op);const x=p[0]+p[2]*op,z=p[1]+p[3]*op,W=p[5]-p[4];
  if(i%6==3&&W>2.2){const b=P(p,op+(E?0:(lft?-1:1)*W*.2),PY);bench(b[0],b[1],b[2],yaw(p)+(lft?0:Math.PI))}
  if(!E||W<2.2)continue;const K=E[5],st_=K.step?((i/5|0)%2)*.42:0,y0=K.y+st_,th=K.th||.14,l=r=>r[4]+(K.ed||.25),h=r=>r[5]-.25,first=!phAt(s.n,(sq[i-1]+sq[i])/2,op)||i==0,last=!phAt(s.n,(sq[i+1]+(sq[i+2]??1e9))/2,op);
  // 斷面：由左緣到右緣的點 [o, 底面高]
  const sec=r=>{const A=l(r),B=h(r),M=(A+B)/2;if(E[4]=='arch'){const R=[];for(let e=0;e<=6;e++)R.push([A+(B-A)*e/6,y0+K.up*Math.sin(Math.PI*e/6)]);return R}if(E[4]=='gable')return[[A,y0],[M,y0+K.up],[B,y0]];if(E[4]=='tile')return[[A,y0+.34],[A+(M-A)*.3,y0],[M,y0+K.up],[B-(B-M)*.3,y0],[B,y0+.34]];return E[4]=='tilt'?[[A,y0+(lft?0:K.up)],[B,y0+(lft?K.up:0)]]:[[A,y0+K.up],[M,y0],[B,y0+K.up]]},A=sec(p),B=sec(q);
  for(let k=0;k<A.length-1;k++){Q4(K.um||'corr',P(p,A[k][0],A[k][1]),P(p,A[k+1][0],A[k+1][1]),P(q,B[k+1][0],B[k+1][1]),P(q,B[k][0],B[k][1]),[0,-1,0],K.un);Q4(th>.4?'conc':'corr',P(p,A[k][0],A[k][1]+th),P(p,A[k+1][0],A[k+1][1]+th),P(q,B[k+1][0],B[k+1][1]+th),P(q,B[k][0],B[k][1]+th),[0,1,0],K.tp||[.5,.5,.48]);
   for(const[u,f,on]of[[p,A,first||K.step&&i%5==0],[q,B,last||K.step&&i%5==4]])if(on)Q4('col',P(u,f[k][0],f[k][1]),P(u,f[k+1][0],f[k+1][1]),P(u,f[k+1][0],f[k+1][1]+th+.02),P(u,f[k][0],f[k][1]+th+.02),null,K.fc);
   if(K.bm&&i%2==0){const v=P(p,A[k][0],A[k][1]-.05),w=P(p,A[k+1][0],A[k+1][1]-.05);bar('col',v,w,.16,K.bm)}}
  for(const[k,g]of[[0,-1],[A.length-1,1]]){Q4('col',P(p,A[k][0],A[k][1]-.06),P(q,B[k][0],B[k][1]-.06),P(q,B[k][0],B[k][1]+th+.03),P(p,A[k][0],A[k][1]+th+.03),[p[2]*g,0,p[3]*g],K.fc);if(K.rib){for(let e=0;e<8;e++){const u=e/8,X=[P(p,A[k][0]+g*.02,A[k][1]),P(q,B[k][0]+g*.02,B[k][1])],v=[0,1,2].map(j=>X[0][j]+(X[1][j]-X[0][j])*u);box('col',v[0],v[1]-.04,v[2],.05,th+.08,.1,yaw(p),[.42,.38,.34])}}}
  if(K.beam)bar('col',P(p,op,y0-.2),P(q,oq,y0-.2),.34,K.beam);
  if(i%K.ev==0)for(const d of K.two?[-K.two,K.two]:[0]){const v=P(p,op+d,0),w=K.w||.3,top=K.yb?3.25:y0+(K.two&&K.up?K.up*.5:0)-(K.beam?.1:0);if(K.foot)box('conc',v[0],v[1]+PY,v[2],w+.34,.42,w+.34,yaw(p),[.45,.44,.41],2);
    if(K.tri){cylz('col',v[0],v[2],v[1]+PY,v[1]+PY+.6,K.round,K.round,[.03,.22,.15],12);cylz('col',v[0],v[2],v[1]+PY+.6,v[1]+PY+1.55,K.round,K.round,[.66,.46,.12],12);cylz('col',v[0],v[2],v[1]+PY+1.55,v[1]+top,K.round,K.round,K.pc,12)}else if(K.round){cylz('col',v[0],v[2],v[1]+PY,v[1]+PY+.95,K.round,K.round,K.c2||K.pc,12);cylz('col',v[0],v[2],v[1]+PY+.95,v[1]+top,K.round,K.round,K.pc,12)}else{box('col',v[0],v[1]+PY,v[2],w,.95,w,yaw(p),K.c2||K.pc);box('col',v[0],v[1]+PY+.95,v[2],w,top-PY-.95,w,yaw(p),K.pc)}
    if(K.nm&&i%(K.ev*2)==0)for(const f of[1,-1])plane(pane('pl19'+K.nm,56,132,(c,w,h)=>{c.fillStyle='#f5f6f4';c.fillRect(0,0,w,h);[...K.nm].forEach((x,i)=>tx_(c,x,w/2,h*(.3+i*.4),44,'#17191b',800))}),.34,.8,v[0]+p[3]*(w/2+.02)*f,v[1]+PY+1.9,v[2]-p[2]*(w/2+.02)*f,Math.atan2(p[3]*f,-p[2]*f));
    if(K.tr){for(let z=0;z<6;z++){const u=z/6,v=(z+1)/6,o=x=>l(p)+(h(p)-l(p))*x,Y0=3.55,Y1=x=>y0+K.up*(lft?x:1-x)-.1;bar('col',P(p,o(u),Y0),P(p,o(v),Y0),.12,K.tr);bar('col',P(p,o(z%2?u:v),Y0),P(p,o(z%2?v:u),Y1(z%2?v:u)),.1,K.tr)}}
    if(K.yb){const c=K.pt||K.pc,Yb=o=>{const d=(o-l(p))/(h(p)-l(p));return E[4]=='tilt'?y0+K.up*(lft?d:1-d):y0+K.up*Math.abs(d*2-1)};for(const g of[-1,1]){const e=op+((g<0?l(p):h(p))-op)*.72;let q0=P(p,op+g*.02,3.15);for(let z=1;z<=5;z++){const u=z/5,o=op+(e-op)*u*u*.55+(e-op)*u*.45,v=P(p,o,3.15+(Yb(e)-.1-3.15)*Math.pow(Math.sin(u*1.5708),.85));bar('col',q0,v,.17,c);q0=v}}bar('col',P(p,l(p)+.1,Yb(l(p))-.08),P(p,h(p)-.1,Yb(h(p))-.08),.1,K.bm||c)}
    if(E[4]=='gull')for(const g of[-1,1]){const e=g<0?l(p):h(p);bar('col',P(p,op,3.25),P(p,op+(e-op)*.62,y0+K.up*.62-.04),.13,K.pc);bar('col',P(p,op,y0-.03),P(p,op+(e-op)*.95,y0+K.up*.95-.03),.09,K.pc)}
    if(E[4]=='tilt')bar('col',P(p,l(p),y0+(lft?0:K.up)-.06),P(p,h(p),y0+(lft?K.up:0)-.06),.14,K.pc)}
  if(i%15==6&&S<294000){const v=P(p,op,0),w=P(q,oq,0);nbPut(s.n,(v[0]+w[0])/2,(v[2]+w[2])/2,h9(c),p[2],p[3],y0)}
  if(i%4==0)yield}
 yield*fenceP(t,s,a,sq,{P,lft});
 // 露天段：站名牌、復古或一般路燈
 for(const j of[4,m-5]){const p=a[j];if(!p||sq[j]>294000||phAt(s.n,sq[j],mid(p)))continue;const o=mid(p),x=p[0]+p[2]*o,z=p[1]+p[3]*o;nbPut(s.n,x,z,h9(c),p[2],p[3])}
 for(let i=2;i<m-2;i+=6){const p=a[i],o=mid(p)+(lft?-.8:.8);if(phAt(s.n,sq[i],mid(p))||sq[i]>256000)continue;const v=P(p,o,PY),old=s.n=='仁德',k=old?[.05,.16,.12]:[.58,.6,.61];
    stationRoof.lamp(t,[v[0],c.h,v[2]],v[1]+(old?3.32:3.8),.46,dy=>{
      const height=(old?2.9:3.7)+dy;
      box('col',v[0],v[1],v[2],.1,height,.1,0,k);
      if(old)box('col',v[0],v[1]+height,v[2],.34,.42,.34,0,[.12,.24,.2]);
      else box('lamp',v[0],v[1]+height,v[2],.9,.1,.22,yaw(p),[.62,.63,.62]);
    });
  }
  yield;
}
// 天橋：底、腰、窗、頂分層；兩端塔
function brg(t,K){const{s0,s1,o0,o1,y0,yw,y1,c}=K,wc=K.wc||[.1,.12,.13];lbox(t,'col',s0,s1,o0,o1,y0-.35,y0,K.cb||[c[0]*.7,c[1]*.7,c[2]*.7]);lbox(t,K.m||'corr',s0,s1,o0,o1,y0,yw[0],c,3);lbox(t,'col',s0+.05,s1-.05,o0,o1,yw[0],yw[1],wc);lbox(t,K.m||'corr',s0,s1,o0,o1,yw[1],y1,c,3);lbox(t,K.m||'corr',s0-.35,s1+.35,o0-.3,o1+.3,y1,y1+.22,K.rf||[.5,.5,.48],3);
 const n=K.gap||2.6,f=K.solid||.35;for(let o=o0;o<o1;o+=n)lbox(t,'col',s0-.02,s1+.02,o,Math.min(o1,o+n*f),yw[0],yw[1],c);if(K.truss)for(const s of[s0-.05,s1+.05]){for(let o=o0,i=0;o<o1-1;o+=2.4,i++){const A=LF(t,s,o,i%2?yw[0]:y0),B=LF(t,s,Math.min(o1,o+2.4),i%2?y0:yw[0]);bar('col',A.slice(0,3),B.slice(0,3),.14,K.truss)}for(const y of[y0,yw[0]])bar('col',LF(t,s,o0,y).slice(0,3),LF(t,s,o1,y).slice(0,3),.2,K.truss)}
 for(const[o,w,h,g]of K.tw||[]){const a=s0-.3,b=s1+.3;lbox(t,K.m||'corr',a,b,o-w/2,o+w/2,PY,h,K.tc||c,3);if(g){const y=h,A=LF(t,a-.5,o-w/2-.4,y-.1),B=LF(t,a-.5,o,y+1),C=LF(t,a-.5,o+w/2+.4,y-.1),D=LF(t,b+.5,o-w/2-.4,y-.1),E=LF(t,b+.5,o,y+1),F=LF(t,b+.5,o+w/2+.4,y-.1),q=v=>v.slice(0,3);for(const f of[1,-1]){quad(bl('corr',A[0],A[2]),q(A),q(B),q(E),q(D),[0,0,1,0,1,2,0,2],[0,f,0],g);quad(bl('corr',A[0],A[2]),q(C),q(B),q(E),q(F),[0,0,1,0,1,2,0,2],[0,f,0],g);quad(bl('col',A[0],A[2]),q(A),q(B),q(C),q(C),[0,0,.5,1,1,0,1,0],null,K.tc||c)}}else lbox(t,'col',a-.3,b+.3,o-w/2-.3,o+w/2+.3,h,h+.2,[.42,.42,.4])}}
// 有屋頂的樓梯：lo 低端里程、hi 高端里程
function roofStair(t,lo,hi,o,w,yt,c,rf,cl=1){stair(t,lo,hi,o,w,PY,yt,{pn:c,sg:1});const P=(s,o,y)=>LF(t,s,o,y).slice(0,3),q=gat('S',lo),n=5;for(let i=0;i<n;i++){const f=u=>[lo+(hi-lo)*u,PY+(yt-PY)*u],[a,ya]=f(i/n),[b,yb]=f((i+1)/n),e=w/2+.18;
  for(const g of[1,-1]){quad(bl('corr',P(a,o,0)[0],P(a,o,0)[2]),P(a,o-e,ya+2.55),P(a,o+e,ya+2.55),P(b,o+e,yb+2.55),P(b,o-e,yb+2.55),[0,0,1,0,1,1,0,1],[0,g,0],rf);if(cl)for(const k of[-1,1])quad(bl('corr',P(a,o,0)[0],P(a,o,0)[2]),P(a,o+k*(w/2+.06),ya+(i?.6:.6)),P(b,o+k*(w/2+.06),yb+.6),P(b,o+k*(w/2+.06),yb+2.5),P(a,o+k*(w/2+.06),ya+2.5),[0,0,1,0,1,1,0,1],[q.nx*k*g,0,q.nz*k*g],c)}}}
const palm3=(x,z,h)=>{for(const a of[.3,1.87])card(x,GY-.1,z,Math.cos(a),Math.sin(a),h*.72,h,'P',0,1,[.95,.95,.9])};
const silo=(t,s,o,r,h,c,cap)=>{const p=LF(t,s,o);cylz('conc',p[0],p[2],GY,h,r,r,c,16);cylz('col',p[0],p[2],h,h+(cap||.5),r,cap?r*.25:r,[c[0]*.8,c[1]*.8,c[2]*.8],16)};
const gablB=(t,s0,s1,o0,o1,h,r,wc,rc,m='corr')=>{lbox(t,m,s0,s1,o0,o1,GY,GY+h,wc,3);const om=(o0+o1)/2,y=GY+h,V=(s,o,y)=>LF(t,s,o,y).slice(0,3),A=V(s0-.4,o0-.5,y),B=V(s0-.4,om,y+r),C=V(s1+.4,om,y+r),D=V(s1+.4,o0-.5,y),E=V(s0-.4,o1+.5,y),F=V(s1+.4,o1+.5,y),n=(s1-s0)/3;for(const g of[1,-1])for(const[a,b,c,d]of[[A,B,C,D],[E,B,C,F]])quad(bl('corr',A[0],A[2]),a,b,c,d,[0,0,0,2,n,2,n,0],[0,g,0],rc);for(const[a,b,c]of[[A,B,E],[D,C,F]])for(const g of[1])quad(bl('col',A[0],A[2]),a,b,c,c,[0,0,.5,.5,1,0,1,0],null,wc)};
// 被重做的建物範圍：[s0,s1,o0,o1]，OSM 原本的方塊不畫
const PCUT=[[152740,152975,-33,-8],[151398,151450,23,42],[155255,155345,-40,-13],[155560,155660,-42,-9],[160985,161118,-42,-14],[158200,158330,22,40]];
function cutB(t,p){if(t.s[1]<151300||t.s[0]>161500&&t.s[1]<199000)return false;let r=false;const[s,o]=offS(t,p);for(const c of PCUT)if(s>c[0]&&s<c[1]&&o>c[2]&&o<c[3])r=true;return r}
function*photoExtra(t){const I=s=>s>=t.s[0]&&s<t.s[1],lo=c=>[c[0]*.8,c[1]*.8,c[2]*.8];
 if(I(151478)){const g=[.4,.45,.43];brg(t,{s0:151476,s1:151480,o0:-10.5,o1:20,y0:5.75,yw:[6.9,7.5],y1:8.5,c:g,wc:[.1,.13,.14],gap:3.4,solid:.72,tw:[[-10.5,2.8,10.6],[5.2,2.4,10.2],[19.4,2.6,10.4]]});for(const o of[-8,7.1])roofStair(t,151462,151476.2,o,o<0?2:1.5,5.75,g,[.52,.53,.5]);yield;
  // 站房：黑灰瓦歇山平房，屋頂立體字「保安車站」
  gablB(t,151402,151438,25.5,33,3.5,2.3,[.5,.49,.45],[.1,.1,.11],'conc');lbox(t,'col',151402,151438,24,25.6,GY+3.1,GY+3.3,[.12,.12,.13]);['保','安','車','站'].forEach((ch,i)=>{const p=LF(t,151411+i*5.2,23.9),m=pane('ba'+ch,72,72,(c,w,h)=>{c.fillStyle='#f3f4f3';c.fillRect(0,0,w,h);tx_(c,ch,w/2,h/2+2,54,'#1d3f8f')});for(const f of[1,-1])plane(m,.95,.95,p[0],GY+4,p[2],Math.atan2(-p[3].nx,-p[3].nz)+(f<0?Math.PI:0))});
  // 南端堆放的舊鋼軌
  for(const o of[-7.6,3.6])for(let i=0;i<5;i++){const a=LF(t,151605+i*1.5,o+i*.16,GY+.1),b=LF(t,151640+i*2,o+i*.16,GY+.1);bar('col',a.slice(0,3),b.slice(0,3),.13,[.22,.12,.07])}yield}
 if(I(152812)){const b=[.2,.34,.45],y=[.72,.61,.4],no=nOff(152812);brg(t,{s0:152810,s1:152814,o0:-8.5,o1:no+11,y0:5.7,yw:[6.8,8.1],y1:8.35,c:[.24,.38,.48],cb:b,wc:[.08,.2,.21],gap:1.7,solid:.2,truss:[.3,.46,.58],rf:y});lbox(t,'corr',152809.4,152814.6,-9,no+11.4,8.55,8.95,y,3);roofStair(t,152796.5,152810.2,no+7,2.1,5.7,y,y);roofStair(t,152796.5,152810.2,-5.6,1.6,5.7,[.4,.42,.42],[.5,.5,.48]);yield;
  // 左邊：廠房、圓筒槽、紅磚圍牆、椰子樹
  gablB(t,152845,152935,-62,-34,9,3.5,[.62,.63,.62],[.6,.61,.6]);silo(t,152838,-31,3.2,17,[.5,.5,.49]);lbox(t,'conc',152800,152990,-27.6,-27.2,GY,GY+2.1,[.42,.17,.12]);lbox(t,'conc',152800,152990,-27.65,-27.15,GY+2.1,GY+2.5,[.7,.7,.68]);for(let i=0;i<11;i++){const p=LF(t,152858+i*13+(i*7%5),-15.5-(i%3)*.8);if(t.O&&t.O(p[0],p[2]))continue;palm3(p[0],p[2],8.5+(i*37%30)/10)}yield}
 if(I(155350)){const g=[.36,.33,.3],no=nOff(155350);brg(t,{s0:155347.6,s1:155352.4,o0:-24.5,o1:25,y0:5.7,yw:[7.1,7.75],y1:9,c:g,wc:[.09,.1,.11],gap:2.4,solid:.42,cb:[.2,.19,.18],rf:[.55,.52,.47],tw:[[-4.6,2.4,10.1,[.5,.47,.42]],[no+4.4,2.6,10.1,[.5,.47,.42]],[24.6,2.6,10,[.5,.47,.42]]]});roofStair(t,155366,155352.2,no+4.4,2.2,5.7,[.4,.38,.34],[.42,.39,.36]);roofStair(t,155366,155352.2,-4.4,2,5.7,[.4,.38,.34],[.42,.39,.36]);yield;
  // 北端左側：磚紅色廠房；南端左側：藍灰鐵皮屋、米白圓筒倉（有圓形標誌）
  for(let i=0;i<3;i++)gablB(t,155262+i*27,155288+i*27,-38,-19,6.2+i%2,3.4,[.34,.15,.12],[.3,.29,.28],'conc');const em=pane('emb',128,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#a9483c';c.lineWidth=7;c.beginPath();c.arc(64,64,52,0,7);c.stroke();c.beginPath();c.arc(64,64,30,.4,5.2);c.stroke();c.beginPath();c.moveTo(40,64);c.lineTo(88,64);c.stroke()});em.transparent=true;
  for(let i=0;i<8;i++){silo(t,155592+i*8.3,-22,4,21,[.74,.71,.61]);if(i%2==0){const p=LF(t,155592+i*8.3-1.2,-17.92);plane(em,3.4,3.4,p[0],14.5,p[2],Math.atan2(p[3].nx-p[3].dx*.25,p[3].nz-p[3].dz*.25))}}lbox(t,'col',155586,155652,-24,-20,21.4,23.2,[.4,.42,.43]);gablB(t,155566,155610,-17,-10.5,6.8,1.6,[.36,.47,.55],[.42,.52,.58]);lbox(t,'corr',155610,155655,-13.5,-13.2,GY,GY+3.2,[.38,.47,.53],3);yield}
 if(I(158268)){const g=[.6,.62,.62],a=3.9,b=16.6;brg(t,{s0:158265.6,s1:158270.4,o0:a,o1:b+3,y0:5.95,yw:[7.3,8.2],y1:8.75,c:g,wc:[.03,.33,.34],gap:2.5,solid:.09,cb:[.45,.46,.46],tw:[[a,3.1,11.2,[.13,.13,.14]],[b+3,3.1,11.2,[.13,.13,.14]]]});for(const o of[a,b+3])for(const s of[158265.2,158270.8]){const p=LF(t,s,o);box('col',p[0],7.2,p[2],2.2,1.2,.06,YAW(p[3]),[.04,.34,.35])}
  const run=pane('run',256,64,(c,w,h)=>{c.fillStyle='#e8e9e7';c.fillRect(0,0,w,h);c.strokeStyle='#33363a';c.lineWidth=6;c.lineCap='round';for(let i=0;i<3;i++){const x=46+i*82,y=30;c.beginPath();c.arc(x+18,y-14,5,0,7);c.stroke();c.beginPath();c.moveTo(x+14,y-6);c.lineTo(x-6,y+8);c.lineTo(x-24,y+4);c.moveTo(x-6,y+8);c.lineTo(x+4,y+20);c.moveTo(x+12,y-4);c.lineTo(x+30,y+2);c.moveTo(x+10,y-4);c.lineTo(x-10,y-8);c.stroke()}});for(const[s,f]of[[158265.5,-1],[158270.5,1]]){const p=LF(t,s,(a+b+3)/2);plane(run,9,1.2,p[0],6.62,p[2],Math.atan2(p[3].dx*f,p[3].dz*f))}
  stair(t,158284,158270.6,a+.1,1.8,PY,5.95,{sg:-1});yield;
  // 站房：屋頂立體字；北端右側廢料筒槽與高煙囪
  lbox(t,'conc',158205,158262,23,33,GY,GY+4.6,[.56,.56,.54]);const nm=pane('dahu',768,96,(c,w,h)=>{c.clearRect(0,0,w,h);tx_(c,'大湖車站',210,50,74,'#1f3f86');tx_(c,'Dahu Station',540,52,50,'#1f3f86',700)});nm.transparent=true;{const p=LF(t,158236,23.4);for(const f of[1])plane(nm,14,1.75,p[0],GY+5.6,p[2],Math.atan2(-p[3].nx,-p[3].nz))}
  for(let i=0;i<5;i++)silo(t,158172+i*4.4,37,2,5.6,[.27,.16,.1]);for(const[s,o,h]of[[158180,44,24],[158194,46,24],[158166,42,11]]){const p=LF(t,s,o);cylz('col',p[0],p[2],GY,h,.42,.36,[.12,.09,.08],10)}yield}
 if(I(161277)){const g=[.6,.61,.55];brg(t,{s0:161274.6,s1:161279.4,o0:-11,o1:22.5,y0:5.75,yw:[7,7.9],y1:8.9,c:g,wc:[.09,.11,.13],gap:3.1,solid:.5,rf:[.66,.66,.6],tw:[[-9.4,2.6,PY+.1],[4,2.4,10.5],[-11,2.4,10.3]]});for(const o of[-7.9,5])roofStair(t,161260.5,161274.8,o,o<0?2:1.7,5.75,[.66,.65,.56],[.68,.68,.6]);lbox(t,'corr',161281,161284,-11.5,-8.6,PY,7.6,[.66,.65,.56],3);yield;
  // 島式月台北端雨棚「路竹」二字
  {const m=pane('luz',256,64,(c,w,h)=>{c.clearRect(0,0,w,h);tx_(c,'路',44,34,48,'#d8d2c4');tx_(c,'竹',212,34,48,'#d8d2c4')});m.transparent=true;const p=LF(t,161229.5,3.9);plane(m,3.6,.6,p[0],4.27,p[2],Math.atan2(-p[3].dx,-p[3].dz))}
  // 左月台上散放的粉色塊；北邊青綠色筒倉、米黃廠房
  for(let i=0;i<9;i++){const p=LF(t,161090+i*13,-9.5+(i%2?1.6:-1.4));box('conc',p[0],PY,p[2],1.1,.42,.6,YAW(p[3]),[.72,.5,.43],2)}
  for(let i=0;i<7;i++)silo(t,160996+i*7.6,-25,3.9,20,[.27,.5,.42]);lbox(t,'col',160990,161046,-27,-23,20.4,21.8,[.3,.45,.4]);for(let s=160985;s<161060;s+=2.4)lbox(t,'col',s,s+1.2,-16.1,-15.9,GY,GY+1.1,[.55,.14,.1]);lbox(t,'col',160985,161060,-16.08,-15.92,GY+.1,GY+1,[.7,.69,.66]);gablB(t,161066,161112,-32,-15.5,10.5,2.5,[.66,.6,.42],[.5,.48,.4]);lbox(t,'conc',161066,161112,-15.5,-15.35,GY,GY+4.4,[.55,.54,.5]);for(let s=161069;s<161110;s+=5.6)lbox(t,'col',s,s+3.8,-15.36,-15.28,GY+2.6,GY+3.6,[.1,.11,.11]);
  // 南端左：照明塔
  {const p=LF(t,161372,-19);cylz('col',p[0],p[2],GY,11,.22,.16,[.3,.3,.3],8);cylz('col',p[0],p[2],9.4,9.6,1.7,1.7,[.5,.52,.52],14);for(const e of[-.7,.7])box('col',p[0]+e,11,p[2],.7,.6,.4,0,[.55,.57,.57])}yield}}
