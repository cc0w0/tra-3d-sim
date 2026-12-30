// ===== EMU800 車內顯示器：車門上方 LED、開門側綠燈、天花板液晶 =====
// LED 的內容、顏色、閃法、秒數照使用者 2026-12-29 晚上在車上拍的 4 支影片（高雄往三塊厝、鼓山、美術館）逐格量的：
//  1 停車中：路線頁和本站頁輪播。本站頁的站名滅 0.5 秒、亮 0.5 秒共三次；路線頁停幾秒沒拍到完整一輪，先放 3 秒（未確認）
//  2 開車後：剛離開的站變綠，下一站紅字不閃，中間那個箭頭變紅、在自己那格裡往行車方向捲，一輪 1.4 秒，其中 0.4 秒停住
//  3 接近：同 2，紅字站名開始閃，要開門那側的綠燈也閃（各 0.5 秒）
//  4 停車前一兩秒：版面跳一格，把這一站當本站；停妥接 1
//  終點站沒有下一站，只放本站頁（未確認）。紅框數字是車廂號（使用者已確認），1～8 車各顯示自己的
const DS8={t:0,k:'',p0:0,rt:3,last:null},LWD=240,LHD=32;// 全列車共用同一個時鐘，換車廂看也接得上；暫停時鐘就停
function disp8Tick(o,q){const n=q.tn==null?performance.now()/1000:q.tn,d=DS8.last==null?0:n-DS8.last;DS8.last=n;if(o.run&&d>0)DS8.t+=Math.min(.25,d);const L=q.led||{},k=L.ph+'|'+L.id;if(k!==DS8.k){DS8.k=k;DS8.p0=DS8.t}}
const EN8S={美術館:'K.M.F.A',科工館:'N.S.T.M'},en8L=s=>EN8S[s]||null;// 車內顯示器用縮寫，最後沒有點：美術館看影片，科工館看照片 n04、n06（高雄 → 民族 →→ 科工館）
const txt8=(A,s,x,y,k,w,col)=>{for(const ch of s){const g=gl8(k,ch,w,16);if(g)for(let j=0;j<16;j++)for(let i=0;i<w;i++)if(g[j*w+i]){const X=x+i,Y=y+j;if(X>=0&&X<LWD&&Y>=0&&Y<LHD)A[Y*LWD+X]=col}x+=w}return x};
const ARW8=['....##.....','...##......','..##.......','.##........','###########','###########','.##........','..##.......','...##......','....##.....'];
const arw8=(A,x,y,n,dir,col,off=0)=>{for(let c=0;c<n;c++)ARW8.forEach((r,j)=>{for(let i=0;i<11;i++)if(r[dir>0?10-i:i]=='#'){let u=2+i+dir*off;u=((u%16)+16)%16;const X=x+c*16+u;if(X>=0&&X<LWD)A[(y+j)*LWD+X]=col}})};
// 路線頁：L＝[[中文,英文,顏色]…]（照行車順序），ac＝箭頭顏色，dir＝這一面看過去車往左（−1）或往右（1），hide＝閃滅的那一站
function route8(A,L,ac,dir,off,hide){const S=L.map(v=>8),W=()=>L.map((v,i)=>Math.max(v[0].length*16,v[1].length*S[i])),sum=()=>W().reduce((a,b)=>a+b,0)+(L.length>1?16:0)+(L.length>2?32:0);
 // 放不下就把英文最長的那站改小字（影片裡 Sankuaicuo 就是這樣），還是放不下就不放第三站
 while(sum()>LWD){let b=-1;S.forEach((s,i)=>{if(s==8&&(b<0||L[i][1].length>L[b][1].length))b=i});if(b<0){if(L.length>2){L=L.slice(0,2);S.length=2;continue}break}S[b]=6}
 // 兩站都用小字還放不下（目前只有長榮大學）：縮寫沒看過，不自己編，先不放那站的英文
 while(sum()>LWD){let b=0;L.forEach((v,i)=>{if(v[1].length>L[b][1].length)b=i});if(!L[b][1])break;L=L.map((v,i)=>i==b?[v[0],'',v[2]]:v)}
 const w=W(),I=[];L.forEach((v,i)=>{I.push({w:w[i],n:i});if(i<L.length-1)I.push({w:(i+1)*16,a:i+1})});if(dir<0)I.reverse();const gap=I.length>1?Math.max(0,(LWD-sum())/(I.length-1)):0;let x=I.length>1?0:(LWD-sum())/2;
 for(const t of I){const X=Math.round(x);if(t.a)for(const y of[3,19])arw8(A,X,y,t.a,dir,ac[t.a-1],t.a==1?off:0);else if(t.n!==hide){const v=L[t.n],s=S[t.n];txt8(A,v[0],X+((t.w-v[0].length*16)>>1),0,'m',16,v[2]);txt8(A,v[1],X+((t.w-v[1].length*s)>>1),16,s==8?'b':'s',s,v[2])}x+=t.w+gap}}
