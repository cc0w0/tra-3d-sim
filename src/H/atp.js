// 全車型一般速限監控。依使用者指定，共用 3231 次報告 PDF 頁 40 的 EMU800 規則。
// 同一次作動由常用升為緊急不重複扣分。解除沿用模擬器原有回差。
function superviseATP(kmh,lim){
  const reverse=G.v<0&&G.dir<0&&kmh>15;
  const service=atpOverspeed(kmh,lim);
  const emergency=kmh-lim>=5-1e-8||reverse;
  if(!G.atp)G.atpEmergency=false;
  if(service||reverse){
    const start=!G.atp;
    const upgrade=emergency&&!G.atpEmergency;
    if(start){G.atp=true;G.atpN++;G.score-=20}
    if(emergency)G.atpEmergency=true;
    if(start||upgrade){
      const reason=reverse?'後退超過 15 km/h':'超速 '+kmh.toFixed(1)+' km/h（限 '+lim+'）';
      msg(G.atpEmergency?'ATP 緊急緊軔':'ATP 常用緊軔',reason+(start?'　−20':''),G.atpEmergency?'#ff5545':'#ffb74d',3.5);
    }
  }
  if(G.atp&&!service&&!reverse&&(G.v<0?kmh<12:kmh<lim-3)){
    G.atp=false;G.atpEmergency=false;
    msg('ATP 制動解除','已降至速限以下，可重新加速','#9be7a1',2.5);
  }
  atpAudio.update(kmh,lim);
}

// 螢幕的黃底數字為目標值，當前允許速度紅線只讀實際制動判定的 G.lim。
// 採 2,000 m 顯示範圍。選擇順序是遊戲推定，不改動號誌、路線速限或電門。
function atpTarget(){
  if(G.shunt||depOn()||G.dir<=0||G.v<0)return null;
  let target=null;
  const take=(v,d)=>{
    if(d>=0&&d<=2000&&Number.isFinite(v)&&(!target||d<target.d||d===target.d&&v<target.v))
      target={v,d};
  };
  const stop=nextCall();
  if(stop&&!stop.st.dep&&!G.doors)take(0,stop.st.pos-soAt(stop.st)-G.pos);
  if(G.sg?.wait)take(0,G.sg.wait.e);
  if(blkOn()&&G.sigAhead&&G.sigAhead!=='G')take(ASP_V[G.sigAhead],G.sigDist);
  const a=limArr(G.T),end=Math.min(NS,segOfZ(G.pos+2000)+1);
  for(let i=segOfZ(G.pos)+1;i<end;i++){
    const v=Math.min(a[i],G.T.max);
    if(v<a[i-1]&&v<G.lim){take(v,i*SEG-G.pos);break}
  }
  return target;
}

