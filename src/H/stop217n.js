// ===== 新馬→樹林：停車標、車序牌。照 217 次影片（2026/10/29）逐面讀字、用軌道線形解出位置，資料在 M/stopN217.json =====
const SG217=window.R3DATA.stop25||{};
// 車序牌：寬、高、底色、字色、站名字色、款式
const NB217={白:[.21,.4,'#ecede8','#17181a','#5a5f63'],白紅:[.21,.4,'#ecede8','#c22f29','#5a5f63'],藍頂紅:[.21,.41,'#ecede8','#d0453a','#25303c','頂'],深藍:[.33,.4,'#1a2747','#eef0f2',0],小白:[.25,.25,'#ecede8','#17181a',0],方白:[.36,.36,'#e3e5e2','#17181a',0],
 直白:[.27,.46,'#e6e8e5','#17181a','#7c8184'],臺北:[.42,.46,'#eceeec','#1a1b1e',0,'底'],萬華:[.36,.34,'#0f1d3c','#f4f5f2',0],樹林:[.27,.5,'#e4e9ee','#17181a','#3a5f8c'],燈白:[.36,.36,'#ffffff','#ffffff',0,'燈'],板橋:[.36,.36,'#1f56b8','#f6f8fa',0,'燈']};
const ST217={
  // 停車標：深紫藍底、細紅框、白字三行。red＝二三行中間多一條紅線
  face:(lab,k)=>(c,w,h)=>{const bg={紫:'#2a2752',藍:'#1f3f8c',燈紫:'#3a2c8e',燈紅:'#b3242f'}[k.replace('紅線','')]||'#2a2752';c.fillStyle='#8f2c3a';c.fillRect(0,0,w,h);c.fillStyle=bg;c.fillRect(w*.035,h*.024,w*.93,h*.952);const n=lab==='?'?'':lab+'輛';
    [n,'電車','停車'].forEach((v,i)=>{if(v)txt(c,v,w/2,h*[.19,.48,.81][i],i||v.length<3?w*.38:w*.27,'#eef0f6','"Noto Sans TC","Microsoft JhengHei",sans-serif',700,w*.86)});if(/紅線/.test(k)){c.fillStyle='#b32b38';c.fillRect(w*.06,h*.615,w*.88,h*.045)}},
  sp:{客:[.5,.5,(c,w,h)=>{c.fillStyle='#f1f0ea';c.fillRect(0,0,w,h);txt(c,'客',w/2,h*.5,w*.78,'#17181a','"Noto Sans TC","Microsoft JhengHei",sans-serif',800)}],
    客直:[.3,.56,(c,w,h)=>{c.fillStyle='#e9e8e2';c.fillRect(0,0,w,h);txt(c,'客',w/2,h*.5,w*.74,'#17181a','"Noto Sans TC","Microsoft JhengHei",sans-serif',800)}],
    客燈:[.42,.42,(c,w,h)=>{c.fillStyle='#ffd58a';c.fillRect(0,0,w,h);txt(c,'客',w/2,h*.5,w*.74,'#5a4310','"Noto Sans TC","Microsoft JhengHei",sans-serif',800)}],
    DRC客:[.36,.52,(c,w,h)=>{c.fillStyle='#efefe9';c.fillRect(0,0,w,h);c.fillStyle='#17181a';c.fillRect(0,h*.32,w,h*.018);txt(c,'DRC',w/2,h*.17,h*.2,'#17181a','Arial',800,w*.84);txt(c,'客',w/2,h*.66,w*.66,'#17181a','"Noto Sans TC","Microsoft JhengHei",sans-serif',800)}],
    PP:[.62,.62,(c,w,h)=>{c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);c.rotate(Math.PI/4);c.fillStyle='#f0c766';c.fillRect(-w*.35,-h*.35,w*.7,h*.7);c.restore();txt(c,'PP',w/2,h*.5,w*.3,'#4a4233','Arial',800)}],
    DMU15:[.4,.72,(c,w,h)=>{c.fillStyle='#f0ede4';c.fillRect(0,0,w,h);c.fillStyle='#8c9aa6';c.fillRect(0,0,w,h*.27);txt(c,'羅東',w/2,h*.14,h*.17,'#25303c','"Noto Sans TC","Microsoft JhengHei",sans-serif',700);['Luodong','DMU','15車','停車處'].forEach((v,i)=>txt(c,v,w/2,h*(.304+i*.172),i?h*.15:h*.095,'#d8573c','"Noto Sans TC","Microsoft JhengHei",sans-serif',700,w*.88))}],
    DMU9:[.36,.98,(c,w,h)=>{c.fillStyle='#262338';c.fillRect(0,0,w,h);['9輛','DMU','停車','4輛','電車','停車'].forEach((v,i)=>txt(c,v,w/2,h*(.085+i*.166),w*.36,'#eceef2','"Noto Sans TC","Microsoft JhengHei",sans-serif',700,w*.86))}]}};
