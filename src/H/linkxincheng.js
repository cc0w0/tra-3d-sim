// 2026/10/29 217 次，景美至新崇德入口。里程以逆行股 S 表示。
// 只處理圖磚景物。未確認的料車車號、施工牌和電桿小字留白。
const linkXincheng=(()=>{
  const pale=[.749,.742,.691],cast=[.456,.45,.419],steel=[.343,.369,.361],dark=[.062,.067,.065];
  const green=[.148,.39,.24],rust=[.303,.168,.107],R=rand217;
  // 只篩掉與近景衝突的圖磚物件。離開這幾段後，鄰村及兩端道路仍照原資料。
  function prepare(t){
    const m=t.mt,k=t.s[0]/2400;
    if(!m||k<212||k>218)return;
    function trim(items,absent,get=x=>x){
      return items.filter(v=>!absent(...offS(t,get(v))));
    }
    if(k===212||k===213){
      const left=(s,o)=>s>511154&&s<511988&&o< -7&&o> -40;
      const right=(s,o)=>s>511417&&s<511609&&o>21&&o<48;
      t.car=trim(t.car,left);
      m.H=trim(m.H,left);
      m.B=trim(m.B,(s,o)=>left(s,o)||right(s,o),b=>b.p[0]);
      for(const r of m.rd){
        if(r.w!==6||r.f)continue;
        // 山側道路在低處。中央一段被圍牆和雜物院取代，保留兩端的田間小路。
        const cut=r.p.map(v=>left(...offS(t,v)));
        if(!cut.includes(true))continue;
        r.p=r.p.filter((p,i)=>!cut[i]);r.y=r.y.filter((y,i)=>!cut[i]);
      }
      m.rd=m.rd.filter(r=>r.p.length>=2);
      for(const [a,b,kind,,,A,B] of m.st){
        if(kind!=='o'||b<511390||a>511742)continue;
        for(const [s,Y] of [[a,A],[b,B]]){
          const w=Math.min(1,Math.max(0,Math.min(s-511395,511741-s)/50));
          for(let i=1;i<=5;i++){
            const y=i===1?-1.3:i===5?-2.4:-3.1;
            Y[i]+=w*(Math.min(y,Y[i])-Y[i]);
          }
        }
      }
    }
    if(k===215){
      for(const [a,b,kind,,,A,B] of m.st){
        if(kind!=='o'||a<517336||b>517440)continue;
        for(const [s,Y] of [[a,A],[b,B]]){
          const w=Math.min(1,Math.max(0,Math.min(s-517340,517439-s)/23));
          for(const i of [5,6,7,8,14,15,16])Y[i]+=w*(Math.min(-.655,Y[i])-Y[i]);
        }
      }
      t.car=trim(t.car,(s,x)=>s>517339&&s<517422&&x> -21&&x<24);
      m.T=trim(m.T,(s,x)=>s>517341&&s<517435&&x> -17&&x<21);
    }
    if(k===217||k===218){
      const huts=(s,x)=>s>521686&&s<522105&&(x< -16&&x> -94||x>25&&x<48)
        ||s>520933&&s<521078&&x> -27&&x<37||s>522641&&s<522733&&x< -7&&x> -28;
      m.H=trim(m.H,huts);m.B=trim(m.B,huts,b=>b.p[0]);
      t.car=trim(t.car,huts);
      m.T=trim(m.T,(s,x)=>s>522605&&s<523513&&x>2&&x<nOff(s)+19||
        s>522641&&s<522726&&x< -3&&x> -25||s>522919&&s<523337&&x<0&&x> -11||
        s>520925&&s<521057&&x<0&&x> -9);
      for(const [a,b,kind,n,m,A,B,q] of t.mt.st){
        if(kind!=='o')continue;
        if(a>522909&&b<=523335){
          for(const [s,Y] of [[a,A],[b,B]]){
            Y[8]=Math.min(-.63,Y[8]);Y[7]=Math.min(Y[7],s<523039?.36:2.51);
            if(s<523039)Y[6]=Math.min(2.79,Y[6]);
          }
        }
        // 崇德隧道的最後一片露天坡面誤用了順行洞頂的高度。保留原洞門，讓
        // mtn.js 在坡腳與洞頂之間補垂直面，避免三角草坡懸在順行洞門前。
        if(q?.[1]==='o'&&Math.abs(b-523508.5)<.1){
          for(let j=22;j<=43;j++){
            const dx=Math.abs(q[3][j]-m);
            const w=Math.max(0,Math.min(1,(15-dx)/7));
            B[j]+=w*(A[j]-B[j]);
          }
        }
        // 統一分線斷面中點兩邊的高度，避免草坡升到腰部，棚洞口仍有一段草地。
        if(!q||q[1]!=='o'||a<523000||b>=523399)continue;
        for(const [s,Y,offs,w] of [[a,A,q[2],n],[b,B,q[3],m]]){
          for(let j=11;j<=32;j++)if(offs[j]>3.1&&offs[j]<w-3.1){
            const rise=Math.max(0,1-Math.abs(s-523121)/22);
            Y[j]=Math.min(Y[j],-.62+rise*1.26);
          }
        }
      }
    }
  }

  // 07:20～07:26、13:10～13:52 的獨立懸臂。保留同一組電線，支柱不跨另一股。
  function masts(t){
    const k=t.s[0]/2400;
    if(k!==213&&k!==217)return;
    for(const c of t.cat){
      const s=ptN(t,c[0],c[1]);
      if(s>511383&&s<511725&&c[5].length===1&&c[5][0].length===4){
        c[5]=c[5][0].map(x=>[x]);
      }else if(s>522636&&s<522909){
        c[5]=[[0],[nOff(s)]];
      }else if(Math.abs(s-522965.44)<1){
        const [x,,z,q]=LF(t,522947,0);
        c.splice(0,6,x,z,q.nx,q.nz,0,[[0],[nOff(522947)]]);
      }
    }
  }

  // 低草使用既有的草片，每片不超過兩個三角形。先查待避股，再確定高度。
  function grass(t,s,x,w,h,color=[.801,1.071,.55],bottom){
    const [px,,pz,q]=LF(t,s,x),u=s+x*.43;
    if(t.TD&&t.TD(px,pz)<1.66+w*.5)return;
    const y=bottom??mtY(t,s,x);
    if(y==null)return;
    const a=Math.atan2(q.nz,q.nx)+1.36*(R(u)-.5),dx=Math.cos(a)*w*.5,dz=Math.sin(a)*w*.5;
    const uv=TUF(false,R(u+7)*4|0),z=y-.13;
    quad(bl('veg',px,pz),[px-dx,z,pz-dz],[px+dx,z,pz+dz],[px+dx,z+h,pz+dz],[px-dx,z+h,pz-dz],
      [uv[0],uv[2],uv[1],uv[2],uv[1],uv[3],uv[0],uv[3]],null,color,VN);
  }
  function fence(t,a,b,x,y,h){
    const {face,rod}=linkArt.frame(t);
    const n=Math.ceil((b-a)/2.72);
    for(let j=0;j<n;j++){
      const u=a+(b-a)*j/n,v=a+(b-a)*(j+1)/n,q=gat('S',u);
      face('fen3',[u,x,y],[u,x,y+h],[v,x,y+h],[v,x,y],[q.nx,0,q.nz],green,4,3);
      rod([u,x,y-.22],[u,x,y+h+.041],.065,green);
      rod([u,x,y+h],[v,x,y+h],.048,steel);
    }
  }

  function meadow(t,a,b,x0,x1,y){
    const {P}=linkArt.frame(t);
    const edge=s=>[x0+R(s)*.443,x1-R(s+3)*.594];
    for(let s=a;s<b;s+=2.297){
      const v=Math.min(s+2.297,b),[l,r]=edge(s),[L,H]=edge(v);
      const p=P(s,l,y),w=.518+.298*R(v);
      quad(bl('grass',p[0],p[2]),p,P(s,r,y),P(v,H,y),P(v,L,y),UV(l/6,r/6,s/6,v/6),[0,1,0],[w*1.16,w,w*.824]);
    }
  }

  function* jingmei(t,h){
    const {B,rod,P,pole}=linkArt.frame(t),{G,seq,tree,roof2}=h;
    // 雨水沖蝕的草甸邊界不要壓上鋼軌，草枯處仍可見石碴。
    meadow(t,511385,511745,-4.374,-1.138,-.179);
    meadow(t,511378,511778,-8.664,-6.126,-.18);
    meadow(t,511641,511796,2.146,9.314,-.3);
    // 07:20 前路旁草坡，院落和田地都低於軌道。
    for(let s=511214;s<511867;s+=mob?3.2:1.93){
      const ox=s<511364?-6.46:-8.47,u=s+R(s)*1.51;
      grass(t,u,ox-R(s+1)*2.94,2.51,.9+R(s+3)*1.62);
      if(s>=511392&&s<511752){
        const seed=R(s*1.78);
        for(let i=0;i<1+seed*(mob?1:4);i++){
          const v=u+R(u+i)*2.16,w=.677+.618*R(s+i+5),o=-2.218-.946*R(i-u);
          grass(t,v,o,w,.58+R(v+.29)*.79,[.738,1.058,.48],-.238);
        }
        if(seed>.87)linkTerrain.leaf(P(u,-2.631,-.318),R(s)*3.14,1.44,1.113,u,[.651,.901,.509]);
      }
      if(s<511488||s>511598){
        if(R(s+1)<.34)tree(s,-15.03-7*R(s+6),7.32+4.8*R(s+4),1);
      }
      if((s|0)%71<2)yield;
    }
    for(const [a,b] of [[511375,511490],[511589,511706]])fence(t,a,b,-8.856,GY,1.52);
    // 07:22～07:24 矮牆前的鐵網，紅蓋小工寮，地面有建材。方向板在牆角。
    seq(511488,511590,8,(a,b)=>lbox(t,'conc',a,b,-9.959,-9.69,-2.97,.599,[.405,.50,.39]));
    fence(t,511490,511588,-9.46,GY,1.713);
    for(const [s,x,w,d,r] of [[511511,-21,5.2,12,[.14,.24,.35]],[511523,-19,7.2,11,[.47,.085,.055]],[511546,-28,5,7,[.411,.132,.093]]]){
      const y=G(s,x);
      B(s,x,y-1.1,w,4.08,d,[.422,.374,.294],'nlTin');
      roof2(s-d/2-.34,s+d/2+.32,x-w/2-.29,x+w/2+.29,y+2.95,.822,r);
      B(s,x+w/2,y+.36,.091,1.52,d*.593,dark);
    }
    for(let j=0;j<25;j++){
      const s=511530+R(j)*20,x=-14.24-R(j+11)*8;
      B(s,x,G(s,x)-.3,1+R(j+4)*1.3,.72+R(j+5),1.73+R(j+31),j%3?cast:rust,'nlTin');
    }
    B(511549,-8.9,-.06,1.22,.703,.087,dark);
    for(const d of [-1,1]){
      B(511549,-8.9+.45*d,GY,.046,1.28,.052,steel);
      for(const j of [-1,0,1]){
        const o=-8.9+.37*j;
        rod([511548.94,o+.084,.29+.222*d],[511548.94,o-.092,.29],.099,[.912,.522,.043]);
      }
    }
    for(const x of [-13.89,-16.75,-19.72])for(const y of [1.51,2.18])
      rod([511559,x,G(511559,x)+y],[511582,x,G(511582,x)+y],.064,steel);
    for(const s of [511559,511566,511574,511582])for(const x of [-13.89,-16.75,-19.72])
      pole(s,x,G(s,x)-.18,G(s,x)+2.23,.045,steel,'col',6);
    yield;
    // 07:25 廠房側面有一扇深色鐵捲門和白色簷口。
    B(511654,23.921,G(511654,24),.182,3.41,3.44,[.237,.187,.168],'nlTin');
    B(511631.86,23.779,5.803,.456,.269,87.634,pale,'nlCast');
    // 07:20 牆後兩棵窄尖喬木，牆上壓頂和深灰立柱。
    seq(511422,511599,4.3,(s,e)=>{
      const x=nOff(s)+10.4;
      B(s,x,GY,.362,1.44,.297,cast,'nlCast');
      rod([s,x,.702],[e,nOff(e)+10.4,.702],.177,[.304,.306,.287]);
    });
    for(const [s,x] of [[511479,25.87],[511493,26.45]]){
      const y=G(s,x),top=y+(s===511479?11.74:14.76);
      pole(s,x,y-.4,top,.15,[.246,.21,.142],'col',7);
      for(let j=0;j<12;j++){
        const z=top-8.2+.706*j,w=2.49-j*.126;
        for(let k=0;k<(mob?1:2);k++){
          const a=R(j+s)*2+k*1.57;
          linkTerrain.leaf(P(s,x,z),a,w,2.31,s+j,[.542,.768,.478]);
        }
      }
    }
    for(const [s,x,l] of [[511521,31,14],[511558,28,15]]){
      const y=G(s,x);
      B(s,x,y-.68,9.7,4.65,l,[.604,.571,.471],'nlCast');
      B(s,x,y+3.97,10.35,.26,l+.96,[.459,.314,.231],'nlTin');
      B(s,x-4.88,y+1.23,.093,1.66,l*.78,[.152,.17,.165]);
    }
    for(let s=511434;s<511597;s+=4.3)tree(s,36.57+R(s)*12,7+4*R(s+3),2);
    yield;
  }

  function noEntry({t,B,rod}){
    // 同一支柱上方已有一對停車標。
    const s=511628.7,x=4.8;
    B(s,x,PY+.61,1.597,.575,.09,steel);
    observedPanel(t,s,x,PY+.899,1.564,.53,'jingmeiGate',(c,w,h)=>{
      c.fillStyle='#deded3';c.fillRect(0,0,w,h);
      tx_(c,'禁止通行',w/2,h*.358,h*.544,'#81302b',700);
      tx_(c,'No Entry',w/2,h*.812,h*.248,'#803833',600);
    },false);
    rod([s,x,PY+2.94],[s,x,PY+4.12],.115,steel);
    for(const d of [-1,1]){
      rod([s,x,PY+4.1],[s,x+.45*d,PY+4.565],.047,steel);
      B(s,x+.514*d,PY+4.517,.294,.092,.196,dark);
    }
  }

  // 新城的第二梯口有赭色框牆與兩排玻璃磚。右側小屋留在梯口後面。
  function stairFrame({B,rod},a,b,o,w){
    const d=b-a,mid=(a+b)/2,brick=[.544,.356,.264],frost=[.366,.394,.325];
    for(const g of [-1,1]){
      const x=o+g*(w/2+.098);
      B(mid,x,PY+.138,.044,.61,d-.2,frost,'nlStone');
      for(const y of [.067,.798])B(mid,x,PY+y,.063,.166,d,brick,'nlTile');
      B(mid,x,PY+.45,.053,.029,d-.14,cast);
      for(let j=0;j<=Math.round(d/.312);j++){
        const v=a+d*j/Math.round(d/.312);
        B(v,x,PY+.116,.071,.686,j%7?.023:.116,j%7?cast:brick);
        if(j%7===0)B(v,x,PY+.912,.057,.293,.046,steel);
      }
      rod([a,x,PY+1.174],[b,x,PY+1.174],.049,steel);
    }
  }
  function xinchengPillars({B,rod},s,o){
    B(s-.393,o,PY+.735,.383,.551,.241,pale,'nlCast');
    B(s-.342,o,PY+1.81,.756,.423,.248,[.084,.09,.109]);
    B(s-.475,o,PY+1.866,.67,.326,.04,[.028,.049,.065]);
    const loop=[[s-.31,o+.174,4.084],[s-.39,o+.18,PY+1.298],[s-.39,o+.18,PY+.523],
      [s-.412,o+.096,PY+.391],[s-.409,o-.119,PY+.383],[s-.391,o-.183,PY+.503],[s-.391,o-.183,PY+.742]];
    for(let j=1;j<loop.length;j++)rod(loop[j-1],loop[j],.034,dark);
  }
  function yellowWall({B,rod}){
    const s=516799.6,x=7.09;
    B(s,x,PY,.188,3.05,5.09,[.919,.62,.173],'nlTile');
    B(s,x-.124,PY+.604,.074,1.08,1.59,[.141,.139,.141]);
    for(let j=0;j<9;j++)B(s,x-.17,PY+.659+j*.113,.048,.056,1.545,steel);
    rod([s-2.59,x,PY+2.81],[s+2.59,x,PY+2.81],.066,dark);
  }

  // 崇德 12:30。電梯機房高過棚頂，靠軌道面有凹折帶與大數字。
  function tower({id,t,B,rod},x){
    const s=522104.89,w=3.48,d=5.62,front=s-d/2,top=6.34,dir=id?-1:1;
    const side=x+dir*w/2,c=[1.316,1.333,1.328],accent=[.322,.326,.32];
    B(s,x,PY-.41,w,top-PY+.41,d,c,'nlCast',5,true);
    B(s,x,top-.018,w+.074,.117,d+.058,pale);
    for(const y of [1.365,2.773,4.171,5.853]){
      B(s,side+.012*dir,y,.032,.016,d,accent);
      B(front-.013,x,y,w,.017,.031,accent);
    }
    // 機門、玻璃和通風百葉面對月台中段。
    B(front-.06,x,PY,1.746,2.236,.121,[.129,.137,.13]);
    for(const g of [-1,1]){
      B(front-.134,x+.396*g,PY,.771,2.17,.076,steel,'nlTin');
      B(front-.18,x+.397*g,PY+.215,.505,1.61,.038,[.048,.073,.076]);
      B(front-.159,x+.854*g,PY,.093,2.229,.115,accent);
    }
    B(front-.163,x,PY+2.217,1.81,.129,.11,steel);
    B(front-.122,x+dir*1.04,PY+1.19,.179,.277,.084,dark);
    B(front-.041,x,top-.78,1.806,.473,.087,dark);
    for(let j=0;j<7;j++)B(front-.091,x,top-.756+j*.064,1.812,.031,.057,steel);
    const stripe=[[front+.118,4.72],[s-.513,1.928],[s+.591,1.928],[s+2.435,4.72]];
    for(let j=1;j<stripe.length;j++){
      const [a,y]=stripe[j-1],[b,z]=stripe[j];
      rod([a,side+.027*dir,y],[b,side+.027*dir,z],.197,accent);
    }
    const [X,,Z,q]=LF(t,s,side+.065*dir);
    const mat=pane('cd-lift'+id,128,192,(c,W,H)=>tx_(c,id?'2':'1',W/2,H*.52,H*.89,'#777970',800));
    mat.side=THREE.FrontSide;mat.alphaTest=.4;
    plane(mat,.94,1.46,X,3.77,Z,Math.atan2(q.nx*dir,q.nz*dir));
    linkArt.shade(t,front-1.18,s+d/2+.48,x-w/2-.59,x+w/2+.59,PY+.028,true);
  }
  function camera({B,rod},s,o){
    B(s-.356,o,PY+.69,.434,.68,.201,pale,'nlCast');
    B(s-.369,o,PY+1.416,.294,.43,.24,steel);
    rod([s-.293,o-.131,PY],[s-.293,o-.131,3.24],.045,dark);
    rod([s,o+.127,3.368],[s-.45,o+.286,3.36],.06,steel);
    rod([s-.297,o+.287,3.495],[s-.636,o+.287,3.427],.172,pale);
    B(s-.636,o+.287,3.352,.148,.154,.08,dark);
    B(s-.338,o-.29,3.934,.511,.127,.48,dark);
    B(s-.339,o-.29,3.921,.439,.041,.39,pale,'lampn');
  }
  function panels(t){
    // 12:27 右月台伸出的電車線橫架支柱上有橘三角。
    const {B,face}=linkArt.frame(t),s=522020.45,x=10.43,q=gat('S',s),n=[-q.dx,0,-q.dz];
    B(s,x,PY,.51,6.303,.47,cast,'nlCast');
    for(let i=0;i<6;i++){
      const v=s-.261,z=PY+1.34+i*.244;
      face('col',[v,x-.113,z],[v,x+.113,z],[v,x,z+.206],[v,x,z+.206],n,[.952,.224,.045]);
    }
  }

  // 13:52～13:55。兩股在模型中採相同軌面基準。牆頂向海側斜降，孔頂仍留承力線空間。
  function underpass(t){
    const {P,face,rod}=linkArt.frame(t),a=523120.5,b=523133.5,n=nOff((a+b)/2);
    const top=x=>9.618-.143*Math.max(-3.94,x-2.94);
    const jamb=[.796,.787,.706],shade=[.404,.381,.326],wet=[.293,.281,.239];
    const left=-9.3,right=n+7.29;
    const arch=(x,r,h)=>[[x-r,-3.3],[x-r,h-.627],[x-r+.655,h],
      [x+r-.655,h],[x+r,h-.627],[x+r,-3.3]];
    const near=arch(0,3.066,7.113),far=arch(n,3.149,6.239),outline=[[left,-3.3],...near,...far,[right,-3.3]];
    const normal=(s,f)=>{const q=gat('S',s);return [q.dx*f,0,q.dz*f]};
    const point=(s,x,y)=>[s,x,y];
    for(const [s,d] of [[a,-1],[b,1]]){
      const outward=normal(s,d),end=(x,y)=>point(s,x,y);
      for(let j=1;j<outline.length;j++){
        const [u,h]=outline[j-1],[v,k]=outline[j];
        if(v-u<.001)continue;
        const A=P(s,u,h);
        quad(bl('nlPortal',A[0],A[2]),A,P(s,v,k),P(s,v,top(v)),P(s,u,top(u)),
          [u/6,h/5,v/6,k/5,v/6,top(v)/5,u/6,top(u)/5],outward,jamb);
        rod(end(u,top(u)),end(v,top(v)),.122,wet);
      }
      for(let x=left;x<right;x+=.271+R(x+.11)*.66){
        const span=Math.min(Math.abs(x),Math.abs(x-n)),max=span>3.4?2.7:.31;
        const y=top(x),z=s+d*.013,w=.024+.183*R(x);
        face('nlCast',[z,x,y],[z,x+w,y],[z,x+w*.67,y-.34-R(x+.7)*max],[z,x,y-.24-R(x+.91)*max],outward,wet);
      }
      for(let x=4.32;x<n-3.22;x+=1.19)for(const y of [1.347,2.722,4.187]){
        const z=s+d*.016;
        face('col',[z,x,y],[z,x+.069,y],[z,x+.069,y+.06],[z,x,y+.06],outward,dark);
      }
    }
    for(const shape of [near,far]){
      const q=gat('S',a);
      for(let j=1;j<shape.length;j++){
        const [u,h]=shape[j-1],[v,k]=shape[j],normal=[q.nx*(k-h),u-v,q.nz*(k-h)];
        face('nlCast',[a,u,h],[a,v,k],[b,v,k],[b,u,h],normal,shade,Math.hypot(u-v,k-h)/4,3);
        if(j===1||j===5){
          const x=u+(j===1?.016:-.016);
          for(const y of [.327,1.944,3.494])
            rod([a+.064,x,y],[b-.064,x,y],.017,dark);
          rod([a,x,-.152],[b,x,-.152],.162,shade);
        }
      }
    }
    face('nlCast',[a,left,top(left)],[a,right,top(right)],[b,right,top(right)],[b,left,top(left)],[0,1,0],cast,9,3.15);
    for(const x of [left,right]){
      const q=gat('S',b),f=Math.sign(x);
      face('nlCast',[a,x,-3.3],[a,x,top(x)],[b,x,top(x)],[b,x,-3.3],[q.nx*f,0,q.nz*f],cast,4,3);
    }
    for(let j=0;j<7;j++){
      const x=-8.21+j*1.917,y=top(x);
      rod([a,x,y],[a,x,y+1.37],.063,green);
      if(j!==6)for(const h of [.431,.804,1.332])
        rod([a,x,y+h],[a,x+1.917,top(x+1.917)+h],.052,green);
    }
    // 洞口右手側落水管及繞圈的黑纜。
    for(const [u,v] of [[a-2.37,a],[b,b+2.39]])rod([u,3.19,.066],[v,3.19,.066],.097,pale);
    const loop=j=>[a-.079,3.361+.232*Math.cos(.524*j),1.16+.245*Math.sin(.524*j)];
    for(let j=0;j<12;j++)rod(loop(j),loop(j+1),.043,dark);
    rod([a-.079,3.591,1.132],[a-.12,3.591,.054],.044,dark);
    rod([a-.104,n+3.63,.328],[a-.104,n+4.11,top(n+4.11)],.119,dark);
    for(let j=0;j<13;j++){
      const x=3.03+R(j+1)*2.811,z=top(x)-R(6+j)*3.02;
      linkTerrain.leaf(P(a-.164,x,z-.897),Math.atan2(gat('S',a).nz,gat('S',a).nx),.94,1.65,j,[.92,.89,.49]);
    }
  }

  // 維修梯和護圈沿兩層牆面各自傾斜，上、下段錯開。
  function ladder(t,s,x0,x1,y0,y1){
    const {rod}=linkArt.frame(t),metal=[.616,.673,.638];
    const point=(u,y,x=0)=>[s+u,x0+(x1-x0)*(y-y0)/(y1-y0)+x,y];
    for(const u of [-.268,.268]){
      rod(point(u,y0),point(u,y1+.833),.053,metal);
      rod(point(u,y1+.833),point(u,y1+.833,-.638),.054,metal);
      rod(point(u,y1+.833,-.638),point(u,y1,-.638),.051,metal);
      for(const y of [y0+.204,y1-.262])rod(point(u,y),point(u,y,-.602),.065,steel);
    }
    for(let h=y0+.214;h<=y1;h+=.31)rod(point(-.268,h),point(.268,h),.037,metal);
    if(mob)return;
    const cage=(j,h)=>point(Math.cos(j*Math.PI/6)*.409,h,.434*Math.sin(j*Math.PI/6));
    for(let h=y0+1.34;h<y1;h+=.72)for(let j=0;j<6;j++)rod(cage(j,h),cage(j+1,h),.036,steel);
    for(const j of [1,3,5])rod(cage(j,y0+1.34),cage(j,y1),.031,steel);
  }
  function* slopes(t,h){
    const {B,P,face,rod}=linkArt.frame(t);
    const {seq,I}=h,soil=[.255,.273,.217];
    // 13:29～13:43 綠網比後方水泥防護牆低。右側沿著路肩的是白管。
    seq(522919,523041,9,(s,e)=>{
      lbox(t,'nlCast',s,e,-4.479,-4.269,-2.1,-.144,cast);
      lbox(t,'nlPortal',s,e,-6.633,-6.278,-2.63,1.667,pale);
      fence(t,s,e,-4.312,-.144,1.49);
    });
    if(I(523008)){
      for(const d of [-.296,.296])rod([523005+d,-5.61,-.167],[523009+d,-19.689,8.817],.178,pale);
      rod([523005,-5.581,-.161],[523009,-19.72,8.804],.48,cast);
    }
    seq(522981,523120.5,5,(s,e)=>{
      const x=u=>3.342+Math.sin(u*.077)*.121;
      rod([s,x(s),.002],[e,x(e),.002],.102,pale);
      for(let j=0;j<2;j++)grass(t,s+1.79*j,4.278+R(s+j),1.16,.925+R(s-j),[1.11,.936,.51],-.62);
    });
    yield;
    // 13:44～14:18。兩階錨頭、分塊水泥護坡。左上接原山坡，底部洩水口在短橋旁。
    seq(523041,523335,6.9,(s,e)=>{
      const q=gat('S',s),n=[q.nx,.28,q.nz];
      const tall=Math.min(1,(s-523041)/42+.286,Math.max(0,(523302-s)/21));
      for(const [x0,x1,y0,y1] of [[-3.858,-4.851,-3.43,3.65],[-5.723,-6.926,3.57,3.68+3.92*tall]]){
        if(y0>0&&tall<=.035)continue;
        const X=y=>x0+(x1-x0)*(y-y0)/(y1-y0);
        const tone=s<=523147?[.551,.526,.449]:[.344,.334,.304];
        face('nlPortal',[s,x0,y0],[e,x0,y0],[e,x1,y1],[s,x1,y1],n,tone,(e-s)/4.5,(y1-y0)/4);
        const joins=y0<0?[.805,2.767]:[4.686,6.648];
        for(const y of joins)if(y<y1){
          const x=X(y)+.033;
          rod([s,x,y-1.02],[e,x,y-1.02],.028,soil);
          for(let j=0;j<3;j++){
            const z=s+.94+j*2.31;
            if(z>e-.145)break;
            B(z,x,y-.128,.172,.27,.311,steel,'nlCast');
            B(z,x+.104,y-.094,.114,.201,.211,soil);
            if(!mob&&R(z)<.43)rod([z,x+.047,y-.12],[z,X(y-.93)+.013,y-.93],.067,soil);
          }
        }
      }
      lbox(t,'nlCast',s,e,-6.37,-4.808,3.513,3.707,cast);
      if(s<523119||s>523144){
        grass(t,s+.814,-5.21,1.84,.951+R(s)*.76,[.96,.97,.558],3.575);
        grass(t,s+3.68,-5.103,1.32,1.12,[.711,.973,.55],3.625);
      }
    });
    if(I(523108)){
      for(let s=523038;s<523117;s+=2.18)for(let x=4.64;x<15.17;x+=1.57){
        const z=mtY(t,s,x);
        if(z!=null)grass(t,s+R(x+s)*.72,x,1.61,.744+R(x-s)*1.018,[.932,.893,.576],z);
      }
      ladder(t,523113.4,-3.916,-4.471,-.124,3.66);
      ladder(t,523115.7,-5.45,-6.62,3.719,7.653);
    }
    seq(523138,523399,2.74,(s,e)=>{
      const x=4.534+R(e)*1.486,h=mtY(t,s,x);
      if(h==null||h<-2.316)return;
      grass(t,s,x,2.029,1.284+R(s)*1.087,[1.013,.891,.636],h);
      if(R(e+.9)>.514)linkTerrain.leaf(P(s,x+.411,h-.216),3.09*R(s),3.713,2.686,s,[.869,.949,.727]);
    });
    if(I(523218)){
      ladder(t,523218,-3.916,-4.471,-.124,3.66);
      ladder(t,523221,-5.45,-6.62,3.719,7.653);
    }
    if(I(523316)){
      fence(t,523295,523335,-4.92,3.644,1.411);
      for(const u of [523315.48,523320.84,523325.25,523330.17]){
        B(u,-3.954,-1.633,.786,2.44,2.675,dark);
        B(u,-4.002,.766,.941,.192,2.833,cast,'nlCast');
      }
    }
    // 14:33～14:40 低樹叢在兩孔之間，留出兩側線位及標誌前的視線。
    if(I(523488)){
      for(let s=523421;s<523505;s+=2.08){
        const x=8.853+R(s)*2.278,p=P(s,x,h.G(s,x)-.577);
        const size=2.247+R(s-.34)*3.424;
        linkTerrain.leaf(p,s,4.826,size,s,[.69,.94,.577]);
        if(!mob)linkTerrain.leaf(p,s+1.57,4.65,size,s+3,[.777,.929,.613]);
      }
    }
    // 14:39 K56+415 可辨，其餘公里小字不推算。
    if(I(523486.5)){
      linkLine.back(t,523443.06,3.746,2.163);
      linkLine.vertical(t,523486.5,-3,2.388,'邊坡防護終點','K56+415');
      for(const [j,c] of [dark,dark,pale].entries()){
        const z=523509+j*.27;
        rod([z,4.62,-.481],[z,7.13,5.224],.14,c);
      }
      for(const z of [523502,523504,523506])linkLine.cabinet(t,z,4.32,1.31,.893,pale);
    }
    yield;
  }

  // 10:08 兩幅公路橋沿用原圖磚，補出三道涵孔、翼牆和桁間吊架。
  function xinchengBridge(t){
    const {B,rod,face}=linkArt.frame(t),a=517375.9,b=517403.7,soffit=[.223,.211,.191];
    const dx=x=>-.075*(x-2);
    for(const x of [-13.263,-3.944,7.947,16.873]){
      const wing=x< -10||x>15,w=wing?1.35:.924;
      B((a+b)/2+dx(x),x,-2.58,w,8.92,b-a,soffit,'nlPortal',5,true);
      for(const d of [-1,1]){
        const u=(d<0?a:b)+dx(x);
        B(u,x,-1.42,w+.169,7.737,.395,cast,'nlCast');
        B(u,x,5.862,w+1.329,.513,.433,cast,'nlCast');
        if(wing){
          const q=gat('S',u),g=x<0?-1:1;
          const delta=d<0?17.4:9.36;
          const n=[-q.nx*g,0,-q.nz*g],A=[u,x,-2],C=[u+d*delta,x+g*6.36,1.03];
          face('nlPortal',A,[u,x,7.18],C,[C[0],C[1],-2],n,[.445,.407,.38],3.8,1.8);
          rod([u,x,7.25],C,.253,cast);
        }
      }
    }
    for(const s of [a,b]){
      // 兩幅橋在右岸分別於 +17.85、+17.09 m 接地。欄杆末柱落在較短的橋台上。
      const l=-16.42,r=16.38;
      for(const h of [8.553,9.04])rod([s+dx(l),l,h],[s+dx(r),r,h],.062,steel);
      for(let i=0;i<=20;i++){
        const x=l+(r-l)*i/20;
        rod([s+dx(x),x,7.922],[s+dx(x),x,9.055],.085,steel);
      }
      rod([s+dx(-15),-15,6.377],[s+dx(r),r,6.377],.239,soffit);
    }
    for(const s of [517380.47,517398]){
      B(s,2,6.342,31.54,.152,11.63,[.187,.186,.173],'nlPortal',5,true);
      for(let x=-11;x<17;x+=2.89)
        B(s,x,6.144,.26,.24,11.42,soffit,'nlCast',4,true);
    }
    for(const x of [0,4]){
      for(const s of [517377.2,517402.16]){
        rod([s,x+.54,6.353],[s,x+.54,5.738],.067,steel);
        rod([s,x-.491,5.636],[s,x+.61,5.74],.057,steel);
      }
    }
  }

  // 11:54～55。走廊在上方，兩側有弧頂的梯道向新城端下降，梯底的白梁與牆身分開。
  function footbridge(t,h){
    const {B,face,rod}=linkArt.frame(t),a=520996,b=521001,span=10.54,inner=-6.5;
    const cream=[.992,.971,.875],brown=[.272,.196,.176],trim=[.419,.359,.315];
    B((a+b)/2,2.05,6.241,18.87,.576,b-a,cream,'nlCast',5,true);
    for(const u of [a,b]){
      B(u,2.05,6.56,18.89,1.413,.201,cream,'nlCast');
      B(u,2.05,7.965,18.93,.094,.216,trim);
      for(let x=-7.1;x<=11.32;x+=1.445)B(u,x,6.875,.091,2.628,.107,trim);
      for(const z of [8.517,9.315])rod([u,-7.13,z],[u,11.23,z],.064,brown);
    }
    B((a+b)*.5,2.05,9.459,19.44,.18,5.731,brown,'nlTin',4,true);
    for(let x=-7.08;x<11.54;x+=1.45)B((a+b)/2,x,9.338,.083,.129,5.41,steel);
    for(const [x,g] of [[inner,-1],[span,1]]){
      const q=gat('S',a),width=1.679,x0=x+g*1.158,x1=x+g*2.125;
      B((a+b)/2,x-.893*g,-3.834,1.098,10.31,1.363,cream,'nlCast');
      B(a-8.59,x+1.721*g,-2.23,.97,5.313,1.039,cream,'nlCast');
      const E=(v,z,y)=>{
        const level=6.597-7.22*v;
        return [a-16.48*v,x0+(x1-x0)*v+z,level+y];
      };
      face('nlCast',E(0,-width,0),E(0,width,0),E(1,width,0),E(1,-width,0),[0,-1,0],cream,1,5);
      for(const z of [-width,width]){
        const dir=z<0?-1:1;
        for(const sign of [-1,1])face('nlTin',E(0,z,0),E(1,z,0),E(1,z,2.303),E(0,z,2.303),
          [q.nx*dir*sign,0,q.nz*dir*sign],brown,6,1);
        for(const [y,w,col] of [[.121,.25,cream],[2.131,.079,trim]])
          rod(E(0,z,y),E(1,z,y),w,col);
        for(let i=0;i<=15;i++)rod(E(i/15,z,.211),E(i/15,z,2.314),.054,trim);
      }
      const crown=(v,i,offset)=>E(v,(i/3-1)*1.839,2.31+.447*Math.sin(i*Math.PI/6)+offset);
      for(let j=0;j<2;j++)for(let i=0;i<6;i++){
        const u=j*.5,v=(j+1)*.5,h=.18*(1-j);
        for(const d of [-1,1])face('nlTin',crown(u,i,h),crown(u,i+1,h),crown(v,i+1,h),crown(v,i,h),[0,d,0],brown,.418,3);
        for(let k=0;k<=7;k++){
          const f=u+(v-u)*k/7;
          rod(crown(f,i,h+.033),crown(f,i+1,h+.033),.041,steel);
        }
      }
      for(let i=0;i<28;i++){
        const [s,o,y]=E(i/28,0,.191);
        B(s,o,y,3.318,.188,.618,cast,'nlCast');
      }
    }
    const x=17.32,y=h.G(521019,x);
    B(521019,x,y-.42,7.728,3.94,21.76,[.706,.62,.493],'nlTin');
    h.roof2(521007.52,521030,12.677,21.933,y+3.472,1.23,[.402,.66,.466]);
    B(521019,13.358,y+.971,.236,1.623,15.46,[.125,.132,.129]);
  }
  function diamonds(t,u,v,x,y){
    const {face,rod}=linkArt.frame(t),q=gat('S',u),d=x<0?1:-1,z=x+.139*d;
    const n=[q.nx*d,0,q.nz*d],height=y+.338;
    face('nlCast',[u,z,y-1.179],[v,z,y-1.179],[v,z,height],[u,z,height],n,[.187,.191,.185],2,.339);
    rod([u,z,height],[v,z,height],.188,cast);
    for(const centre of [u+1.94,u+6.43])for(const k of [-.731,0,.731]){
      const s=centre+k,w=z+.015*d,h=height-.72;
      if(s>v-.33)continue;
      face('col',[s-.321,w,h],[s,w,h+.435],[s+.321,w,h],[s,w,h-.435],n,[.683,.48,.431]);
    }
  }

  function* chongde(t,h){
    const {B,P,rod,pole}=linkArt.frame(t);
    panels(t);
    // 12:16～23 右石料場遠處的照明塔。頂圍欄與兩根外管。
    const x=31.36,s=521769,y=h.G(s,x);
    pole(s,x,y-1,19.56,.475,steel,'nlCast');
    for(const d of [-1,1])rod([s+d*.46,x-.439,y],[s+d*.46,x-.439,19.7],.076,pale);
    B(s,x,18.74,2.48,.265,2.46,steel);
    for(let j=0;j<8;j++){
      const V=(i,z)=>[s+1.11*Math.cos(i*Math.PI/4),x+1.11*Math.sin(i*Math.PI/4),z];
      rod(V(j,19),V(j,20.463),.062,pale);rod(V(j,20.463),V(j+1,20.463),.055,pale);
      B(...V(j,19.56),.416,.539,.412,cast);
    }
    // 只佔料場空地，讓開 R[3] 以東逐漸岔開的 R[4]。
    for(let j=0;j<47;j++){
      const u=521795+j*4.823,o=35+R(j)*3.54,z=h.G(u,o);
      linkArt.rock(P(u,o,z-.22),5.6+R(j+6)*2.44,2.22+3.48*Math.sin(j*.074)**2,u);
      if(j%17===0)yield;
    }
    for(const [u,o,n] of [[521721,16.36,7],[521743,18.85,5],[521764,19.81,5],[521898,-18.72,6],[522228,-14.86,4]]){
      for(let j=0;j<n;j++){
        const d=j*.204,f=h.G(u,o)+.08;
        B(u,o,f+d,1.92,.154,11.8,[.255,.178,.117]);
        for(let k=-2;k<=2;k++)B(u,o+k*.367,f+d+.069,.173,.116,11.9,steel);
      }
    }
    for(const [u,o] of [[521903,-23.8],[521921,-22.6],[522205,-17.1],[522215,-15.2]]){
      const z=h.G(u,o);
      for(let j=0;j<5;j++)for(let k=0;k<7;k++)B(u+k*.4,o,z+j*.246,2.1,.225,.321,pale,'nlCast');
    }
    for(const u of [522420,522424.81,522427.4])linkLine.cabinet(t,u,-4.522,1.411,.849,[.299,.21,.15]);
    yield;
    // 13:05～13:17 橋沿是深色細欄，兩處白色金屬檢修台在左桿外。
    for(const u of [522740.4,522785.4]){
      B(u,-3.591,-.35,2.04,.17,3.119,steel);
      for(const d of [-1,1]){
        rod([u+d*1.467,-4.47,-.222],[u+d*1.467,-2.369,-1.711],.119,steel);
        for(const o of [-4.459,-3.696,-2.901])rod([u+d*1.464,o,-.26],[u+d*1.464,o,.96],.052,pale);
        for(const z of [.45,.97])rod([u+d*1.46,-4.5,z],[u+d*1.46,-2.871,z],.057,pale);
      }
      for(const z of [.45,.97])rod([u-1.47,-4.472,z],[u+1.47,-4.472,z],.058,pale);
    }
    const a=522708,x0=-15.52,base=h.G(a,x0);
    B(a,x0,base-.55,9.53,7.181,15.7,[.429,.176,.149],'nlTile');
    B(a,x0,base+6.593,10,.52,16.4,pale,'nlPortal');
    B(a-7.91,x0,base,9.67,6.58,.187,[.458,.171,.146],'nlTile');
    for(const o of [-3.31,0,3.31])for(const z of [.92,4.15]){
      B(a-8.01,x0+o,base+z,2.102,1.469,.104,pale);
      B(a-8.08,x0+o,base+z+.084,1.884,1.296,.067,dark);
      B(a-8.12,x0+o,base+z+.084,.061,1.296,.04,pale);
    }
    for(const v of [-7.54,-2.6,2.6,7.54]){
      B(a+v,x0+4.784,base,.164,6.86,.26,pale);
      B(a+v,x0+4.778,base+.13,.232,.355,.222,steel);
    }
    for(const v of [-5,0,5])for(const z of [.92,4.15]){
      B(a+v,x0+4.822,base+z,.18,1.42,2.044,pale);
      B(a+v,x0+4.932,base+z+.084,.061,1.296,1.878,dark);
      B(a+v,x0+4.99,base+z+.086,.055,1.269,.05,pale);
    }
    yield;
  }

  function* build(t,h){
    if(brOn||t.s[0]<508800||t.s[0]>523200)return;
    linkArt.init();
    if(h.I(511521))yield*jingmei(t,h);
    if(h.I(513238)){
      const {P}=linkArt.frame(t);
      // 按道路斜率留出跨兩線的鋪面，兩側保留比路面略低的草地。
      for(const d of [-1,1]){
        const z=(x,v)=>513237.7+x*1.286+v*d;
        for(let x=1.92;x<10.1;x+=1.66){
          const A=P(z(x,4.58),x,-.53),u=x+1.66;
          quad(bl('grass',A[0],A[2]),A,P(z(u,4.58),u,-.53),P(z(u,44),u,-.53),P(z(x,44),x,-.53),
            UV(x/6,u/6,0,7),[0,1,0],[.967,1.185,.69]);
        }
      }
      for(let u=513189;u<513267;u+=mob?2.71:1.36)for(let x=3.16;x<10.83;x+=1.41){
        if(Math.abs(u-513237.7-x*1.286)<6.4)continue;
        grass(t,u+.952*R(x+u),x,2.08,.781+.831*R(x-u),[.82,1.095,.62],-.526);
      }
    }
    if(h.I(517381)){xinchengBridge(t);yield}
    if(h.I(520159)){
      const {B,pole}=linkArt.frame(t);
      for(const x of [21.58,28.37]){
        pole(520193,x,-.73,15.412,2.626,[.105,.202,.174],'nlSilo',18);
        pole(520193,x,15.409,15.61,2.653,steel,'col',18);
        B(520193,x,15.53,1.07,1.057,.799,pale);
      }
      linkLine.back(t,520060.7,-3.85,1.836);
      linkLine.back(t,520060.7,7.73,1.836);
      yield;
    }
    if(h.I(520996)){footbridge(t,h);yield}
    if(h.I(522020))yield*chongde(t,h);
    if(h.I(523121)){underpass(t);yield}
    if(h.near(522919,523510))yield*slopes(t,h);
  }
  // 12:18 起的裸岩和 13:00 後的淺藍沿岸。在原格網上按海崖傾斜和碎石紋理混色，
  // 三角形、貼圖及高程維持不變。相鄰圖磚的權重取同一個山腳基準。
  function terrain(t,mat,b){
    if((mat!=='cnp'&&mat!=='sea')||(t.s[0]!==520800&&t.s[0]!==523200))return;
    const q=gat('S',522012),x0=q.gx-t.o[0],z0=q.gz-t.o[1];
    const ramp=x=>Math.max(0,Math.min(1,x));
    for(let j=0;j<b.p.length;j+=3){
      const x=b.p[j]-x0,z=b.p[j+2]-z0,y=b.p[j+1],s=x*q.dx+z*q.dz,o=x*q.nx+z*q.nz;
      if(mat==='sea'){
        const k=ramp((s-353)/243)*ramp((2110-s)/311)*ramp((715-o)/482);
        b.c[j]+=.051*k;b.c[j+1]+=.301*k;b.c[j+2]+=.381*k;
      }else{
        const w=ramp((s+429)/205)*ramp((2071-s)/281)*ramp((y-16)/67)*ramp((918-y)/312);
        // 林地顏色的藍綠比固定為 1.04/0.96。這兩塊用藍色分量另存岩面混合量。
        b.c[j+2]=w*(.47+.53*ramp((.921-b.n[j+1])*3));
      }
    }
    if(mat!=='cnp')return;
    if(!M.nlCliff){
      const cliff=M.nlCliff=M.nlForest.clone();
      cliff.onBeforeCompile=shader=>{
        M.nlForest.onBeforeCompile(shader);
        shader.fragmentShader=shader.fragmentShader.replace('diffuseColor.rgb*=base;',`
          float bank=clamp(vColor.b*2.,0.,1.);
          vec2 slant=vec2(uv.y*8.+nlP.y*.61,uv.x*12.-nlP.y*.53);
          slant+=(w.xy-.5)*39.;
          float cliff=texture2D(nlNoise,slant*.00021).r;
          float seam=texture2D(nlNoise,slant*.00136).g;
          float ledges=texture2D(nlNoise,slant*.00693).b;
          float amount=.82*bank*smoothstep(.49,.82,cliff*.57+seam*.39+ledges*.23);
          vec3 stone=vec3(.397,.375,.334)*(.13+.51*high+.47*ledge+.56*ledges+.43*crown);
          diffuseColor.b=diffuseColor.g*(1.04/.96);
          diffuseColor.rgb*=mix(base,stone,amount);
        `);
      };
      cliff.customProgramCacheKey=()=>'nr-chongde-cliffs';
      NOCAST.add('nlCliff');
    }
    return 'nlCliff';
  }
  // 09:02.2、11:34、12:14。以實際繪出的柱腳對位，不把站名柱牌另立一根。
  function labels(t){
    const rows=[[515041,'新城','64/28'],[520311,'崇德','59/18'],[521611,'邊坡防護起點','']];
    for(const [target,text,code] of rows){
      if(target<t.s[0]||target>=t.s[1])continue;
      const poles=(t.mast||[]).map(p=>offS(t,p)).filter(([s])=>Math.abs(s-target)<15);
      for(const d of [-1,1]){
        const pick=poles.filter(([,x])=>x*d>0).sort((a,b)=>Math.abs(a[0]-target)-Math.abs(b[0]-target))[0];
        if(!pick||text==='新城'&&d===1)continue;
        const [s,x]=pick;
        if(code){
          observedPanel(t,s-.134,x,1.89,.373,1.17,'nrLocal'+text,(c,w,h)=>{
            c.fillStyle='#255589';c.fillRect(0,0,w,h);
            c.fillStyle='#ebeee5';c.fillRect(3,3,w-6,h-6);
            [...text].forEach((ch,j)=>tx_(c,ch,w*.5,h*(.25+j*.51),w*.91,'#1b4173',730));
          },false);
          if(d===-1)linkLine.number(t,s-.047,x,1.114,code);
        }else linkLine.vertical(t,s-.064,x,1.492,text,'','#253533');
      }
    }
  }
  return {build,prepare,labels,terrain,masts,diamonds,noEntry,tower,xinchengPillars,yellowWall,stairFrame,camera};
})();
