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
  // 14:40 最後一根支柱在洞門之前，34:49.6 武塔站外的兩側是獨立懸臂。
  // 用同一批接觸線支點，避免支柱與線上固定點各移一半。
  for(const [estimate,s] of [[523505.4,523486.5],[557525.2,557514.2]]){
    if(s<t.s[0]||s>=t.s[1])continue;
    const index=t.cat.findIndex(c=>Math.abs(ptN(t,c[0],c[1])-estimate)<2);
    if(index<0)continue;
    const [x,,z,q]=LF(t,s,0);
    t.cat[index]=[x,z,q.nx,q.nz,0,[[0],[nOff(s)]]];
  }
  if(t.s[0]===573600){
    for(const [estimate,s] of [[574849.84,574846.96],[574894.84,574914.6]]){
      const p=t.cat.find(c=>Math.abs(ptN(t,c[0],c[1])-estimate)<1);
      if(!p)continue;
      const [x,,z,q]=LF(t,s,0);
      p.splice(0,4,x,z,q.nx,q.nz);
    }
  }
  // 匯入中的最外股也要納入門架跨度，避免右柱落在順行待避股。
  for(const target of [500150.67,511265.61])if(target>t.s[0]&&target<t.s[1]){
    const m=t.cat.find(c=>Math.abs(ptN(t,c[0],c[1])-target)<1);
    const edge=linkStock.siding(t,1,target);
    if(m&&edge?.o>Math.max(...m[5].flat())+.38)m[5][m[5].length-1].push(edge.o);
  }
  linkXincheng.masts(t);
  linkQing.fixMasts(t);
  linkLine.feeders(t);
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
    if(a===503125||a===503161)continue; // 03:23 箱涵兩側的完整牆面在 linkBridges.fengcun
    if(lo>=hi||a===528652||a===528662||a===528719)continue; // 大清水改用實體折板與護牆
    // 13:29～13:54 牆與網分開，14:15 高網接在降階護坡上。
    if(a===522919||a===523295)continue;
    if(a===531313||a===531440)continue; // 和仁分階坡牆及轉折的矮牆由 linkIndustry 繪製
    if(a===578868||a===578876)continue; // 隨地形升高的蘇澳路塹在 linkLine.suaoCut
    // 和平的海堤、鐵柵及漢本護坡使用影片所見的連續斷面。
    if([538093,539030,538192,545147].includes(a))continue;
    const lateral=s=>o>0&&ref!=='S'?o+nOff(s):o;
    const y=ref==='高'?(a<525000?7.45:8.72):GY;
    for(let u=lo;u<hi;u+=9){
      const e=Math.min(u+9,hi),s=(u+e)*.5,d=lateral(s);
      if(t.XG.some(g=>Math.abs(g.s-s)<11))continue;
      const at=(x,h)=>LF(t,x,lateral(x),h).slice(0,3);
      if(type==='暗牆'&&a===567990){linkLine.nanaoWing(t,u,e);continue}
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
          if(a===520863||a===520960){
            linkXincheng.diamonds(t,u,e,d,base);continue;
          }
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
      const c=a===501310?[.177,.158,.138]:type==='綠欄'?green:type==='鏽欄'||type==='牆欄'?rust:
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
  const sightPocket=x=>x>575503&&x<575725;
  for(let x=t.s[0];x<t.s[1];x+=mob?2.65:1.9){
    if(gaps.some(([a,b])=>x>=a-2&&x<b+1)||t.XG.some(q=>Math.abs(q.s-x)<14))continue;
    for(const side of [-1,1]){
      let level=0;
      for(const band of bands)if(x>=band[0]&&x<=band[1])level=Math.max(level,band[side<0?2:3]);
      if(!level||x>=503150&&x<503201)continue;
      if(side>0&&(x>538086&&x<539390||x>=544645&&x<545550)||
         x>=540490&&x<541476||side<0&&x>545135&&x<545308)level=1;
      if(x>=545494&&x<545547||x>=538090&&x<538974)continue;
      if(side<0&&x>=544795&&x<544824)continue;
      if(side>0&&x>=522595&&x<=523509)level=1;
      if(side<0&&x>523434&&x<523510)level=1;
      if(x>=523114&&x<523137||side<0&&x>=522918&&x<=523335)continue;
      if(side>0&&(x>=501875&&x<502141||x>=505910&&x<506045||x>=507637&&x<507807))level=1;
      if(side<0&&sightPocket(x)||x>569050&&x<569175)level=1;
      if(side<0&&x>577768&&x<577919)continue;
      if(side>0&&x>=526266&&x<526340)level=1;
      // 217 次 34:48、36:22、37:38、40:12、40:52。機櫃與相鄰洞口前方留低草。
      if(x>557452&&x<557528||side>0&&(x>562589&&x<562704||x>567990&&x<568058)||
         x>560277&&x<560306||x>560362&&x<560393||x>569276&&x<569300)level=1;
      if(side<0&&x>=567990&&x<568022)continue;
      if(side>0&&x>576089&&x<576143)continue;
      if(x>=577558&&x<=577647)level=1;
      if(x>=578849&&x<579194)level=1;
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
  linkTunnel.lighting(m,'track217');
}

function* finish217(t){
  if(!brOn&&t.s[0]>=580134){yield*bed217n(t);return}
  if(brOn||t.s[1]<=500608||t.s[0]>=580134)return;
  linkQing.plaques(t);
  yield*linkQing.detail(t);
  linkXincheng.labels(t);
  yield*linkStock.build(t);
  yield*linkIndustry.build(t);
  yield*linkBridges.build(t);
  yield*linkRiver.build(t);
  if(t.s[0]>=556800&&t.s[0]<=568800)yield*linkLine.nanao(t);
  yield*linkLine.suao(t);
  yield*linkLine.heping(t);
  yield*linkLine.hanben(t);
  yield*edges217(t);
  yield*fixtures217(t);
  yield*stationEquipment217(t);
  linkPlatforms.extraBoards(t);
  pointBoards217(t);
  yield*verges217(t);
  yield*linkTerrain.fringe(t);
  clumps217(t);
  // 成批調整石碴與植被面頂點色，材質及貼圖仍與原場景共用。
  const ends=[500608].filter(s=>s>t.s[0]&&s<t.s[1]).map(s=>gat('S',s));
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
        const v=.52+.064*Math.sin(x*.24+z*.13)+.064*Math.sin(x*.029-z*.061)
          +.1*rand217(Math.floor(x*.5)+Math.floor(z*.5)*31);
        if(mat==='track'){
          const rust=.5+.5*Math.sin(x*.037+z*.048);
          b.c[j]*=v*(.96+.10*rust);
          b.c[j+1]*=v*(.80-.115*rust);
          b.c[j+2]*=v*(.74-.092*rust);
        }else{
          b.c[j]*=v*.82;b.c[j+1]*=v*.83;b.c[j+2]*=v*.88;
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
  yield*linkTunnel.cover(t);
  linkTerrain.finish(t);
}

// 新蘇澳四處向外延伸的拱門，留出洞名與相鄰的順行股。
function portal217(t,r,s){
  if(brOn||r[4]!==23||LF===LFn)return;
  const q=gat('S',s);
  for(const side of [-1,1])for(let i=0;i<14;i++){
    const k=s+i*3+side,u=rand217(k);
    const o=side*(3.93+(3.7+u)/2+rand217(k+2)*4.36),level=i%3?-.68:rand217(k+6)*3;
    const p=PT_(t,s+rand217(k+3)*5.8,o,level);
    card(...p,q.nx,q.nz,3.7+u,2.8+u*5,i%2?'b1':'B',0,1,[.72,.92,.62]);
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
