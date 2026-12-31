// ===== EMU800 廁所外牆（2026-12-29 第三輪）=====
// 第 1、8 車（ED）：東西和位置照 ED892 第 8 車車端照（B，只看樣子）量，再用 w1（ED802）、w3（第 8 車）、使用者 n19 核對。
// 第 3、6 車（EP）：照 w4（小牌像「EP80x」，B）。w4 沒拍到的走道牆只做接縫和材質（未確認）。全部自己畫，破窗錘箱、告示、車長閥用 sgn8.js 的清楚版另外貼（hq）。
// 左邊（有男女燈）是廁所、右邊是電氣室：使用者 2026-12-30 說 3、6 車加電氣室，右邊這間是推論；兩間門都關著，電氣室沒有照片所以不寫字
// 第 1、8 車的無障礙廁所是真的一間：牆上開門洞、拉門可以滑開、裡面有地板牆面馬桶小便斗。東西的樣子照使用者的廁所照片，擺放位置和房間深度沒有照片（估的）
// 整面牆是一張「攤開」的圖：走道牆、圓弧轉角、面向車門的牆連在一起，u 往右、y 從地板往上，單位公尺
const WCH=2.15,wcC=(w,K,f)=>ctex(Math.round(w*K),Math.round(WCH*K),(c,W,H)=>{const ad=(a,b,y0,y1,k)=>R3AD.put(c,a*K,H-y1*K,(b-a)*K,(y1-y0)*K,k);const X=u=>u*K,Y=y=>H-y*K,R=(a,b,y0,y1,col,r=0,st,lw=.004)=>{c.beginPath();c.roundRect(X(a),Y(y1),(b-a)*K,(y1-y0)*K,r*K);if(col){c.fillStyle=col;c.fill()}if(st){c.strokeStyle=st;c.lineWidth=Math.max(1,lw*K);c.stroke()}},
  T=(s,x,y,z,col='#2a2d30',wt=700,mw)=>{c.fillStyle=col;c.font=wt+' '+z*K+'px '+LCF8;c.textAlign='center';c.textBaseline='middle';c.fillText(s,X(x),Y(y),mw&&mw*K)},ln=(P,col,l)=>{c.strokeStyle=col;c.lineWidth=l*K;c.lineCap=c.lineJoin='round';c.beginPath();P.forEach((v,i)=>i?c.lineTo(X(v[0]),Y(v[1])):c.moveTo(X(v[0]),Y(v[1])));c.stroke()},
  O=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(X(x),Y(y),r*K,0,7);c.fill()},lk=(x,y)=>{O(x,y,.017,'#8b8f90');O(x,y,.012,'#d2d5d5');O(x,y,.005,'#4a4d4f')},
  gr=(x0,x1,...q)=>{const g=c.createLinearGradient(X(x0),0,X(x1),0);q.forEach(([t,v])=>g.addColorStop(t,v));return g},gv=(y0,y1,...q)=>{const g=c.createLinearGradient(0,Y(y1),0,Y(y0));q.forEach(([t,v])=>g.addColorStop(t,v));return g},
  // 白牆底、天花板下的暗、不鏽鋼踢腳板；a～b 是圓弧轉角，轉角那一段比較亮再轉暗
  base=(a,b,dk=.05)=>{R(0,w,0,WCH,gv(0,WCH,[0,'#c6c9ca'],[.12,'#dcdedd'],[.6,'#e0e1de'],[1,'#c6c7c4']));R(a-.3,b+.25,0,WCH,gr(a-.3,b+.25,[0,'rgba(60,62,66,0)'],[.35,'rgba(60,62,66,.07)'],[.55,'rgba(255,255,255,.16)'],[.72,'rgba(60,62,66,.02)'],[1,'rgba(60,62,66,0)']));R(0,w,0,.115,gv(0,.115,[0,'#5f5c56'],[.25,'#8d8a83'],[.75,'#a5a29a'],[1,'#7b786f']));R(0,w,.112,.118,'rgba(40,40,38,.45)')},
  seam=(u,y0=.118,y1=WCH)=>{R(u-.002,u+.002,y0,y1,'#8f9496');R(u+.002,u+.004,y0,y1,'#f2f3f1')},
  lid=(a,b,y0,y1,r=.018)=>{R(a-.003,b+.003,y0-.004,y1+.003,'rgba(60,64,66,.5)',r);R(a,b,y0,y1,'#e1e3e2',r,'#8f9395',.003)},
  // 不鏽鋼框小方格，四角螺絲
  box=(x,y,s,h,b,pic)=>{R(x-s/2-.002,x+s/2+.002,y-h/2-.003,y+h/2+.002,'rgba(50,52,54,.4)',.008);R(x-s/2,x+s/2,y-h/2,y+h/2,b?'#dcdad3':'#a19d95',.008);R(x-s*.33,x+s*.33,y-h*.35,y+h*.35,'#17181a',.004);R(x-s*.33,x+s*.1,y,y+h*.35,'rgba(255,255,255,.05)');if(pic)pic(x,y);for(const i of[-1,1])for(const j of[-1,1])O(x+i*s*.42,y+j*h*.43,.004,'#e2e0da')},
  // 男女燈（沒有亮）
  mw=(x,y,s,f1='#5c5a55',f2='#5c5a55')=>{for(const[o,f,k]of[[-.23,f1,1],[.23,f2,0]]){const p=x+o*s;O(p,y+s*.36,s*.09,f);if(k){c.fillStyle=f;c.beginPath();c.moveTo(X(p),Y(y+s*.27));c.lineTo(X(p-s*.2),Y(y-s*.17));c.lineTo(X(p+s*.2),Y(y-s*.17));c.fill()}else R(p-s*.11,p+s*.11,y-s*.12,y+s*.24,f,s*.04);for(const e of[-.055,.055])ln([[p+e*s,y-s*.12],[p+e*s,y-s*.42]],f,s*.075)}},
  // 不鏽鋼拉門：四周黑縫，橫向的明暗是反光
  door=(a,b,top)=>{R(a-.03,b+.03,.02,top+.03,'#1b1c1e');R(a,b,.03,top,gv(.03,top,[0,'#8f8c85'],[.1,'#b9b6af'],[.2,'#a19e96'],[.34,'#8a8780'],[.46,'#b4b1a9'],[.6,'#8f8c85'],[.8,'#7f7c75'],[1,'#6a6761']));for(let i=0;i<46;i++)R(a,b,.05+(i*.7919)%1*(top-.08),.053+(i*.7919)%1*(top-.08),i%2?'rgba(255,255,255,.06)':'rgba(0,0,0,.05)')};
  f({ad,c,R,T,ln,O,lk,gr,gv,base,seam,lid,box,mw,door,X,Y})});
