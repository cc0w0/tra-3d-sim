import * as THREE from 'three';
const $=i=>document.getElementById(i),G=JSON.parse($('geo').textContent),TX=window.TEX;
const mob=matchMedia('(pointer:coarse)').matches;
let Q=+(localGet('q')??(mob?1:2));
function localGet(k){try{return localStorage.getItem('r3d_'+k)}catch(e){return null}}
function localSet(k,v){try{localStorage.setItem('r3d_'+k,v)}catch(e){}}
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const GY=-.65,WY=-4.4,PY=1.08;
// ---------- renderer ----------
const cv=$('gl');
const ren=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.0;
ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;
const scene=new THREE.Scene();
const HAZE=new THREE.Color(0xc9d2d8);
scene.fog=new THREE.Fog(HAZE,60,2700);
const cam=new THREE.PerspectiveCamera(58,1,.4,7000);
const SUNAZ=140*Math.PI/180,SUNEL=43*Math.PI/180;
const SD=new THREE.Vector3(Math.sin(SUNAZ)*Math.cos(SUNEL),Math.sin(SUNEL),-Math.cos(SUNAZ)*Math.cos(SUNEL));
const sun=new THREE.DirectionalLight(0xfff3e2,3.3);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-95,right:95,top:95,bottom:-95,near:10,far:420});sun.shadow.bias=-.0004;sun.shadow.normalBias=.05;
scene.add(sun,sun.target,new THREE.HemisphereLight(0xdde4ec,0xa8a59c,2.1));
// ---------- textures -----------
const tl=new THREE.TextureLoader();const T={};let pend=0,loaded=0;
const an=Math.min(8,ren.capabilities.getMaxAnisotropy());
for(const k in TX){pend++;const t=tl.load(TX[k],()=>loaded++);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=an;if(k!='veg'&&k!='sky')t.wrapS=t.wrapT=THREE.RepeatWrapping;T[k]=t}
function ctex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=an;return t}
// ---------- materials ----------
const L=(o)=>new THREE.MeshLambertMaterial({vertexColors:true,...o});
function anti(m,k=.45){m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`vec3 t1=texture2D(map,vMapUv).rgb,t2=texture2D(map,vMapUv.yx*.173+.37).rgb;float nn=texture2D(map,vMapUv*.0137+.2).g,n2=texture2D(map,vMapUv.yx*.041).r;diffuseColor.rgb*=mix(t1,t2,${k.toFixed(2)})*(.62+.62*nn+.5*n2);`)};return m}
function mixG(m){m.onBeforeCompile=s=>{s.uniforms.g2={value:T.grass};s.fragmentShader='uniform sampler2D g2;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec3 d1=mix(texture2D(map,vMapUv).rgb,texture2D(map,vMapUv.yx*.173+.37).rgb,.4),g1=mix(texture2D(g2,vMapUv*1.3).rgb,texture2D(g2,vMapUv.yx*.21).rgb,.4);float n1=texture2D(map,vMapUv*.031).g,n2=texture2D(g2,vMapUv.yx*.0117+.3).g,n3=texture2D(map,vMapUv.yx*.19).g;float k=smoothstep(.13,.24,n1*.45+n2*.45+n3*.25);diffuseColor.rgb*=mix(d1*1.05,g1*1.05,k)*(.7+.9*n2);`)};return m}
const po=(n)=>({polygonOffset:true,polygonOffsetFactor:-n,polygonOffsetUnits:-n*2});
const M={
 ground:mixG(L({map:T.dirt})),grass:anti(L({map:T.grass,...po(1)})),earth:anti(L({map:T.earth,...po(1.5)}),.5),urban:anti(L({map:T.conc,...po(2)}),.6),
 asph:L({map:T.asph,...po(3)}),road1:L({map:T.road1,...po(4)}),road2:L({map:T.road2,...po(4)}),
 ballast:anti(L({map:T.ballast}),0),track:L({map:T.track,...po(2)}),conc:L({map:T.conc}),plat:L({map:T.plat}),yel:L({...po(3)}),
 col:L({}),corr:L({map:T.corr}),shop:L({map:T.shop}),office:L({map:T.office}),fab:L({map:T.fab}),forest:anti(L({map:T.forest}),.5),
 veg:L({color:0xc2c4bc,map:T.veg,alphaTest:.42,side:THREE.DoubleSide}),
 rail:new THREE.MeshStandardMaterial({color:0x9aa0a6,metalness:.92,roughness:.3}),
 water:new THREE.MeshStandardMaterial({color:0x2f4038,metalness:0,roughness:.22}),
 steel:L({}),
};
for(let i=0;i<6;i++)M['house'+i]=L({map:T['house'+i]});for(let i=0;i<3;i++)M['apt'+i]=L({map:T['apt'+i]});
M.veg.alphaToCoverage=true;M.veg.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
const NOCAST=new Set(['earth','ground','grass','urban','asph','road1','road2','ballast','track','yel','water','forest','rail']);
// --------- builder ------------
const BK=new Map();let ERA='';const eraObj={now:[],old:[]};let era=localGet('era')||'old';
function setEra(e){era=e;localSet('era',e);for(const k in eraObj)eraObj[k].forEach(o=>o.visible=k==e);document.querySelectorAll('[data-e]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.e==e));shT=null}
class Bl{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[];this.k=0}}
function bl(m,x,z){const c=m=='ground'?m:m+'|'+Math.floor((z+4000)/420)+'|'+Math.floor((x+4000)/700)+'|'+ERA;let b=BK.get(c);if(!b)BK.set(c,b=new Bl);return b}
const W1=[1,1,1];
// quad a,b,c,d ; hint normal
function quad(b,a,q,c,d,uv,h,col=W1,nn){
 let ux=q[0]-a[0],uy=q[1]-a[1],uz=q[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
 let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
 let f=h&&(nx*h[0]+ny*h[1]+nz*h[2])<0;if(f){nx=-nx;ny=-ny;nz=-nz}
 if(nn){[nx,ny,nz]=nn}
 const k=b.k;b.p.push(...a,...q,...c,...d);for(let i=0;i<4;i++){b.n.push(nx,ny,nz);b.c.push(col[0],col[1],col[2])}
 b.u.push(...uv);f?b.i.push(k,k+2,k+1,k,k+3,k+2):b.i.push(k,k+1,k+2,k,k+2,k+3);b.k+=4}
const UV=(a,b,c,d)=>[a,c,b,c,b,d,a,d];
function box(m,x,y,z,sx,sy,sz,yaw=0,col=W1,us=0,noB=true){ // center x,z ; y=bottom ; sx 橫 sz 縱(沿yaw方向)
 const b=bl(m,x,z),c=Math.cos(yaw),s=Math.sin(yaw),X=sx/2,Z=sz/2;
 const P=(a,h,d)=>[x+a*c+d*s,y+h,z-a*s+d*c];
 const u=us||1;
 const f=(A,B,C,D,n,w,h)=>quad(b,A,B,C,D,UV(0,w/u,0,h/u),n,col);
 f(P(-X,0,Z),P(X,0,Z),P(X,sy,Z),P(-X,sy,Z),[s,0,c],sx,sy);f(P(-X,0,-Z),P(X,0,-Z),P(X,sy,-Z),P(-X,sy,-Z),[-s,0,-c],sx,sy);
 f(P(X,0,-Z),P(X,0,Z),P(X,sy,Z),P(X,sy,-Z),[c,0,-s],sz,sy);f(P(-X,0,-Z),P(-X,0,Z),P(-X,sy,Z),P(-X,sy,-Z),[-c,0,s],sz,sy);
 f(P(-X,sy,-Z),P(X,sy,-Z),P(X,sy,Z),P(-X,sy,Z),[0,1,0],sx,sz);if(!noB)f(P(-X,0,-Z),P(X,0,-Z),P(X,0,Z),P(-X,0,Z),[0,-1,0],sx,sz)}
function bar(m,a,q,w,col){if(ERA=='old'&&w<.3&&!(w>.12&&w<.14)&&farR(a[0],a[2]))return; // 細桿 a→q
 const b=bl(m,a[0],a[2]);const d=new THREE.Vector3(q[0]-a[0],q[1]-a[1],q[2]-a[2]).normalize();const up=Math.abs(d.y)>.9?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0);
 const s=new THREE.Vector3().crossVectors(d,up).normalize().multiplyScalar(w/2),t=new THREE.Vector3().crossVectors(s,d).normalize().multiplyScalar(w/2);
 const o=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>[s.x*i+t.x*j,s.y*i+t.y*j,s.z*i+t.z*j]);
 for(let i=0;i<4;i++){const e=o[i],f=o[(i+1)%4];const A=[a[0]+e[0],a[1]+e[1],a[2]+e[2]],B=[a[0]+f[0],a[1]+f[1],a[2]+f[2]],C=[q[0]+f[0],q[1]+f[1],q[2]+f[2]],D=[q[0]+e[0],q[1]+e[1],q[2]+e[2]];quad(b,A,B,C,D,[0,0,1,0,1,1,0,1],[e[0]+f[0],e[1]+f[1],e[2]+f[2]],col)}}
function polyTop(m,rings,y,us,col=W1,one=false,down=false){
 const o=rings[0].map(p=>new THREE.Vector2(p[0],p[1])),hs=rings.slice(1).map(r=>r.map(p=>new THREE.Vector2(p[0],p[1])));
 if(o.length<3)return;let tr;try{tr=THREE.ShapeUtils.triangulateShape(o,hs)}catch(e){return}
 const all=o.concat(...hs);let b0=one?bl(m,all[0].x,all[0].y):null;
 const vm=one?all.map(p=>{b0.p.push(p.x,y,p.y);b0.n.push(0,down?-1:1,0);b0.u.push(p.x/us,p.y/us);b0.c.push(...col);return b0.k++}):null;
 for(const t of tr){const[a,b,c]=t.map(i=>all[i]);const w=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);const fl=(w>0)!==down;
  if(one){fl?b0.i.push(vm[t[0]],vm[t[2]],vm[t[1]]):b0.i.push(vm[t[0]],vm[t[1]],vm[t[2]])}
  else{const g=bl(m,(a.x+b.x+c.x)/3,(a.y+b.y+c.y)/3),k=g.k;for(const p of[a,b,c]){g.p.push(p.x,y,p.y);g.n.push(0,1,0);g.u.push(p.x/us,p.y/us);g.c.push(...col)}fl?g.i.push(k,k+2,k+1):g.i.push(k,k+1,k+2);g.k+=3}}}
const area=r=>{let a=0;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];a+=p[0]*q[1]-q[0]*p[1]}return a/2};
function skirt(m,r,y0,y1,out,us,col=W1,flip=1){const s=area(r)>0?1:-1,n=r.length,nr=[];
 for(let i=0;i<n;i++){const a=r[(i+n-1)%n],b=r[i],c=r[(i+1)%n];let nx=(c[1]-a[1])*s*flip,nz=-(c[0]-a[0])*s*flip,l=Math.hypot(nx,nz)||1;nr.push([nx/l,nz/l])}
 let u=0;for(let i=0;i<n;i++){const j=(i+1)%n,a=r[i],b=r[j],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.01)continue;
  const nx=(b[1]-a[1])*s*flip/l,nz=-(b[0]-a[0])*s*flip/l;
  const k=Math.max(1,Math.ceil(l/60));for(let q=0;q<k;q++){const f0=q/k,f1=(q+1)/k,L_=(p,f,nq)=>p;
   const A=[a[0]+(b[0]-a[0])*f0,a[1]+(b[1]-a[1])*f0],B=[a[0]+(b[0]-a[0])*f1,a[1]+(b[1]-a[1])*f1];
   const na=q==0?nr[i]:[nx,nz],nb=q==k-1?nr[j]:[nx,nz];
   quad(bl(m,A[0],A[1]),[A[0]+na[0]*out,y0,A[1]+na[1]*out],[B[0]+nb[0]*out,y0,B[1]+nb[1]*out],[B[0],y1,B[1]],[A[0],y1,A[1]],UV((u+l*f0)/us,(u+l*f1)/us,0,Math.hypot(out,y1-y0)/us),[nx,.2,nz],col)}u+=l}}
// ribbon: pts [[x,z]], hs|null
function norms(p){const n=p.length,o=[];for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)];let dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;o.push([-dz/l,dx/l])}return o}
function ribbon(m,p,hs,y,o0,o1,uv,col=W1,nh=[0,1,0],y2){const N=norms(p);let s=0;y2=y2??y;
 for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],na=N[i],nb=N[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),h0=hs?hs[i]:0,h1=hs?hs[i+1]:0;
  const v0=s/uv[1],v1=(s+l)/uv[1];
  quad(bl(m,a[0],a[1]),[a[0]+na[0]*o0,y+h0,a[1]+na[1]*o0],[a[0]+na[0]*o1,y2+h0,a[1]+na[1]*o1],[b[0]+nb[0]*o1,y2+h1,b[1]+nb[1]*o1],[b[0]+nb[0]*o0,y+h1,b[1]+nb[1]*o0],[0,v0,uv[0],v0,uv[0],v1,0,v1],typeof nh=='function'?nh(na):nh,col);s+=l}}
