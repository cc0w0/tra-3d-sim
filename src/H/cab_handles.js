// 駕駛台零件。座標以各自的台面為準，+y 靠儀表、+z 朝台面外。
// 角度和尺寸為照片比例推定，不影響列車性能、速控或制動指令。
const fastener=(F,x,y,z,r=.004)=>{
  put('gl',cy(r*1.5,.001,20),F,[x,y,z],'#282b2c');
  put('me',cy(r,.0013,16,r*.9),F,[x,y,z+.0008],'#bec3c5');
  for(const a of [0,PI/2])box('pl',F,x,y,z+.0022,r*1.36,r*.28,.0003,'#242628',[0,0,a+x*97]);
};

// 兩側固定刻度和中央活動指標共用角度函式。零速指令、關閉電門分開。
// EMU950 實車刻度到 140，C11200651 頁 21 的出廠操作測試到 130。
function speedHandle(F,name,size=1){
  // EMU700、800、傾斜式沿用各車原有安裝位置及底板寬度，字樣待查。
  F=F.clone().scale(V3(size,size,size));
  const nine=name==='mc9',black='#15171a',metal='#b5b9ba',W=nine?.211:.201,H=nine?.153:.169;
  const x=-.044,r=nine?.045:.048,axis=F_off(F,[x,0,.006]);
  const at=u=>u<0?-.82:-.61+1.66*u;
  const angle=s=>s.speedMode?at(s.command):at(-1)+(at(1)-at(-1))*s.power;
  put('pl',plG(W+.008,H+.008,.003,.011),F,[0,0,-.001],'#080a0b');
  put('me',plG(W,H,.006,.008,.0016),F,[0,0,0],metal);
  for(const a of [-1,1])for(const b of [-1,1])
    fastener(F,a*(W/2-.012),b*(H/2-.012),.006,.0051);
  put('pl',plG(.089,2*r+.008,.002,.005,.0007),F,[x,0,.006],black);
  const barrel=(frame,x0,radius,width,c,mat='me',batch=bk)=>{
    put(mat,cy(radius,width,64),frame,[x0-width/2,0,0],c,[0,PI/2,0],0,batch);
  };
  barrel(axis,0,r,.082,'#555a5e');
  for(const side of [-1,1]){
    const dx=side*.027;
    barrel(axis,dx,r+.0006,.025,'#e0ded6','pl');
    barrel(axis,side*.0142,r+.001,.002,black,'gl');
    barrel(axis,side*.0396,r+.001,.0016,'#838888');
    const uv=alloc(.024,r*PI,(c,w,h)=>{
      const y=u=>h*(.5+at(u)/PI);
      const grad=c.createLinearGradient(0,0,w,0);
      grad.addColorStop(0,'#b4b5af');grad.addColorStop(.16,'#ecebe4');
      grad.addColorStop(.86,'#e8e7df');grad.addColorStop(1,'#a9aaa6');
      c.fillStyle=grad;c.fillRect(0,0,w,h);
      const tick=(p,length,weight)=>{
        c.fillStyle='#121517';
        c.fillRect(side<0?w*(1-length):0,y(p)-weight/2,w*length,weight);
      };
      // 500、600 的刻度字樣待查，只刻行程線，不移植 900 的字。
      tick(-1,.48,4);tick(0,.41,3.2);
      for(let i=1;i<=28;i++){
        tick(i/28,i%2?.18:.36,i%2?1.65:2.8);
        if(nine&&!(i%2))tx(c,String(i*5),w*(side<0?.32:.68),y(i/28),h*.025,'#121518',700,'center',w*.54);
      }
      if(nine)for(const [v,label] of [[-1,'OFF'],[0,'0']])
        tx(c,label,w*(side<0?.29:.71),y(v),h*.026,'#16191d',800,'center',w*.48);
    },name+'-scale'+side,4600);
    const shell=new THREE.PlaneGeometry(.024,1,1,56),p=shell.attributes.position,u=shell.attributes.uv;
    for(let i=0;i<p.count;i++){
      const a=p.getY(i)*PI;
      p.setXYZ(i,p.getX(i),Math.sin(a)*(r+.0011),Math.cos(a)*(r+.0011));
      u.setXY(i,uv[i%2],uv[2]+u.getY(i)*(uv[3]-uv[2]));
    }
    shell.computeVertexNormals();put('at',shell,axis,[dx,0,0],'#fff');
    for(const e of [-1,1])fastener(F,x+dx,e*(r+.010),.006,.0029);
  }
  const arm={};
  barrel(null,0,r+.0012,.026,'#929797','me',arm);
  const L=nine?.106:.105,half=nine?.067:.056;
  put('gl',cy(.011,.008,24,.009),null,[0,0,r+.001],black,0,0,arm);
  put('me',cy(.0066,L-r-.005,20),null,[0,0,r+.008],'#d5d8d6',0,0,arm);
  put('gl',cy(.009,.011,24,.011),null,[0,0,L-.021],black,0,0,arm);
  for(const side of [-1,1]){
    put('pl',bxG,null,[side*.0115,0,r+.002],'#181b1e',0,[.008,.002,.001],arm);
    barrel(null,side*.010,r+.0018,.001,'#d3d3cb','me',arm);
  }
  // 橫握把有端蓋、收口和軸套。軸套固定在兩條刻度之間。
  put('gl',new THREE.CapsuleGeometry(.014,2*half-.026,6,28).rotateZ(PI/2),null,[0,0,L],black,0,0,arm);
  for(const s of [-1,1]){
    put('gl',to(.0141,.001,32),null,[s*(half-.016),0,L],'#33383b',[0,PI/2,0],0,arm);
    put('pl',cy(.009,.003,24),null,[s*(half-.003),0,L],'#232629',[0,s*PI/2,0],0,arm);
  }
  moving(name,axis,arm,'x',angle,true);
  // 右側方向柄和鑰匙座。
  const dx=.047,dy=-.022;
  put('me',cy(.021,.003,32),F,[dx,dy,.006],'#858885');
  put('gl',cy(.016,.005,32),F,[dx,dy,.009],black);
  const dir={};
  put('gl',plG(.064,.023,.022,.010,.002),null,[.006,0,0],'#121417',0,0,dir);
  put('me',cy(.003,.001,12),null,[.002,0,.022],'#6e7478',0,0,dir);
  if(nine||name==='mc56')for(const [i,t] of ['F','0','R'].entries()){
    const a=(1-i)*.6;
    lab(F,dx-.045*Math.cos(a),dy+.045*Math.sin(a),.010,.012,t,{fg:black,z:.0067});
  }
  moving(name+'-rev',F_off(F,[dx,dy,.014]),dir,'z',s=>-.6*s.dir,true);
  const key=F_off(F,[.052,.038,.006]);
  put('gl',cy(.014,.002,24),key,[0,0,0],black);
  put('me',cy(.012,.008,28,.0105),key,[0,0,.002],metal);
  box('pl',key,0,0,.0103,.014,.0023,.0006,black,[0,0,.37]);
  if(nine){
    put('me',plG(.003,.014,.018,.001,.0004),key,[0,0,.01],metal,[0,0,.37]);
    put('me',to(.009,.0016,24),key,[0,0,.032],metal,[PI/2,0,.37]);
  }
}

