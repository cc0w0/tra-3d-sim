// 花蓮至蘇澳新。沿用遊戲 S，右側通常從 N 股再向外量，分線時以 S 註記。
// 不使用全域 rnd，以免新增草叢後影響舊建物、列車或其他圖磚的隨機順序。
function rand217(x){
  const n=Math.sin(x*17.127+13.9)*42841.97;
  return n-Math.floor(n);
}

// 36:06 的兩面標誌與電車線支柱共桿。把最近的一組推估桿拆成左右單臂，
// 各自對齊原有的牌位，後續懸臂、支柱與接觸線仍由 catenary 產生。
function masts217(t){
  if(brOn)return;
  const first=window.R3DATA.first217;
  if(first){
    const [lo,hi]=t.s;
    // 使用同一個 S 投影，不依賴相鄰圖磚的載入順序，也不改柱位。
    if(first[lo]&&t.cat.length&&ptN(t,t.cat[0][0],t.cat[0][1])<lo)t.cat.shift();
    if(first[hi]){
      const [x,z,...rest]=first[hi],u=x-t.o[0],v=z-t.o[1];
      if(ptN(t,u,v)<hi)t.cat.push([u,v,...rest]);
    }
  }
  if(t.s[0]!==559200)return;
  const boards=observedLine.boards.filter(r=>r[3]==='南澳桿');
  const at=t.cat.findIndex(c=>Math.abs(ptN(t,c[0],c[1])-559820)<3);
  if(at<0||boards.length!==2)return;
  t.cat.splice(at,1,...boards.map(([s,,o])=>{
    const [x,,z,q]=LF(t,s,0);
    return [x,z,q.nx,q.nz,0,[[o<0?0:nOff(s)]]];
  }));
}

function bridgeRail217(t,a,b,offset,c,height){
  const p=(s,y)=>LF(t,s,offset(s),y).slice(0,3);
  for(const y of [.12,height])bar('conc',p(a,y),p(b,y),.125,c);
  const count=Math.ceil((b-a)/3.1);
  for(let i=0;i<count;i++){
    const u=a+i*(b-a)/count;
    bar('conc',p(u,-.52),p(u,height+.07),.155,c);
  }
}

// 以相同材質併入圖磚。橋欄透空，牆身與牆頂網、鐵柵分開處理。
function* edges217(t){
  const grey=[.44,.44,.42],rust=[.33,.19,.10],green=[.13,.37,.24];
  for(const [a,b,o,type,height,ref] of observedLine.edges){
    const lo=Math.max(a,t.s[0]),hi=Math.min(b,t.s[1]);
    if(lo>=hi)continue;
    const lateral=s=>o>0&&ref!=='S'?o+nOff(s):o;
    const y=ref==='高'?(a<525000?7.45:8.72):GY;
    for(let u=lo;u<hi;u+=9){
      const e=Math.min(u+9,hi),s=(u+e)*.5,d=lateral(s);
      if(t.XG.some(g=>Math.abs(g.s-s)<11))continue;
      const at=(x,h)=>LF(t,x,lateral(x),h).slice(0,3);
      if(type==='橋欄'){bridgeRail217(t,u,e,lateral,[.33,.32,.30],.57);continue}
      if(type==='步道'||type==='緣石'){
        const width=type==='步道'?.82:.19;
        lbox(t,'conc',u,e,d-width/2,d+width/2,GY-.35,type==='步道'?-.15:-.11,grey);
        continue;
      }
      let base=y;
      if(type.includes('牆')||type==='板柵'){
        const tall=height??(type==='花牆'?1.08:type==='牆欄'?.54:1.72);
        const color=type==='暗牆'?[.145,.14,.135]:type==='苔牆'?[.27,.29,.22]:
          type==='板柵'?[.23,.34,.33]:grey;
        lbox(t,type==='板柵'?'corr':'conc',u,e,d-.12,d+.12,y-.7,y+tall,color);
        base=y+tall;
        if(type==='花牆'){
          for(const sign of [-1,1])for(let i=0;i<4;i++){
            const x=u+i*(e-u)/4,z=u+(i+1)*(e-u)/4;
            const p=v=>LF(t,v,d-.16*Math.sign(d),base-.54).slice(0,3);
            const mid=p((x+z)/2);mid[1]+=sign*.42;
            for(const v of [x,z])bar('col',p(v),mid,.09,[.22,.21,.2]);
          }
          continue;
        }
        if(type==='牆柵')lbox(t,'corr',u,e,d-.08,d+.08,base,base+1.25,[.4,.42,.41]);
        if(type!=='牆網'&&type!=='牆欄')continue;
      }
      if(type==='網'||type==='牆網'){
        rail9(t,u,e,lateral,base,'fen3',type==='網'?(height||1.5):1.2,green);
        if(a>526198&&a<526228){
          for(let v=u;v<e;v+=.47)bar('col',at(v,base),at(v,base+height),.019,green);
        }
        continue;
      }
      const c=type==='綠欄'?green:type==='鏽欄'||type==='牆欄'?rust:
        type==='白欄'?[.88,.89,.85]:grey;
      const top=base+(height&&type!=='牆欄'?height:1.05);
      if(type==='警欄'){
        for(let v=u;v<e;v+=.65)bar('col',at(v,top),at(Math.min(v+.65,e),top),.17,Math.floor((v-u)/.65+.1)%2?[.07,.07,.055]:[.86,.58,.02]);
      }else for(const z of [base+.47,top])bar('col',at(u,z),at(e,z),.06,c);
      for(let x=u;x<e;x+=2.95)bar('col',at(x,base-.14),at(x,top+.08),type==='矮柱'?.14:.075,c);
    }
    yield;
  }
  // 36:11.1 左側局部設備台，與前段緣石分開。
  if(t.s[0]===559200){
    platform217(t);
    // 36:23.3 門架上的走道與欄杆
    const s=560300;
    for(const o of [-4.1,8.3])lbox(t,'steel',s-.16,s+.16,o-.16,o+.16,GY-.35,7.55,grey);
    lbox(t,'steel',s-.5,s+.5,-4.4,8.6,7.3,7.58,grey);
    for(const x of [s-.45,s+.45]){
      const p=(o,y)=>LF(t,x,o,y).slice(0,3);
      for(const h of [8.05,8.54])bar('steel',p(-4.4,h),p(8.6,h),.055,grey);
      for(let o=-4.4;o<8.61;o+=1.3)bar('steel',p(o,7.56),p(o,8.55),.045,grey);
    }
  }
}

