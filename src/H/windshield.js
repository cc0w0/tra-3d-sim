// 在駕駛室的前窗外側固定雨刷。水珠和水膜都以未晃動的玻璃為座標系，
// 顯示時套用本幀的駕駛室相機。切換尺寸只換投影，不移動支點。
const glass=(()=>{
  const base=new THREE.Matrix4(),clip=new THREE.Matrix4(),motion=new THREE.Matrix3();
  const point=new THREE.Vector3();
  let blades=[],axes=[],links,style,width=0,height=0,vertical=false;
  function reset(){blades=[];axes=[];links=null;style=null;width=height=0}
  function mount(key){
    style=key;
    // 分窗逐片取下緣的實際寬度。EMU3000 的外張窗在刮片中段量寬。
    const windows=hole[1].map(edge=>{
      const bottom=Math.min(...edge.map(p=>p.y)),top=Math.max(...edge.map(p=>p.y));
      const y=bottom+(top-bottom)*(key==='e3000'?.30:.13);
      let left=Infinity,right=-Infinity;
      for(let i=0;i<edge.length;i++){
        const a=edge[i],b=edge[(i+1)%edge.length];
        if((a.y>y)===(b.y>y))continue;
        const x=a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y);
        left=Math.min(left,x);right=Math.max(right,x);
      }
      return [left,bottom,right-left,top-bottom];
    });
    blades=wiperRig.layout(key,windows);
    const z=hole[1][0][0].z;
    links=wiperRig.hardware(blades,(x,y,d)=>[x,y,z-d],false);
    const mesh=new THREE.Mesh(links.geo,mats.pl);
    mesh.name='windshield-wipers';
    mesh.frustumCulled=false;
    root.add(mesh);
  }
  // 天氣步進和本幀 WebGL 共用膠條端點。只在換尺寸時重算投影。
  function projected(w,h,portrait,f,hz){
    const k=f/-hole[1][0][0].z,x=w*.5-eyeX(style,w,f,portrait)*k,y=hz+eyeY(portrait)*k;
    return blades.map(b=>({
      pane:b.i,kind:b.kind,timing:b.timing,px:x+k*b.x,py:y-k*b.y,radius:.008*k*b.h,
      at(p,out){
        b.at(p,out);
        out[0]=x+k*out[0];out[1]=y-k*out[1];
        out[2]=x+k*out[2];out[3]=y-k*out[3];
        return out;
      }
    }));
  }
  function layout(o){
    if(!links)mount(o.style);
    const z=hole[1][0][0].z,scale=-z/ff;
    base.set(o.vw*.5*scale,0,0,cc._x,
      0,o.vh*.5*scale,0,cc._y+(o.hz-o.vh*.5)*scale,
      0,0,1,z, 0,0,0,1);
    width=o.vw;height=o.vh;vertical=o.portrait;
    axes=projected(width,height,vertical,ff,o.hz);
  }
  // 旋轉螢幕時天氣步進比 frame 早，第一幀直接用新尺寸。切車不能拿前車的軸。
  function sweep(key,w,h,portrait){
    if(!key)return axes;
    if(!links||key!==style)return [];
    if(w===width&&h===height&&portrait===vertical)return axes;
    return projected(w,h,portrait,focus(key,w,h,portrait),h*.42);
  }
  function draw(o){
    links.update(o.wipe||0,o.wipeTime);
    // 重用投影點供點選及檢查。不可用上一幀已晃動的螢幕位置反算刮水範圍。
    for(let side=0;side<2;side++)for(let i=0;i<hole[side].length;i++){
      const edge=hole[side][i],out=pw[i][side];
      for(let j=0;j<edge.length;j++){
        const v=point.copy(edge[j]).project(cc);
        out[j][0]=(1+v.x)*.5*o.vw;out[j][1]=(1-v.y)*.5*o.vh;
      }
    }
    if(!o.glass)return;
    const e=clip.multiplyMatrices(cc.projectionMatrix,cc.matrixWorldInverse).multiply(base).elements;
    motion.set(e[0],e[4],e[12], e[1],e[5],e[13], e[3],e[7],e[15]);
    rainPost(o.glass,motion);
  }
  return {reset,layout,draw,sweep};
})();
