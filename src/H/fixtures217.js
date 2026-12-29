// 217 次逆行看到的現場外觀，與 S、N 的行車號誌表分離。
// o 從 S 股量。背板與燈罩以同一組局部座標建模，沒有反向複製的燈面。
function signTag217(t,s,o,y,text,vertical=false){
  const dark=[.045,.05,.045],white=[.86,.84,.76];
  if(text==='空'){
    const w=vertical?.29:.42,h=vertical?.6:.41;
    lbox(t,'col',s-.04,s,o-w/2,o+w/2,y-h/2,y+h/2,dark);
    lbox(t,'col',s-.05,s-.04,o-w/2+.019,o+w/2-.019,y-h/2+.02,y+h/2-.02,white);
    return;
  }
  const rows=text.split('/'),[name,id,km]=text.split(' ');
  const tall=vertical&&id;
  observedPanel(t,s,o,y,tall?.4:.46,tall?1.02:.46,'signal'+text,(c,w,h)=>{
    c.fillStyle='#171914';c.fillRect(0,0,w,h);
    c.fillStyle='#ecece0';c.fillRect(3,3,w-6,h-6);
    if(tall){
      const chars=[...name,id],step=h*.78/chars.length;
      chars.forEach((v,i)=>tx_(c,v,w/2,h*.07+(i+.5)*step,step*.82,'#24211e',700));
      if(km)tx_(c,km,w/2,h*.91,w*.21,'#24211e',650);
    }else{
      if(rows.length===2){c.fillStyle='#161614';c.fillRect(w*.16,h*.49,w*.68,2)}
      rows.forEach((v,i)=>{if(v)tx_(c,v,w/2,h*(i+.5)/rows.length,h*.68/rows.length,'#22211e',700)});
    }
  },false);
}

// 黑桿頂套銀管，用兩道夾具夾住一塊上寬下窄的黑色方板，板子朝軌道側伸出。
// 0:26:37 右、0:27:40 右、0:28:06.9 左右、0:28:16 左右。看不到板面有字，用途未確認。
function board217(t,s,o){
  const pole=LF(t,s,o),q=pole[3],inner=-Math.sign(o);
  const at=(x,y,z)=>[pole[0]+q.nx*x+q.dx*z,y,pole[2]+q.nz*x+q.dz*z];
  const black=[.05,.055,.058],silver=[.74,.75,.74],base=GY,b=bl('col',pole[0],pole[2]);
  cylz('col',pole[0],pole[2],base-.3,base+2.32,.06,.06,black,8);
  cylz('col',pole[0],pole[2],base+2.27,base+2.87,.075,.075,silver,8);
  const a=inner*-.1,top=inner*.5,low=inner*.43,y0=base+2.33,y1=base+2.84,uv=[0,0,1,0,1,1,0,1];
  for(const [z,n] of [[.085,1],[.055,-1]]){
    const c=[at(a,y0,z),at(low,y0,z),at(top,y1,z),at(a,y1,z)];
    quad(b,...c,uv,[q.dx*n,0,q.dz*n],black);
  }
  for(const y of [base+2.45,base+2.73])bar('col',at(inner*-.11,y,-.02),at(inner*.11,y,-.02),.045,silver);
}

