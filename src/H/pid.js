// ===== 月台列車資訊顯示器（白底，照使用者在美術館站拍的照片）=====
// 只掛在路程影片看得到電子看板的站；[南下側月台號, 北上側月台號, 底色]，月台號看不到的留空
const PIDS={花壇:['1A','1B'],員林:['1','2'],社頭:['',''],保安:['1','2'],仁德:['1','2'],橋頭:['2',''],左營:['1B','2B'],內惟:['1B','2B'],美術館:['1B','2A'],鼓山:['1B','2B'],三塊厝:['1B','2B'],民族:['1','2'],科工館:['1','2'],正義:['1','2'],屏東:['',''],潮州:['1A','1B'],南科:['1','2','k'],嘉義:['1','2','k'],嘉北:['1','']};
// 參考站場影像，只放有看板證據的站。股道編號不明處留空。
Object.assign(PIDS,{基隆:['','','k'],桃園:['',''],中壢:['',''],新竹:['','','k'],
  竹南:['',''],苗栗:['',''],豐原:['','','k'],臺中:['1B','2A'],彰化:['','']});
const PIDM=new Map,LEDF='"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
function pidMat(n,k,face=''){const K=n+k+face;let m=PIDM.get(K);if(m)return m;const mk=()=>{const c=document.createElement('canvas');c.width=640;c.height=236;const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=4;return[c.getContext('2d'),T]},[a,A]=mk(),[b,B]=mk();
 m={n,k,face,a,b,A,B,mat:new THREE.MeshLambertMaterial({map:A,emissiveMap:B,emissive:0xffffff,side:THREE.FrontSide}),t:-1,dk:PIDS[n][2]=='k'};PIDM.set(K,m);pidDraw(m,0);return m}
// LED 點陣字：畫小字再放大，留出點與點之間的縫
function ledT(m,s,x,y,px,c,al='left',mw){for(const[g,col]of[[m.a,c],[m.b,c]]){g.font=`700 ${px}px ${LEDF}`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=col;g.fillText(s,x,y+1,mw)}}
const PG='#39f06c',PO='#ff9b2e',PR='#ff3b26';
function pidDraw(m,tick){const{a,b,k,n}=m,W=640,H=236,dk=m.dk,R=window.R3PID?window.R3PID(n,k,m.face):null,L=m.face||PIDS[n][k=='S'?0:1];b.fillStyle='#000';b.fillRect(0,0,W,H);a.fillStyle=dk?'#1b1e22':'#eceae3';a.fillRect(0,0,W,H);
 const T=(s,x,y,px,w=700,al='center')=>{a.font=`${w} ${px}px ${LEDF}`;a.textAlign=al;a.textBaseline='middle';a.fillStyle=dk?'#e8eaea':'#17191b';a.fillText(s,x,y)};
 if(L){T(L,64,36,58,700);T('月台',64,80,26);T('Plat.',64,106,24)}else{T('月台',64,52,34);T('Plat.',64,88,26)}T('現在時刻',64,142,19);T('Time',64,162,15,600);
 [['車次','Train No.',190],['開往','Destination',320],['時間','Dep. Time',446],['備註','Remarks',568]].forEach(([z,e,x])=>{T(z,x,18,24);T(e,x,39,14,600)});
 a.fillStyle='#0a0b0a';for(const[x,w]of[[140,100],[256,128],[396,104],[512,112]]){a.fillRect(x,52,w,46);a.fillRect(x,116,w,46)}a.fillRect(14,176,612,50);T('列車訊息　Train Message',140,107,11,600,'left');T('下班列車　Next Train',140,169,10,600,'left');
 const r=R?R.rows:[];r.forEach((q,i)=>{const y=i?139:75;ledT(m,q.no,190,y,36,PG,'center',94);ledT(m,q.to,320,y,36,PO,'center',122);ledT(m,q.t,448,y,36,PG,'center',98);ledT(m,q.re,568,y,36,PO,'center',104)});
 if(R)ledT(m,R.clk,20,201,36,PR,'left',100);
 if(R&&R.msg){for(const g of[a,b]){g.save();g.beginPath();g.rect(132,176,494,50);g.clip()}a.font=`700 36px ${LEDF}`;const w=a.measureText(R.msg).width,x=w<484?136:626-(tick*46)%(w+500);ledT(m,R.msg,x,201,36,'#ff5a22');a.restore();b.restore()}
 // 點陣縫
 for(const g of[a,b]){g.fillStyle='rgba(0,0,0,.34)';const G=(x0,y0,w,h)=>{for(let x=x0;x<x0+w;x+=3)g.fillRect(x,y0,1,h);for(let y=y0;y<y0+h;y+=3)g.fillRect(x0,y,w,1)};for(const[x,w]of[[140,100],[256,128],[396,104],[512,112]]){G(x,52,w,46);G(x,116,w,46)}G(14,176,612,50)}
 m.A.needsUpdate=m.B.needsUpdate=true}
