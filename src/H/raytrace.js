// 光柵器畫出原本的不透明世界。光追材質用相同頂點做等深測試，在雨絲、光暈、
// 駕駛台和 HUD 之前合成。圖磚及列車保有幾何的所有權，這裡只借用。
const rayLight=(()=>{
  const types={
    rail:1,nlSteel:1,water:2,pond:2,paddy:2,sea:2,nlSea:2,nlStream:2,
    asph:3,road1:3,road2:3,nlDeck:3,nlAsphalt:3,nlCrossDeck:3,yel:3,
    bld:4,nlCast:4,nlBore:4,nlCeil:4,cnp:4,
    nlTile:4,nlTin:4,nlPortal:4,nlStone:4,nlFreight:4,nlSilo:4,
    ballast:5,nlBallast:5,track:6,track217:6,lamp:8,
    ground:9,grass:9,earth:9,rice:9,crop:9,nlGravel:9,urban:9
  };
  const valid=v=>['balanced','high','ultra'].includes(v)?v:'off';
  let mode=valid(localGet('rt')),pass=null;
  const vertexShader=`
    uniform vec3 rtOrigin;
    varying vec3 relativePosition,worldNormal;
    varying vec2 surfaceUV;
    varying float localHeight;
    void main(){
      #include <begin_vertex>
      #include <project_vertex>
      relativePosition=(modelMatrix*vec4(position,1.)).xyz-rtOrigin;
      worldNormal=mat3(modelMatrix)*normal;
      surfaceUV=uv;localHeight=position.y;
    }`;
  const fragmentShader=`//@@RAY_GLSL`;
  const uniform=value=>({value});
  function start(){
    const high=mode!=='balanced',ultra=mode==='ultra';
    const buffer=new Float32Array(256*(ultra?120:high?80:40)*4);
    const tex=new THREE.DataTexture(buffer,256,buffer.length/1024,THREE.RGBAFormat,THREE.FloatType);
    tex.magFilter=tex.minFilter=THREE.NearestFilter;
    const u={
      rtOrigin:uniform(new THREE.Vector3),rtTree:uniform(tex),rtEnd:uniform(0),
      rtSun:uniform(SD),rtDay:uniform(0),rtOpen:uniform(0),rtWet:uniform(0),rtNight:uniform(0),
      rtTrack:uniform(null),rtPlatform:uniform(null),rtMirrors:uniform(0),
      rtTrackVP:uniform(new THREE.Matrix4),rtPlatformVP:uniform(new THREE.Matrix4),
      rtLevel:uniform(new THREE.Vector4),
      rtSky:uniform(new THREE.Color),rtCloud:SKYU.w,rtPanorama:SKYU.t,rtAzimuth:SKYU.r,
      rtLights:uniform(new Float32Array(16*4)),rtSources:uniform(0),
      rtHistory:uniform(null),rtSample:uniform(0),rtWetOrigin:uniform(new THREE.Vector2),
      rtLamp:uniform(new THREE.Vector4),rtBeam:uniform(new THREE.Vector3),
      rtCars:uniform(new Float32Array(8*12)),rtCount:uniform(0),
      rtRange:uniform(ultra?74:high?54:36),rtRich:uniform(high),rtUltra:uniform(ultra),
      rtView:uniform(new THREE.Matrix4),rtPixel:uniform(new THREE.Vector2),
      rtIndirect:uniform(null),rtFrame:uniform(null),rtClock:uniform(0)
    };
    const p={u,tex,buffer,materials:new Map,proxies:new WeakMap,group:new THREE.Group,
      stamp:'',faces:0,high,ultra,mirrors:[],size:new THREE.Vector2,valid:false};
    if(high){
      p.gather=new THREE.ShaderMaterial({name:'RayGather',uniforms:u,defines:{GATHER:1},
        vertexShader,fragmentShader,side:THREE.DoubleSide,toneMapped:false,fog:false});
      p.room=new THREE.Scene;
      p.room.overrideMaterial=p.gather;
      p.light=new THREE.WebGLRenderTarget(1,1);
      p.light.texture.minFilter=p.light.texture.magFilter=THREE.NearestFilter;
      p.view=new THREE.Matrix4;
      u.rtIndirect.value=p.light.texture;
    }
    return p;
  }
  function coating(p,m,type){
    const key=type+'|'+m.side+'|'+m.polygonOffsetFactor+'|'+m.polygonOffsetUnits;
    if(p.materials.has(key))return p.materials.get(key);
    const film=new THREE.ShaderMaterial({
      name:'RaySurface',uniforms:{...p.u,rtKind:uniform(type),
        rtGrain:uniform(type===5?T.ballast:type===6?T.track:type===3?T.asph:T.conc)},
      vertexShader,fragmentShader,transparent:true,depthWrite:false,depthFunc:THREE.EqualDepth,
      side:m.side,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,
      polygonOffsetUnits:m.polygonOffsetUnits,forceSinglePass:true,toneMapped:false,fog:false
    });
    if(p.ultra)film.onBeforeRender=()=>{
      // 只在第一個可見的反射面前複製一次。此時不透明物件已經全部畫好。
      if(p.copy){ren.copyFramebufferToTexture(p.u.rtFrame.value);p.copy=false}
    };
    p.materials.set(key,film);
    return film;
  }
  function surface(p,m,type,matrix){
    let obj=p.proxies.get(m);
    if(!obj){
      const mat=Array.isArray(m.material)?m.material[0]:m.material;
      obj=new THREE.Mesh(m.geometry,coating(p,mat,type));
      obj.matrixAutoUpdate=false;
      // 玻璃車側用 -5、車門 -6，須先畫完車身才能取樣，仍早於雨絲與號誌。
      obj.renderOrder=-1;
      p.proxies.set(m,obj);
    }
    obj.matrix.copy(matrix);obj.matrixWorldNeedsUpdate=true;p.group.add(obj);
  }
  // 近車每節的姿態和車長由實際車模提供。寬高是光追專用的近似外框。
  function cars(p,o){
    const {u}=p,list=[],v=cam.position,a=u.rtCars.value;
    for(const r of TR_.values())for(const c of r.cars){
      if(!c.visible)continue;
      const d=c.position.distanceToSquared(v);
      if(d<105*105)list.push({c,d});
    }
    list.sort((a,b)=>a.d-b.d);
    u.rtCount.value=Math.min(list.length,8);
    for(let i=0;i<u.rtCount.value;i++){
      const {c,d}=list[i],q=c.position,b=u.rtOrigin.value,j=12*i;
      c.updateMatrixWorld(true);
      const m=c.matrixWorld.elements;
      a[j]=q.x-b.x;a[j+1]=q.y-b.y;a[j+2]=q.z-b.z;a[j+3]=c.userData.L*.5;
      a[j+4]=m[0];a[j+5]=m[1];a[j+6]=m[2];
      a[j+8]=m[8];a[j+9]=m[9];a[j+10]=m[10];
      if(p.ultra&&o.ext<5&&d<65**2)c.traverseVisible(part=>{
        if(part.isMesh&&(part.castShadow||part.name==='dr')&&part.geometry.attributes.normal&&
           (!part.material.transparent||part.renderOrder<-1)&&!part.isInstancedMesh)
          surface(p,part,7,part.matrixWorld);
      });
    }
  }
  function validate(p){
    if(p.valid||!p.group.children.length)return;
    // 相同的程式由整個車程共用。編譯失敗時保留原有 3D 畫面。
    const obj=p.group.children[0],film=obj.material,gl=ren.getContext();
    const check=m=>{
      obj.material=m;
      ren.compile(obj,cam,scene);
      const program=ren.properties.get(m).currentProgram;
      if(!gl.getProgramParameter(program.program,gl.LINK_STATUS)){
        const info=gl.getAttachedShaders(program.program).map(s=>gl.getShaderInfoLog(s));
        throw Error([gl.getProgramInfoLog(program.program),...info].join(' '));
      }
    };
    check(film);
    if(p.high)check(p.gather);
    obj.material=film;p.valid=true;
  }
  function gather(p,photo){
    const {u}=p;
    ren.getDrawingBufferSize(p.size);
    const {x:w,y:h}=p.size;
    if(!w||!h)return;
    u.rtPixel.value.set(1/w,1/h);
    if(p.ultra){
      let image=u.rtFrame.value;
      if(!image||image.image.width!==w||image.image.height!==h){
        image?.dispose();
        image=new THREE.FramebufferTexture(w,h);
        image.minFilter=image.magFilter=THREE.LinearFilter;
        u.rtFrame.value=image;
      }
      p.copy=true;
    }
    // 間接光低頻，獨立控制取樣數，鋼軌和列車仍用原畫面解析度。
    const budget=photo?81920:p.ultra?30720:18432;
    const scale=Math.min(.5,Math.sqrt(budget/(w*h)));
    const x=Math.max(1,Math.round(w*scale)),y=Math.max(1,Math.round(h*scale));
    if(photo){
      // 拍照模式暫停行車。只有取景和光照都未改變，才能沿用前一幀。
      if(!p.history)p.history=p.light.clone();
      const light=[u.rtDay.value,u.rtOpen.value,u.rtLamp.value.w,u.rtCount.value,p.stamp].join('/');
      const same=p.view.equals(u.rtView.value)&&p.light.width===x&&p.light.height===y&&p.lastLight===light;
      p.lastLight=light;
      if(same&&p.samples>=16)return;
      if(!same)p.samples=0;
      u.rtSample.value=p.samples++;
      p.view.copy(u.rtView.value);
      [p.light,p.history]=[p.history,p.light];
      u.rtHistory.value=p.samples>1?p.history.texture:null;
    }else{
      p.samples=0;u.rtSample.value=0;u.rtHistory.value=null;
      if(p.history){p.history.dispose();p.history=null}
    }
    p.light.setSize(x,y);u.rtIndirect.value=p.light.texture;
    const old=ren.getRenderTarget(),sh=ren.shadowMap.needsUpdate;
    p.room.add(p.group);ren.shadowMap.needsUpdate=false;
    try{
      ren.setRenderTarget(p.light);
      ren.render(p.room,cam);
    }finally{
      ren.setRenderTarget(old);ren.shadowMap.needsUpdate=sh;p.room.remove(p.group);
    }
  }
  function prepare(o){
    const p=pass??=start(),u=p.u,center=u.rtOrigin.value;
    const stamp=OO.join('/')+':'+[...TILES.values()].filter(t=>t.state==='on').map(t=>t.g.id).join('/');
    if(stamp!==p.stamp||center.distanceToSquared(cam.position)>64){
      center.copy(cam.position);
      const tree=rayMesh.tree(p.buffer,center,p.ultra?96:p.high?78:54);
      p.samples=0;
      u.rtSources.value=tree.lights.length;
      tree.lights.forEach((v,i)=>u.rtLights.value.set(v,i*4));
      p.stamp=stamp;p.faces=tree.faces;u.rtEnd.value=tree.end;p.tex.needsUpdate=true;
    }
    cars(p,o);
    u.rtDay.value=o.night?0:Math.min(1,sun.intensity/3.3);
    u.rtOpen.value=(1-tf)*o.light;
    u.rtWet.value=o.rainB?RN.wet*(1-tf):0;
    u.rtNight.value=uN.value*(1-tf);
    if(!o.photo||o.photo!==p.photo)u.rtClock.value=RN.t;
    p.photo=o.photo;
    u.rtWetOrigin.value.set(OO[0]%512,OO[1]%512);
    u.rtSky.value.copy(HAZE).lerp(SKYU.top.value,.43).multiplyScalar(1-tf);
    u.rtBeam.value.subVectors(spot.target.position,spot.position).normalize();
    u.rtLamp.value.set(spot.position.x-center.x,spot.position.y-center.y,
                       spot.position.z-center.z,uHL.value);
    if(!p.faces&&!u.rtCount.value)return;
    for(const t of TILES.values()){
      if(t.state!=='on')continue;
      const group=t.g,offset=group.position;
      for(const m of group.children){
        const type=m.userData.raySurface;
        if(!type||!m.visible||m.material.transparent||!p.ultra&&type===9)continue;
        const b=m.geometry.boundingSphere;
        if(!b||Math.hypot(b.center.x+offset.x-cam.position.x,b.center.z+offset.z-cam.position.z)>
           b.radius+u.rtRange.value)continue;
        surface(p,m,type,group.matrixWorld);
      }
    }
    if(!p.group.children.length)return;
    validate(p);
    if(p.high){
      cam.updateMatrixWorld();
      u.rtView.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
      gather(p,!!o.photo&&p.ultra);
    }
    if(!p.high)ren.getDrawingBufferSize(p.size);
    rainMirror.update(p,o);
    scene.add(p.group);
  }
  function detach(){
    if(!pass)return;
    pass.group.removeFromParent();pass.group.clear();
  }
  function reset(){
    if(!pass)return;
    detach();
    for(const m of pass.materials.values())m.dispose();
    rainMirror.clear(pass);
    pass.u.rtFrame.value?.dispose();
    pass.gather?.dispose();pass.light?.dispose();pass.history?.dispose();
    pass.tex.dispose();pass=null;
  }
  function select(v){
    if(v!==undefined&&valid(v)!==mode){reset();mode=valid(v);localSet('rt',mode)}
    return mode;
  }
  function fallback(){
    select('off');
    for(const e of document.querySelectorAll('.vRT')){
      e.value='off';e.nextElementSibling.hidden=false;
    }
  }
  function begin(o){
    if(mode==='off')return;
    try{prepare(o)}catch(error){console.warn('RT',error);fallback()}
  }
  cv.addEventListener('webglcontextlost',()=>{if(mode!=='off')fallback()});
  W3.rayTracing=select;
  return {begin,detach,reset,types,stats:()=>({mode,faces:pass?.faces||0,
    active:!!pass,bytes:pass?.buffer.byteLength||0,materials:pass?.materials.size||0,
    cars:pass?.u.rtCount.value||0,lights:pass?.u.rtSources.value||0,photoSamples:pass?.samples||0,
    mirrors:pass?.u.rtMirrors.value||0,mirrorPixels:pass?.mirrors.map(m=>m?m.target.width*m.target.height:0)||[],
    gather:pass?.light?[pass.light.width,pass.light.height]:null})};
})();