const thin=(p,k)=>p.filter((_,i)=>i%k==0||i==p.length-1);
const hx=c=>{const k=new THREE.Color(c);return[k.r,k.g,k.b]};
const tint=(c,v)=>[c[0]*v,c[1]*v,c[2]*v];
// ============= 建場景 =============
const steps=[];const step=(n,f)=>steps.push([n,f]);
step('地面、河川',()=>{
 for(const g of G.ground){polyTop('ground',g,GY-.03,7,W1,true);for(const r of g.slice(1))skirt('conc',r,WY-1,GY-.03,0,5,[.85,.85,.82],-1);if(g[0].length>8)skirt('conc',g[0],WY-1,GY-.03,0,5,[.85,.85,.82],1)}
 const hs=[];for(const w of G.water)polyTop('water',w,WY,10);
 for(const g of G.green)polyTop('grass',[g],GY-.01,6,[.95,1,.9],true);
 for(const g of G.urban)polyTop('urban',g,GY,8,[.86,.85,.83],true);
});
step('道路',()=>{
 for(const r of G.road){const hh=r.h,mx=hh?Math.max(...hh):0,mt=r.f?'conc':r.k==0?'asph':r.k==1?'road1':'road2',w=r.w/2;
  ribbon(mt,r.p,hh,GY+.02,-w,w,r.k==0?[r.w/5,5]:[1,14]);
  if(mx>.8){const dk=[.8,.8,.78];
   for(const s of[-1,1]){ribbon('conc',r.p,hh,GY+.02,s*w,s*w,[1,6],[.95,.95,.92],n=>[n[0]*s,0,n[1]*s],GY-1.1);}
   // 只在高處加護欄與橋底
   for(let i=0;i<r.p.length-1;i++){const p=r.p.slice(i,i+2),h=hh.slice(i,i+2);if(Math.min(...h)<.5)continue;
    for(const s of[-1,1]){const ph=r.f?1.2:.85;ribbon('conc',p,h,GY,s*w,s*w,[ph/6,6],W1,n=>[n[0]*s,0,n[1]*s],GY+ph);ribbon('conc',p,h,GY,s*(w-.22),s*(w-.22),[ph/6,6],W1,n=>[-n[0]*s,0,-n[1]*s],GY+ph);ribbon('conc',p,h,GY+ph,s*(w-.22),s*w,[.05,6])}
    if(Math.min(...h)>2.4)ribbon('conc',p,h,GY-1.15,-w,w,[w/3,6],[.55,.55,.54],[0,-1,0]);
    else for(const s of[-1,1]){const n=norms(p),b=bl('conc',p[0][0],p[0][1]);quad(b,[p[0][0]+n[0][0]*s*w,GY,p[0][1]+n[0][1]*s*w],[p[1][0]+n[1][0]*s*w,GY,p[1][1]+n[1][1]*s*w],[p[1][0]+n[1][0]*s*w,GY+h[1],p[1][1]+n[1][1]*s*w],[p[0][0]+n[0][0]*s*w,GY+h[0],p[0][1]+n[0][1]*s*w],[0,0,2,0,2,.4,0,.4],[n[0][0]*s,0,n[0][1]*s])}}
   let s=0;for(let i=1;i<r.p.length;i++){s+=Math.hypot(r.p[i][0]-r.p[i-1][0],r.p[i][1]-r.p[i-1][1]);if(hh[i]>2.6&&s>26){const[x,z]=r.p[i];if(nearRail(x,z)<4.2)continue;s=0;const n=norms(r.p)[i],y=Math.atan2(-n[1],n[0]);
     box('conc',x,GY-.3,z,Math.min(r.w*.45,5),hh[i]-1.9+.3,1.5,y,[.9,.9,.88],5);if(r.w>5)box('conc',x,GY+hh[i]-2.1,z,r.w*.86,1,1.8,y,[.88,.88,.86],5,false)}}
  }}
});
// 鐵軌
const railG={};function hashAdd(x,z){const k=(x/12|0)+','+(z/12|0);(railG[k]??=[]).push(x,z)}
for(const p of[G.S,G.N,...G.R.filter(r=>!r.h).map(r=>r.p)])for(let i=0;i<p.length-1;i++){const l=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]),n=Math.ceil(l/3);for(let k=0;k<n;k++)hashAdd(p[i][0]+(p[i+1][0]-p[i][0])*k/n,p[i][1]+(p[i+1][1]-p[i][1])*k/n)}
function nearRail(x,z){let m=99;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const l=railG[((x/12|0)+a)+','+((z/12|0)+b)];if(l)for(let i=0;i<l.length;i+=2)m=Math.min(m,Math.hypot(l[i]-x,l[i+1]-z))}return m}
function track(p,hs,g,idx,br){const ga=g?.7535:.5685,y=0;
 if(!hs||1)ribbon('track',p,hs,-.172+idx*.0004,-1.5,1.5,[1,4.8]);
 for(const s of[-1,1]){const c=s*ga;ribbon('rail',p,hs,0,c-.034,c+.034,[1,1]);const rust=hx(0x4d4038);
  ribbon('col',p,hs,-.005,c-.034,c-.05,[1,1],rust,n=>[-n[0],0,-n[1]],-.17);ribbon('col',p,hs,-.005,c+.034,c+.05,[1,1],rust,n=>[n[0],0,n[1]],-.17)}}
step('鋪鐵軌',()=>{
 for(const b of G.bal){polyTop('ballast',b,-.2,2.6,W1,true);for(const r of b)skirt('ballast',r,GY-.05,-.2,r==b[0]?.8:.3,2.6,[.92,.92,.92],r==b[0]?1:-1)}
 track(thin(G.S,2),null,0,1);track(thin(G.N,2),null,0,2);G.R.forEach((r,i)=>track(r.p,r.h,r.g,i%9+3,r.br));
 for(const b of G.bridge){polyTop('conc',[b.p],b.t?-.21:GY+.01,5,[.85,.85,.83],true);skirt('conc',b.p,b.t?-1.7:GY-1.4,b.t?-.21:GY+.01,0,5,[.8,.8,.78]);if(b.t)for(let i=0;i<b.p.length;i++){}}
 // 高鐵高架
 const el=[];G.R.forEach((r,i)=>{if(r.h&&r.g)r.p.forEach((p,k)=>{if(r.h[k]>1)el.push([p[0],p[1],i])})});
 G.R.forEach((r,ri)=>{if(!r.h||!r.g)return;let acc=0;const N=norms(r.p);
  for(let i=0;i<r.p.length-1;i++){const h=[r.h[i],r.h[i+1]];if(Math.max(...h)<.3)continue;const p=[r.p[i],r.p[i+1]];
   ribbon('conc',p,h,-.2-ri*.003,-2.7,2.7,[1,6],[.95,.95,.93]);if(h[0]>3)ribbon('conc',p,h,-2.9,-1.7,1.7,[.6,6],[.5,.5,.5],[0,-1,0]);
   for(const s of[-1,1]){const n=N[i],qx=p[0][0]+n[0]*s*4.5,qz=p[0][1]+n[1]*s*4.5;if(el.some(e=>e[2]!=ri&&Math.hypot(e[0]-qx,e[1]-qz)<8&&((e[0]-p[0][0])*n[0]+(e[1]-p[0][1])*n[1])*s>1))continue;
    ribbon('conc',p,h,-1,s*2.7,s*2.7,[.4,6],[.98,.98,.95],n=>[n[0]*s,0,n[1]*s],.9);ribbon('conc',p,h,-.2,s*2.5,s*2.5,[.2,6],[.9,.9,.88],n=>[-n[0]*s,0,-n[1]*s],.9);ribbon('conc',p,h,-2.9,s*1.7,s*2.7,[.4,6],[.8,.8,.78],n=>[n[0]*s,-.4,n[1]*s],-1);
    if(h[0]<3.2)ribbon('conc',p,h,-4,s*2.7,s*2.7,[.6,6],[.9,.9,.88],n=>[n[0]*s,0,n[1]*s],-1)}
   acc+=Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]);if(acc>34&&h[1]>3.4&&ri%2==0){acc=0;const n=N[i+1];if(nearRail(...p[1])>4)box('conc',p[1][0],GY-.3,p[1][1],2.6,h[1]-2.6+1,2.2,Math.atan2(-n[1],n[0]),[.93,.93,.9],5)}}});
});
// 房屋
const apron=[0xd8dde0,0xc9d2cf,0xbfc9d4,0xd9d2c0,0xaebfb4],roofc=[0x3f6f58,0x8b3a32,0x4d6f92,0x9aa0a2,0x7a8a86,0xb5b8b6].map(hx);
const tanks=[];
function house(e){const h=e[4],st=e[5],sh=e[6],q=[e[0],e[1],e[2],e[3]],cx=(q[0][0]+q[2][0])/2,cz=(q[0][1]+q[2][1])/2,w=Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1]),d=Math.hypot(q[2][0]-q[1][0],q[2][1]-q[1][1]);
 const y0=GY,y1=GY+h,v=.82+rnd()*.3,col=[v,v*.99,v*.97],nr=nearRail(cx,cz),dS=distS(cx,cz);
 const side=(i,m,uv,a,b,c)=>{const p=q[i],r=q[(i+1)%4];const nx=(p[0]+r[0])/2-cx,nz=(p[1]+r[1])/2-cz;quad(bl(m,cx,cz),[p[0],a,p[1]],[r[0],a,r[1]],[r[0],b,r[1]],[p[0],b,p[1]],uv,[nx,0,nz],c||col)};
 if(sh){const c=hx(apron[Math.floor(rnd()*5)]),rc=roofc[Math.floor(rnd()*6)],rg=y1+w*.12;
  for(let i=0;i<4;i++)side(i,'corr',UV(0,(i%2?d:w)/3,0,h/3),y0,y1,c);side(0,'shop',UV(0,Math.round(w/4.8)/4||.25,0,1),y0,y0+3.6);
  const A=[(q[0][0]+q[1][0])/2,rg,(q[0][1]+q[1][1])/2],B=[(q[2][0]+q[3][0])/2,rg,(q[2][1]+q[3][1])/2],b=bl('corr',cx,cz),P=i=>[q[i][0],y1,q[i][1]];
  quad(b,P(0),A,B,P(3),[0,0,0,w/6,d/3,w/6,d/3,0],[0,1,0],rc);quad(b,P(1),A,B,P(2),[0,0,0,w/6,d/3,w/6,d/3,0],[0,1,0],rc);
  quad(b,P(0),P(1),A,A,[0,0,w/3,0,w/6,1,w/6,1],[A[0]-cx,0,A[2]-cz],c);quad(b,P(3),P(2),B,B,[0,0,w/3,0,w/6,1,w/6,1],[B[0]-cx,0,B[2]-cz],c);return}
 const m='house'+st,u=Math.max(1,Math.round(w/4.8))*.5,u0=Math.floor(rnd()*2)*.5,v0=Math.floor(rnd()*2)*.5,vv=(h-3.2)/6.4;
 side(0,'shop',UV(Math.floor(rnd()*4)/4,Math.floor(rnd()*4)/4+.25*Math.max(1,Math.round(w/4.8)),0,1),y0,y0+3.2);
 side(0,m,UV(u0,u0+u,v0,v0+vv),y0+3.2,y1);side(2,m,UV(u0+.5,u0+.5+u,v0,v0+h/6.4),y0,y1,tint(col,.93));
 const g=.72+rnd()*.3;for(const i of[1,3])side(i,'conc',UV(rnd(),rnd()+d/6,0,h/6),y0,y1,[g,g*.99,g*.96]);
 const b=bl('conc',cx,cz);quad(b,...q.map(p=>[p[0],y1,p[1]]),UV(0,w/5,0,d/5),[0,1,0],[.8,.8,.78]);
 if(dS<330&&rnd()<.55){ // 頂樓鐵皮
  const a0=rnd()*.3,a1=a0+.45+rnd()*.25,mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],r=[mix(q[0],q[3],a0),mix(q[1],q[2],a0),mix(q[1],q[2],a1),mix(q[0],q[3],a1)],rc=roofc[Math.floor(rnd()*6)],wc=hx(apron[Math.floor(rnd()*5)]),H=2.5,c2=bl('corr',cx,cz);
  const op=rnd()<.4;for(let i=0;i<4;i++){if(op&&i==0)continue;const p=r[i],s=r[(i+1)%4],hp=y1+H+(i==0?.5:0);quad(c2,[p[0],y1,p[1]],[s[0],y1,s[1]],[s[0],y1+H+((i==1||i==2)?0:.5)*(i==1?0:1),s[1]],[p[0],y1+H+(i==0||i==1?.5:0),p[1]],UV(0,1.6,0,.9),[(p[0]+s[0])/2-(r[0][0]+r[2][0])/2,0,(p[1]+s[1])/2-(r[0][1]+r[2][1])/2],wc)}
  quad(c2,[r[0][0],y1+H+.5,r[0][1]],[r[1][0],y1+H+.5,r[1][1]],[r[2][0],y1+H,r[2][1]],[r[3][0],y1+H,r[3][1]],UV(0,w/3,0,2),[0,1,0],rc)}
 else if(dS<330){for(let i=0;i<4;i++){const p=q[i],s=q[(i+1)%4];quad(b,[p[0],y1,p[1]],[s[0],y1,s[1]],[s[0],y1+.9,s[1]],[p[0],y1+.9,p[1]],UV(0,1,0,.2),[(p[0]+s[0])/2-cx,0,(p[1]+s[1])/2-cz],col);}}
 if(dS<260&&rnd()<.42)tanks.push([cx+(rnd()-.5)*2,y1+(rnd()<.5?1:.6),cz+(rnd()-.5)*2])}
