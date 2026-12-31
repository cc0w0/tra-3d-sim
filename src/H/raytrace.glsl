// WebGL 2。座標以本次 BVH 中心為原點，長度單位為公尺。
varying vec3 relativePosition,worldNormal;
uniform vec3 rtOrigin,rtSun,rtSky;
uniform vec4 rtLamp;
uniform int rtKind;
uniform float rtRange,rtDay,rtWet;
uniform bool rtUltra;
uniform vec3 rtBeam;
uniform float rtOpen,rtClock,rtNight;
varying vec2 surfaceUV;
varying float localHeight;
uniform vec2 rtWetOrigin;
uniform int rtSources;
#ifdef CINEMA
uniform float rtStorm,rtPhase;
uniform vec2 rtGatherPx;
uniform vec4 rtBand;
bool behindDesk(vec2 uv,float pad){
  return (uv.y<rtBand.x-pad||uv.y>rtBand.y+pad)&&uv.x>rtBand.z+pad&&uv.x<rtBand.w-pad;
}
uniform highp sampler2D rtCloudAtlas;
uniform bool rtStill;
#endif
uniform vec4 rtLights[16];

vec3 albedo(int tint){
  if(tint==65536)return vec3(.46,.52,.55);
  return vec3(float((tint>>9)&31),float((tint>>4)&31),float(tint&15)*2.)/31.;
}
float beam(vec3 p){
  vec3 v=p-rtLamp.xyz;
  float d=max(.01,length(v));
  return rtLamp.w*smoothstep(.91,.999,dot(v/d,rtBeam))*(1.-smoothstep(18.,60.,d));
}
float noise(vec2 v){
  return fract(52.982*fract(dot(v,vec2(.06711056,.00583715))));
}