// 站場股間的小型號誌，照 217 次 4K 分型。都是景物，不接行車控制。
// 低單＝貼地圓筒單燈；方單＝方箱單燈，小牌「ATS」（紅框）或「ATS舊」（褪色）；座單＝方箱單燈放在貼地箱上；
// 地三／地三綠／地三紅＝直立三燈箱；地背＝直箱背面；方背＝短柱上的方箱背面。
function low217(t,s,o,kind,tag){
  // 立在石碴面上，柱腳和箱底往下延伸到地面，路肩較低處也不會懸空。
  const pole=LF(t,s,o),q=pole[3],base=Math.max(GY,q.h-.3),b=bl('col',pole[0],pole[2]),uv=[0,0,1,0,1,1,0,1];
  const P=(x,y,z)=>[pole[0]+q.nx*x+q.dx*z,base+y,pole[2]+q.nz*x+q.dz*z];
  const iron=[.15,.14,.125],dark=[.07,.072,.07],ink=[.012,.014,.015],pale=[.62,.62,.58];
  const both=(A,B,C,D,N,c,c2=c)=>{quad(b,A,B,C,D,uv,N,c);quad(b,A,D,C,B,uv,N.map(v=>-v),c2)};
  const box217=(x,y0,y1,z0,z1,w,c)=>lbox(t,'col',s+z0,s+z1,o+x-w/2,o+x+w/2,y0<0?GY-.1:base+y0,base+y1,c);
  const face=(x,y,z,r,c)=>{for(let i=0;i<12;i+=2){
    const v=k=>P(x+Math.cos(k*Math.PI/6)*r,y+Math.sin(k*Math.PI/6)*r,z);
    both(P(x,y,z),v(i),v(i+1),v(i+2),[-q.dx,0,-q.dz],c)}};
  // 遮簷朝逆行司機（-S）伸出，span 是罩住的角度。
  const hood=(x,y,z,r,len,span,c)=>{const n=10;for(let i=0;i<n;i++){
    const f=k=>Math.PI/2+(k/n-.5)*span,e=(k,l)=>P(x+Math.cos(f(k))*r,y+Math.sin(f(k))*r,z-l),m=f(i+.5);
    both(e(i,0),e(i+1,0),e(i+1,len),e(i,len),[Math.cos(m)*q.nx,Math.sin(m),Math.cos(m)*q.nz],c,ink)}};
  const lamp=(x,y,z,r,len,span,lit)=>{hood(x,y,z,r,len,span,iron);face(x,y,z-.006,r*.96,ink);if(lit)face(x,y,z-.02,r*.72,lit)};
  const square=(y,z=0)=>{box217(0,y-.17,y+.17,z,z+.26,.34,iron);lamp(0,y-.01,z,.14,.17,Math.PI*1.25)};
  if(kind==='低單'){
    cylz('col',pole[0],pole[2],GY-.1,base+.24,.075,.055,iron,8);
    lamp(0,.36,-.02,.15,.24,Math.PI*2);
    face(0,.36,.0,.15,iron);
  }else if(kind==='細單'){
    // 外型同開車燈，但服務哪一股未確認，不亮。
    cylz('col',pole[0],pole[2],GY-.1,base+2.05,.045,.04,dark,8);lamp(0,2.18,-.02,.15,.24,Math.PI*2);face(0,2.18,0,.15,iron);
  }else if(kind==='方單'){
    cylz('col',pole[0],pole[2],GY-.1,base+.93,.05,.05,dark,8);square(1.08,-.06);
    if(tag)observedPanel(t,s-.09,o,.55,.5,.5,'low217'+tag,(c,w,h)=>{
      const old=tag==='ATS舊',faded=tag==='ATS白';c.translate(w/2,h/2);c.rotate(Math.PI/4);
      c.fillStyle=old?'#8d5328':faded?'#a9ada3':'#b21e22';c.fillRect(-w*.35,-h*.35,w*.7,h*.7);
      c.fillStyle=old?'#a8672f':faded?'#c9ccc2':'#e9e4d2';c.fillRect(-w*.29,-h*.29,w*.58,h*.58);
      c.rotate(-Math.PI/4);tx_(c,'ATS',0,0,h*.25,old?'#5a3a22':faded?'#a3a79d':'#1a1816',700);
    },false);
  }else if(kind==='方單背'){
    cylz('col',pole[0],pole[2],GY-.1,base+.93,.05,.05,dark,8);box217(0,.91,1.25,-.08,.18,.34,iron);
    both(P(-.33,.55,.08),P(0,.22,.08),P(.33,.55,.08),P(0,.88,.08),[-q.dx,0,-q.dz],[.16,.09,.055]);
  }else if(kind==='座單'){
    box217(0,-.1,.32,-.18,.2,.46,iron);cylz('col',pole[0],pole[2],base+.3,base+.42,.06,.06,dark,8);square(.57,-.12);
  }else if(kind==='方背'){
    cylz('col',pole[0],pole[2],GY-.1,base+.62,.1,.09,iron,8);box217(-.22,-.1,.5,-.05,.2,.26,dark);box217(0,.6,.96,-.15,.15,.36,[.2,.2,.195]);
    both(P(-.1,.85,-.153),P(.1,.85,-.153),P(.1,.89,-.153),P(-.1,.89,-.153),[-q.dx,0,-q.dz],pale);
  }else if(kind==='柱背'){
    // 0:36:40.45、0:40:32.2：直箱背面立在細柱上，箱頂約 1.9 m，一側露出遮簷。
    const c=tag==='深'?[.075,.075,.085]:tag==='淺'?[.42,.43,.41]:[.2,.21,.215];
    cylz('col',pole[0],pole[2],GY-.1,base+1.12,.06,.05,dark,8);cylz('col',pole[0],pole[2],base+.72,base+.95,.066,.066,pale,8);
    box217(0,1.1,1.88,-.12,.14,.34,c);box217(0,1.88,1.9,-.15,.17,.38,iron);
    both(P(-.1,1.77,-.123),P(.1,1.77,-.123),P(.1,1.82,-.123),P(-.1,1.82,-.123),[-q.dx,0,-q.dz],pale);
    for(const y of [1.66,1.42,1.2]){face(0,y,-.124,.016,ink);box217(.19,y-.02,y+.13,.14,.3,.05,dark)}
  }else if(kind==='夾箱'){
    // 灰色圓短柱用銀夾具夾一只深色方箱，常緊貼在直箱號誌旁。
    cylz('col',pole[0],pole[2],GY-.1,base+.72,.09,.09,[.26,.26,.25],10);box217(0,.18,.62,-.34,-.1,.4,dark);
    for(const y of [.28,.52])box217(0,y,y+.05,-.1,.1,.22,pale);
  }else if(kind==='七孔'){
    // 22:19 左右：圓面板上中間一孔、周圍六孔，都有短遮簷，沒看到亮燈。
    cylz('col',pole[0],pole[2],GY-.1,base+.35,.07,.07,dark,8);face(0,.62,-.02,.33,dark);
    lamp(0,.62,-.03,.065,.1,Math.PI*1.2);
    for(let i=0;i<6;i++)lamp(Math.cos(i*Math.PI/3)*.21,.62+Math.sin(i*Math.PI/3)*.21,-.03,.065,.1,Math.PI*1.2);
  }else if(kind==='地背'){
    box217(0,-.1,.98,-.13,.13,.34,[.2,.2,.19]);box217(0,.98,1.0,-.16,.16,.38,iron);
    // 箱頂白字讀不清楚，只留淡色塊。
    both(P(-.1,.86,-.133),P(.1,.86,-.133),P(.1,.91,-.133),P(-.1,.91,-.133),[-q.dx,0,-q.dz],pale);
    for(const y of [.68,.44,.2])face(0,y,-.134,.018,ink);
  }else{
    box217(0,-.1,.98,-.1,.16,.36,[.17,.17,.165]);box217(0,.98,1.0,-.14,.18,.4,iron);
    for(const [i,y] of [[0,.8],[1,.5],[2,.2]])lamp(0,y,-.105,.115,.16,Math.PI*1.1,
      kind==='地三綠'&&!i?[.05,1.1,.75]:kind==='地三紅'&&i===2?[1.1,.03,.02]:null);
  }
}

