// ===== 單線區間聯鎖：一段單線同一時間只准一邊的車進去 =====
// 以前只有「停在站上」才會等對向車，通過站沒有擋；早通、晚點時，照時刻表自己跑的對向車就會在單線跟玩家碰頭。
// 現在：我進單線前要先拿到進路，拿不到＝前方號誌紅燈、ATP 壓速度停車等；我拿到或人在單線裡，對向車就停在另一頭等（它的時刻往後順延）
const SGK={m:null,L:[]};
function sgSec(){if(!r3Ln()||!W3.ok||!R3.map)return [];if(SGK.m===R3.map&&SGK.s===STOPS)return SGK.L;const M=R3.map,P=x=>M.t2p(W3.tOf(x)),L=[];
  for(const[a,c]of SG3){const z0=P(R3.k==='S'?a:c),z1=P(R3.k==='S'?c:a);if(!(z1>z0+50)||z1<0||z0>ROUTE_LEN)continue;let lo=null,hi=null;for(const s of STOPS){if(s.pos<=z0+60)lo=s;if(!hi&&s.pos>=z1-60)hi=s;}
    const near=lo&&z0-lo.pos<700,hn=hi&&hi.pos-z1<1200;// 單線兩端是交會站時，停車等的位置和「出清」都算到兩股拉開的地方
    // 兩股真的拉開 3.5 公尺的地方（道岔口裡面停車會被對向車擦到）：從單線盡頭往站裡找
    const far=(z,d)=>{for(let u=0;u<=700;u+=4)if(Math.abs(W3.nOff(W3.sOf(M.p2t(z+d*u))))>=3.5)return z+d*u;return z+d*15;},f0=far(z0,-1),f1=far(z1,1);
    const la=loops3().find(l=>Math.abs(l.zh-z0)<30),lb=loops3().find(l=>Math.abs(l.zl-z1)<30);let hp=near?Math.min(Math.max(lo.pos+8,Math.min(lo.pos+45,z0-15)),Math.max(lo.pos+8,f0-5)):Math.min(z0-25,f0-5);if(la)hp=Math.min(hp,la.c1-5);
    L.push({z0,z1,lo:near?lo:null,hi:hn?hi:null,hp,hz:lb?Math.max(z1+30,lb.c0+5):Math.max(z1+30,f1+5),ze:la?la.c1:Math.min(z0+5,f0),cz:lb?lb.c0:Math.max(z1,f1)});}
  // 林邊兩方向的停靠車在北端渡線到西副正線岔出處共用西正線。
  // 以兩端道岔外側為界，只在兩班都停靠時互鎖。
  const lb=STOPS.find(st=>st.n==='林邊');
  if(lb){
    const rev=R3.k==='N',z0=P(rev?240510:239600),z1=P(rev?239600:240510);
    L.push({z0,z1,lo:rev?lb:null,hi:rev?null:lb,hp:z0-12,hz:z1+12,ze:z0,cz:z1,lb:true});
  }
  SGK.m=R3.map;SGK.s=STOPS;return SGK.L=L.sort((a,b)=>a.z0-b.z0);}
// 單線中間的交會站：兩個方向共用同一股正線，會車時一列走正線、一列走待避股（c），第三列走另一側那股（x）。
// 以前對向車一律畫在正線上，在這些站會車就跟玩家同一股迎面對穿（使用者回報：關山 4516、富里 408、4521 次）
const LOOPN=['瀧溪','鹿野','瑞源','關山','海端','池上','富里','東竹','富源','志學','吉安'],LPK={m:null,L:[]};
const loopKey=(n,f,x)=>(x?'X':sideK(n)[0])+f+'|'+n;
function loops3(){if(!r3Ln()||!W3.ok||!R3.map)return [];if(LPK.m===R3.map&&LPK.s===STOPS)return LPK.L;const M=R3.map,P=x=>M.t2p(W3.tOf(x)),L=[];
  for(let i=0;i<SG3.length-1;i++){const b=SG3[i][1],c=SG3[i+1][0];if(c-b>1200||c-b<300)continue;const s=R3.DA.st.find(q=>{const m=(q.S[0]+q.S[1])/2;return m>b&&m<c;});if(!s||!LOOPN.includes(s.n))continue;const V=(window.R3SIDE||{})[loopKey(s.n,'f')],st=STOPS.find(q=>q.n===s.n);if(!V||!st)continue;
    // 待避股離正線 3.5 公尺以上的範圍：整列要停在這裡面，兩股才不會互相壓到
    const w=[];V[1].forEach((v,j)=>{if(Math.abs(v)>=350)w.push(V[0]+j*4);});if(!w.length)continue;const z=[P(b),P(c)],q=[P(w[0]),P(w[w.length-1])];
    const X=R3SIDE['Xf|'+s.n],xf=[];
    // 富源第三股中段只有約 3.3 m。用兩端實際拉開處判斷列車是否出清。
    if(X)X[1].forEach((v,j)=>{if(Math.abs(v)>=320)xf.push(P(X[0]+j*4));});
    // 進、出站都只用各股共同拉開的區間，避免車尾停在第三股的道岔上。
    const c0=Math.max(Math.min(...q),xf.length?Math.min(...xf):-Infinity);
    const c1=Math.min(Math.max(...q),xf.length?Math.max(...xf):Infinity);
    L.push({n:s.n,st,zl:Math.min(...z),zh:Math.max(...z),c0,c1,x:!!xf.length});}
  LPK.m=R3.map;LPK.s=STOPS;return LPK.L=L;}
