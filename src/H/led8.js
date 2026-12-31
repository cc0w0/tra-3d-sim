// ===== EMU800 車外顯示器與車廂號碼：照使用者 2026-12-25「車輛補充 2」A1、A3 =====
// 順序：車次 → 車種 → 路線 → 終點 → 終點英文 → 第幾車 → 第幾車英文。點陣字自己畫；站名短的時候會換字體（例如 Qidu），樣子未確認，先用同一種
// 24×24 字模在 ref/dot8.json（Noto 明體轉點陣；直畫 2 點、橫畫 1 點，照 n02 照片的樣子）；一面 72×24 點＝三個字
const L8T=new Map,D8G={};function gl8(k,c,w,h){return D8G[k+c]??=(()=>{const s=(window.R3D8||{})[k]?.[c];if(!s)return null;const b=atob(s),a=new Uint8Array(w*h);for(let i=0;i<w*h;i++)a[i]=b.charCodeAt(i>>3)>>(7-(i&7))&1;return a})()}
function cacheLed8(key,t){
  // 每筆有一張 360 × 130 畫布。只淘汰已離開列車顯示器的舊字樣。
  if(L8T.size>=32){
    const used=new Set;
    for(const r of TR_.values())for(const face of r.l8||[])used.add(face.material.map);
    for(const [k,v] of L8T){
      if(used.has(v))continue;
      v.dispose();L8T.delete(k);
      if(L8T.size<32)break;
    }
  }
  L8T.set(key,t);
}
function dot8(key,col,lines){let t=L8T.get(key);if(t)return t;const W_=72,H_=24,on=new Uint8Array(W_*H_);
 const put=(L,y0,h,gap=0)=>{let w=0;for(const g of L)w+=g[1]+gap;w-=gap;const sc=Math.min(1,W_/Math.max(1,w)),x0=h==24?Math.max(0,(W_-w*sc)/2):0;let x=0;for(const[g,gw]of L){if(g)for(let j=0;j<h;j++)for(let i=0;i<gw;i++)if(g[j*gw+i]){const X=Math.floor(x0+(x+i)*sc),Y=y0+j;if(X>=0&&X<W_&&Y<H_)on[Y*W_+X]=1}x+=gw+gap}};
 if(lines.length>1){put([...lines[0]].map(c=>[gl8('t',c,7,9),7]),0,9);put([...lines[1]].map(c=>[gl8('a',c,8,15),8]),9,15)}else if(lines[0])put([...lines[0]].map(c=>c==' '?[null,12]:gl8('h',c,12,24)?[gl8('h',c,12,24),12]:[gl8('z',c,24,24),24]),0,24);
 const K=5,c=document.createElement('canvas');c.width=W_*K;c.height=H_*K+10;const g=c.getContext('2d');g.fillStyle='#1b1d20';g.fillRect(0,0,c.width,c.height);for(let j=0;j<H_;j++)for(let i=0;i<W_;i++){const a=on[j*W_+i];g.fillStyle=a?col:'#303337';g.beginPath();g.arc((i+.5)*K,(j+.5)*K+5,a?K*.47:K*.34,0,7);g.fill()}
 t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;cacheLed8(key,t);return t}
