// EMU700 駕駛室（依實車照片）：折角黑色操縱台；左上兩顆白面圓錶｜藍色鍵盤機｜中央兩面斜向顯示器（ATP、TCMS）｜右側斜面板：小型液晶速度表＋紅黃綠圓鈕、藍色滑塊｜黃銅色主控制器握把｜蛇管燈
function cabShell(vw,vh,portrait,wall,trim,wb,Lw,Rw,top,rr,lt,desk){const sh=c=>'rgb('+hex(c).map(v=>v*lt|0).join(',')+')';
  ctx.fillStyle=sh(wall);ctx.beginPath();ctx.rect(0,0,vw,vh);ctx.moveTo(Lw+rr,top);ctx.lineTo(vw-Rw-rr,top);ctx.quadraticCurveTo(vw-Rw,top,vw-Rw,top+rr);ctx.lineTo(vw-Rw*.8,wb);ctx.lineTo(Lw*.8,wb);ctx.lineTo(Lw,top+rr);ctx.quadraticCurveTo(Lw,top,Lw+rr,top);ctx.closePath();ctx.fill('evenodd');
  ctx.lineWidth=Math.max(3,vh*.011);ctx.strokeStyle=sh(trim);ctx.beginPath();ctx.moveTo(Lw*.8,wb);ctx.lineTo(Lw,top+rr);ctx.quadraticCurveTo(Lw,top,Lw+rr,top);ctx.lineTo(vw-Rw-rr,top);ctx.quadraticCurveTo(vw-Rw,top,vw-Rw,top+rr);ctx.lineTo(vw-Rw*.8,wb);ctx.stroke();
  ctx.fillStyle=sh(desk);ctx.fillRect(0,wb,vw,vh-wb);return sh;}
