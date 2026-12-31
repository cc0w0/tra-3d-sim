// ===== 雨天：3D 雨絲、濕地面反光與漣漪、擋風玻璃水珠（折射窗外畫面） =====
// 濕度與時間藉由 1 號聚光燈（車站燈盒，角度本來就沒用到）的 coneCos／penumbraCos 傳進所有材質
{const C=THREE.ShaderChunk;C.emissivemap_fragment+=`
#if defined(USE_FOG) && NUM_SPOT_LIGHTS > 1
 {float wt_=acos(clamp(spotLights[1].coneCos,-1.,1.));
 if(wt_>.012){vec3 up_=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);float uu=dot(normal,up_);diffuseColor.rgb*=1.-.2*wt_;
  if(uu>.8){vec3 V_=normalize(vViewPosition);float vd=length(vViewPosition),cg=max(dot(V_,up_),0.);diffuseColor.rgb*=1.-.3*wt_;vec3 sky_=fogColor*fogColor;
   #ifdef WETR
    vec3 wp=cameraPosition-(vViewPosition*mat3(viewMatrix));float n_=sin(wp.x*.71+sin(wp.z*.43)*1.7)*sin(wp.z*.63+sin(wp.x*.37)*1.9);float pd=smoothstep(-.35,.75,n_);
    float fr=.03+.8*pow(1.-cg,4.);diffuseColor.rgb*=1.-.22*pd*wt_;totalEmissiveRadiance+=sky_*fr*wt_*(.4+.6*pd);
    if(vd<26.){float ph=acos(clamp(spotLights[1].penumbraCos,-1.,1.))/wt_;vec2 g_=wp.xz*2.6;float a_=0.;for(int i=0;i<2;i++){vec2 c_=floor(g_),f_=fract(g_)-.5;vec3 h_=fract(sin(vec3(dot(c_,vec2(127.1,311.7)),dot(c_,vec2(269.5,183.3)),dot(c_,vec2(419.2,371.9))))*43758.5453);float t_=fract(ph*2.+h_.z),r_=t_*.42,d_=length(f_-(h_.xy-.5)*.3);a_+=smoothstep(.055,.0,abs(d_-r_))*(1.-t_)*step(.38,h_.x);g_=g_*1.37+17.3;}
     totalEmissiveRadiance+=(sky_*.5+.02)*a_*wt_*(1.-vd/26.)*clamp(cg*3.,0.,1.);}
   #else
    totalEmissiveRadiance+=sky_*wt_*.12*pow(1.-cg,3.);
   #endif
  }}}
#endif
`}
for(const k of['asph','road1','road2','plat','conc','yel'])if(M[k])M[k].defines={...(M[k].defines||{}),WETR:1};
const RN={t:0,off:[0,0,0],wet:0,k:0};
const RNU={off:{value:new THREE.Vector3},vel:{value:new THREE.Vector3},cv:{value:new THREE.Vector3},px:{value:new THREE.Vector2(1,1)},col:{value:new THREE.Color},al:{value:0},hl:{value:new THREE.Vector4},ctr:{value:new THREE.Vector3},ex:{value:.03}};
const RNM=(()=>{const N=7000,g=new THREE.InstancedBufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const a=new Float32Array(N*4);let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<N*4;i++)a[i]=R();g.setAttribute('sd',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=N;
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false,uniforms:RNU,side:THREE.DoubleSide,vertexShader:`attribute vec4 sd;uniform vec3 off,vel,cv,ctr;uniform vec2 px;uniform float ex,al;uniform vec4 hl;varying float a;varying vec2 q;varying float lt;
void main(){bool far=sd.w>.55;vec3 B=far?vec3(64.,34.,64.):vec3(20.,13.,20.);vec3 r=mod(sd.xyz*B+off*(far?1.:1.)*vec3(1.)+vec3(1000.)*0.,B)-B*.5+ctr*(far?26.:7.5);
 vec3 w=(vel-cv)*ex*(.8+.4*fract(sd.w*37.))*(far?1.5:1.);vec3 p0=r,p1=r-w;vec4 c0=projectionMatrix*viewMatrix*vec4(cameraPosition+p0,1.),c1=projectionMatrix*viewMatrix*vec4(cameraPosition+p1,1.);
 float dd=length(r);a=0.;q=position.xy;lt=0.;if(c0.w<.3||c1.w<.3){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec2 s0=c0.xy/c0.w*px,s1=c1.xy/c1.w*px,d=s1-s0;float L=length(d);d=L>.001?d/L:vec2(0.,1.);vec2 n=vec2(-d.y,d.x);float wp=(far?.011:.0034)*projectionMatrix[1][1]*px.y/max(c0.w,.3),wd=max(wp,.62);
 vec4 c=mix(c0,c1,position.y);c.xy+=n*position.x*wd/px*c.w;gl_Position=c;
 a=al*min(1.,wp/wd*1.5)*smoothstep(1.3,3.2,dd)*(1.-smoothstep(far?22.:7.,far?40.:14.,length(r-ctr*(far?26.:7.5))))*(far?.55:1.);a*=clamp(26./max(L,8.),.35,1.);
 vec3 u=normalize(r);lt=hl.w*smoothstep(.93,.995,dot(u,hl.xyz))*min(1.,9./dd);
 #ifdef RAIN_CINEMA
   lt=dropLight(cameraPosition+r-rtOrigin);
   if(lt<.0){a=0.;lt=0.;gl_Position=vec4(2.,2.,2.,1.);}
 #endif
}`,
 fragmentShader:`uniform vec3 col;varying float a;varying vec2 q;varying float lt;void main(){float e=(1.-q.x*q.x)*smoothstep(0.,.25,q.y)*smoothstep(1.,.55,q.y);gl_FragColor=vec4(col+vec3(.85,.9,1.)*lt,min(1.,(a+lt*.35*a*3.)*e));}`}));m.frustumCulled=false;m.renderOrder=60;m.visible=false;scene.add(m);return m})();