function stop8(A,zh,en,n,on){txt8(A,'本站：',32,0,'m',16,1);txt8(A,'This Stop:',0,16,'b',8,1);if(on){txt8(A,(zh.length<6?zh+'車站':zh).slice(0,7),82,0,'m',16,2);const e=en.length+8<=20?en+' Station':en.length<=20?en:'';txt8(A,e,82,16,'s',6,2)}
 for(let j=0;j<30;j++)for(let i=0;i<30;i++){const e=Math.min(i,j,29-i,29-j),c=Math.min(i,29-i)+Math.min(j,29-j);if(e<3&&c>3&&!(e==2&&c>12&&0))A[(j+1)*LWD+209+i]=2}const g=gl8('h',String(n),12,24);if(g)for(let j=0;j<24;j++)for(let i=0;i<12;i++)if(g[j*12+i])A[(j+4)*LWD+218+i]=2}
// 開車後的滿版報站：整面只放下一站的中文和英文。使用者說「直接切滿版報站」，影片沒拍到這一段；字用影片同一套點陣放大一倍，紅字（影片裡下一站是紅字），版面是自己排的（未確認）
function full8(A,zh,en){const big=(s,x,y,k,w,m)=>{for(const ch of s){const g=gl8(k,ch,w,16);if(g)for(let j=0;j<16;j++)for(let i=0;i<w;i++)if(g[j*w+i])for(let a=0;a<m;a++)for(let b=0;b<m;b++){const X=x+i*m+a,Y=y+j*m+b;if(X>=0&&X<LWD&&Y>=0&&Y<LHD)A[Y*LWD+X]=2}x+=w*m}return x};
 const zw=zh.length*32,rm=LWD-zw-12;let L=[en],m=2;if(en.length*16>rm){m=1;if(en.length*8>rm){const q=en.split(' ');let a=q.shift();while(q.length&&(a+' '+q[0]).length*8<=rm)a+=' '+q.shift();L=q.length?[a,q.join(' ')]:[a]}}
 // 英文真的放不下（長榮大學）：改成上排中文加寬、下排英文小字
 if(L.some(s=>s.length*6*m>rm)){const T=new Uint8Array(LWD*LHD);txt8(T,zh,0,0,'m',16,2);const zw1=zh.length*16,o=(LWD-zw1*2)>>1;for(let j=0;j<16;j++)for(let i=0;i<zw1;i++)if(T[j*LWD+i])A[j*LWD+o+i*2]=A[j*LWD+o+i*2+1]=2;const e=en.slice(0,40);txt8(A,e,(LWD-e.length*6)>>1,16,'s',6,2);return}
 const w=Math.max(...L.map(s=>s.length*(s.length*8>rm?6:8)*m)),x0=Math.max(0,Math.round((LWD-zw-12-w)/2));big(zh,x0,0,'m',16,2);const X=x0+zw+12;L.forEach((s,i)=>{const n=s.length*8*m>rm&&m==1,e=(n?6:8)*m*s.length;big(s,X+((w-e)>>1),m==2?0:L.length>1?i*16:8,n?'s':'b',n?6:8,m)})}
const LDP=4,LBK=()=>T8M.ldb??=(()=>{const c=document.createElement('canvas');c.width=256*LDP;c.height=34*LDP;const x=c.getContext('2d');x.fillStyle='#17191b';x.beginPath();x.roundRect(0,0,c.width,c.height,10);x.fill();x.fillStyle='#2f2c28';x.fillRect(14*LDP,LDP,LWD*LDP,LHD*LDP);x.fillStyle='#4a463f';for(let j=0;j<LHD;j++)for(let i=0;i<LWD;i++){x.beginPath();x.arc((14.5+i)*LDP,(1.5+j)*LDP,LDP*.3,0,7);x.fill()}
 x.fillStyle='#d8dadb';x.textAlign='center';x.textBaseline='middle';x.font='600 15px '+LCF8;['故障','電源','滅屏'].forEach((s,i)=>x.fillText(s,27,[14,52,122][i]));for(const[y,f]of[[33,'#4a1a1c'],[71,'#7dff2a'],[90,'#0d0e0f'],[104,'#3a3c3e']]){x.fillStyle=f;x.beginPath();x.arc(27,y,5,0,7);x.fill()}return c})();