// 門邊由上到下：綠燈、兩格指示燈、開關門說明、開關門按鈕（n19、ED892）。單獨一張比較清楚的小圖
const wcCtl=()=>T8M.wcc??=new THREE.MeshBasicMaterial({transparent:true,map:ctex(mob?150:256,mob?1200:2048,(c,w,h)=>{const K=h/1.2,X=x=>w/2+x*K,Y=y=>h-(y-.82)*K,R=(a,b,y0,y1,f,r=0)=>{c.fillStyle=f;c.beginPath();c.roundRect(X(a),Y(y1),(b-a)*K,(y1-y0)*K,r*K);c.fill()},O=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(X(x),Y(y),r*K,0,7);c.fill()},T=(s,x,y,z,f='#2a2830',wt=700)=>{c.fillStyle=f;c.font=wt+' '+z*K+'px '+LCF8;c.textAlign='center';c.textBaseline='middle';c.fillText(s,X(x),Y(y))},ln=(P,f,l)=>{c.strokeStyle=f;c.lineWidth=l*K;c.lineCap=c.lineJoin='round';c.beginPath();P.forEach((v,i)=>i?c.lineTo(X(v[0]),Y(v[1])):c.moveTo(X(v[0]),Y(v[1])));c.stroke()},
  man=(x,y,s,f,k)=>{O(x,y+s*.42,s*.1,f);if(k){c.fillStyle=f;c.beginPath();c.moveTo(X(x),Y(y+s*.3));c.lineTo(X(x-s*.22),Y(y-s*.14));c.lineTo(X(x+s*.22),Y(y-s*.14));c.fill()}else R(x-s*.14,x+s*.14,y-s*.13,y+s*.29,f,s*.06);for(const e of[-.07,.07])ln([[x+e*s,y-s*.1],[x+e*s,y-s*.44]],f,s*.09)};
  c.clearRect(0,0,w,h);R(-.026,.026,1.875,1.945,'#55585a',.004);O(0,1.915,.012,'#0d3a22');O(0,1.915,.009,'#37f08c');O(-.002,1.918,.003,'#d8ffe8');
  for(const[y,a]of[[1.69,0],[1.45,1]]){R(-.065,.065,y-.074,y+.072,'rgba(50,50,48,.35)',.008);R(-.063,.063,y-.071,y+.071,'#a7a39b',.007);R(-.046,.046,y-.053,y+.053,'#17181a',.004);if(a)sgn8(c,X(-.044),Y(y+.05),.088*K,.1*K,440,500,k=>{fig8(k,118,58,384,'#6b6860',1);fig8(k,322,56,384,'#6b6860')});else{/* 沒亮：隱約看得到字，字看不清楚（像「停止使用」，未確認） */R(-.04,.034,y-.045,y+.016,'rgba(120,116,110,.12)',.006);O(-.03,y-.014,.007,'#060606')}for(const i of[-1,1])for(const j of[-1,1]){O(i*.055,y+j*.062,.0052,'#d8d6cf');O(i*.055,y+j*.062,.002,'#6d6a64')}}
  oc8(c,X(-.0365),Y(1.264),.073*K,.135*K);ob8(c,X(-.052),Y(1.122),.104*K,.18*K)})});
