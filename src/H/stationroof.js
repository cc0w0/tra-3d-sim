// 建模時讀取本站已生成的雨棚、跨站站房與天橋三角面。只保留本塊施工
// 期間的平面格網，不把原頂點、材質或座標表留到行車階段。
const stationRoof=(()=>{
  const cell=x=>Math.floor(x/6);
  const key=(i,j)=>i*8192+j;
  function* build(t){
    const north=N217&&t.s[1]>N217A&&!brS(t)&&t.s[0]<=711100;
    if(!north&&!t.can.length&&!t.can25?.length&&!LI.st.some(s=>s.S[1]>t.s[0]-40&&s.S[0]<t.s[1]+40)){
      yield*brStation(t);return;
    }
    t.roofLamps=[];
    const start=new Map();
    for(const [id,b] of BK)start.set(id,b.i.length);
    yield*brStation(t);
    if(north){
      for(const K of FB217)yield*foot217(t,K);
      yield*qidu217(t);
      yield*shed217(t);
    }
    const grid=t.roofGrid=new Map();
    for(const [id,b] of BK){
      if(!/^(corr|conc|col|steel|lamp|nlCeil|nlCast|nlTile|nlTin|nlStone)\|/.test(id))continue;
      const p=b.p;
      for(let j=start.get(id)||0;j<b.i.length;j+=3){
        const u=b.i[j]*3,v=b.i[j+1]*3,w=b.i[j+2]*3;
        const x=p[u],y=p[u+1],z=p[u+2],a=p[v]-x,c=p[w]-x,d=p[v+2]-z,e=p[w+2]-z;
        const det=a*e-c*d;
        // 避開直立牆板與小型設備。斜面高度留到查詢位置才內插。
        if(Math.abs(det)<.6||y>18||y< -15)continue;
        const tri=[x,z,a,c,d,e,1/det,y,p[v+1]-y,p[w+1]-y];
        const i0=cell(Math.min(x,p[v],p[w])),i1=cell(Math.max(x,p[v],p[w]));
        const k0=cell(Math.min(z,p[v+2],p[w+2])),k1=cell(Math.max(z,p[v+2],p[w+2]));
        for(let i=i0;i<=i1;i++)for(let k=k0;k<=k1;k++){
          const id=key(i,k);
          let list=grid.get(id);
          if(!list)grid.set(id,list=[]);
          list.push(tri);
        }
      }
    }
    const lamps=t.roofLamps;
    t.roofLamps=null;
    for(const draw of lamps)draw();
  }
  // 取桿心與外緣交到的屋頂上下界，排除月台本身和腳下其他樓層。
  function at(t,p,r=0){
    if(!t.roofGrid?.size)return null;
    let lo=Infinity,hi=-Infinity;
    const test=(x,z)=>{
      const rows=t.roofGrid.get(key(cell(x),cell(z)));
      if(!rows)return;
      for(const [X,Z,a,c,d,e,k,y,f,h] of rows){
        const u=((x-X)*e-(z-Z)*c)*k,v=((z-Z)*a-(x-X)*d)*k;
        if(u<0||v<0||u+v>1)continue;
        const Y=y+u*f+v*h;
        if(Y<p[1]+2.95||Y>p[1]+7.8)continue;
        lo=Math.min(lo,Y);hi=Math.max(hi,Y);
      }
    };
    const [x,,z]=p;
    test(x,z);
    if(r){
      test(x+r,z);test(x-r,z);test(x,z+r);test(x,z-r);
      const d=r*Math.SQRT1_2;
      test(x+d,z+d);test(x-d,z+d);test(x+d,z-d);test(x-d,z-d);
    }
    return hi>=lo?{lo,hi}:null;
  }
  // 棚上短柱保留原橫梁、腕臂、電線接點。採用既有雨棚高度，底座向棚面收口。
  function base(t,p,ground,top){
    const cover=at(t,p,.24);
    if(!cover)return ground;
    const y=Math.min(top,cover.hi);
    if(y>ground&&y<top-.05){
      const [x,,z]=p;
      cylz('steel',x,z,y-.045,y+.105,.30,.26,[.32,.34,.35],8);
    }
    return Math.max(ground,y);
  }
  // 先生成一整座車站，再依最靠近的棚底調整露天燈桿與燈罩的總高度。
  function lamp(t,p,top,r,draw){
    const emit=()=>{
      const h=at(t,p,r)?.lo;
      draw(h==null?0:Math.min(0,h-.08-top));
    };
    if(t.roofLamps)t.roofLamps.push(emit);
    else emit();
  }
  function twin(t,p,c,n){
    const [x,,z,u]=p;
    lamp(t,p,PY+3.8,.67,dy=>{
      const y=PY+3.7+dy;
      cylz('col',x,z,PY,y,.07,.055,c,8);
      bar('col',[x-u.nx*.42*(n>1),y-.1,z-u.nz*.42*(n>1)],[x+u.nx*.42,y-.1,z+u.nz*.42],.045,c);
      for(const e of n>1?[-.42,.42]:[.42]){
        cylz('col',x+u.nx*e,z+u.nz*e,y-.15,y+.1,.24,.05,[.3,.32,.32],10);
        cylz('lamp',x+u.nx*e,z+u.nz*e,y-.3,y-.15,.13,.13,[.8,.81,.76],8);
      }
    });
  }
  return {build,at,base,lamp,twin};
})();
