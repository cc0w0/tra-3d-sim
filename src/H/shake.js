// ===== 駕駛室晃動（使用者 2026-12-26：每次在開都沒有晃動，超級假） =====
// 車體當成彈簧阻尼：軌道不整依「位置」給輸入（同一段路每次晃法一樣）、速度越快越明顯；接頭、岔尖、轍叉給一下敲擊；走拐股時依實際橫移的曲率算離心力，車體往外側甩再回正；加減速時車頭微抬／微沉
const SH={x:[0,0],y:[0,0],r:[0,0],p:[0,0],w:[0,0],b:[0,0],t:0,v:0,a:0,o:{x:0,y:0,r:0,p:0,w:0,b:0}};
function shkOn(){const e=document.getElementById('chkShk');return !e||e.checked;}
function r3Shake(){const now=performance.now()/1000,dt=Math.min(.06,Math.max(0,now-(SH.t||now)));SH.t=now;const O=SH.o;if(!G||!shkOn()){for(const k in O)O[k]=0;return O;}
  if(G.paused||!dt)return O;
  const v=Math.abs(G.v),u=Math.min(1,v/30),s=G.pos,T=r3T(),dir=G.v<0?-1:1,am=(.22+.78*u)*Math.min(1,v/2),ug=W3.ugAt&&W3.ugAt(T),q=am*(ug?.6:1)*(G.T.de||G.T.diesel?1.15:1);
  SH.a+=(clamp((v-SH.v)/dt,-2.5,2.5)-SH.a)*Math.min(1,dt*3);SH.v=v;
  const S=W3.side?z=>W3.side(z):()=>0,ay=clamp((S(T+5)-2*S(T)+S(T-5))/25,-.012,.012)*v*v;
  const n1=Math.sin(s/4.1)+.7*Math.sin(s/7.3+1.3)+.45*Math.sin(s/2.35+.6),n2=Math.sin(s/4.9+2.1)+.7*Math.sin(s/3.05)+.6*Math.sin(s/8.3+.4),n3=Math.sin(s/5.6+.9)+.7*Math.sin(s/3.3+2.7)+.4*Math.sin(s/9.7),n4=Math.sin(s/6.4+1.7)+.6*Math.sin(s/3.7+.2);
  const tg={x:.0055*n2*q-ay*.03,y:.0032*n1*q,r:.0017*n3*q+ay*.02,p:.00085*Math.cos(s/4.1+.4)*q+SH.a*.0022,w:.0011*n4*q-ay*.004,b:0},W={x:6.6,y:8.2,r:5.6,p:9.4,w:7.2,b:58},Z={x:.17,y:.2,r:.16,p:.22,w:.2,b:.13};
  // 敲擊：接頭（25 m 一個）、岔尖與轍叉（每一軸壓過去各一下）
  if(G.shJ){G.shJ=0;SH.b[1]+=.085*u;SH.y[1]-=.012*u;}
  if(G.shK&&G.shK.length){for(const[,k,vol,rv]of G.shK){const f=vol*Math.min(1,.25+v/22),g=((SH.n=(SH.n||0)+1)%2?1:-1);SH.b[1]+=(k?.34:.17)*f*g;SH.y[1]-=(k?.04:.018)*f;SH.x[1]+=(k?.045:.03)*f*g*(rv?1.7:1);SH.r[1]+=(k?.016:.01)*f*g*(rv?1.7:1);}G.shK.length=0;}
  const n=Math.ceil(dt/.004),h=dt/n;for(const k in tg){const c=SH[k],w=W[k],z=2*Z[k]*w;for(let i=0;i<n;i++){c[1]+=(w*w*(tg[k]-c[0])-z*c[1])*h;c[0]+=c[1]*h;}}
  const K_=1.7,lim=(x,m)=>m*Math.tanh(x*K_/m);O.x=lim(SH.x[0],.085);O.y=lim(SH.y[0],.045);O.r=lim(SH.r[0],.035);O.p=lim(SH.p[0],.012);O.w=lim(SH.w[0],.014);
  // 引擎怠速抖動（柴油車）＋輪軌細震
  const hum=(G.T.de||G.T.diesel?.00022:.00006)+.00022*u;O.b=lim(SH.b[0]+hum*.6*(Math.sin(now*71)+Math.sin(now*47+1)),.006);return O;}