// 門上的標示：男女、尿布台、輪椅（n19、ED892）
const wcSign=(W,u,y,w,n=3)=>{const k=W.X(1)-W.X(0),h=w*.335;wc3p8(W.c,W.X(u-w/2),W.Y(y+h/2),w*(n<2?.34:1)*k,h*k,n)};
const WCK=()=>mob?300:470;
// ED：u 從車端算起。b＝走道牆長、r＝轉角半徑、tot＝總長
const wcED=(b,r,tot)=>T8M.wcED??=new THREE.MeshBasicMaterial({alphaTest:.5,map:wcC(tot,WCK(),W=>{const{R,T,O,ln,lk,base,seam,lid,box,door}=W,ar=r*Math.PI/2;base(b,b+ar);const d1=b-.28,d0=d1-.98,V=v=>tot-v;
  // 走道牆：車端兩片有小蓋的牆板、拉門（往車端滑開）、門邊窄牆板
  seam(d0-.03);seam(d1+.045);seam(d0-.62);R(d0-.03,d1+.045,1.875,1.88,'#8f9496');for(const x of[d0-.2,d0-.42]){lid(x-.06,x+.06,1.7,1.95,.012);O(x+.03,1.78,.006,'#7c8082')}
  R(d0-.03,d1+.03,0,1.88,'#1b1c1e');W.c.save();W.c.globalCompositeOperation='destination-out';R(d0,d1,0,1.85,'#000');W.c.restore();
  // 面向車門的牆：2×2 小方格、綠紅標示＋紅窗小門、維修蓋板（鎖點在左）
  for(const[x,y,q]of[[1.05,2.025,0],[.905,2.025,0],[1.05,1.885,0],[.905,1.885,1]])box(V(x),y,.128,.128,q);
  lid(V(.5),V(.045),.14,.755,.022);lk(V(.465),.69);lk(V(.465),.205)})});
// EP：w4 左邊那面（面向車頭的右側）。u 從側牆算起
const wcEPL=(a,r,tot)=>T8M.wcEL??=new THREE.MeshBasicMaterial({map:wcC(tot,WCK(),W=>{const{R,T,O,ln,lk,base,seam,lid,box,mw,door}=W,ar=r*Math.PI/2,s=a+ar;base(a,a+ar);seam(.03);R(.03,.5,1.7,1.704,'#8f9496');
  box(.7,1.98,.105,.115);box(.7,1.84,.105,.115,0,(x,y)=>mw(x,y,.06));box(.7,1.7,.105,.115);box(.575,1.68,.105,.115);
  lid(.475,.725,.785,1.16,.014);lk(.69,1.09);lk(.69,.84);
  // 走道這面 w4 只看得到側邊有一排跟 n19 一樣的燈和按鈕，門的樣子比照 ED（未確認）
  const d0=s+.28,d1=d0+.78;door(d0,d1,1.85);wcSign(W,d0+.17,1.45,.24,1);/* 一般廁所：只放男女那格，沒有輪椅；門上真的樣子未確認 */seam(d0-.045);seam(d1+.03);seam(d1+.62);R(d0-.045,d1+.03,1.875,1.88,'#8f9496');O(d0+.05,.87,.033,'#7a776f');O(d0+.05,.87,.028,'#cfccc4');O(d0+.05,.87,.016,'#8b8880')})});
// EP：w4 右邊那面（面向車頭的左側）。u 從車端算起
const wcEPR=(b,r,tot)=>T8M.wcER??=new THREE.MeshBasicMaterial({map:wcC(tot,WCK(),W=>{const{R,O,lk,gr,gv,base,seam,lid,door}=W,ar=r*Math.PI/2,V=v=>tot-v;base(b,b+ar);seam(V(.03));
  // 金屬框海報（裡面留白）、下面的蓋板
  R(V(.79),V(.34),1.09,1.78,gr(V(.79),V(.34),[0,'#c3bfae'],[.5,'#8f8b7c'],[1,'#b9b5a5']),.004);R(V(.768),V(.362),1.112,1.758,gv(1.1,1.76,[0,'#cfcfd6'],[1,'#dedee2']));W.ad(V(.768),V(.362),1.112,1.758,1);R(V(.768),V(.6),1.112,1.758,'rgba(255,255,255,.14)');lid(V(.54),V(.24),.45,.9,.014);lk(V(.5),.83);lk(V(.28),.83);
  // 走道這面＝電氣室（推論）：深色門、靠車端那邊有立式把手，關著。門寬是推的（未確認）
  const d1=b-.24,d0=d1-.75;door(d0,d1,1.85);seam(d0-.03);seam(d1+.045);seam(d0-.6);R(d0-.03,d1+.045,1.875,1.88,'#8f9496')})});