// 36:11.1 畫面左前方。近端有下行扶手，軌道側留金屬橫桿。
// 此幀相機約在 S559949，平台仍在左前方，前緣依畫面占比估算。
const platformStart217=559962;
function platform217(t){
  const a=platformStart217,b=a+5.2,left=-7.5,right=-4.15,y=-.15;
  const beam=[.29,.30,.27],rail=[.73,.73,.65],paint=[.34,.29,.20];
  const line=(s,o,h,u,p,k,w=.052,c=rail)=>
    bar('col',PT_(t,s,o,h),PT_(t,u,p,k),w,c);
  lbox(t,'col',a,b,left,right,y-.14,y,[.53,.51,.44]);
  for(const o of [left+.12,right-.12]){
    line(a,o,y-.25,b,o,y-.25,.18,beam);
    for(const x of [a+.18,(a+b)/2,b-.18]){
      line(x,o,-2.65,x,o,y,.16,beam);
      line(x,o,-.98,x+(x<b-.5?.59:-.59),o,y-.22,.09,beam);
    }
    for(let i=0;i<=4;i++){
      const x=a+i*(b-a)/4;
      line(x,o,y,x,o,y+1.07);
    }
    for(const h of [y+.53,y+1.05])line(a,o,h,b,o,h);
  }
  for(const x of [a,b]){
    line(x,left+.08,y-.18,x,right-.08,y-.18,.17,beam);
    for(const o of [left+.12,right-.12]){
      line(x,o,-1.35,x,o+(o<-6?.88:-.88),y-.21,.085,beam);
    }
    for(const h of [y+.53,y+1.05])line(x,left+.12,h,x,right-.12,h);
    for(const o of [-6.4,-5.25])line(x,o,y,x,o,y+1.05);
  }
  for(const o of [left+.12,left+1.1])line(a-1.36,o,-.68,a,o,y+1.05);
  for(let i=1;i<=6;i++)line(a-i*.22,left+.12,y-i*.22,a-i*.22,left+1.1,y-i*.22,.09,beam);
  // 外側長草，保留扶手前方的空隙。
  const q=LF(t,a,0)[3];
  for(let i=0;i<16;i++){
    const p=PT_(t,a-3+i*.52,-8.75-rand217(i),-1.4);
    card(...p,q.nx,q.nz,2.6,1.9+rand217(i+6),'b1',0,1,[1,.97,.59]);
  }
  // 褐色機箱與分開的門板。沒有讀到標籤。
  const x=b-1.49;
  lbox(t,'col',x,x+.84,-6.86,-4.98,y,y+1.93,paint);
  lbox(t,'col',x-.09,x+.92,-6.93,-4.91,y+1.93,y+2.01,[.27,.22,.16]);
  for(const o of [-6.84,-5.91]){
    lbox(t,'col',x-.04,x,o,o+.89,y+.12,y+1.88,[.42,.37,.26]);
    const h=o+(o<-6?.79:.1);
    line(x-.07,h,.61,x-.07,h,.83,.047,[.13,.12,.11]);
  }
}