// 跨圖磚月台的看板共用畫布。最後一塊卸載後才會從快取移除。
function useDisplay(s,board){
  board.uses=(board.uses||0)+1;
  (CTX.displays??=[]).push([s,board]);
}
function*pidBoards(t){for(const c of t.can){const s=LI.st[c.st],D=PIDS[s.n];if(!D)continue;const a=c.c,m=a.length;if(m<14)continue;
  for(const f of[.5,.72]){const i=Math.round((m-1)*f),p=a[i],S=offS(t,[p[0],p[1]])[0],n=nOff(S),ug=c.h<-4,cv=ug||underCan(t,p[0]+p[2]*(p[4]+p[5])/2,p[1]+p[3]*(p[4]+p[5])/2,s.n,S);if(!cv)continue;
   const E=[];for(const[k,o]of[['S',0],['N',n]]){if(Math.abs(p[5]-(o-1.6))<.75)E.push([k,p[5]-1.75]);else if(Math.abs(p[4]-(o+1.6))<.75)E.push([k,p[4]+1.75])}
   if(s.n==='美術館'&&E.length===1){
     const k=E[0][0];E[0].push(k==='S'?'1B':'2A');
     E.push([k,k==='S'?p[4]+1.75:p[5]-1.75,k==='S'?'1A':'2B']);
   }
   for(const[k,o,face]of E){const M=pidMat(s.n,k,face),q=LF(t,S,o),y=c.h+PY+2.5,yw=YAW(q[3]),fc=M.dk?[.1,.11,.12]:[.8,.79,.75];box('lamp',q[0],y-.03,q[2],1.98,.78,.2,yw,fc);
    for(const g of[1,-1]){const G=new THREE.Mesh(PIDG,M.mat);G.position.set(q[0]+q[3].dx*.108*g,y+.36,q[2]+q[3].dz*.108*g);G.rotation.y=Math.atan2(q[3].dx*g,q[3].dz*g);G.updateMatrix();G.castShadow=false;add(G)}
    for(const e of[-.6,.6])bar('steel',[q[0]+q[3].nx*e,y+.74,q[2]+q[3].nz*e],[q[0]+q[3].nx*e,y+(ug?1.5:1.2),q[2]+q[3].nz*e],.045,[.5,.52,.53]);useDisplay(S,M)}}
  yield}}
const PIDG=new THREE.PlaneGeometry(1.9,.7);PIDG.keep=1;let pidT=0,pidN=0;W3.pid=PIDM;
function pidTick(S,dt){pidT+=dt||.016;if(pidT<.28)return;pidT=0;pidN++;const seen=new Set;for(const t of TILES.values())for(const[s,m]of t.displays||[]){const d=Math.abs(s-S);if(d<170&&!seen.has(m)){seen.add(m);(m.d||pidDraw)(m,pidN)}}}