const quads8=(L)=>{const P=[],U=[],I=[];for(const v of L){const n=P.length/3;P.push(...v.flat());U.push(0,0,1,0,1,1,0,1);I.push(n,n+1,n+2,n,n+2,n+3)}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g};
// 車號、車廂號碼：一列車一張小圖（車頭玻璃的車號 2 格、車側車號 8 格、門旁號碼牌 8 格），抽到幾號就重畫這一張
const IM8={};for(const n of['e8red2','e8no'])if(window.TEX&&TEX[n]){pend++;const m=IM8[n]=new Image;m.onload=m.onerror=()=>loaded++;m.src=TEX[n]}
// 擋風玻璃上的車號：寬扁方圓字（照 ED881、ED829、ED872 照片自己畫筆畫），整串約 0.42 公尺寬
const GL9={E:[[[1,0],[0,0],[0,1],[1,1]],[[0,.5],[.92,.5]]],D:[[[0,.5],[0,0],[1,0,1],[1,1,1],[0,1],[0,.5]]],0:[[[0,.5],[0,0,1],[1,0,1],[1,1,1],[0,1,1],[0,.5]]],1:[[[.5,-.14],[.5,1.14]]],2:[[[0,.2],[0,0,1],[1,0,1],[1,.48,1],[0,.52,1],[0,1],[1,1]]],3:[[[0,0],[1,0,1],[1,1,1],[0,1]],[[.2,.5],[.95,.5]]],4:[[[.74,1],[.74,0],[0,.72],[1,.72]]],5:[[[1,0],[0,0],[0,.45],[1,.45,1],[1,1,1],[0,1,1],[0,.85]]],6:[[[1,.12],[1,0,1],[0,0,1],[0,1,1],[1,1,1],[1,.45,1],[0,.45]]],7:[[[0,0],[1,0],[1,.15],[.42,1]]],8:[[[.5,0],[.95,0,1],[.95,.48,1],[.05,.48,1],[.05,0,1],[.5,0]],[[.5,.48],[1,.48,1],[1,1,1],[0,1,1],[0,.48,1],[.5,.48]]],9:[[[0,.88],[0,1,1],[1,1,1],[1,0,1],[0,0,1],[0,.55,1],[1,.55]]]};
const wide8=(x,t,X,Y,W,H)=>{const lw=H*.25,g=H*.2,ad=c=>c=='1'?.55:1,n=[...t].reduce((a,c)=>a+ad(c),0),w=(W-g*(t.length-1))/n;x.save();x.strokeStyle=x.fillStyle;x.lineWidth=lw;x.lineJoin='miter';x.lineCap='butt';for(const c of t){const k=w*ad(c),A=v=>[X+lw/2+v[0]*(k-lw),Y+lw/2+v[1]*(H-lw)];for(const q of GL9[c]||[]){x.beginPath();q.forEach((v,i)=>{const p=A(v);if(!i)x.moveTo(...p);else if(v[2]&&i<q.length-1)x.arcTo(...p,...A(q[i+1]),H*.2);else x.lineTo(...p)});x.stroke()}X+=k+g}x.restore()};
const LG8={},NG8={},LBW=1024,LBH=480,T8N={ED:'45ED',EMA:'50EMA',EP:'50EP',EMB:'50EMB'};
// 1 車是奇數那組（845/846 使用者確認；847/848、831/832、801/802 照片看得到 1～4 車奇數、5～8 車偶數）
const e8Num=(set,n)=>set+(n>4?1:0);
function lab8(r,set,k){const id=set+k;if(r.lb8===id)return;r.lb8=id;const T=r.lt8,x=T.image.getContext('2d'),N=r.cars.length;x.clearRect(0,0,LBW,LBH);x.textBaseline='middle';
 for(let i=0;i<N;i++){const n=k=='S'?i+1:N-i,no=e8Num(set,n),t=r.cars[i].userData.t8,q=T8N[t]||'',X=(i%4)*256,Y=(i>>2)*64;sid8(x,X,Y+50,224,q,String(no),'#22408c');

  const S=i*100;x.save();x.beginPath();x.roundRect(S,224,96,120,5);x.clip();if(IM8.e8no&&IM8.e8no.width){x.filter='brightness(1.16) saturate(1.15)';x.drawImage(IM8.e8no,S-1,223,98,122);x.filter='none'}else{x.fillStyle='#d9b84a';x.fillRect(S,224,96,97);x.fillStyle='#1b2c68';x.fillRect(S,321,96,23)}x.restore();x.fillStyle='#2b3652';x.textAlign='center';x.font='700 97px Arial,Helvetica,sans-serif';x.fillText(n,S+48,275);
  if(!i||i==N-1){const Q=i?512:0;x.fillStyle='#eef1ef';x.textAlign='left';wide8(x,'ED'+no,Q+8,151,384,50)}}
 stk8(x);T.needsUpdate=true}