#ifdef GATHER
uniform highp sampler2D rtHistory;
uniform float rtSample;
#ifdef CINEMA
uniform mat4 rtPrevView;
uniform vec3 rtPrevEye;
uniform bool rtValid;
// 行駛時只沿用同一處地表的間接光。離開前一個視錐、越過深度斷層或
// 貼近移動車廂即捨棄歷史。車身、反射與號誌的全解析畫面不走這段歷史。
vec3 temporalLight(vec3 p,vec3 current){
  vec3 world=p+rtOrigin;
  vec4 clip=rtPrevView*vec4(world,1.);
  if(clip.w<=.02)return current;
  vec2 uv=clip.xy/clip.w*.5+.5;
  if(any(lessThanEqual(uv,vec2(0.)))||any(greaterThanEqual(uv,vec2(1.))))return current;
  for(int i=0;i<8;i++){
    if(i>=rtCount)break;
    vec3 v=p-rtCars[i*3].xyz;
    float lateral=abs(dot(v,rtCars[i*3+1].xyz));
    float along=abs(dot(v,rtCars[i*3+2].xyz));
    if(lateral<2.1&&along<rtCars[i*3].w+.5)return current;
  }
  vec4 last=textureLod(rtHistory,uv,0.);
  float oldZ=mod(floor(last.a*255.+.5),128.)/127.;
  float z=length(world-rtPrevEye),delta=abs(oldZ*oldZ*96.-z);
  float w=1.-smoothstep(.105+.012*z,.20+.027*z,delta);
  vec3 residual=clamp(last.rgb-current,vec3(-.145),vec3(.145));
  return current+residual*(.78*w);
}
#endif
// 燈池取自真實幾何中的燈面，不額外放置燈具。只對照度貢獻最大的光源查遮擋。
float localLight(vec3 p,vec3 n){
  float light=0.;
  vec3 dir=vec3(0.);
  for(int i=0;i<16;i++){
    if(i>=rtSources)break;
    vec3 v=rtLights[i].xyz-p;
    float d2=dot(v,v);
    if(d2>100.||d2<.02||v.y<0.)continue;
    float w=dot(n,v)*inversesqrt(d2)*rtLights[i].w/(1.+.32*d2);
    if(w>light){dir=v;light=w;}
  }
  if(light<.025)return 0.;
  float d=length(dir);
  if(castRay(p,dir/d,d-.11,true).t<d-.11)return 0.;
  return light;
}
// 對餘弦加權半球取樣，命中面按其固有色、朝向及能否看見太陽估算一次漫反射。
// 儲存環境光及接觸遮蔽的合計，alpha 共用於遮雨和平方根距離。
void main(){
  #ifdef CINEMA
    if(behindDesk(gl_FragCoord.xy*rtGatherPx,.02)){gl_FragColor=vec4(0.,0.,0.,1.);return;}
  #endif
  vec3 e=relativePosition-(cameraPosition-rtOrigin);
  float dist=length(e);
  if(dist>rtRange){gl_FragColor=vec4(0.,0.,0.,1.);return;}
  vec3 n=normalize(worldNormal);
  if(dot(n,e)>0.)n=-n;
  vec3 p=relativePosition+n*.032;
  vec3 side=normalize(cross(n,abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.)));
  vec3 along=cross(n,side);
  float phase=rtSample;
  #ifdef CINEMA
    phase=rtPhase;
  #endif
  float phi=noise(gl_FragCoord.xy)*6.283185+phase*2.399963;
  float nearOcc=0.;
  vec3 bounce=vec3(0.);
  int samples=rtUltra?4:3;
  #ifdef CINEMA
    samples=rtStill?6:3;
  #endif
  for(int i=0;i<6;i++){
    if(i>=samples)break;
    float f=(float(i)+fract(.5+phase*.414214))/float(samples);
    float angle=phi+float(i)*2.399963;
    vec3 d=sqrt(1.-f)*n+sqrt(f)*(cos(angle)*side+sin(angle)*along);
    float reach=rtUltra?12.:4.;
    Hit h=castRay(p,d,reach,!rtUltra);
    if(h.t>=reach){
      // 遠方地面不在局部包圍盒中，向下的光線以地表的平均反照率收尾。
      bounce+=mix(vec3(.51,.42,.31)*rtOpen,rtSky*(.42+.52*rtOpen),smoothstep(-.25,.25,d.y));
    }else{
      nearOcc+=1.-smoothstep(.06,3.1,h.t);
      if(!rtUltra)continue;
      vec3 hitPoint=p+h.t*d;
      if(h.tint>=16384&&h.tint<65536){
        bounce+=vec3(.24,.23,.22);
        continue;
      }
      float sky=rtDay*max(0.,dot(h.n,rtSun));
      if(sky>.04&&castRay(hitPoint+h.n*.034,rtSun,15.,true).t<15.)sky=0.;
      float hl=beam(hitPoint);
      bounce+=albedo(h.tint)*(vec3(.22,.26,.31)*rtOpen+vec3(1.12,1.,.84)*sky+
        vec3(.53,.49,.43)*hl);
    }
  }
  vec3 light=bounce/float(samples);
  float contact=nearOcc/float(samples);
  vec3 energy=(rtUltra?.65:.32)*sqrt(light)*(.95-.27*n.y)-vec3(.73*contact);
  if(rtSources>0&&rtOpen<.91)
    energy+=vec3(.92,1.05,1.16)*localLight(p,n)*(1.-rtOpen);
  vec3 enc=clamp(.45+.54*energy,.0,1.);
  #ifdef CINEMA
    if(rtValid)enc=temporalLight(relativePosition,enc);
  #endif
  if(rtSample>.0){
    vec3 last=texelFetch(rtHistory,ivec2(gl_FragCoord.xy),0).rgb;
    enc=mix(enc,last,rtSample/(rtSample+1.));
  }
  // 遮雨查詢也走同一份場景。結果存在最高位元，讓棚緣沿深度濾波。
  bool covered=rtWet>.03&&n.y>.8&&castRay(p,vec3(0.,1.,0.),20.,true).t<20.;
  float code=floor(sqrt(dist/96.)*127.+.5)+(covered?128.:0.);
  gl_FragColor=vec4(enc,code/255.);

}
#else
uniform highp sampler2D rtIndirect,rtFrame,rtGrain,rtPanorama;
uniform vec2 rtPixel;
uniform float rtCloud,rtAzimuth;
uniform mat4 rtView,rtTrackVP,rtPlatformVP;
uniform highp sampler2D rtTrack,rtPlatform;
uniform vec4 rtLevel;
uniform int rtMirrors;