// 攤開的牆貼到「平面＋圓弧＋平面」上。P＝俯視的折線 [x,z]，u 往看的人右邊增加
const wcGeo=(P,F)=>{const p=[],u=[],I=[];let s=0;const S=[0];for(let i=1;i<P.length;i++)S.push(s+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));P.forEach(([x,z],i)=>{p.push(x,F,z,x,F+WCH,z);u.push(S[i]/s,0,S[i]/s,1);if(i){const k=i*2-2;I.push(k,k+2,k+3,k,k+3,k+1)}});const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(I);return g};
// 放進車廂：xi＝走道牆離中線，zf＝面向車門那面的 z，ze＝車端的 z，HW＝側牆
function wc8(o){const{ED,G,F,HW,zf,ze,tub,mbx}=o,hq=(k,x,y,w,h)=>{const m=hqG8(k,w,h);m.position.set(x,F+y,zf+.006);G.add(m)},n=mob?5:8,arc=(cx,cz,r,f)=>Array.from({length:n+1},(_,i)=>f(cx,cz,r,i/n*Math.PI/2)),R1=(cx,cz,r,t)=>[cx-r*Math.cos(t),cz+r*Math.sin(t)],L1=(cx,cz,r,t)=>[cx+r*Math.sin(t),cz+r*Math.cos(t)],len=zf-ze;
 const put=(P,m)=>G.add(new THREE.Mesh(wcGeo(P,F),m)),ctl=(x,z,e)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.15,1.2),wcCtl());m.position.set(x,F+1.42,z);m.rotation.y=e*Math.PI/2;G.add(m)},
  hnd=(x,z,e,y0=.96,y1=1.14)=>{const X=x+e*.05;tub([[x,F+y1,z],[X-e*.012,F+y1,z],[X,F+y1-.014,z],[X,F+y0+.014,z],[X-e*.012,F+y0,z],[x,F+y0,z]],.0095,mob?2:3)};
 // 弧線用折線近似，總長跟貼圖用同一個公式會差不到 1 公分
 if(ED){const xi=-.12,r=.22,b=len-r,a=HW-xi-r;put([[xi,ze],...arc(xi+r,zf-r,r,R1),[HW,zf]],wcED(b,r,b+r*Math.PI/2+a));hq('hl',HW-.612,1.42,.321,.367);ctl(xi-.004,ze+b-.13,-1);return wcRoom(o,xi,b)}
 const r=.12,xi=.47,a=HW-xi-r,b=len-r,tot=a+b+r*Math.PI/2;put([[-HW,zf],...arc(-xi-r,zf-r,r,L1),[-xi,ze]],wcEPL(a,r,tot));hq('ev',-HW+.405,1.874,.36,.292);hq('aw',-HW+.425,1.661,.195,.133);hq('hr',-HW+.563,1.4275,.321,.367);hq('ch',-HW+.6025,1.09,.036,.04);ctl(-xi+.004,zf-r-.13,1);hnd(-xi,zf-r-.34,1);put([[xi,ze],...arc(xi+r,zf-r,r,R1),[HW,zf]],wcEPR(b,r,tot));hnd(xi,ze+b-.24-.69,-1)}
