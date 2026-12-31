"""3D DBG 版。全車型面盤、目標距離、常用轉緊急及空氣軔機指令。"""
from loopmeet import START, launch, sync_playwright

BENCH="""()=>__ev(`(()=>{
 const g=G,F=__fn,table=limArr(g.T);
 const check=(ok,...why)=>{if(!ok)throw Error([g.cfg.svc,...why].join(' '))};
 // 測試路段的速限、坡度與號誌只在本次分頁取代。
 sigUpdate=()=>999;avgGrade=()=>0;NEUTRAL=[];rtStep=()=>true;itlStep=()=>{};
 Object.assign(g,{dir:1,paused:false,doors:false,boot:null,shunt:false,notch:0,v:0,sg:null,pre:null,
  atp:false,atpN:0,k:1,dep:null,bcAvg:0,tr:0,br:0,scOn:false,atIdx:-1,prevTB:0,tBd:0,bq:[]});
 const stop=g.sched[1].st;
 g.pos=stop.pos-soAt(stop)-1470;
 const run=v=>{g.v=v/3.6;F.update(.01)};
 const result=[];
 for(const lim of [45,100]){
  table.fill(lim);
  const initial=g.atpN;
  run(lim+3);check(!g.over&&!g.atp&&!g.ebOn,lim,'+3');
  run(lim+3.01);check(g.over&&g.atp&&!g.ebOn&&(g.T.air||g.prevTB===1),lim,'常用介入');
  run(lim+4.999);check(g.atp&&!g.ebOn,lim,'低於 +5');
  run(lim+5);check(g.atp&&g.ebOn&&g.atpN===initial+1,lim,'緊急升級');
  run(lim+2);check(g.atp&&g.ebOn,lim,'過早解除');
  run(lim-3.01);check(!g.atp&&!g.ebOn,lim,'解除');
  run(lim+5);check(g.atp&&g.ebOn&&g.atpN===initial+2,lim,'直接緊急');
  run(lim-4);
  result.push(lim);
 }
 run(104);check(!g.ebOn,'前次緊急殘留');
 F.setNotch(-9);run(104);check(g.ebOn,'不可覆蓋司機 EB');
 F.setNotch(0);run(96);
 g.dir=-1;run(-16);check(g.ebOn&&g.atp,'倒車超速');run(-10);g.dir=1;g.v=0;
 table.fill(100);g.pos=stop.pos-soAt(stop)-1470;g.lim=100;g.sigAhead='G';
 const station=atpTarget();
 check(station?.v===0&&Math.abs(station.d-1470)<.001,'停車目標');
 const i=segOfZ(g.pos)+50;table[i]=65;
 const drop=atpTarget();
 check(drop?.v===65&&Math.abs(drop.d-(i*SEG-g.pos))<.001,'降速目標');
 g.sg={wait:{e:224}};
 check(atpTarget().v===0&&atpTarget().d===224,'號誌目標');
 g.sg=null;table.fill(100);
 const cv=document.createElement('canvas'),c=cv.getContext('2d'),words=[];
 cv.width=640;cv.height=480;
 const real=c.fillText;
 c.fillText=function(s,...args){words.push(String(s));return real.call(this,s,...args)};
 const panel=v=>{run(v);words.length=0;C3W.atp(c,640,480)};
 panel(103);
 check(words.includes('103')&&words.includes(stop.n)&&words.includes('1470'),'速度、站名或公尺',words);
 check(!words.some(s=>/速限|下一站|超速|緊軔/.test(s)),'右上角欄位或誤報',words);
 panel(104);check(words.includes('常用緊軔'),'常用未顯示');
 panel(105);check(words.includes('緊急緊軔'),'緊急未顯示');
 const old=ctx;ctx=c;words.length=0;
 try{drawATP(0,0,150,122,105,true)}finally{ctx=old}
 check(words.includes('緊急緊軔')&&!words.includes('速限'),'直式面盤');
 g.sched[1].boundary=true;check(!atpTarget(),'通過誤作停車');g.sched[1].boundary=false;
 return result
})()`)"""


# 控制對外的速度、坡度及號誌輸入，透過真正的 update() 檢查下游收到的制動指令。
SWEEP="""()=>__ev(`(()=>{
 const all=Object.entries(TRAINS).filter(([k])=>k!=='freight');
 for(const loco of Object.keys(FLOCO))for(const kind of Object.keys(FKIND))
   all.push([loco+'/'+kind,makeFreight(loco,kind)]);
 const old=airStep;
 let cmd=null,airCount=0;
 airStep=(a,h,n)=>{cmd=n;return old(a,h,n)};
 try{
  const g=G;
  for(const [name,t] of all){
   const check=(ok,step)=>{if(!ok)throw Error([name,step,g.lim,g.atp,g.ebOn,cmd].join(' '))};
   Object.assign(g,{T:t,air:t.air?airInit(t):null,notch:-1,atp:false,atpN:0,ebOn:false,
     v:0,dir:1,scMode:canSpeed(t),scOn:false,prevTB:0,br:0,bq:[],tBd:0,gear:'conv',
     rpm:t.DE?.idle||650,tcx:null,clock:36000,pos:g.sched[1].st.pos-1700});
   g.cfg.floco=name.split('/')[0];g.cfg.manGear=false;
   if(t.air)airCount++;
   limArr(t).fill(45);
   const tick=v=>{cmd=null;g.v=v/3.6;update(.02)};
   tick(48);check(!g.atp&&!g.ebOn&&g.lim===45,'容許值');
   tick(49);check(g.atp&&!g.ebOn&&(t.air?cmd===NB(t):g.prevTB===1),'第一段手動不得蓋過 ATP 全常用');
   tick(50);check(g.ebOn&&g.atpN===1&&(!t.air||cmd===9),'EB');
   tick(41);check(!g.atp&&!g.ebOn&&(!t.air||cmd===1),'解除後回原把手');
   g.notch=-9;tick(49);check(g.ebOn&&(!t.air||cmd===9),'手動緊急優先');
  }
 }finally{airStep=old}
 return [all.length,airCount];
})()`)"""


def run():
    with sync_playwright() as pw:
        browser, page, errors=launch(pw,844,390,is_mobile=True,has_touch=True)
        try:
            page.evaluate("window.AudioContext=window.webkitAudioContext=undefined")
            for case in [['3277','south','f','彰化','潮州'],['4003','suao','f','蘇澳','羅東'],
                         ['272','taitung','r','蘇澳新','花蓮']]:
                page.evaluate(START,[*case,'w',True])
                print(case[0],page.evaluate(BENCH),flush=True)
                assert not errors,errors[:4]
            counts=page.evaluate(SWEEP)
            assert counts[0]>=47 and counts[1]>0 and not errors,(counts,errors[:4])
            print('車型與編組、其中空氣軔機',counts)
        finally:
            browser.close()


if __name__=='__main__':
    run()
