// ===== 高鐵 N700ST（照使用者 3 張 TS02 第 12 車車頭照片做；之後任何跟高鐵平行的路段都叫 n7Train 就好） =====
// 照片：refphoto/n700st。白車身、下半灰、橘色大斜弧、黑色斜帶、黑色「整片包住」的擋風玻璃、兩顆一組的大燈
const n7I=(T,x)=>{let i=0;while(i<T.length-2&&T[i+1][0]<x)i++;const[a,b]=T[i],[c,d]=T[i+1],t=Math.max(0,Math.min(1,(x-a)/(c-a)));return b+(d-b)*t},n7S=(T,x)=>{const h=Math.min(.12,x*.5);return(n7I(T,x-h)+2*n7I(T,x)+n7I(T,x+h))/4};
const N7={top:[[0,.82],[.06,1.05],[.18,1.27],[.6,1.6],[1.5,1.86],[2.9,2.1],[4.8,2.38],[5.7,2.71],[6.6,3.0],[7.5,3.22],[8.4,3.37],[9.4,3.48],[10.6,3.56],[12,3.6],[30,3.6]],
 cw:[[0,.02],[.3,.35],[1.5,.62],[3,.78],[5,.98],[7,1.22],[9,1.5],[10.8,1.68],[30,1.68]],
 fh:[[0,.82],[.05,1.08],[.16,1.3],[.6,1.6],[1.4,1.82],[2.4,1.93],[4,1.95],[6,2.1],[8,2.5],[10,3.3],[11,3.56],[30,3.6]],
 fw:[[0,.03],[.05,.6],[.16,.95],[.45,1.24],[1,1.4],[2,1.52],[4,1.6],[7,1.65],[10,1.68],[30,1.68]],
 bot:[[0,.78],[.06,.6],[.18,.48],[.5,.34],[1,.24],[2,.18],[30,.18]],yc:[[0,.8],[.5,.95],[2,1.1],[6,1.35],[10.7,1.75],[30,1.75]]};
const n7P=(d,f)=>{const yc=n7S(N7.yc,d),s=Math.sin(f),c=-Math.cos(f),R=(w,h,p)=>1/Math.pow(Math.pow(Math.abs(s)/w,p)+Math.pow(Math.abs(c)/Math.max(.02,h),p),1/p);let r;
 if(c<0)r=R(Math.max(.03,n7S(N7.fw,d)),yc-n7S(N7.bot,d),3.2+Math.min(1.6,d*.25));else{const k=Math.min(1,Math.max(0,(d-7)/3.7)),a=R(Math.max(.03,n7S(N7.fw,d)),n7S(N7.fh,d)-yc,2.5+.6*k),b=R(Math.max(.02,n7S(N7.cw,d)),n7S(N7.top,d)-yc,2.1+k);r=Math.pow((Math.pow(a,9)+Math.pow(b,9))/(1+k),1/9)}return[r*s,yc+r*c]};
const N7W=[.955,.955,.95],N7G=[.44,.45,.47],N7O=[.91,.36,.09],N7K=[.085,.09,.105];
function n7Tex(head){const W=1536,H=384,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),im=g.createImageData(W,H),D=im.data,L=head?27.35:25,sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},rr=(x,y,w,h,r)=>{const a=Math.max(0,Math.abs(x)-w+r),b=Math.max(0,Math.abs(y)-h+r);return Math.hypot(a,b)-r};
 for(let i=0;i<W;i++){const d=i/(W-1)*L;for(let j=0;j<H;j++){const[x,y]=n7P(head?d:20,j/(H-1)*Math.PI);let C=N7W;
   const e=head?d:99;// 橘弧上緣／下緣
   if(y>.95&&y<2.2){const u=head?.95+.96*Math.pow(sm(5.2,11.2,d),.9)*(d>6.3||1?1:0):1.91,up=head?Math.min(1.91,.95+.96*Math.sin(Math.min(1,Math.max(0,(d-6.3)/4.4))*Math.PI/2)):1.91,lo=head?(d<12?.95:.95+.79*Math.sin(Math.min(1,(d-12)/1.7)*Math.PI/2)):1.74;
    if((!head||d>6.3)&&y<up&&y>=lo)C=N7O;else if(head&&d>12&&y<lo){const l2=d<14.5?.95:.95+.79*Math.sin(Math.min(1,(d-14.5)/1.7)*Math.PI/2);if(y>=l2)C=N7K}
    if(y>=1.95&&y<2.08&&(!head||d>13.7+(y-1.95)*4))C=N7K}
   if(y<=.95){C=N7G;const q=(d+.4)%2.1;if(y<.93&&y>.3&&q<.025)C=[.3,.31,.33];if(y<.28)C=[.2,.2,.21]}
   if(y>.93&&y<.97&&C!==N7K){const m=(y-.93)/.04,u=y<=.95?(head&&(d<=6.3||d>=12)||!head?N7W:N7O):C;C=[0,1,2].map(i=>N7G[i]*(1-m)+u[i]*m)}
   // 車窗、車門
   const w0=head?13.4:3.1,w1=head?L-2.4:L-3,f=(d-w0)/1.04,k=Math.round(f);if(k>=0&&w0+k*1.04<w1){const v=rr(d-w0-k*1.04,y-2.58,.25,.3,.13);if(v<0)C=v>-.035?[.5,.52,.54]:[.1,.115,.13]}
   const door=(z,w,big)=>{const v=rr(d-z,y-(big?2.0:1.95),w,big?.98:.92,.12);if(Math.abs(v)<.014)C=[.5,.5,.5];const q=rr(d-z,y-2.72,big?.16:.12,.3,.1);if(q<0)C=[.07,.075,.085]};if(head){door(10.85,.27,0);door(11.95,.4,1)}else door(1.35,.4,1);door(L-1.2,.4,1);
   if(y>3.05&&y<3.3&&(head?d>13&&d<13.8:d>2.3&&d<3.1)&&x>.9)C=[.07,.08,.09];
   if(head){// 擋風玻璃黑區
    if(d>4.7&&d<10.3){const u=(d-4.7)/5.6,hw=1.02*Math.pow(Math.sin(Math.PI*Math.min(1,Math.pow(u,.72))),.55)+.12*(1-u),bx=x;if(bx<hw&&y>2.1){C=N7K;const fr=rr(d-6.35,bx,1.05,.62-.1*(d-6.35),.1);if(Math.abs(fr)<.018)C=[.3,.31,.33];else if(fr<0)C=[.13,.155,.18];const sw=Math.hypot((d-7.55)/1.05,(bx-.84)/.2);if(sw<1&&fr>.03)C=sw>.86?[.3,.31,.33]:[.12,.145,.17]}}
    // 大燈
    if(d>1.2&&d<2.6&&x>.7&&y>1.2){const u=(d-1.2)/1.35,mid=1.44+.24*u,h=.135*Math.sin(Math.PI*Math.pow(Math.min(1,u),.75));if(Math.abs(y-mid)<h){C=[.1,.105,.115];for(const z of[1.62,1.95]){const q=Math.hypot((d-z)/.15,(y-(1.44+.24*(z-1.2)/1.35))/.085);if(q<1)C=q<.7?[.86,.85,.78]:[.35,.36,.38]}}}}
   const p=(j*W+i)*4;D[p]=C[0]*255;D[p+1]=C[1]*255;D[p+2]=C[2]*255;D[p+3]=255}}
 g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.flipY=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t}