const DOT8=()=>T8M.dot??=['#8dff2e','#ff3f52'].map(f=>{const c=document.createElement('canvas');c.width=c.height=LDP;const x=c.getContext('2d');x.fillStyle=f;x.beginPath();x.arc(LDP/2,LDP/2,LDP*.52,0,7);x.fill();return c});
function drawHd8(u,q){const L=q.led;if(!L||!L.c)return;const t=DS8.t-DS8.p0,ph=L.ph,two=!!L.n1,en=(z,e)=>en8L(z)||e||'';let page='R',on=1,off=0,hide=-1;
 if(ph==1){const T=DS8.rt+3,r=two?t%T:DS8.rt+t%3;if(r>=DS8.rt){page='S';on=(r-DS8.rt)%1>=.5?1:0}}
 else if(ph==5&&L.n1)page='F';
 else if(ph<4){const r=DS8.t%1.4;off=r<.4?0:Math.min(15,Math.floor((r-.4)*16));if(ph==3&&DS8.t%1>=.5)hide=1}
 for(const e of[-1,1]){const dir=e*(q.fl||1)>0?1:-1,h=u.HD[e],k=[page,ph,L.id,on,off,hide,q.n,dir].join();if(h.k===k)continue;h.k=k;const A=new Uint8Array(LWD*LHD);
  if(page=='F')full8(A,L.n1,en(L.n1,L.n1E));else if(page=='S')stop8(A,L.c,en(L.c,L.cE),q.n,on);
  else{const mv=ph==2||ph==3,N=[[L.c,en(L.c,L.cE),mv?1:2]];if(L.n1)N.push([L.n1,en(L.n1,L.n1E),mv?2:1]);if(L.n2)N.push([L.n2,en(L.n2,L.n2E),1]);route8(A,N,[mv?2:1,1],dir,mv?off:0,hide)}
  const c=h.c.getContext('2d'),D=DOT8();c.clearRect(0,0,h.c.width,h.c.height);c.drawImage(LBK(),0,0);for(let j=0;j<LHD;j++)for(let i=0;i<LWD;i++){const a=A[j*LWD+i];if(a)c.drawImage(D[a-1],(14+i)*LDP,(1+j)*LDP)}h.t.needsUpdate=true}}
const lampOn8=(q,e,sd)=>!!(q.led&&q.led.lamp)&&e==sd&&DS8.t%1<.5;
// 天花板液晶（889、第 8 車照片）：左上黃綠框車廂號，下面是設施圖示（1、8 車）或直排「他車有廁所」（其他車），左下時間，下面一行捲動字。
// 中間使用者說都在播臺鐵的廣告；這裡換成自己畫的 6 段輪播，每段 8 秒、換段時淡入 0.6 秒，全列車同一秒播同一段。捲動字的站名寫法是推的（照片只拍到「…during phone calls either」）
const VD8=8,vid8=i=>T8M['vid'+i]??=(()=>{const c=document.createElement('canvas');c.width=424;c.height=230;const x=c.getContext('2d'),R=(a,b,w,h,f,r=0)=>{x.fillStyle=f;x.beginPath();x.roundRect(a,b,w,h,r);x.fill()},T=(s,a,b,z,f,wt=700)=>{x.fillStyle=f;x.font=wt+' '+z+'px '+LCF8;x.textAlign='center';x.textBaseline='middle';x.fillText(s,a,b,410)},poly=(P,f)=>{x.fillStyle=f;x.beginPath();P.forEach((p,j)=>j?x.lineTo(...p):x.moveTo(...p));x.fill()},sky=(a,b,h=230)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,424,230)};
 if(i==0)scn8(x,0,0,424,230);
 if(i==1){sky('#3f8fd0','#d9f0f5',120);R(0,112,424,118,'#1f7fa6');for(let j=0;j<26;j++)R((j*97)%430,118+j*2.3,30+j%5*12,2,'rgba(255,255,255,.35)',1);poly([[424,60],[360,78],[300,104],[262,114],[424,128]],'#3d6b4a');poly([[0,190],[120,168],[260,176],[424,150],[424,230],[0,230]],'#e3cf9a');poly([[0,190],[120,168],[260,176],[424,150],[424,156],[260,183],[120,175],[0,198]],'#f4f8f8');R(0,196,424,9,'#8b857c')}
 if(i==2){sky('#0d1838','#3c3f6e');for(let j=0;j<60;j++)R((j*131)%424,(j*53)%110,1.6,1.6,'rgba(255,255,255,.8)',1);x.fillStyle='#f3ecc8';x.beginPath();x.arc(346,46,17,0,7);x.fill();for(let j=0;j<17;j++){const h=34+(j*37)%62;R(j*26-4,178-h,23,h+2,j%2?'#1a2142':'#232b52');for(let a=0;a<3;a++)for(let b=0;b<h/13-1;b++)if((a*7+b*5+j*3)%4)R(j*26+a*7,184-h+b*12,4,6,'#f5d37a')}R(0,178,424,9,'#4a4d63');R(0,187,424,43,'#171b30')}
 if(i==3){sky('#e9f4ee','#cfe6da');T('先下後上　依序排隊',212,44,34,'#1f5d48');for(const[a,f,s]of[[96,'#2f79b5',-1],[128,'#2f79b5',-1],[296,'#d8842c',1],[328,'#d8842c',1]]){x.fillStyle=f;x.beginPath();x.arc(a,104,9,0,7);x.fill();R(a-9,116,18,36,f,6);R(a-8,150,6,30,f);R(a+2,150,6,30,f)}R(186,88,52,96,'#8f9896',4);R(190,92,21,92,'#cfd8d6');R(213,92,21,92,'#cfd8d6');T('Let passengers off first',212,207,20,'#3f7a64',600)}
 if(i==4){sky('#eaf1f8','#cfdff0');priS8(x,122,16,180,132);T('把座位留給需要的人',212,176,31,'#1d4f86');T('Offer your seat to those in need',212,208,18,'#4a739c',600)}
 if(i==5){sky('#fff6dc','#f8e3a6');R(0,150,190,80,'#9a968c');R(0,146,190,8,'#e9c22e');R(222,140,202,60,'#c3c8ca',4);R(222,178,202,7,'#2f56a8');R(250,96,60,46,'#e4e8ea',4);T('!',206,176,44,'#c0342c',800);T('小心月台間隙',212,40,36,'#7a4b12');T('Mind the platform gap',212,74,19,'#9a6a2a',600)}
 return c})();
