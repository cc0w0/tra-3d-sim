"""實際繪出交替進入同一顯示位置的列車，量燈具、顯示器與 WebGL 物件回收。"""
import sys
from pathlib import Path

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'H'))
from t import launch,sync_playwright

CHECK="""()=>{
 const {train,ren,cam,scene,dot8,L8T,TR_}=W3._();
 W3.resetTrip();
 const styles=['emu800','emu900|k','emu800b','emu900','emu500','dr3100','emu3000r','emu3000g','emu3000b'];
 const shared=new Set(),dropped=new Set(),want=new Set();
 let reclaimed=0,cacheMax=0,frames=0;
 const watch=x=>{if(Array.isArray(x))return x.forEach(watch);if(x&&!shared.has(x)){
   shared.add(x);x.addEventListener('dispose',()=>{dropped.add(x)})}};
 function cycle(){
   for(const key of styles){
     const r=train('on',key,{n:4});
     if(want.size)throw Error(key+' 上一班未釋放 '+want.size);
     if(!r.lights.length)throw Error('未掛頭尾燈');
     const extra=new Set(r.lights),seen=new Set;
     const track=x=>{want.add(x);x.addEventListener('dispose',()=>{
       if(!want.delete(x))throw Error('重複釋放');reclaimed++;
     })};
     for(const m of r.m9||[]){track(m);track(m.map)}
     for(const m of r.m30||[])track(m.map);
     for(const p of r.lights){
       if(p.material.keep)watch(p.material);else if(!seen.has(p.material)){seen.add(p.material);track(p.material)}
       if(p.isSprite||p.geometry.keep)watch(p.geometry);
       else track(p.geometry);
     }
     for(const c of r.cars)c.traverse(p=>{
       if(!extra.has(p)&&p.isMesh){
         watch(p.geometry);
         if(!r.m9?.includes(p.material))watch(p.material);
       }
     });
     if(r.l8){
       const id=String(3000+frames);
       const t=dot8(id,'#ff3a2a',[id]);
       r.l8[0].material.map=t;
       let lost=false;
       t.addEventListener('dispose',()=>{if(TR_.get('on')===r)lost=true});
       for(let i=1;i<26;i++)dot8(id+'_'+i,'#ff3a2a',[id+' '+i]);
       cacheMax=Math.max(cacheMax,L8T.size);
       if(lost||L8T.get(id)!==t||cacheMax>32)throw Error('車次顯示器快取');
     }
     for(let i=0;i<r.cars.length;i++){
       const c=r.cars[i];c.position.set(-12*i,0,0);c.visible=i===0;
     }
     cam.position.set(4,3,18);cam.lookAt(0,2,0);
     ren.render(scene,cam);
     if(!ren.info.render.triangles)throw Error('未繪出列車');
     frames++;
   }
   W3.resetTrip();ren.render(scene,cam);
   if(want.size||TR_.size||L8T.size||dropped.size)throw Error(
     ['回收錯誤',want.size,TR_.size,L8T.size,dropped.size].join(' '));
   return {...ren.info.memory,refs:ren.info.programs.reduce((n,p)=>n+p.usedTimes,0)};
 }
 ren.shadowMap.enabled=false;
 const base=cycle();
 let end;
 for(let i=0;i<7;i++)end=cycle();
 if(end.geometries>base.geometries||end.textures>base.textures||end.refs>base.refs)
   throw Error('重複換車後仍持續累積 '+JSON.stringify({base,end}));
 return {frames,reclaimed,cacheMax,base,end};
}"""

if __name__=='__main__':
    with sync_playwright() as pw:
        b,g,errors=launch(pw,320,180,is_mobile=True)
        try:
            g.set_default_timeout(180000)
            print(g.evaluate(CHECK))
            assert not errors,errors[:5]
        finally:
            b.close()
