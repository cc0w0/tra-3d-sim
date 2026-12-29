// 217 次沿線的平交道。a 是沿公路中心線的距離，b 是到路中心的垂距。
// 列車位置、兩方向警報與欄木動作仍用原有 XS，不另排事件。
const linkCross=(()=>{
  const yellow=[.934,.597,.093],rubber=[.203,.197,.187],alloy=[.426,.425,.398];
  const black=[.041,.04,.036],white=[.69,.675,.621],rust=[.267,.153,.068];
  const normal=[0,1,0];
  // 02:18.8～09:02.6、36:36.1。從駕駛室判讀門架，兩側型式不套用到其他道口。
  const sites={
    501659:['stripe','stripe'],503752:['gantry','gantry'],505296:['gantry','gantry'],
    505636:['gantry','gantry'],506726:[],507260:[],508573:['half','half'],
    510077:[],510615:['','half'],513238:['','gantry'],514011:['half','gantry'],
    515047:['gantry','gantry'],560674:['half',''],
    // 羅莊路、青雲路巷口、吉祥路未見跨路架。東港路的兩個方向分開定位。
    587334:['plain','plain'],589581:[],589812:['plain','plain'],591785:['plain','gantry'],
    593052:['gantry','plain'],598496:['plain','plain'],599397:['','stripe'],599412:['','stripe'],
    // 1:08:39～1:15:26 新生路二至頭城。無跨路桁架的道口仍畫斜紋護墩。
    600865:[],601782:[],602430:['gantry','gantry'],603086:[],603524:['half','half'],
    606091:[],606482:[],607130:['ochre','ochre'],608596:[],608907:[],609529:[],
    611150:['plain','plain'],611473:[],611997:[],612924:['ochre','ochre'],613333:[],
    661563:[],666096:[],668743:[],
    // 1:43:28.8 明燈路、1:44:11.45 逢甲路、2:34:22.7 俊英街
    659867:['stripe','stripe'],660812:['stripe','stripe'],706160:['plain','plain']
  };
  function site(s){return (!brOn||s>=580800)&&sites[Math.round(s)]}
  let arm;
  function releaseArm(){
    if(!arm)return;
    arm.map.dispose();arm.dispose();arm=null;
  }
  function init(){
    useRegion('cross');
    if(arm)return;
    arm=new THREE.MeshLambertMaterial({map:ctex(256,16,c=>{
      for(let i=0;i<12;i++){
        c.fillStyle=i%2?'#d3d3c9':'#bc201d';
        c.fillRect(i*256/12,0,22,16);
      }
      c.fillStyle='#2a211c55';c.fillRect(0,0,256,3);
    })});
    const map=ctex(128,128,c=>{
      c.fillStyle='#292728';c.fillRect(0,0,128,128);
      for(let i=-2;i<4;i++){
        const u=i*64;
        c.fillStyle='#e5ad24';c.beginPath();c.moveTo(u,128);c.lineTo(u+31,128);
        c.lineTo(u+159,0);c.lineTo(u+128,0);c.fill();
      }
      c.fillStyle='#251f2060';c.fillRect(0,0,128,11);
    });
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    M.nlChevron=L({map});
    M.nlCrossPaint=L({...po(5)});
    M.nlAsphalt=L({map:M.asph.map,...po(3)});
    NOCAST.add('nlCrossPaint');
    NOCAST.add('nlAsphalt');
  }
  // 各股鋼軌與道路中心線的實際交點由 M/xg217.py 寫回圖磚。
  function detail(t,g,tq,P,lo,hi,sn,sg,TD){
    init();linkArt.street();
    const siteNo=Math.round(g.s),hw=g.w/2;
    const v=(a,b,y)=>P(a,b,typeof y==='function'?y(a):y);
    const panel=(a,A,b,B,h,c,m='col')=>{
      if(A<=a||B<=b)return;
      const p=v(a,b,h);
      quad(bl(m,p[0],p[2]),p,v(a,B,h),v(A,B,h),v(A,b,h),UV(0,(B-b)/2,0,(A-a)/2),normal,c);
    };
    function stripe(a,b,c,d,w,h,tint){
      const dx=c-a,dz=d-b,k=w*.5/Math.hypot(dx,dz),u=dz*k,z=-dx*k;
      const x=v(a+u,b+z,h);
      quad(bl('nlCrossPaint',x[0],x[2]),x,v(c+u,d+z,h),v(c-u,d-z,h),v(a-u,b-z,h),UV(0,1,0,1),normal,tint);
    }
    // 黃色網狀線止於橡膠板外。依各邊實際路寬，把斜線裁到長方形邊界。
    function grid(a,b,w,h){
      const edge=.122;
      for(const z of [-w,w])stripe(a,z,b,z,edge,h,yellow);
      for(const u of [a,b])stripe(u,-w,u,w,edge,h,yellow);
      const length=b-a;
      for(let i=-2*w;i<length-.1;i+=1.62)for(const f of [-1,1]){
        const x0=Math.max(i,0),x1=Math.min(length,i+2*w);
        if(x1-x0<.15)continue;
        stripe(a+x0,(x0-i-w)*f,a+x1,(x1-i-w)*f,.094,h,yellow);
      }
    }
    // 軌間黑色拼板、小節縫、輪緣槽及鐵軌兩側金屬邊條。
    const panelHt=-.027;
    let end=lo;
    for(const center of g.t){
      const l=center-1.22/sn,r=center+1.22/sn;
      if(l>end)panel(end,l,-hw,hw,panelHt,[.578,.558,.515],'nlAsphalt');
      if(l-end>7)grid(end+.19,l-.19,hw-.24,panelHt+.013);
      const pitch=g.w/Math.max(3,Math.round(g.w/(sn*1.21)));
      for(const [x0,x1] of [[-1.22,-.618],[-.464,.464],[.618,1.22]]){
        for(let i=0;i<g.w/pitch-.5;i++){
          const b=-hw+i*pitch,j=(i+Math.round(center))%3;
          panel(center+x0/sn,center+x1/sn,b,b+pitch,-.046,black);
          panel(center+(x0+.008)/sn,center+(x1-.008)/sn,b+.011,b+pitch-.011,
            -.019,rubber.map(v=>v*(1+j*.046)),'nlCrossDeck');
        }
      }
      for(const f of[-1,1]){
        const x=center+f*.5685/sn;
        panel(x-.076/sn,x+.076/sn,-hw,hw,-.084,black);
        const y=x-f*.091/sn;
        panel(y-.013/sn,y+.013/sn,-hw,hw,-.017,rust);
        const edge=center+f*1.23/sn;
        panel(edge-.034/sn,edge+.034/sn,-hw,hw,-.019,alloy);
      }
      end=r;
    }
    if(end<hi)panel(end,hi,-hw,hw,panelHt,[.578,.558,.515],'nlAsphalt');
    if(siteNo===560674||siteNo===659867||siteNo===660812||siteNo===600865||siteNo===603524){
      // 道口白線隨公路延伸，到輪緣槽為止。
      const edges=[-hw+.21,hw-.21];
      if(siteNo===560674)edges.push(0);
      for(const z of edges){
        let from=lo;
        for(const x of g.t)for(const side of [-1,1]){
          const u=x+side*.5685/sn;
          stripe(from,z,u-.095/sn,z,.109,-.009,white);
          from=u+.095/sn;
        }
        stripe(from,z,hi,z,.109,-.009,white);
      }
    }
    const block=(u,z,y,w,h,len,yaw,c,m='col')=>{
      const p=v(u,z,y);box(m,p[0],p[1],p[2],w,h,len,yaw,c);
    };
    function warning(p,q,h,w){
      const dx=q[0]-p[0],dz=q[2]-p[2],len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len;
      const paint=siteNo>=587334&&siteNo<614000?[1.31,.506,.324]:W1;
      const pt=(a,e,y)=>[a[0]+nx*e,a[1]+y,a[2]+nz*e];
      for(const f of [-1,1]){
        const a=pt(p,w*f*.5,0);
        quad(bl('nlChevron',a[0],a[2]),a,pt(q,w*f*.5,0),pt(q,w*f*.27,h),
          pt(p,w*f*.27,h),UV(0,len/h*f,0,1),[nx*f,.12,nz*f],paint);
      }
      const a=pt(p,-w*.27,h);
      quad(bl('col',a[0],a[2]),a,pt(q,-w*.27,h),pt(q,w*.27,h),pt(p,w*.27,h),UV(0,1,0,1),normal,[.348,.298,.186]);
      for(const c of [p,q])quad(bl('col',c[0],c[2]),pt(c,-w*.5,0),pt(c,w*.5,0),
        pt(c,w*.27,h),pt(c,-w*.27,h),UV(0,1,0,1),[dx/len,0,dz/len],black);
    }
    // 路口前用鋼桁架、懸臂或橋下黃黑框。橫桿跨的是道路。
    function gate(u,s,mode){
      if(!mode)return;
      const H=GY+4.93,start=-hw-.69,finish=mode==='half'?.24:hw+.69;
      const yaw=YAW(tq),beam=(p,q,w,c)=>bar('col',p,q,w,c);
      const a=(z,h,off=0)=>{
        const p=P(u+off,z,h);
        if(siteNo!==560674)return p;
        // 限高桿橫越道路。在這個斜交點沿軌道拉桿會變成約三倍長。
        const v=P(u+off,0,h);
        return [v[0]+z*g.dz,h,v[2]-z*g.dx];
      };
      const isBand=mode==='stripe',orange=[599397,599412,659867,660812].includes(siteNo);
      const truss=mode==='ochre'?[.887,.37,.068]:alloy;
      const clear=z=>{const p=a(z,0);return TD(p[0],p[2])>2.87};
      if(!clear(start)||!clear(finish))return;
      for(const z of mode==='half'?[start]:[start,finish]){
        const foot=a(z,GY-.15);
        box('conc',foot[0],foot[1],foot[2],.534,.6,.534,yaw,[.36,.36,.346]);
        if(isBand){
          for(let j=0;j<16;j++)block(u,z,GY+.3+j*.29,.279,.294,.294,yaw,
            orange?(siteNo===659867&&z===finish||j%2?[.99,.318,.044]:black):j%2?yellow:black);
        }else if(mode==='half')box('col',foot[0],GY+.3,foot[2],.318,4.71,.31,yaw,alloy);
        else{
          for(const dx of [-.217,.217])for(const dz of[-.191,.191])
            beam(a(z+dz,GY+.26,dx),a(z+dz,H+.36,dx),.083,truss);
          for(let i=0;i<8;i++){
            const y=GY+.37+.56*i,f=i%2?1:-1;
            for(const e of[-1,1]){
              beam(a(z-.191*f,y,.217*e),a(z+.191*f,y+.56,.217*e),.045,truss);
              beam(a(z+.191*e,y,-.217*f),a(z+.191*e,y+.56,.217*f),.045,truss);
            }
          }
        }
      }
      const n=Math.ceil((finish-start)/((siteNo===560674?1:sn)*.68));
      if(orange){
        const l=a(start,H),r=a(finish,H),length=Math.hypot(l[0]-r[0],l[2]-r[2]);
        beam(l,r,.317,[.624,.233,.055]);
        for(const side of [-1,1]){
          const p=(b,h)=>[b[0]+side*.161*tq.nx,b[1]+h,b[2]+side*.161*tq.nz];
          quad(bl('nlChevron',l[0],l[2]),p(l,-.156),p(r,-.156),p(r,.156),p(l,.156),
            UV(0,length/1.28,0,.533),[tq.nx*side,0,tq.nz*side],[1.42,.536,.363]);
        }
        return;
      }
      for(const k of isBand?[0]:[-.178,.178]){
        if(!isBand)for(const y of [H,H+.46])beam(a(start,y,k),a(finish,y,k),.099,truss);
        for(let j=0;j<n;j++){
          const z=start+(finish-start)*j/n,e=start+(finish-start)*(j+1)/n;
          if(isBand)beam(a(z,H,k),a(e,H,k),.267,j%2?black:yellow);
          else beam(a(z,H+(j%2)*.46,k),a(e,H+(1-j%2)*.46,k),.046,truss);
        }
      }
      if(!isBand&&mode!=='plain'){
        const z=(finish+start)*.5;
        const sign=(i,y,w,h,l,c,m='col')=>{
          const p=a(z+i*(siteNo===560674?1:sn),y,s*(m==='lamp'?.372:.276));
          box(m,p[0],p[1],p[2],w,h,l,siteNo===560674?Math.atan2(-g.dz,g.dx):yaw,c);
        };
        sign(0,H-.151,.16,.712,2.17,black);
        if(siteNo===603524)return;
        // 紅字只能辨識到顏色，保留發光點列，不寫無法辨識的內容。
        for(const y of [.078,.192,.306])for(let j=0;j<7;j++)
          sign((j-3)*.247,H+y,.026,.041,.16,[.48,.052,.026],'lamp');
      }
    }
    function shoulder(s,e0,rh,road){
      const side=s*sg<0?0:1;
      if(road){
        const a=e0+.26*s,b=e0+6.32*s;
        if(siteNo!==609529)grid(Math.min(a,b),Math.max(a,b),hw-.295,x=>rh(x)+.023);
        for(const j of[-1,1]){
          const z=(hw-.055)*j;
          stripe(e0,z,e0+s*6.95,z,.095,x=>rh(x)+.02,white);
        }
      }
      for(const e of[-1,1]){
        if(siteNo===611150||siteNo===613333)continue; // 路肩在支路入口中斷
        const z=(hw+.294)*e,start=e0+.32*s/sn,stop=start+s*Math.min(6.6,6/sn);
        const p=v(start,z,rh),q=v(stop,z,rh);
        if(Math.min(TD(p[0],p[2]),TD(q[0],q[2]))>1.86)warning(p,q,.669,.306);
      }
      const mode=sites[siteNo][side];
      const a=e0+s*(siteNo===560674?18.8:siteNo===660812?5.06:mode==='stripe'?6.48:8.7);
      gate(a,s,mode);
    }
    return {arm,shoulder};
  }
  return {site,init,releaseArm,detail};
})();
