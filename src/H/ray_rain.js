// 雨天補足細電線、站牌、燈具、列車塗裝和鏡頭外的倒影。使用跟主鏡頭
// 一致的投影偏移，反射面依當地坡度和軌面高程移動，斜近裁面裁掉地底。
// 相機和材質皆借用目前場景，不複製圖磚、不遞迴繪製反射。
const rainMirror=(()=>{
  function buffer(){
    const target=new THREE.WebGLRenderTarget(1,1,{
      generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter
    });
    return {target,camera:new THREE.PerspectiveCamera};
  }
  function release(p,i){
    p.mirrors[i]?.target.dispose();
    p.mirrors[i]=null;
    p.u[i?'rtPlatform':'rtTrack'].value=null;
  }
  function capture(p,i,plane,scale){
    const m=p.mirrors[i]??=buffer(),camera=m.camera,u=p.u;
    const {x:w,y:h}=p.size;
    m.target.setSize(Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)));
    camera.copy(cam,false);
    const n=plane.normal,d=plane.distanceToPoint(cam.position);
    camera.position.addScaledVector(n,-2*d);
    camera.up.set(0,1,0).applyQuaternion(cam.quaternion).reflect(n);
    const dir=cam.getWorldDirection(new THREE.Vector3).reflect(n);
    camera.lookAt(dir.add(camera.position));
    camera.far=200;camera.updateProjectionMatrix();camera.updateMatrixWorld();
    // 將鏡面化為裁切空間的近面，保留不對稱駕駛室視錐。
    const local=plane.clone().applyMatrix4(camera.matrixWorldInverse);
    const clip=new THREE.Vector4(...local.normal.toArray(),local.constant-.024);
    const P=camera.projectionMatrix,el=P.elements;
    const corner=new THREE.Vector4(Math.sign(clip.x),Math.sign(clip.y),1,1)
      .applyMatrix4(camera.projectionMatrixInverse);
    const f=clip.dot(corner);
    if(f<.0001)return false;
    clip.multiplyScalar(2/f);
    el[2]=clip.x;el[6]=clip.y;el[10]=clip.z+1;el[14]=clip.w;
    camera.projectionMatrixInverse.copy(P).invert();
    u[i?'rtPlatformVP':'rtTrackVP'].value.multiplyMatrices(P,camera.matrixWorldInverse);
    u[i?'rtPlatform':'rtTrack'].value=m.target.texture;
    ren.setRenderTarget(m.target);ren.render(scene,camera);
    return true;
  }
  function update(p,o){
    const u=p.u;
    u.rtMirrors.value=0;
    if(u.rtWet.value<.04||tf>.8||(o.ext>=5&&!p.ultra)){
      if(p.mirrors[0]||p.mirrors[1])clear(p);
      return;
    }
    const k=st.k,t=cameraTrack(k,st.s),a=at(k,t),b=at(k,t-2),c=at(k,t+2);
    const s=S_of(k,t),station=LI.st.some(v=>s>v.S[0]-95&&s<v.S[1]+95);
    const pitch=(c.h-b.h)/4;
    const n=new THREE.Vector3(-a.dx*pitch,1,-a.dz*pitch).normalize();
    const surface=new THREE.Plane().setFromNormalAndCoplanarPoint(n,new THREE.Vector3(a.x,a.h,a.z));
    const height=surface.distanceToPoint(cam.position);
    if(height<.04){clear(p);return}
    u.rtLevel.value.set(n.x,n.y,n.z,surface.constant);
    const old=ren.getRenderTarget(),sh=ren.shadowMap.needsUpdate,visible=RNM.visible;
    const pixels=p.ultra?(o.photo?960000:422400):p.high?246000:122880;
    const scale=Math.min(1,Math.sqrt(pixels/(p.size.x*p.size.y)));
    ren.shadowMap.needsUpdate=false;RNM.visible=false;
    try{
      // 軌枕用 track() 的鋪面高度，月台用車站建模的 PY。
      if(capture(p,0,surface.clone().translate(new THREE.Vector3(0,-.172,0)),scale))
        u.rtMirrors.value=1;
      if(station&&height>PY+.05&&u.rtMirrors.value){
        if(capture(p,1,surface.clone().translate(new THREE.Vector3(0,PY,0)),scale))
          u.rtMirrors.value=2;
      }else if(p.mirrors[1])release(p,1);
    }finally{
      RNM.visible=visible;ren.shadowMap.needsUpdate=sh;ren.setRenderTarget(old);
    }
  }
  function clear(p){
    release(p,0);release(p,1);
  }
  return {update,clear};
})();
