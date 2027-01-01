"""DBG。從駕駛視點檢查儀表和活動件，另從桌面法線檢查底板、開關及按鈕。"""
from loopmeet import START, launch, sync_playwright


CHECK = """()=>{
 const {ren,THREE}=W3._(),render=ren.render,cab=__ev('cab3'),g=__g(),F=__fn;
 const v=(...p)=>new THREE.Vector3(...p),assert=(q,msg)=>{if(!q)throw Error(msg)};
 const w=innerWidth,h=innerHeight,full=w===2560;
 __ev('R3.on=true;HZ='+h*.42);
 Object.assign(g,{paused:true,boot:null,doors:false,atIdx:-1,dir:1,v:17,lim:85,
   air:null,mr:7.8,bcAvg:0,ebOn:false,notch:0});
 let scene,cam,glass=0,grips=0,deck=0;
 const step=()=>cab(w,h,false,{light:1,night:false},0);
 const types=full?['emu500','emu600','semi','emu700','local','puyuma','taroko']:['emu500','emu600','semi'];
 try{
  ren.render=(s,c)=>{
    if(c.isPerspectiveCamera&&c.far===12){scene=s;cam=c;s.updateMatrixWorld(true)}
  };
  for(const key of types){
   const nine=key==='semi',early=['emu500','emu600'].includes(key);
   g.T=__TR()[key];g.cfg.train=key;g.scMode=true;g.scOn=false;g.notch=0;
   // 本測試略過載入圖磚，恢復正常駕駛時會出現的視角鍵。
   document.getElementById('bView').style.display='';
   __ev('scUpd();leverBuild();fitLever();updateLever()');
   step();
   const screens=W3.cab._scr(),root=screens[0].M.parent;
   const get=name=>root.getObjectByName(name);
   const mc=get(early?'mc56':nine?'mc9':key==='emu700'?'mc7':key==='local'?'mc8':'mcTilt');
   const dbv=get(nine?'dbv9':'dbv');
   const row=document.getElementById('scRow').getBoundingClientRect();
   const controls=document.getElementById('ctrl').getBoundingClientRect();
   const view=document.getElementById('bView').getBoundingClientRect();
   assert(mc&&row.width>0&&row.left>=0&&row.right<=w,key+' 電門或觸控列');
   assert(view.width>0&&(view.right<=row.left||view.left>=row.right||
     view.top>=row.bottom||view.bottom<=row.top),key+' 視角鍵和速控鍵重疊');
   const solid=[];
   scene.traverse(x=>{if(x.isMesh&&!x.material.transparent)solid.push(x)});
   const ray=(p,d,far)=>new THREE.Raycaster(p,d,0,far).intersectObjects(solid,false)[0];
   function first(p){
     const d=p.clone().sub(cam.position);
     return ray(cam.position,d.clone().normalize(),d.length()+.00005)?.object;
   }
   function grip(m,p){
     p.applyMatrix4(m.matrixWorld);
     const ndc=p.clone().project(cam),x=w*(1+ndc.x)/2,y=h*(1-ndc.y)/2;
     assert(x>0&&x<w&&y>0&&y<h,key+' 把手超出視野 '+m.name);
     assert(x<row.left||x>row.right||y<row.top||y>row.bottom,key+' 速控鍵遮擋 '+m.name);
     assert(x<view.left||x>view.right||y<view.top||y>view.bottom,key+' 視角鍵遮擋 '+m.name);
     assert(x<controls.left,key+' 右側操控列遮擋 '+m.name);
     assert(first(p)?.parent===m,key+' 把手遮擋 '+m.name+' '+g.notch);
     grips++;
   }
   if(early){
     const pane=W3.cab.win()[0][1],span=i=>Math.max(...pane.map(p=>p[i]))-Math.min(...pane.map(p=>p[i]));
     assert(span(1)>span(0),key+' 前窗比例');
     // 以獨立座標取樣，先找平桌面。量的是模型離桌高度，不是實車尺寸。
     const y=(x,z)=>ray(v(x,-.20,z),v(0,-1,0),.4)?.point.y;
     const base=y(0,-.65);
     const point=(x,z,lo,hi)=>{
       const mm=(y(x,z)-base)*1000;
       assert(mm>=lo&&mm<=hi,key+' 台面 '+[x,z,mm]);deck++;
     };
     for(const x of [-.67,-.35,0,.24,.47]){
       point(x,-.657,-.1,.1);point(x,-.815,-.1,.1);
     }
     point(-.458,-.85,4,6);
     for(const x of [-.594,-.534]){
       for(const z of [-.893,-.858])point(x,z,8,11);
       point(x,-.808,12,36);
     }
     for(const z of [-.88,-.812])point(-.425,z,71,74);
     if(key==='emu600'){
       for(const x of [-.304,-.240])for(const z of [-.881,-.817])point(x,z,14,17);
       for(let i=0;i<4;i++)point(.367+(i-1.5)*.038,-.939,12,36);
     }else for(const x of [-.297,-.239,-.181])point(x,-.835,14,17);
   }
   function faces(){
     for(const s of screens){
       if(!['atp','sta30','radio','lcd','rec','tcms9','dsp9'].includes(s.name))continue;
       for(const x of [-.458,-.25,0,.25,.458])for(const y of [-.445,-.24,0,.24,.445]){
         const p=v(x*s.w,y*s.h,0).applyMatrix4(s.M.matrixWorld);
         const q=p.clone().project(cam);
         if(Math.abs(q.x)>.995||Math.abs(q.y)>.995)continue;
         assert(first(p)===s.M,key+' '+s.name+' 有遮擋 '+[g.notch,x,y]);glass++;
       }
     }
   }
   function pose(n,zero=false){
     F.setNotch(n,zero);step();
     assert(!mc.rotation.y&&!mc.rotation.z,key+' 電門軸');
     grip(mc,v(0,0,nine?.106:.105));
     if(nine||early){
       const a=nine?-.86:-40*Math.PI/180,L=nine?.148:.132;
       grip(dbv,v(-L*Math.cos(a),-L*Math.sin(a),nine?.129:.098));
     }
     return mc.rotation.x;
   }
   const off=pose(0);if(full)faces();
   let prev=off;
   for(let n=0;n<=140;n+=10){
     const a=pose(n,true);
     assert(a>prev&&g.scOn&&g.scTgt===n,key+' 電門 '+n);
     if(nine||early)assert(dbv.rotation.z===0,key+' 電門帶動司軔閥');
     prev=a;
   }
   if(full)faces();
   g.v=0;step();assert(mc.rotation.x===prev,key+' 實速帶動電門');
   if(nine||early){
     let z=0;
     for(const n of [-1,-2,-3,-4,-5,-6,-7,-9]){
       assert(pose(n)===off&&dbv.rotation.z>z&&!dbv.rotation.x&&!dbv.rotation.y,key+' 軔位 '+n);
       z=dbv.rotation.z;
     }
     if(full)faces();
     pose(0);assert(dbv.rotation.z===0,key+' 未回到 V');
     g.ebOn=true;step();assert(dbv.rotation.z===z,key+' 緊急位不一致');g.ebOn=false;
   }
   const mode=get('mode9')?.rotation.z;
   __ev('scToggle()');
   const a=pose(0),b=pose(50),c=pose(100);
   assert(!g.scMode&&a===off&&a<b&&b<c&&Math.abs(c-prev)<1e-6,key+' 牽引力模式');
   if(nine){
     assert(mode!==get('mode9').rotation.z,'模式選擇鈕未轉動');
     const turns=new Set();
     for(let i=0;i<4;i++){__ev('nextWiperMode()');step();turns.add(get('wiper9').rotation.z)}
     assert(turns.size===4,'雨刷旋鈕');
   }
  }
  return {w,h,types:types.length,glass,grips,deck};
 }finally{ren.render=render}
}"""


if __name__=='__main__':
    with sync_playwright() as pw:
        browser,page,errors=launch(pw,2560,1440,has_touch=True)
        try:
            page.set_default_timeout(120000)
            page.evaluate('window.AudioContext=window.webkitAudioContext=undefined')
            page.evaluate(START,['4003','suao','f','蘇澳','羅東','w',True])
            for w,h in [(2560,1440),(1280,720),(932,430),(844,390),(667,375),(568,320),
                        (568,263),(480,270)]:
                page.set_viewport_size({'width':w,'height':h})
                print(page.evaluate(CHECK),flush=True)
                assert not errors,errors[:3]
        finally:
            browser.close()