// 雙邊放大，保留雨棚邊和前後車之間的深度斷層。
vec3 indirect(vec2 uv,float dist,out float cover){
  vec2 dims=vec2(textureSize(rtIndirect,0));
  vec2 g=uv*dims-.5;
  ivec2 cell=ivec2(floor(g+.5));
  float sum=.0001;cover=0.;
  vec3 color=vec3(0.);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    ivec2 at=cell+ivec2(i,j);
    vec4 s=texelFetch(rtIndirect,clamp(at,ivec2(0),ivec2(dims)-1),0);
    vec2 offset=g-vec2(at);
    float z=mod(floor(s.a*255.+.5),128.)/127.;
    float w=exp2(-.78*dot(offset,offset)-abs(z*z*96.-dist)/(.095+.037*dist));
    cover+=step(.5,s.a)*w;
    color+=(s.rgb-.45)*w;sum+=w;
  }
  cover=smoothstep(.23,.77,cover/sum);
  return color/(.54*sum);
}
vec3 sky(vec3 d){
  float h=max(0.,d.y);
  vec2 uv=vec2(fract(atan(d.z,d.x)/6.283185+rtAzimuth),asin(h)/1.570796);
  vec3 clouds=textureLod(rtPanorama,uv,0.).rgb;
  #ifdef CINEMA
    if(rtStorm>.25){
      vec4 layer=textureLod(rtCloudAtlas,vec2(.5+atan(d.z,d.x)/6.283185+rtClock*.00016,uv.y),.0);
      return sqrt(max(vec3(0.),rtSky*(1.11-.77*layer.r+.52*layer.g-.16*layer.a)));
    }
  #endif
  return sqrt(max(vec3(0.),mix(rtSky,clouds,rtCloud*rtOpen*smoothstep(.04,.45,h))));
}
vec3 radiance(Hit h,vec3 d,vec3 p){
  if(h.tint>=16384&&h.tint<65536)return vec3(1.,.98,.91);
  vec3 q=p+h.t*d;
  float sun=max(0.,dot(h.n,rtSun));
  vec3 tint=sqrt(albedo(h.tint)*(.027+.21*rtOpen+rtDay*.59*sun+.47*beam(q)));
  if(!rtUltra)return tint;
  // 交點在畫面內且能直視鏡頭時，沿用此幀已畫好的材質、塗裝與燈光。
  // 畫面外仍使用同一個三維交點，不沿畫面邊緣拉長顏色。
  vec4 pos=rtView*vec4(q+rtOrigin,1.);
  if(pos.w<.2)return tint;
  vec2 uv=pos.xy/pos.w*.5+.5;
  vec2 edge=min(uv,1.-uv);
  float weight=smoothstep(.0,.075,min(edge.x,edge.y));
  vec3 eye=cameraPosition-rtOrigin-q;
  if(weight>0.&&dot(h.n,eye)>.0){
    float len=length(eye)-.08;
    if(len>.05&&castRay(q+.045*h.n,normalize(eye),len,true).t>=len){
      return mix(tint,textureLod(rtFrame,uv,0.).rgb,weight);
    }
  }
  return tint;
}

