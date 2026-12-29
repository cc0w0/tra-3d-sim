// 217 次辨識到的路旁景物和既有設備的牌面。這裡不建立行車號誌、不下達行車指令。
const linkLine=(()=>{
  const pale=[.611,.616,.583],cast=[.424,.413,.367],steel=[.237,.237,.225],dark=[.071,.069,.065];
  const yellow=[.788,.526,.055],wire=[.043,.043,.039],green=[.074,.242,.142];
  const has=(t,s)=>s>=t.s[0]&&s<t.s[1];
  function vertical(t,s,o,y,label,code='',ink='#203158',w=.373){
    const H=.13+label.length*.208+(code?.173:0);
    observedPanel(t,s-.17,o,y,w,H,'nrV'+label+code+ink,(c,W,h)=>{
      c.fillStyle='#eeeede';c.fillRect(0,0,W,h);
      const scale=(code?h*.86:h)/(label.length+.3);
      [...label].forEach((ch,j)=>tx_(c,ch,W*.5,scale*(.63+j),Math.min(scale*.914,W*.74),ink,700));
      if(code)tx_(c,code,W*.5,h*.902,Math.min(h*.091,W*1.34/code.length),'#27292f',700);
    });
  }
  function number(t,s,o,y,word){
    const parts=word.split('/');
    observedPanel(t,s-.17,o,y,.295,.326,'nrM'+word,(c,w,h)=>{
      c.fillStyle='#dedfd8';c.fillRect(0,0,w,h);c.fillStyle='#393632';c.fillRect(4,h*.493,w-8,2);
      parts.forEach((v,i)=>tx_(c,v,w*.5,h*(.249+i*.483),h*.342,'#252427',750));
    },false);
  }
  function back(t,s,o,y,round=0,post=true){
    const {B,rod,pole}=linkArt.frame(t);
    if(post)pole(s,o,-.8,y+.22,.049,cast,'col',7);
    for(const h of round===2?[y,y-.54]:[y]){
      observedPanel(t,s-.094,o,h,.59,.59,'nrBack'+!!round,(c,w,h)=>{
        c.fillStyle=round?'#535348':'#b6b7ae';
        c.beginPath();
        if(round)c.arc(w/2,h/2,w*.48,0,Math.PI*2);
        else{c.moveTo(0,h*.5);c.lineTo(w*.5,0);c.lineTo(w,h*.5);c.lineTo(w*.5,h);c.closePath()}
        c.fill();
      },false);
      B(s-.219,o,h-.14,.049,.279,.058,steel);
      for(const z of [h-.098,h+.098])rod([s-.221,o-.19,z],[s-.221,o+.19,z],.039,cast);
    }
  }
  function cabinet(t,s,o,h=1.21,w=.72,c=cast,y=GY){
    const {B}=linkArt.frame(t);
    B(s,o,y-.34,w+.132,.493,.633,cast,'nlCast');
    B(s,o,y+.146,w,h,.479,c,'nlStone');
    B(s-.254,o,y+.226,w-.089,h-.155,.041,steel);
    B(s-.283,o,y+.24,w-.119,h-.19,.038,c);
    B(s-.31,o+w*.29,y+h*.481,.042,.19,.047,dark);
    B(s,o,y+h+.128,w+.094,.067,.573,steel);
  }

  // 格構柱的四根角鋼和交替斜腹材。梁及柱由同一組幾何批次輸出。
  function lattice(t,s,x,y,top,w=.42,c=steel){
    const {rod,B}=linkArt.frame(t);
    B(s,x,y-.47,w+.526,.762,w+.526,cast,'nlCast');
    for(const d of [-1,1])for(const g of [-1,1])
      B(s+g*w*.5,x+d*w*.5,y+.203,.077,top-y-.203,.076,c);
    const k=Math.ceil((top-y)/.623);
    for(let i=0;i<k;i++){
      const z=y+i*(top-y)/k,h=z+(top-y)/k,f=i%2?1:-1;
      for(const g of [-1,1]){
        rod([s+g*w*.5,x+f*w*.5,z],[s+g*w*.5,x-f*w*.5,h],.043,c);
        rod([s+f*w*.5,x+g*w*.5,z],[s-f*w*.5,x+g*w*.5,h],.043,c);
      }
    }
  }
  function girder(t,s,l,r,y,h=.636,c=steel){
    const {rod}=linkArt.frame(t);
    const k=Math.ceil((r-l)/.636);
    for(const d of [-.214,.214]){
      for(const z of [y,y+h])rod([s+d,l,z],[s+d,r,z],.082,c);
      for(let j=0;j<k;j++){
        const at=i=>[s+d,l+(r-l)*i/k,y+h*(i%2)];
        rod(at(j),at(j+1),.047,c);
      }
    }
  }
  // 台 9 聖湖橋下穿段。左側方窗通往隔孔，46:10.4 右牆先結束，46:11.1 才越過左牆。
  function shenghu(t,r,a,b){
    if(brOn)return;
    linkArt.init();
    const {B,rod,pole}=linkArt.frame(t),n=nOff((a+b)/2),right=579423.9;
    const wall=(l,h,x1,x2,bottom,top,c=cast,mat='nlCast')=>{
      const u=Math.max(l,a),v=Math.min(h,b);
      if(v>u)lbox(t,mat,u,v,x1,x2,bottom,top,c,4.5);
    };
    wall(a,b,-18,n+16,6.14,7.41,[.255,.247,.214]);
    wall(a+1.2,b-1.2,-30,n+34,7.41,7.5,[.445,.44,.398],'asph');
    wall(a,b,-18,-9.2,-.98,6.17);
    wall(a,b,-9.2,-3.32,-.71,-.21,steel);
    wall(a,b,-4.11,-3.38,-.89,.59,pale);
    wall(a,b,-4.11,-3.38,3.22,6.15,pale);
    let edge=a;
    for(const s of [579398.9,579405.2,579411.5,579417.8,579424.1]){
      wall(edge,s,-4.11,-3.38,.59,3.22,pale);edge=s+3.72;
      for(const z of [.55,3.201])wall(s-.12,edge+.12,-4.2,-3.345,z,z+.093,cast);
    }
    wall(edge,b,-4.11,-3.38,.59,3.22,pale);
    wall(a,right,n+3.4,n+16,-.87,6.17,pale);
    wall(a,b,-3.42,-2.75,-.57,-.14,cast);
    wall(a,right,n+2.79,n+3.65,-.57,-.14,cast);
    for(const s of [a,b-.46])wall(s,s+.46,-20,n+18,7.21,8.52);
    for(const [x,s1] of [[-3.235,b],[n+3.26,right]])for(const y of [1.014,3.92,4.24,4.61,5.09]){
      if(x<0&&y<3.24)continue;
      rod([a,x,y],[s1,x,y],y>4.22?.105:.072,steel);
      for(let s=a+1.5;s<s1;s+=4.81)B(s,x,y-.131,.263,.069,.112,dark);
    }
    for(const o of [-9,2.1,n+8]){
      pole(a+.36,o,7.66,14.66,.119,steel,'col',8);
      for(const d of [-1,1]){
        rod([a+.36,o,13.34],[a+.36,o+d*1.76,14.83],.07,steel);
        B(a+.36,o+d*1.76,14.71,.78,.164,.29,steel);
      }
    }
  }
  // 新蘇澳一號前左方的上坡道路。保留圖資折線，讓埋住車道的近景坡面退開。
  function approach(t){
    if(brOn)return;
    if(t.s[0]===559200){
      // 圖資舊庫與 36:41.3 黃庫重疊。限縮至第 233 塊那一筆，不刪站外民宅。
      t.mt.B=t.mt.B.filter(b=>{
        if(b.k!=='shed'||b.h!==7)return true;
        const [s,o]=offS(t,b.p[0]);return s<560832||s>560860||o< -37||o> -24;
      });
    }
    if(t.s[0]===561600||t.s[0]===566400){
      // 37:38.2 可見另一股的洞口，40:12.0 兩股間為碎石和低草。
      const north=t.s[0]===566400,[px,,pz]=LF(t,north?568017:562632,12);
      t.mt.T=t.mt.T.filter(p=>{
        if(Math.abs(p[0]-px)+Math.abs(p[1]-pz)>112)return true;
        const [s,o]=offS(t,p);
        return !(o>4.3&&o<nOff(s)-3.2&&(north?s>567990&&s<568082:s>562591&&s<562672));
      });
      // 只壓低分線之間的露天斷面。隧道、軌道基床與外側山體保留。
      for(const [a,b,k,n,m,A,B,split] of t.mt.st){
        if(k!=='o'||!split||split[1]!=='o')continue;
        for(const [s,Y,X,w] of [[a,A,split[2],n],[b,B,split[3],m]]){
          if(!(s>562584&&s<=562672||s>=567989.9&&s<568082))continue;
          for(let i=0;i<X.length;i++)if(X[i]>4.9&&X[i]<w-4.9)
            Y[i]=Math.min(Y[i],-.276+.131*Math.cos(.53*X[i]));
        }
      }
    }
    if(t.s[0]!==576000)return;
    for(const r of t.mt.rd){
      if(r.w!==5.5||Math.abs(ptN(t,...r.p[0])-577918.3)>1.4)continue;
      // 地面支路與上方橫向道路銜接，從橋旁的低處抬升到交會點。
      for(let i=0;i<r.p.length;i++){
        const u=ptN(t,...r.p[i]);
        // 低處接橋下道路，路頂與橫向道路的實際接點同高。
        const ramp=u<577875?-4.97+(u-577808)*.113:2.601+(u-577875)*.121;
        r.y[i]=Math.max(r.y[i],ramp);
      }
      const path=r.p.map((p,i)=>[...offS(t,p),r.y[i]]).reverse();
      for(const [a,b,k,n,m,ya,yb,split] of t.mt.st){
        if(k==='t'||a>577918||b<577807)continue;
        for(const [s,Y,h] of [[a,ya,2],[b,yb,3]]){
          const j=path.findIndex(v=>v[0]>=s);
          if(j<1)continue;
          const A=path[j-1],B=path[j],f=(s-A[0])/(B[0]-A[0]),x=A[1]*(1-f)+B[1]*f,y=A[2]*(1-f)+B[2]*f;
          for(let i=0;i<=9;i++){
            const u=split?split[h][i]:-OF9[10-i];
            const d=Math.max(0,Math.abs(u-x)-5.5);
            if(d<7.4)Y[i]=Math.min(Y[i],y-.38+d*1.14);
          }
        }
      }
      M.nlHillPaint??=L({...po(5)});
      NOCAST.add('nlHillPaint');
      for(const x of [-2.43,-.116,.116,2.43])
        ribbon('nlHillPaint',r.p,r.y,.143,x-.064,x+.064,[1,6],Math.abs(x)>2?[.88,.88,.833]:yellow);
      for(const side of [-1,1]){
        const x=side*2.759;
        ribbon('nlCast',r.p,r.y,-1.227,x,x,[.59,3.6],side>0?cast:steel,v=>[v[0]*side,0,v[1]*side],1.456);
        ribbon('nlCast',r.p,r.y,.217,x-.073,x+.073,[.36,2.5],pale);
      }
      const lamp=[.415,.413,.41];
      const {pole,rod,B}=linkArt.frame(t);
      for(const j of [3,7,11]){
        const [s,x,y]=path[j],m=x-3.26;
        pole(s,m,y-.824,y+5.42,.071,lamp,'col');
        rod([s,m,y+5.416],[s,m+.967,y+5.71],.071,lamp);
        B(s,m+1.21,y+5.66,.666,.098,.287,pale);
      }
      for(const lane of t.mt.rd){
        const last=lane.p.length-1;
        if(lane!==r&&lane.w===5.5&&Math.abs(ptN(t,...lane.p[last])-577875.22)<.8){
          const j=r.p.findIndex(p=>Math.hypot(p[0]-lane.p[last][0],p[1]-lane.p[last][1])<.32);
          if(j>=0){
            const d=r.y[j]-lane.y[last];
            for(let k=0;k<Math.min(last,4);k++)lane.y[last-k]+=d*(1-k*.25);
          }
        }
        if(lane.w!==5.5||Math.abs(ptN(t,...lane.p[0])-577805.9)>1.6)continue;
        lane.y[1]=r.y[r.y.length-1];
        for(let j=2;j<Math.min(6,lane.y.length);j++)lane.y[j]+=Math.max(0,6-j)*.173;
        ribbon('nlHillPaint',lane.p,lane.y,.148,2.37,2.48,[.36,2.5],pale);
      }
      break;
    }
  }
  // 25:28 和平南端三道並列門架。里程是現有六根柱的位置，切、復及斷電資料另由行車模組管理。
  function* hepingGates(t){
    const {B,pole,rod}=linkArt.frame(t),silver=[.523,.559,.58],black=[.034,.034,.043];
    const insulator=(s,o,h)=>{
      pole(s,o,h,h+.53,.058,black,'col',6);
      if(!mob)for(let j=0;j<6;j++)pole(s,o,h+.063*j+.054,h+.063*j+.094,.087,wire,'col',6);
    };
    for(const s of [538504,538506.6,538509.2]){
      const l=-3.95,r=nOff(s)+3.95;
      girder(t,s,l,r,7.06,.577,silver);
      for(const o of [l,r]){
        const d=Math.sign(o),x=o+.218*d;
        pole(s,o,-1.14,8.83,.207,[.697,.632,.519],'conc',10);
        pole(s,o,-.746,-.204,.318,cast,'nlCast',8);
        for(const y of [.69,5.71,7.06,7.62])pole(s,o,y,y+.07,.228,steel,'col',8);
        B(s+.387,o-.102*d,-.342,.493,.408,.414,pale,'nlCast');
        rod([s+.387,o,-.46],[s+.387,o,.612],.081,steel);
        rod([s,o-.91,8.132],[s,o+.82,8.132],.099,silver);
        for(const f of [-.774,.688])insulator(s,o+f,8.17);
        if(o>0&&s!==538506.6){
          for(const u of [-.235,.235])rod([s+u,x,-.53],[s+u,x,7.17],.046,steel);
          for(let k=0;k<19;k++)rod([s-.237,x,.13+k*.375],[s+.237,x,.13+k*.375],.036,steel);
        }
      }
      yield;
    }
    for(const o of [-2.65,-.39,1.35]){
      rod([538504,o,7.59],[538504,o-.24,8.05],.11,wire);
      insulator(538504,o-.24,8.04);
    }
    for(const [a,b] of [[-3.262,-2.89],[-2.89,-.63],[-.63,1.11],[7.57,9.035]]){
      const cable=j=>[538504,a+(b-a)*j/5,8.601-.24*Math.sin(j/5*Math.PI)];
      for(let j=0;j<5;j++)rod(cable(j),cable(j+1),.03,wire);
    }
    for(const o of [-4.724,-3.262,7.577,9.037]){
      const cable=j=>[538504+1.3*j,o,8.68-.209*Math.abs(Math.sin(j*.5*Math.PI))];
      for(let j=0;j<4;j++)rod(cable(j),cable(j+1),.031,wire);
    }
  }

  // 25:14～58 海側堤防與山側鐵欄。以同一張透明遮罩畫密直條，減少一公里欄杆的頂點量。
  function* heping(t){
    if(t.s[0]!==537600||brOn)return;
    const {B,rod,pole,P,face}=linkArt.frame(t),r=rand217;
    if(!M.nlFence){
      const map=linkArt.texture(128,(c,n,R)=>{
        for(let i=0;i<8;i++){
          const v=116+R()*72;c.fillStyle='rgb('+v+','+(v-7)+','+(v-16)+')';
          c.fillRect(i*16,0,8.1,n);c.fillStyle='#494440';c.fillRect(i*16+5,0,3.2,n);
          c.fillStyle='#c5b5a6';c.fillRect(i*16,0,1.6,n);
        }
        c.fillStyle='#88817b';for(const y of [1,113])c.fillRect(0,y,n,8);
      });
      M.nlFence=L({map,alphaTest:.34,side:THREE.DoubleSide});NOCAST.add('nlFence');
    }
    const mesh=(s,e,x,y,o,c)=>{
      const q=gat('S',s);
      face('nlFence',[s,x,y],[e,x,y],[e,o,y+1.28],[s,o,y+1.28],[q.nx,0,q.nz],c,(e-s)/1.53);
      rod([s,o,y+1.263],[e,o,y+1.263],.084,linkArt.scale(c,.41));
    };
    for(const [a,b,x] of [[538093,539011,-5.16],[539011,539189,-12.45]]){
      for(let s=a;s<b;s+=8.64){
        const v=Math.min(b,s+8.64),c=[.39,.338,.258],y=.178;
        lbox(t,'nlPortal',s,v,x-.134,x+.134,-2.22,y,linkArt.scale(c,.86+r(s)*.42));
        mesh(s,v,x,y,x,s>538270&&s<538296||s>538449&&s<538460?[.104,.354,.211]:[.321,.146,.079]);
        for(let u=s;u<v;u+=2.88)B(u,x,-.08,.125,1.69,.133,[.162,.076,.044]);
        if(s<538953&&Math.round((s-a)/8.64)%5===0){
          const o=x-7.48,top=4.76;
          pole(s,o,-4.85,top,.105,pale,'col',7);
          rod([s,o,top],[s,o-.34,top+.64],.089,pale);
          rod([s,o-.34,top+.64],[s,o-2.27,top+.88],.095,pale);
          B(s,o-2.47,top+.812,.911,.149,.254,steel);
        }
        if(Math.round((s-a)/8.64)%18===0)yield;
      }
    }
    mesh(538830,538833.19,-4.53,-.17,-5.02,[.146,.41,.258]);
    for(let s=539089;s<=539218;s+=2.33){
      const o=-11.33-r(s)*.89;
      linkArt.rock(P(s,o,-.695),.45+.49*r(s+4),.39+.33*r(s+7),s);
    }
    for(const u of [539095.7,539097.8,539099.9])rod([u,-11.07,-.47],[u,-12.23,1.34],.105,cast);
    // 海堤按 S 原值連成一層，牆腳跟坡面接合。25:36 之後才有間歇樹叢。
    for(let s=538192;s<539416;s+=11.8){
      const e=Math.min(s+11.8,539416),o=nOff((s+e)*.5)+9.6;
      const c=linkArt.scale([.295,.322,.399],.8+.28*r(s));
      lbox(t,'nlCast',s,e,o-.242,o+.242,-4.3,1.526,c,5.91);
      lbox(t,'col',s,e,o-.273,o+.273,1.515,1.591,[.227,.227,.213]);
      if(Math.round((s-538192)/11.8)%24===0)yield;
    }
    for(let j=0;j<23;j++){
      const s=538171+j*.931,o=15.17+r(s)*2.24,y=mtY(t,s,o);
      for(let k=0;k<3;k++){
        const x=k*2.094+r(j),u=s+.87*Math.sin(x),v=o+.87*Math.cos(x);
        rod([s,o,y+.891],[u,v,y+.29],.486,cast,'nlCast');
      }
      pole(s,o,y+.53,y+1.59,.29,cast,'nlCast',5);
    }
    for(const o of [-3,nOff(538130.3)+3])vertical(t,538130.3,o,2.37,'邊坡防護起點',o<0?'K41+800':'','#292825');
    back(t,538725,-3.681,1.507);
    rod([538455,-3.31,-.61],[538455,-3.58,1.013],.071,[.772,.075,.036]);
    // 25:45 公路右緣的綠底路牌。方向箭頭及其他小字不清。
    const s=538969.4;
    pole(s,-13.26,-2.07,5.6,.122,pale);
    rod([s,-13.26,5.6],[s,-16.8,5.6],.119,pale);
    observedPanel(t,s-.11,-16.02,5.6,2.78,1.379,'nrHepingRoad',(c,w,h)=>{
      c.fillStyle='#e3e5d9';c.fillRect(0,0,w,h);c.fillStyle='#196346';c.fillRect(4,4,w-8,h-8);
      tx_(c,'和平',w*.5,h*.36,h*.36,'#eeeeec',700);
      tx_(c,'Heping',w*.5,h*.719,h*.207,'#eeeeec',500);
    },false);
    yield*hepingGates(t);
  }

  // 漢本外側 28:42.4～29:03.5。設備外觀以既有股道為基準，機房與箱體靠路基落地。
  function* hanben(t){
    if(brOn)return;
    const {B,P,face,pole,rod}=linkArt.frame(t);
    if(t.s[0]===542400){
      for(const o of [-3,7.2])vertical(t,543215.26,o,2.231,'邊坡防護終點',o<0?'K36+708':'','#232329');
      board217(t,543892,-11.68);
      yield;
    }
    if(t.s[0]!==544800)return;
    B(544811.82,-6.835,-1.1,3.64,3.397,4.27,pale,'nlCast');
    B(544811.82,-6.835,2.28,4.24,.247,4.756,cast);
    for(const o of [-7.433,-6.185])B(544809.651,o,.869,.814,.656,.071,dark);
    B(544811,-4.969,-.51,.153,2.34,1.128,steel);
    const s=544978.8,x=12.16;
    // 白桿上小藍箭頭，橘底雙菱形。後方兩座白色背面保留既有設備。
    pole(s,x,-1.37,1.854,.064,pale);
    observedPanel(t,s,x,1.293,.573,.953,'nrArrowDiamond',(c,w,h)=>{
      c.fillStyle='#194775';c.fillRect(w*.335,0,.33*w,h*.399);
      c.fillStyle='#eeeeea';c.fillRect(w*.461,h*.132,w*.078,h*.22);
      c.beginPath();c.moveTo(.371*w,h*.153);c.lineTo(.5*w,h*.044);c.lineTo(.629*w,h*.153);c.fill();
      const polygon=(z,color)=>{
        c.fillStyle=color;c.beginPath();c.moveTo(.5*w,h*(.701-z*.278));c.lineTo(w*(.5+.487*z),.701*h);
        c.lineTo(.5*w,h*(.701+z*.278));c.lineTo(w*(.5-.487*z),.701*h);c.fill();
      };
      for(const [z,k] of [[1,'#ecece0'],[.846,'#ed9935'],[.58,'#53200f'],[.406,'#ed9935'],[.17,'#53200f']])polygon(z,k);
    });
    number(t,545330.26,-3,.893,'34/12');
    // 護坡基腳帶淺溝，坡面略向山側斜，末端在鳴笛牌以前收束。
    for(let u=545147;u<545290;u+=6.37){
      const v=Math.min(545290,u+6.37),q=gat('S',u),h=s=>4.081+.367*rand217(s);
      const c=linkArt.scale([.558,.484,.409],.8+.32*rand217(u));
      face('nlPortal',[u,-4.92,-.73],[v,-4.92,-.73],[v,-6.784,h(v)],[u,-6.784,h(u)],[q.nx,.39,q.nz],c,1.24,.91);
      lbox(t,'nlCast',u,v,-4.61,-4.157,-.71,-.501,steel);
      for(const o of [-4.668,-4.135])lbox(t,'nlCast',u,v,o-.076,o+.076,-.75,-.354,cast);
      if(rand217(u+66)<.72){
        const a=Math.atan2(q.nz,q.nx);
        linkTerrain.leaf(P(u,-5.899,h(u)-1.096),a,3.12,2.036,u,[.892,.881,.458]);
      }
    }
    // 短橋後靠海的矮電器間。
    B(545515,14.36,-3.489,4.73,4.91,8.3,pale,'nlCast');
    B(545515,14.36,1.403,5.29,.194,8.807,cast);
    for(const u of [545512.3,545514,545515.7,545517.4])B(u,11.832,.21,.057,.61,1.256,dark);
    cabinet(t,545535.43,8.774,1.839,.794,[.24,.163,.106]);
    // 僅洞門前有照片可判斷淺色床板與軌枕。
    const b=545546.29,a=545530.7;
    in1(()=>linkQing.deck(t,a,b,false));
    inN(()=>linkQing.deck(t,s2n(a),s2n(b),false));
    yield;
  }

  // 34:42.88 天橋前、34:44.38 棚尾透明框、34:45.38 兩面月台各自立桿。
  // [圖磚原支點、量估 S、左島柱心、右島柱心]。外股仍有各自的支柱。
  const wutaPosts=[[null,557313.64,-4.72,8.71],[557345.22,557367.92,-4.94,8.61],
                   [557390.22,557407.3,-3.82,8.195]];
  function wutaFeeders(t){
    for(const [prev,s] of wutaPosts){
      const i=t.cat.findIndex(c=>prev==null?ptN(t,c[0],c[1])>s:Math.abs(ptN(t,c[0],c[1])-prev)<1);
      if(i<0)continue;
      const [x,,z,q]=LF(t,s,0);
      const outer=[0,1].map(id=>linkStock.siding(t,id,s)?.o).filter(Number.isFinite);
      t.cat.splice(i,prev==null?0:1,[x,z,q.nx,q.nz,0,[[0,nOff(s)],...outer.map(o=>[o])]]);
    }
  }
  // 南澳 36:43.4、54.4，兩端是圓桿單臂。月台段的格構柱介於左右兩組門架。
  const nanaoPosts=[[null,560883.26,-3.68,8.036],[561170.09,561190.82,-4.197,8.774]];
  const nanaoGates=[[560900.09,560919.34],[560945.09,560971.37],[560990.09,561015.76],
                    [561035.09,561060.37],[561080.09,561106.72],[561125.09,561147.42]];
  // 36:34.8～36:36.5。斜交的路面佔了兩股不同里程，電車線由左、右兩座
  // 單邊桁架懸吊。支柱落在道口兩個外角，沿用實際接觸線位置。
  const crossingPosts=[[560659.24,-3.644,6.48],[560697.62,7.931,-2.342]];
  function nanaoFeeders(t){
    const index=t.cat.findIndex(c=>{
      const s=ptN(t,c[0],c[1]);
      return s>560675&&s<560710;
    });
    if(index>=0)t.cat.splice(index,1,...crossingPosts.map(([s])=>{
      const [x,,z,q]=LF(t,s,0);
      return [x,z,q.nx,q.nz,0,[[0,nOff(s)]]];
    }));
    for(const [prev,s] of [...nanaoPosts,...nanaoGates]){
      const i=t.cat.findIndex(c=>prev==null?ptN(t,c[0],c[1])>s:Math.abs(ptN(t,c[0],c[1])-prev)<1);
      if(i<0)continue;
      const [x,,z,q]=LF(t,s,0);
      const sides=ids=>ids.map(id=>linkStock.siding(t,id,s)?.o).filter(Number.isFinite);
      const left=sides([2,1,0]),right=sides([3,4,5]),middle=[0,nOff(s)];
      const single=nanaoPosts.some(p=>p[1]===s);
      const rows=single?[left,middle,right]:s===561060.37?[[...left,...middle,...right]]:[left,[...middle,...right]];
      t.cat.splice(i,prev==null?0:1,[x,z,q.nx,q.nz,0,rows]);
    }
  }
  function crossingMast(t,s,hc){
    const post=crossingPosts.find(r=>Math.abs(s-r[0])<.42);
    if(!post)return false;
    const [,o,end]=post,c=[.318,.312,.283],d=Math.sign(end-o),y=hc+1.95;
    const {B,rod}=linkArt.frame(t);
    for(const ds of [-.481,.481]){
      lattice(t,s+ds,o,-.693,y+.729,.446,c);
      girder(t,s+ds,Math.min(o,end),Math.max(o,end),y,.712,c);
      rod([s+ds,o,y-1.189],[s+ds,o+d*1.71,y],.093,c);
    }
    for(let x=o;d*(end-x)>.05;x+=d*1.13){
      rod([s-.667,x,y],[s+.667,x,y],.082,c);
      rod([s-.667,x,y+.712],[s+.667,x,y+.712],.082,c);
    }
    B(s,o,-.71,1.126,.532,2.037,cast,'nlCast');
    return true;
  }
  const islandPosts=[...wutaPosts,...nanaoPosts];
  const gates=[576398.8,576405.3,576411.8,576418.3,576424.8];
  // 46:36、46:37.5、46:40。外側門架很寬，月台末端與兩側股間還有獨立支點。
  function stationPosts(t,s,base,top,posts){
    if(brOn||t.s[0]!==578400)return;
    const {B}=linkArt.frame(t);
    const support=(x,code)=>{
      const u=sideClear.place(t,gat('S',s),x,.6);
      if(Math.abs(u-x)>.45)return;
      lattice(t,s,u,base,top+.62,.428,[.378,.354,.289]);
      B(s,u,base-.21,.972,.709,.947,cast,'nlCast');
      if(code)number(t,s-.159,u,1.585,code);
      posts.push(u);
    };
    if(Math.abs(s-580114.51)<.56)support(3.94,'90/10');
    if(Math.abs(s-580159.5)<.56){
      support(-4.312,'90/8A');
      support(3.687,'90/8');
    }
    if(Math.abs(s-580204.49)<.56)support(-3.304,'90/4');
    posts.sort((a,b)=>a-b);
  }
  function feeders(t){
    if(!brOn&&(t.s[0]===540000||t.s[0]===542400)){
      // 兩條工務短股只把門架支柱移到外側。找不到實際接觸線時不會建立該股懸臂。
      for(const row of t.cat){
        const s=ptN(t,row[0],row[1]),offsets=row[5][0];
        if(Math.abs(s-544430.3)<1)offsets.unshift(-14.5);
        if(Math.abs(s-540470.3)<1||Math.abs(s-540515.3)<1)offsets.push(s<540500?18.27:17.47);
        // 26:46.5 第一座廊口前的門架，26:52.5 第二座前的門架已在車後。
        if(Math.abs(s-540695.3)<1||Math.abs(s-540920.3)<1){
          const [x,,z,q]=LF(t,s<540800?540718.6:540904.12,0);
          row.splice(0,4,x,z,q.nx,q.nz);
        }
      }
    }
    if(!brOn&&t.s[0]===556800)wutaFeeders(t);
    if(!brOn&&t.s[0]===559200)nanaoFeeders(t);
    if(!brOn&&t.s[0]===568800){
      const s=569293.44,[x,,z,q]=LF(t,s,0);
      const i=t.cat.findIndex(c=>ptN(t,c[0],c[1])>s);
      if(i>=0)t.cat.splice(i,0,[x,z,q.nx,q.nz,0,[[0]]]);
    }
    if(t.s[0]!==576000||brOn)return;
    const idx=t.cat.findIndex(c=>Math.abs(ptN(t,c[0],c[1])-576424.8)<1);
    if(idx<0)return;
    t.cat.splice(idx,0,...gates.slice(0,-1).map(s=>{
      const [x,,z,q]=LF(t,s,0);
      return [x,z,q.nx,q.nz,0,[[0]]];
    }));
  }
  function older(t,s){
    const {B,rod}=linkArt.frame(t);
    const c=[.217,.193,.157],x=-4.61;
    B(s-.29,0,7.14,7.3,1.12,.32,c,'nlPortal',5);
    B(s-.29,0,8.27,7.84,.203,.52,cast,'nlCast');
    for(const d of [-1,1])B(s-.28,d*3.71,-.6,.65,9,.31,c,'nlPortal',5);
    for(const d of [-.266,.266])rod([s-.55,x+d,-.36],[s-.55,x+d,8.84],.058,steel);
    for(let y=.084;y<8.81;y+=.34)rod([s-.55,x-.265,y],[s-.55,x+.265,y],.042,steel);
    observedPanel(t,s-.49,0,7.699,4.02,.707,'oldS4',(c,w,h)=>{
      c.fillStyle='#3b3328';c.fillRect(0,0,w,h);
      tx_(c,'四',w*.539,h*.51,h*.52,'#bfa979',800);
      tx_(c,'號',w*.688,h*.51,h*.52,'#bfa979',800);
    },false);
  }
  // 45:07.8 道路左側三層房舍。底層有挑簷、鐵門和石砌院牆。
  function hillHouses(t){
    const {B,P,rod,pole}=linkArt.frame(t);
    for(const [a,b,x,w,y,len] of [
      [577827.8,577847,-28.65,14.01,1.97,3],[577839,577859,-47.21,17.9,2.23,3],
      [577859,577879,-34.18,15.6,3.38,2]
    ]){
      const l=x-w/2,r=x+w/2,H=y+len*3.032+1.14;
      const age=a===577827.8?[.569,.504,.447]:[.451,.43,.382];
      lbox(t,'nlCast',a,b,l,r,y-4.4,H,age,3.53);
      lbox(t,'nlCast',a-.54,b+.39,l-.45,r+.45,H,H+.176,pale);
      for(let i=0;i<len;i++){
        const fy=y+.676+i*3.032;
        for(let j=0;j<4;j++){
          const u=l+(j+.5)*w*.25;
          B(a-.065,u,fy,w*.181,1.86,.122,dark);
          for(const g of [-.35,.35])B(a-.14,u+g*w*.137,fy+.147,w*.081,1.63,.072,[.095,.135,.143]);
          B(a-.145,u,fy+.58,w*.186,.081,.097,steel);
          B(a-.155,u,fy-.08,w*.186,.122,.337,cast,'nlCast');
          if(i&&j===1)B(a-.3,u+.73,fy-.363,.647,.363,.538,pale);
        }
        for(let u=a+2;u<b;u+=4.62){
          B(u,r+.069,fy,.151,1.8,2.28,dark);
          B(u,r+.114,fy+1.75,.171,.128,2.33,steel);
        }
      }
      for(let i=0;i<=4;i++)B(a-.223,l+w*i/4,y-.75,.24,H-y+.72,.328,cast,'nlCast');
      B(a-1.48,x,y+2.76,w+.8,.214,3.02,[.226,.272,.259],'nlTin');
      B(a-.667,x,y+5.72,w+.35,.159,1.57,pale,'nlCast');
      for(const v of [l+.25,r-.25]){
        pole(a-2.68,v,y-1.44,y+2.84,.071,steel);
        rod([a-.771,v,y+5.89],[a-2.695,v,y+5.89],.09,steel);
      }
      for(const z of [y+6.48,y+6.75])rod([a-1.257,l,z],[a-1.257,r,z],.048,steel);
      for(let v=l;v<=r;v+=.562)B(a-1.26,v,y+5.856,.036,.898,.038,steel);
    }
    const q=gat('S',577813);
    for(let i=0;i<17;i++){
      const x=-18-i*1.6,s=577816.2+.076*(x+18),y=.83-.049*(x+18);
      B(s,x,y-6.72,1.628,6.7,.65,cast,'nlPortal');
      B(s,x,y-.11,1.64,.151,.743,pale,'nlCast');
      for(let j=0;j<4;j++){
        const h=rand217(i*4+j)*.85;
        linkTerrain.leaf(P(s+.865+j*.72,x,y-.39),Math.atan2(q.nz,q.nx)+h,2.8,.663+h*1.82,i-j,[.66,.794,.44]);
      }
    }
  }
  // 40:12.0 出洞後擋土牆逐段降低，牆頂向外退，牆面保留濕痕和接縫。
  function nanaoWing(t,a,b){
    const {rod,face}=linkArt.frame(t),stone=[.259,.261,.246];
    const top=s=>3.327-(s-567990)*.083,side=s=>[s,-4.686,top(s)];
    const q=gat('S',(a+b)*.5);
    face('nlPortal',[a,-4.073,-.822],[b,-4.073,-.822],side(b),side(a),[q.nx,.2,q.nz],stone,(b-a)/4,1.12);
    rod(side(a),side(b),.131,cast);
    for(let v=a;v<b-.01;v+=3.016){
      rod([v,-4.046,-.771],side(v),.036,dark);
      const h=top(v);
      if(h>1.8&&!mob){
        const [x,y,z]=PT_(t,v,-4.54,h-.916);
        card(x,y,z,q.dx,q.dz,1.82,1.24,'ivy',0,1,[.551,.594,.345]);
      }
    }
  }
  // 36:22.7 灰色門架。原有兩道扶手與主梁保留，另建緊密欄杆、右梯和設備。
  function inspectionWalk(t){
    const {B,rod}=linkArt.frame(t),s=560300,rail=[.288,.297,.289];
    for(const z of [s-.45,s+.45]){
      for(const y of [7.794,8.285,8.789,9.032])rod([z,-4.4,y],[z,8.6,y],.038,rail);
      for(let o=-4.4;o<=8.61;o+=.65)rod([z,o,7.575],[z,o,9.072],.033,rail);
    }
    for(const o of [-.15,4.069]){
      B(s,o,6.966,.336,.34,.43,pale,'col',1,true);
      B(s-.27,o,7.016,.262,.214,.251,steel,'col',1,true);
    }
    const cage=(j,y)=>[s+.39*Math.cos(j*.524),8.756+.638*Math.sin(j*.524),y];
    for(const d of [-1,1])rod([s+d*.298,8.756,-.498],[s+d*.298,8.756,9.087],.051,steel);
    for(let y=-.318;y<9.04;y+=.327)rod([s-.298,8.756,y],[s+.298,8.756,y],.046,steel);
    for(const j of [1,3,5])rod(cage(j,1.792),cage(j,9.06),.039,rail);
    for(let h=1.804;h<9.096;h+=1.03)
      for(let i=0;i<6;i++)rod(cage(i,h),cage(i+1,h),.038,rail);
    for(const o of [-3.31,7.333])cabinet(t,s-1.83,o,.934,.777,pale);
  }
  function* nanao(t){
    const {B,rod,pole}=linkArt.frame(t),ochre=[.515,.298,.099],tin=[.636,.588,.442];
    if(t.s[0]===556800){
      // 34:48.0 右側外伸平台、34:49.6 洞前機櫃群及左側格構桿編號。
      const a=557466.41,b=557472.77;
      B((a+b)/2,12.929,-.477,2.68,.298,b-a,cast,'nlCast');
      for(const y of [.309,.92]){
        rod([a,14.2,y],[b,14.2,y],.075,pale);
        for(const z of [a,b])rod([z,11.63,y],[z,14.2,y],.062,pale);
      }
      for(const z of [a,a+2.12,b-2.12,b]){
        B(z,14.199,-2.1,.121,3.05,.093,steel);
        B(z,11.65,-1.581,.117,1.19,.112,steel);
      }
      number(t,557514.2,-3,.695,'22/2');
      cabinet(t,557517.19,8.765,1.666,.962,tin);
      cabinet(t,557520.04,8.864,1.374,1.069,pale);
      cabinet(t,557522.67,8.388,.933,.664,cast);
      yield;
    }
    if(t.s[0]===559200){
      inspectionWalk(t);
      for(const [s,o,h] of [[560381.15,-4.721,1.58],[560382.41,-3.45,1.16],[560524.63,-3.679,1.35]])
        cabinet(t,s,o,h,.829,[.288,.201,.125]);
      back(t,560532.72,-2.955,1.507,1);
      yield;
    }
    if(t.s[0]===561600){
      // 兩股間留低草，保留朝右側洞口的視線。
      for(let v=562603;v<562667;v+=mob?3.2:1.76){
        const q=gat('S',v);
        for(let o=6.3;o<26.6;o+=3.2){
          const y=mtY(t,v,o)??-.4,u=rand217(v+o);
          linkTerrain.leaf(PT_(t,v,o,y-.224),Math.atan2(q.nz,q.nx)+u,3.91,.72+u*.703,v-o,[.809,1.067,.572]);
        }
      }
      yield;
      // 37:38.5，「17／3WU」在 fixtures217。其後是一列褐色雙門、斜蓋機櫃。
      const color=[.386,.247,.14];
      for(const [s,o,h] of [[562636.67,3.862,1.164],[562638.67,3.788,1.274],[562640.09,3.926,1.306],[562642.61,4.203,1.73]]){
        cabinet(t,s,o,h,1.026,color,-.369);
        B(s-.317,o,-.101,.022,h-.144,.029,dark);
        for(const d of [-1,1])rod([s,o,-.178+h+.144],[s,o+.572*d,-.178+h],.086,[.201,.156,.112]);
      }
      yield;
    }
    if(t.s[0]===566400){
      // 40:12.3 直式柱牌。40:16.2 只見菱形背，40:22.7 左側小屋及舊鋼軌。
      const s=568009.97,o=3.417;
      vertical(t,s,o,1.768,'東澳');number(t,s,o,1.243,'11/50');
      observedPanel(t,s-.139,o,2.21,.284,.321,'dongaoPole1',(c,w,h)=>{
        c.fillStyle='#d07822';c.fillRect(0,0,w,h);tx_(c,'1',w*.5,h*.52,w*.812,'#292420',710);
      },false);
      B(568012.32,3.139,-.628,.142,.889,.163,pale);
      back(t,568141.54,3.469,1.646);
      B(568349.47,-10.564,-6.433,5.473,5.993,6.776,cast,'nlCast');
      B(568349.47,-10.564,-.453,4.311,3.025,5.391,[.18,.226,.255],'nlTin');
      B(568349.47,-10.564,2.541,4.672,.213,5.89,[.115,.117,.106]);
      B(568346.76,-9.724,.455,1.163,1.184,.114,pale);
      B(568346.684,-9.724,.51,1.04,1.057,.069,dark);
      B(568346.724,-11.294,-.392,1.202,2.293,.102,pale);
      for(let i=0;i<4;i++)rod([568338.1,-2.74+i*.134,-.081],[568353.07,-2.74+i*.134,-.081],.111,[.14,.094,.067]);
      yield;
    }
    if(t.s[0]===568800){
      // 40:52.7 洞口前兩支黃褐方桿，白色、小黃牌字跡未確認。
      for(const [s,o] of [[569293.44,-3.114],[569296.53,-6.091]]){
        B(s,o,-.915,.303,7.904,.337,ochre,'nlStone');
        B(s,o,-.54,.561,.498,.644,cast,'nlCast');
        for(const h of [4.629,6.293])B(s,o,h,.396,.119,.422,steel);
      }
      rod([569293.44,-3.114,5.713],[569296.53,-6.091,5.787],.052,steel);
      B(569295.63,7.263,-.62,.096,1.83,.074,pale);
      B(569295.57,7.263,.47,.237,.58,.041,pale);
      B(569299.53,8.184,2.065,.558,.179,.057,pale);
      B(569299.49,8.184,1.632,.368,.224,.059,yellow);
      for(const d of [-1,1])for(let v=569279;v<569300;v+=mob?2.68:1.37){
        const o=d<0?-6.646:10.489,u=rand217(v+d),q=gat('S',v);
        linkTerrain.leaf(PT_(t,v,o,-.994),Math.atan2(q.nz,q.nx)+u,4.61,1.937+u*2.89,v-d,[.837,1.066,.541]);
      }
      yield;
    }
  }
  // 45:49.5～45:59.5。路塹左側的外露錨頭、排水槽及高網，右牆比左牆矮。
  function* suaoCut(t){
    const {B,rod,face}=linkArt.frame(t),R=rand217;
    const soot=[.106,.094,.08],moss=[.237,.244,.181],cap=[.442,.422,.381];
    for(const d of [-1,1]){
      const x=d<0?-4.74:8.86,foot=x-d*.152;
      for(let s=d<0?578868:578876;s<579190;s+=6){
        const u=s+6,high=s>=578958&&s<579144;
        const h=d<0?(high?5.13:s<578958?3.27:2.96):1.77;
        const c=linkArt.scale(d<0&&!high?moss:cast,.83+.27*R(s));
        lbox(t,'nlPortal',s,u,x-.157,x+.157,-1.42,h,c,4.96);
        for(const y of [.38,.57])rod([s,foot-d*.14,y],[u,foot-d*.14,y],.105,steel);
        for(const z of [s+.71,s+3.71]){
          B(z,foot-d*.077,.236,.319,.137,.17,soot);
          if(high&&d<0)for(const y of [1.136,3.34]){
            B(z,foot-d*.037,y,.316,.457,.52,[.263,.251,.217],'nlCast');
            B(z,foot-d*.215,y+.132,.099,.183,.182,steel);
          }
          // 上緣和錨頭下方的雨痕。
          const v=h*(.22+R(z)*.62),q=gat('S',z),a=foot-d*.018;
          face('nlCast',[z-.27,a,h],[z+.48,a,h],[z+.14,a,h-v],[z-.05,a,h-v*.906],
            [-q.nx*d,0,-q.nz*d],linkArt.scale(c,.46+.35*R(z+1)),.22,.89);
        }
        if(high&&d<0){
          for(let p=s;p<u;p+=.375)rod([p,x,h-.1],[p,x,h+1.42],.062,steel);
          for(const y of [h+.06,h+1.38])rod([s,x,y],[u,x,y],.081,steel);
        }
        if(s%18<6)yield;
      }
    }
    // 45:52.6 橋底與梁肩呈暗灰色。左為粗方柱，右邊兩細柱之間有一道橫撐。
    const a=578971.5,b=578977.5,deck=[.314,.295,.272],post=[.541,.523,.478];
    lbox(t,'nlCast',a,b,-9,13.2,6.6,7.57,deck,4.2);
    for(const s of [a+.118,b-.118]){
      B(s,2.1,7.57,22.2,.215,.326,cap,'nlCast');
      for(const y of [8.067,8.47])rod([s,-9,y],[s,13.2,y],.165,cap);
      for(let x=-8.91;x<13.2;x+=1.87)B(s,x,7.72,.212,.841,.275,cap,'nlCast');
    }
    for(const s of [a+.58,b-.58]){
      B(s,-3.918,-1.34,1.062,7.945,1.09,post,'nlCast',3);
      for(const u of [7.21,8.17])B(s,u,-1.34,.491,7.946,.68,cap,'nlCast',3);
      B(s,7.69,2.496,.718,.349,.438,cap,'nlCast');
      for(const d of [-1,1]){
        const x=d<0?-3.468:6.978;
        for(const v of [s-.546,s+.546]){
          const p=gat('S',v),k=v<s?-1:1;
          face('nlCast',[v,x,5.22],[v,x-d*1.174,6.15],[v,x-d*1.174,6.15],[v,x,6.15],
            [p.dx*k,0,p.dz*k],cap);
        }
        face('nlCast',[s-.547,x,5.22],[s+.547,x,5.22],[s+.547,x-d*1.174,6.15],[s-.547,x-d*1.174,6.15],
          [0,-1,0],deck);
        B(s,x-d*.587,6.15,1.179,.45,1.095,cap,'nlCast');
      }
    }
    linkArt.shade(t,a,b,-4.65,8.82,-.152);
    // 45:59.4 左右的四連桿，兩條上梁接到既有礙子底座。
    for(const d of [-1,1])for(const x of [-.45,.45]){
      const o=(s)=>d<0?-3.95:nOff(s)+3.95;
      for(let j=0;j<3;j++){
        const s=579128+j*2.6;
        rod([s,o(s)+x,7.59],[s+2.6,o(s+2.6)+x,7.59],.159,steel);
      }
    }
  }
  function* suao(t){
    const {P,B,rod,pole,face}=linkArt.frame(t),R=rand217;
    if(t.s[0]===573600){
      back(t,574519,nOff(574519)+3.8,1.61);
      back(t,575402,-3.23,1.38,2);
      cabinet(t,575469,-3.5,.852,.71,steel,-.34);
      for(const s of [575566,575568,575570])cabinet(t,s,nOff(s)+3.81,1.57,.964,[.173,.106,.076]);
      number(t,575593,-3.4,.774,'4/14');
    }
    if(t.s[0]===576000){
      hillHouses(t);
      for(let s=576089;s<576141;s+=1.25){
        const q=gat('S',s);
        for(let x=3.6;x<Math.min(nOff(s)-4.26,15.4);x+=1.63){
          const y=mtY(t,s,x)??-.68;
          if(y>2)continue;
          linkTerrain.leaf(P(s,x,y-.46),Math.atan2(q.nz,q.nx)+R(s+x)*.83,3.53,1.13+R(s-x)*1.29,s+x,[.94,1.194,.642]);
        }
      }
      for(const s of gates){
        for(const o of [-3.56,3.56])lattice(t,s,o,-.72,7.725,.414,[.398,.396,.385]);
        girder(t,s,-3.62,3.62,7.12,.579,[.412,.445,.471]);
      }
      cabinet(t,576410,4.57,1.53,.804,[.263,.196,.131]);
      for(const s of [576426.2,576832.2]){
        B(s-.06,-3.43,.61,.151,.355,.065,orange);
        for(const y of [1.34,1.55,1.76]){
          rod([s-4.2,3.5,y-.25],[s,3.13,y],.075,wire);
          rod([s,3.13,y],[s+6.7,2.78,y],.075,wire);
        }
      }
      cabinet(t,576821.4,3.74,1.43,.741);
      for(const s of [577559,577566,578140])cabinet(t,s,4.24,1.41,.84,steel);
      for(const [s,d] of [[577908.2,-1],[578135.2,1]]){
        for(const sign of [-1,1]){
          const q=gat('S',s);
          face('nlPortal',[s,sign*3.62,-.87],[s+4.8*d,sign*5.68,-.95],
            [s+4.8*d,sign*5.68,.85],[s,sign*3.62,4.34],[-q.nx*sign,0,-q.nz*sign],cast,1.27,.77);
          rod([s,sign*3.62,4.31],[s+4.8*d,sign*5.68,.85],.146,pale);
        }
      }
      yield;
    }
    if(t.s[0]!==578400)return;
    yield*suaoCut(t);
    for(const s of [578899.5,579079.5]){
      vertical(t,s,-3,2.55,'蘇新');
      if(s===578899.5){vertical(t,s,nOff(s)+3,2.55,'蘇新');number(t,s,-3,1.71,'0/60')}
    }
    number(t,579349.5,-3,1.712,'0/32');
    for(const o of [-3.92,nOff(579336)+3.87])back(t,579336,o,1.64);
    // 入口側壁及堤邊石料，隔孔場內股依 217 影片和 OSM 在 linkStock 補繪。
    const wall=nOff(579349)+3.51;
    lbox(t,'nlPortal',579301,579359.5,wall,wall+.87,-1.47,6.67,[.242,.232,.221]);
    for(const y of [1.19,1.51,5.97])rod([579302,wall-.076,y],[579359.5,wall-.076,y],.071,steel);
    for(let j=0;j<139;j++){
      const s=579301+R(j)*46,x=-12.36-R(j+6)*11.84;
      const base=mtY(t,s,x)??-.77;
      linkArt.rock(P(s,x,base-.24+1.27*Math.sin((s-579301)*Math.PI/46)),.56+R(j+86)*1.612,.57+R(j+151)*1.14,s);
    }
    for(let x=0;x<4;x++)for(let i=0;i<5-x;i++)
      B(579447.5+i*.873,11.2,-.57+x*.513,.91,.497,.819,cast,'nlCast');
    B(579610,8.14,-.74,.67,.456,.62,pale,'nlCast');
    back(t,579610,8.14,1.25,2);
    yield;
  }
  const orange=[.839,.338,.028];
  return {vertical,number,back,cabinet,lattice,girder,heping,hanben,shenghu,approach,feeders,wutaPosts,islandPosts,nanaoGates,crossingMast,stationPosts,older,nanaoWing,nanao,suao};
})();