function cabDot(x,y,r,c,on){ctx.fillStyle='#0b0c0d';ctx.beginPath();ctx.arc(x,y,r*1.28,0,6.283);ctx.fill();const v=hex(c).map(q=>on?Math.min(255,q*1.15+25):q*.55|0);ctx.fillStyle='rgb('+v.map(q=>q|0).join(',')+')';ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill();ctx.fillStyle='rgba(255,255,255,'+(on?.55:.18)+')';ctx.beginPath();ctx.arc(x-r*.28,y-r*.3,r*.3,0,6.283);ctx.fill();}
function cabNotch(){return G.T.air?(G.notch>0?'P'+G.notch:G.notch===0?'運轉':G.notch===-9?'緊急':'常'+(-G.notch)):notchLabel(G.notch);}
function drawEmu700Cab(vw,vh,portrait){const lt=Math.max(.42,Math.min(1,LIGHT+.25)),wb=vh*(portrait?.94:.6),sh=cabShell(vw,vh,portrait,'#d9dbd6','#6d7377',wb,vw*(portrait?.045:.06),vw*(portrait?.03:.03),vh*.06,vh*.05,lt,'#1b1d20');
  ctx.fillStyle='rgba(18,22,28,.5)';ctx.fillRect(vw*.09,vh*.06,vw*.3,vh*.05);
  ctx.strokeStyle='rgba(20,20,20,.85)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(vw*.33,wb-2);ctx.lineTo(vw*.52,wb-vh*.05);ctx.stroke();
  if(portrait||!G)return;const dh=vh-wb,X1=vw-126;
  // 折角台面：中央凹、兩側往前包
  ctx.fillStyle=sh('#2a2d31');ctx.beginPath();ctx.moveTo(0,wb-dh*.1);ctx.lineTo(vw*.2,wb-dh*.1);ctx.lineTo(vw*.235,wb);ctx.lineTo(X1*.735,wb);ctx.lineTo(X1*.77,wb-dh*.12);ctx.lineTo(vw,wb-dh*.12);ctx.lineTo(vw,wb+dh*.02);ctx.lineTo(X1*.785,wb+dh*.02);ctx.lineTo(X1*.745,wb+dh*.12);ctx.lineTo(vw*.225,wb+dh*.12);ctx.lineTo(vw*.19,wb+dh*.02);ctx.lineTo(0,wb+dh*.02);ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.1)';ctx.fillRect(vw*.235,wb,X1*.5,2);
  // 左上：兩顆白面圓錶
  const gr=Math.min(dh*.17,vw*.042);cabGauge(vw*.05,wb+dh*.2,gr,G.mr||0,12,'MR','#c62828',G.air?G.air.bp[0]:5,'#f4f3ee');cabGauge(vw*.142,wb+dh*.2,gr,G.bcAvg||0,6,'BC','#c62828',null,'#f4f3ee');
  // 藍色鍵盤機
  {const x=vw*.02,y=wb+dh*.47,w=vw*.155,h=dh*.4;ctx.fillStyle=sh('#2d5f9e');rrect(x,y,w,h,5);ctx.fill();ctx.fillStyle=sh('#b9c6a5');ctx.fillRect(x+w*.07,y+h*.1,w*.5,h*.24);ctx.fillStyle='#22301c';ctx.font=fnt(h*.15,700);ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(String((G.cfg&&G.cfg.svc)||'----'),x+w*.1,y+h*.23);cabButtons(x+w*.07,y+h*.42,5,3,w*.12,h*.13,w*.045,['#e7e8e5','#e7e8e5','#e7e8e5','#c9ccc9','#d8b64a'].map(sh));for(let i=0;i<3;i++)cabDot(x+w*.68+i*w*.115,y+h*.22,h*.05,['#e53935','#fdd835','#43a047'][i],i===2?!G.doors:i===0?G.ebOn:G.notch<0);}
  // 中央兩面斜向顯示器
  const sx=vw*.245,sw=(X1*.735-sx-10)/2,sy=wb+dh*.13,hh=dh*.66;ctx.fillStyle='#08090a';rrect(sx-6,sy-6,sw+10,hh+12,5);ctx.fill();drawATP(sx,sy,sw-2,hh,Math.abs(G.v)*3.6,false);
  {const x=sx+sw+8,w=sw-2,y=sy,h=hh;ctx.fillStyle='#08090a';rrect(x-4,y-6,w+10,h+12,5);ctx.fill();ctx.fillStyle='#123a66';ctx.fillRect(x,y,w,h);const f=h*.075;ctx.fillStyle='#e9f1fa';ctx.font=fnt(f,700);ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText('TCMS　運轉狀態',x+f*.6,y+f);ctx.textAlign='right';ctx.fillText(fmtT(G.clock),x+w-f*.6,y+f);ctx.fillStyle='#0b2747';ctx.fillRect(x+4,y+f*1.9,w-8,h*.27);
   // 極窄視窗載入 3D 時，固定邊距可能比整個 TCMS 還寬。
   const n=G.T.cars,pad=Math.min(10,w*.1),cw=(w-2*pad)/n,gap=Math.min(3,cw*.25);
   for(let i=0;cw>0&&i<n;i++){
     const left=x+pad+i*cw;
     ctx.fillStyle=G.doors?'#d64545':'#8fd0a0';
     rrect(left,y+f*2.3,cw-gap,h*.13,2);ctx.fill();
     ctx.fillStyle='#0c1c10';ctx.font=fnt(Math.min(cw*.45,f*.8),800);ctx.textAlign='center';
     ctx.fillText(i+1,left+cw/2-gap/3,y+f*2.3+h*.068);
   }
   const row=(t,v,i,c)=>{const yy=y+h*.46+i*f*1.35;ctx.textAlign='left';ctx.fillStyle='#a9c3e0';ctx.font=fnt(f*.9,600);ctx.fillText(t,x+f*.6,yy);ctx.textAlign='right';ctx.fillStyle=c||'#fff';ctx.font=fnt(f*.95,800);ctx.fillText(v,x+w-f*.6,yy);};
   row('段位',cabNotch(),0,G.notch>0?'#8fd0ff':G.notch<0?'#ffb27a':'#fff');row('速限',G.lim+' km/h',1);row('電車線',(G.kv||0).toFixed(1)+' kV',2);row('電流',Math.round(G.amp||0)+' A',3);row('車門',G.doors?'開':'全閉',4,G.doors?'#ff8a80':'#9be7a1');}
  // 右側斜面板：小液晶速度＋圓鈕＋藍色滑塊
  {const x=X1*.79,w=X1*.21-4,y=wb+dh*.05,h=dh*.86;ctx.fillStyle=sh('#111315');ctx.beginPath();ctx.moveTo(x,y+h*.04);ctx.lineTo(x+w,y-h*.04);ctx.lineTo(x+w,y+h);ctx.lineTo(x-w*.05,y+h);ctx.closePath();ctx.fill();
   ctx.fillStyle='#9fb38a';ctx.fillRect(x+w*.08,y+h*.08,w*.42,h*.16);ctx.fillStyle='#17210f';ctx.font=fnt(h*.12,800);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(Math.floor(Math.abs(G.v)*3.6),x+w*.29,y+h*.165);const r=Math.min(w*.065,h*.05);[['#e53935',G.ebOn],['#fdd835',G.lights>0],['#43a047',!G.doors]].forEach((b,i)=>cabDot(x+w*(.6+i*.15),y+h*.16,r,b[0],b[1]));
   for(let i=0;i<8;i++)cabDot(x+w*(.12+(i%4)*.15),y+h*(.36+(i>>2)*.13),r*.8,['#cfd3d6','#43a047','#fdd835','#e53935'][i%4],i===1?!G.doors:i===3?G.atp:false);
   ctx.fillStyle=sh('#2d5f9e');rrect(x+w*.06,y+h*.62,w*.36,h*.24,4);ctx.fill();for(let i=0;i<3;i++){ctx.fillStyle='#10233c';ctx.fillRect(x+w*(.12+i*.1),y+h*.66,3,h*.16);ctx.fillStyle='#e9ecee';ctx.fillRect(x+w*(.12+i*.1)-4,y+h*(.69+((i*37)%3)*.03),11,h*.03);}
   // 主控制器（黃銅色握把：前推制動、後拉動力）
   const hx=x+w*.74,hy=y+h*.72,t=clamp(G.notch/8,-1,1);ctx.fillStyle='#050506';rrect(hx-w*.05,hy-h*.26,w*.1,h*.5,4);ctx.fill();ctx.strokeStyle='#8f959a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hx,hy+t*h*.18);ctx.stroke();const gg=ctx.createLinearGradient(hx-w*.13,0,hx+w*.13,0);gg.addColorStop(0,sh('#8a6a2c'));gg.addColorStop(.45,sh('#e2c272'));gg.addColorStop(1,sh('#7a5c24'));ctx.fillStyle=gg;rrect(hx-w*.14,hy+t*h*.18-h*.05,w*.28,h*.1,h*.04);ctx.fill();}
  // 蛇管燈
  ctx.strokeStyle=sh('#3a3e43');ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(vw*.205,wb-dh*.08);ctx.quadraticCurveTo(vw*.2,wb-dh*.5,vw*.235,wb-dh*.45);ctx.stroke();ctx.fillStyle=sh('#222528');ctx.beginPath();ctx.ellipse(vw*.243,wb-dh*.42,9,6,.7,0,6.283);ctx.fill();ctx.textAlign='center';ctx.textBaseline='middle';}