function distS(x,z){let m=1e9;for(let i=0;i<G.S.length;i+=12){const d=(G.S[i][0]-x)**2+(G.S[i][1]-z)**2;if(d<m)m=d}return Math.sqrt(m)}
function polyB(b,i){const r=b.p,k=b.k,h=b.h;let y0=GY,y1=GY+h,cx=r[0][0],cz=r[0][1];const s=area(r)>0?1:-1,v=.86+rnd()*.22,col=[v,v,v*.98];
 const wall=(m,a,c,us,vs,cl,min=0,vo=0)=>{for(let q=0;q<r.length;q++){const p=r[q],t=r[(q+1)%r.length],l=Math.hypot(t[0]-p[0],t[1]-p[1]);if(l<.05)continue;const n=[(t[1]-p[1])*s,0,-(t[0]-p[0])*s];let mm=m,U=us?Math.max(us/2,Math.round(l/us*2)*us/2)/us:1,cc=cl;if(l<min){mm='conc';U=l/6;cc=tint(cl,.95)}
   quad(bl(mm,p[0],p[1]),[p[0],a,p[1]],[t[0],a,t[1]],[t[0],c,t[1]],[p[0],c,p[1]],UV(0,U,vo,vo+(c-a)/vs),n,cc)}};
 if(k=='roof'){polyTop('corr',[r],y1,4,roofc[3],true);polyTop('corr',[r],y1-.1,4,[.5,.5,.5],true,true);for(const p of r)box('col',p[0]*.96+r[0][0]*.04,GY,p[1]*.96+r[0][1]*.04,.25,h,.25,0,[.6,.6,.6]);return}
 if(k=='tank'){wall('conc',y0,y1,6,6,[1.2,1.2,1.2]);polyTop('conc',[r],y1,6,[1.2,1.2,1.2],true);return}
 if(k=='fab'){wall('fab',y0,y1,24,24,[1,1,1]);polyTop('conc',[r],y1,8,[1,1,1],true);const n=Math.min(14,Math.abs(area(r))/700);const xs=r.map(p=>p[0]),zs=r.map(p=>p[1]);for(let q=0;q<n;q++){const t=rnd(),a=r[Math.floor(rnd()*r.length)],c=r[Math.floor(rnd()*r.length)];const x=a[0]+(c[0]-a[0])*(.2+t*.6),z=a[1]+(c[1]-a[1])*(.2+t*.6);box('fab',x,y1,z,8+rnd()*14,3+rnd()*4,8+rnd()*10,.5,[.9,.93,.95],20)}return}
 if(k=='shed'){wall('corr',y0,y1,3,3,hx(apron[i%5]));polyTop('corr',[r],y1,4,roofc[i%6],true);return}
 if(k=='temple'){wall('conc',y0,y1-2,6,6,[1.1,.75,.6]);polyTop('corr',[r],y1-1.5,3,hx(0xb5602c),true);skirt('corr',r,y1-2.4,y1-1.5,.9,3,hx(0xc06a30));return}
 if(k=='office'||k=='nz'){wall('office',y0,y1,14,25,k=='nz'?[1.1,1.08,1.02]:[1.05,1.05,1.05],2.5);polyTop('conc',[r],y1,6,W1,true);return}
 const id=k=='house'?null:'apt'+((i*7)%3);
 if(id){wall('shop',y0,y0+4,19.2,4,col,2.5);wall(id,y0+4,y1,12.8,12.8,col,4.2)}else{wall('shop',y0,y0+3.2,19.2,3.2,col,2);wall('house'+i%6,y0+3.2,y1,9.6,6.4,col,2.4)}
 polyTop('conc',[r],y1,6,[.85,.85,.83],true);
 wall('conc',y1,y1+1.1,6,6,col);for(let q=0;q<r.length;q++){}
 if(k!='house'){let mx=0,mz=0;for(const p of r){mx+=p[0];mz+=p[1]}mx/=r.length;mz/=r.length;const e=r[1],yaw=Math.atan2(-(e[1]-r[0][1]),e[0]-r[0][0]);if(inside(r,mx,mz)){box('conc',mx,y1,mz,6,k=='tower'?5.5:3.2,7,yaw,col,6);if(k=='tower')box('conc',mx,y1+5.5,mz,4,2.4,4,yaw,col,6);for(let q=0;q<3;q++)tanks.push([mx+Math.cos(yaw)*(5+q*1.7),y1+1,mz-Math.sin(yaw)*(5+q*1.7)])}}}
function inside(r,x,z){let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
step('蓋房子（真實輪廓）',()=>{G.B.forEach((b,i)=>{ERA=/TSMC|Fab22/.test(b.n)?'now':'';polyB(b,i);ERA=''})});
step('蓋房子（沿路補透天厝）',()=>{for(const e of G.H)if(e)house(e);
 const g=new THREE.CylinderGeometry(.62,.62,1.5,10),m=new THREE.MeshLambertMaterial({color:0xd4d8da}),im=new THREE.InstancedMesh(g,m,tanks.length),o=new THREE.Matrix4;tanks.forEach((t,i)=>{o.makeTranslation(t[0],t[1]+.4,t[2]);im.setMatrixAt(i,o)});im.castShadow=true;im.frustumCulled=false;scene.add(im)});
step('種樹、半屏山',()=>{
 const sz=[8.5,8.5,9,10,2.6,1.35];
 const pl=(x,y,z,k,s,far)=>{const H=sz[k]*s,W=H*(k==5?1.5:k==4?1.35:1),u=(k%3)/3,v=k<3?.5:0,b=bl('veg',x,z),a=rnd()*3.14,cv=.72+rnd()*.42,c=[cv*(.96+rnd()*.16),cv,cv*(.9+rnd()*.14)],e=.004,m=k==4?H*.07:0;
  for(const t of(far?[0]:[0,1])){const dx=Math.cos(a+t*1.57)*W/2,dz=Math.sin(a+t*1.57)*W/2;quad(b,[x-dx,y-m,z-dz],[x+dx,y-m,z+dz],[x+dx,y+H-m,z+dz],[x-dx,y+H-m,z-dz],UV(u+e,u+1/3-e,v+e,v+.5-e),null,c,[SD.x*.35,.85,SD.z*.35])}};
 for(const t of G.T){const hill=t[4]==-1;pl(t[0],GY+hillAt(t[0],t[1])-(hill?.6:.05),t[1],t[2],t[3]*(hill?1.05:1),hill&&distS(t[0],t[1])>500)}
 for(const t of G.BU)pl(t[0],GY-.05,t[1],t[2],t[3]);
 // 山
 const h=G.hill,nz=h.length,nx=h[0].length,b=new Bl;const id={};const Y=(i,j)=>{const v=h[j]?.[i]??0;return v};
 const sub=2,st=40/sub;for(let j=0;j<(nz-1)*sub;j++)for(let i=0;i<(nx-1)*sub;i++){const x=-3200+i*st,z=-3600+j*st;const c=[[x,z],[x+st,z],[x+st,z+st],[x,z+st]].map(p=>[p[0],hillAt(...p),p[1]]);if(Math.max(...c.map(p=>p[1]))<.25)continue;
  const f=bl('forest',x,z),k=f.k;for(const p of c){f.p.push(p[0],p[1]+GY-.25,p[2]);const e=12,gx=hillAt(p[0]+e,p[2])-hillAt(p[0]-e,p[2]),gz=hillAt(p[0],p[2]+e)-hillAt(p[0],p[2]-e),l=Math.hypot(gx,2*e,gz);f.n.push(-gx/l,2*e/l,-gz/l);f.u.push(p[0]/22,p[2]/22);f.c.push(1,1,1)}f.i.push(k,k+2,k+1,k,k+3,k+2);f.k+=4}
});
function hillAt(x,z){const h=G.hill,i=(x+3200)/40,j=(z+3600)/40,a=Math.floor(i),b=Math.floor(j),u=i-a,v=j-b,g=(p,q)=>h[q]?.[p]??0;const s=u*u*(3-2*u),t=v*v*(3-2*v);return(g(a,b)*(1-s)+g(a+1,b)*s)*(1-t)+(g(a,b+1)*(1-s)+g(a+1,b+1)*s)*t}
// ============= 煉油廠 =============
const farR=(x,z)=>ERA=='old'&&distS(x,z)>400;
function cyl(m,x,y0,z,r0,r1,h,n,col,us=6,cap=true){if(farR(x,z)){if(h<.12)return;n=Math.max(7,n>>1)}const b=bl(m,x,z);let p=null;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);const q=[x+c*r0,y0,z+s*r0,x+c*r1,y0+h,z+s*r1,c,s];if(p){const k=b.k,U=2*Math.PI*r0/us;b.p.push(p[0],p[1],p[2],q[0],q[1],q[2],q[3],q[4],q[5],p[3],p[4],p[5]);b.n.push(p[6],0,p[7],q[6],0,q[7],q[6],0,q[7],p[6],0,p[7]);b.u.push(U*(i-1)/n,0,U*i/n,0,U*i/n,h/us,U*(i-1)/n,h/us);for(let j=0;j<4;j++)b.c.push(...col);b.i.push(k,k+2,k+1,k,k+3,k+2);b.k+=4;
  if(cap){const t=b.k;b.p.push(x,y0+h,z,p[3],p[4],p[5],q[3],q[4],q[5]);b.n.push(0,1,0,0,1,0,0,1,0);b.u.push(0,0,1,0,1,1);for(let j=0;j<3;j++)b.c.push(...col);b.i.push(t,t+2,t+1);b.k+=3}}p=q}}
function hcyl(x,y,z,r,l,yaw,col){const n=10,b=bl('col',x,z),dx=Math.sin(yaw),dz=Math.cos(yaw);for(let i=0;i<n;i++){const f=j=>{const a=j/n*6.2832;return[Math.cos(a),Math.sin(a)]},[c0,s0]=f(i),[c1,s1]=f(i+1),P=(c,s,t)=>[x+dz*c*r+dx*t,y+s*r,z-dx*c*r+dz*t];quad(b,P(c0,s0,-l/2),P(c1,s1,-l/2),P(c1,s1,l/2),P(c0,s0,l/2),[0,0,1,0,1,1,0,1],[dz*(c0+c1),s0+s1,-dx*(c0+c1)],col);for(const e of[-1,1]){const t=[x+dx*e*(l/2+r*.35),y,z+dz*e*(l/2+r*.35)];quad(b,P(c0,s0,e*l/2),P(c1,s1,e*l/2),t,t,[0,0,1,0,1,1,0,1],[dx*e,0,dz*e],col,[dx*e,0,dz*e])}}}
const FL=[],ST_=[.62,.65,.66],DK=[.2,.21,.22],WH=[.86,.87,.86],RD_=[.55,.1,.08];
function lattice(x,z,h,w,riser,cols){const sg=[[-1,-1],[1,-1],[1,1],[-1,1]],n=Math.round(h/6.5),W=t=>w/2*(1-t)+.55*t,P=(k,t)=>[x+sg[k][0]*W(t),GY+h*t,z+sg[k][1]*W(t)];for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,c=cols[Math.floor(i/n*cols.length)];for(let k=0;k<4;k++){const j=(k+1)%4;bar('col',P(k,a),P(k,b),.34-.16*a,c);bar('col',P(k,a),P(j,b),.13,c);bar('col',P(j,a),P(k,b),.13,c);bar('col',P(k,b),P(j,b),.13,c)}}
 cyl('col',x,GY,z,riser,riser,h+4,8,cols[0],6)}
function column(x,z,r,h,col){cyl('col',x,GY,z,r,r,h,12,col);const ph=Math.max(5,h/6);for(let y=ph;y<h;y+=ph){cyl('col',x,GY+y,z,r+.95,r+.95,.14,10,DK);cyl('col',x,GY+y+1,z,r+.95,r+.95,.07,10,[.5,.42,.12],6,false)}bar('col',[x+r+.25,GY,z],[x+r+.25,GY+h+1,z],.3,DK);cyl('col',x,GY+h,z,r,r*.3,r*.6,10,col);bar('col',[x-r-.3,GY+h*.9,z+.3],[x-r-.3,GY+4,z+.3],.32,ST_)}
function stack(x,z,r,h,stripe){const n=stripe?9:1;for(let i=0;i<n;i++)cyl('col',x,GY+h*i/n,z,r*(1.25-.35*i/n),r*(1.25-.35*(i+1)/n),h/n,12,stripe&&i>=n-5?(i%2?WH:RD_):(stripe?[.7,.7,.68]:[.5,.47,.43]),6,i==n-1)}
function sframe(x,z,w,d,fl,yaw){const c=Math.cos(yaw),s=Math.sin(yaw),P=(a,y,b)=>[x+a*c+b*s,GY+y,z-a*s+b*c],H=4.2,col=[.42,.44,.45];const nx=Math.round(w/6),nz=Math.round(d/6);for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)bar('col',P(-w/2+i*w/nx,0,-d/2+j*d/nz),P(-w/2+i*w/nx,fl*H,-d/2+j*d/nz),.3,col);
 for(let f=1;f<=fl;f++){for(let i=0;i<=nx;i++)bar('col',P(-w/2+i*w/nx,f*H,-d/2),P(-w/2+i*w/nx,f*H,d/2),.28,col);for(let j=0;j<=nz;j++)bar('col',P(-w/2,f*H,-d/2+j*d/nz),P(w/2,f*H,-d/2+j*d/nz),.28,col);for(const e of[-1,1])bar('col',P(-w/2,f*H+1.05,e*d/2),P(w/2,f*H+1.05,e*d/2),.07,[.6,.5,.12]);
  for(let q=0;q<nx;q++)if(rnd()<.75){const p=P(-w/2+(q+.5)*w/nx,(f-1)*H+1.7,(rnd()-.5)*d*.4);hcyl(p[0],p[1],p[2],.7+rnd()*.5,d*.62,yaw,rnd()<.5?ST_:WH)}}
 bar('col',P(w/2+1,0,-d/2),P(w/2+1,fl*H,d/2),.6,DK)}
function heater(x,z,yaw){box('conc',x,GY+2.4,z,8,9,13,yaw,[.62,.6,.56],5);for(const a of[-3,3])for(const b of[-5,5])box('col',x+a*Math.cos(yaw)+b*Math.sin(yaw),GY,z-a*Math.sin(yaw)+b*Math.cos(yaw),.5,2.5,.5,yaw,DK);box('col',x,GY+11.4,z,3.4,4,5,yaw,[.5,.48,.45]);stack(x,z,1.3,34+rnd()*10,false)}
function tank(x,z,r,h,col,fl){cyl('conc',x,GY,z,r,r,h,36,col,7,!fl);if(fl)cyl('conc',x,GY+h-2.4,z,r-.2,r-.2,.1,36,[.5,.5,.5],7);else cyl('conc',x,GY+h,z,r,.4,r*.09,36,tint(col,1.03),7,false);cyl('col',x,GY+h+.9,z,r+.05,r+.05,.09,36,[.75,.75,.74],7,false);cyl('col',x,GY+h-1.2,z,r+.35,r+.35,.18,36,tint(col,.75),7,false);
 const a0=rnd()*6;let p=null;for(let i=0;i<=10;i++){const a=a0+i*.1*18/r,q=[x+Math.cos(a)*(r+.6),GY+h*i/10,z+Math.sin(a)*(r+.6)];if(p){bar('col',p,q,.35,[.6,.6,.58]);bar('col',[p[0],p[1]+1,p[2]],[q[0],q[1]+1,q[2]],.07,[.62,.5,.14])}p=q}}
