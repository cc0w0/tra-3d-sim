// 車內和車頭共用同一組連桿、膠條和行程。每片玻璃從駕駛看到的左下角
// 算起，x 向右、y 向上。照片能辨認軸及停放側，實際擺幅、桿長和弧度推定。
const wiperRig=(()=>{
  function layout(style,windows){
    const blades=[];
    // 膠條的兩端與轉軸分開。支臂掃過玻璃不會刮水。
    function add(i,kind,u,v,pose,timing){
      const [x,y,w,h]=windows[i];
      blades.push({i,kind,timing,x:x+w*u,y:y+h*v,w,h,at(p,out){
        pose(p,out);
        out[0]=x+w*out[0];out[1]=y+h*out[1];
        out[2]=x+w*out[2];out[3]=y+h*out[3];
        return out;
      }});
    }
    // 上置平行臂，或 EMU3000 下置單組雙連桿。刮片往兩側時依窗斜度外傾。
    function parallel(i,lower,start,reach,tilt,half){
      const single=style==='e3000';
      add(i,single?'central':'parallel',.5,lower?-.12:style==='e1000'?1.25:1.115,(p,b)=>{
        const a=(1-2*p)*start,dx=Math.sin(a)/Math.sin(Math.abs(start));
        const mx=.5+reach*dx;
        const my=(lower?-.075:.105)*(1-Math.cos(a))/(1-Math.cos(start))+(lower?.494:.45);
        b[0]=mx-tilt*dx;b[1]=my-half;
        b[2]=mx+tilt*dx;b[3]=my+half;
      });
    }
    if(style==='e3000'){
      parallel(0,true,-.95,.39,.039,.395);
    }else if(style==='t1000'){
      // TED1013 兩組下置平行臂各停外側。中間行程重疊，錯開折返（時差推定）。
      for(const side of [-1,1]){
        const offset=side<0?0:.17;
        const timing={peak:offset+.415,position(t){
          const f=(t-offset)/.83;
          return f<=0||f>=1?0:Math.sin(Math.PI*f)**2;
        }};
        add(0,'parallel',.5+side*.245,-.118,(p,b)=>{
          const dx=Math.sin((1-2*p)*.8)/Math.sin(.8);
          const x=.5+side*(.222+.229*dx),y=.492-.064*dx*dx;
          b[0]=x-side*.008;b[1]=y-.355;
          b[2]=x+side*.008;b[3]=y+.355;
        },timing);
      }
    }else if(style==='ge'){
      // E215：兩窗各兩軸。外短臂斜放、內長臂近乎直立；兩邊鏡像。
      for(const i of [0,1]){
        const side=x=>i?1-x:x;
        add(i,'outer',side(.24),1.27,(p,b)=>{
          const a=1.02-1.40*p,dx=Math.sin(a),dy=Math.cos(a);
          b[0]=side(.24+.17*dx);b[1]=1.27-.60*dy;
          b[2]=side(.24+.52*dx);b[3]=1.27-1.19*dy;
        });
        add(i,'inner',side(.74),1.27,(p,b)=>{
          const a=.48-1.18*p,u=.74+.41*Math.sin(a),y=1.27-.88*Math.cos(a);
          b[0]=side(u-.014);b[1]=y-.362;
          b[2]=side(u+.014);b[3]=y+.362;
        });
      }
    }else if(windows.length>1){
      // EM545、EMU600 正面照均為上置。其餘分窗車型按現有玻璃分配行程。
      const lower=style==='dr1000'||style==='dr3100';
      windows.forEach((_,i)=>parallel(i,lower,i?-.72:.72,
        style==='emd'?.442:style==='e1000'?.385:style==='r100'?.43:.401,style==='e1000'?.012:0,
        style==='emu500'||style==='emu600'?.316:.361));
    }else{
      // EMU700/800/900 同向收在窗下。玻璃高度已投影到前牆，
      // 在各自的玻璃比例內轉動，以免把寬螢幕比例當成雨刷半徑。
      const [left,right,aspect]=style==='emu700'?[.22,.565,2.76]:
        style==='emu800'?[.165,.544,2.49]:[.108,.472,2.36];
      for(const i of [0,1]){
        const u=i?right:left;
        add(0,'tandem',u,-.144,(p,b)=>{
          const a=(i?1.865:1.535)*p,s=Math.sin(a),c=Math.cos(a);
          b[0]=u+(.23*c-.179*s)/aspect;b[1]=-.144+.23*s+.179*c;
          b[2]=u+(1.077*c-.238*s)/aspect;b[3]=-.144+1.077*s+.238*c;
        });
      }
    }
    return blades;
  }

  // 把桿件合成一個網格。每幀只移動頂點，重用索引、色彩和 GPU 緩衝。
  function hardware(blades,project,exterior){
    const geo=new THREE.BufferGeometry(),sides=6,indices=[],colors=[];
    const pos=[],norm=[],b=new Float64Array(4),metal=new THREE.Color();
    let P=pos,N=norm,k=0,last=-1,lastTime=-1;
    const rubber=0x101318,black=0x1d2025,steel=0x373d44;
    function rod(a,b,r,c){
      const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],l=Math.hypot(x,y,z)||1;
      const h=Math.hypot(x,y),u=h?-y/h:1,v=h?x/h:0;
      const first=k/3;
      if(P===pos)metal.setHex(c);
      for(let i=0;i<sides;i++){
        const angle=Math.PI*.5+i*2*Math.PI/sides,cs=Math.cos(angle),sn=Math.sin(angle)/l;
        const nx=u*cs-z*v*sn,ny=v*cs+z*u*sn,nz=(x*v-y*u)*sn;
        for(let j=0;j<2;j++){
          const t=j?b:a;
          P[k]=t[0]+r*nx;N[k++]=nx;
          P[k]=t[1]+r*ny;N[k++]=ny;
          P[k]=t[2]+r*nz;N[k++]=nz;
        }
        if(P===pos){
          const m=first+2*i,n=first+2*((i+1)%sides);
          indices.push(m,n,m+1,m+1,n,n+1);
          if(i>0&&i<sides-1)indices.push(first,n,m,first+1,m+1,n+1);
          for(let j=0;j<2;j++)colors.push(metal.r,metal.g,metal.b);
        }
      }
    }
    function update(progress,time=0){
      if(last===progress&&lastTime===time)return;
      last=progress;lastTime=time;k=0;
      for(const w of blades){
        w.at(w.timing?w.timing.position(time):progress,b);
        const is30=w.kind==='central',parallel=w.kind==='parallel'||is30;
        const silver=w.kind==='outer'||w.kind==='inner';
        const color=silver?0x929598:black,scale=w.h;
        const x=(b[0]+b[2])/2,y=(b[1]+b[3])/2;
        const point=(x,y,z)=>project(x,y,z*scale);
        // 分段貼合車鼻曲面，駕駛室用同一條直線膠條。膠條背後有弓架和轉接銷。
        const segment=(x0,y0,z0,x1,y1,z1,r,c)=>{
          const count=exterior?4:1;
          let a=point(x0,y0,z0);
          for(let j=1;j<=count;j++){
            const t=j/count,e=point(x0+(x1-x0)*t,y0+(y1-y0)*t,z0+(z1-z0)*t);
            rod(a,e,r*scale,c);a=e;
          }
        };
        const contact=exterior?.016:.008;
        segment(b[0],b[1],contact,b[2],b[3],contact,.008,rubber);
        for(const j of [0,2])segment(x,y,.037,x+.79*(b[j]-x),y+.79*(b[j+1]-y),.015,.006,black);
        rod(point(x,y,.009),point(x,y,.069),.014,steel);
        const jx=is30?x+.014*w.w:x,jy=is30?y-.163*w.h:y;
        const gap=parallel?(is30?.029*w.w:.021*w.w):0;
        if(parallel)rod(point(jx-gap,jy,.06),point(jx+gap,jy,.06),.009,black);
        if(is30)segment(jx,jy,.06,x,y,.055,.011,black);
        for(const side of parallel?[-1,1]:[0]){
          const x0=w.x+side*gap,x1=jx+side*gap;
          const y0=w.y,y1=jy;
          rod(point(x0,y0,0),point(x0,y0,.078),.026,steel);
          segment(x0,y0,.067,x1,y1,.06,side===1?.005:.009,side===1?steel:color);
          segment(x0,y0,.07,x0+.28*(x1-x0),y0+.28*(y1-y0),.069,.015,color);
        }
      }
      if(P!==pos)geo.attributes.position.needsUpdate=geo.attributes.normal.needsUpdate=true;
    }
    update(0);
    P=new Float32Array(pos);N=new Float32Array(norm);
    geo.setAttribute('position',new THREE.BufferAttribute(P,3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('normal',new THREE.BufferAttribute(N,3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.setIndex(indices);
    pos.length=norm.length=indices.length=colors.length=0;
    return {geo,update};
  }
  // 車頭網格的 x 和司機看出去相反。以下為各車模型的玻璃位置，
  // 和駕駛室一樣以窗寬、高換算行程。每組窗保留兩側膠框的餘量。
  const pair=(x,w,y,h)=>[[x+w,y,-w,h],[-x,y,-w,h]];
  const faces={
    taroko:[[1.063,2.415,-2.126,.69]],puyuma:[[.91,2.58,-1.82,.588]],
    e1000:pair(.10,1,2.345,.55),ge:pair(.115,1.11,2.955,.45),
    emu500:pair(.635,.65,2.16,.81),emu600:pair(.635,.65,2.16,.81),
    emu700:[[1.12,2.24,-2.24,.78]],emu800:[[.95,2.32,-1.9,.73]],
    emu900:[[.97,2.335,-1.94,.82]],e3000:[[.82,2.294,-1.64,.838]]
  };
  function face(style){
    const glass=style==='e3000'?X3.fp:
      (x,y,d)=>[x,y,noseZ(NOSE[style],x,y)+d];
    const key=style==='taroko'?'t1000':style==='puyuma'?'t2000':style;
    return hardware(layout(key,faces[style]),glass,true);
  }
  function mount(car,style,z,both=false){
    if(!faces[style])return;
    const m=new THREE.Mesh(face(style).geo,UMAT);
    m.name='nose-wipers';m.userData.style=style;
    m.position.z=z;car.add(m);
    if(both){
      const rear=m.clone();
      rear.position.z=-z;rear.rotation.y=Math.PI;car.add(rear);
    }
  }
  function drive(train,p,time){
    // 樣板、同型對向車和後端都停在原位。只有玩家第一次開動刷片
    // 才取得獨立頂點，離開這班車時由 releaseTrain 釋放。
    if(p&&train.wipers===undefined){
      const m=train.cars[0].getObjectByName('nose-wipers');
      train.wipers=m?face(m.userData.style):null;
      if(m){m.geometry=train.wipers.geo;m.frustumCulled=false}
    }
    train.wipers?.update(p,time);
  }
  return {layout,hardware,mount,drive};
})();