// 雨滴落點固定在世界座標，一圈主波及衰減的回波。單位以公尺計。
vec3 hashRain(vec2 cell){
  vec3 q=fract(cell.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.xxy+q.yzz)*q.zyx);
}
float rainNoise(vec2 q){
  vec2 id=floor(q),f=fract(q);f=f*f*(3.-2.*f);
  return mix(mix(hashRain(id).x,hashRain(id+vec2(1.,0.)).x,f.x),
             mix(hashRain(id+vec2(0.,1.)).x,hashRain(id+1.).x,f.x),f.y);
}
vec2 ripple(vec2 q,float t){
  vec3 a=hashRain(floor(q));
  vec2 v=fract(q)-.5-(a.xy-.5)*.34;
  float d=length(v),life=fract(t+a.z),x=(d-.31*life)*65.;
  return v/(d+.003)*sin(x)*exp2(-.065*x*x)*(1.-life)*smoothstep(.0,.07,life);
}
vec3 planeReflection(vec3 pos,vec3 d,bool platform,float rough){
  vec4 q=(platform?rtPlatformVP:rtTrackVP)*vec4(pos,1.);
  if(q.w<.06)return sky(d);
  vec2 uv=q.xy/q.w*.5+.5;
  vec2 edge=min(uv,1.-uv);
  float weight=smoothstep(.0,.032,min(edge.x,edge.y));
  if(weight<=.0)return sky(d);
  // 積水中央保留細節。微表面越粗糙，取樣足跡越大，燈光沿鏡射方向拉長。
  float lod=.15+rough*2.65;
  #ifdef CINEMA
    vec2 size=platform?vec2(textureSize(rtPlatform,0)):vec2(textureSize(rtTrack,0));
    float spreadPixels=max(size.x,size.y)/1000.;
    lod=max(.0,lod-.25+log2(max(.55,spreadPixels)));
  #endif
  vec2 spread=vec2(.00045,.0023)*rough*(1.+rough*2.);
  vec3 color;
  if(platform){
    color=textureLod(rtPlatform,uv,lod).rgb*.56+
      (textureLod(rtPlatform,uv+spread,lod).rgb+textureLod(rtPlatform,uv-spread,lod).rgb)*.22;
  }else{
    color=textureLod(rtTrack,uv,lod).rgb*.56+
      (textureLod(rtTrack,uv+spread,lod).rgb+textureLod(rtTrack,uv-spread,lod).rgb)*.22;
  }
  // 夜間的亮點沿視線拉開。只讓已畫入倒影的燈具產生光帶，不在地面直接加亮斑。
  if(rtUltra&&rtOpen<.6){
    vec3 streak=vec3(0.);
    for(int i=1;i<=3;i++){
      float r=float(i);
      vec2 v=vec2(.0,r*r*.0026*(1.+rough));
      float l=1.2+r*.71;
      vec3 glow=platform?
        textureLod(rtPlatform,uv+v,l).rgb+textureLod(rtPlatform,uv-v,l).rgb:
        textureLod(rtTrack,uv+v,l).rgb+textureLod(rtTrack,uv-v,l).rgb;
      streak+=max(vec3(0.),glow-.045)*(.27-.046*r);
    }
    color+=streak*(.5+.6*rough);
  }
  #ifdef CINEMA
    // 額外的寬高光只取鏡面中的亮部，在濕地沿倒影延伸，並保留中央輪廓。
    if(rtOpen<.8){
      for(int i=0;i<4;i++){
        float s=float(i)+1.,k=1.5+s*.65;
        vec2 r=vec2(0.,(.004+.003*rough)*s*s);
        vec3 halo=platform?textureLod(rtPlatform,uv+r,k).rgb+textureLod(rtPlatform,uv-r,k).rgb:
                           textureLod(rtTrack,uv+r,k).rgb+textureLod(rtTrack,uv-r,k).rgb;
        color+=max(halo-vec3(.07),vec3(0.))*((5.-s)*.035);
      }
    }
  #endif
  // 離屏畫面是線性色彩，保留亮點，以免積水中的燈管只剩灰色。
  color=sqrt(max(color,vec3(0.)))+color*color*.28;
  return mix(sky(d)*.79,color,weight);
}

