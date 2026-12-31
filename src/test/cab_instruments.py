"""DBG。逐款換駕駛台，檢查第一幀的螢幕更新、車型配置及司軔閥軸向。"""
from loopmeet import START, launch, sync_playwright

CHECK = """()=>{
 const g=__g(),F=__fn,ren=W3._().ren,render=ren.render;
 const cab=__ev('cab3'),tr=__TR(),freight=__ev('makeFreight');
 const cases=[
   ['puyuma','t2000','rad30 speed30 atp tcms'],['taroko','t1000','sta30 speed30 atp tcms'],
   ['emu500','emu500','sta30 atp rec radio'],['emu600','emu600','lcd atp rec radio'],
   ['emu700','emu700','sta30 rad30 atp tcms speed30'],['dr1000','dr1000','atp rec'],
   ['dr3100','dr3100','atp rec'],['pp500','e500','rad30 atp t5 speed30 sta30'],
   ['r200','r200','rad30 atp t5 rec'],['chukuangge','ge','atp rec'],
   ['pp','e1000'],['local','emu800'],['semi','emu900'],['express','e3000'],
   ['lanpi','r100'],['r180','emd']
 ];
 const step=(light=1)=>cab(844,390,false,{light,night:!light},0);
 __ev('R3.on=true;HZ=164');
 Object.assign(g,{paused:true,boot:null,doors:false,atIdx:-1,dir:1,v:17,lim:85,mr:7.8,bcAvg:0,ebOn:false});
 const counts=[];
 try{
  // 省略 WebGL 提交，保留駕駛台建立、實際畫布內容、角度更新及資源釋放。
  ren.render=()=>{};
  for(const [key,style,expected] of cases){
   g.T=['r200','r180'].includes(key)?freight(key,'frt'):tr[key];
   g.cfg.floco=key;g.cfg.train=key;g.notch=0;
   g.air=g.T.air?__ev('airInit')(g.T):null;
   g.scMode=__ev('canSpeed(G.T)');g.scOn=false;
   if(__ev('cabKey()')!==style)throw Error(key+' 駕駛台不符');
   step();
   const screens=W3.cab._scr(),names=screens.map(x=>x.name);
   if(names.filter(n=>n==='atp').length!==1)throw Error(key+' ATP 面盤未統一');
   if(expected&&names.join(' ')!==expected)throw Error(key+' '+names);
   for(const s of screens){
    if(s.first)throw Error(key+' 第一幀漏畫 '+s.name);
    const c=s.c.getContext('2d'),data=c.getImageData(0,0,s.c.width,s.c.height).data;
    if(!data.some((v,i)=>i%4===3&&v))throw Error(key+' 透明畫布 '+s.name);
   }
   counts.push([style,screens.length]);
   if(screens.length){
    const dbv=screens[0].M.parent.getObjectByName('dbv');
    if(['puyuma','taroko','emu700','emu600','emu500'].includes(key)){
     const angle=n=>{
      F.setNotch(n);
      for(let i=0;i<24;i++)step(0);
      if(dbv.rotation.x||dbv.rotation.y)throw Error('軸向 '+key);
      return dbv.rotation.z*180/Math.PI;
     };
     if(angle(60)!==0)throw Error(key+' 電門帶動軔閥');
     let prev=0;
     for(const n of [...Array.from({length:F.NB(g.T)},(_,i)=>i+1),9]){
      const a=angle(-n);
      if(!(a>prev))throw Error(key+' 軔位 '+n);
      if(key==='puyuma'&&Math.abs(a-(n===9?100:25+(n-1)*50/6))>.001)
       throw Error('普悠瑪角度 '+n+' '+a);
      prev=a;
     }
     if(angle(0)!==0)throw Error(key+' 未緩解');
    }
   }
  }
 }finally{ren.render=render;W3.cab.reset()}
 return counts
}"""


def run():
    with sync_playwright() as pw:
        browser, page, errors=launch(pw,844,390)
        try:
            page.evaluate("window.AudioContext=window.webkitAudioContext=undefined")
            page.evaluate(START,['415','south','f','屏東','枋寮','w',True])
            print(page.evaluate(CHECK))
            assert not errors,errors[:4]
        finally:
            browser.close()


if __name__=='__main__':
    run()
