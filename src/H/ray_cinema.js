// 電影級把雲層、移動中的間接光和拍照抗鋸齒限制在本次 3D 場景。
// 駕駛台、雨刷、HUD 和照片按鈕都是之後才繪製，沒有套用這些效果。
const cinemaLight=(()=>{
  const vertexShader=`
    varying vec2 vUV;
    void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}
  `;

  // 從地面沿不同方向積分雲層內的密度。每個方向只需預算一次。
  // RGBA 依序為遮蔽率、透光量、雲底高度加權值與薄雲。
  const cloudBake=`
    varying vec2 vUV;
    uniform highp sampler3D volume;
    uniform vec3 rtSun;
    float field(vec3 p){return textureLod(volume,p*(1./64.),0.).r;}
    float density(vec3 p){
      float v=.57*field(p)+.25*field(p*2.1)+.12*field(p*4.41)+.06*field(p*9.13);
      return smoothstep(.342,.658,v);
    }
    void main(){
      float h=vUV.y*1.5707963;
      float az=(vUV.x-.5)*6.2831853;
      vec3 dir=vec3(cos(az)*cos(h),sin(h),sin(az)*cos(h));
      vec3 slope=dir/max(.056,dir.y);
      vec3 start=vec3(.0,5.,.0)+slope*4.;
      float light=0.,height=0.,trans=1.;
      for(int i=0;i<16;i++){
        float z=(float(i)+.5)/16.;
        vec3 q=start+slope*z*2.9;
        float d=density(q)*smoothstep(.0,.18,z)*(1.-smoothstep(.65,1.,z));
        float stepAlpha=1.-exp(-d*.22/max(.19,dir.y));
        float sunDepth=field(q+rtSun*.62)+field(q+rtSun*1.25)+field(q+rtSun*2.6);
        light+=trans*stepAlpha*exp(-max(0.,sunDepth-1.04)*1.57);
        height+=trans*stepAlpha*z;
        trans*=1.-stepAlpha;
      }
      gl_FragColor=vec4(1.-trans,light,height,density(start*.42+7.32));
    }`;
  const skyLayer=`
    uniform sampler2D rtCloudAtlas;
    uniform vec3 rtSun;
    uniform float rtStorm,rtNight,rtClock;
    vec3 cloudSky(vec3 d,vec3 color){
      if(d.y<=.0)return color;
      vec2 uv=vec2(.5+atan(d.z,d.x)/6.2831853,asin(clamp(d.y,.0,1.))*.6366198);
      uv.x+=rtClock*.00016;
      vec4 cloud=texture2D(rtCloudAtlas,uv);
      float horizon=smoothstep(.062,.46,d.y);
      float silver=pow(max(dot(rtSun,d),0.),7.)*(1.-rtNight);
      float heavy=smoothstep(.2,1.,rtStorm);
      vec3 shade=mix(vec3(.64,.74,.93),vec3(.52,.64,.79),heavy);
      float diffuse=1.22+.68*cloud.g+.32*cloud.b-.91*cloud.r-.32*cloud.a;
      vec3 lit=color*mix(vec3(1.),shade,cloud.r*.76)*max(.22,diffuse);
      lit+=vec3(.26,.32,.46)*(.23+cloud.g)*rtNight*.048;
      lit+=vec3(.2,.185,.154)*silver*(.09+cloud.g)*(1.-heavy*.72);
      return mix(color,lit,horizon*(.12+.88*heavy));
    }`;

  // 只從場景中的高亮像素提取光暈，保留夜間號誌顏色與原有的燈號邏輯。
  const highlights=`
    varying vec2 vUV;
    uniform sampler2D rtFrame;
    uniform float rtNight,rtStorm;
    uniform vec2 rtPixel;
    vec3 lamp(vec2 uv){
      vec3 c=texture2D(rtFrame,uv).rgb;
      return c*c*smoothstep(.86-.21*rtNight-.05*rtStorm,.99,dot(c,vec3(.247,.65,.103)));
    }
    void main(){
      vec2 h=rtPixel*.68;
      gl_FragColor=vec4((lamp(vUV+h)+lamp(vUV-h)+lamp(vUV+vec2(h.x,-h.y))+
                           lamp(vUV+vec2(-h.x,h.y)))*.25,1.);
    }`;
  const resolveShader=`
    varying vec2 vUV;
    uniform highp sampler2D rtFrame,rtGlow,rtLastPhoto;
    uniform vec2 rtPixel;
    uniform float rtNight,rtStorm,rtDay,rtBlend;
    uniform bool rtStill;
    uniform vec4 rtBand;
    float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
    vec3 readAt(vec2 p){return texture2D(rtFrame,p).rgb;}
    vec3 soften(vec2 x,vec2 y){
      vec3 c=readAt(vUV);
      vec3 w=readAt(vUV-x),e=readAt(vUV+x),s=readAt(vUV-y),n=readAt(vUV+y);
      float dx=lum(e-w),dy=lum(n-s);
      vec3 avg=(w+e+n+s)*.25;
      float edge=abs(dx)+abs(dy);
      vec2 axis=vec2(-dy,dx)/(edge+.001)*rtPixel;
      vec3 along=.5*(readAt(vUV+axis*.77)+readAt(vUV-axis*.77));
      vec3 sharpened=c+(rtStill?.33:.23)*clamp(c-avg,vec3(-.20),vec3(.20));
      return mix(sharpened,along,(rtStill?.09:.33)*smoothstep(.12,.52,edge));
    }
    void main(){
      if((vUV.y<rtBand.x||vUV.y>rtBand.y)&&vUV.x>rtBand.z&&vUV.x<rtBand.w){gl_FragColor=texture2D(rtFrame,vUV);return;}
      if(rtBlend>=1.){gl_FragColor=texture2D(rtLastPhoto,vUV);return;}
      vec3 base=soften(vec2(rtPixel.x,.0),vec2(.0,rtPixel.y));
      vec3 glow=.30*textureLod(rtGlow,vUV,1.15).rgb+
                .41*textureLod(rtGlow,vUV,2.7).rgb+
                .29*textureLod(rtGlow,vUV,4.3).rgb;
      float y=lum(base);
      // 輕微的 S 形明暗反應，保留隧道深處純黑和高亮標誌。
      vec3 c=base+(base-.47)*base*(1.-base)*(.36+.18*rtStorm);
      c+=vec3(.042,.049,.058)*rtNight*smoothstep(.005,.18,y)*(1.-smoothstep(.18,.4,y));
      c+=vec3(.05,.025,.0)*rtDay*y*(1.-y);
      c=mix(vec3(lum(c)),c,1.055);
      c+=(1.-c)*sqrt(glow)*(.072+.114*rtStorm+.29*rtNight);
      c=clamp(c,0.,1.);
      if(rtBlend>0.){
        vec3 last=texture2D(rtLastPhoto,vUV).rgb;
        c=mix(c,last,rtBlend);
      }
      gl_FragColor=vec4(c,1.);
    }`;

  // 車外鏡頭可能同時看到雨棚內外。按每一條雨絲的空間位置檢查遮雨，
  // 再依列車頭燈光錐與鄰近實際燈具補光。
  const drops=`
    uniform vec3 rtOrigin,rtBeam;
    uniform vec4 rtLamp,rtLights[16];
    uniform int rtSources;
    uniform float rtNight;
    float dropLight(vec3 p){
      for(int i=0;i<8;i++){
        if(i>=rtCount)break;
        vec4 c=rtCars[i*3];vec3 x=rtCars[i*3+1].xyz,z=rtCars[i*3+2].xyz;
        vec3 v=(p-c.xyz)*mat3(x,cross(z,x),z);
        if(abs(v.x)<1.45&&abs(v.z)<c.w&&abs(v.y-2.45)<1.5)return -1.;
      }
      if(castRay(p,vec3(0.,1.,0.),22.,true).t<22.)return -1.;
      vec3 ray=p-rtLamp.xyz;
      float d=max(.01,length(ray));
      float beam=rtLamp.w*smoothstep(.913,.993,dot(rtBeam,ray)/d);
      if(beam>.05&&d>.22&&castRay(p,-ray/d,d-.11,true).t<d-.11)beam=0.;
      float local=0.;
      if(rtNight>.02)for(int i=0;i<16;i++){
        if(i>=rtSources)break;
        vec3 delta=p-rtLights[i].xyz;
        local=max(local,rtLights[i].w/(1.+dot(delta,delta)));
      }
      return min(1.,beam*min(1.,14./d)+rtNight*local*.83);
    }`;
  function create(u,query,checkProgram){
    const uniform=value=>({value});
    const sky=scene.children.find(obj=>obj.material?.uniforms===SKYU),original=sky.material;
    const atlas=new THREE.WebGLRenderTarget(1024,256,{depthBuffer:false,wrapS:THREE.RepeatWrapping});
    const bloom=new THREE.WebGLRenderTarget(1,1,{depthBuffer:false,
      generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
    const prevView=new THREE.Matrix4,prevEye=new THREE.Vector3,projection=new THREE.Matrix4;
    const view=new THREE.Scene,camera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
    Object.assign(u,{
      rtBand:uniform(new THREE.Vector4(0,1,0,1)),rtGatherPx:uniform(new THREE.Vector2),
      rtStill:uniform(false),rtStorm:uniform(0),rtCloudAtlas:uniform(atlas.texture),rtGlow:uniform(bloom.texture),
      rtLastPhoto:uniform(null),rtBlend:uniform(0),rtPrevView:uniform(prevView),rtPrevEye:uniform(prevEye),
      rtValid:uniform(false),rtPhase:uniform(0),rtSide:uniform(null),rtSideVP:uniform(new THREE.Matrix4),
      rtSidePlane:uniform(new THREE.Vector4),rtSideOn:uniform(false)
    });
    const pass=(name,fragmentShader)=>new THREE.ShaderMaterial({name,uniforms:u,
      vertexShader,fragmentShader,toneMapped:false,depthTest:false,depthWrite:false});
    const bright=pass('RayHighlights',highlights),resolve=pass('RayResolve',resolveShader);
    const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),bright);
    quad.frustumCulled=false;view.add(quad);
    const skyMat=new THREE.ShaderMaterial({
      name:'RaySky',uniforms:{...SKYU,...u},side:original.side,depthWrite:false,toneMapped:false,
      vertexShader:original.vertexShader,
      fragmentShader:skyLayer+original.fragmentShader.replace('#include <colorspace_fragment>',
        'gl_FragColor.rgb=cloudSky(normalize(d),gl_FragColor.rgb);\n#include <colorspace_fragment>')
    });
    const fog=new THREE.Color();
    let tinted=false;
    const rain=RNM.material;
    const streaks=new THREE.ShaderMaterial({name:'RayRain',defines:{RAIN_CINEMA:1},
      vertexShader:query+drops+rain.vertexShader,fragmentShader:rain.fragmentShader,
      side:THREE.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,
      uniforms:{...RNU,...u}});
    let ready=false,shifted=false,historyKey='',live=0,photoFrames=0;
    const checked=new WeakSet();
    function draw(mat,target){
      const old=ren.getRenderTarget(),sh=ren.shadowMap.needsUpdate;
      try{
        quad.material=mat;ren.shadowMap.needsUpdate=false;ren.setRenderTarget(target);
        if(!checked.has(mat)){checkProgram(quad,camera,view);checked.add(mat)}
        ren.render(view,camera);
      }finally{ren.setRenderTarget(old);ren.shadowMap.needsUpdate=sh}
    }
    function bake(){
      // 只在第一次建立雲圖時配置。局部亂數不可改動地景、車輛與時刻。
      const noise=new Uint8Array(64**3);
      let seed=101;
      for(let i=0;i<noise.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;noise[i]=seed>>>24}
      const volume=new THREE.Data3DTexture(noise,64,64,64);
      volume.format=THREE.RedFormat;
      volume.wrapS=volume.wrapT=volume.wrapR=THREE.RepeatWrapping;
      volume.minFilter=volume.magFilter=THREE.LinearFilter;volume.needsUpdate=true;
      const mat=pass('RayCloudBake',cloudBake);
      mat.uniforms={rtSun:u.rtSun,volume:uniform(volume)};
      try{
        draw(mat,atlas);ready=true;
      }finally{
        quad.material=bright;volume.dispose();mat.dispose();
      }
    }
    function begin(p,o){
      if(!ready)bake();
      u.rtStill.value=!!o.photo;
      // 保留晃動、反射與雨滴折射所需的邊緣。玻璃外的物體仍然能進入光追樹。
      if(o.cabBand&&!o.photo&&!o.ext){
        const [lo,hi,left,right]=o.cabBand,pad=o.rainB?.096:.047;
        u.rtBand.value.set(Math.max(0,lo-pad),Math.min(1,hi+pad),left,right);
      }else u.rtBand.value.set(0,1,0,1);
      u.rtStorm.value=Math.min(1,o.cloud||0);
      // 讓雨天遠山的霧色與低空相連。退出本次繪圖時還原，不影響其他畫質。
      fog.copy(scene.fog.color);tinted=true;
      const f=(1.-tf)*u.rtStorm.value;
      scene.fog.color.setRGB(fog.r*(1.-.25*f),fog.g*(1.-.215*f),fog.b*(1.-.17*f));
      sky.material=skyMat;
      if(!checked.has(skyMat)){checkProgram(sky,cam,scene);checked.add(skyMat)}
      if(RNM.visible){
        RNM.material=streaks;
        if(!checked.has(streaks)){checkProgram(RNM,cam,scene);checked.add(streaks)}
      }
      if(!o.photo&&u.rtLastPhoto.value){
        u.rtLastPhoto.value.dispose();u.rtLastPhoto.value=null;photoFrames=0;
      }
    }
    function key(p){return p.stamp+'/'+u.rtCount.value+'/'+Math.round(tf*20)+'/'+Math.round(u.rtDay.value*20)+'/'+Math.round(u.rtLamp.value.w*10)}
    function reproject(p,photo){
      u.rtValid.value=!photo&&!!u.rtHistory.value&&key(p)===historyKey&&prevEye.distanceToSquared(cam.position)<36;
      u.rtPhase.value=photo?u.rtSample.value:live%32;
    }
    function remember(p,photo){
      if(photo){historyKey='';return}
      historyKey=key(p);prevView.copy(u.rtView.value);prevEye.copy(cam.position);live++;
    }
    // 只在拍照且鏡頭靜止時偏移投影，從不移動玩家座標。
    function jitter(p,c){
      if(!p.photo||p.samples<2)return;
      const phase=p.samples-1;
      const dx=(.5+.754877666*phase)%1-.5,dy=(.5+.569840296*phase)%1-.5;
      if(c===cam){projection.copy(cam.projectionMatrix);shifted=true}
      c.projectionMatrix.elements[8]+=2*dx/p.size.x;
      c.projectionMatrix.elements[9]+=2*dy/p.size.y;
      c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    }
    function restore(){
      sky.material=original;RNM.material=rain;
      if(tinted){scene.fog.color.copy(fog);tinted=false}
      if(shifted){
        cam.projectionMatrix.copy(projection);cam.projectionMatrixInverse.copy(projection).invert();
        shifted=false;
      }
    }
    function finish(p){
      const {x:w,y:h}=p.size;
      if(!w||!h)return;
      ren.copyFramebufferToTexture(u.rtFrame.value);
      const scale=Math.min(.5,Math.sqrt(360000/(w*h)));
      bloom.setSize(Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)));
      draw(bright,bloom);
      u.rtBlend.value=0;
      if(p.photo){
        let prior=u.rtLastPhoto.value;
        if(!prior||prior.image.width!==w||prior.image.height!==h){
          prior?.dispose();prior=u.rtLastPhoto.value=new THREE.FramebufferTexture(w,h);
          photoFrames=0;
        }
        if(p.samples===1)photoFrames=0;
        u.rtBlend.value=Math.min(15,photoFrames)/(1+Math.min(15,photoFrames));
      }
      draw(resolve,null);
      if(p.photo){
        ren.copyFramebufferToTexture(u.rtLastPhoto.value);
        photoFrames++;
      }
    }
    // 拍照模式已停止行車。收斂後只重畫最後一張，避免積分偏向最後一個像素位置。
    function replay(){
      if(!u.rtLastPhoto.value||!photoFrames)return false;
      u.rtBlend.value=1;
      draw(resolve,null);
      return true;
    }
    function dispose(){
      restore();quad.geometry.dispose();streaks.dispose();skyMat.dispose();bright.dispose();resolve.dispose();
      bloom.dispose();atlas.dispose();u.rtLastPhoto.value?.dispose();
    }
    return {begin,resolve:finish,reproject,remember,jitter,restore,dispose,replay,stats:()=>({
      history:u.rtValid.value,side:u.rtSideOn.value,photoFrames,band:u.rtBand.value.toArray(),
      atlas:ready,bloom:[bloom.width,bloom.height]})};
  }
  return {create};
})();
