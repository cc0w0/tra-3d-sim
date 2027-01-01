// 只測刮片路徑及切速，以固定的合成窗平面排除真實視角裁切和落雨的干擾。
// 真實窗型、投影及水膜貼圖由 windshield.py 檢查。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=name=>fs.readFileSync(path.join(__dirname,'..','H',name+'.js'),'utf8');
function sweepTest(){
  const W=1720,H=790,EXT=false,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),DROPS=[];
  const R3={on:true},GF={W:1,H:1,on:false},driverTunnel=()=>false,covAt=()=>[0,0,0],gfStep=()=>{},wipThunk=()=>{};
  const G={rainBase:0,rain:0,clock:0,pos:500,v:0,wipMode:3,wipP:0,wipT:0};
  let list,key;
  const cabKey=()=>key,W3={cab:{has:()=>true,wipers:()=>list}};
  Object.assign(globalThis,{G,W,H,EXT,clamp,DROPS,R3,GF,driverTunnel,covAt,gfStep,wipThunk,cabKey,W3});
  const models=['e3000','ge','e1000','emu500','emu600','emu700','emu800','emu900','t1000','t2000','r200','dr1000','dr3100','e500','r100','emd'];
  let shots=0,frames=0,transitions=0,poses=0;
  const read=(w,phase)=>w.at(w.timing?w.timing.position(phase):Math.sin(phase*Math.PI)**2,[]);
  function distance(a,b){
    const [x,y,X,Y]=a,[r,s,R,S]=b,dx=X-x,dy=Y-y,rx=R-r,ry=S-s;
    const cross=dx*ry-dy*rx;
    if(cross){
      const u=((r-x)*ry-(s-y)*rx)/cross,v=((r-x)*dy-(s-y)*dx)/cross;
      if(u>=0&&u<=1&&v>=0&&v<=1)return 0;
    }
    const d=([x,y,X,Y],a,b)=>{
      const dx=X-x,dy=Y-y,t=clamp(((a-x)*dx+(b-y)*dy)/(dx*dx+dy*dy),0,1);
      return Math.hypot(x+dx*t-a,y+dy*t-b);
    };
    return Math.min(d(a,r,s),d(a,R,S),d(b,x,y),d(b,X,Y));
  }
  for(key of models){
    const count={ge:2,e1000:2,emu500:2,emu600:2,dr1000:2,dr3100:2,r100:3,emd:2}[key]||1;
    const panes=Array.from({length:count},(_,i)=>[80+1560*i/count,670,1510/count,-550]);
    list=wiperRig.layout(key,panes).map(c=>({...c,radius:4.4}));
    // 對開式兩片膠條的掃區要重疊，但同一時刻不能相交。
    for(let t=0;t<=1000;t++){
      const paths=list.map(w=>read(w,t/1000));
      for(const [i,a] of paths.entries()){
        const [x,y,w,h]=panes[list[i].i];
        for(const n of [0,2]){
          if(!(x<a[n]&&a[n]<x+w&&y+h<a[n+1]&&a[n+1]<y))throw Error('超出窗界 '+[key,t]);
        }
        for(let j=0;j<i;j++){
          if(distance(a,paths[j])<list[i].radius+list[j].radius)throw Error('膠條相撞 '+[key,t]);
        }
      }
      poses++;
    }
    // 間歇、低速、高速。含越過折返點和一幀超過完整間歇週期。
    for(const m of [1,2,3]){
      const sw=wipeSeconds[m],period=m===1?5:sw;
      for(const step of [1/144,1/60,1/24,.1,.32,.65,1.4,5.3]){
        for(const start of [0,.07,.236,.39,.48,.511,.57,.7,.93,.984]){
          G.wipMode=m;G.wipT=period*start;G.wipP=G.wipT>=sw?0:Math.sin(Math.PI*G.wipT/sw)**2;
          const from=wiperPhase();
          const before=list.map(w=>read(w,from));
          for(let j=0;j<=24;j++){
            const at=(start*period+j*step/24)%period;
            if(at>=sw)continue;
            for(const [l,w]of list.entries()){
              const p=read(w,at/sw);
              if(p[0]===before[l][0]&&p[2]===before[l][2])continue;
              for(const f of [.015,.5,.985]){
                const d={u:(p[0]+(p[2]-p[0])*f)/W,v:(p[1]+(p[3]-p[1])*f)/H,n:1,r:2,a:1};
                DROPS.push(d);
              }
            }
          }
          shots+=DROPS.length;wxStep(step,W,H);frames++;
          if(DROPS.length)throw Error('未掃乾淨 '+[key,m,step,start,DROPS.length]);
          DROPS.length=0;
          const end=list.map(w=>read(w,wiperPhase()));
          nextWiperMode();
          for(const [i,w]of list.entries()){
            const a=read(w,wiperPhase());
            if(Math.max(...a.map((v,j)=>Math.abs(v-end[i][j])))>.001)throw Error('切換跳動 '+key);
            transitions++;
          }
        }
      }
    }
  }
  if(!shots||!transitions)throw Error('未測到雨刷動作');
  return {shots,transitions,frames,poses};
}
const test=source('wipers')+'\n'+source('drops')+'\n('+sweepTest.toString()+')()';
console.log(vm.runInNewContext(test));
