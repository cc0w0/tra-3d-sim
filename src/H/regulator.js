// 電門只接收司機指定的速度或開度。ATP 的監控在 update()，不從這裡預讀前方限制。
// 調節增益與電氣制動上限（普悠瑪之外）為遊戲推定值，詳見 vehicles.md。
// E500 吋動。C11400601 頁 50，達設定速度後降至零扭矩，須先收回 OFF 才可再起動。
// 門檻與爬升時間只用 125 次圖 1.9-3 起步段約 8 km/h、8 秒推定，不是出廠值。
function e5Inch(T,kmh){
  const cutoff=8,rise=8;
  if(kmh>=cutoff)G.inchCut=true;
  if(G.inchCut||G.atp||G.doors||G.neut||!G.dir)return 0;
  const full=aNet(T,kmh)+resist(kmh);
  return full>0?Math.min(1,cutoff/3.6/rise/full):0;
}
function speedControl(T,h,kmh){
  const err=G.scTgt-kmh,rate=(kmh-3.6*(G.scPv??Math.abs(G.v)))/h;
  G.scPv=Math.abs(G.v);
  G.scA=(G.scA||0)+(rate-(G.scA||0))*Math.min(1,h/.45);
  const lead=T.loco?1.1:.6;
  const predicted=err-G.scA*lead;
  if(err<-.5||G.scTgt===0){
    G.scI=0;
    // 先以電軔減速。超出可用電軔範圍，或低速電軔消退，改由氣軔補足。
    const excess=Math.max(0,-predicted);
    const req=G.scTgt===0&&kmh<2?.35:clamp(excess*.10,0,1);
    if(T.loco){
      const e=G.neut?0:Math.min(req,clamp(kmh/12,0,1)*.65);
      return [0,Math.max(0,req-e),e/.65];
    }
    const ceiling=electricLimit(T);
    const modest=T.id==='puyuma'&&kmh<=100&&G.scTgt>0;
    const requested=modest?Math.min(req,ceiling/T.brk):req;
    return [0,requested,0];
  }
  // 避免大速度差時持續積分。關門、斷電及制動時均不累積出力。
  if(Math.abs(predicted)<8)G.scI=clamp((G.scI||0)+predicted*h*.035,0,1);
  return [clamp(predicted*.18+(G.scI||0),0,1),0,0];
}
function electricLimit(T){
  return T.id==='puyuma'?.58:Math.min(.9,T.brk*.75);
}
function selectBrake(T,vk,total,eb){
  // 指令式制動的總力只計一次。分配結果用於顯示氣軔缸與電流。
  const electric=!eb&&!G.neut&&!T.diesel&&!T.de&&!T.loco&&!T.air&&
      (G.scAct||(!/^(emu500|emu600)$/.test(T.id)&&!T.noRegen&&(T.id!=='semi'||G.scMode)));
  // TCMS 隔離馬達或切開電軔時，以氣軔補足同一份制動需求。
  const available=typeof tcxMot==='function'?tcxMot(1):1;
  const capacity=electricLimit(T)*available;
  G.electricBrake=electric?Math.min(total,capacity*clamp((vk-3)/12,0,1)):0;
  // E500 司軔閥自動電軔補償，僅分配本務機車的份額，客車仍以氣軔減速。
  // 制動總力、空氣軔管傳遞與電軔位另下的指令各計一次。
  if(T.vv==='e500'&&!eb&&!G.neut&&G.notch<0){
    const units=T.id==='pp500'?2:1;
    G.electricBrake=Math.min(total*96*units/T.mass,210*units/(T.mass*1.06))*clamp((vk-3)/12,0,1);
  }
  G.airBrake=Math.max(0,total-G.electricBrake);
}