// ----- 第 1、8 車無障礙廁所：拉門和裡面（門開著才畫） -----
const wcDoor=()=>T8M.wcDr??=new THREE.MeshBasicMaterial({map:wcC(1.08,WCK(),W=>{const{R,O,ln,door,gr}=W,d0=.05,d1=1.03;door(d0,d1,1.86);R(0,1.08,1.87,WCH,'#1b1c1e');wcSign(W,d1-.16,1.45,.24);R(d0,d1,.765,.772,'rgba(35,34,32,.6)');R(d0,d1,.757,.765,'rgba(255,255,255,.22)');O(d0+.02,.79,.024,'#4c4a46');O(d0+.02,.79,.017,'#c9c6bf');O(d1-.05,.87,.033,'#7a776f');O(d1-.05,.87,.028,'#cfccc4');O(d1-.05,.87,.016,'#8b8880');ln([[d1-.064,.883],[d1-.05,.89],[d1-.036,.883]],'#1f8a5a',.009)})});
// 裡面的圖（1024×1024）：馬桶上面、馬桶蓋、小便斗、牆上的東西
const wcAt=()=>T8M.wcA??=new THREE.MeshBasicMaterial({alphaTest:.4,side:THREE.DoubleSide,map:ctex(mob?512:1024,mob?512:1024,(c,w,h)=>{c.clearRect(0,0,w,h);c.scale(w/1024,h/1024);
 const G=(x0,y0,x1,y1,...q)=>{const g=c.createLinearGradient(x0,y0,x1,y1);q.forEach(([t,f])=>g.addColorStop(t,f));return g},Rg=(x,y,r,...q)=>{const g=c.createRadialGradient(x,y,0,x,y,r);q.forEach(([t,f])=>g.addColorStop(t,f));return g},R=(x,y,a,b,f,r=0)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,a,b,r);c.fill()},O=(x,y,r,f,k=1)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,r*k,0,0,7);c.fill()},L=(P,f,l)=>{c.strokeStyle=f;c.lineWidth=l;c.lineCap=c.lineJoin='round';c.beginPath();P.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()},T=(q,x,y,z,f='#222',wt=700,al='center')=>{c.fillStyle=f;c.font=wt+' '+z+'px '+LCF8;c.textAlign=al;c.textBaseline='middle';c.fillText(q,x,y)};
 // 馬桶上面（0,0,256,384）：後面平、前面圓的不鏽鋼板，中間碗
 c.save();c.beginPath();c.moveTo(6,0);c.lineTo(250,0);c.lineTo(250,256);c.arc(128,256,122,0,Math.PI);c.closePath();c.clip();R(0,0,256,384,G(0,0,256,384,[0,'#8e8c88'],[.3,'#b4b2ae'],[.6,'#a09e9a'],[1,'#d0cfcb']));for(let i=0;i<60;i++)R(0,i*6.4,256,1,i%2?'rgba(255,255,255,.07)':'rgba(0,0,0,.05)');O(128,226,99,'#4d4f55',1.18);O(128,226,95,Rg(118,262,130,[0,'#e9ecf2'],[.35,'#9aa2ae'],[.6,'#c3cad4'],[.8,'#7d8592'],[1,'#a9b0bb']),1.18);c.globalAlpha=.45;for(let i=0;i<9;i++)L([[128,262],[128+Math.cos(i*.7)*88,226+Math.sin(i*.7)*102]],i%2?'#f4f7fb':'#5c6470',7);c.globalAlpha=1;O(128,262,24,'#d9d7d0');O(128,262,20,'#7c7970');O(128,262,14,'#17181a');for(const[x,y]of[[128,130],[42,262],[214,262]])O(x,y,8,'#dfe0dd');c.restore();
 // 馬桶蓋和座圈（掀起來；256,0,256,320）
 c.save();c.translate(256,0);const lid=(k,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(128-70*k,312);c.lineTo(128+70*k,312);c.bezierCurveTo(128+150*k,250,128+136*k,160-154*k,128,160-154*k);c.bezierCurveTo(128-136*k,160-154*k,128-150*k,250,128-70*k,312);c.fill()};lid(1,'#a8a4a0');lid(.97,G(0,0,256,320,[0,'#dcd8d5'],[.5,'#cfcac8'],[1,'#b9b4b2']));O(128,168,80,'#8f8b89',1.13);O(128,168,75,G(60,90,200,250,[0,'#bdb8b6'],[1,'#cfcbc9']),1.13);for(const e of[-1,1]){c.save();c.translate(128+e*94,128);c.rotate(e*-.35);R(-19,-8,38,16,'#d8cc9c',7);c.restore();R(128+e*62-8,300,16,20,'#8d8a84',2)}R(66,306,124,7,'#c8c6c0',3);c.restore();
 // 小便斗（512,0,320,448）：上寬下圓的不鏽鋼面，中間凹下去，上面出水口、下面濾孔
 c.save();c.translate(512,0);const ur=(m,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(6+m,8+m);c.lineTo(314-m,8+m);c.bezierCurveTo(318-m,190,262-m*.6,440-m,160,440-m);c.bezierCurveTo(58+m*.6,440-m,2+m,190,6+m,8+m);c.fill()};ur(0,'#77787a');ur(3,G(0,0,320,440,[0,'#b9babb'],[.5,'#dcdddd'],[1,'#8f9092']));c.save();c.translate(160,214);c.scale(.84,.84);c.translate(-160,-206);ur(6,'#55585e');ur(10,Rg(168,290,250,[0,'#dfe5ee'],[.18,'#7d8693'],[.4,'#b9c2ce'],[.7,'#8d96a3'],[1,'#c2c9d2']));c.globalAlpha=.4;for(let i=0;i<11;i++)L([[166,290],[166+Math.cos(i*.571+.2)*135,240+Math.sin(i*.571+.2)*160]],i%2?'#f6f9fd':'#5a6270',8);c.globalAlpha=1;c.restore();O(160,84,19,'#8b8883');O(158,81,16,'#d8d6d0');O(168,282,20,'#aeb4bd');for(let i=0;i<7;i++)O(168+(i?Math.cos(i*1.047)*11:0),282+(i?Math.sin(i*1.047)*11:0),3.2,'#1b1c1f');c.restore();
 // 鏡子（0,400,300,600）
 R(0,400,300,600,'#b9c2c4',4);R(5,405,290,590,G(0,400,300,1000,[0,'#cfd6d9'],[.4,'#aeb7bb'],[.5,'#c6ced1'],[1,'#8f989b']));R(100,440,90,60,'#f4f8fa',3);R(5,520,290,3,'rgba(255,255,255,.4)');for(const x of[14,150,286])O(x,410,12,'#e4e5e4');
 // 乾抽按鈕（320,460,120,120）
 R(320,460,120,120,'#8a8781',4);R(322,462,116,116,G(320,460,440,580,[0,'#bdbab4'],[.5,'#a4a19b'],[1,'#8f8c86']),3);for(const x of[331,429])for(const y of[471,569]){O(x,y,6,'#d9d7d1');L([[x-3,y],[x+3,y]],'#55534e',1.5)}T('乾抽按鈕',380,477,17,'#26252a');T('Dry Suction Button',380,493,9.5,'#26252a',600);O(364,528,24,'#d5d3cd');O(364,528,18,'#0f6b46');O(361,525,12,'#28b97b');
 // 禁菸（460,460,160,160）
 R(460,460,160,160,'#cfccc4',10);R(462,462,156,156,'#ebe8e1',9);c.strokeStyle='#c43a3a';c.lineWidth=13;c.beginPath();c.arc(540,540,58,0,7);c.stroke();c.save();c.translate(540,540);c.rotate(-.6);R(-34,-8,62,15,'#2a2a2c');R(-34,-8,14,15,'#ebe8e1');R(-31,-5,9,9,'#2a2a2c');c.restore();L([[508,520],[516,530],[508,542],[518,556]],'#2a2a2c',4);L([[500,500],[582,580]],'#c43a3a',12);
 // 沖水：按鈕板（320,640,110,110）、深色貼紙（440,640,170,230）
 R(320,640,110,110,'#8a8781',5);R(322,642,106,106,'#cbc9c4',4);O(375,697,38,'#26262a');O(362,688,8,'#e8e8e4');R(352,698,20,18,'#e8e8e4',4);L([[392,680],[392,704],[384,714]],'#e8e8e4',7);L([[362,668],[390,668]],'#cfe04a',5);
 R(440,640,170,230,'#3d3b48',8);T('使用後請按鈕沖水',525,660,18,'#f0f0ee');T('Push to flush after use.',525,679,11.5,'#f0f0ee',600);R(500,692,26,26,'#f0f0ee',3);R(504,696,18,18,'#3d3b48',2);R(526,700,62,16,'#f0f0ee',7);R(552,700,44,34,'#f0f0ee',8);L([[456,706],[470,780],[540,850]],'#f0f0ee',5);L([[456,706],[510,740],[560,800],[568,850]],'#f0f0ee',5);R(478,836,86,14,'#54a7cf',6);
 // 地板圓點（640,640,256,256，每格 16 公分）
 R(640,640,256,256,'#66645d');for(let i=0;i<8;i++)for(let j=0;j<8;j++){const x=656+i*32,y=656+j*32;O(x+1,y+2,13,'#4b4943');O(x,y,12.5,'#7e7c74');O(x-2,y-3,9,'#8f8d84')}
})});
const wcFl=()=>T8M.wcF??=new THREE.MeshBasicMaterial({map:(()=>{const t=ctex(256,256,(c,w,h)=>{const O=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()};c.fillStyle='#625f58';c.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const x=16+i*32,y=16+j*32;O(x+1,y+2,13.5,'#45433d');O(x,y,12.8,'#7b7970');O(x-2,y-3,9.5,'#8e8b81')}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t})()});
const wcIM=()=>T8M.wcI??=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
function wcRoom({G,F,HW,zf,ze},xi,b){const DG=new THREE.Group,WR=new THREE.Group,uv0=S=>{const g=cg8(S.p,S.n,S.c,S.i);g.setAttribute('uv',new THREE.BufferAttribute(new Uint8Array(S.p.length/3*2),2));return new THREE.Mesh(g,stl8())},NS=()=>({p:[],n:[],c:[],i:[]});
 const z1=ze+b-.28,z0=z1-.98,t=xi+.03;// 門洞
 DG.add(new THREE.Mesh(wcGeo([[t,z0-.05],[t,z1+.05]],F),wcDoor()));{const S=NS(),z=ze+b-.34,X=t-.05;tube8(S,[[t,F+1.14,z],[X+.012,F+1.14,z],[X,F+1.126,z],[X,F+.974,z],[X+.012,F+.96,z],[t,F+.96,z]],.0095,mob?5:8,mob?2:3);DG.add(uv0(S))}G.add(DG);
 const P=[],N=[],C=[],I=[],K=v=>[v[0]/255,v[1]/255,v[2]/255].map(x=>x**2.2),up=K([222,225,224]),lo=K([134,137,140]),lt=K([158,161,164]),dk=K([28,29,31]),
  qd=(v,c,k=[1,1,1,1])=>{const n=P.length/3;v.forEach((p,i)=>{P.push(...p);N.push(0,1,0);C.push(...c.map(x=>x*k[i]))});I.push(n,n+1,n+2,n,n+2,n+3)},
  x0=xi+.06,x1=HW-.05,za=zf-.06,zb=zf-2.3,H=2.1,HL=.92;// 房間：寬約 1.32、深約 2.24 公尺（估的）
 // 門框內側
 for(const z of[z0,z1])qd([[xi,F,z],[x0,F,z],[x0,F+1.85,z],[xi,F+1.85,z]],dk);qd([[xi,F+1.85,z0],[xi,F+1.85,z1],[x0,F+1.85,z1],[x0,F+1.85,z0]],dk);qd([[xi,F+.012,z0],[xi,F+.012,z1],[x0,F+.012,z1],[x0,F+.012,z0]],K([150,148,142]));
 // 四面牆：下半灰、上半白，中間一道外凸的邊；角落暗一點
 const wl=(a,c,hole)=>{const[ax,az]=a,[cx,cz]=c,nx=Math.sign((x0+x1)/2-(ax+cx)/2)*(ax==cx),nz=Math.sign((za+zb)/2-(az+cz)/2)*(az==cz),s=(u0,u1,y0,y1,c,o=0,k)=>{const p=(u,y)=>[ax+(cx-ax)*u+nx*o,F+y,az+(cz-az)*u+nz*o];qd([p(u0,y0),p(u1,y0),p(u1,y1),p(u0,y1)],c,k)};
  const full=(u0,u1)=>{s(u0,u1,0,HL,lo,.05,[.55,.55,1,1]);const p=(u,y,o)=>[ax+(cx-ax)*u+nx*o,F+y,az+(cz-az)*u+nz*o];qd([p(u0,HL,.05),p(u1,HL,.05),p(u1,HL+.02,0),p(u0,HL+.02,0)],lt,[1.35,1.35,1.2,1.2]);s(u0,u1,HL+.02,H,up,0,[.8,.8,1,1]);qd([p(u0,.07,.05),p(u1,.07,.05),p(u1,.005,.12),p(u0,.005,.12)],lt,[.8,.8,.65,.65])};
  if(!hole)full(0,1);else{const u=z=>(z-az)/(cz-az);full(0,u(hole[1]));full(u(hole[0]),1);s(u(hole[1]),u(hole[0]),1.85,H,up,0)}};
 wl([x0,za],[x0,zb],[z0,z1]);wl([x1,za],[x1,zb]);wl([x0,zb],[x1,zb]);wl([x0,za],[x1,za]);
 qd([[x0,F+H,za],[x1,F+H,za],[x1,F+H,zb],[x0,F+H,zb]],K([206,209,208]));{const cx=(x0+x1)/2,cz=(za+zb)/2;qd([[cx-.2,F+H-.01,cz-.35],[cx+.2,F+H-.01,cz-.35],[cx+.2,F+H-.01,cz+.35],[cx-.2,F+H-.01,cz+.35]],[1,1,1])}
 // 馬桶：不鏽鋼座，掀起來的白蓋；靠車端牆，面向車門
 const tx=.5,ty=.43,TZ=zb+.05,TD=.56,TW=.37,ol=[];{ol.push([tx-TW/2,TZ],[tx-TW/2,TZ+TD-TW/2]);for(let i=1;i<8;i++){const a=Math.PI-i/8*Math.PI;ol.push([tx+Math.cos(a)*TW/2,TZ+TD-TW/2+Math.sin(a)*TW/2])}ol.push([tx+TW/2,TZ+TD-TW/2],[tx+TW/2,TZ]);for(let i=1;i<ol.length;i++){const[a,c]=[ol[i-1],ol[i]],k=.75+.35*Math.abs(Math.sin(i*1.1));qd([[a[0],F,a[1]],[c[0],F,c[1]],[c[0],F+ty,c[1]],[a[0],F+ty,a[1]]],K([165,165,163]),[.5,.5,k,k])}}
 // 牆角的白色置物台和小便斗（在門這一頭的窗側牆角）
 const UD=.43,UT=.42,UY=F+.575;{const u=.44,Y=F+.93;qd([[x1,Y,za],[x1-u,Y,za],[x1-u/2,Y,za-u/2],[x1,Y,za-u]],K([214,216,215]));qd([[x1-u,Y,za],[x1,Y,za-u],[x1,F+.845,za-u],[x1-u,F+.845,za]],K([176,178,180]));qd([[x1-u,F+.845,za],[x1,F+.845,za-u],[x1,F+.25,za-u],[x1-u,F+.25,za]],lo,[.9,.9,.6,.6]);
  // 小便斗的邊：不鏽鋼面往外往下斜，側面收回牆角
  const q=.7071,E=[[6,8],[4,120],[25,260],[70,370],[160,440],[250,370],[295,260],[316,120],[314,8]].map(([a,b])=>{const k=(a-160)/320*.44,v=(224-b)/448*.6,d=UD-v*Math.sin(UT),y=UY+v*Math.cos(UT),p=D=>[x1-D*q-k*q,y,za-D*q+k*q];return[p(d),p(.29)]});for(let i=1;i<E.length;i++)qd([E[i-1][0],E[i][0],E[i][1],E[i-1][1]],K([178,180,182]),[1,1,.6,.6])}
 WR.add(new THREE.Mesh(cg8(P,N,C,I),wcIM()));
 const A=wcAt(),pl=(w,h,x,y,z,ry,rx,[a,c,e,f])=>{const g=new THREE.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,(a+u.getX(i)*e)/1024,1-(c+(1-u.getY(i))*f)/1024);const m=new THREE.Mesh(g,A);m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');WR.add(m)};
 pl(TW,TD,tx,F+ty+.003,TZ+TD/2,0,-Math.PI/2,[0,0,256,384]);pl(.38,.475,tx,F+ty+.25,TZ+.055,0,-.13,[256,0,256,320]);
 {const s=.7071,d=UD+.002;pl(.44,.6,x1-d*s,UY,za-d*s,-Math.PI*.75,-UT,[512,0,320,448])}
 // 鏡子、乾抽按鈕、禁菸、沖水：窗側牆，從左到右照照片 4 的順序
 {const X=x1-.004,z=(za+zb)/2-.05,r=-Math.PI/2;pl(.42,.84,X,F+1.52,z+.12,r,0,[0,400,300,600]);pl(.105,.105,X,F+1.72,z-.42,r,0,[320,460,120,120]);pl(.14,.14,X,F+1.53,z-.3,r,0,[460,460,160,160]);pl(.1,.1,X,F+1.2,z-.42,r,0,[320,640,110,110]);pl(.15,.2,X,F+1.21,z-.28,r,0,[440,640,170,230])}
 {const g=new THREE.PlaneGeometry(x1-x0,za-zb);g.rotateX(-Math.PI/2);const u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*(x1-x0)/.2,u.getY(i)*(za-zb)/.2);const m=new THREE.Mesh(g,wcFl());m.position.set((x0+x1)/2,F+.012,(za+zb)/2);WR.add(m)}
 {const S=NS(),n=mob?5:8,B=(L,r=.016)=>tube8(S,L,r,n,mob?2:3);// 扶手：馬桶窗側的 L 形、走道側的活動扶手、小便斗旁
  B([[x1,F+.72,TZ+.2],[x1-.07,F+.72,TZ+.22],[x1-.07,F+.72,TZ+.8],[x1-.07,F+.78,TZ+.86],[x1-.07,F+1.4,TZ+.86],[x1,F+1.4,TZ+.86]]);B([[tx-.3,F+.8,zb+.02],[tx-.3,F+.8,zb+.66],[tx-.3,F+.74,zb+.72],[tx-.3,F+.66,zb+.66],[tx-.3,F+.64,zb+.02]]);B([[x1-.02,F+1.2,za-.62],[x1-.1,F+1.2,za-.6],[x1-.56,F+1.2,za-.14],[x1-.6,F+1.14,za-.1],[x1-.6,F+.75,za-.02]]);WR.add(uv0(S))}
 WR.visible=false;G.add(WR);return G.userData.wc={DG,WR,op:0,to:0,t:0,box:[t,F,z0,z1]}}