// DR3100／DR1000 柴油客車駕駛室（依實車照片）：白牆、窗下斜面黑色儀表板（兩顆白面錶、撥動開關、藍／橘指示燈）、右側大型 ATP 螢幕、灰藍色方箱上黃銅主控制器與軔機握把、電話筒、紫色格紋座椅
function drawDrCab(vw,vh,portrait){const lt=Math.max(.42,Math.min(1,LIGHT+.25)),wb=vh*(portrait?.94:.6),sh=cabShell(vw,vh,portrait,'#e4e4df','#2b2d2f',wb,vw*(portrait?.045:.075),vw*(portrait?.12:.17),vh*.085,vh*.035,lt,'#8894a0');
  // 右側貫通門邊柱
  ctx.fillStyle=sh('#d3d3cd');ctx.fillRect(vw*(portrait?.89:.84),0,vw*.018,wb);ctx.fillStyle='rgba(18,22,28,.5)';ctx.fillRect(vw*.1,vh*.085,vw*.28,vh*.045);ctx.strokeStyle='rgba(20,20,20,.85)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(vw*.42,vh*.09);ctx.lineTo(vw*.3,vh*.3);ctx.stroke();
  if(portrait||!G)return;const dh=vh-wb,X1=vw-126;
  // 斜面黑色儀表板
  ctx.fillStyle=sh('#1a1b1d');ctx.beginPath();ctx.moveTo(vw*.02,wb-dh*.03);ctx.lineTo(X1*.66,wb-dh*.03);ctx.lineTo(X1*.68,wb+dh*.46);ctx.lineTo(0,wb+dh*.46);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(255,255,255,.1)';ctx.fillRect(vw*.02,wb-dh*.03,X1*.64,2);
  const gr=Math.min(dh*.18,vw*.047),gy=wb+dh*.2;cabGauge(X1*.075,gy,gr,G.mr||0,12,'MR/BP','#c62828',G.air?G.air.bp[0]:5,'#f4f3ee');cabGauge(X1*.185,gy,gr,G.bcAvg||0,6,'BC','#c62828',null,'#f4f3ee');cabGauge(X1*.31,gy,gr*1.12,Math.abs(G.v)*3.6,120,'km/h','#111',null,'#f4f3ee');
  const r=Math.min(dh*.036,8);[['#2f7de0',G.doors],['#ff9800',G.notch<0],['#e53935',G.ebOn||G.atp],['#43a047',!G.doors],['#2f7de0',G.lights>0],['#ff9800',G.notch>0]].forEach((b,i)=>cabDot(X1*(.405+(i%6)*.042),wb+dh*.08,r,b[0],b[1]));
  for(let i=0;i<7;i++){const x=X1*(.4+i*.037),y=wb+dh*.24;ctx.fillStyle='#d9dbdc';ctx.beginPath();ctx.arc(x,y,r*.95,0,6.283);ctx.fill();ctx.strokeStyle='#a9adb0';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+(i%3?-1:1)*dh*.055);ctx.stroke();ctx.fillStyle='#f0f0ec';ctx.fillRect(x-r*1.1,y+dh*.075,r*2.2,dh*.03);}
  ctx.fillStyle='#0b0c0d';rrect(X1*.4,wb+dh*.36,X1*.24,dh*.075,3);ctx.fill();ctx.fillStyle='#ffb74d';ctx.font=fnt(dh*.052,700);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('段位 '+cabNotch()+'　引擎 '+(G.rpm?Math.round(G.rpm)+' rpm':'運轉')+'　速限 '+G.lim,X1*.52,wb+dh*.4);
  // 灰藍方箱：主控制器與軔機握把
  const by=wb+dh*.5;ctx.fillStyle=sh('#74818f');ctx.beginPath();ctx.moveTo(0,by);ctx.lineTo(X1*.66,by);ctx.lineTo(X1*.68,vh);ctx.lineTo(0,vh);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(0,by,X1*.66,2);
  const hd=(x,lab,ang,c1,c2)=>{const y=by+dh*.27,R=dh*.13;ctx.fillStyle=sh('#59646f');ctx.beginPath();ctx.ellipse(x,y,R*1.3,R*.8,0,0,6.283);ctx.fill();ctx.fillStyle=sh('#c9a95a');ctx.beginPath();ctx.ellipse(x,y-R*.1,R*.95,R*.58,0,0,6.283);ctx.fill();ctx.save();ctx.translate(x,y-R*.2);ctx.rotate(ang);const g=ctx.createLinearGradient(0,-6,0,8);g.addColorStop(0,sh(c1));g.addColorStop(1,sh(c2));ctx.fillStyle=g;rrect(-R*.25,-R*.18,R*1.9,R*.36,R*.15);ctx.fill();ctx.fillStyle='#101112';ctx.beginPath();ctx.arc(R*1.62,0,R*.28,0,6.283);ctx.fill();ctx.restore();ctx.fillStyle='#f2f3f1';ctx.font=fnt(dh*.05,700);ctx.fillText(lab,x,by+dh*.445);};
  hd(X1*.13,'主控制器',-2.2+clamp(G.notch,0,8)*.24,'#f0d68c','#8a6a2c');hd(X1*.44,'軔機',-.7+clamp(-G.notch,0,9)*.2,'#f0d68c','#8a6a2c');
  {const x=X1*.285,y=by+dh*.25,rv=G.dir>0?-.5:G.dir<0?.5:0;ctx.fillStyle='#1b1c1e';ctx.beginPath();ctx.arc(x,y,dh*.05,0,6.283);ctx.fill();ctx.save();ctx.translate(x,y);ctx.rotate(rv);ctx.fillStyle='#2b2d30';rrect(-dh*.018,-dh*.12,dh*.036,dh*.13,3);ctx.fill();ctx.restore();ctx.fillStyle='#f2f3f1';ctx.font=fnt(dh*.045,700);ctx.fillText('後　中　前',x,by+dh*.09);}
  // 右側大型 ATP 螢幕
  {const x=X1*.7,w=X1*.3-8,y=wb-dh*.12,h=dh*.78;ctx.fillStyle=sh('#26282b');rrect(x-10,y-10,w+20,h+20,6);ctx.fill();drawATP(x,y,w,h,Math.abs(G.v)*3.6,false);}
  // 電話筒
  ctx.fillStyle=sh('#17181a');rrect(vw*.012,wb-dh*.55,vw*.03,dh*.34,6);ctx.fill();ctx.fillStyle=sh('#2a2c2f');rrect(vw*.008,wb-dh*.57,vw*.038,dh*.08,5);ctx.fill();rrect(vw*.008,wb-dh*.27,vw*.038,dh*.08,5);ctx.fill();ctx.strokeStyle='#222';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<=18;i++){const y=wb-dh*.18+i*dh*.012,x=vw*.027+Math.sin(i*1.7)*4;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();ctx.textAlign='center';ctx.textBaseline='middle';}