// 對向車在交會站走哪一股：'m' 正線、'c' 待避股、'x' 第三股。先到先選，選定就不換
const loopMine=l=>G.sidings.some(q=>q.p===l.st.pos);
// 玩家要追越的同向車已經停在側線。選股時也要看表定到開，不能等它進入繪圖範圍才讓道。
function waitsForUs(R,q){
  // 始發、終到、表定比本車早走的列車，都不是在這裡讓本車追越的車。
  if(!q.s||q.d-q.a<150||!canTai(q.st)||q===R.A[0]||q===R.A[R.A.length-1])return false;
  const t=sgSched(q.st.pos);
  return t>=q.a-15&&t<q.d;
}
function loopHeld(l,a,b){
  return canTai(l.st)&&RT.F.some(r=>r.ty!=='freight'&&r.A.some(q=>
    q.st===l.st&&q.a-15<=b&&q.d>a&&waitsForUs(r,q)));
}
function loopPath(R,l,g){
  const k=R.no+'|'+l.n,prior=g.path.get(k);if(prior)return prior.w;
  const used=new Set;
  for(const v of g.path.values())if(v.l===l&&v.R!==R&&!v.R.skip){
    const u=rtAt(v.R,G.clock);
    if(u&&u[0]+v.R.len>l.zl&&u[0]<l.zh+2600)used.add(v.w);
  }
  const first=loopMine(l)?'m':'c';
  if(l.x){
    // 正線保留給追越車，待避股保留給被追越的車。兩種情形都能同時在第三股會車。
    if(first==='m'&&(G.ovt?.p===l.st.pos||G.sched.some(e=>e.st.i===l.st.i&&e.taihi)))used.add('m');
    if(first==='c'&&(G.wt?.n===l.n||loopHeld(l,G.clock,Math.max(G.clock,sgSched(l.st.pos)))))used.add('c');
  }
  const w=!used.has(first)?first:l.x&&!used.has('x')?'x':null;
  // 兩股站不能把第二列對向車排到已停車的那股（富里 324、4540）。留在進站端等出清。
  if(w)g.path.set(k,{w,R,l});
  return w;
}
// 追越車也要等下一段單線淨空。對向車在第三股時，以第三股的車尾出清點為準。
function passLimit(O,head,v,h){
  if(!O.go||!G.sg)return 1;
  const l=loops3().find(q=>q.st.pos===O.p);
  if(!l)return 1;
  const s=sgSec().find(q=>Math.abs(q.z0-l.zh)<30);
  if(!s||head>s.hp+2||head<s.hp-2600)return 1;
  let speed=Infinity;
  for(const R of RT.L){
    if(R.skip||!sgUse(R,s))continue;
    const q=rtAt(R,G.clock);if(!q||q[0]>=s.hz-3)continue;
    if(q[0]+R.len>s.ze)speed=Math.sqrt(1.1*Math.max(0,s.hp-head-1));
  }
  return Math.min(1,speed/Math.max(.3,v),(O.rate??1)+h*.4/Math.max(4,v));
}
// 月台只貼著側線、正線是通過線的站：停車一律走側線那股（月台與股道橫距取自圖資，test/berthcheck.py 可以重查）
const BERTH={'Tr|板橋':1,'Tf|海端':1,'Tr|海端':1,'Tr|永樂':1,'Wr|新市':1,'Wf|二水':1},berthKey=(R,z)=>{if(!r3Ln())return null;for(const k in BERTH){const[d,n]=k.split('|'),me=sideK(n);if(me[0]!==d[0]||me[1]===d[1]||!(window.R3SIDE||{})[k])continue;const s=STOPS.find(q=>q.n===n);if(s&&Math.abs(z-s.pos)<800&&R.A.some(a=>a.s&&a.st&&a.st.n===n)&&!loops3().some(l=>l.n===n))return k;}return null;};
// 畫對向車用：車身有一截在交會站裡，就給那股的橫移表
function loopDraw(R,z){
  if(CUR.id==='south'||CUR.id==='south~r'){
    if(Math.abs(W3.sOf(R3.map.p2t(z))-240500)<1500){
      const stop=R?.A.some(a=>a.s&&a.st?.n==='林邊');
      // 兩車都通過時也必須分股，不能同時走第一月台旁那股。
      if(R3.k==='S')return stop?'Wr|林邊':G.sched.some(e=>e.st.n==='林邊')?'Wp|林邊':null;
      return stop||G.sidings.some(q=>q.nm==='Wp|林邊')?'Wf|林邊':null;
    }
  }
  const bk=R&&berthKey(R,z);if(bk)return bk;const g=G.sg;if(!g||!g.path||!R)return null;for(const l of loops3()){if(z>l.zh+30||z+R.len<l.zl-30)continue;const w=loopPath(R,l,g);if(!w||w==='m')return null;return w==='x'?(R3.k==='S'?'~':'')+loopKey(l.n,'f',1):loopKey(l.n,R3.k==='S'?'r':'f');}return null;}