const RV=new THREE.Vector3,RSZ=new THREE.Vector2;
function rainPre(o,S,k,T){const hold=rayLight.hold(o),cover=S>181752&&S<181990?1:0,dry=Math.max(tf,cover,o.cov||0),dt=hold?0:Math.min(.1,Math.max(0,performance.now()/1000-(RN.now||0)));RN.now=performance.now()/1000;const rk=(o.rain||0)*(1-dry);if(!rk)RN.k=0;else if(!hold)RN.k+=(rk-RN.k)*Math.min(1,dt*(rk<RN.k?9:5)+.02);
 if(!hold)RN.wet+=((o.rainB?.55+.45*o.rainB:0)*(1-tf)-RN.wet)*Math.min(1,dt*4+.05);RN.t+=dt;const w=RN.wet<.012?0:RN.wet;stL.angle=Math.max(.0001,w);stL.penumbra=1-(RN.t*.8%1);
 {const f=w*(1-tf);scene.fog.far*=1-.74*f;scene.fog.near*=1-.95*f;if(FAR&&f>.6)FAR.visible=false}
 RNM.visible=RN.k>.02&&o.ext!=5;if(!RNM.visible)return;const q=at(k,T),wx=1.6+Math.sin(RN.t*.31)*.9,v=[wx,-8.6,.8+Math.sin(RN.t*.17)*.7],cx=[cam.position.x,cam.position.y,cam.position.z];if(!RN.c)RN.c=cx;
 // 雨滴在世界座標落下；鏡頭往前跑，雨就迎面飛來
 for(let i=0;i<3;i++){let d=cx[i]-RN.c[i];if(Math.abs(d)>60)d=0;RN.off[i]=(RN.off[i]+v[i]*dt-d)%(64*20*34*13)}RN.c=cx;RNU.off.value.fromArray(RN.off);
 const sp=o.ext==3?0:(o.v||0);RNU.vel.value.fromArray(v);RNU.cv.value.set(q.dx*sp,0,q.dz*sp);RNU.ex.value=.034/(1+Math.abs(sp)*.025);cam.getWorldDirection(RV);RNU.ctr.value.copy(RV);ren.getDrawingBufferSize(RSZ);RNU.px.value.set(RSZ.x/2,RSZ.y/2);
 const L=o.night?.16:.45+.5*o.light;RNU.col.value.setRGB(.86*L,.9*L,.95*L);RNU.al.value=(o.night?.42:.62)*(.6+.4*RN.k);RNM.geometry.instanceCount=Math.round((Q>0?7000:3200)*(.25+.75*RN.k));RNU.hl.value.set(q.dx,-.02,q.dz,o.ext?0:(o.hl||0)*(o.night?.75:.12+.5*(1-o.light)));}
