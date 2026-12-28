// ===== 單線區間聯鎖：一段單線同一時間只准一邊的車進去 =====
// 以前只有「停在站上」才會等對向車，通過站沒有擋；早通、晚點時，照時刻表自己跑的對向車就會在單線跟玩家碰頭。
// 現在：我進單線前要先拿到進路，拿不到＝前方號誌紅燈、ATP 壓速度停車等；我拿到或人在單線裡，對向車就停在另一頭等（它的時刻往後順延）
const SGK={m:null,L:[]};
function sgSec(){if(!r3Ln()||!W3.ok||!R3.map)return [];if(SGK.m===R3.map&&SGK.s===STOPS)return SGK.L;const M=R3.map,P=x=>M.t2p(W3.tOf(x)),L=[];
  for(const[a,c]of SG3){const z0=P(R3.k==='S'?a:c),z1=P(R3.k==='S'?c:a);if(!(z1>z0+50)||z1<0||z0>ROUTE_LEN)continue;let lo=null,hi=null;for(const s of STOPS){if(s.pos<=z0+60)lo=s;if(!hi&&s.pos>=z1-60)hi=s;}
    const near=lo&&z0-lo.pos<700,hn=hi&&hi.pos-z1<1200;L.push({z0,z1,lo:near?lo:null,hi:hn?hi:null,hp:near?Math.min(lo.pos+45,z0-15):z0-25,hz:z1+30});}
  SGK.m=R3.map;SGK.s=STOPS;return SGK.L=L.sort((a,b)=>a.z0-b.z0);}
// 這班對向車有沒有整段走過這個單線
const sgUse=(R,s)=>R.A[0].z>=s.z1-40&&R.A[R.A.length-1].z<=s.z0+40;
const sgDone=(R,s)=>{const q=rtAt(R,G.clock);return !q||q[0]+R.len<=s.z0+5;};
// 我照時刻表什麼時候到 z（停靠站用表定，中間照里程內插）
function sgSched(z){let a=null,b=null;for(const e of G.sched){if(e.st.dep)continue;const t0=e.arr??e.dep,t1=e.dep??e.arr;if(e.st.pos<=z)a=[e.st.pos,t1];else if(!b){b=[e.st.pos,t0];}}if(!a)return b?b[1]:G.clock;if(!b)return a[1]+(z-a[0])/20;return a[1]+(b[1]-a[1])*(z-a[0])/(b[0]-a[0]);}
function sgStep(h){const S=sgSec();if(!S.length||!RT.L.length){G.sg=null;return;}
  const g=G.sg||(G.sg={own:-1,wait:null,t:0,ord:new Map}),p=G.pos,tail=p-G.T.len,now=G.clock;
  g.occ=-1;for(let i=0;i<S.length;i++)if(p>S[i].hp+2&&tail<S[i].z1){g.occ=i;break;}
  if(g.own>=0&&(tail>=S[g.own].z1||p<S[g.own].hp-9000))g.own=-1;if(g.occ>=0)g.own=g.occ;
  // 對向車：快到進不去的單線就減速停在外面，停多久時刻就順延多久
  for(const R of RT.L){if(R.skip)continue;const q=rtAt(R,now);if(!q){continue;}const d=q[0]-p;if(d<-3000||d>26000)continue;let go=1e9;
    for(let i=0;i<S.length;i++){const s=S[i],e=q[0]-s.hz;if(e<-1||e>2600||!sgUse(R,s))continue;let no=g.own===i;
      if(!no&&p<s.hp){const o=sgOrd(R,s,g);if(o>0){const at=G.doors&&G.atIdx>=0?G.sched.find(x=>x.st.i===G.atIdx):null,eta=now+Math.max(0,s.hp-p)/20+(at&&isFinite(G.dwellEnd)?Math.max(0,G.dwellEnd-now):0);if(s.hp-p<12000&&eta<now+e/Math.max(8,q[1])+240)no=true;}}
      if(no)go=Math.min(go,e);}
    // 前面有同一方向（對我來說是對向）的車停著等：保持距離
    for(const Q of RT.L){if(Q===R||Q.skip||!(Q.wt>0))continue;const u=rtAt(Q,now);if(!u)continue;const e=q[0]-(u[0]+Q.len)-120;if(e>-60&&e<2600)go=Math.min(go,Math.max(0,e));}
    const v=q[1],al=go>1e8?1:v>.3?Math.min(1,Math.sqrt(2*.55*Math.max(0,go-1))/v):go<3?0:1,r0=R.rt??1;let r=al<r0?al:Math.min(al,r0+h*.4/Math.max(4,v));R.wt=go<30&&r<.02?1:0;if(v<=.3&&go<3)r=0;R.rt=r;R.dl=(R.dl||0)+h*(1-r);}
  // 我：接近單線（或停在前一站準備開）要進路
  g.wait=null;g.lim=999;const at=G.atIdx>=0&&G.doors?G.sched.find(e=>e.st.i===G.atIdx):null;
  for(let i=0;i<S.length;i++){const s=S[i],e=s.hp-p;if(e<-2)continue;if(e>3500)break;if(g.own===i)continue;if(g.own>=0&&g.own!==i&&g.occ<0)continue;
    const b=sgBlock(s,g,e);if(!b){if(at?(!G.itl||G.itl.ph>=1)&&now>G.dwellEnd-45:e<2600){g.own=i;if(g.red===i){g.red=-1;if(!at)msg('號誌開通','單線淨空，可以進入','#9be7a1',4);}}continue;}
    g.wait={R:b,s,i,e};if(!at){g.lim=Math.max(e>14?9:0,Math.sqrt(2*.5*Math.max(0,e-12))*3.6);G.lateOK=(G.lateOK||0)+(Math.abs(G.v)<.3?h:0);}
    if(g.red!==i){g.red=i;if(!at)msg('前方號誌險阻','單線有對向 '+b.nm+' '+b.no+' 次，在'+(s.lo?s.lo.n+'站':'號誌機')+'前停車等會車','#ffb74d',7);}break;}
  // 冒進
  if(g.wait&&!at&&g.wait.e<1.5&&G.v>.2){G.v=0;G.notch=-9;updateLever();if(!g.hit){g.hit=1;G.score-=100;G.atpN=(G.atpN||0)+1;msg('冒進號誌！','ATP 緊急制動，等對向車通過　−100','#ff3b30',5);sfx('atp');}}else if(!g.wait)g.hit=0;}
