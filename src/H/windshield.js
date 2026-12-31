// 在駕駛室的前窗外側固定雨刷。水珠和水膜都以未晃動的玻璃為座標系，
// 顯示時套用本幀的駕駛室相機。切換尺寸只換投影，不移動支點。
const glass=(()=>{
  const base=new THREE.Matrix4(),clip=new THREE.Matrix4(),motion=new THREE.Matrix3();
  const point=new THREE.Vector3();
  const blades=[],axes=[];
  let width=0,height=0,vertical=false;
  function reset(){blades.length=axes.length=0;width=height=0}
  function mount(){
    // 沿用遊戲中主前窗的雙臂比例。這些是模型比例，非各車型實測尺寸。
    const edge=hole[1][0],z=edge[0].z;
    let bottom=Infinity,top=-Infinity;
    for(const p of edge){bottom=Math.min(bottom,p.y);top=Math.max(top,p.y)}
    const height=top-bottom;
    let left=Infinity,right=-Infinity;
    for(const p of edge)if(p.y<bottom+height*.075){
      left=Math.min(left,p.x);right=Math.max(right,p.x);
    }
    for(const [offset,reach] of [[.12,.32],[.52,.34]]){
      const len=Math.min(height*.93,(right-left)*reach);
      const arm=new THREE.Group(),parts={};
      arm.name='windshield-wiper';
      arm.position.set(left+(right-left)*offset,bottom-height*.012,z);
      // 膠條貼著玻璃，支臂在外側。前窗邊框及儀表台由同一個深度緩衝遮擋。
      const part=(x,y,depth,w,h,d,color)=>
        put('pl',bxG,null,[x*len,y,depth],color,null,[w*len,h,d],parts);
      part(.56,0,-.003,.88,.009,.006,'#111418');
      part(.56,0,-.008,.84,.005,.005,'#33383c');
      part(.16,0,-.017,.32,.014,.012,'#1b1d20');
      part(.42,0,-.015,.30,.009,.009,'#2a2c30');
      part(.56,0,-.011,.060,.017,.017,'#202327');
      put('pl',cy(.016,.022),null,[0,0,-.022],'#24272b',null,null,parts);
      flush(parts,arm);
      for(const m of arm.children)m.castShadow=m.receiveShadow=false;
      root.add(arm);
      blades.push({arm,len,rest:Math.atan2(height*.045,len)});
    }
  }
  function layout(o){
    if(!blades.length)mount();
    const z=blades[0].arm.position.z,scale=-z/ff;
    base.set(o.vw*.5*scale,0,0,0,
      0,o.vh*.5*scale,0,cc._y+(o.hz-o.vh*.5)*scale,
      0,0,1,z, 0,0,0,1);
    axes.length=0;
    width=o.vw;height=o.vh;vertical=o.portrait;
    for(const {arm,len,rest} of blades){
      const p=point.copy(arm.position).project(cc);
      axes.push({px:(1+p.x)*.5*width,py:(1-p.y)*.5*height,a0:-rest,len:len/scale});
    }
  }
  // 天氣更新早於繪圖。轉向的第一幀要使用新尺寸，不能等下一次 frame。
  function sweep(style,w,h,portrait){
    if(!style||!blades.length||w===width&&h===height&&portrait===vertical)return axes;
    const f=focus(style,w,h,portrait);
    return blades.map(({arm,len,rest})=>{
      const p=arm.position,k=f/-p.z;
      return {px:w*.5+p.x*k,py:h*.42+((portrait?.3:0)-p.y)*k,a0:-rest,len:len*k};
    });
  }
  function draw(o){
    for(const {arm,rest} of blades)arm.rotation.z=rest+(o.wipe||0);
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