// 點一下拉門就開，12 秒後自己關（遊戲加的看法，不是照真車秒數）
function wcTick(u){const w=u.wc;if(!w)return;if(w.c!==IN8.parent){w.c=IN8.parent;w.op=w.to=0}/* 第 1、8 車共用一個模型，換車就重來 */const n=performance.now()/1000,dt=Math.min(.1,n-(w.n||n));w.n=n;if(w.to&&n-w.t>12)w.to=0;w.op+=Math.max(-dt/1.6,Math.min(dt/1.6,w.to-w.op));wcSet(w)}
const wcSet=w=>{const e=w.op*w.op*(3-2*w.op);w.DG.position.z=-e*.95;w.WR.visible=w.op>.001};
W3.wcTap=(x,y)=>{const w=IN8&&IN8.userData.wc;if(!w||!IN8.parent)return false;const r=new THREE.Raycaster;r.setFromCamera(new THREE.Vector2(x*2-1,1-y*2),cam);const o=r.ray.origin.clone(),d=r.ray.direction.clone(),M=new THREE.Matrix4().copy(IN8.matrixWorld).invert();o.applyMatrix4(M);d.transformDirection(M);const[X,F,z0,z1]=w.box,k=(X-o.x)/d.x;if(!(k>0)||o.x>X)return false;const Y=o.y+d.y*k,Z=o.z+d.z*k;if(Z<z0||Z>z1+.25||Y<F||Y>F+1.86)return false;w.to=1-w.to;w.t=performance.now()/1000;return true};
