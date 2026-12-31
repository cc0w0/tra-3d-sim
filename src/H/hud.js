// 提示整合：下一站、距離、停車對標、停車中、待避交會狀態、訊息、停車成績都放在同一條
function hudBar(mx,my,mw,portrait,s,dist){const w=Math.min(mw,portrait?360:330),x=mx-w/2,ti=t=>fmtT(t).slice(0,5),cut=(t,m)=>{if(ctx.measureText(t).width<=m)return t;while(t.length>1&&ctx.measureText(t+'…').width>m)t=t.slice(0,-1);return t+'…';};
  const near=s&&!s.boundary&&!G.doors&&dist<500&&dist>-100,I=G.itl,at=G.doors&&G.atIdx>=0?G.sched.find(e=>e.st.i===G.atIdx):null;let L='',R='',c='#eef2f6',dot=null;
  if(G.doors&&!G.done&&G.dwellEnd<Infinity){dot='#66bb6a';L=(at?at.st.n:'停車中');R=ti(G.dwellEnd)+' 開';
    if(I){const w0=I.ov?(G.ovt?G.ovt.no:at&&at.taihi?at.taihi.no:''):I.W.length?I.W[I.W.length-1].no:'';L+=I.ph===0?(I.ov?'　待避 ':'　等 ')+w0:I.ph<2?'　轉轍器轉換中':I.ph===2?'　定位鎖錠':'　號誌開通';dot=I.ph<3?'#ef5350':'#66bb6a';}else L+='　停車中';}
  // 跨線通過點全程用公里。最後一公里保留到 0.001 km，不顯示停車對標條。
  else if(s?.boundary){L='通過　'+s.st.n;R=(Math.max(0,dist)/1000).toFixed(dist<1000?3:1)+' km';}
  else if(s&&s.st.dep){L='入庫　'+s.st.n;}
  else if(s&&G.shunt){L='出庫　'+s.st.n;R=ti(s.dep)+' 開';}
  else if(s){L=s.st.n+'　'+(s.st.side==='I'?'右側':'左側');R=(s.arr!=null&&!near?ti(s.arr)+'　':'')+(dist<0?'超過 ':'')+(Math.abs(dist)>=1000?(dist/1000).toFixed(1)+' km':Math.abs(dist).toFixed(near&&Math.abs(dist)<50?1:0)+' m');if(near&&dist<0)c='#ff8a80';}
  let a='',b='',ac='#fff';const p=G.panel,m=G.msgs[G.msgs.length-1];
  if(p&&(p.t>2||!m)){a=p.title.replace(/^.*站　/,'');ac='#f5b400';b=p.lines.map(l=>l[0]==='停車誤差'||l[0]==='到站時間'?l[1]:l[0]+(l[2]<0?' '+l[2]:'')).join('　')+'　合計 '+(p.total>=0?'+':'')+p.total;}
  else if(m){a=m.text;b=m.sub;ac=m.color;}
  const h1=24,two=a&&b;ctx.font=fnt(12.5,800);const one=two&&(()=>{const wa=ctx.measureText(a).width;ctx.font=fnt(11.5,600);return wa+ctx.measureText(b).width+30<=w;})();const h2=a?(two&&!one?35:21):0;
  ctx.fillStyle='rgba(8,14,24,.38)';rrect(x,my,w,h1+h2,8);ctx.fill();ctx.textBaseline='middle';
  let lx=x+10;if(dot){ctx.fillStyle=dot;ctx.beginPath();ctx.arc(lx+4,my+h1/2,4,0,7);ctx.fill();lx+=13;}
  ctx.textAlign='right';ctx.font=fnt(13.5,800);ctx.fillStyle=c;htx(R,x+w-10,my+h1/2+.5);const rw=ctx.measureText(R).width;ctx.textAlign='left';ctx.font=fnt(12.5,700);ctx.fillStyle='#eef2f6';htx(cut(L,x+w-10-rw-8-lx),lx,my+h1/2+.5);
  if(near){const f=clamp(1-Math.sqrt(Math.max(0,dist)/500),0,1);ctx.fillStyle='#2a3340';ctx.fillRect(x+8,my+h1-3,w-16,2.5);ctx.fillStyle=dist<0?'#e53935':dist<=.25?'#66bb6a':'#f5b400';ctx.fillRect(x+8,my+h1-3,(w-16)*f,2.5);}
  if(a){const y=my+h1+(one||!b?10:9.5);ctx.font=fnt(12.5,800);ctx.fillStyle=ac;if(one){const wa=ctx.measureText(a).width;htx(a,x+10,y);ctx.font=fnt(11.5,600);ctx.fillStyle='#c8d4e2';htx(b,x+10+wa+9,y+.5);}else{htx(cut(a,w-20),x+10,y);if(b){ctx.font=fnt(11.5,600);ctx.fillStyle='#c8d4e2';htx(cut(b,w-20),x+10,y+15.5);}}}
  return h1+h2;}
// 車外視角：左下只留一條小的（速度、段位、速限）
function hudMini(x,y,kmh){const nl=G.T.air?(G.notch>0?'P'+G.notch:G.notch===0?'運轉':G.notch===-9?'緊急':'常'+(-G.notch)):notchLabel(G.notch),bg=G.notch>0?'#1e5fa8':G.notch===0?'#3a4553':G.notch===-9?'#c62828':'#b5541c';ctx.fillStyle='rgba(8,11,16,0.66)';rrect(x,y,208,30,8);ctx.fill();ctx.textBaseline='middle';
  ctx.fillStyle=bg;rrect(x+4,y+4,64,22,6);ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font=fnt(13,900);ctx.fillText(nl,x+36,y+15.5,60);x+=20;ctx.textAlign='right';ctx.font=fnt(17,900);ctx.fillStyle=G.over?'#ff8a80':'#fff';ctx.fillText(String(Math.round(kmh)),x+90,y+15.5);ctx.textAlign='left';ctx.font=fnt(10.5,600);ctx.fillStyle='#9fb0c2';ctx.fillText('km/h',x+94,y+17);
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+142,y+15,11,0,7);ctx.fill();ctx.strokeStyle='#d32f2f';ctx.lineWidth=2.6;ctx.stroke();ctx.fillStyle='#111';ctx.textAlign='center';ctx.font=fnt(9.5,900);ctx.fillText(String(G.lim),x+142,y+15.5);const g=G.grade*1000;ctx.fillStyle='#c8d4e2';ctx.font=fnt(10.5,700);ctx.fillText(Math.abs(g)<.5?'平':(g>0?'↑':'↓')+Math.abs(g).toFixed(0)+'‰',x+171,y+15.5);}