function rack(p,n,h,w){const N=norms(p);for(let i=0;i<p.length;i++){const[x,z]=p[i],u=N[i],c=[.6,.61,.6];for(const s of[-1,1])bar('steel',[x+u[0]*w/2*s,GY,z+u[1]*w/2*s],[x+u[0]*w/2*s,GY+h+.6,z+u[1]*w/2*s],.26,c);for(const y of[h-1.7,h])bar('steel',[x-u[0]*w/2,GY+y,z-u[1]*w/2],[x+u[0]*w/2,GY+y,z+u[1]*w/2],.24,c)}
 const cl=[[.72,.73,.73],[.8,.8,.78],[.55,.57,.58],[.62,.4,.3],[.74,.74,.7],[.45,.5,.46]];for(let i=0;i<p.length-1;i++)for(let k=0;k<n*2;k++){const y=(k<n?h:h-1.7)+.35,o=-w/2+.45+(k%n)*(w-.9)/(n-1),a=p[i],b=p[i+1];bar('steel',[a[0]+N[i][0]*o,GY+y,a[1]+N[i][1]*o],[b[0]+N[i+1][0]*o,GY+y,b[1]+N[i+1][1]*o],.24+((k*7)%5)*.055,cl[(k*5+1)%6])}}
function wallRed(p){const N=norms(p);for(let i=0;i<p.length-1;i++){const q=[p[i],p[i+1]];for(const s of[-1,1]){const A=p[i],B=p[i+1],u=N[i],v=N[i+1],e=s*.13;quad(bl('brick',A[0],A[1]),[A[0]+u[0]*e,GY-.1,A[1]+u[1]*e],[B[0]+v[0]*e,GY-.1,B[1]+v[1]*e],[B[0]+v[0]*e,GY+2.05,B[1]+v[1]*e],[A[0]+u[0]*e,GY+2.05,A[1]+u[1]*e],UV(i*2.4,i*2.4+2.4,0,.86),[u[0]*s,0,u[1]*s])}ribbon('conc',q,null,GY+2.05,-.17,.17,[.1,4],[1,1,.97]);
  if(i%2==0){const[x,z]=p[i],u=N[i];box('conc',x,GY,z,.42,2.15,.42,Math.atan2(-u[1],u[0]),[1.15,1.15,1.12],4)}
  const f=(k,o,y)=>[p[k][0]+N[k][0]*o,GY+y,p[k][1]+N[k][1]*o];bar('col',f(i,0,2.05),f(i,.62,3.15),.09,[.82,.82,.8]);bar('col',f(i,0,2.05),f(i,-.62,3.15),.09,[.82,.82,.8]);for(const[o,y]of[[.62,3.15],[-.62,3.15],[.32,2.6],[-.32,2.6]])bar('col',f(i,o,y),f(i+1,o,y),.055,[.8,.79,.76])}}
