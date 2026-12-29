// ===== EMU800 車外顯示器與車廂號碼：照使用者 2026-12-25「車輛補充 2」A1、A3 =====
// 順序：車次 → 車種 → 路線 → 終點 → 終點英文 → 第幾車 → 第幾車英文。綠字／紅字各用在哪些車沒有查到，車種和路線先用綠字
const L8T=new Map;
function cacheLed8(key,t){
  // 每筆有一張 360 × 130 畫布。只淘汰已離開列車顯示器的舊字樣。
  if(L8T.size>=32){
    const used=new Set;
    for(const r of TR_.values())for(const [face] of r.l8||[])used.add(face.material.map);
    for(const [k,v] of L8T){
      if(used.has(v))continue;
      v.dispose();L8T.delete(k);
      if(L8T.size<32)break;
    }
  }
  L8T.set(key,t);
}
function dot8(key,col,lines){let t=L8T.get(key);if(t)return t;const W_=72,H_=26,l=document.createElement('canvas');l.width=W_;l.height=H_;const x=l.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.textBaseline='middle';
 if(lines.length>1){x.textAlign='left';lines.forEach((s,i)=>{x.font='500 12px "DejaVu Sans Mono","Courier New",monospace';x.fillText(s,2,i?19:6.5,68)})}else if(lines[0]){x.textAlign='center';x.font=(/^[\x20-\x7e]+$/.test(lines[0])?'500 21px "DejaVu Sans Mono","Courier New",monospace':'500 23px '+LCF8);x.fillText(lines[0],W_/2,H_/2+1,70)}
 const d=x.getImageData(0,0,W_,H_).data,K=5,c=document.createElement('canvas');c.width=W_*K;c.height=H_*K;const g=c.getContext('2d');g.fillStyle='#24262a';g.fillRect(0,0,c.width,c.height);for(let j=0;j<H_;j++)for(let i=0;i<W_;i++){const a=d[(j*W_+i)*4+3];g.fillStyle=a>95?col:'#3a3d42';g.beginPath();g.arc((i+.5)*K,(j+.5)*K,a>95?K*.46:K*.36,0,7);g.fill()}
 t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;cacheLed8(key,t);return t}
const quads8=(L)=>{const P=[],U=[],I=[];for(const v of L){const n=P.length/3;P.push(...v.flat());U.push(0,0,1,0,1,1,0,1);I.push(n,n+1,n+2,n,n+2,n+3)}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g};
const LG8={},NG8={};
function led8init(r,d){r.l8=[];r.cars.forEach((c,i)=>{const L=c.userData.L,H=i==0||i==r.cars.length-1,NL=H?2.42:0,Lb=L-NL,z=x=>L/2-NL-x,k=H?1:0;
  // 每側 2 面，窗戶上方
  LG8[k]??=quads8([-1,1].flatMap(e=>(H?[6.75,11.95]:[.365*Lb,.637*Lb]).map(x=>{const a=z(x+e*.235),b=z(x-e*.235),y0=3.115,y1=3.285,X=y=>e*(y<3.15?1.449:1.449-(y-3.15)*.139);return[[X(y0)+e*.006,y0,z(x)+(z(x)-z(x)+e*.235)],[X(y0)+e*.006,y0,z(x)-e*.235],[X(y1)+e*.006,y1,z(x)-e*.235],[X(y1)+e*.006,y1,z(x)+e*.235]]})));
  LG8[k].keep=1;const m=new THREE.Mesh(LG8[k],new THREE.MeshBasicMaterial({map:dot8('_','#000',['']),toneMapped:false}));c.add(m);
  // 門旁黃底黑字車廂號碼
  NG8[k]??=quads8([-1,1].flatMap(e=>DX8(k,Lb).map(x=>{const n=z(x-.86),X=e*1.4515;return[[X,2.9,n+e*.1],[X,2.9,n-e*.1],[X,3.1,n-e*.1],[X,3.1,n+e*.1]]})));
  NG8[k].keep=1;const q=new THREE.Mesh(NG8[k],LAMB({color:0xffffff}));c.add(q);r.l8.push([m,q])});
 const ln=r.cars.length;r.h8=[];for(const c of[r.cars[0],r.cars[ln-1]]){const m=pane('led800b',256,64,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#ff4a2c';c.font='700 50px "Noto Sans TC",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('區間車',w/2,h/2+2)},1),p=new THREE.Mesh(new THREE.PlaneGeometry(.52,.13),new THREE.MeshBasicMaterial({map:m.map,transparent:true,depthWrite:false,fog:false,toneMapped:false}));p.position.set(0,3.3,c.userData.L/2-d.L+noseZ(d,0,3.3)+.04);p.rotation.x=-.95;c.add(p);r.h8.push(p)}}
const no8=n=>pane('no8'+n,64,64,(c,w,h)=>{c.fillStyle='#e9e04a';c.fillRect(0,0,w,h);c.fillStyle='#26282a';c.font='800 52px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(n,w/2,h/2+3)}).map;
// 1 車在逆行方向的最前面（關山站「8」「6」停車位置牌的排法推的）
function led8(o){const now=performance.now()/1000,sk=st.k;for(const[slot,f]of[['me',o.self],['on',o.onc],['ov',o.ovt],['wt',o.wt]]){const r=TR_.get(slot);if(!r||!r.l8||!f)continue;const I=f.l8||{},k=slot=='on'?(sk=='S'?'N':'S'):sk,N=r.cars.length;
  const S=[];if(I.no)S.push(['n'+I.no,'#ff3a2a',[I.no+'次']]);S.push(I.kq?['kq','#3fe04c',['區間快']]:['kc','#3fe04c',['區間車']]);if(I.via)S.push(['v'+I.via,'#3fe04c',[I.via]]);if(I.to){S.push(['t'+I.to,'#ffa53a',['往'+I.to]]);if(I.en)S.push(['e'+I.en,'#ffa53a',['To',I.en]])}S.push(0,1);const p=S[Math.floor(now/3)%S.length];
  // 區間快的車頭顯示樣子沒有照片：不亮字
  r.h8.forEach(m=>m.visible=!I.kq);
  r.l8.forEach(([m,q],i)=>{const n=k=='S'?i+1:N-i;if(!r.cars[i].visible)return;const g=p===0?dot8('c'+n,'#ff3a2a',['第'+n+'車']):p===1?dot8('C'+n,'#ff3a2a',['Car '+n]):dot8(...p);if(m.material.map!==g){m.material.map=g}if(q.userData.n!==n){q.userData.n=n;q.material.map=no8(n);q.material.needsUpdate=true}})}}
{const g8=glowT;glowT=function(o){g8(o);led8(o)}}
