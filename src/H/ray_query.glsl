// WebGL 2 近景求交。材質、間接光與雨絲共用同一份樹及移動車體資料。
uniform highp sampler2D rtTree;
uniform vec4 rtCars[24];
uniform int rtEnd,rtCount;
uniform bool rtRich;

vec4 readNode(int i){return texelFetch(rtTree,ivec2(i&255,i>>8),0);}
vec3 inverseDir(vec3 d){
  return mix(vec3(-1.),vec3(1.),step(vec3(0.),d))/max(abs(d),vec3(.000001));
}
vec2 boxRange(vec3 a,vec3 b,vec3 inv){
  vec3 l=min(a*inv,b*inv),h=max(a*inv,b*inv);
  return vec2(max(l.x,max(l.y,l.z)),min(h.x,min(h.y,h.z)));
}

// 回傳最近交點。僅判斷遮擋時遇到第一個交點即可停止。
struct Hit {float t; int tint; vec3 n;};
Hit castRay(vec3 p,vec3 d,float maxT,bool shadow){
  Hit hit=Hit(maxT,0,vec3(0.));
  for(int k=0;k<8;k++){
    if(k>=rtCount)break;
    vec4 car=rtCars[k*3];
    vec3 diff=p-car.xyz;
    float bound=car.w+2.2+hit.t;
    if(dot(diff,diff)>bound*bound)continue;
    vec3 x=rtCars[k*3+1].xyz,z=rtCars[k*3+2].xyz,y=cross(z,x);
    mat3 frame=mat3(x,y,z);
    vec3 q=diff*frame-vec3(0.,2.45,0.);
    vec3 ext=vec3(1.45,1.5,car.w-.2);
    vec3 dir=d*frame;
    // 車頭較車身窄，忽略從簡化車體內部或表面出發的自遮蔽。
    if(all(lessThan(abs(q),ext+vec3(.075,.08,.22))))continue;
    vec2 r=boxRange(-ext-q,ext-q,inverseDir(dir));
    if(r.x>0.&&r.x<min(hit.t,r.y)){
      hit.t=r.x;hit.tint=65536;
      if(shadow)return hit;
      vec3 v=(q+dir*r.x)/ext;
      hit.n=frame*(sign(v)*step(vec3(.9999),abs(v)));
    }
  }
  int at=0;
  vec3 inv=inverseDir(d);
  for(int j=0;j<112;j++){
    if(at>=rtEnd||(!rtRich&&j>=64))break;
    vec4 lo=readNode(at),hi=readNode(at+1);
    vec2 r=boxRange(lo.xyz-p,hi.xyz-p,inv);
    if(max(0.,r.x)>min(hit.t,r.y)){at=int(lo.w);continue;}
    at+=2;
    // Möller–Trumbore，兩面都能擋光，包含月台棚背面。
    for(int k=0;k<4;k++){
      if(k>=int(hi.w))break;
      vec4 a=readNode(at);
      vec3 b=readNode(at+1).xyz,c=readNode(at+2).xyz;
      at+=3;
      vec3 h=cross(d,c);
      float det=dot(b,h);
      if(abs(det)<.000001)continue;
      vec3 q=p-a.xyz;
      float u=dot(q,h)/det;
      if(u<0.||u>1.)continue;
      vec3 v=cross(q,b);
      float w=dot(d,v)/det;
      if(w<0.||w>1.||(a.w<32768.&&u+w>1.))continue;
      float t=dot(c,v)/det;
      if(t<.016||t>=hit.t)continue;
      hit.t=t;
      if(shadow)return hit;
      hit.tint=int(a.w)&32767;
      hit.n=normalize(cross(b,c))*sign(det);
    }
  }
  return hit;
}