// 用既有道碴和軌枕貼圖的亮度估算微表面起伏。此法只改法線，不改動軌道座標。
vec3 detailNormal(vec3 n){
  vec3 dx=dFdx(relativePosition),dy=dFdy(relativePosition);
  vec3 x=cross(dy,n),y=cross(n,dx);
  float det=dot(dx,x);
  float stone=dot(texture2D(rtGrain,surfaceUV).rgb,vec3(.3,.55,.15));
  float h=stone*(rtKind>=5?.089:.012);
  if(rtKind==6){
    vec2 q=abs(fract(surfaceUV*vec2(1.,8.))-.5);
    h+=.017*(1.-smoothstep(.16,.20,q.y))*(1.-smoothstep(.275,.302,q.x));
  }
  vec3 grad=(dFdx(h)*x+dFdy(h)*y)*sign(det)/max(.000001,abs(det));
  return normalize(n-grad/max(1.,length(grad)*1.55));
}
#ifdef CINEMA
//@@CINEMA_MATERIALS
#endif
void main(){
  #ifdef CINEMA
    if(behindDesk(gl_FragCoord.xy*rtPixel,.0)){gl_FragColor=vec4(0.);return;}
  #endif
  vec3 pos=relativePosition;
  vec3 e=pos-(cameraPosition-rtOrigin);
  float dist=length(e);
  vec3 n=normalize(worldNormal);
  if(dot(n,e)>0.)n=-n;
  bool steel=rtKind==1,water=rtKind==2,road=rtKind==3,slab=rtKind==4,train=rtKind==7;
  vec3 normal=n;
  if(rtUltra&&(road||rtKind==5||rtKind==6))normal=detailNormal(n);
  #ifdef CINEMA
    if(slab)normal=normalize(mix(n,detailNormal(n),.34));
    vec3 relief=vec3(1.);
    if(rtKind==6)relief=trackRelief(n,e,dist);
  #endif
  gl_FragColor=vec4(0.);
  if(dist>=rtRange)return;
  vec3 eye=e/max(.0001,dist);
  vec3 p=pos+.029*n;
  float fade=1.-smoothstep(.58*rtRange,rtRange,dist);
  float up=smoothstep(.87,.98,n.y);
  float occlusion=0.;
  // 近距離日光、頭燈遮擋。原有的遠景陰影不變。
  float direct=max(.0,dot(n,rtSun));
  if(rtDay>.15&&direct>.04){
    Hit sun=castRay(p,rtSun,18.,true);
    if(sun.t<18.){
      occlusion+=.22*rtDay*(1.-smoothstep(2.,18.,sun.t));direct=0.;
    }
  }
  float beamHere=beam(p);
  if(beamHere>.12&&dist<32.){
    vec3 lamp=rtLamp.xyz-p;
    float len=length(lamp);
    if(len>.2&&dot(n,lamp)>0.&&castRay(p,lamp/len,len-.12,true).t<len-.12){
      occlusion+=.35*beamHere;beamHere=0.;
    }
  }
  vec2 screenUV=gl_FragCoord.xy*rtPixel;
  vec3 gi=vec3(0.),base=vec3(.3);
  float covered=0.;
  if(rtRich){
    gi=indirect(screenUV,dist,covered);
    occlusion+=max(0.,-gi.g)*.57;
  }
  if(rtUltra)base=textureLod(rtFrame,screenUV,0.).rgb;
  bool tile=rtKind==8;
  float wet=(tile||rtKind==9||train)?0.:rtWet*up;
  float level=dot(vec4(pos+rtOrigin,1.),rtLevel);
  bool platform=rtMirrors==2&&abs(level-1.08)<.34;
  bool planar=rtMirrors>0&&!water&&(platform||abs(level+.172)<.76);
  // 從地面往上檢查遮雨，屋簷下不畫露天積水。
  if(wet>.05&&!water){
    if(!rtRich)covered=castRay(p,vec3(0.,1.,0.),20.,true).t<20.?1.:0.;
    wet*=1.-covered;
  }
  if(tile&&rtUltra&&max(max(base.r,base.g),base.b)>.86)return;
  float puddle=.5,rough=.04,tie=0.;
  #ifdef CINEMA
    float glass=train?glassMask(base):0.;
    vec3 world=pos+rtOrigin;
    if(train&&abs(n.y)<.7)normal=beadNormal(n,vec2(localPoint.z+localPoint.x,localPoint.y),rtWet,dist);
  #endif
  bool bed=rtKind==5||rtKind==6;
  if(water||wet>.03){
    vec2 q=mod(relativePosition.xz+rtOrigin.xz+rtWetOrigin,512.);
    // 大片積水、中型水痕與細粒各自使用不同頻率，避免重複格紋。
    float depth=.58*rainNoise(q*.4375)+.27*rainNoise(q*1.5)+.15*rainNoise(q*6.);
    #ifdef CINEMA
      puddle=rainfall(q,wet);
    #else
      puddle=smoothstep(.40,.61,depth+.19*(wet-.75));
    #endif
    if(rtKind==6){
      vec2 uv=abs(fract(surfaceUV*vec2(1.,8.))-.5);
      tie=(1.-smoothstep(.157,.2,uv.y))*(1.-smoothstep(.269,.3,uv.x));
    }
    rough=steel?.07:water?.12:mix(.78,.085,puddle);
    vec3 grain=textureLod(rtGrain,q*(42./512.),1.).rgb;
    if(bed){
      // 石碴縫隙排水，反光集中在濕軌枕及碎石亮面。
      float facet=textureLod(rtGrain,surfaceUV,0.).g;
      puddle*=mix(.16+.44*smoothstep(.11,.46,facet),.96,tie);
      rough=mix(.93,.37,tie);
    }
    vec2 slope=(grain.rg-.23)*rough*.085;
    if(bed)slope+=normal.xz*.43*(1.-tie);
    float t=rtClock;
    if(water)slope+=.023*sin(q*vec2(6.1,7.3)+t+sin(q.yx*3.5-t*.7)*1.8);
    if(rtUltra&&wet>.04&&dist<24.&&!steel&&!bed){
      vec2 drops=ripple(q*2.,t*1.3)+ripple(q.yx*3.+.371,t*1.63).yx;
      slope+=drops*.062*wet*(1.-smoothstep(4.,24.,dist))*(.23+.77*puddle);
    }
    normal=normalize(n+vec3(slope.x,0.,slope.y));
    #ifdef CINEMA
      if(wet>.03&&!bed&&!steel)normal=rainFinish(world+vec3(rtWetOrigin.x,0.,rtWetOrigin.y),normal,puddle,wet,dist);
    #endif
  }
  float amount=0.;
  vec3 reflection=vec3(0.);
  float facing=clamp(-dot(n,eye),0.,1.);
  float grazing=pow(1.-facing,3.);
  bool polishedFloor=rtUltra&&tile&&up>.9;
  if(steel||water||train||polishedFloor||wet>.04){
    float polished=(1.-smoothstep(.12,.36,dot(base,vec3(.28,.58,.14))))*
      smoothstep(1.72,2.15,localHeight)*(1.-smoothstep(3.18,3.43,localHeight));
    amount=steel?.45+.34*grazing:water?.24+.56*grazing:train?
      (.035+.31*polished+.24*grazing)*(.28+.72*smoothstep(.85,1.35,localHeight))*(1.-.67*up):
      polishedFloor?.095+.21*grazing:
      wet*(road||slab?.88:.23+.26*tie)*(.33+.67*puddle)*(.54+.58*grazing);
    vec3 d=reflect(eye,normal);
    if(planar&&wet>.04&&!train){
      reflection=planeReflection(pos+rtOrigin+d*max(4.,dist),d,platform,rough);
      // 夜間高亮燈具即使只佔一部分像素，也會在濕地上留下反光。
      float bright=max(max(reflection.r,reflection.g),reflection.b);
      amount=max(amount,wet*smoothstep(.36,.97,bright)*(.34+.44*puddle)*(bed?.54+.33*tie:1.));
    }else{
      float reach=rtUltra?42.:rtRich?28.:18.;
      Hit h=castRay(p,d,reach,false);
      vec3 bg=sky(d)*(.79+.21*max(0.,d.y));
      if(h.t<reach)reflection=mix(radiance(h,d,p),bg,smoothstep(reach*.73,reach,h.t));
      else reflection=bg;
    }
    #ifdef CINEMA
      if(train){
        reflection=windowReflection(world,normal,reflection,glass,rtWet);
        amount=(.065+.16*grazing+(.32+.39*grazing)*glass)*(.37+.63*smoothstep(.86,1.43,localHeight))*(1.-.67*up);
      }
      if(planar&&wet>.04&&(slab||road)){
        amount*=.88+.17*puddle;
      }
      if(rtKind==6)amount*=mix(.84,1.08,tie);
      amount=min(.87,amount);
    #endif
    if(rtUltra){
      float glint=pow(max(0.,dot(d,rtSun)),water?390.:130.);
      reflection+=vec3(1.,.86,.65)*rtDay*glint*1.9;
      if(steel){
        float edge=smoothstep(.36,.5,abs(surfaceUV.x-.5));
        reflection=mix(reflection,reflection*vec3(.56,.51,.48),edge);
        reflection+=vec3(.105,.12,.14)*(1.-smoothstep(.0,.14,abs(surfaceUV.x-.38)))*rtOpen;
      }
    }
  }
  if(rtUltra){
    // 在同一幀的原色上疊加漫反射與材質法線造成的明暗差。遠處平順交回原渲染器。
    float grain=(dot(normal,rtSun)-dot(n,rtSun))*rtDay*step(.04,direct);
    grain+=dot(normal-n,-rtBeam)*beamHere;
    vec3 fill=max(gi,vec3(0.))*(.48+.48*(1.-up));
    if(train)fill*=.31;
    if(rtKind==9)fill*=.57;
    vec3 light=sqrt(max(base,.012))*fill;
    vec3 color=base*(1.-occlusion+.86*grain);
    // 夜間以天空散射和附近站燈補暗部。隧道不接收天空光，車燈與白底牌面不提亮。
    float dark=1.-smoothstep(.14,.56,max(max(base.r,base.g),base.b));
    vec3 nightFill=vec3(.112,.151,.22)*rtNight*dark*(rtSources>0?1.:.44);
    color+=sqrt(base)*nightFill*(1.-occlusion);
    light+=nightFill*.26*up;
    color*=1.-wet*(.10+.17*puddle);
    color+=(1.-base)*light;
    #ifdef CINEMA
      if(rtKind==6)color*=relief;
    if(platform&&wet>.03){
      // 黃線和月台邊緣使用不同的塗層。維持既有帶寬與位置。
      float paint=smoothstep(.015,.145,min(base.r,base.g)-base.b);
      amount*=1.-.72*paint;
    }
    if(steel){
      float wear=1.-smoothstep(.18,.49,abs(surfaceUV.x-.50));
      color*=mix(vec3(.63,.51,.46),vec3(1.02,1.07,1.09),wear);
      color+=vec3(.10,.109,.125)*wear*(rtOpen+.38*beamHere);
    }
      if(steel||train||water||wet>.04){
        float roughness=steel?.25:train?mix(.36,.17,glass):water?.21:mix(.56,.19,puddle);
        float specular=steel?.51:train?.12:.043;
        vec3 highlight=rtDay*step(.02,direct)*vec3(1.,.91,.79)*gloss(normal,eye,rtSun,roughness,specular);
        if(beamHere>.05)highlight+=vec3(.89,.94,1.)*beamHere*gloss(normal,eye,
          normalize(rtLamp.xyz-p),roughness,specular);
        color=mix(color,reflection,amount);
        color+=(1.-color)*min(vec3(.83),highlight*.72);
        gl_FragColor=vec4(color,fade);
        return;
      }
    #endif
    gl_FragColor=vec4(mix(color,reflection,amount),fade);
  }else{
    float fill=max(0.,gi.g)*.48;
    float weight=amount+(fill+occlusion)*(1.-amount);
    vec3 c=reflection*amount+vec3(.80,.83,.87)*fill*(1.-amount);
    gl_FragColor=vec4(c/max(weight,.0001),weight*fade);
  }
}
#endif