// 四層依次為近軌高草、灌木、次生林、坡面樹冠。避開道岔、月台、橋和號誌視線。
function* verges217(t,src=observedLine){
  const bands=src.verges.filter(([a,b])=>a<t.s[1]&&b>t.s[0]);
  const fixtures=src.fixtures.filter(([s])=>s>=t.s[0]-1&&s<t.s[1]+8);
  const block=src.boards.filter(([s])=>s>=t.s[0]-24&&s<t.s[1]+24);
  const gaps=[...LI.br,...LI.mt,...LI.st.map(st=>st.S)].filter(([a,b])=>a<t.s[1]&&b>t.s[0]);
  let calls=0;
  const R=rand217;
  for(let x=t.s[0];x<t.s[1];x+=mob?2.65:1.9){
    if(gaps.some(([a,b])=>x>=a-2&&x<b+1)||t.XG.some(q=>Math.abs(q.s-x)<14))continue;
    for(const side of [-1,1]){
      let level=0;
      for(const band of bands)if(x>=band[0]&&x<=band[1])level=Math.max(level,band[side<0?2:3]);
      if(!level)continue;
      if(side<0&&x>=platformStart217-12&&x<=platformStart217+8)continue; // 設備台與扶手
      if(x>=526198&&x<526229)continue; // 橋前只留低草與網
      if(fixtures.some(([s,o])=>o*side>0&&Math.abs(o)<9&&x>s-10&&x<s+1))continue;
      if(side>0&&x>=559805&&x<559826)continue; // 36:06.3～07 碎石空地
      const s=x+R(x+side),seed=Math.floor(x)*side;
      const near=block.some(([v,,o])=>o*side>0&&v>s-1&&v<s+15);
      const n=nOff(s),origin=side<0||n>12?0:n;
      const patch=(dist,h,w,layer)=>{
        const o=origin+side*dist,[px,,pz,q]=LF(t,s,o);
        if(t.TD&&t.TD(px,pz)<1.7+w*.5||t.O0?.(px,pz,.5))return;
        const y=mtY(t,s,o);
        if(y==null||y<-3||mtTo(s,o))return;
        const k=seed+layer*17,u=R(k+5);
        const uv=layer===0?TUF(R(k+3)<.13,R(k+2)*4|0):layer===1?BUS(R(k+1)*4|0):vuv(VK[R(k+1)*3|0]);
        const c=.66+.44*u,shade=layer===0?[1.08*c,1.08*c,.66*c]:[.79*c,.98*c,.78*c];
        const bottom=(layer===0?Math.max(-1.15,Math.min(y,-.3)):y)-.1*h;
        const draw=a=>{
          const dx=Math.cos(a)*w/2,dz=Math.sin(a)*w/2;
          quad(bl('veg',px,pz),[px-dx,bottom,pz-dz],[px+dx,bottom,pz+dz],
            [px+dx,bottom+h,pz+dz],[px-dx,bottom+h,pz-dz],
            [uv[0],uv[2],uv[1],uv[2],uv[1],uv[3],uv[0],uv[3]],null,shade,VN);
        };
        const angle=Math.atan2(q.nz,q.nx)+(R(k+7)-.5)*1.44;
        draw(angle);
        if(!mob&&layer<2&&level===3)draw(angle+1.42);
      };
      patch(3.05+R(seed+3)*.95,near?.66:.86+R(seed+1)*1.14,2.45,0);
      if(level>1){
        if(!near||s>575860&&s<575890)patch(5+R(seed+2)*1.75,1.8+R(seed+3)*2.9,5.5,1);
        if(R(seed+4)<(level===3?.59:.27))patch(9+R(seed+6)*5,4.8+R(seed+7)*6,7.8,2);
        if(level===3&&R(seed+5)<(mob?.2:.35))patch(16+R(seed+8)*12,7+R(seed+9)*7,11,3);
      }
      if(++calls%64===0)yield;
    }
  }
}

