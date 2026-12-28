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

function fixture217(t,[s,o,kind,tag]){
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
  const off=arm?-side*.53:0;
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
      const x=side*.42;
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
  const rx=short?.16:triple?.265:arm||disc||five?.40:.31;
  const ry=short?(kind==='單燈'||kind==='紅燈ATS'?.16:.35):triple?.62:rx;
  drum(0,0,-.08,rx,ry,.18,kind==='五角背'||kind==='五燈'?5:kind==='八角背'?8:10,plate?grey:black,black);
  if(back||profile){
    beam(p(0,-ry*.7,-.11),p(0,ry*.65,-.11),.082,plate?silver:black);
    for(const h of [-.55,.55])beam(p(-rx*.56,ry*h,-.12),p(rx*.56,ry*h,-.12),.042,plate?grey:black);
    if(profile&&striped){
      // 右側只能看見遮簷的輪廓，無法據此定燈數或發光方向。
      drum(0,.08,.065,.27,.235,.24,8,[.11,.11,.115],black);
      drum(0,.17,.27,.24,.135,.13,8,black,ink);
    }
  }else{
    const r=short?.094:triple?.137:.102;
    const lenses=five?[[0,.23],[-.2,.04],[.2,.04],[-.125,-.19],[.125,-.19]]:
      disc?[[0,.21],[-.2,0],[.2,0],[0,-.21]]:
      triple?[[0,2.24*r],[0,0],[0,-2.24*r]]:kind==='單燈'||kind==='紅燈ATS'?[[0,0]]:[];
    for(const [x,y] of lenses){
      drum(x,y,.095,r,r,short?.123:.225,7,black,ink);
      if((kind==='矮三紅'&&y<0)||kind==='紅燈ATS')drum(x,y,.22,r*.79,r*.79,.013,8,[1,.018,.01]);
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