const FLM=ctex(64,128,(c,w,h)=>{for(const[a,col]of[[1,'rgba(255,96,16,.55)'],[.74,'rgba(255,140,30,.8)'],[.45,'rgba(255,214,110,.95)']]){c.fillStyle=col;c.beginPath();c.moveTo(w/2,h);c.bezierCurveTo(w/2-34*a,h-10,w/2-26*a,h-70*a,w/2+6*a,h-122*a);c.bezierCurveTo(w/2+8*a,h-80*a,w/2+34*a,h-40*a,w/2,h);c.fill()}});
const board=(w,h,px,f)=>new THREE.MeshLambertMaterial({map:ctex(px,Math.round(px*h/w),f)});
step('蓋煉油廠',()=>{
 for(const e of G.earth2)polyTop('earth',e,GY-.005,9,[.86,.8,.72],true);
 for(const w of G.RW)wallRed(w);rack(G.RP,5,5.4,4.6);
 // --- 現在：拆完的空地、工地 ---
 ERA='now';for(const e of G.earth)polyTop('earth',e,GY-.005,9,[1,.98,.94],true);
 const crane=(x,z,h,a)=>{const c=[.75,.58,.1];for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])bar('col',[x+i,GY,z+j],[x+i,GY+h,z+j],.22,c);for(let y=0;y<h-3;y+=3)for(const s of[-1,1]){bar('col',[x-1,GY+y,z+s],[x+1,GY+y+3,z+s],.12,c);bar('col',[x+s,GY+y,z-1],[x+s,GY+y+3,z+1],.12,c)}const D=(l,y)=>[x+Math.cos(a)*l,GY+h+y,z+Math.sin(a)*l];for(const y of[0,1.6])bar('col',D(-14,y),D(52,y),.3,c);for(let l=-14;l<49;l+=3)bar('col',D(l,0),D(l+3,1.6),.12,c);bar('col',D(0,0),D(0,9),.4,c);bar('col',D(0,9),D(46,1.6),.1,DK);bar('col',D(0,9),D(-13,1.6),.1,DK);box('conc',D(-12,0)[0],GY+h-2,D(-12,0)[2],2.4,2.6,3,0,[.8,.8,.78],3);bar('col',D(38,0),D(38,-h*.4),.06,DK)};
 crane(120,-420,62,.6);crane(-20,-330,58,2.4);crane(210,-560,56,-1);
 const dig=(x,z,a)=>{const c=[.85,.36,.06],D=(l,y)=>[x+Math.cos(a)*l,GY+y,z+Math.sin(a)*l];box('col',x,GY,z,3,1,4,a,DK);box('col',x,GY+1.1,z,2.8,1.9,3.6,a,c);bar('col',D(1,2.4),D(5,6.8),.5,c);bar('col',D(5,6.8),D(8.4,3),.42,c);box('col',D(8.4,3)[0],GY+1.6,D(8.4,3)[2],1.1,1.3,1.2,a,DK)};
 dig(470,-690,.6);dig(505,-420,2.2);dig(440,-230,-.5);dig(330,-1010,1.4);dig(420,-560,3);
 for(const[x,z,r0]of[[430,-640,20],[470,-330,16],[400,-150,24]])cyl('conc',x,GY-.2,z,r0,r0*.3,r0*.24,14,[.35,.62,.5],9);
 // --- 2014：煉油廠還在 ---
 ERA='old';for(const e of G.earth)polyTop('urban',e,GY-.004,8,[.6,.59,.56],true);
 lattice(470,-742,86,9.5,.45,[[.5,.52,.54],[.52,.54,.56],[.56,.58,.6]]);FL.push([470,GY+93,-742]);
 column(421,-707,2.5,41,WH);column(409,-694,1.1,33,DK);stack(350,-668,1.7,47,true);column(370,-693,2.1,46,[.34,.33,.3]);heater(384,-722,.5);heater(366,-735,.5);column(436,-716,.8,26,DK);sframe(402,-722,24,12,3,.5);
 column(297,-787,1.5,40,DK);column(290,-781,1.1,34,[.4,.37,.3]);column(322,-770,.9,30,ST_);
 tank(443,-672,17,11.5,[.2,.34,.28]);
 // 儲槽：位置照 2014 航照大概的輪廓，大小用估的
 for(const[x,z,rr,f]of[[525,-150,23,1],[530,-35,23,1],[510,85,23,1],[405,55,22,1],[185,40,20,1],[100,0,21,1],[-95,-40,21,1],[-240,40,21,0],[-400,10,20,1],[20,-34,13,0],[400,-126,14,0],[410,-35,14,0],[355,-82,13,0],[345,6,16,0]])tank(x,z,rr,rr>18?14:11,rnd()<.2?[.95,.93,.84]:[1.12,1.12,1.08],f);
 const Y=.52,cs=Math.cos(Y),sn=Math.sin(Y);for(let a=-9;a<=9;a++)for(let b=-6;b<=6;b++){const x=40+a*86*cs+b*92*sn,z=-440-a*86*sn+b*92*cs;if(!inside(G.earth[0][0],x,z)||x>455||x<-560)continue;if(Math.hypot(x-400,z+710)<85||z>-150)continue;const d=distS(x,z),k=rnd();if(d<62)continue;
  const P=(u,v)=>[x+u*cs+v*sn,z-u*sn+v*cs];
  if(k<.17){for(const[u,v]of[[-17,-17],[17,-17],[-17,17],[17,17]]){const p=P(u,v);tank(p[0],p[1],9+rnd()*4,9,[1.08,1.08,1.04],0)}continue}
  const m=2+Math.floor(rnd()*4);for(let q=0;q<m;q++){const p=P(-24+q*11,-20+rnd()*6);column(p[0],p[1],.8+rnd()*1.3,18+rnd()*28,[WH,DK,ST_,[.42,.4,.35]][Math.floor(rnd()*4)])}
  let p=P(4,4);sframe(p[0],p[1],24,12,2+Math.floor(rnd()*3),Y);if(rnd()<.6){p=P(-22,18);heater(p[0],p[1],Y)}if(rnd()<.22){p=P(26,22);stack(p[0],p[1],1.7,45+rnd()*22,true)}
  if(d<700){for(let q=0;q<4;q++){p=P(20+q*4,-22);hcyl(p[0],GY+2,p[1],1.1,9,Y,[ST_,WH][q%2])}const r1=P(-38,-32),r2=P(38,-32),R=[];for(let q=0;q<=12;q++)R.push([r1[0]+(r2[0]-r1[0])*q/12,r1[1]+(r2[1]-r1[1])*q/12]);rack(R,4,6.5,5)}}
 for(const[x,z,h]of[[-380,-560,78],[180,-250,70]]){lattice(x,z,h,8,.4,[[.55,.57,.58],[.6,.12,.1],[.85,.85,.84]]);FL.push([x,GY+h+7,z])}
 // 東門：守衛室、黃柵門、紅磚樓
 box('conc',497,GY,-775,5,3,4,.12,[1.15,1.14,1.08],4);box('conc',497,GY+3,-775,6.4,.3,5.4,.12,[1.2,1.2,1.15],4);for(let q=0;q<16;q++)bar('col',[495-.15*q,GY+.1,-778-q*.95],[495-.15*q,GY+1.7,-778-q*.95],.09,[.75,.55,.08]);for(const y of[.35,1.65])bar('col',[495,GY+y,-778],[492.7,GY+y,-792.5],.12,[.75,.55,.08]);
 {const x=481,z=-812,L_=48,D_=13,y=-.17,c=Math.cos(y),s=Math.sin(y),P=(a,b)=>[x+a*c+b*s,z-a*s+b*c];box('brick',x,GY,z,L_,10.8,D_,y,[1.05,1,1],2.2);box('conc',x,GY+10.8,z,L_+2.4,.5,D_+2.4,y,[.62,.34,.3],5);for(let f=0;f<3;f++)for(let q=0;q<9;q++)for(const e of[-1,1]){const p=P(-L_/2+3+q*(L_-6)/8,e*(D_/2+.02));box('col',p[0],GY+1.1+f*3.5,p[1],2.6,1.6,.12,y,[.86,.86,.84]);const w=P(-L_/2+3+q*(L_-6)/8,e*(D_/2+.05));box('col',w[0],GY+1.2+f*3.5,w[1],2.3,1.4,.12,y,[.07,.09,.1])}}
 ERA='';
 for(const[x,z]of[[505,-770],[499,-798]]){bar('steel',[x,GY,z],[x,GY+11,z],.26,[.62,.64,.64]);box('col',x,GY+11,z,2.6,.9,.5,.3,DK)}
 {const m=board(2.6,1.2,512,(c,w,h)=>{c.fillStyle='#1d7a3c';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='900 130px "Noto Serif TC","PMingLiU",serif';c.textAlign='center';c.textBaseline='middle';c.fillText('東門哨',w/2,h/2)});const W=G.RW[0],a=W[W.length-3],b=W[W.length-2];const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);plane(m,2.6,1.2,(a[0]+b[0])/2+dz/l*.4,GY+1.25,(a[1]+b[1])/2-dx/l*.4,Math.atan2(dz,-dx))}
 FL.forEach(f=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:FLM,depthWrite:false,transparent:true,toneMapped:false}));sp.position.set(...f);sp.scale.set(5,8,1);scene.add(sp);eraObj.old.push(sp);f.sp=sp});
});
// ============= 平交道 =============
const XS=[];
const ARM=new THREE.MeshLambertMaterial({map:ctex(256,16,(c)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#111':'#f2b705';c.fillRect(i*32,0,32,16)}})});
step('裝平交道',()=>{for(const g of G.XG){const y=Math.atan2(g.dx,g.dz),w=g.w,nx=g.dz,nz=-g.dx,P=(a,o,h=0)=>[g.x+g.dx*a+nx*o,h,g.z+g.dz*a+nz*o];const lo=g.o[0]-1.9,hi=g.o[1]+1.9;
  const pc=(a0,a1,h0,h1,c,m='conc')=>quad(bl(m,g.x,g.z),P(a0,-w/2,h0),P(a0,w/2,h0),P(a1,w/2,h1),P(a1,-w/2,h1),UV(0,w/4,0,Math.abs(a1-a0)/4),[0,1,0],c);
  let e=lo;for(const t of g.t){for(const s of[-.5685,.5685]){pc(e,t+s-.09,-.012,-.012,[.42,.42,.42]);e=t+s+.09}}pc(e,hi,-.012,-.012,[.42,.42,.42]);
  pc(lo,lo-7,-.012,GY+.03,[1,1,1],'asph');pc(hi,hi+7,-.012,GY+.03,[1,1,1],'asph');for(const s of[-1,1])for(const[a,b]of[[lo,lo-7],[hi,hi+7]])quad(bl('conc',g.x,g.z),P(a,s*w/2,-.012),P(b,s*w/2,GY),P(b,s*w/2,GY-.1),P(a,s*w/2,GY-.1),[0,0,1,0,1,1,0,1],[nx*s,0,nz*s],[.7,.7,.68]);
  const X={g,arms:[],lamps:[],a:1,on:false},yl=[.85,.62,.06];
  for(const s of[-1,1]){const a=s<0?lo-1.6:hi+1.6,rh=d=>-.012+(GY+.03+.012)*Math.min(1,(d+1.6)/7);
   quad(bl('yel',g.x,g.z),P(a+s*2.6,-w/2,rh(2.6)+.02),P(a+s*2.6,w/2,rh(2.6)+.02),P(a+s*3.1,w/2,rh(3.1)+.02),P(a+s*3.1,-w/2,rh(3.1)+.02),[0,0,1,0,1,1,0,1],[0,1,0],[.9,.9,.88]);
   const ga=a+s*7.5;for(const o of[-w/2-.7,w/2+.7])for(let k=0;k<9;k++)box('col',P(ga,o)[0],GY+k*.55,P(ga,o)[2],.24,.55,.24,y,k%2?DK:yl);
   for(let k=0;k<16;k++){const u=(w+1.4)/16;bar('col',P(ga,-w/2-.7+k*u,GY+4.85),P(ga,-w/2-.7+(k+1)*u,GY+4.85),.26,k%2?DK:yl)}
   for(const o of[-1,1]){const oo=o*(w/2+.75),px=P(a,oo);bar('col',[px[0],GY,px[2]],[px[0],GY+3.9,px[2]],.15,[.7,.7,.7]);
    for(const q of[-1,1])bar('col',P(a+s*.1,oo-.62,GY+3.7+q*.36),P(a+s*.1,oo+.62,GY+3.7-q*.36),.2,yl);
    box('col',px[0],GY+2.55,px[2],1.25,.42,.16,y,[.03,.03,.03]);
    for(const l of[-.36,.36]){const q=P(a+s*.16,oo+l,GY+2.76),sp=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOW,color:0xff2015,depthWrite:false,transparent:true,blending:THREE.AdditiveBlending}));sp.position.set(...q);sp.scale.setScalar(.95);sp.visible=false;scene.add(sp);X.lamps.push([sp,l>0?1:0])}
    box('col',px[0],GY,px[2],.5,1.15,.5,y,[.72,.55,.08]);
    const L_=w/2+.35,gr=new THREE.Group,ge=new THREE.BoxGeometry(L_,.12,.08);ge.translate(L_/2,0,0);const am=new THREE.Mesh(ge,ARM);gr.add(am);const pv=P(a+s*.45,oo,GY+1.05);gr.position.set(...pv);gr.rotation.y=Math.atan2(nz*o,-nx*o);am.castShadow=true;scene.add(gr);X.arms.push(am)}}
  for(const s of[-1,1])for(let k=0;k<(w>8?3:1);k++){const a=(s<0?lo:hi)+s*(7+k*6.2),o=w>8?-s*w*.24:0;G.car.push([P(a,o)[0],P(a,o)[2],y+(s>0?3.1416:0),0])}
  const nm=board(1.6,.5,420,(c,W,H)=>{c.fillStyle='#fff';c.fillRect(0,0,W,H);c.fillStyle='#111';c.font='800 54px "Noto Sans TC","PingFang TC",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(g.n+'平交道',W/2,H/2)});for(const s of[-1,1]){const q=P((s<0?lo:hi)+s*1.9,s*(w/2+2));for(const e of[0,Math.PI]){const yy=Math.atan2(-g.dz,g.dx)+e;plane(nm,1.6,.5,q[0]+Math.sin(yy)*.03,GY+2.1,q[2]+Math.cos(yy)*.03,yy)}bar('col',[q[0],GY,q[2]],[q[0],GY+2,q[2]],.07,[.6,.6,.6])}
  XS.push(X)}});
let belT=0;
function crossings(dt,tm){let near=1e9;for(const X of XS){const g=X.g;let on=false;if(st.run)for(const[k,s]of[[st.k,st.s],[st.k=='S'?'N':'S',st.ox]]){const c=k=='S'?g.s:g.sn;if(s>c-780&&s-165<c+4)on=true}
  X.on=on;X.a+=((on?0:1)-X.a)*Math.min(1,dt*1.1);if(!st.run)X.a=1;X.arms.forEach(m=>m.rotation.z=X.a*1.42);const f=Math.floor(tm*2.2)%2;X.lamps.forEach(([l,p])=>l.visible=on&&p==f);if(on)near=Math.min(near,Math.hypot(cam.position.x-g.x,cam.position.z-g.z))}
 if(near<260&&ac&&!mute&&ac.currentTime>belT){belT=ac.currentTime+.42;const t=ac.currentTime,v=.075*(1-near/260)**1.6;for(const f of[698,1396,2110]){const o=ac.createOscillator(),q=ac.createGain();o.frequency.value=f;q.gain.setValueAtTime(v*(f>700?.4:1)+1e-4,t);q.gain.exponentialRampToValueAtTime(.0001,t+.38);o.connect(q).connect(ac.destination);o.start(t);o.stop(t+.4)}}
 if(era=='old')for(const f of FL)if(f.sp){const j=.85+.3*Math.sin(tm*9+f[0])*Math.sin(tm*5.3);f.sp.scale.set(4.2*j,8.5*(.8+.3*j),1);f.sp.position.y=f[1]+.6*j}}

step('立電桿、拉電車線',()=>{
 const wires=[],WB=new Map(),wl=(a,b)=>{const k=Math.floor((a[2]+4000)/300);let w=WB.get(k);if(!w)WB.set(k,w=[]);w.push(...a,...b)};
 const gc=hx(0x8d9492),br=hx(0x5a4a3e),dk=hx(0x6d7674);
 const pts=G.sec.map(()=>[[],[]]);
 G.sec.forEach((c,si)=>{const yaw=Math.atan2(-c.nz,c.nx),P=(o,y)=>[c.x+c.nx*o,y,c.z+c.nz*o];
  const mast=(o,h=8.3)=>{const p=P(o,0);box('steel',p[0],GY-.1,p[2],.26,h-GY,.24,yaw,gc);box('conc',p[0],GY-.1,p[2],.7,.45,.7,yaw,W1,3)};
  const arm=(o,to)=>{const s=Math.sign(to-o);bar('steel',P(o,6.75),P(to,6.55),.07,dk);bar('steel',P(o,5.55),P(to-s*.5,6.5),.06,dk);bar('steel',P(o+s*.9,5.98),P(to+s*.3,5.42),.04,dk);bar('col',P(o+s*.15,6.74),P(o+s*.5,6.7),.15,br);bar('col',P(o+s*.15,5.62),P(o+s*.45,5.78),.15,br);bar('steel',P(to,6.55),P(to,6.3),.04,dk)};
  for(const[of,hs]of c.g){const n=of.length;if(n<=2&&(n<2||of[1]-of[0]<8.5)){if(n==1){const s=of[0]>0?1:-1;const o=freeSide(c,of[0],s);mast(o);arm(o,of[0])}else{let a=of[0]-2.9,b=of[1]+2.9;mast(a);arm(a,of[0]);mast(b);arm(b,of[1])}}
   else{const ps=[of[0]-2.9];for(let i=1;i<n;i++)if(of[i]-of[i-1]>6.6)ps.push((of[i]+of[i-1])/2);ps.push(of[n-1]+2.9);
    for(const o of ps)mast(o,7.9);
    for(let i=0;i<ps.length-1;i++){const a=ps[i],b=ps[i+1];if(b-a<3)continue;for(const y of[7.05,7.75])for(const e of[-.2,.2])bar('steel',[c.x+c.nx*a-c.nz*e,y,c.z+c.nz*a+c.nx*e],[c.x+c.nx*b-c.nz*e,y,c.z+c.nz*b+c.nx*e],.075,gc);
     const k=Math.max(2,Math.round((b-a)/1.1));for(let q=0;q<k;q++){const f=a+(b-a)*q/k,g=a+(b-a)*(q+1)/k,u=q%2;for(const e of[-.2,.2])bar('steel',[c.x+c.nx*f-c.nz*e,u?7.05:7.75,c.z+c.nz*f+c.nx*e],[c.x+c.nx*g-c.nz*e,u?7.75:7.05,c.z+c.nz*g+c.nx*e],.04,gc)}}
    for(const o of of){bar('steel',P(o,7.05),P(o,6.3),.06,dk);bar('steel',P(o+1.1,7.05),P(o+1.1,5.6),.05,dk);bar('steel',P(o+1.1,5.75),P(o-.2,5.42),.035,dk);bar('col',P(o+1.1,6.6),P(o+1.1,6.25),.14,br)}}
   if(n&&of.some(o=>Math.abs(o)<.01)){pts[si].all=true}}
 });
 function freeSide(c,o,s){for(const t of[s,-s]){const x=c.x+c.nx*(o+t*2.9),z=c.z+c.nz*(o+t*2.9);if(nearRail(x,z)>2.2)return o+t*2.9}return o+s*2.9}
 const wire=(path,step0)=>{const N=norms(path),cum=[0];for(let i=1;i<path.length;i++)cum.push(cum[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));
  const at=s=>{let i=Math.min(path.length-2,Math.max(0,bs(cum,s)));const f=(s-cum[i])/((cum[i+1]-cum[i])||1);return[path[i][0]+(path[i+1][0]-path[i][0])*f,path[i][1]+(path[i+1][1]-path[i][1])*f,N[i][0],N[i][1]]};
  const len=cum[cum.length-1];let k=0,zz=s=>{const f=(s-12)/45,a=Math.floor(f),t=f-a,A=a%2?.2:-.2;return A+(-A-A)*t};
  const m=s=>{const t=((s-12)/45)%1,u=t<0?t+1:t;return 6.35-.75*4*u*(1-u)};
  for(let s=0;s<len;s+=step0){const e=Math.min(len,s+step0),a=at(s),b=at(e),oa=zz(s),ob=zz(e);const A=[a[0]+a[2]*oa,5.4,a[1]+a[3]*oa],B=[b[0]+b[2]*ob,5.4,b[1]+b[3]*ob];wl(A,B);const A2=[A[0],m(s),A[2]],B2=[B[0],m(e),B[2]];wl(A2,B2);if(step0<8)wl(A,A2)}};
 wire(G.S,5.625);wire(G.N,5.625);for(const r of G.R)if(!r.h&&r.e&&r.p.length>1)wire(r.p,11.25);
 for(const k of[-1,1])for(let i=0;i<G.sec.length-1;i++){const a=G.sec[i],b=G.sec[i+1],f=c=>{for(const[of,h]of c.g)if(of.includes(0))return k<0?of[0]-2.9:of[of.length-1]+2.9;return null};const oa=f(a),ob=f(b);if(oa==null||ob==null)continue;for(let q=0;q<4;q++){const y=t=>8.1-.9*4*t*(1-t),p=t=>[a.x+a.nx*oa+(b.x+b.nx*ob-a.x-a.nx*oa)*t,y(t),a.z+a.nz*oa+(b.z+b.nz*ob-a.z-a.nz*oa)*t];wl(p(q/4),p((q+1)/4))}}
 const lm=new THREE.LineBasicMaterial({color:0x3a3f42,transparent:true,opacity:.8});
 for(const w of WB.values()){const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(w,3));scene.add(new THREE.LineSegments(g,lm))}
});
function bs(a,v){let l=0,h=a.length-1;while(l<h){const m=(l+h+1)>>1;a[m]<=v?l=m:h=m-1}return l}
const signM={};
function sign(zh,en,prev,next){return signM[zh]??=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,map:ctex(512,256,(c,w,h)=>{c.fillStyle='#f6f7f5';c.fillRect(0,0,w,h);c.fillStyle='#12509a';c.fillRect(0,178,w,78);c.fillStyle='#111';c.textAlign='center';c.font='900 104px "Noto Sans TC","PingFang TC",sans-serif';c.fillText(zh,w/2,112);c.font='600 38px Arial';c.fillText(en,w/2,160);c.fillStyle='#fff';c.font='700 34px "Noto Sans TC","PingFang TC",sans-serif';c.textAlign='left';c.fillText('◀ '+prev,18,228);c.textAlign='right';c.fillText(next+' ▶',w-18,228)})})}
function plane(m,w,h,x,y,z,yaw){const g=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);g.position.set(x,y,z);g.rotation.y=yaw;scene.add(g);return g}
step('蓋車站',()=>{
 for(const p of G.plat){const nm=p.n!='';polyTop('plat',[p.p],PY,3,[.98,.97,.94],true);skirt('conc',p.p,GY-.1,PY,0,4,[.78,.77,.74])}
 for(const t of G.tact)polyTop('yel',[t],PY+.012,1,hx(0xe0a81c),true);for(const t of G.edge)polyTop('yel',[t],PY+.01,1,[.86,.86,.84],true);
 for(const c of G.can){const nz=c.i==323965660||c.i==323965661;const a=c.c;if(a.length<8)continue;
  if(nz){const s0=a[0][6]+22,s1=a[a.length-1][6]-26,gr=hx(0x3f6350),cr=hx(0xe9e4d4),or=hx(0xb0612f);const rows=a.filter(q=>q[6]>s0&&q[6]<s1);
   for(let i=0;i<rows.length-1;i++){const p=rows[i],q=rows[i+1],P=(r,o,y)=>[r[0]+r[2]*o,y,r[1]+r[3]*o],mid=r=>(r[4]+r[5])/2,hw=r=>Math.min(4.4,(r[5]-r[4])/2-.3);
    for(const s of[-1,1]){quad(bl('corr',p[0],p[1]),P(p,mid(p),4.45),P(p,mid(p)+s*hw(p),5.35),P(q,mid(q)+s*hw(q),5.35),P(q,mid(q),4.45),[0,0,0,2,1.3,2,1.3,0],[0,1,0],gr);
     quad(bl('corr',p[0],p[1]),P(p,mid(p),4.37),P(p,mid(p)+s*hw(p),5.27),P(q,mid(q)+s*hw(q),5.27),P(q,mid(q),4.37),[0,0,0,2,1.3,2,1.3,0],[0,-1,0],tint(cr,.8));
     quad(bl('col',p[0],p[1]),P(p,mid(p)+s*hw(p),5.2),P(q,mid(q)+s*hw(q),5.2),P(q,mid(q)+s*hw(q),5.4),P(p,mid(p)+s*hw(p),5.4),UV(0,1,0,1),[p[2]*s,0,p[3]*s],gr)}
    if(i%2==0){const yaw=Math.atan2(-p[3],p[2]);for(const e of[-.55,.55]){const c0=P(p,mid(p)+e,0);box('col',c0[0],PY,c0[2],.24,1.35,.28,yaw,or);box('col',c0[0],PY+1.35,c0[2],.22,2,.26,yaw,cr);}
     for(const s of[-1,1])bar('col',P(p,mid(p)+s*.55,3.7),P(p,mid(p)+s*hw(p)*.92,5.1),.14,cr);
     bar('col',P(p,mid(p)-hw(p)*.8,4.25),P(p,mid(p)+hw(p)*.8,4.25),.05,cr)}
    if(i%6==3){const o=mid(p),k=P(p,o,0),y=Math.atan2(-p[3],p[2]);for(const e of[-1.4,1.4])box('col',k[0]+p[2]*0-p[3]*e,PY,k[2]+p[2]*e,1.1,.45,.05,y,[.5,.52,.55]);box('col',k[0]-p[3]*2.2,PY,k[2]+p[2]*2.2,1.3,.44,2,y,hx(0x4a6f9a))}
    if(i%7==5){plane(sign('楠梓','Nanzi','新左營','橋頭'),1.9,.95,P(p,mid(p),0)[0],3.35,P(p,mid(p),0)[2],Math.atan2(p[2],p[3]))}
   }
   for(const q of[a[4],a[a.length-5]]){const o=(q[4]+q[5])/2,x=q[0]+q[2]*o,z=q[1]+q[3]*o;plane(sign('楠梓','Nanzi','新左營','橋頭'),2,1,x,2.75,z,Math.atan2(q[2],q[3]));for(const e of[-.9,.9])box('col',x-q[3]*e,PY,z+q[2]*e,.09,2.2,.09,0,[.6,.62,.6])}
  }else{const yaw0=q=>Math.atan2(-q[3],q[2]);a.forEach((q,i)=>{if(i<3||i>a.length-4)return;const o=(q[4]+q[5])/2,x=q[0]+q[2]*o,z=q[1]+q[3]*o,cov=Object.values(G.st).some(r=>inside(r,x,z));if(!cov){const n=a[i+1],w0=q[4]+.35,w1=q[5]-.35,m0=n[4]+.35,m1=n[5]-.35,P=(r,o,y)=>[r[0]+r[2]*o,y,r[1]+r[3]*o];if(w1-w0<3||m1-m0<3)return;const B=bl('corr',x,z);quad(B,P(q,w0,5.3),P(q,w1,5.3),P(n,m1,5.3),P(n,m0,5.3),UV(0,2,0,1.3),[0,1,0],[.92,.95,.98]);quad(B,P(q,w0,5.1),P(q,w1,5.1),P(n,m1,5.1),P(n,m0,5.1),UV(0,2,0,1.3),[0,-1,0],[1.1,1.1,1.1]);const C=bl('col',x,z);quad(C,P(q,w0,5.05),P(n,m0,5.05),P(n,m0,5.4),P(q,w0,5.4),UV(0,1,0,1),[-q[2],0,-q[3]],[.75,.78,.8]);quad(C,P(q,w1,5.05),P(n,m1,5.05),P(n,m1,5.4),P(q,w1,5.4),UV(0,1,0,1),[q[2],0,q[3]],[.75,.78,.8]);if(i%3==0)box('steel',x,PY,z,.3,5.1-PY,.3,yaw0(q),[.8,.82,.84]);if(i%8==4)plane(sign(String(c.i).startsWith('5')?'新左營':'左營','Xinzuoying','左營','楠梓'),2.2,1.1,x,3.3,z,Math.atan2(q[2],q[3]));return}if(i%3==0&&q[5]-q[4]>4){box('conc',x,PY,z,.95,6.6-PY,.95,yaw0(q),[1.05,1.05,1.03],4)}
    if(i%8==4)plane(sign(String(c.i).startsWith('5')?'新左營':'左營','Xinzuoying','左營','楠梓'),2.2,1.1,x,3.3,z,Math.atan2(q[2],q[3]));
    if(i%5==2&&q[5]-q[4]>4)box('col',x-q[3]*2,PY,z+q[2]*2,1.4,.44,2.4,yaw0(q),hx(0x6b7480));
    if(i%2==0){const b=bl('col',x,z);for(const e of[-1.6,1.6])quad(b,[x+q[2]*(e-.12),6.4,z+q[3]*(e-.12)],[x+q[2]*(e+.12),6.4,z+q[3]*(e+.12)],[x+q[2]*(e+.12)-q[3]*2.4,6.4,z+q[3]*(e+.12)+q[2]*2.4],[x+q[2]*(e-.12)-q[3]*2.4,6.4,z+q[3]*(e-.12)+q[2]*2.4],UV(0,1,0,1),[0,-1,0],[9,9,8.6])}})}}
 // 新左營大站體：架在軌道上方
 for(const id in G.st){const r=G.st[id],pk=id=='125062095',b0=pk?8:7.2,b1=id=='303296097'?17:id=='111991261'?26:20;
  polyTop('conc',[r],b1,8,[1.1,1.1,1.08],true);polyTop('conc',[r],b0,8,[1.5,1.52,1.55],true,true);
  if(pk)for(let y=b0;y<b1;y+=3.6){skirt('conc',r,y,y+1.25,0,5,[1.05,1.05,1.02]);skirt('col',r,y+1.25,y+3.6,-.3,5,[.13,.14,.15])}
  else{skirt('conc',r,b0,b0+2.2,0,5,[1.1,1.1,1.08]);skirt('office',r,b0+2.2,b1-1.4,0,18,[1.1,1.12,1.15]);skirt('conc',r,b1-1.4,b1+.8,0,5,[1.15,1.15,1.13])}}
 for(const c of G.scol)if(!G.plat.some(p=>inside(p.p,c[0],c[1])))box('conc',c[0],GY,c[1],1.1,8.2,1.1,.78,[.98,.98,.96],4);
 for(const f of G.fence){ // 圍牆
  for(let i=0;i<f.length-1;i++){const p=[f[i],f[i+1]];for(const s of[-1,1]){ribbon('conc',p,null,GY-.1,s*.07,s*.07,[.35,4],[1.12,1.11,1.07],n=>[n[0]*s,0,n[1]*s],GY+1.55)}ribbon('conc',p,null,GY+1.55,-.1,.1,[.1,4],[1.2,1.2,1.16])}}
});
// 汽車
step('擺車子、號誌',()=>{
 const g=carGeo(),n=G.car.length,im=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({vertexColors:true}),n),o=new THREE.Object3D,cl=[0xf2f2f0,0xdedfe0,0x9aa0a6,0x2a2c30,0xf4f4f2,0x7a1f1f,0x27466f,0xb9bcc0,0xe8e4d8].map(c=>new THREE.Color(c));
 G.car.forEach((c,i)=>{o.position.set(c[0],GY+.03+c[3],c[1]);o.rotation.y=c[2];const s=rnd();o.scale.set(1,s<.15?1.5:1,s<.15?1.3:.92+rnd()*.16);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,cl[Math.floor(rnd()*9)])});im.castShadow=true;im.frustumCulled=false;scene.add(im);
 // 號誌
 for(const p of['S','N'])for(const s of SIG[p]){const q=at(p,s.s),o=-2.55*1;const x=q.x+q.nx*(p=='S'?-1:-1)*2.75,z=q.z+q.nz*-2.75;
  const yaw=Math.atan2(-q.dx,-q.dz);box('col',x,GY,z,.14,4.6,.14,yaw,[.62,.64,.64]);box('col',x-q.dx*.02,3.0,z-q.dz*.02,.5,1.75,.2,yaw,[.025,.027,.03]);
  s.lamps=[0,1,2,3].map(i=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOW,color:0x111111,depthWrite:false,transparent:true,fog:false,blending:THREE.AdditiveBlending}));sp.position.set(x-q.dx*.16,4.5-i*.41,z-q.dz*.16);sp.scale.setScalar(.9);scene.add(sp);return sp})}
});
function carGeo(){const p=[],n=[],c=[],ix=[];let k=0;const add=(x0,x1,y0,y1,z0,z1,t0,t1,col)=>{ // 可收縮頂
  const v=[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[x0+t0,y1,z0+t1],[x1-t0,y1,z0+t1],[x1-t0,y1,z1-t1],[x0+t0,y1,z1-t1]];
  for(const f of[[0,4,5,1],[2,6,7,3],[1,5,6,2],[3,7,4,0],[4,7,6,5]]){const a=f.map(i=>v[i]),u=new THREE.Vector3().subVectors(new THREE.Vector3(...a[1]),new THREE.Vector3(...a[0])).cross(new THREE.Vector3().subVectors(new THREE.Vector3(...a[3]),new THREE.Vector3(...a[0]))).normalize();const cc=f[0]==4?(col=='g'?[1,1,1]:[1,1,1]):(col=='g'?[.05,.06,.07]:col);a.forEach(q=>{p.push(...q);n.push(u.x,u.y,u.z);c.push(...cc)});ix.push(k,k+1,k+2,k,k+2,k+3);k+=4}};
 add(-.88,.88,.32,.86,-2.2,2.2,.04,.05,[1,1,1]);add(-.8,.8,.86,1.45,-1.35,1.7,.16,.5,'g');add(-.86,.86,.02,.34,-1.65,-1.1,0,0,[.03,.03,.03]);add(-.86,.86,.02,.34,1.1,1.65,0,0,[.03,.03,.03]);
 const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);return g}