// ---- 擋風玻璃水珠：把剛畫好的窗外畫面抓下來，每顆水珠當小透鏡（上下顛倒）取樣 ----
const DRS=new THREE.Scene,DRC=new THREE.OrthographicCamera(0,1,0,1,-1,1);let DRT=null;
// 玻璃上的座標先隨駕駛室相機投影，再從螢幕座標折射窗外影像。
const glassView={value:new THREE.Matrix3()};
const DRU={glassView,t:{value:null},asp:{value:1},lum:{value:1}};
const DRM=(()=>{const g=new THREE.InstancedBufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('d',new THREE.InstancedBufferAttribute(new Float32Array(1400*4),4).setUsage(THREE.DynamicDrawUsage));g.setAttribute('e',new THREE.InstancedBufferAttribute(new Float32Array(1400*4),4).setUsage(THREE.DynamicDrawUsage));
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false,side:THREE.DoubleSide,uniforms:DRU,vertexShader:`attribute vec4 d,e;uniform mat3 glassView;uniform float asp;varying vec2 p,c;varying vec4 k;
void main(){p=position.xy;k=e;
 vec3 center=glassView*vec3(d.xy*2.-1.,1.);
 c=center.xy/center.z*.5+.5;float s=sin(e.y),o=cos(e.y);vec2 v=vec2(position.x*d.z,position.y*d.z*d.w);v=vec2(v.x*o-v.y*s,v.x*s+v.y*o);v.x/=asp;vec3 pos=glassView*vec3((d.xy+v)*2.-1.,1.);
 gl_Position=vec4(pos.xy,0.,pos.z);}`,
 fragmentShader:`uniform sampler2D t;uniform float lum;varying vec2 p,c;varying vec4 k;
void main(){vec2 q=p;q.x*=1.+.35*k.w*q.y;q.x+=.1*sin(q.y*3.+k.z*40.);float r=length(q);if(r>1.)discard;float h=sqrt(1.-r*r);
 vec2 n=q*(.35+.65*r);vec2 u=c-n*vec2(.075,.17)*(.7+.6*k.z);vec3 s=texture2D(t,clamp(u,.002,.998)).rgb;s=mix(s,texture2D(t,clamp(u+vec2(.012,.02),.002,.998)).rgb,.4);
 float ed=smoothstep(.55,1.,r);s*=1.-.42*ed*(.55+.45*q.y);s+=vec3(.9,.95,1.)*lum*(.3*smoothstep(.34,.0,length(q-vec2(-.3,.42)))+.1*ed*smoothstep(.2,-.9,q.y));
 gl_FragColor=vec4(s,smoothstep(1.,.8,r)*k.x);}`}));m.frustumCulled=false;DRS.add(m);return m})();