// 1、8 車門旁的藍底貼紙：腳踏車 P×4、輪椅（照新左營 ED848 照片自己畫），各 20×21 公分
const stk8=x=>{px8(x,0,350,125,128);whS8(x,132,350,125,128,'#1f3fae')};
const uv8=(L,W,H)=>{const P=[],U=[],I=[];for(const[v,[x,y,w,h]]of L){const n=P.length/3;P.push(...v.flat());const a=x/W,b=(x+w)/W,c=1-(y+h)/H,d=1-y/H;U.push(a,c,b,c,b,d,a,d);I.push(n,n+1,n+2,n,n+2,n+3)}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g};
let TLM8,SLM8;
function led8init(r,d){r.l8=[];const N=r.cars.length,cv=document.createElement('canvas');cv.width=LBW;cv.height=LBH;r.lt8=new THREE.CanvasTexture(cv);r.lt8.colorSpace=THREE.SRGBColorSpace;r.lt8.anisotropy=4;const LM=LAMB({map:r.lt8,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 r.cars.forEach((c,i)=>{const t=c.userData.t8,{Lb,cx}=T8[t],H=t=='ED',z0=c.userData.L/2-(H?2.42:0)-cx,z=s=>z0-s;
  // 每側 2 面，窗戶上方；車頭那一面跟車側輪流顯示同樣的內容
  LG8[t]??=quads8([...[1,-1].flatMap(e=>L8S(t).map(s=>{const X=e*1.4495,a=z(s-e*.21),b=z(s+e*.21);return[[X,3.045,a],[X,3.045,b],[X,3.195,b],[X,3.195,a]]})),...(H?[(()=>{const f=(x,y)=>[x,y,c.userData.L/2-d.L+noseZ(d,x,y)+.012];return[f(-.245,3.2),f(.245,3.2),f(.245,3.4),f(-.245,3.4)]})()]:[])]);
  const m=new THREE.Mesh(LG8[t],new THREE.MeshBasicMaterial({map:dot8('_','#000',['']),toneMapped:false}));m.geometry.keep=1;c.add(m);
  const X=(i%4)*256,Y=(i>>2)*64,A=[];for(const e of[1,-1]){const G=(s,y,w,h)=>[[e*1.4515,y,z(s-e*w/2)],[e*1.4515,y,z(s+e*w/2)],[e*1.4515,y+h,z(s+e*w/2)],[e*1.4515,y+h,z(s-e*w/2)]];A.push([G(E8S(t,e<0),1.115,.8,.2),[X,Y,256,64]]);for(const s of D8S(t)){A.push([G(s-.812,2.832,.205,.215),[i*100,224,96,120]]);if(H)A.push([G(s-.816,2.232,.206,.21),[s>4?132:0,350,125,128]])}}
  if(H){const Q=i?512:0,n=5;for(let j=0;j<n;j++){const f=(u,y)=>{const x=-1.02+.437*u;return[x,y,c.userData.L/2-d.L+noseZ(d,x,y)+.012]};A.push([[f(j/n,2.955),f((j+1)/n,2.955),f((j+1)/n,3.06),f(j/n,3.06)],[Q+j*400/n,144,400/n,64]])}}
  {const m=new THREE.Mesh(NG8[t+i+'/'+N]??=uv8(A,LBW,LBH),LM);m.geometry.keep=1;c.add(m)}
  SLM8??=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,70,40,.95)');g.addColorStop(.18,'rgba(255,30,20,.6)');g.addColorStop(1,'rgba(255,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);x.fillStyle='#ffd9a0';x.fillRect(27,29,10,7);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending})})();
  {const o=c.sl8={};for(const e of[1,-1]){const s=t=='ED'?2.07:1.84,X=e*1.456,a=z(s-e*.22),b=z(s+e*.22);const m=o[e]=new THREE.Mesh(LG8['s'+t+e]??=quads8([[[X,2.937,a],[X,2.937,b],[X,3.377,b],[X,3.377,a]]]),SLM8);m.geometry.keep=SLM8.keep=1;m.visible=false;c.add(m)}}r.l8.push(m)});
 // 尾燈：最後一節車頭外側兩顆，整片紅燈罩、裡面一顆亮點（ED801、ED831 照片）
 {const c=r.cars[N-1];if(c.userData.t8=='ED'){TLM8??=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d'),g=x.createRadialGradient(29,33,2,32,32,31);g.addColorStop(0,'#fff0b0');g.addColorStop(.2,'#ff9a3a');g.addColorStop(.36,'#ff2a1c');g.addColorStop(1,'#c0101a');x.fillStyle=g;x.beginPath();x.arc(32,32,31,0,7);x.fill();const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:t,alphaTest:.5,toneMapped:false})})();
  LG8.tl??=quads8([-1,1].map(e=>{const f=(a,b)=>{const x=e*.707+a*.143,y=1.915+b*.143;return[x,y,c.userData.L/2-d.L+noseZ(d,x,y)+.012]};return[f(-1,-1),f(1,-1),f(1,1),f(-1,1)]}));LG8.tl.keep=TLM8.keep=1;c.add(new THREE.Mesh(LG8.tl,TLM8))}}}