const GLOW=ctex(64,64,(c)=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.22,'rgba(255,255,255,.95)');g.addColorStop(.36,'rgba(255,255,255,.28)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64)});
// ---------- 路徑 -------------
const PA={S:mk(G.S),N:mk([...G.N].reverse())};
function mk(p){const c=[0];for(let i=1;i<p.length;i++)c.push(c[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return{p,c,L:c[c.length-1]}}
function at(k,s){const P=PA[k],p=P.p,n=p.length,i=Math.max(0,Math.min(n-2,bs(P.c,s))),f=(s-P.c[i])/(P.c[i+1]-P.c[i]);const g=j=>{const a=p[Math.max(0,j-2)],b=p[Math.min(n-1,j+2)];return[b[0]-a[0],b[1]-a[1]]};const a=g(i),b=g(i+1);let dx=a[0]*(1-f)+b[0]*f,dz=a[1]*(1-f)+b[1]*f,l=Math.hypot(dx,dz);dx/=l;dz/=l;return{x:p[i][0]+(p[i+1][0]-p[i][0])*f,z:p[i][1]+(p[i+1][1]-p[i][1])*f,dx,dz,nx:-dz,nz:dx}}
const NL=PA.N.L,px=G.px,rv=([a,b])=>[NL-b,NL-a];
const PF={S:{a:px['323965661'].slice(0,2),b:px['501199068'].slice(0,2)},N:{a:rv(px['501199069'].slice(2)),b:rv(px['323965660'].slice(2))}};
const RUN={S:{s0:PF.S.a[1]-40,s1:PF.S.b[1]-28,from:'楠梓',to:'新左營',km:s=>175.3+(s-(PF.S.a[1]-40))/1000},N:{s0:PF.N.a[1]-40,s1:PF.N.b[1]-40,from:'新左營',to:'楠梓',km:s=>180.4-(s-(PF.N.a[1]-40))/1000}};
const mkS=k=>{const r=RUN[k],o=[{s:PF[k].a[1]+14,t:'出發'}];const h=PF[k].b[0]-420;const n=3;for(let i=1;i<=n;i++)o.push({s:o[0].s+(h-o[0].s)*i/(n+1),t:'閉塞'});o.push({s:h,t:'進站'},{s:PF[k].b[1]+12,t:'出發'});return o};
const SIG={S:mkS('S'),N:mkS('N')};
function setSig(k,trainS){const o=SIG[k];o.forEach((s,i)=>{if(!s.lamps)return;const last=i==o.length-1;let a=last?'R':i==o.length-2?'Y':i==o.length-3?'G':'G';if(trainS>s.s+2)a='R';s.a=a;const on={G:[1,0x20ff9a],Y:[0,0xffc02a],R:[2,0xff2a1e]}[a];s.lamps.forEach((l,j)=>{l.visible=j==on[0];if(l.visible)l.scale.setScalar(Math.max(.85,Math.min(3.4,Math.abs(s.s-trainS)*.0085)));l.material.color.setHex(on[1])})})}
// ---------- 列車模型 -----------
const cars={};
function carMesh(kind,head){const key=kind+head;if(cars[key])return cars[key].clone();
 const Lc=kind=='hsr'?25:kind=='hop'?13:20,W=kind=='hsr'?3.38:2.9,H=kind=='hsr'?2.9:kind=='hop'?2.6:2.75,y0=kind=='hsr'?.75:1.0;
 const tx=ctex(1024,144,(c,w,h)=>{if(kind=='emu'){c.fillStyle='#e9ebec';c.fillRect(0,0,w,h);c.fillStyle='#1c57a5';c.fillRect(0,h-34,w,34);c.fillStyle='#f0b51f';c.fillRect(0,h-40,w,6);c.fillStyle='#15181c';c.fillRect(20,34,w-40,50);for(const x of[110,390,670,890]){c.fillStyle='#1c57a5';c.fillRect(x,24,66,h-24);c.fillStyle='#0f1318';c.fillRect(x+6,34,24,46);c.fillRect(x+36,34,24,46);c.fillStyle='#0a2f5e';c.fillRect(x+32,24,2,h)}c.fillStyle='#b8bcc0';c.fillRect(0,0,w,10)}
  else if(kind=='hsr'){c.fillStyle='#f4f5f5';c.fillRect(0,0,w,h);c.fillStyle='#17191c';for(let x=60;x<960;x+=34)c.fillRect(x,42,20,26);c.fillStyle='#e8641b';c.fillRect(0,86,w,16);c.fillStyle='#1c1c1e';c.fillRect(0,104,w,8)}
  else{c.fillStyle='#7d8386';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=64){c.fillStyle='rgba(20,22,24,.45)';c.fillRect(x+8,0,4,h);c.fillStyle='rgba(255,255,255,.22)';c.fillRect(x,0,8,h)}for(let i=0;i<90;i++){const x=Math.random()*w,l=20+Math.random()*90;const g=c.createLinearGradient(0,0,0,l);g.addColorStop(0,'rgba(64,50,38,.38)');g.addColorStop(1,'rgba(64,50,38,0)');c.fillStyle=g;c.fillRect(x,0,2+Math.random()*5,l)}c.fillStyle='rgba(30,30,30,.5)';c.fillRect(0,h-22,w,22);c.fillStyle='#e8eaea';c.font='600 20px Arial';c.fillText('45H 10'+(100+Math.floor(Math.random()*90)),70,64)}});
 const g=new THREE.Group,mS=new THREE.MeshLambertMaterial({map:tx}),mR=new THREE.MeshLambertMaterial({color:kind=='hop'?0x777b7d:0xb2b6b8}),mD=new THREE.MeshLambertMaterial({color:0x24262a});
 let mF=mR;if(head&&kind=='emu')mF=new THREE.MeshLambertMaterial({map:ctex(256,256,(c,w,h)=>{c.fillStyle='#1c57a5';c.fillRect(0,0,w,h);c.fillStyle='#f0b51f';c.beginPath();c.moveTo(0,h);c.lineTo(0,170);c.quadraticCurveTo(w/2,226,w,170);c.lineTo(w,h);c.fill();c.fillStyle='#0c0f13';c.beginPath();c.roundRect(20,28,w-40,122,26);c.fill();c.fillStyle='#ff9a2a';c.font='700 24px sans-serif';c.textAlign='center';c.fillText('區間 新左營',w/2,56);c.fillStyle='#fffbe2';for(const x of[36,w-36]){c.beginPath();c.ellipse(x,182,18,11,0,0,7);c.fill()}})});
 const sh=new THREE.Shape(),r=.32;sh.moveTo(-W/2,0);sh.lineTo(W/2,0);sh.lineTo(W/2,H-r);sh.quadraticCurveTo(W/2,H,W/2-r*1.6,H+.12);sh.lineTo(-W/2+r*1.6,H+.12);sh.quadraticCurveTo(-W/2,H,-W/2,H-r);
 const bd=new THREE.Mesh(new THREE.BoxGeometry(W,H,Lc-.7),[mS,mS,mR,mR,mF,mF]);bd.position.y=y0+H/2;const rf=new THREE.Mesh(new THREE.BoxGeometry(W-.5,.3,Lc-1),mR);rf.position.y=y0+H+.1;const ud=new THREE.Mesh(new THREE.BoxGeometry(W-.5,.6,Lc-3),mD);ud.position.y=y0-.35;g.add(bd,rf,ud);
 for(const z of[-Lc/2+3,Lc/2-3]){const b=new THREE.Mesh(new THREE.BoxGeometry(2.2,.75,3),mD);b.position.set(0,.45,z);g.add(b)}
 if(kind!='hop'){const a=new THREE.Mesh(new THREE.BoxGeometry(1.6,.35,3),mR);a.position.set(0,y0+H+.35,2);g.add(a)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});cars[key]=g;return g.clone()}
function putCar(g,p,s,Lc,h=0){const c=pt(p,s);g.position.set(c[0],h,c[1]);g.rotation.y=Math.atan2(c[2],c[3])}
function pt(p,s){let i=0;while(i<p.length-2){const l=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);if(s<=l)break;s-=l;i++}const a=p[i],b=p[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[a[0]+(b[0]-a[0])*s/l,a[1]+(b[1]-a[1])*s/l,(b[0]-a[0])/l,(b[1]-a[1])/l]}
const plen=p=>{let l=0;for(let i=1;i<p.length;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return l};
const opp=[],PK={};function park(k,p,s){const g=carMesh(k,0);putCar(g,p,s);g.updateMatrixWorld(true);(PK[k]??=[]).push(g)}
function parkDone(){for(const k in PK){const l=PK[k];l[0].children.forEach((m,i)=>{const im=new THREE.InstancedMesh(m.geometry,m.material,l.length);l.forEach((g,j)=>im.setMatrixAt(j,g.children[i].matrixWorld));im.castShadow=im.receiveShadow=true;im.computeBoundingSphere();scene.add(im)})}}
step('擺列車',()=>{
 // 楠梓側線的斗車、左營基地的高鐵
 let hop=0,hs=0;for(const r of G.R){const l=plen(r.p),zc=r.p[r.p.length>>1][1];
  if(!r.g&&!r.h&&zc<-2050&&zc>-2700&&l>150&&hop<2){hop++;const n=Math.min(12,Math.floor((l-60)/13.6));for(let i=0;i<n;i++){park('hop',r.p,40+i*13.6)}}
  if(r.g&&!r.h&&zc>560&&zc<1500&&l>210&&hs<5&&rnd()<.55){hs++;const n=Math.min(12,Math.floor((l-20)/25));for(let i=0;i<n;i++){park('hsr',r.p,14+i*25)}}}
 parkDone();for(let i=0;i<8;i++){const c=carMesh('emu',i==0||i==7?1:0);scene.add(c);opp.push(c)}
 people();
});
function people(){const ps=[];for(const c of G.can){const n=c.i==323965660||c.i==323965661?34:26;for(let i=0;i<n;i++){const q=c.c[Math.floor((.15+rnd()*.7)*c.c.length)];if(!q||q[5]-q[4]<3)continue;const o=q[4]+1.4+rnd()*(q[5]-q[4]-2.8),a=rnd()*4-2;ps.push([q[0]+q[2]*o-q[3]*a,q[1]+q[3]*o+q[2]*a,Math.atan2(q[2],q[3])+(rnd()<.5?0:3.14)+rnd()-.5])}}
 const cyl=(a,b,h,y,x=0)=>{const g=new THREE.CylinderGeometry(a,b,h,8);g.translate(x,y,0);return g};const tor=cyl(.17,.21,.62,1.12),mats=[],o=new THREE.Object3D,add=(g,cols)=>{const im=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial(),ps.length);ps.forEach((p,i)=>{o.position.set(p[0],PY,p[1]);o.rotation.y=p[2];o.scale.set(1,.92+(i%7)*.025,.72);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,new THREE.Color(cols[(i*7+3)%cols.length]))});im.castShadow=true;im.frustumCulled=false;scene.add(im)};
 add(tor,[0xf0f0ee,0x2d3a52,0x8c2f39,0x3d6b57,0xd9c9a8,0x222428,0x5b7fa6,0xe0a63a]);add(cyl(.085,.07,.84,.42,-.09),[0x23262c,0x39465c,0x4a4238,0x1c1d20]);add(cyl(.085,.07,.84,.42,.09),[0x23262c,0x39465c,0x4a4238,0x1c1d20]);const hd=new THREE.SphereGeometry(.115,10,8);hd.translate(0,1.58,0);add(hd,[0xd9a98a,0xc99474,0xe2b799]);const hr=new THREE.SphereGeometry(.128,10,6,0,6.3,0,1.6);hr.translate(0,1.6,-.012);add(hr,[0x17130f,0x241c16,0x3a2a1e])}