// 水膜：先做好一張小水珠貼圖（法線、出現門檻、形狀），再照水量一顆一顆浮出來；沒水的地方完全透明
const GFT=(()=>{const N=512,a=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){a[i*4]=a[i*4+1]=128;a[i*4+2]=255;a[i*4+3]=0}let s=77;const R=()=>(s=(s*16807)%2147483647)/2147483647,P=[];
 for(let k=0;k<14000&&P.length<2300;k++){const b=R(),r=k<60?6+R()*2.2:k<420?4+R()*2.2:2+R()*R()*3,x=R()*N,y=R()*N;let ok=true;for(const p of P){let dx=Math.abs(p[0]-x),dy=Math.abs(p[1]-y);dx=Math.min(dx,N-dx);dy=Math.min(dy,N-dy);if(dx*dx+dy*dy<(p[2]+r+.6)**2){ok=false;break}}if(ok)P.push([x,y,r,b,R()*.35,R()*6.3])}
 for(const[x,y,r,b,e,h]of P){const th=Math.round((.06+.86*Math.pow(b,.85))*255);for(let j=-Math.ceil(r)-1;j<=r+1;j++)for(let i=-Math.ceil(r)-1;i<=r+1;i++){const X=(Math.floor(x)+i+N)%N,Y=(Math.floor(y)+j+N)%N,dx=(Math.floor(x)+i+.5-x)/r,dy=(Math.floor(y)+j+.5-y)/r,q=Math.hypot(dx,dy)*(1+e*.5*Math.sin(Math.atan2(dy,dx)*2+h));if(q>1.12)continue;const o=(Y*N+X)*4,m=Math.max(0,Math.min(1,(1.12-q)*r*.8));a[o]=128+dx*122;a[o+1]=128+dy*122;a[o+2]=th;a[o+3]=m*255}}
 const t=new THREE.DataTexture(a,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
let GFW=null;const GFU={glassView,resolution:{value:RSZ},t:{value:null},g:{value:GFT},w:{value:null},asp:{value:1},lum:{value:1},hi:{value:1}},GFS=new THREE.Scene;
{const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false,uniforms:GFU,vertexShader:`
 uniform mat3 glassView;
 varying vec2 glassUV;
 void main(){
   glassUV=position.xy*.5+.5;
   vec3 pos=glassView*vec3(position.xy,1.);
   gl_Position=vec4(pos.xy,0.,pos.z);
 }`,fragmentShader:`uniform sampler2D t,g,w;uniform float asp,lum,hi;
 uniform vec2 resolution;
 varying vec2 glassUV;
void lay(vec2 u,float f,float a,inout vec2 n,inout float m,inout float e){vec4 q=texture2D(g,u);float on=smoothstep(q.b-.03,q.b+.05,f)*q.a;if(on>m){m=on;n=(q.rg*2.-1.)*a;e=length(q.rg*2.-1.);}}
void main(){
 vec2 c=gl_FragCoord.xy/resolution;
 float f=texture2D(w,vec2(glassUV.x,1.-glassUV.y)).r;if(f<.015)discard;
 vec2 n=vec2(0.),p=vec2(glassUV.x*asp,glassUV.y);float m=0.,e=0.;lay(p*2.9,f,1.,n,m,e);if(hi>.5)lay(p.yx*4.3+.37,f*.9,.8,n,m,e);
 vec3 s=texture2D(t,clamp(c-n*vec2(.05,.12),.002,.998)).rgb;s*=1.-.5*smoothstep(.5,1.05,e)*(.6+.4*n.y);s+=vec3(.9,.95,1.)*lum*(.34*smoothstep(.36,.05,length(n-vec2(-.3,.42)))*step(.01,m)+.1*smoothstep(.6,1.,e)*smoothstep(.1,-.8,n.y));
 float k=.0022+.0028*f;vec3 b=(texture2D(t,c+vec2(k,k)).rgb+texture2D(t,c+vec2(-k,k*1.4)).rgb+texture2D(t,c+vec2(k*1.3,-k)).rgb+texture2D(t,c-vec2(k,k*1.2)).rgb)*.25+vec3(.5,.54,.58)*lum*.07*f;float ba=.72*smoothstep(.05,.8,f);
 gl_FragColor=vec4(mix(b,s,m),max(m*.95,ba));}`}));m.frustumCulled=false;GFS.add(m)}
function rainPost(o,motion){
 const D=o.drops,F=o.film;
 if(o.ext||o.cov===1||!D||!D.length&&!(F&&F.on>.02))return;
 if(motion)glassView.value.copy(motion);else glassView.value.identity();
 ren.getDrawingBufferSize(RSZ);const w=RSZ.x|0,h=RSZ.y|0;if(!DRT||DRT.image.width!=w||DRT.image.height!=h){DRT&&DRT.dispose();DRT=new THREE.FramebufferTexture(w,h);DRT.minFilter=DRT.magFilter=THREE.LinearFilter;DRU.t.value=GFU.t.value=DRT}
 ren.copyFramebufferToTexture(DRT);const g=DRM.geometry,a=g.attributes.d.array,e=g.attributes.e.array,n=Math.min(1400,D.length);for(let i=0;i<n;i++){const d=D[i],j=i*4;a[j]=d.u;a[j+1]=1-d.v;{const n_=d.n==null?1:d.n;a[j+2]=d.r*.00125*(1+1.25*(1-n_)*(1-n_));}a[j+3]=d.s||1;e[j]=d.a*(d.n<1?.55+.45*d.n:1);e[j+1]=d.rot||0;e[j+2]=d.z||.5;e[j+3]=d.run?1:0}
 g.attributes.d.needsUpdate=g.attributes.e.needsUpdate=true;g.instanceCount=n;DRU.asp.value=o.vw/o.vh;DRU.lum.value=o.night||tf>.5?.12:.25+.6*o.light;ren.autoClear=false;const sm=ren.shadowMap.needsUpdate;ren.shadowMap.needsUpdate=false;if(F&&F.on>.02){if(!GFW){GFW=new THREE.DataTexture(F.b,F.W,F.H,THREE.RedFormat);GFW.unpackAlignment=1;GFW.minFilter=GFW.magFilter=THREE.LinearFilter;GFU.w.value=GFW}GFW.needsUpdate=true;GFU.asp.value=o.vw/o.vh;GFU.lum.value=DRU.lum.value;GFU.hi.value=Q>0?1:0;ren.render(GFS,DRC)}ren.render(DRS,DRC);ren.shadowMap.needsUpdate=sm;ren.autoClear=true}
