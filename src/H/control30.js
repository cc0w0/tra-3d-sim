// EMU3000 的速度把手。423 次紀錄有零速位，0 至 5 的操作沿用上游設定。
// 最高刻度 150，依開箱影片 2:46 的實車刻度盤。手把行程、牽引力百分比及軔位共用 controller.js。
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
  // 0、5、10、20…，每按一次一擋
  let target=G.notch<=0?5:G.notch<10?(d>0?10:0):G.notch<=10&&d<0?5:clamp(G.notch+Math.sign(d)*10,0,NP(G.T));
  setNotch(target,target===0);
}
// 刻度盤上的位置，以 10 km/h 的間距為 10。從 2:46 的畫面量：140 到 150 隔兩格，零速在 10 之前約 22，OFF 再往前。
function mc30(v){
  return v<0?-40:v===0?-12:v>140?140+(v-140)*2:v;
}