// ------------- 天空 ------------
{const u0=305/512-.5+ .25;const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:T.sky},h:{value:HAZE},r:{value:305/512-(Math.atan2(SD.z,SD.x)/(2*Math.PI))}},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:`uniform sampler2D t;uniform vec3 h;uniform float r;varying vec3 d;void main(){vec3 n=normalize(d);float a=atan(n.z,n.x)/6.2831853+r;float e=asin(clamp(n.y,-1.,1.))/1.5707963;vec3 c=textureLod(t,vec2(fract(a),clamp(e,.004,.996)),0.).rgb;c*=1.12;float f=smoothstep(.0,.26,e);c=mix(h,c,.12+.88*f);if(e<.012)c=h;gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`});const s=new THREE.Mesh(new THREE.SphereGeometry(10,40,24),m);s.frustumCulled=false;s.renderOrder=-10;s.onBeforeRender=()=>{};m.toneMapped=false;scene.add(s);T.sky.wrapS=THREE.RepeatWrapping;T.sky.generateMipmaps=false;T.sky.minFilter=THREE.LinearFilter}
// 環境反射（鐵軌、河面）
{const es=new THREE.Scene;es.add(new THREE.Mesh(new THREE.SphereGeometry(10,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){float y=normalize(d).y;vec3 c=y>0.?mix(vec3(.78,.83,.88),vec3(.3,.45,.7),pow(y,.6)):vec3(.24,.22,.19);gl_FragColor=vec4(c,1.);}'})));const pm=new THREE.PMREMGenerator(ren);const e=pm.fromScene(es).texture;M.rail.envMap=e;M.water.envMap=e;M.rail.envMapIntensity=.9;M.water.envMapIntensity=.55}
const ARR=['brick','conc','corr','plat','shop','office','fab','house0','house1','house2','house3','house4','house5','apt0','apt1','apt2','white'];
function arrTex(){const S=512,n=ARR.length,d=new Uint8Array(S*S*4*n),c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d',{willReadFrequently:true});ARR.forEach((k,i)=>{x.setTransform(1,0,0,-1,0,S);if(k=='white'){x.fillStyle='#fff';x.fillRect(0,0,S,S)}else x.drawImage(T[k].image,0,0,S,S);d.set(x.getImageData(0,0,S,S).data,S*S*4*i)});const t=new THREE.DataArrayTexture(d,S,S,n);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=an;t.needsUpdate=true;return t}
function flush(){let tr=0;
 {const at_=arrTex(),wt=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);wt.needsUpdate=true;M.bld=L({map:wt});M.bld.onBeforeCompile=s=>{s.uniforms.arr={value:at_};s.vertexShader='attribute float ly;varying float vLy;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvLy=ly;');s.fragmentShader='uniform highp sampler2DArray arr;varying float vLy;\n'+s.fragmentShader.replace('#include <map_fragment>','float l0=floor(vLy+.5);diffuseColor.rgb*=texture(arr,vec3(vMapUv,l0)).rgb*(l0>15.5?1.:(.66+.5*texture(arr,vec3(vMapUv.yx*.083+.21,2.)).g+.35*texture(arr,vec3(vMapUv*vec2(.31,.05),2.)).g));')};
 for(const[k,b]of[...BK]){const[m,...r]=k.split('|');let l=ARR.indexOf(m);if(m=='col'||m=='steel')l=ARR.length-1;if(l<0||!b.k)continue;const K='bld|'+r.join('|');let o=BK.get(K);if(!o){o=new Bl;o.l=[];BK.set(K,o)}const k0=o.k;for(const q of['p','n','u','c'])for(let i=0;i<b[q].length;i++)o[q].push(b[q][i]);for(let i=0;i<b.k;i++)o.l.push(l);for(let i=0;i<b.i.length;i++)o.i.push(b.i[i]+k0);o.k+=b.k;BK.delete(k)}}
 for(const[k,b]of BK){const m=k.split('|')[0],g=new THREE.BufferGeometry;if(!b.k)continue;g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));if(M[m].map)g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));if(M[m].vertexColors)g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));if(b.l)g.setAttribute('ly',new THREE.Float32BufferAttribute(b.l,1));g.setIndex(b.k>65535?new THREE.Uint32BufferAttribute(b.i,1):new THREE.Uint16BufferAttribute(b.i,1));g.computeBoundingSphere();const o=new THREE.Mesh(g,M[m]);o.receiveShadow=true;o.castShadow=!NOCAST.has(m);o.matrixAutoUpdate=false;const er=k.split('|')[3];if(er)eraObj[er].push(o);const oi=['ground','grass','earth','urban','asph','road1','road2'].indexOf(m);if(oi>=0)o.renderOrder=oi-8;scene.add(o);tr+=b.i.length/3}BK.clear();return tr}
