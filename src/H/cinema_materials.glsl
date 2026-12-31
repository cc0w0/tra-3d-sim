// 電影級的反射與材質。rtFrame 取的是原場景的顯示色彩，鏡面貼圖為線性值。
varying vec3 localPoint;
uniform mat4 rtSideVP;
uniform highp sampler2D rtSide;
uniform vec4 rtSidePlane;
uniform bool rtSideOn;

// 塗裝、窗帶和金屬部位都沿用各車的貼圖。以窗帶範圍及色彩估算玻璃，
// 不改動車號、頭燈、門和塗裝的原有幾何。
float glassMask(vec3 base){
  float chroma=max(max(base.r,base.b),base.g)-min(min(base.r,base.b),base.g);
  float l=dot(base,vec3(.24,.61,.15));
  float band=smoothstep(1.81,2.1,localHeight)*(1.-smoothstep(3.02,3.5,localHeight));
  return band*(1.-smoothstep(.20,.54,l))*(1.-smoothstep(.15,.31,chroma));
}

// 由實際車側反射面投影，不越過車端或彎道延伸。
vec3 windowReflection(vec3 world,vec3 n,vec3 reflected,float glass,float wet){
  if(!rtSideOn)return reflected;
  float off=abs(dot(vec4(world,1.),rtSidePlane));
  float weight=smoothstep(.90,.995,dot(n,rtSidePlane.xyz))*(1.-smoothstep(.05,.54,off));
  if(weight<.001)return reflected;
  vec4 clip=rtSideVP*vec4(world,1.);
  if(clip.w<.02)return reflected;
  vec2 uv=clip.xy/clip.w*.5+.5;
  vec2 edge=min(uv,1.-uv);
  weight*=smoothstep(.0,.055,min(edge.x,edge.y));
  float blur=mix(2.65,.25,glass)+wet*.22;
  // 烤漆有較寬的亮帶，窗面留下清楚的建物倒影。
  vec2 v=vec2(.0001,.002)*(1.-glass);
  vec3 line=textureLod(rtSide,uv,blur).rgb*.60+
    (textureLod(rtSide,uv+v,blur+.45).rgb+textureLod(rtSide,uv-v,blur+.45).rgb)*.20;
  return mix(reflected,sqrt(max(line,vec3(0.))),weight);
}

// 在物件本地座標形成水珠，車身移動時不會讓紋理跟著視點滑動。
vec3 beadNormal(vec3 n,vec2 st,float wet,float dist){
  if(wet<.1||dist>25.)return n;
  vec2 p=st*vec2(49.,35.);
  vec3 a=hashRain(floor(p));
  vec2 d=fract(p)-.5-(a.xy-.5)*.56;
  float r=length(d);
  float bead=step(.52,a.z)*(1.-smoothstep(.055,.17,r))*(1.-smoothstep(7.,25.,dist));
  vec3 across=normalize(vec3(n.z,0.,-n.x)+vec3(.00001));
  return normalize(n+(across*d.x+vec3(0.,d.y,0.))*bead*wet*1.2);
}

// GGX 高光，粗糙材質的能量分散至較寬的角度。
float gloss(vec3 n,vec3 eye,vec3 source,float rough,float spec){
  float nv=max(.025,-dot(eye,n)),nl=dot(source,n);
  if(nl<=.0)return 0.;
  vec3 h=normalize(source-eye);
  float v=max(.0,-dot(eye,h)),nh=max(.0,dot(n,h));
  float a=max(.055,rough*rough),a2=a*a;
  float q=nh*nh*(a2-1.)+1.;
  float D=a2/(3.141593*q*q);
  float V=.5/(nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
  float F=spec+(1.-spec)*pow(1.-clamp(v,.0,1.),5.);
  return min(1.45,nl*F*D*V);
}

// 帶入視角的積水反光。積水邊緣的細石和接縫在淺水處仍有顆粒。
vec3 rainFinish(vec3 q,vec3 n,float puddle,float wet,float distanceToEye){
  float grain=textureLod(rtGrain,q.xz*.84,clamp(log2(.18*distanceToEye+.5),.0,5.)).g;
  float pores=(grain-.24)*(.065-.043*puddle)*wet;
  return normalize(n+vec3(pores,0.,pores*.52));
}
float rainfall(vec2 p,float water){
  vec2 q=p*.67;
  float n=.50*rainNoise(q)+.28*rainNoise(q*2.71)+.15*rainNoise(q*7.5)+.07*rainNoise(q*21.);
  return smoothstep(.32,.64,n+.21*(water-.79));
}

// 沿用 track() 的 3 m × 4.8 m 紋理尺度和原圖中的八個週期。
// 按網格切線把視線投射到枕面，並以像素足跡收斂遠處的細線。起伏量僅供著色。
vec3 trackRelief(vec3 n,vec3 view,float dist){
  vec3 dx=dFdx(relativePosition),dy=dFdy(relativePosition);
  vec2 a=dFdx(surfaceUV),b=dFdy(surfaceUV);
  float det=a.x*b.y-b.x*a.y;
  vec3 right=normalize((dx*b.y-dy*a.y)*sign(det)+vec3(1.e-10));
  vec3 along=normalize((dy*a.x-dx*b.x)*sign(det)+vec3(1.e-10));
  vec3 eye=view/max(dist,.001);
  vec2 ray=vec2(dot(right,eye),dot(along,eye))/max(.12,-dot(eye,n));
  float nearWeight=1.-smoothstep(9.,31.,dist);
  vec2 offset=ray*(.034*nearWeight)/vec2(3.,4.8);
  vec2 face=surfaceUV-offset;
  vec2 q=abs(fract(face*vec2(1.,8.))-.5);
  float aa=clamp(abs(a.y*8.)+abs(b.y*8.),.004,.15);
  float fx=1.-smoothstep(.282,.306,q.x);
  float top=fx*(1.-smoothstep(.17-aa,.17+aa,q.y));
  float rail=abs(abs(surfaceUV.x-.5)-.1895);
  float edge=exp(-abs(q.y-.204)*27.)*fx;
  float shoulder=exp(-rail*56.);
  float relief=1.-(.25*edge+.29*shoulder)*(1.-smoothstep(9.,45.,dist));
  // 先取樣同一材質的兩個視差位置，保留原網格的鏽色和燈光。
  vec3 stone=textureGrad(rtGrain,surfaceUV,a,b).rgb;
  vec3 sleeper=textureGrad(rtGrain,face,a,b).rgb;
  vec3 delta=clamp(sqrt((.04+sleeper)/(.04+stone)),vec3(.67),vec3(1.48));
  vec3 bump=mix(vec3(1.),delta*vec3(1.05,1.045,1.02),top*nearWeight);
  return bump*relief;
}