const trn8=(c,x,y,k=1,nt=0)=>{for(let i=0;i<4;i++){const a=x+i*80*k;c.fillStyle=nt?'#aab0c0':'#d6d9d6';c.beginPath();c.roundRect(a,y,78*k,28*k,i==3?[2,12,2,2]:2);c.fill();c.fillStyle='#2f56a8';c.fillRect(a,y+20*k,78*k,4*k);c.fillStyle='#e9c22e';c.fillRect(a,y+17*k,78*k,3*k);c.fillStyle=nt?'#ffe9a8':'#26343c';for(let j=0;j<4;j++)c.fillRect(a+(8+j*17)*k,y+5*k,11*k,9*k)}};
// 液晶中間播的短片：src/H/lcd/ 底下的 mp4，照檔名順序輪流；要換影片只要換檔案再重組（說明在同一個資料夾）。
// 影片有幾段、各幾秒在 window.R3LCD（組版時寫入），內容在 t/lcd1.js、t/lcd2.js…，第一次進車內才載。放哪一段、放到第幾秒只看 DS8.t，換車廂看也同步。還沒載好或瀏覽器放不了，就用上面自己畫的 6 段。
const LV8={v:[],n:0,cur:null},lcL8=()=>window.R3LCD||[];
window.R3LCDV=(i,b)=>{const s=atob(b),a=new Uint8Array(s.length);for(let j=0;j<a.length;j++)a[j]=s.charCodeAt(j);const v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.loop=false;v.onerror=()=>v.bad=1;v.src=URL.createObjectURL(new Blob([a],{type:'video/mp4'}));LV8.v[i]=v;v.load()};
function lcLoad8(){const L=lcL8();if(LV8.n>=L.length||LV8.n&&!LV8.v[LV8.n-1])return;const s=document.createElement('script');s.src='t/lcd'+(++LV8.n)+'.js';s.onerror=()=>LV8.v[+s.src.match(/(\d+)\.js/)[1]-1]={bad:1};document.head.appendChild(s)}
const lcStop8=()=>{const v=LV8.cur;if(v){LV8.cur=null;v.pause()}};
// 回傳現在該播的那一格；沒有就回傳 null
function lcVid8(run){const L=lcL8(),S=L.reduce((a,b)=>a+b,0);if(!S)return null;lcLoad8();let p=DS8.t%S,i=0;while(p>=L[i]){p-=L[i];i++}const v=LV8.v[i];if(!v||v.bad||v.readyState<2){if(LV8.cur&&LV8.cur!==v)lcStop8();return null}
 if(LV8.cur!==v){lcStop8();LV8.cur=v}if(Math.abs(v.currentTime-p)>.6&&!v.seeking)v.currentTime=Math.min(p,L[i]-.05);if(run&&v.paused&&!v.ended){const q=v.play();q&&q.catch(()=>{})}else if(!run&&!v.paused)v.pause();return{v,p,d:L[i]}}
const lcSeg8=()=>Math.floor(DS8.t/VD8)%6;