// ------------- 駕駛 ------------
const NT=['EB','B7','B6','B5','B4','B3','B2','B1','N','P1','P2','P3','P4'];
const st={k:'S',s:0,v:0,n:8,a:0,run:false,done:false,view:+(localGet('v')||0),t:0,lx:0,ly:0,ox:0,ov:0};
const VMAX=130;
function limit(){return VMAX}
function start(k){st.k=k;const r=RUN[k];st.s=r.s0;st.v=0;st.n=8;st.done=false;st.run=true;st.t=0;st.ox=k=='S'?RUN.N.s0-100:RUN.S.s0-300;st.ov=0;$('menu').hidden=true;$('res').hidden=true;$('hud').hidden=false;note(`${r.from} 出發，下一站 ${r.to}。推 P 加速。`);shT=null;ui();audio()}
function note(t,s=4200){const e=$('note');e.textContent=t;e.classList.add('on');clearTimeout(note.t);note.t=setTimeout(()=>e.classList.remove('on'),s)}
let last=0,shT=null,sm=0;
function phys(dt){const r=RUN[st.k],n=NT[st.n];let a=0;const kv=st.v*3.6;
 if(n[0]=='P'){const q=+n[1]/4,am=.9*Math.min(1,48/Math.max(kv,1));a=am*q}else if(n=='EB')a=-1.25;else if(n[0]=='B')a=-(.16+.14*+n[1]);
 sm+=(a-sm)*Math.min(1,dt*(n=='EB'?6:2.4));let ac=sm-(st.v>.02?.012+.0000052*kv*kv:0);
 if(kv>VMAX&&ac>0)ac=0;st.v=Math.max(0,st.v+ac*dt);if(st.v<.05&&n[0]!='P')st.v=0;st.s+=st.v*dt;st.t+=dt;
 const d=r.s1-st.s;
 if(st.v>2&&!st.an&&d<900){st.an=true;note(`${r.to}，快到了。停車標再 ${Math.round(d)} 公尺。`)}if(d>1000)st.an=false;
 if(!st.done&&st.v==0&&st.t>8&&st.s>r.s0+60&&n[0]!='P'){if(Math.abs(d)<12)finish(d);else if(d<60&&d>12)noteOnce('短了 '+d.toFixed(0)+' 公尺，再往前一點')}
 if(!st.done&&d<-60){st.v=Math.max(0,st.v-3*dt);if(st.v==0)finish(d)}
 // 對向車
 const o=st.k=='S'?'N':'S';st.ov=Math.min(30,st.ov+.6*dt*(st.t>12));st.ox+=st.ov*dt;const R=RUN[o];
 opp.forEach((c,i)=>{const s=st.ox-i*20;if(s<12||s>PA[o].L-12){c.visible=false;return}c.visible=true;const q=at(o,s),f=i==7?-1:1;c.position.set(q.x,0,q.z);c.rotation.y=Math.atan2(q.dx*f,q.dz*f)})}
let nl='';function noteOnce(t){if(t!=nl){nl=t;note(t)}}
function finish(d){st.done=true;const r=RUN[st.k],a=Math.abs(d);$('resT').textContent=d<-12?'衝過頭了啦':a<1?'神停，誤差不到一公尺':a<4?'停得不錯':'有停到，差一點點';$('resD').textContent=`${r.to}　停車誤差 ${d>=0?'短':'過'} ${a.toFixed(1)} 公尺　用時 ${Math.floor(st.t/60)} 分 ${Math.round(st.t%60)} 秒`;$('res').hidden=false}
const EYE=[[-.45,2.62,0],[0,3.0,1],[0,8.5,-16],[9,3.4,10]];
function camera(){const q=at(st.k,st.s),v=st.view,sh=st.v*.00006;const t=performance.now()/1000;const jy=Math.sin(t*23+st.s*.7)*sh*18*.4+Math.sin(st.s*.35)*sh*26*.3,jx=Math.sin(st.s*.21)*sh*30*.35;
 let e=EYE[v],x=q.x+q.nx*(e[0]*1+jx)+q.dx*e[2],z=q.z+q.nz*(e[0]+jx)+q.dz*e[2];cam.position.set(x,e[1]+jy,z);
 const f=at(st.k,Math.min(PA[st.k].L-1,st.s+45));let yaw=Math.atan2(-(q.dx*.55+(f.dx)*.45),-(q.dz*.55+f.dz*.45))-st.lx;let pit=[-.045,-.05,-.13,0][v]+st.ly;if(v==3)yaw+=0;
 cam.rotation.set(pit,yaw,Math.sin(st.s*.29)*sh*2,'YXZ');
 const S=st.s,fw=v==3?0:48,cx=q.x+q.dx*fw,cz=q.z+q.dz*fw;
 if(Q>0&&(!shT||Math.hypot(shT[0]-cx,shT[1]-cz)>5||opp[0]?.visible&&(sf++%6==0))){shT=[cx,cz];sun.target.position.set(cx,0,cz);sun.position.set(cx+SD.x*200,SD.y*200,cz+SD.z*200);sun.target.updateMatrixWorld();ren.shadowMap.needsUpdate=true}
 selfTrain(v)}
let sf=0;const self=[];
function selfTrain(v){if(!self.length){for(let i=0;i<8;i++){const c=carMesh('emu',i==0||i==7?1:0);scene.add(c);self.push(c)}}
 self.forEach((c,i)=>{const s=st.s-10-i*20;c.visible=v>=2&&s>12;if(!c.visible)return;const q=at(st.k,s),f=i==7?-1:1;c.position.set(q.x,0,q.z);c.rotation.y=Math.atan2(q.dx*f,q.dz*f)})}
function size(){const w=innerWidth,h=innerHeight;ren.setPixelRatio(Math.min(devicePixelRatio||1,[1,1.5,2][Q]));ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?66:52;const vy=w<h?.13:.1;if(st.view==0&&st.run)cam.setViewOffset(w,h,0,h*vy,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix()}
function setQ(q){Q=q;localSet('q',q);sun.castShadow=q>0;sun.shadow.mapSize.setScalar(q>1?2048:1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}cam.far=q>0?7000:3500;scene.fog.far=q>0?2700:2000;shT=null;for(const k in M)M[k].needsUpdate=true;document.querySelectorAll('[data-q]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.q==q));size()}
// ----------- UI ------------
const dial=$('dial'),dc=dial.getContext('2d');
function ui(){const r=RUN[st.k],kv=st.v*3.6,d=r.s1-st.s,n=NT[st.n];$('spd').textContent=Math.round(kv);$('dist').textContent=d>1000?(d/1000).toFixed(1)+' km':Math.max(-99,Math.round(d))+' m';$('nx').textContent=r.to;$('km').textContent='K'+r.km(st.s).toFixed(1);$('nt').textContent=n;$('nt').className=n[0]=='P'?'p':n=='N'?'':'b';
 const sg=SIG[st.k].find(s=>s.s>st.s);$('sg').textContent=sg?`${sg.t}號誌 ${{G:'綠 平安',Y:'黃 注意',R:'紅 險阻'}[sg.a]||''} ${Math.round(sg.s-st.s)} m`:'';$('sg').dataset.a=sg?.a||'';
 $('knob').style.top=(100-st.n/(NT.length-1)*100)+'%';
 const w=dial.width,c=w/2;dc.clearRect(0,0,w,w);dc.lineCap='butt';const A=v=>Math.PI*.75+v/140*Math.PI*1.5;dc.lineWidth=w*.03;dc.strokeStyle='#2b3238';dc.beginPath();dc.arc(c,c,c*.86,A(0),A(140));dc.stroke();dc.strokeStyle='#d83a2b';dc.beginPath();dc.arc(c,c,c*.86,A(130),A(140));dc.stroke();
 dc.fillStyle='#e8ecee';dc.strokeStyle='#e8ecee';dc.textAlign='center';dc.textBaseline='middle';dc.font=`600 ${w*.075}px system-ui`;for(let v=0;v<=140;v+=10){const a=A(v),l=v%20?.07:.12;dc.lineWidth=v%20?w*.008:w*.014;dc.beginPath();dc.moveTo(c+Math.cos(a)*c*.9,c+Math.sin(a)*c*.9);dc.lineTo(c+Math.cos(a)*c*(.9-l),c+Math.sin(a)*c*(.9-l));dc.stroke();if(v%20==0)dc.fillText(v,c+Math.cos(a)*c*.63,c+Math.sin(a)*c*.63)}
 const a=A(Math.min(140,kv));dc.strokeStyle='#ff7a2e';dc.lineWidth=w*.022;dc.beginPath();dc.moveTo(c-Math.cos(a)*c*.14,c-Math.sin(a)*c*.14);dc.lineTo(c+Math.cos(a)*c*.8,c+Math.sin(a)*c*.8);dc.stroke();dc.fillStyle='#cfd5d8';dc.beginPath();dc.arc(c,c,c*.08,0,7);dc.fill()}
function setN(n){n=Math.max(0,Math.min(NT.length-1,n));if(n!=st.n){st.n=n;if(navigator.vibrate)navigator.vibrate(8)}}
{const l=$('lev');let on=false;const mv=e=>{const r=$('rail').getBoundingClientRect();setN(Math.round((1-(e.clientY-r.top)/r.height)*(NT.length-1)))};l.onpointerdown=e=>{on=true;l.setPointerCapture(e.pointerId);mv(e)};l.onpointermove=e=>on&&mv(e);l.onpointerup=l.onpointercancel=()=>on=false;
 let dr=null;cv.onpointerdown=e=>{dr=[e.clientX,e.clientY,st.lx,st.ly];cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(dr){st.lx=dr[2]+(e.clientX-dr[0])*-.004;st.ly=Math.max(-.6,Math.min(.7,dr[3]+(e.clientY-dr[1])*.003))}};cv.onpointerup=cv.onpointercancel=()=>{dr=null};cv.ondblclick=()=>{st.lx=st.ly=0}}
addEventListener('keydown',e=>{const k=e.key;if(k=='ArrowUp'||k=='w')setN(st.n+1);else if(k=='ArrowDown'||k=='s')setN(st.n-1);else if(k==' ')setN(0);else if(k=='n')setN(8);else if(k=='c')view();else if(k=='h')horn();else return;e.preventDefault()});
function view(v){st.view=v??(st.view+1)%4;localSet('v',st.view);st.lx=st.ly=0;$('cab').hidden=st.view!=0;document.body.dataset.v=st.view;shT=null;size()}
$('bV').onclick=()=>view();$('bH').onclick=()=>horn();$('bM').onclick=()=>{st.run=false;$('menu').hidden=false;$('hud').hidden=true;$('cab').hidden=true};$('look').onclick=()=>{st.lx=st.ly=0};
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{start(b.dataset.go);view(st.view)});document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>setEra(b.dataset.e));document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>setQ(+b.dataset.q));$('again').onclick=()=>{start(st.k=='S'?'N':'S')};$('same').onclick=()=>start(st.k);
// ----------- 聲音 -----------
let ac,ng,nf,mo,mg,mute=false;
function audio(){if(ac){ac.resume?.();return}try{ac=new(window.AudioContext||webkitAudioContext);const b=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.97+(Math.random()*2-1)*.03;d[i]=l*6}const s=ac.createBufferSource();s.buffer=b;s.loop=true;nf=ac.createBiquadFilter();nf.type='lowpass';ng=ac.createGain();ng.gain.value=0;s.connect(nf).connect(ng).connect(ac.destination);s.start();mo=ac.createOscillator();mo.type='triangle';mg=ac.createGain();mg.gain.value=0;mo.connect(mg).connect(ac.destination);mo.start()}catch(e){ac=null}}
function sound(){if(!ac)return;const t=ac.currentTime,v=st.run?st.v*3.6:0,m=mute?0:1;ng.gain.setTargetAtTime(m*Math.min(.5,v/190),t,.1);nf.frequency.setTargetAtTime(160+v*9,t,.1);const n=NT[st.n],w=n!='N'&&v>.5&&n!='EB';mg.gain.setTargetAtTime(m*(w?.022*Math.min(1,60/(v+10)):0),t,.12);mo.frequency.setTargetAtTime(v<28?430+v*3:v<60?260+v*9:v*11,t,.08)}
function horn(){audio();if(!ac||mute)return;const t=ac.currentTime;for(const f of[370,466]){const o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.06,t+.05);g.gain.setValueAtTime(.06,t+.7);g.gain.linearRampToValueAtTime(0,t+.95);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+1)}}
$('bS').onclick=()=>{mute=!mute;$('bS').textContent=mute?'靜音中':'聲音'};
// ------------ 迴圈 -----------
let uiT=0,fps=60,slow=0;
function frame(t){requestAnimationFrame(frame);const raw=(t-last)/1000;last=t;const dt=Math.min(.05,raw);if(document.hidden||window.__hold)return;
 crossings(dt,t/1000);if(st.run){phys(dt);camera();setSig(st.k,st.s);if((uiT+=dt)>.09){uiT=0;ui();sound()}
  fps+=(1/Math.max(raw,.001)-fps)*.03;if(st.t>6&&fps<19){slow+=dt;if(slow>4&&Q>0){slow=0;setQ(Q-1);note('畫面有點喘，幫你降一級畫質')}}else slow=0}
 else{const s=RUN.S.s0+200+((t/1000*9)%4200),q=at('S',s);cam.clearViewOffset();cam.position.set(q.x+q.nx*7.5,5.2,q.z+q.nz*7.5);cam.rotation.set(-.06,Math.atan2(-q.dx,-q.dz)+.22,0,'YXZ');if(!shT||Math.hypot(shT[0]-q.x,shT[1]-q.z)>30){const c=[q.x+q.dx*45,q.z+q.dz*45];shT=[q.x,q.z];sun.target.position.set(c[0],0,c[1]);sun.position.set(c[0]+SD.x*200,SD.y*200,c[1]+SD.z*200);sun.target.updateMatrixWorld();ren.shadowMap.needsUpdate=true}setSig('S',0);sound()}
 ren.render(scene,cam)}
addEventListener('resize',size);
(async()=>{const bar=$('bar'),lb=$('lb');let i=0;for(const[n,f]of steps){lb.textContent=n;bar.style.width=(i++/steps.length*100)+'%';await new Promise(r=>setTimeout(r,16));f()}const t0=performance.now();while(loaded<pend&&performance.now()-t0<20000)await new Promise(r=>setTimeout(r,60));lb.textContent='上色';await new Promise(r=>setTimeout(r,16));window.__tri=flush();sun.shadow.mapSize.setScalar(2048);setQ(Q);setEra(era);
 $('load').hidden=true;$('go').hidden=false;window.__r3={setEra,crossings,XS,st,at,RUN,PF,SIG,scene,ren,cam,start,view,setN,phys,camera,setQ,ui,size,setSig,M};requestAnimationFrame(frame)})();