// 這班對向車有沒有整段走過這個單線
const sgUse=(R,s)=>R.A[0].z>=s.z1-40&&R.A[R.A.length-1].z<=s.z0+40&&
  (!s.lb||G.sched.some(e=>e.st.n==='林邊')&&R.A.some(a=>a.s&&a.st?.n==='林邊'));
const sgDone=(R,s)=>{const q=rtAt(R,G.clock);return !q||q[0]+R.len<=s.ze;};
// 我照時刻表什麼時候到 z（停靠站用表定，中間照里程內插）
function sgSched(z){let a=null,b=null;for(const e of G.sched){if(e.st.dep)continue;const t0=e.arr??e.dep,t1=e.dep??e.arr;if(e.st.pos<=z)a=[e.st.pos,t1];else if(!b){b=[e.st.pos,t0];}}if(!a)return b?b[1]:G.clock;if(!b)return a[1]+(z-a[0])/20;return a[1]+(b[1]-a[1])*(z-a[0])/(b[0]-a[0]);}
function sgStep(h){const S=sgSec();if(!S.length||!RT.L.length){G.sg=null;return;}
  const g=G.sg||(G.sg={own:-1,wait:null,t:0,ord:new Map,path:new Map}),p=G.pos,tail=p-G.T.len,now=G.clock;
  g.occ=-1;for(let i=0;i<S.length;i++)if(p>(g.own===i?S[i].hp+2:Math.max(S[i].hp+2,S[i].z0-5))&&tail<S[i].cz){g.occ=i;break;}
  if(g.own>=0&&(tail>=S[g.own].cz||p<S[g.own].hp-9000))g.own=-1;if(g.occ>=0)g.own=g.occ;
  // 對向車：快到進不去的單線就減速停在外面，停多久時刻就順延多久
  for(const R of RT.L){if(R.skip)continue;const q=rtAt(R,now);if(!q){continue;}const d=q[0]-p;if(d<-3000||d>26000)continue;let go=1e9;
    for(let i=0;i<S.length;i++){const s=S[i],e=q[0]-s.hz;if(e<-1||e>2600||!sgUse(R,s))continue;let no=g.own===i||G.ovt?.go&&G.ovt.z+G.ovt.len>s.hp&&G.ovt.z<s.cz;
      if(!no&&p<s.hp){const o=sgOrd(R,s,g);if(o>0){const at=G.doors&&G.atIdx>=0?G.sched.find(x=>x.st.i===G.atIdx):null,eta=now+Math.max(0,s.hp-p)/20+(at&&isFinite(G.dwellEnd)?Math.max(0,G.dwellEnd-now):0);if(s.hp-p<12000&&eta<now+e/Math.max(8,q[1])+240)no=true;}}
      if(no)go=Math.min(go,e);}
    // 前面有同一方向（對我來說是對向）的車停著等：保持距離
    for(const Q of RT.L){if(Q===R||Q.skip||!(Q.wt>0))continue;const u=rtAt(Q,now);if(!u)continue;const e=q[0]-(u[0]+Q.len)-120;if(e>-60&&e<2600)go=Math.min(go,Math.max(0,e));}
    // 走拐股限 45，尾車出了拐股才加速
    let cap=1e9;if(d<6000&&d>-1500)for(const l of loops3()){
      const e=q[0]-l.zh;if(e>2600||q[0]+R.len<l.zl)continue;
      const path=loopPath(R,l,g);
      if(!path)go=Math.min(go,Math.max(0,e-120));
      if(path!=='m')cap=Math.min(cap,Math.sqrt(156.25+Math.max(0,e-8)));
    }
    const v=q[1],prev=cap<1e8?rtAt(R,now-h)?.[1]||0:0,al=Math.min(cap/Math.max(.3,v,prev),go>1e8?1:v>.3?Math.min(1,Math.sqrt(2*.55*Math.max(0,go-1))/v):go<3?0:1),r0=R.rt??1;let r=al<r0?al:Math.min(al,r0+h*.4/Math.max(4,v));R.wt=go<30&&r<.02?1:0;if(v<=.3&&go<3)r=0;R.rt=r;R.dl=(R.dl||0)+h*(1-r);}
  // 我：接近單線（或停在前一站準備開）要進路
  g.wait=null;g.lim=999;const at=G.atIdx>=0&&G.doors?G.sched.find(e=>e.st.i===G.atIdx):null;
  // 停在單線中間的站（瑞和、山里等）：這段已經是我的，不能佔著它等後面那段，會跟對向車互等到死；先開到下一個交會站再等
  for(let i=0;i<S.length;i++){const s=S[i],e=s.hp-p;if(e<-2&&(g.own===i||p>=s.z0-5))continue;/* 溜過停車點、還沒碰到單線：照樣是紅燈 */if(e>3500||at&&g.occ>=0&&i!==g.occ)break;if(g.own===i)continue;if(g.own>=0&&g.own!==i&&g.occ<0)continue;
    const b=sgBlock(s,g,e);if(!b){if(at?(!G.itl||G.itl.ph>=1)&&now>G.dwellEnd-45:e<2600){g.own=i;if(g.red===i){g.red=-1;if(!at)msg('號誌開通','單線淨空，可以進入','#9be7a1',4);}}continue;}
    g.wait={R:b,s,i,e};if(!at){g.lim=Math.max(e>14?9:0,Math.sqrt(2*.5*Math.max(0,e-12))*3.6);G.lateOK=(G.lateOK||0)+(Math.abs(G.v)<.3?h:0);}
    if(g.red!==i){g.red=i;if(!at)msg('前方號誌險阻','單線有對向 '+b.nm+' '+b.no+' 次，在'+(s.lo?s.lo.n+'站':'號誌機')+'前停車等會車','#ffb74d',7);}break;}
  // 冒進
  if(g.wait&&!at&&g.wait.e<1.5&&G.v>.2){G.v=0;G.notch=-9;updateLever();if(!g.hit){g.hit=1;G.score-=100;G.atpN=(G.atpN||0)+1;msg('冒進號誌！','ATP 緊急制動，等對向車通過　−100','#ff3b30',5);sfx('atp');}}else if(!g.wait)g.hit=0;}
