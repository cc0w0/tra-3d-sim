// EMU3000 的速度把手。423 次紀錄有零速位，0 至 5 的操作沿用上游設定。
// 最高刻度依本版遊戲規則暫採 140。手把行程、牽引力百分比及軔位共用 controller.js。
function speed30(){
  return G?.scMode&&(G.T.comp||G.T.id)==='express';
}
function step30(d){
  if(!d)return;
  if(G.notch<=0&&!G.scOn){
    if(d>0)setNotch(0,true);
    else if(G.notch===0)setNotch(-1);
    return;
  }
  if(G.notch===0&&d<0){setNotch(0);return}
  let target=clamp(G.notch+d,0,NP(G.T));
  if(target<5)target=d>0?5:0;
  setNotch(target,target===0);
}
