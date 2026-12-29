// 洞門按 217 次能判讀的外觀建模。S 表、N 表和兩股共用的隧道長度都沿用圖磚。
// 14:40 新崇德、16:46 新清水、18:20 新和仁、22:45 新和平、29:03 新觀音、
// 34:49 新武塔、37:40 南澳、40:52 新東澳、41:14 新永春、44:13 起新蘇澳四處。
const linkPortal=(()=>{
  const concrete=[.586,.563,.491],iron=[.145,.137,.119],cable=[.056,.05,.046];
  const dims={
    新崇德隧道:[5.14,8.65],新清水隧道:[5.3,8.55],新和仁隧道:[5.7,8.6],
    新和平隧道:[7.85,10.45],新觀音隧道:[8.8,10.64],新武塔隧道:[6.5,8.88],
    南澳隧道:[6.35,9.18],新東澳隧道:[6.5,8.88],新永春隧道:[10.5,9.46]
  };
  function face(t,r,s){
    const name=r[3],size=dims[name];
    if(!size||brOn||LF===LFn)return false;
    linkArt.init();
    const [width,top]=size,two=r[4]===18,round=['新武塔隧道','新東澳隧道'].includes(name);
    const spring=two?2.6:3.5,rise=two?5.5:3.25,cx=two?nOff(s)/2:0,radius=two?cx+3.6:2.95;
    const {B,P,rod}=linkArt.frame(t),q=gat('S',s),front=[-q.dx,0,-q.dz];
    const pos=(x,h,z=.09)=>P(s-z,cx+x,h);
    const surface=(mat,a,b,c,d,color,n=front)=>{
      const uv=[a,b,c,d].flatMap(([x,y])=>[x/6,y/5]);
      const p=pos(...a);quad(bl(mat,p[0],p[2]),p,pos(...b),pos(...c),pos(...d),uv,n,color);
    };
    const arc=[],rim=round?.76:.49;
    arc.push([-radius,-.83,-1,0]);
    for(let j=0;j<=20;j++){
      const a=Math.PI*j/20,nx=-Math.cos(a),ny=Math.sin(a);
      arc.push([nx*radius,spring+ny*rise,nx,ny]);
    }
    arc.push([radius,-.83,1,0]);
    const outward=([x,h,dx,dy],z)=>[x+dx*rim,h+dy*rim,z];
    const aged=name==='新清水隧道'||name==='南澳隧道',dirty=aged?[.26,.254,.233]:name==='新觀音隧道'?[1.054,.957,.786]:concrete;
    const lip=round?[.354,.336,.31]:dirty;
    const crown=x=>top-Math.max(0,Math.abs(x)-(name==='新永春隧道'?3.1:width*.55))*
      (name==='新永春隧道'?.7:name==='新觀音隧道'?.52:.32);
    const outside=(x,y)=>round?[x,y,-.24]:[x,y];
    for(let i=1;i<arc.length;i++){
      const a=arc[i-1],b=arc[i],inner=v=>[v[0],v[1],.31],A=outward(a,.31),D=outward(b,.31);
      const n=[-q.nx*(a[2]+b[2]),-a[3]-b[3],-q.nz*(a[2]+b[2])];
      const v=.74+.35*rand217(s+i);
      surface('nlPortal',inner(a),inner(b),D,A,linkArt.scale(lip,v));
      surface('nlCast',inner(a),inner(b),[b[0],b[1],-.44],[a[0],a[1],-.44],linkArt.scale(lip,.51),n);
      surface('nlCast',A,D,outward(b,-.32),outward(a,-.32),linkArt.scale(lip,.73),n.map(x=>-x));
      if(i===1||i===arc.length-1)continue;
      const mat=round?'cnp':'nlPortal',color=round?[1.2,1.17,1]:dirty;
      const y=x=>round?top+1.55+Math.abs(x*.09):crown(x);
      surface(mat,outside(A[0],A[1]),outside(D[0],D[1]),outside(D[0],y(D[0])),outside(A[0],y(A[0])),color);
      if(round&&i%3===1){
        const a1=outward(a,.335);
        bar('col',pos(...inner(a)),pos(...a1),.017,iron);
      }
    }
    for(const d of [-1,1]){
      const x=d*(radius+rim),w=d*width,edge=round?d*12.4:w;
      const color=round?[1.08,1.12,1]:dirty;
      surface(round?'cnp':'nlPortal',outside(x,-.85),outside(edge,-.85),
        outside(edge,round?12.7:crown(w)),outside(x,round?top+1.55+Math.abs(x*.09):crown(x)),color);
      const foot=d*(radius+rim*.57),h=round?1.68:2.94;
      const stain=name==='新永春隧道'?[.385,.177,.086]:linkArt.scale(lip,.65);
      surface('nlPortal',[d*radius,-.76,.34],[x,-.76,.34],[x,h,.34],[d*radius,h,.34],stain);
      if(name==='新永春隧道'){
        surface('nlPortal',[x,-.76,.14],[d*5,-.76,.14],[d*5,2.35,.14],[x,3.35,.14],[.375,.204,.123]);
      }
      if(round){
        // 裸露的拱圈及向外撇的兩個基腳。
        surface('nlCast',[x,-.66,.33],[x+d*.92,-.66,.57],[x+d*.24,1.97,.4],[x,2.44,.33],lip);
        for(const y of [3.9,4.14]){
          const z=d*((radius+rim*.7)*Math.sqrt(1-((y-spring)/(rise+rim*.7))**2));
          B(s-.37,cx+z,y,.39,.124,.19,iron);
        }
      }else{
        surface('nlCast',[w,-.82],[w,crown(w)],[w,crown(w),-1.6],[w,-.82,-1.6],dirty,[q.nx*d,0,q.nz*d]);
        if(['新和平隧道','新崇德隧道','南澳隧道'].includes(name)){
          const rise=3.04;
          const x0=d*(radius+rim*.94),x1=x0+3.94*d;
          const wing=linkArt.scale(dirty,.73);
          surface('nlPortal',[x0,-1.34,.34],[x1,-1.34,7.2],[x1,.62,7.2],[x0,rise,.34],
            wing,[-q.nx*d,0,-q.nz*d]);
          bar('col',pos(x0,rise,.35),pos(x1,.62,7.2),.13,wing);
        }
      }
      // 洞門邊的電纜、束帶與支座。只在能從畫面確認的一邊做加強。
      if(!round&&name!=='新和仁隧道'&&name!=='新觀音隧道'){
        const cableH=1.6;
        for(const v of [0,.073]){
          bar('col',pos(d*(radius-.19),cableH+v,-1.55),pos(d*(radius+.15),cableH+.32+v,.51),.044,cable);
          bar('col',pos(d*(radius+.15),cableH+.32+v,.51),pos(d*(width-.38),cableH+.79+v,.24),.048,cable);
        }
        B(s-.44,cx+foot,cableH+.11,.22,.43,.14,iron);
      }
      if(d===(name==='南澳隧道'||name==='新觀音隧道'?1:name==='新永春隧道'?-1:0)){
        const o=cx+d*(radius+(two?2.22:1.24)),color=[.242,.229,.206],h=crown(o-cx)+.79;
        for(const u of [-.28,.28])rod([s-.56,o+u,.06],[s-.56,o+u,h],.058,color);
        for(let y=.3;y<h;y+=.37)rod([s-.56,o-.28,y],[s-.56,o+.28,y],.045,color);
        for(let y=2;y<h;y+=.96)for(let i=0;i<7;i++){
          const h0=j=>[s-.56-.63*Math.sin(j*Math.PI/7),o+.36*Math.cos(j*Math.PI/7),y];
          rod(h0(i),h0(i+1),.031,color);
          if(i===2||i===5)rod(h0(i),[...h0(i).slice(0,2),Math.min(h,y+.96)],.026,color);
        }
      }
    }
    if(['新崇德隧道','南澳隧道'].includes(name)){
      const w=name==='新崇德隧道'?2.57:3.38;
      B(s-.06,cx,7.02,w*2,top-6.66,.15,dirty,'nlPortal',5);
      for(const y of [7.05,top+.35])B(s-.17,cx,y,2*w+.4,.14,.41,linkArt.scale(dirty,.66),'nlCast');
    }
    if(name==='新清水隧道'){
      // 16:46 擋石網在洞門後方，沿山勢向上。
      const ink=[.125,.212,.161];
      for(const h of [.11,.71,1.21])rod([s+.58,-5.24,top+h],[s+1.75,5.18,top+h+.82],.06,ink);
      for(let x=-5;x<=5;x+=1.4)rod([s+1.16+x*.112,x,top-.4],[s+1.16+x*.112,x,top+1.62+x*.079],.08,ink);
    }
    if(name==='新觀音隧道')guanyin(t,s,cx,radius);
    plants(t,r,s,round?radius+rim:width,top,crown,round);
    if(name==='新和仁隧道')shed(t,s,24.2);
    if(round)archFrames(t,s,cx,radius,rise,spring,rim,name==='新武塔隧道');
    else observedPlaque(t,r,s);
    return true;
  }
  // 29:03.4 入口左是貼山斜牆，右側爬梯下露出箱體，拱圈上各有兩個電纜托座。
  function guanyin(t,s,cx,radius){
    const {B,P,rod,face}=linkArt.frame(t),q=gat('S',s),slab=[.737,.667,.546],ivory=[1.19,1.057,.748];
    const w=-3.89;
    face('nlPortal',[s-.33,w-.21,-1.28],[s-18.18,w-2.393,-1.36],
      [s-18.18,w-4.692,1.81],[s-.33,w-2.779,6.73],[q.nx,.375,q.nz],slab,3,1.11);
    face('nlPortal',[s-.32,w-.231,-.87],[s-.32,w-2.779,6.73],[s-.09,w-2.779,6.73],
      [s-.09,w-.231,-.87],[q.nx,.375,q.nz],slab,.086,1.12);
    for(const d of [-1,1]){
      for(const y of [6.236,6.923]){
        const x=cx+d*(radius+.65)*Math.sqrt(1-((y-2.6)/6.4)**2);
        B(s-.389,x,y,.361,.158,.361,iron);
        rod([s-.564,x,y+.045],[s-5.8,x+d*1.401,y+.501],.034,cable);
        rod([s-5.8,x+d*1.401,y+.501],[s-13.6,x+d*2.27,y+.721],.031,cable);
      }
    }
    const o=-3.712;
    B(s-2.405,o,-.55,.709,1.679,1.687,ivory);
    B(s-2.405,o,1.107,.807,.078,1.795,slab);
    for(const k of [-1,1]){
      B(s-2.405+k*.413,o+.376,.22,.061,.71,.372,iron);
      B(s-2.405+k*.413,o+.418,.306,.023,.514,.258,cable);
    }
    const x=nOff(s)+4.16;
    B(s-.438,x,2.342,.435,2.611,.266,slab);
    B(s-.481,x,4.225,.547,1.279,.543,[.953,.918,.824]);
    for(const v of [-.23,.21])B(s-.65,x+v,.211,.217,1.163,.316,iron);
    for(const h of [1.226,1.301,1.382]){
      rod([s+1.47,-3.441,h],[s-.37,-3.545,h+.097],.064,cable);
      rod([s-.37,-3.545,h+.097],[s-2.971,-4.116,h+.077],.068,cable);
      rod([s-2.971,-4.116,h+.077],[s-4.45,-4.34,h-.156],.063,cable);
      rod([s-4.45,-4.34,h-.156],[s-4.64,-4.46,-.505],.066,cable);
    }
    const label=-3.336;
    B(s-.429,label,1.033,.326,.431,.096,[.748,.364,.067]);
    observedPanel(t,s-.432,label,.385,.357,1.342,'nrGuanyinWalk',(c,w,h)=>{
      c.fillStyle='#eee7ce';c.fillRect(0,0,w,h);
      c.fillStyle='#8f3326';c.fillRect(0,h*.02,w,h*.027);
      [...'禁止行人通行'].forEach((v,i)=>tx_(c,v,w*.5,h*(.127+i*.153),h*.131,'#292523',700));
    },false);
    B(s-.363,x+.737,.684,.273,.656,.11,[.821,.842,.796]);
  }

  // 34:49.85、40:52.9。五個細框分開嵌在拱圈上，中央高、兩端低，框內字跡不清。
  function archFrames(t,s,cx,radius,rise,spring,rim,wuta){
    const {rod,B}=linkArt.frame(t),chalk=wuta?[.894,.828,.706]:[1,.971,.839];
    const rx=radius+rim*.5,ry=rise+rim*.5;
    for(let j=-2;j<=2;j++){
      const a=j*.172,si=Math.sin(a),co=Math.cos(a);
      const corner=(u,h)=>[s-.345,cx+(rx+h)*si+u*co,spring+(ry+h)*co-u*si];
      for(const d of [-1,1]){
        rod(corner(-.188,.15*d),corner(.188,.15*d),.029,chalk);
        rod(corner(.177*d,-.149),corner(.177*d,.148),.028,chalk);
      }
    }
    if(wuta){
      const y=spring+rise+rim,rail=[.745,.758,.692];
      B(s,cx,y-.095,2.21,.116,.48,[.433,.437,.387],'nlCast');
      for(const h of [.12,.75])rod([s-.236,cx-1.075,y+h],[s-.236,cx+1.075,y+h],.048,rail);
      for(let j=-6;j<=6;j++)rod([s-.236,cx+j*.178,y],[s-.236,cx+j*.178,y+.75],j%6?.026:.051,rail);
    }
  }
  function plants(t,r,s,w,h,crown,round){
    const cx=r[4]===18?nOff(s)/2:0,q=gat('S',s),R=rand217;
    const angle=Math.atan2(q.nz,q.nx);
    // 用拱圈外法線找枝葉的位置，葉片向兩邊展開也不能穿進列車淨空。
    if(round)for(let j=0;j<120;j++){
      const a=R(s+j)*Math.PI,outer=R(s-j*13+6)*4.7;
      const scale=.5+.5*R(s+j+15),x=Math.cos(a)*(w+outer+1.05);
      const y=2.6+Math.sin(a)*(6.41+outer+.34);
      const h=(2.6+3.15*scale)*(Math.sin(a)*.35+.8);
      const p=PT_(t,s-.07-.53*R(s+j*6),cx+x,y-h*.18);
      linkTerrain.leaf(p,angle,2.65+scale*1.68,h,s+j,[.88+scale*.4,1.04+scale*.36,.68]);
    }
    if(!round)for(let x=-w;x<w;x+=.48+R(s+x)*.79){
      const v=R(s-x),a=x/w;
      if(r[3]==='新崇德隧道'&&Math.abs(x)<2.6)continue;
      {
        const y=crown(x);
        const p=PT_(t,s+.25,cx+x,y-.24);
        linkTerrain.leaf(p,angle,2.5+R(s+x+7)*2,.92+v*1.76,s+x,[.82,1.03,.64]);
        if(Math.abs(a)>.66&&R(s+x*4)>.28){
          const d=.31+1.92*v;
          card(...PT_(t,s-.24,x+cx,y-d),q.nx,q.nz,1.4,d+.28,'ivy',0,1,[.67,.74,.52]);
        }
      }
    }
    for(const sign of [-1,1]){
      if(r[3]==='新觀音隧道'&&sign>0)continue;
      for(let j=0;j<23;j++){
        const u=R(s+sign*j+17),y=R(s-j*5+sign)*h-1.16;
        const width=round?Math.max(4.65,w*Math.sqrt(Math.max(0,1-((Math.max(y,2.6)-2.6)/6.27)**2))):w;
        const p=PT_(t,s-.35-R(j+s)*1.55,cx+sign*(width+(round?2:1)+u*4),y);
        linkTerrain.leaf(p,angle,4.5+u*2.94,3.03+u*3.82,s+j,[.82+u*.14,.95+u*.17,.71]);
      }
    }
  }
  // 大清水溪後的 H 型鋼棚。腹板、翼板和角撐有各自的厚度，天花板下可看見縱樑。
  function shed(t,s,len){
    linkArt.init();
    const {B,rod}=linkArt.frame(t),a=s-len,d=.23,c=[.392,.414,.428],v=[.206,.225,.241];
    const n=Math.round(len/4),step=len/n;
    lbox(t,'nlTin',a-.28,s+.2,-3.84,3.84,6.95,7.17,[.375,.383,.364],3.2);
    for(let o=-3.14;o<3.24;o+=.9)lbox(t,'col',a,s,o-.042,o+.042,6.74,6.95,v);
    for(let j=0;j<=n;j++){
      const x=a+step*j-(j===n?.35:0);
      B(x,0,6.36,7.48,.49,.13,v);
      for(const y of [6.32,6.8])B(x,0,y,7.58,.075,.41,c);
      for(const sign of [-1,1]){
        const o=sign*3.37;
        B(x,o,-.76,.12,7.31,.365,v);
        B(x,o,-.72,.78,1.11,.84,concrete,'nlCast');
        for(const z of [-d,d])B(x+z,o,.28,.38,6.21,.07,c);
        rod([x,o,4.15],[x,o-sign*1.25,6.38],.2,c);
        if(j===n)continue;
        const end=Math.min(s-.35,x+step);
        rod([x,o,3.04],[end,o,3.04],.163,c);
        rod([x,o,5.02],[end,o,6.46],.16,c);
        if(j%2===1||sign<0&&j>1)for(const dir of [-1,1])
          rod([x,o,dir<0?.42:6.15],[end,o,dir>0?.42:6.15],.144,v);
        else rod([x,o,6.09],[end,o,3.03],.16,v);
      }
    }
    for(const sign of [-1,1]){
      const o=3.6*sign;
      lbox(t,'col',a-.2,s,o-.13,o+.13,6.39,6.81,c);
      lbox(t,'nlCast',a-.76,s,o-.5,o+.5,-1.21,-.06,[.38,.375,.362]);
    }
    linkArt.shade(t,a-.8,s,-3.87,3.87,-.148);
  }
  // 新清水出口 18:13～15。右牆上排橫向小窗有內緣，左側是較早收尾的上牆。
  function* gallery(t,r,a,b){
    linkTunnel.init();
    const {B,P,rod,face}=linkArt.frame(t),y=6.7,x=3.29;
    const plaster=[.598,.587,.55],faded=[.377,.372,.35],ink=[.102,.096,.091];
    const pitch=(r[1]-r[0])/30,L=Math.min(b,r[1]-11);
    lbox(t,'nlCast',a,b,-5.26,4.1,y,y+.79,[.73,.724,.672],6);
    for(const o of [-1.38,1.38])lbox(t,'col',a,b,o-.166,o+.166,6.56,y,[.32,.307,.299]);
    lbox(t,'nlCast',a,b,-4.38,-3.3,-.74,3.2,[.291,.284,.266],6);
    if(a<L)lbox(t,'nlCast',a,L,-4.14,-3.39,3.2,y,plaster,5);
    lbox(t,'nlCast',a,b,x,3.98,-.74,3.68,plaster,6);
    lbox(t,'nlCast',a,b,x,3.98,4.64,y,plaster,6);
    for(const h of [.92,1.27,2.44])lbox(t,'nlCast',a,b,x-.13,x+.23,h,h+.155,faded);
    for(const o of [-3.31,2.64])lbox(t,'nlCast',a,b,o,o+.68,-.56,-.153,faded);
    for(let j=0;j<30;j++){
      const s=r[0]+(j+.5)*pitch;
      if(s<a||s>=b)continue;
      const h=4.16,q=gat('S',s),n=[-q.nx,0,-q.nz];
      const edge=(i,inner)=>{
        const v=(i+.5)*Math.PI/6,dx=Math.cos(v),dy=Math.sin(v);
        const k=1/Math.max(Math.abs(dx),Math.abs(dy));
        return inner?[s+dx*.473,h+dy*.232]:[s+dx*k*pitch*.5,h+dy*k*.48];
      };
      const at=([u,v],o=x)=>[u,o,v];
      for(let i=0;i<12;i++){
        const a1=edge(i,true),b1=edge(i+1,true),A=edge(i,false),D=edge(i+1,false);
        face('nlCast',at(a1),at(b1),at(D),at(A),n,plaster,.23,.24);
        const outer=([u,v])=>[s+(u-s)*2.2,3.59,h+(v-h)*1.46];
        face('nlCast',at(a1),outer(a1),outer(b1),at(b1),
          [q.dx*(s-a1[0]),h-a1[1],q.dz*(s-a1[0])],[.86,.87,.83],.2,.1);
      }
      face('nlDaylight',[s-1.13,3.59,3.76],[s+1.13,3.59,3.76],[s+1.13,3.59,4.56],[s-1.13,3.59,4.56],
        n,[.472,.631,.899]);
      for(let k=0;k<3;k++)for(const o of [-1.38,1.38])
        B(s+(k-1)*pitch/3,o,6.515,.277,.049,.42,ink,'col',1,true);
      for(const o of [-3.15,3.17])for(const y0 of [1.38,2.28]){
        rod([s-pitch/2,o,y0],[s+pitch/2,o,y0],.053,cable);
        B(s,o,y0-.11,.21,.083,.067,iron);
      }
      // 斜面扶壁承托明隧道頂，順行股外觀可見。
      for(const d of [-1,1]){
        const z=s+d*.27;
        face('nlCast',[z,3.93,-.76],[z,6.27,-1.54],[z,4.11,y+.64],[z,3.93,y+.64],
          [q.dx*d,0,q.dz*d],faded,.44,1.43);
      }
      face('nlCast',[s-.27,6.27,-1.54],[s+.27,6.27,-1.54],[s+.27,4.11,y+.64],[s-.27,4.11,y+.64],
        [q.nx,.29,q.nz],concrete,.11,1.62);
      if(j%5===4)yield;
    }
    if(b===r[1]){
      B(b-.19,-.54,y-.22,9.42,1.21,.51,plaster,'nlCast',4,true);
      B(b-10.86,-3.72,3.13,.81,3.66,.43,faded,'nlCast');
    }
  }
  // 新蘇澳四座洞門的突出段。原先洞身外另有一層草坡蓋到內緣，
  // 入口會看見兩條綠縫。內側直接銜接洞身斷面，外側才接到山坡。
  function suaoHood(t,r,s,d){
    linkArt.init();
    const {P,B}=linkArt.frame(t),n=mob?14:20,end=s+5.5*d;
    const q=gat('S',end),front=[q.dx*d,0,q.dz*d];
    function ring(x,w,h,rise){
      const line=[[x,-w,-.75]];
      for(let j=0;j<=n;j++){
        const a=j*Math.PI/n;
        line.push([x,-w*Math.cos(a),h+rise*Math.sin(a)]);
      }
      line.push([x,w,-.75]);
      return line;
    }
    const bore=ring(s,2.95,3.5,3.25),opening=ring(end,3.05,3.4,3.5);
    const rim=ring(end,3.75,3.4,4.25),outer=ring(s,3.75,3.4,4.25);
    const slope=outer.map(([u,x,y],i)=>{
      const edge=i<2||i>n;
      return [u,edge?Math.sign(x)*6.65:x*6.65/3.75,edge?y:9.18];
    });
    const panel=(m,a,b,c,e,normal,color)=>{
      const p=P(...a);
      const uv=[a,b,c,e].flatMap(([u,x,y])=>[(x+u-s)/5.5,(y+.37*x)/5.5]);
      quad(bl(m,p[0],p[2]),p,P(...b),P(...c),P(...e),uv,normal,color);
    };
    for(let i=0;i<=n+1;i++){
      const j=i+1,angle=Math.min(Math.PI,Math.max(0,(i-.5)*Math.PI/n));
      const normal=[-q.nx*Math.cos(angle),Math.sin(angle),-q.nz*Math.cos(angle)];
      panel('nlCast',bore[i],opening[i],opening[j],bore[j],normal.map(v=>-v),[.365,.344,.321]);
      panel('nlCast',outer[i],rim[i],rim[j],outer[j],normal,[.393,.384,.35]);
      panel('nlPortal',opening[i],opening[j],rim[j],rim[i],front,
        linkArt.scale([.75,.728,.667],.83+.19*rand217(s+i)));
      panel('cnp',outer[i],outer[j],slope[j],slope[i],front,[.92,1.044,.784]);
    }
    // 兩個拱腰外的上角補齊，山坡不能跨過拱形洞口。
    for(const i of [1,n+1]){
      const [u,x]=slope[i],corner=[u,x,9.18],j=i===1?2:n;
      panel('cnp',slope[i],corner,slope[j],slope[j],front,[.92,1.044,.784]);
    }
    if(d>0)return;
    portal217(t,r,end);
    observedPlaque(t,r,end);
    if(r[3]==='新蘇澳四號隧道'){
      for(const o of [-3.4,3.4])B(end-.052,o,.75,.16,.36,.062,[.9,.42,.06]);
      B(end-.055,3.4,1.247,.202,.299,.071,[.88,.854,.749]);
    }
  }
  return {face,shed,gallery,suaoHood};
})();