// 照時刻表誰先進這段單線：>0＝我先、<0＝對向先（兩種排法裡等待總時間比較少的那個）
function sgOrd(R,s,g){const k=R.no+'|'+Math.round(s.z0);let o=g.ord.get(k);if(o!=null)return o;const d=R.dl||0,a=R.adv||0;R.dl=0;let ti=rtWhen(R,s.hz),to=rtWhen(R,s.ze-R.len);R.dl=d;if(ti==null||to==null){g.ord.set(k,1);return 1;}
  const m0=sgSched(s.hp),m1=sgSched(s.z1)+G.T.len/20,w=Math.round((m0-ti)/86400)*86400;ti+=w;to+=w;o=Math.max(0,m1-ti)<=Math.max(0,to-m0)?1:-1;g.ord.set(k,o);return o;}
// 擋住我的對向車（沒有＝可以進）
function sgBlock(s,g,e){const now=G.clock,at=G.doors&&isFinite(G.dwellEnd)?Math.max(0,G.dwellEnd-now):0,t0=now+at+Math.max(0,e)/22,t1=t0+(s.z1-s.hp+G.T.len)/18+25;let b=null;
  for(const R of RT.L){if(R.skip||!sgUse(R,s))continue;const q=rtAt(R,now);if(!q)continue;const z=q[0];if(z+R.len<=s.ze||z>s.hz+16000)continue;
    if(z<s.hz-3){b=R;break;}   // 已經在單線裡
    if(sgOrd(R,s,g)>0)continue;const ti=rtWhen(R,s.hz);if(ti==null)continue;const w=Math.round((now-ti)/86400)*86400;if(ti+w>t1+40)continue;if(!b)b=R;}
  return b;}
// 開局、接續時：對向車如果剛好排在我已經佔用的單線裡，退回去另一頭等
function sgInit(){G.sg=null;G.lateOK=0;for(const R of RT.L){R.dl=0;R.rt=1;R.wt=0;R.skip=0;}const S=sgSec(),p=G.pos,tl=p-G.T.len;for(const s of S){if(!(p>s.hp+2&&tl<s.cz))continue;for(const R of RT.L){if(!sgUse(R,s))continue;const q=rtAt(R,G.clock);if(q&&q[0]<s.hz&&q[0]+R.len>s.z0){const t=rtWhen(R,s.hz+3);if(t==null)R.skip=1;else{const w=Math.round((G.clock-t)/86400)*86400;R.dl+=Math.max(0,G.clock-(t+w));}}}}}