// 依 900 右側照片，前緣在主控制器前內收，在司軔閥前轉為外凸。
function edge900(n,y){
  return new THREE.CatmullRomCurve3([
    ...n.slice(0,5),V3(.286,y,-.73),V3(.409,y,-.637),V3(.576,y,-.611),
    V3(.772,y,-.632),...n.slice(7)
  ]).getPoints(96);
}

// V、七段常用、EB 依 900 的操作規則。連桿和刻度盤繞同一根局部 z 軸。
// 實車照片可見 V 與格線，EB 用於識別遊戲緊急位，較寬間隔為推定。
function brake900(deck){
  const F=F_off(deck,[-.006,-.146,.001],[0,0,.14]),black='#101216',steel='#b9bfc1';
  const base=[[-.111,-.101],[-.074,-.153],[.074,-.153],[.111,-.101],
    [.111,.09],[.076,.122],[-.076,.122],[-.111,.09]];
  const shape=new THREE.Shape(rpath(base,.009).map(p=>new THREE.Vector2(...p)));
  put('pl',new THREE.ExtrudeGeometry(shape,{depth:.005,bevelSize:.001,bevelThickness:.001,bevelSegments:2}),F,[0,0,0],'#0f1114');
  for(const sx of [-1,1])for(const sy of [-.127,.105])fastener(F,sx*.073,sy,.006,.0038);
  // 同一個圓角外殼的截面含底墊、亮面肩線和頂部斜面。避免兩個
  // 幾乎重合的圓角框在金屬反光處切出缺口。
  const oval=(mat,section,color)=>{
    const geo=new THREE.LatheGeometry(section.map(p=>new THREE.Vector2(...p)),72);
    geo.rotateX(PI/2);
    const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)*1.435);
    geo.computeVertexNormals();
    put(mat,geo,F,[0,-.014,0],color);
  };
  oval('gl',[[0,.006],[.083,.006],[.084,.008],[.083,.011],[0,.011]],black);
  oval('me',[[.081,.01],[.081,.015],[.080,.019],[.078,.022],[.074,.024],[0,.024]],steel);
  oval('me',[[.077,.0228],[.076,.0238],[.074,.0244],[.073,.024]],'#dbe0df');
  for(const y of [-.11,.078])fastener(F,0,y,.024,.004);
  put('gl',cy(.064,.004,72),F,[0,0,.024],'#212529');
  put('me',to(.062,.0015,64),F,[0,0,.028],'#a0a6a9');
  // 銀座上的指標固定，黑盤轉到指標。
  box('pl',F,0,-.072,.0246,.005,.019,.001,'#23272b');
  box('at0',F,0,-.072,.0253,.002,.017,.0006,'#f3eee0');
  const arm={},stop=i=>i===8?1.48:i*.159;
  put('gl',cy(.0606,.004,80),null,[0,0,.028],black,0,0,arm);
  const uv=alloc(.12,.12,(c,w,h)=>{
    c.translate(w/2,h/2);c.fillStyle='#f2eedc';
    for(let i=0;i<=8;i++){
      c.save();c.rotate(stop(i));
      const wide=i===0||i===8;
      c.fillStyle='#f9f4e1';c.fillRect(-w*(wide?.013:.008),h*(wide?.412:.354),w*(wide?.026:.016),h*(wide?.077:.135));
      if(wide)tx(c,i?'EB':'V',0,h*.324,h*(i?.086:.114),'#fff9e6',800,'center',w*.15);
      c.restore();
    }
  },'dbv9-face',4000);
  dq(null,0,0,.12,.12,uv,.0326,arm);
  put('gl',cy(.029,.008,52,.025),null,[0,0,.033],black,0,0,arm);
  put('gl',cy(.023,.034,40,.020),null,[0,0,.041],'#151719',0,0,arm);
  for(let i=0;i<24;i++){
    const a=i*PI/12;
    put('gl',cy(.00155,.026,8),null,[Math.sin(a)*.0217,Math.cos(a)*.0217,.043],'#23262a',0,0,arm);
  }
  put('gl',to(.017,.0022,40),null,[0,0,.075],'#303438',0,0,arm);
  put('me',cy(.013,.0018,32),null,[0,0,.075],'#949593',0,0,arm);
  const bend=new THREE.CatmullRomCurve3([V3(0,0,.052),V3(-.034,0,.052),V3(-.057,0,.059),
    V3(-.088,0,.083),V3(-.148,0,.129)]);
  const rest=-.86;
  put('me',new THREE.TubeGeometry(bend,32,.0072,18),null,[0,0,0],'#c7cccf',[0,0,rest],0,arm);
  const collar=Mx([0,0,.052],[0,0,rest]);
  put('gl',cy(.012,.023,20,.010),collar,[-.017,0,0],black,[0,-PI/2,0],0,arm);
  put('me',cy(.010,.003,24),collar,[-.039,0,0],steel,[0,-PI/2,0],0,arm);
  put('gl',spG(.022,36),null,[-.148*Math.cos(rest),-.148*Math.sin(rest),.129],'#08090b',0,0,arm);
  moving('dbv9',F,arm,'z',s=>stop(s.eb?8:Math.min(7,Math.max(0,-s.notch))),true);
}