// 沿用軌枕材質，向外側逐漸退去鏽色。按原網格整批替換，不另疊一層。
function ballast217(){
  if(M.track217)return;
  NOCAST.add('track217');
  const m=M.track217=M.track.clone();
  m.color=M.track.color; // 共用晝夜及洞內亮度
  m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float edge=smoothstep(.27,.50,abs(vMapUv.x-.5));
      float tint=smoothstep(.0,.07,vColor.r-vColor.b);
      vec3 neutral=vec3(dot(diffuseColor.rgb,vec3(.36,.48,.16)))*vec3(1.18,1.10,1.);
      diffuseColor.rgb=mix(diffuseColor.rgb,neutral,tint*(.18+.74*edge));
    `);
  };
}

function* finish217(t){
  if(!brOn&&t.s[1]>612900){yield*bed217n(t);return}
  if(brOn||t.s[1]<=500608||t.s[0]>=580134)return;
  yield*edges217(t);
  yield*fixtures217(t);
  yield*stationEquipment217(t);
  pointBoards217(t);
  yield*verges217(t);
  clumps217(t);
  // 成批調整石碴與植被面頂點色，材質及貼圖仍與原場景共用。
  const ends=[500608,580134].filter(s=>s>t.s[0]&&s<t.s[1]).map(s=>gat('S',s));
  ballast217();
  for(const [key,b] of BK){
    const mat=key.split('|')[0],bed=mat==='track'||mat==='ballast';
    if(!bed&&mat!=='cnp'&&mat!=='grass')continue;
    if(mat==='track'){
      BK.set(key.replace('track|','track217|'),b);
      BK.delete(key);
    }
    for(let j=0;j<b.p.length;j+=3){
      const x=b.p[j]+t.o[0],z=b.p[j+2]+t.o[1],y=b.p[j+1];
      if(ends.length&&((x-ends[0].gx)*ends[0].dx+(z-ends[0].gz)*ends[0].dz)*(t.s[0]<500608?1:-1)<0)continue;
      if(bed){
        // 軌枕貼面和兩股間的石碴是不同網格。後者已有暖色底，先抵消底色。
        const v=.97+.065*Math.sin(x*.24+z*.13)+.055*Math.sin(x*.029-z*.061)
          +.1*rand217(Math.floor(x*.5)+Math.floor(z*.5)*31);
        if(mat==='track'){
          const rust=.5+.5*Math.sin(x*.037+z*.048);
          b.c[j]*=v*(1.03+.08*rust);
          b.c[j+1]*=v*(.93-.08*rust);
          b.c[j+2]*=v*(.83-.08*rust);
        }else{
          b.c[j]*=v*.96;b.c[j+1]*=v*1.04;b.c[j+2]*=v*1.12;
        }
      }else{
        const ridge=Math.sin(x*.061+z*.033+y*.13)*Math.cos(z*.083+y*.07);
        const v=.83+.25*ridge+.26*rand217(Math.floor(x/9)+Math.floor(z/11)*31);
        if(mat==='cnp'&&y>1){
          // 使用斜面高度與原始地形座標打散整齊的紋理和投影。
          const k=j/3*2;
          b.u[k]+=Math.sin(z*.06)*.18;
          b.u[k+1]+=Math.cos(x*.04)*.27;
          b.n[j+1]*=.91+.08*ridge;
        }
        b.c[j]*=v*.87;b.c[j+1]*=v*.96;b.c[j+2]*=v*1.04;
      }
    }
    yield;
  }
}

// 洞口尺寸沿用 TUN21，只處理影片看見的入口正面和植被，不挪動洞口。
function portal217(t,r,s){
  if(brOn||!observedLine.plaques.some(row=>row[0]===r[3]))return;
  const name=r[3],double=r[4]===18,arch=r[4]===23;
  const cx=double?nOff(s)/2:0,top=arch?7.65:r[5]?.T||(double?11.4:9.3);
  const width=arch?3.75:r[5]?.W||(double?7.4:7.2);
  const q=LF(t,s,0)[3],F=(o,y,d)=>LF(t,s-d,cx+o,y).slice(0,3);
  // 洞門兩翼依影片可見的土坡、攀藤及樹影分層。
  for(const side of [-1,1]){
    if(name==='新觀音隧道'&&side>0)continue;
    for(let i=0;i<13;i++){
      const k=s+i*3+side,u=rand217(k),h=2.8+u*5;
      const o=width+2.1+rand217(k+2)*6,level=i%2?-.55:rand217(k+6)*5;
      const p=F(side*o,level,rand217(k+3)*1.6+.3);
      card(...p,q.nx,q.nz,4.5,i%2?h:h+3,i%2?'b1':'B',0,1,[.77,.88,.68]);
    }
    if(name==='南澳隧道'||name==='新崇德隧道'||name==='新和平隧道'){
      const wide=name==='新和平隧道'?6:3.85;
      const a=wide*side,b=(wide+1.75)*side;
      quad(bl('conc',q.gx-t.o[0],q.gz-t.o[1]),F(a,-.65,.32),F(b,-.65,6.3),
        F(b,.8,6.3),F(a,4.6,.32),[0,0,1.4,0,1.4,.3,0,1],[q.nx*-side,0,q.nz*-side],[.38,.38,.35]);
    }
    if((name==='南澳隧道'&&side>0)||(name==='新永春隧道'&&side<0)){
      const off=side*4.12,c=[.39,.4,.37];
      for(const u of [-.21,.21])bar('col',F(off+u,.1,.45),F(off+u,top,.45),.045,c);
      for(let y=.25;y<top;y+=.38)bar('col',F(off-.21,y,.45),F(off+.21,y,.45),.038,c);
    }
  }
  if(!arch){
    // 混凝土洞簷收邊與分段接縫
    lbox(t,'conc',s-.37,s-.16,cx-width,cx+width,top-.08,top+.09,[.39,.38,.35]);
    for(const sign of [-1,1]){
      const x=sign*(width-.48);
      for(let y=.45;y<top-.25;y+=1.62)
        bar('col',F(x-.4,y,.28),F(x+.42,y,.28),.021,[.20,.19,.16]);
    }
    for(let x=-width;x<width;x+=.84){
      const u=rand217(x+s);
      if(u<.3)continue;
      const p=F(x,top+.15,.12);
      card(...p,q.nx,q.nz,1.9,.55+u*1.35,'b1',0,1,[.76,.94,.56]);
      const length=Math.abs(x)>width*.66?u*1.7:.31*u;
      const v=F(x,top+.25-length,.36);
      card(...v,q.nx,q.nz,1.4,length+.18,'ivy',0,1,[.65,.74,.53]);
    }
    if(name==='新清水隧道'){
      for(const h of [.8,1.3])bar('col',F(-width,top+h,.15),F(width,top+h,.15),.066,[.15,.34,.23]);
      for(let x=-width;x<=width;x+=2)bar('col',F(x,top+.25,.15),F(x,top+1.3,.15),.078,[.16,.41,.26]);
    }
  }
}

// 矮草根部要落在緣石外，避開三角牌與紅橫線牌的視線。
function clumps217(t){
  for(const [a,b] of [[559586,559976],[575864,576120]]){
    if(t.s[0]>=b||t.s[1]<=a)continue;
    for(let s=a;s<b;s+=mob?1.17:.82)for(const g of [-1,1]){
      const pos=s+rand217(s)*.4,base=g<0?0:nOff(pos);
      if(g<0&&pos>=platformStart217-6&&pos<platformStart217+8)continue;
      if(pos<t.s[0]||pos>=t.s[1]||base>11||(g>0&&pos>559805&&pos<559826))continue;
      const x=rand217(pos+g),o=base+g*(2.95+x*.74);
      const [px,,pz,q]=LF(t,pos,o);
      const h=(s>575878&&s<575885)?.95:1.05+rand217(s+4)*.85;
      const u=TUF(false,Math.floor(x*4)),w=.84;
      for(const f of (mob?[x>.5?1:-1]:[-1,1])){
        const dx=(q.nx+q.dx*f)*w*.68,dz=(q.nz+q.dz*f)*w*.68,y=-.75;
        quad(bl('veg',px,pz),[px-dx,y,pz-dz],[px+dx,y,pz+dz],[px+dx,y+h,pz+dz],[px-dx,y+h,pz-dz],
          [u[0],u[2],u[1],u[2],u[1],u[3],u[0],u[3]],null,[.85+x*.28,1.06,.61],VN);
      }
    }
  }
}