let n7C={};function n7Car(head){if(n7C[head])return n7C[head].clone();const L=head?27.35:25,K=26,R=[];if(head){for(let i=0;i<=58;i++)R.push(12*Math.pow(i/58,1.9));R.push(L)}else R.push(0,L);
 const P=[],U=[],I=[],n=K*2;for(const d of R)for(let j=0;j<n;j++){const f=j<=K?j/K:(n-j)/K,[x,y]=n7P(head?Math.max(d,.002):20,f*Math.PI);P.push(j<=K?x:-x,y,L/2-d);U.push(d/L,f)}
 for(let i=0;i<R.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n,c=a+n,e=b+n;I.push(a,b,c,b,e,c)}
 const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();g.keep=1;const m=new THREE.Mesh(g,LAMB({map:n7Tex(head),side:THREE.DoubleSide}));m.castShadow=true;const G=new THREE.Group;G.add(m);
 {const p=[],nn=[],c=[],ix=[];vbox(p,nn,c,ix,-1.45,1.45,.75,3.35,-L/2-.24,-L/2+.02,[.05,.05,.055]);if(!head)vbox(p,nn,c,ix,-1.45,1.45,.75,3.35,L/2-.02,L/2+.24,[.05,.05,.055]);for(const z of[-L/2+3.75,L/2-(head?6.1:3.75)])for(const e of[-1.25,1.25])for(const x of[-.72,.72])vbox(p,nn,c,ix,x-.07,x+.07,0,.86,z+e-.4,z+e+.4,[.12,.12,.12]);const q=new THREE.BufferGeometry;q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));q.setAttribute('color',new THREE.Float32BufferAttribute(c,3));q.setIndex(ix);q.keep=1;G.add(new THREE.Mesh(q,LAMB({vertexColors:true})))}
 G.userData.L=L;n7C[head]=G;return G.clone()}
const N7L=27.35*2+25*10+.5*11;let n7At=[];
// 在路徑 p 的 s0 處放一整列 12 輛（兩端都有車頭）；h＝軌面高
function n7Train(p,s0,h=0){let d=s0;const G=[];for(let i=0;i<12;i++){const e=i==0||i==11?1:0,g=n7Car(e),l=g.userData.L;putCar(g,p,d+l/2,0,h);if(i==0)g.rotation.y+=Math.PI;g.updateMatrixWorld(true);G.push(g);d+=l+.5}return G}
function n7Park(t){let k=0;const at_=[],RR=t.R.filter(r=>r.g&&!r.h&&plen(r.p)<700).sort((a,b)=>plen(a.p)-plen(b.p));for(const r of RR){if(k>=5)continue;const l=plen(r.p);if(l<N7L+8)continue;const s0=(l-N7L)/2,ok=[0,.25,.5,.75,1].map(f=>pt(r.p,s0+f*N7L)).every(c=>at_.every(q=>Math.hypot(q[0]-c[0],q[1]-c[1])>3.9)&&altNear(c[0],c[1],t)>4&&(()=>{const[s,o]=offS(t,[c[0],c[1]]);return Math.abs(o)>4.2&&Math.abs(o-nOff(s))>4.2})());if(!ok)continue;k++;for(let d=0;d<=N7L;d+=4){const c=pt(r.p,s0+d);at_.push([c[0],c[1]])}for(const g of n7Train(r.p,s0))add(g)}}