// ED801 站名、4119 次停站查詢、3231 次圖 1.9-2。所有線與字均由遊戲自繪。
function drawAtpPanel(w,h){
  const v=Math.abs(G.v)*3.6,lim=G.lim,target=atpTarget();
  const over=atpOverspeed(v,lim),eb=G.ebOn||G.notch===-9;
  const white='#f2f5f8',black='#101725',yellow='#f5df48',pink='#d693db';
  const q=Math.min(w/640,h/480);
  ctx.save();
  try{
    ctx.fillStyle='#151e2a';ctx.fillRect(0,0,w,h);
    ctx.translate((w-640*q)/2,(h-480*q)/2);ctx.scale(q,q);
    const text=(s,x,y,size=17,color=white,max=118,align='center')=>c8t(s,x,y,size,align,color,max,700);
    const d=new Date(),z=n=>String(n).padStart(2,'0');
    text(d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate()),65,22,16);
    text(fmtT(G.clock),65,46,16);
    text('ATP模式',192,24,20);
    text(G.shunt?'調車':v<.1?'待機':'完全監控',192,59,20);
    if(over||G.atp||eb){
      const label=eb?'緊急緊軔':G.atp?'常用緊軔':'超速告警';
      c8b(12,72,113,31,eb?'#cb3430':'#ffb531');
      text(label,68,88,19,eb?white:black,108);
    }
    // 速度盤 0～180。白弧全長，綠弧與白針表示車速，紅線始終在當前允許速度。
    const cx=150,cy=259,r=131;
    const angle=n=>Math.PI*(.75+1.5*clamp(n/180,0,1));
    const arc=(speed,col)=>{
      ctx.beginPath();ctx.arc(cx,cy,r-14,angle(0),angle(speed));
      ctx.lineCap='butt';ctx.strokeStyle=col;ctx.lineWidth=28;ctx.stroke();
    };
    const line=(a,inner,outer,color,width)=>{
      ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*inner,cy+Math.sin(a)*inner);
      ctx.lineTo(cx+Math.cos(a)*outer,cy+Math.sin(a)*outer);
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    };
    arc(180,white);
    if(v>0)arc(v,'#31975a');
    for(let n=0;n<=180;n+=10){
      const a=angle(n),major=n%30===0;
      line(a,major?89:97,103,white,major?3:1.5);
      if(major)text(n,cx+Math.cos(a)*72,cy+Math.sin(a)*72,18,white,40);
    }
    line(angle(v),30,103,white,4);
    if(Number.isFinite(lim)&&lim>=0&&lim<=180)line(angle(lim),102,132,'#dc2427',5);
    ctx.fillStyle=white;ctx.beginPath();ctx.arc(cx,cy,38,0,2*Math.PI);ctx.fill();
    text(String(Math.round(v)).padStart(3,'0'),cx,cy-4,31,black,69);
    text('km/h',cx,cy+18,11,black);
    const {j,st,nx,current}=displayCalls();
    const last=G.sched[G.sched.length-1]?.st;
    const names=j>=0?st.slice(j+1,j+10).filter(n=>!last?.dep||n!==last.n):
      G.sched.slice(Math.max(0,G.k)).filter(e=>!e.boundary&&!e.st.dep).slice(0,9).map(e=>e.st.n);
    const next=names[0]||(!nx?.st.dep&&nx?.st.n!==current&&nx?.st.n);
    if(next){
      c8b(100,352,100,40,pink);
      text(next,cx,372,23,black,95);
    }
    // 目標速度在上，黃底距離讀值沿 0～2000 m 刻度下降。
    if(target){
      const y=408-272*target.d/2000;
      c8b(297,95,49,27,yellow);
      text(Math.round(target.v),321,109,18,black,45);
      text('m',340,129,12);
      c8b(315,136,13,272,'#464e58',white,1);
      c8b(315,y,13,408-y,white);
      for(const [n,ty] of [[2000,136],[1000,272],[0,408]])
        if(Math.abs(ty-y)>18)text(n,310,ty,12,white,31,'right');
      c8b(295,y-11,53,22,yellow);
      text(Math.round(target.d),321,y,17,black,50);
    }
    // 右半部保留實拍的停站查詢。不要再顯示額外的速限或下一站距離數字。
    if(names.length){
      text('停站查詢',609,202,17,white,98,'right');
      names.forEach((n,i)=>{
        const x=365+(i%3)*84,y=221+Math.floor(i/3)*59;
        c8b(x,y,80,54,i?'#c184ca':pink);
        text(n,x+40,y+27,21,black,74);
      });
    }
    const keys=[String(G.cfg.svc||'----'),'模式','測試','查詢','資料','','',''];
    keys.forEach((s,i)=>{
      const x=i*75+(i>4?40:0);
      c8b(x,431,73,49,!i?white:i===3?'#d5d448':'#4289d3');
      if(s)text(s,x+37,456,19,!i||i===3?black:white,68);
    });
  }finally{ctx.restore()}
}

// 手機直式與其餘儀表位置。各車的 3D 螢幕直接呼叫同一繪製函式。
function drawATP(x,y,w,h){
  ctx.save();
  try{ctx.translate(x,y);drawAtpPanel(w,h)}finally{ctx.restore()}
}