// 照時刻表誰先進這段單線：>0＝我先、<0＝對向先（兩種排法裡等待總時間比較少的那個）
function sgOrd(R,s,g){const k=R.no+'|'+Math.round(s.z0);let o=g.ord.get(k);if(o!=null)return o;const d=R.dl||0,a=R.adv||0;R.dl=0;let ti=rtWhen(R,s.hz),to=rtWhen(R,s.z0-R.len);R.dl=d;if(ti==null||to==null){g.ord.set(k,1);return 1;}
  const m0=sgSched(s.hp),m1=sgSched(s.z1)+G.T.len/20,w=Math.round((m0-ti)/86400)*86400;ti+=w;to+=w;o=Math.max(0,m1-ti)<=Math.max(0,to-m0)?1:-1;g.ord.set(k,o);return o;}
// 擋住我的對向車（沒有＝可以進）
function sgBlock(s,g,e){const now=G.clock,at=G.doors&&isFinite(G.dwellEnd)?Math.max(0,G.dwellEnd-now):0,t0=now+at+Math.max(0,e)/22,t1=t0+(s.z1-s.hp+G.T.len)/18+25;let b=null;
  for(const R of RT.L){if(R.skip||!sgUse(R,s))continue;const q=rtAt(R,now);if(!q)continue;const z=q[0];if(z+R.len<=s.z0+5||z>s.hz+16000)continue;
    if(z<s.hz-3){b=R;break;}   // 已經在單線裡
    if(sgOrd(R,s,g)>0)continue;const ti=rtWhen(R,s.hz);if(ti==null)continue;const w=Math.round((now-ti)/86400)*86400;if(ti+w>t1+40)continue;if(!b)b=R;}
  return b;}
// 開局、接續時：對向車如果剛好排在我已經佔用的單線裡，退回去另一頭等
function sgInit(){G.sg=null;G.lateOK=0;for(const R of RT.L){R.dl=0;R.rt=1;R.wt=0;R.skip=0;}const S=sgSec(),p=G.pos,tl=p-G.T.len;for(const s of S){if(!(p>s.hp+2&&tl<s.z1))continue;for(const R of RT.L){if(!sgUse(R,s))continue;const q=rtAt(R,G.clock);if(q&&q[0]<s.hz&&q[0]+R.len>s.z0){const t=rtWhen(R,s.hz+3);if(t==null)R.skip=1;else{const w=Math.round((G.clock-t)/86400)*86400;R.dl+=Math.max(0,G.clock-(t+w));}}}}}