// 號誌後方沿軌道排的灰褐色設備箱，斜頂蓋。
function cases217(t,s,o,n){
  // 岔出時末一只箱子會比第一只更靠近軌道。整排等量橫移。
  for(const u of [s+.55,s+(n-1)*1.75+.55])o=sideClear.place(t,gat('S',u),o,.64);
  for(let i=0;i<n;i++){
    const a=s+i*1.75,h=GY+(i%2?1.15:1.28);
    lbox(t,'conc',a-.04,a+1.14,o-.42,o+.42,GY-.3,GY+.08,[.45,.44,.41]);
    lbox(t,'col',a,a+1.1,o-.37,o+.37,GY+.08,h,[.2,.19,.15]);
    lbox(t,'col',a-.05,a+1.15,o-.43,o+.43,h,h+.06,[.13,.1,.08]);
  }
}

// 與同站的待避股交叉核對後修正器材的模型橫距。原觀測表仍保留判讀值。
const lateral217=new Map([
  [504928,-2.92],[505284,8.12],[511802,17.11],[511806,-4.34],[522245,-6.91],
  [531888,-3.22],[531889,-3.27],[539715,-6.91],[540420,-6.18],[540423,-6.16],[557034,-6.06]
]);
function fixture217(t,[s,o,kind,tag]){
  // 景美 07:20 看見五角形背板和短臂，支座在左側線與本線中間。
  if(!brOn&&s===511422&&kind==='高背')kind='五角背';
  if(!brOn&&lateral217.has(s)&&
     (s!==511806||kind==='地三')&&(s!==531888||kind==='夾箱'))o=lateral217.get(s);
  if(kind==='方板')return board217(t,s,o);
  if(/^(低單|方單|座單|方背|地三|地背|夾箱|七孔|細單|柱背)/.test(kind))return low217(t,s,o,kind,tag);
  if(kind.startsWith('箱'))return cases217(t,s,o,+kind.slice(1));
  const q=LF(t,s,o)[3],side=Math.sign(o),back=kind.includes('背'),profile=kind.includes('側');
  const short=kind.startsWith('矮')||kind==='地背'||kind==='單燈'||kind==='紅燈ATS';
  const crossing=['五燈','高柱','五角背','八角背'].includes(kind);
  const striped=kind==='圓背'||kind==='圓側';
  const black=[.061,.067,.069],grey=[.48,.51,.5],silver=[.74,.75,.72],ink=[.016,.021,.023];
  const pole=LF(t,s,o),beam=(a,b,r,c)=>bar('col',a,b,r,c);
  const at=(x,y,z=0)=>[pole[0]+q.nx*x+q.dx*z,y,pole[2]+q.nz*x+q.dz*z];
  const head=short?(kind==='地背'?.34:kind==='單燈'?1.22:1.03):
    striped?4.68:crossing?4.3:kind==='黑背'?2.13:kind==='三燈'?3.3:3.87;
  const arm=striped||crossing;
  // 04:26 北埔月台外。順行正線與待避進路相距約 4.09 m，八角背板靠柱安裝。
  const beipuBack=!brOn&&s===505284&&kind==='八角背';
  const off=arm?-side*(beipuBack?.046:.53):0;
  const base=kind==='圓盤白'&&s>559950&&s<559980?-.13:GY;
  const cap=arm?head+.52:head;
  if(!short)lbox(t,'conc',s-.21,s+.21,o-.2,o+.2,base-.48,base+.17,[.43,.42,.4]);
  const radius=short?.05:striped?.058:.075;
  if(striped){
    for(let i=0;i<5;i++)cylz('col',pole[0],pole[2],base+(cap-base)*i/5,base+(cap-base)*(i+1)/5,radius,radius,i%2?black:silver,8);
  }else cylz('col',pole[0],pole[2],base-.2,cap,radius,radius,short||kind==='黑背'?black:grey,7);
  if(arm){
    for(const y of [head-.45,cap])beam(at(0,y),at(off,y),.064,black);
    beam(at(off,head-.46),at(off,cap),.062,black);
    if(crossing||side<0){
      // 外側踏板與小扶手，36:02.25 左側可見。
      const x=side*(beipuBack?.323:.42);
      beam(at(0,head-.96),at(x,head-.96),.049,silver);
      beam(at(x,head-.96),at(x,head+.07),.029,silver);
      beam(at(x,head+.07),at(0,head+.07),.025,silver);
      beam(at(x,head-.96),at(0,head-1.27),.032,grey);
    }
  }
  // 側視只露罩緣。正面沿 -S，背面沿 +S。圓盤本身不使用發光材質。
  const a=profile?1.44:back?Math.PI:0,c=Math.cos(a),sn=Math.sin(a);
  const p=(x,y,z)=>at(off+c*x+sn*z,head+y,sn*x-c*z);
  function drum(x,y,z,rx,ry,depth,n,color,front=color){
    const v=(i,f)=>p(x+rx*Math.sin(2*Math.PI*i/n),y+ry*Math.cos(2*Math.PI*i/n),z+f);
    const b=bl('col',pole[0],pole[2]),uv=[0,0,1,0,1,1,0,1];
    for(let i=0;i<n;i++){
      const A=v(i,0),B=v(i+1,0),C=v(i+1,depth),D=v(i,depth);
      quad(b,A,D,C,B,uv,null,color);
      // 兩端封蓋，僅在朝外的一面放燈罩與鏡片。
      if(i>0&&i<n-1){
        quad(b,v(0,depth),D,C,C,uv,[sn*q.nx-c*q.dx,0,sn*q.nz-c*q.dz],front);
        quad(b,v(0,0),B,A,A,uv,[-sn*q.nx+c*q.dx,0,-sn*q.nz+c*q.dz],color);
      }
    }
  }
  const five=kind==='五燈'||kind==='五圓',disc=kind.startsWith('圓盤');
  const triple=kind==='三燈'||kind.startsWith('矮三');
  const plate=kind.includes('灰')||kind.includes('角');
  const low3=kind.startsWith('矮三')||kind==='矮灰背';
  const rx=low3?.21:short?.16:triple?.265:arm||disc||five?.40:.31;
  const ry=low3?.47:short?(kind==='單燈'||kind==='紅燈ATS'?.16:.35):triple?.62:rx;
  drum(0,0,low3?-.03:-.08,rx,ry,low3?.05:.18,kind==='五角背'||kind==='五燈'?5:kind==='八角背'?8:low3?14:10,low3&&plate?[.3,.31,.3]:plate?grey:black,low3&&!plate?[.085,.09,.093]:black);
  if(low3&&back){
    // 0:03:22.2 左內：背板後有直長灰箱，箱蓋三個扣件。
    const b=bl('col',pole[0],pole[2]),uv=[0,0,1,0,1,1,0,1],g=[.25,.26,.25];
    const v=(x,y,z)=>p(x*.15,y,z),h=.38,z0=-.03,z1=-.25;
    quad(b,v(-1,-h,z1),v(1,-h,z1),v(1,h,z1),v(-1,h,z1),uv,[-sn*q.nx+c*q.dx,0,-sn*q.nz+c*q.dz],g);
    for(const e of [-1,1])quad(b,v(e,-h,z0),v(e,-h,z1),v(e,h,z1),v(e,h,z0),uv,[(c*q.nx+sn*q.dx)*e,0,(c*q.nz+sn*q.dz)*e],[.2,.21,.2]);
    quad(b,v(-1,h,z0),v(-1,h,z1),v(1,h,z1),v(1,h,z0),uv,[0,1,0],[.34,.35,.34]);
    for(const y of [-.24,0,.24])beam(p(0,y-.025,z1-.012),p(0,y+.025,z1-.012),.03,[.5,.5,.48]);
  }else if(low3){
    // 每燈上半圈的長遮簷。
    const b=bl('col',pole[0],pole[2]),uv=[0,0,1,0,1,1,0,1],r=.145,n=8;
    for(const y of [.28,0,-.28])for(let i=0;i<n;i++){
      const a0=Math.PI*(i/n*1.1-.05),a1=Math.PI*((i+1)/n*1.1-.05),e=(a,z,k)=>p(Math.cos(a)*r,y+Math.sin(a)*r-k,z);
      const A=e(a0,.02,0),B=e(a1,.02,0),C=e(a1,.3,.045),D=e(a0,.3,.045),m=(a0+a1)/2;
      const N=[Math.cos(m)*(c*q.nx+sn*q.dx),Math.sin(m),Math.cos(m)*(c*q.nz+sn*q.dz)];
      quad(b,A,B,C,D,uv,N,[.12,.125,.13]);quad(b,A,D,C,B,uv,N.map(x=>-x),[.03,.032,.034]);
    }
  }
  if((back||profile)&&!low3){
    beam(p(0,-ry*.7,-.11),p(0,ry*.65,-.11),.082,plate?silver:black);
    for(const h of [-.55,.55])beam(p(-rx*.56,ry*h,-.12),p(rx*.56,ry*h,-.12),.042,plate?grey:black);
    if(profile&&striped){
      // 右側只能看見遮簷的輪廓，無法據此定燈數或發光方向。
      drum(0,.08,.065,.27,.235,.24,8,[.11,.11,.115],black);
      drum(0,.17,.27,.24,.135,.13,8,black,ink);
    }
  }else if(!back){
    const r=low3?.125:short?.094:triple?.137:.102;
    const lenses=five?[[0,.23],[-.2,.04],[.2,.04],[-.125,-.19],[.125,-.19]]:
      disc?[[0,.21],[-.2,0],[.2,0],[0,-.21]]:
      triple?[[0,2.24*r],[0,0],[0,-2.24*r]]:kind==='單燈'||kind==='紅燈ATS'?[[0,0]]:[];
    for(const [x,y] of lenses){
      drum(x,y,low3?.02:.095,r,r,low3?.02:short?.123:.225,low3?12:7,black,ink);
      if((kind==='矮三紅'&&y<0)||kind==='紅燈ATS')drum(x,y,low3?.045:.22,r*.79,r*.79,.013,8,[1,.018,.01]);
      if((kind==='圓盤白'&&y>0)||(kind==='圓盤雙白'&&y!==0))drum(x,y,.323,.039,.039,.01,6,[1.8,1.8,1.6]);
    }
  }
  if(tag)signTag217(t,s-.11,o,short?.36:striped?2.8:2,tag,arm);
  if(kind==='紅燈ATS'){
    observedPanel(t,s-.12,o,.5,.68,.68,'ats217',(ctx,w,h)=>{
      ctx.translate(w/2,h/2);ctx.rotate(Math.PI/4);
      ctx.fillStyle='#b21e22';ctx.fillRect(-w*.35,-h*.35,w*.7,h*.7);
      ctx.fillStyle='#f0eee3';ctx.fillRect(-w*.28,-h*.28,w*.56,h*.56);
      ctx.rotate(-Math.PI/4);tx_(ctx,'ATS',0,0,h*.24,'#1a1816',700);
    },false);
  }
}

function* fixtures217(t){
  if(brOn)return;
  for(const r of observedLine.fixtures)if(r[0]>=t.s[0]&&r[0]<t.s[1]){
    fixture217(t,r);
    yield;
  }
}