const D8C={g:'#3fe04c',r:'#ff3a2a',o:'#ffa53a'};
// 車種的字有綠、紅、橘不同版本。照片看得到的照車號（ED838 綠、ED801 橘），其餘不知道，用綠字
const KC8={837:'g',801:'o'};
let lt8=0;function led8(o){const now=performance.now()/1000,sk=st.k,dt=Math.max(0,Math.min(.1,now-lt8));lt8=now;for(const[slot,f]of[['me',o.self],['on',o.onc],['on2',o.onc2],['ov',o.ovt],['wt',o.wt]]){const r=TR_.get(slot);if(!r||!r.l8||!f)continue;const I=f.l8||{},k=slot=='on'||slot=='on2'?(sk=='S'?'N':'S'):sk,N=r.cars.length,set=I.set||(r.key.startsWith('emu800b')?881:801),K=D8C[KC8[set]||'g'];lab8(r,set,k);for(const c of r.cars){// 小零件（彈簧、格柵、把手…）近看才畫：手機 45 公尺、電腦 90 公尺內
   const nr=c.nr8??=c.children.find(m=>m.name=='near');if(nr){const a=c.position,b=cam.position,R=mob?45:90;nr.visible=(a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2<R*R}}
  for(const c of r.cars)door8t(c,e=>!!I.dr&&(c.userData.flip?-e:e)==I.dr,dt,I.op);
  for(const c of r.cars)if(c.sl8)for(const e of[1,-1])c.sl8[e].visible=!!I.dr&&(c.userData.flip?-e:e)==I.dr;
  // 車次（紅）→ 車種 → 路線（沒經過山、海線就跳過）→ 終點（橘）→ 終點英文 → 第幾車（紅）→ 第幾車英文
  const S=[];if(I.no)S.push(['n'+I.no,D8C.r,[I.no+'次']]);S.push(I.kq?['kq'+K,K,['區間快']]:['kc'+K,K,['區間車']]);if(I.via)S.push(['v'+I.via+K,K==D8C.o?D8C.g:K,[I.via]]);if(I.to){S.push(['t'+I.to,D8C.o,['往'+I.to]]);if(I.en)S.push(['e'+I.en,D8C.o,['To',I.en]])}S.push(0,1);const p=S[Math.floor(now/3)%S.length];
  r.l8.forEach((m,i)=>{const n=k=='S'?i+1:N-i;if(!r.cars[i].visible)return;const g=p===0?dot8('c'+n,D8C.r,['第'+n+'車']):p===1?dot8('C'+n,D8C.r,['Car '+n]):dot8(...p);if(m.material.map!==g)m.material.map=g})}}
{const g8=glowT;glowT=function(o){g8(o);led8(o)}}