// 月台上往內縮到兩側都離邊緣 0.42 公尺以上；不在月台上的就立在地上，離每一股都要 1.95 公尺以上
function on217(t,s,q){const p=LF(t,s,q);for(const r of t.plat)if(inside(r.p,p[0],p[2]))return r.h+PY;return null}
function fit217(t,s,o,m=.42){const g=Math.sign(o)||1,ok=q=>Math.abs(q)>=1.95&&on217(t,s,q-m)!=null&&on217(t,s,q+m)!=null;
  for(let k=0;k<30;k++)for(const d of k?[g,-g]:[g]){const q=o+d*.2*k;if(Math.sign(q)===g&&ok(q))return[q,on217(t,s,q)??PY]}
  let q=Math.abs(o)<2.5?g*2.5:o;for(let i=0;i<24&&t.TD;i++){const p=LF(t,s,q);if(t.TD(p[0],p[2])>=1.95)break;q+=g*.3}return[q,null]}
function signs25(t,A,b){if(brOn&&t.s[0]<580300)return;if(!t.TD)trackDist(t);let lit=null;
  const face=(B,uv,s,o,y,w,h,f,d=.03)=>{const p=LF(t,s,o),q=p[3],X=e=>[p[0]+q.nx*e*f-q.dx*d*f,p[2]+q.nz*e*f-q.dz*d*f],l=X(-w/2),r=X(w/2);quad(B,[l[0],y-h/2,l[1]],[r[0],y-h/2,r[1]],[r[0],y+h/2,r[1]],[l[0],y+h/2,l[1]],[uv[0],uv[2],uv[1],uv[2],uv[1],uv[3],uv[0],uv[3]],[-q.dx*f,0,-q.dz*f])};
  const grey=[.52,.54,.54];
  for(const[n,E]of Object.entries(SG217)){for(const l of E.lamps||[])lampPost217(t,n,l);if(E.r[1]<t.s[0]||E.r[0]>=t.s[1])continue;const it=[];
    for(const[lab,S,o0,H,m,k]of E.i){if(S<t.s[0]||S>=t.s[1])continue;const[o,py]=fit217(t,S,o0),sp=ST217.sp[lab],num=k&&NB217[k];it.push({lab,s:S,o,g:Math.sign(o),y:Math.max(H,(py??GY+.4)+1.95),py,m,k,num,sp,w:num?num[0]:sp?sp[0]:/燈/.test(k)?.42:m==='桿'?.5:.36,h:num?num[1]:sp?sp[1]:/燈/.test(k)?.6:m==='桿'?.72:.53})}
    // 並排的牌（同一里程、橫距很近）不要疊在一起
    it.sort((a,c)=>a.s-c.s||a.o-c.o);for(let i=0;i<it.length;i++)for(let j=i+1;j<it.length&&it[j].s-it[i].s<1.5;j++){const a=it[i],c=it[j],need=(a.w+c.w)/2+.03,d=c.o-a.o;if(a.g===c.g&&Math.abs(d)<need&&Math.abs(a.y-c.y)<(a.h+c.h)/2){const e=(need-Math.abs(d))*(d<0?-1:1);if(c.g>0?e>0:e<0)c.o+=e;else a.o-=e}}
    for(const q of it){const L=/燈/.test(q.k||'')||q.lab==='PP'&&0;let B=b,AT=A;if(L){lit??={A:new Atlas,b:new Bl};B=lit.b;AT=lit.A}
      const Q=512,[W,Hh]=[Math.round(q.w*(q.num?220:240)),Math.round(q.h*(q.num?220:240))];let uf,ub;
      if(q.num){const[, ,bg,fg,nm,st_]=q.num;uf=ub=AT.get('nb'+n+q.k+q.lab,W,Hh,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);if(st_==='頂'){c.fillStyle='#9fb0bd';c.fillRect(0,0,w,h*.28)}if(st_==='底'){c.fillStyle='#26282b';c.fillRect(0,h*.9,w,h*.1)}if(nm)txt(c,n,w/2,h*.14,Math.min(h*.17,w*.36),nm,'"Noto Sans TC","Microsoft JhengHei",sans-serif',700,w*.86);const t_=q.lab==='□'?'':q.lab.replace(/[AB]$/,''),ab=/[AB]$/.test(q.lab)?q.lab.slice(-1):'';txt(c,t_,w/2,h*(nm?.62:.5),(nm?h*.52:h*.74)*(ab?.8:1),fg,'Arial',800,w*.88);if(ab)txt(c,ab,w/2,h*.9,h*.16,fg,'Arial',700)})}
      else if(q.sp)uf=AT.get('sp'+q.lab,W,Hh,q.sp[2]);else uf=AT.get('st'+q.lab+(q.k||'紫'),W,Hh,ST217.face(q.lab,q.k||'紫'));
      if(!ub)ub=q.lab==='PP'?uf:AT.get('back25',12,12,(c,w,h)=>{c.fillStyle='#34385a';c.fillRect(0,0,w,h)});
      if(q.lab!=='背')face(B,uf,q.s,q.o,q.y,q.w,q.h,1);else face(B,ub,q.s,q.o,q.y,q.w,q.h,1);face(B,ub,q.s,q.o,q.y,q.w,q.h,-1)}
    // 支架：雨棚下用吊的，露天立桿（同一處兩面以上共用一根桿子）
    const used=new Set;for(const q of it){if(used.has(q))continue;const p=LF(t,q.s,q.o),cv=q.py!=null&&/吊|柱|燈/.test(q.m)&&(/燈/.test(q.m)||mtT(q.s)||underCan(t,p[0],p[2],n,q.s));
      if(cv){used.add(q);const e=phAt(n,q.s,q.o),top=e?e[5].y+.12:Math.max(q.y+q.h/2+.3,4.1);if(top>q.y+q.h/2+.03)for(const d of q.w>.3?[-.12,.12]:[0])bar('col',PT_(t,q.s,q.o+d,q.y+q.h/2),PT_(t,q.s,q.o+d,stationRoof.at(t,LF(t,q.s,q.o+d),.03)?.lo??top),.028,[.3,.31,.32]);continue}
      const G_=it.filter(c=>!used.has(c)&&c.g===q.g&&Math.abs(c.s-q.s)<1.6&&Math.abs(c.o-q.o)<7.5&&(c===q||!/吊|柱|燈/.test(c.m)));if(!G_.includes(q))G_.push(q);G_.forEach(c=>used.add(c));
      const lo=Math.min(...G_.map(c=>c.o-c.w/2)),hi=Math.max(...G_.map(c=>c.o+c.w/2)),y=Math.max(...G_.map(c=>c.y)),hh=Math.max(...G_.map(c=>c.h)),one=hi-lo<1.05,s=q.s+.08,po=(()=>{if(!one)return(lo+hi)/2;const c=q.g>0?[hi+.55,lo-.55]:[lo-.55,hi+.55];const far=v=>{const p=LF(t,s,v);return t.TD(p[0],p[2])>=1.75};if(q.py==null)return c.find(far)??(lo+hi)/2;return c.find(v=>Math.abs(v)>1.95&&on217(t,s,v-.3)!=null&&on217(t,s,v+.3)!=null)??(lo+hi)/2})(),f=LF(t,s,po),y0=q.py??GY-.2;
      const cap=stationRoof.at(t,f,.11)?.lo??Infinity;
      cylz('col',f[0],f[2],y0-.05,Math.min(cap,y+hh/2+.22),q.m==='臂'?.1:.055,q.m==='臂'?.1:.05,q.m==='臂'?[.4,.47,.52]:grey,8);
      const a=one?Math.min(po,(lo+hi)/2):lo+.05,c=one?Math.max(po,(lo+hi)/2):hi-.05;for(const v of q.m==='臂'?[hh/2+.04]:[hh*.36,-hh*.36])bar('col',PT_(t,s,a,y+v),PT_(t,s,c,y+v),q.m==='臂'?.09:.035,q.m==='臂'?[.4,.47,.52]:grey)}}
  if(lit){const tx=lit.A.texture(lit.b,4);const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(lit.b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(lit.b.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(lit.b.u,2));g.setIndex(lit.b.i);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tx}));m.userData.tx=1;add(m)}}
