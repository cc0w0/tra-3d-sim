// 全線共用的光線求交資料。圖磚上傳後原始頂點會被丟棄。只保留靠近路線、
// 適合反射與遮光的大面，切換 RT 不必重讀圖磚。索引隨圖磚釋放，沒有全線快取。
const rayMesh=(()=>{
  const cell=32, stride=10, maxFaces=32768;
  function index(t){
    // 依到軌道的距離分配每格容量，避免第一座車站用完 2.4 公里整塊圖磚的預算。
    const near=new Map;
    for(const line of [t.d.S1,t.d.N1]){
      for(let i=0;i<line.p.length;i+=4){
        const p=line.p[i],u=Math.floor(p[0]/cell),v=Math.floor(p[1]/cell);
        for(let x=u-2;x<=u+2;x++)for(let z=v-2;z<=v+2;z++){
          const key=x*65536+z;
          const d=((x+.5)*cell-p[0])**2+((z+.5)*cell-p[1])**2;
          const weight=d<25*25?16:d<42*42?5:1;
          if(weight>(near.get(key)||0))near.set(key,weight);
        }
      }
    }
    const unit=maxFaces/[...near.values()].reduce((a,b)=>a+b,0);
    return {near,unit,blocks:new Map,count:0};
  }
  function slot(data,key,weight,cx,cz,score){
    let b=data.blocks.get(key);
    if(!b){
      const capacity=Math.floor(weight*data.unit);
      if(!capacity)return;
      b={cx,cz,n:0,buf:new Int16Array(stride*capacity),rank:new Uint8Array(capacity),weak:0};
      data.blocks.set(key,b);
    }
    const rank=b.rank;
    let k=b.n;
    if(k===rank.length){
      k=b.weak;
      if(score<=rank[k])return;
    }else{b.n++;data.count++}
    rank[k]=score;
    if(b.n===rank.length){
      let weak=0;
      for(let i=1;i<rank.length;i++)if(rank[i]<rank[weak])weak=i;
      b.weak=weak;
    }
    b.write=k*stride;
    return b;
  }
  // 每面 20 bytes。三個頂點相對格心，末一字記色彩、是否發光及是否為平行四邊形。
  // bld 合併了多種材質，Y 為既有紋理陣列的圖層。
  function capture(t,name,er,P,I,C,Y){
    if(!t.d?.S1||er&&er!==era||M[name].transparent||M[name].alphaTest||
       NOCAST.has(name)&&!['nlBore','nlDeck','lamp','lampn'].includes(name))return;
    const data=t.rayIndex??=index(t);

    for(let i=0;i<I.length;i+=3){
      const a=I[i]*3;
      let b=I[i+1]*3,c=I[i+2]*3,quad=false;
      // quad() 的兩種繞序。只有能由兩向量還原第 4 角的面才能合併。
      if(I[i]===I[i+3]&&(I[i+2]===I[i+4]||I[i+1]===I[i+5])){
        const rev=I[i+1]===I[i+5],B=rev?c:b,D=I[i+(rev?4:5)]*3,F=rev?b:c;
        if(Math.abs(P[B]+P[D]-P[a]-P[F])<.008&&
           Math.abs(P[B+1]+P[D+1]-P[a+1]-P[F+1])<.008&&
           Math.abs(P[B+2]+P[D+2]-P[a+2]-P[F+2])<.008){
          b=B;c=D;i+=3;quad=true;
        }
      }
      const x=P[a],y=P[a+1],z=P[a+2],ux=P[b]-x,uy=P[b+1]-y,uz=P[b+2]-z,
            vx=P[c]-x,vy=P[c+1]-y,vz=P[c+2]-z;
      const area4=(uy*vz-uz*vy)**2+(uz*vx-ux*vz)**2+(ux*vy-uy*vx)**2;
      // 地下站的牆壁和燈管共用 lamp。只有亮白色的管面發光。
      const ci=I[i]*4;
      const lamp=name==='lampn'||name==='lamp'&&C&&Math.min(C[ci],C[ci+1],C[ci+2])>105;
      if(area4<(lamp?.003:.08))continue;
      const div=quad?2:3,u=Math.floor((x+(ux+vx)/div)/cell),v=Math.floor((z+(uz+vz)/div)/cell);
      const key=u*65536+v,weight=data.near.get(key);
      if(!weight)continue;
      const cx=(u+.5)*cell,cz=(v+.5)*cell;
      if(Math.max(Math.abs(x-cx),Math.abs(P[b]-cx),Math.abs(P[c]-cx),
                  Math.abs(z-cz),Math.abs(P[b+2]-cz),Math.abs(P[c+2]-cz))>=255||
         Math.max(Math.abs(y),Math.abs(P[b+1]),Math.abs(P[c+1]))>=511)continue;
      const score=lamp?255:Math.min(254,Math.floor(48+Math.log2(area4)*8)+(quad?12:0));
      const block=slot(data,key,weight,cx,cz,score);
      if(!block)continue;
      const buf=block.buf,j=block.write;
      for(let k=0;k<3;k++){
        const m=k===0?a:k===1?b:c;
        buf[j+k*3]=Math.round((P[m]-cx)*128);
        buf[j+k*3+1]=Math.round(P[m+1]*64);
        buf[j+k*3+2]=Math.round((P[m+2]-cz)*128);
      }
      const l=Y?.[I[i]],scale=l===16?1:l>=4&&l<16?.36:.56;
      const col=k=>C?Math.min(31,Math.round(C[4*I[i]+k]*scale*31/127.5)):12;
      buf[j+9]=col(0)*512+col(1)*16+(col(2)>>1)+(lamp?16384:0)+(quad?32768:0);
    }
  }
  function compact(t){
    const data=t.rayIndex;
    if(!data)return;
    data.near=null;
    for(const b of data.blocks.values()){
      b.rank=null;
      if(b.n*stride<b.buf.length)b.buf=b.buf.slice(0,b.n*stride);
    }
  }
  // 新區段才重建。以相機附近的真實三角形建二元包圍盒樹，節點按前序排列。
  // 每個盒子都記下整棵子樹的結尾，GLSL 未命中時可以直接跳過，不需遞迴。
  function tree(dst,center,radius){
    const faces=[];
    for(const t of TILES.values()){
      if(t.state!=='on'||!t.rayIndex)continue;
      for(const {cx,cz,n,buf} of t.rayIndex.blocks.values()){
        const x=cx+t.g.position.x-center.x,z=cz+t.g.position.z-center.z;
        if(Math.abs(x)>radius+cell||Math.abs(z)>radius+cell)continue;
        for(let j=0;j<n*stride;j+=stride){
          const ax=x+buf[j]/128,ay=buf[j+1]/64-center.y,az=z+buf[j+2]/128,
                bx=x+buf[j+3]/128,by=buf[j+4]/64-center.y,bz=z+buf[j+5]/128,
                cx1=x+buf[j+6]/128,cy=buf[j+7]/64-center.y,cz1=z+buf[j+8]/128;
          const col=buf[j+9]&65535,quad=col>=32768;
          const dx=quad?bx+cx1-ax:ax,dy=quad?by+cy-ay:ay,dz=quad?bz+cz1-az:az;
          const lx=Math.min(ax,bx,cx1,dx),hx=Math.max(ax,bx,cx1,dx),ly=Math.min(ay,by,cy,dy),
                hy=Math.max(ay,by,cy,dy),lz=Math.min(az,bz,cz1,dz),hz=Math.max(az,bz,cz1,dz);
          const d=Math.max(0,lx,-hx)**2+Math.max(0,ly,-hy)**2+Math.max(0,lz,-hz)**2;
          if(d>radius*radius)continue;
          faces.push({ax,ay,az,bx,by,bz,cx1,cy,cz1,lx,ly,lz,hx,hy,hz,
            x:lx+hx,y:ly+hy,z:lz+hz,d,col});
        }
      }
    }
    // 一面最多佔五個 RGBA texel（含節點）。密集站場優先取鏡頭附近。
    const limit=Math.floor(dst.length/20);
    if(faces.length>limit){faces.sort((a,b)=>a.d-b.d);faces.length=limit}
    // 取實際燈管中心，在間接光那一層檢查到最近燈源的路徑。
    const lights=[];
    const sources=faces.filter(f=>(f.col&16384)&&f.hy-f.ly<.15).sort((a,b)=>a.d-b.d);
    for(const f of sources){
      const x=f.x*.5,y=f.ly-.06,z=f.z*.5;
      if(lights.some(v=>(v[0]-x)**2+(v[1]-y)**2+(v[2]-z)**2<1.5))continue;
      lights.push([x,y,z,Math.min(1.6,Math.max(.9,Math.hypot(f.hx-f.lx,f.hz-f.lz)))]);
      if(lights.length===16)break;
    }
    let at=0;
    function build(items){
      const start=at;
      let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity;
      for(const f of items){
        x=Math.min(x,f.lx);y=Math.min(y,f.ly);z=Math.min(z,f.lz);
        X=Math.max(X,f.hx);Y=Math.max(Y,f.hy);Z=Math.max(Z,f.hz);
      }
      const leaf=items.length<=4;
      dst[at++]=x-.002;dst[at++]=y-.002;dst[at++]=z-.002;at++;
      dst[at++]=X+.002;dst[at++]=Y+.002;dst[at++]=Z+.002;dst[at++]=leaf?items.length:0;
      if(leaf){
        for(const f of items){
          const c=f.col;
          dst[at++]=f.ax;dst[at++]=f.ay;dst[at++]=f.az;dst[at++]=c;
          dst[at++]=f.bx-f.ax;dst[at++]=f.by-f.ay;dst[at++]=f.bz-f.az;at++;
          dst[at++]=f.cx1-f.ax;dst[at++]=f.cy-f.ay;dst[at++]=f.cz1-f.az;at++;
        }
      }else{
        const axis=X-x>Y-y&&X-x>Z-z?'x':Y-y>Z-z?'y':'z',mid=items.length>>1;
        items.sort((a,b)=>a[axis]-b[axis]);
        build(items.slice(0,mid));build(items.slice(mid));
      }
      dst[start+3]=at/4;
    }
    if(faces.length)build(faces);
    return {end:at/4,faces:faces.length,lights};
  }
  return {capture,compact,tree};
})();
