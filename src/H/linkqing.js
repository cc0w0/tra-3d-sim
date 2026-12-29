// 小清水與大清水，依 217 次 16:42～16:47、18:10～18:21。
// 橋台及軌中心沿用各股圖資，細部只依可辨認的結構與顏色重建。
const linkQing=(()=>{
  const gray=[.351,.345,.319],slate=[.174,.168,.153],rust=[.222,.079,.035];
  function deck(t,a,b,truss){
    linkArt.init();
    const {B}=linkArt.frame(t);
    lbox(t,'nlDeck',a,b,-2.35,2.35,-.36,-.158,[.62,.552,.468],3.7);
    lbox(t,'nlCast',a,b,-1.12,1.12,-.157,-.147,[.47,.335,.246],3);
    for(const d of [-1,1]){
      const x=d*1.38;
      lbox(t,'nlCast',a,b,x-.12,x+.12,-.18,-.073,[.59,.566,.494],5);
      lbox(t,'col',a,b,x-.018,x+.018,-.096,-.071,gray);
      lbox(t,'nlCast',a,b,d*2.06-.29,d*2.06+.29,-.25,-.147,[.475,.48,.451],1.6);
    }
    for(let s=a+.24;s<b-.12;s+=.62){
      const v=.98+.17*rand217(s);
      B(s,0,-.146,2.2,.055,.231,linkArt.scale([.654,.545,.44],v),'nlCast');
      for(const g of [-1,1]){
        B(s,g*.534,-.1,.36,.044,.17,[.19,.105,.058]);
        if(!mob)for(const q of [-.109,.109])B(s,g*.534+q,-.066,.052,.041,.069,slate);
      }
    }
    if(!truss)for(const g of [-1,1]){
      const o=g*1.66;
      lbox(t,'peb',a,b,o-.15,o+.15,-.38,-.131,[.93,.89,.84],2.8);
    }
  }

  // 2025 年臺鐵季刊的西小清水單跨 40 m，整體約 4.05 m，頂部不設橫撐。
  // 東側橋的細部尺寸沒有獨立量測，保留原來較低的上弦。
  function truss(t,a,b,k){
    linkArt.init();
    const {B,rod,face}=linkArt.frame(t),m=(a+b)*.5,start=m-20,end=m+20;
    const green=k==='S'?[.37,.696,.184]:[.314,.562,.241];
    const light=linkArt.scale(green,1.22),shadow=linkArt.scale(green,.53),bolt=[.124,.214,.081];
    const top=k==='S'?2.61:2.36,low=-.975;
    const n=10,h=40/n;
    for(const sign of [-1,1]){
      const x=sign*2.85,inner=x-sign*.201;
      // 上下弦的翼板與腹板，斜材內側另有一層折邊。
      for(const [i,j,y,w] of [[start+h,end-h,top,.54],[start,end,low,.39]]){
        lbox(t,'col',i,j,x-.171,x+.171,y-w/2,y+w/2,green);
        for(const d of [-1,1])lbox(t,'col',i-.07,j+.07,x-.232,x+.232,y+d*w*.5-.018,
          y+d*w*.5+.018,d>0?light:shadow);
      }
      for(let i=0;i<n;i++){
        const u=start+i*h,v=u+h,y=i%2?top:low,z=i%2?low:top;
        const width=i===0||i===n-1?.451:.321;
        rod([u,x,y],[v,x,z],width,green);
        for(const o of [-.164,.164])rod([u,x+o,y],[v,x+o,z],.065,light);
        if(i%2===0)continue;
        const q=LF(t,u,0)[3],normal=[-q.nx*sign,0,-q.nz*sign];
        for(const d of [-1,1]){
          const offset=inner+.013*sign;
          face('col',[u,offset,y+.23],[u+d*.84,offset,y+.23],
            [u+d*.69,offset,y-.69],[u+d*.37,offset,y-.75],normal,green);
          B(u+d*.62,x,y+.275,.106,.094,.132,light);
          if(!mob)for(let j=0;j<3;j++)for(let e=0;e<2;e++)
            B(u+d*(.31+j*.108),inner-.003*sign,y-.27-e*.089,.061,.049,.052,bolt);
        }
      }
      for(let i=0;i<n/2;i++){
        const u=start+(i*2+1)*h;
        for(const o of [inner,x+sign*.182]){
          B(u,o,top-.233,.061,.455,.778,linkArt.scale(green,.91));
          if(!mob||o===inner)for(let j=-2;j<=2;j++)for(let h=-1;h<=1;h++)
            B(u+j*.139,o+Math.sign(o-x)*.038,top-.019+h*.146,.049,.047,.049,shadow);
        }
      }
      // 內緣的檢修走道，細直欄可看見對面橋與河床。
      const o=2.19*sign;
      for(const y of [.076,.872])rod([start-.39,o,y],[end+.39,o,y],.049,gray);
      for(let i=0;i<=127;i++)B(start-.39+i*40.78/127,o,-.165,.035,1.06,.035,gray);
      lbox(t,'nlCast',start,end,o-.31,o+.31,-.71,-.174,[.53,.524,.48]);
      for(const u of [start,end]){
        B(u,x,-1.84,.93,.61,1.16,slate);
        B(u,x,-1.33,.96,.14,1.16,shadow);
      }
    }
    for(let u=start;u<=end+.1;u+=h)B(u,0,-1.19,5.81,.44,.37,shadow);
    lbox(t,'nlCast',start,end,-2.6,2.6,-.93,-.49,[.52,.48,.414]);
    for(const [u,v] of [[Math.min(a-1,start-3),start],[end,Math.max(b+1,end+3)]]){
      lbox(t,'nlCast',u,v,-4.16,4.16,-8.9,-1.9,[.57,.567,.513],5);
      lbox(t,'nlCast',u-.12,v+.12,-4.35,4.35,-2,-1.84,[.76,.733,.698]);
      lbox(t,'nlCast',u,v,-2.46,2.46,-1.9,-.57,[.68,.65,.59]);
    }
  }
  const lattice=s=>[526227,526271,528680,528725,528750,557514].some(v=>Math.abs(v-s)<1.2);
  function fixMasts(t){
    if(t.s[0]!==525600&&t.s[0]!==528000)return;
    // 保留另股柱位。小清水橋上方沒有電桿，腕臂分別由橋頭、橋尾供應。
    const separate=(estimate,...ss)=>{
      const i=t.cat.findIndex(c=>Math.abs(ptN(t,c[0],c[1])-estimate)<1.1);
      if(i<0)return;
      const orig=t.cat[i],other=orig[5].filter(row=>Math.abs(row[0])>1);
      const rows=other.length?[[...orig.slice(0,5),other]]:[];
      for(const s of ss){
        const [x,,z,q]=LF(t,s,0);
        rows.push([x,z,q.nx,q.nz,0,[[0]]]);
      }
      t.cat.splice(i,1,...rows);
    };
    if(t.s[0]===525600){
      separate(526250.4,526227,526271);
      separate(526295.4,526299.8);
    }else separate(528770.4,528750.2);
    t.cat.sort((a,b)=>ptN(t,a[0],a[1])-ptN(t,b[0],b[1]));
  }
  function plaques(t){
    const {B}=linkArt.frame(t);
    // 16:42.6、16:45.8、18:10、18:20.4。字跡模糊的數字保留空格。
    for(const [s,o,word,km,high] of [
      [526205.4,-3,'起點','K53+8　　',1.87],[526299.8,-3,'終點','K53+6　　',1.79],
      [528537,-2.93,'起點','',1.95],[528750.2,3,'終點','K51+190',1.72]
    ]){
      if(s<t.s[0]||s>=t.s[1])continue;
      if(s===528537)B(s,o,-.29,.25,6.88,.31,[.336,.321,.28]);
      observedPanel(t,s-.17,o,high,.36,1.35,'qs'+word+km,(c,w,h)=>{
        c.fillStyle='#e2e5df';c.fillRect(0,0,w,h);
        [...'邊坡防護'+word].forEach((ch,i)=>tx_(c,ch,w*.5,h*(.096+i*.144),h*.124,'#242b37',650));
        if(km)tx_(c,km,w*.5,h*.942,h*.051,'#33393c',600);
      });
    }
    for(const [s,o] of [[526227,-3],[526271,-3],[528680.35,-3],[528725.36,-3],[528750.2,3]]){
      if(s<t.s[0]||s>=t.s[1])continue;
      B(s,o,-1.12,.97,1.08,1.06,[.515,.501,.47],'nlCast');
      B(s,o,-.065,.62,.076,.6,slate);
      for(const dx of [-.246,.246])for(const dz of [-.25,.25])
        B(s+dz,o+dx,.01,.056,.068,.056,[.155,.136,.101]);
    }
  }
  function slab(t,s,o,w,y,h,c){
    const {B}=linkArt.frame(t);
    B(s,o,y,w,h,.5,c,'nlCast');
    B(s,o,y+h,w+.04,.04,.55,slate);
    B(s-.26,o,y+h*.12,w*.86,h*.8,.023,linkArt.scale(c,.6));
    B(s-.285,o,y+h*.14,w*.83,h*.765,.032,c);
    B(s-.311,o+w*.3,y+h*.48,.031,.16,.04,slate);
  }
  function* banks(t,small){
    const {P}=linkArt.frame(t),r=rand217;
    if(small){
      // 16:43～16:45 左岸為低灌叢和較高的林地，保留橋腹下方及谷底的通水空間。
      for(let j=0;j<(mob?218:378);j++){
        const k=j*17+53,s=526211+r(k)*101,x=-8.4-r(k+1)**1.2*43;
        if(s>526232&&s<526267&&x> -21)continue;
        const y=mtY(t,s,x);
        if(y==null)continue;
        const q=gat('S',s),h=(2.1+r(k+2)*5.68)*(x< -25?1.29:.74);
        const c=.6+.54*r(k+4);
        linkTerrain.leaf(P(s,x,y-h*.22),Math.atan2(q.nz,q.nx)+r(k+3)*2.7-1.35,
          Math.min(h*1.6,2*(-x-2.13)),h,k,[.83*c,.998*c,.568*c]);
        if(j%66===0)yield;
      }
      return;
    }
    // 18:19～18:20 大清水溪谷的林地接到鋼棚兩側，礫床仍然外露。
    // 斷面在洞口從溪床抬到山壁，沿上下緣內插，避免林帶的底邊浮在空中。
    const lip=t.mt.st.find(([s,,kind])=>kind==='t'&&s>528764&&s<528797);
    if(!lip)return;
    const s=lip[0],q=gat('S',s),n=nOff(s);
    for(let j=0;j<(mob?106:191);j++){
      const k=57+j*23,x=-39+r(k)*65;
      if(Math.min(Math.abs(x),Math.abs(x-n))<6.87)continue;
      const floor=mtY(t,s-.08,x),top=mtY(t,s+.08,x);
      if(floor==null||top==null||top-floor<1.1)continue;
      const h=3.17+r(k+1)*3.45,y=floor+(top-floor)*r(k+2);
      const w=Math.min(8.14,2*(Math.min(Math.abs(x),Math.abs(x-n))-4.38)),c=.63+.5*r(k+4);
      linkTerrain.leaf(P(s-.12-r(k+5)*.51,x,y-.27*h),
        Math.atan2(q.nz,q.nx)+r(k+3)*.6-.3,w,h,k,[.82*c,.927*c,.746*c]);
      if(j%48===0)yield;
    }
  }
  function* detail(t){
    const id=t.s[0];
    if(id!==525600&&id!==528000)return;
    linkArt.init();
    const qing=id===525600,{B,rod,face,P}=linkArt.frame(t),r=rand217;
    yield*banks(t,qing);
    const start=qing?526228.4:528722.4,end=qing?526270.4:528756.4;
    // 照 16:43.5、18:19，兩邊都是碎石及裸露大礫，這兩個小河床沒有擅加一整片水面。
    const pale=[.798,.821,.851],steel=[.27,.288,.294],grass=[.6,.82,.335];
    for(let i=0;i<(mob?154:398);i++){
      const s=start+r(i+29)*(end-start),o=qing?i%2?-4-r(i+4)*22:4+r(i+5)*18:-3.1-r(i+2)*27;
      const y=mtY(t,s,o);
      if(y==null||y>5.7)continue;
      const w=.18+r(i+3)**1.62*(qing?1.23:.77);
      linkArt.rock(P(s,o,y-.19*w),w,w*(.59+r(i+7)*.32),s);
      if(i%68===0)yield;
    }
    if(qing){
      // 橋前的舊鋼梁、灰色機箱及鏽色短料。支柱編號及機箱字樣不清，留白。
      for(const o of [-7.25,-6.88]){
        lbox(t,'col',526199,526221,o-.16,o+.16,-.71,.02,rust);
        for(const y of [-.58,.013])lbox(t,'col',526199,526221,o-.225,o+.225,y,y+.062,[.136,.069,.039]);
        for(let s=526199;s<526221;s+=1.52)B(s,o,-.6,.46,.64,.05,[.116,.054,.031]);
      }
      for(let j=0;j<4;j++)B(526214.1+j*.07,-5.8+j*.16,-.57+j*.076,.28,.18,2.26,[.784,.227,.017]);
      for(let j=0;j<5;j++){
        const s=526220+j*1.28,o=-4.25-j*.294;
        B(s,o,-.82,.98,.41,.87,gray,'nlCast');
        slab(t,s,o,.82,-.42,.75+r(s)*.44,[.62,.661,.691]);
      }
      for(const [a,b] of [[526200,526227],[526271,526318]]){
        for(const d of [-1,1]){
          const x=d*1.83;
          lbox(t,'nlCast',a,b,x-.14,x+.14,-.6,-.142,[.531,.535,.472]);
        }
        for(let s=a;s<b;s+=.94){
          const q=gat('S',s);
          for(let j=0;j<6;j++){
            const x=j<2?-3-r(s+j)*2.6:3+r(s+j)*10.4;
            const y=mtY(t,s,x);
            if(y==null)continue;
            const h=(a<526201?.98:1.95)*(.56+r(j+s+2));
            linkTerrain.leaf(P(s,x,Math.max(-2.35,y)-.33*h),Math.atan2(q.nz,q.nx)+r(s+j)*1.23-.61,Math.min(2+h,(Math.abs(x)-1.77)*2),h,s-j,[.946,1.31,.701]);
          }
          if(a>526260){
            linkTerrain.leaf(P(s,-4.94,-.09),Math.atan2(q.nz,q.nx)+1.15,1.83,1.82,s,[.73,.917,.52]);
          }
        }
      }
      // 16:46 右邊護坡。由軌道邊填至植生坡，避免順行股只剩懸空道床。
      for(let s=526271;s<526353;s+=3){
        const e=s+3,L=nOff(s),R=nOff(e),q=gat('S',s);
        const line=(u,o)=>[u,o-1.6,-.217];
        const toe=(u,o)=>[u,o-4.32,-.982];
        face('nlGravel',line(s,L),line(e,R),toe(e,R),toe(s,L),[-q.nx,.58,-q.nz],[.59,.58,.46],1.56,1.31);
        for(let j=0;j<6;j++){
          const u=s+r(s-j)*2.99,d=3.83+r(s+j)*Math.max(0,nOff(u)-7.66);
          const y=mtY(t,u,d);
          if(y==null||y>3)continue;
          linkTerrain.leaf(P(u,d,y-.44),Math.atan2(q.nz,q.nx)+r(u)-.48,2.54,1.22+r(u)*1.65,u,[.83,1.17,.54]);
        }
      }
      slab(t,526304.3,3.76,.68,-.52,1.39,[.72,.708,.602]);
      return;
    }
    // 18:15 新清水出口左側水泥坡腳、折板柵、攀藤。右側是有金屬欄杆的低矮水泥構造。
    for(let a=528643;a<528704;a+=3){
      const b=Math.min(a+3,528704),q=gat('S',a);
      const white=[.61,.628,.635],normal=[q.nx,.25,q.nz];
      face('nlPortal',[a,-3.82,-.88],[b,-3.82,-.88],[b,-4.64,2.8],[a,-4.64,2.8],normal,[.484,.448,.41],.61,.88);
      rod([a,-3.9,-.36],[b,-3.9,-.36],.16,gray);
      for(let s=a;s<b-.1;s+=.355){
        const x=Math.min(b,s+.297),c=linkArt.scale(white,.7+.35*r(s));
        face('nlCast',[s,-4.63,2.68],[x,-4.63,2.68],[x,-4.4,3.22],[s,-4.4,3.22],normal,c,.24,.38);
        face('nlCast',[s,-4.4,3.22],[x,-4.4,3.22],[x,-4.44,4.45],[s,-4.44,4.45],normal,c,.24,.86);
        rod([s,-4.44,4.44],[s,-4.4,3.22],.038,steel);
      }
      for(const y of [2.76,3.22,4.37])rod([a,-4.74,y],[b,-4.74,y],.124,slate);
      if(r(a)>.37)for(let i=0;i<4;i++){
        const s=a+r(a+i)*1.8,y=1.57+r(a-i)*2.3;
        linkTerrain.leaf(P(s,-4.12,y-1),Math.atan2(q.nz,q.nx)+1.33,.83,1.65,s,grass);
      }
    }
    lbox(t,'nlCast',528654,528715,4.7,16.17,-2.1,.57,pale);
    for(const o of [4.73,15.62]){
      lbox(t,'nlCast',528654,528715,o-.13,o+.13,.46,.71,gray);
      for(const y of [1.15,1.62])rod([528654,o,y],[528715,o,y],.063,steel);
      for(let s=528654;s<528714;s+=1.78)B(s,o,.58,.066,1.11,.071,steel);
    }
    lbox(t,'nlTin',528661,528713,4.12,4.21,-.76,.282,[.121,.36,.173]);
    for(let s=528661;s<=528713;s+=1.74)B(s,4.13,-.79,.13,1.11,.077,[.153,.263,.188]);
    for(let s=528646;s<528718;s+=.94){
      const q=gat('S',s);
      for(const d of [-1,1]){
        const x=d*(2.58+r(s+d)*.96);
        linkTerrain.leaf(P(s,x,-.82),Math.atan2(q.nz,q.nx)+r(s)*1.4-.7,Math.min(2.86,(Math.abs(x)-1.75)*2),.61+r(s+4)*.8,s*d,grass);
      }
    }
    // 大清水溪橋西側的護岸與消能墩，東側護牆在棚下連接洞口。
    lbox(t,'nlPortal',528719,528776.4,4.1,4.42,-9.8,.384,[.437,.414,.36]);
    lbox(t,'nlCast',528719,528776.4,4.04,4.5,.36,.483,gray);
    // 護岸由前方河床斜收至鋼棚旁，後沿只露出低矮的壓頂及消能塊。
    for(let a=528731;a<528776;a+=3){
      const b=Math.min(528776,a+3),x=s=>-17.68+(s-528731)*.296;
      const q=gat('S',a),y=s=>.83+Math.max(0,528761-s)*.038;
      face('nlCast',[a,x(a),-5.3],[b,x(b),-5.3],[b,x(b),y(b)],[a,x(a),y(a)],
         [q.nx,.1,q.nz],[.599,.58,.525],1.5,2.7);
      rod([a,x(a),y(a)],[b,x(b),y(b)],.24,pale,'nlCast');
    }
    for(let j=0;j<6;j++){
      const x=-15.45-j*1.26;
      B(528746.3,x,-2.8,.931,5+.242*j,1.19,[.662,.66,.615],'nlCast');
    }
    for(let s=528740;s<528777;s+=.89){
      const q=gat('S',s),h=.416+r(s)*.912;
      linkTerrain.leaf(P(s,4.31,.24),Math.atan2(q.nz,q.nx)+.89,2.5,h,s,[.65,.82,.515]);
    }
    // 18:19 兩孔間為溪床與護坡，補到舊棚柱腳，覆蓋山壁斷面在橋下的缺格。
    for(let a=528712;a<528788;a+=4){
      const b=a+4,q=gat('S',a);
      const y=(s,x)=>-3.79+.026*Math.abs(s-528743)+.127*Math.sin(.46*x+.29*s);
      const x=s=>8.09+Math.min(1,Math.max(0,(s-528735)/32))*3.315;
      for(let o=0;o<36;o+=4){
        const tint=.41+.115*r(o+a);
        face('nlGravel',[a,o,y(a,o)],[a,o+4,y(a,o+4)],[b,o+4,y(b,o+4)],[b,o,y(b,o)],
             [0,1,0],[tint,tint,tint*.9],1.15,1.15);
      }
      const cap=s=>.62+Math.min(1,Math.max(0,(s-528728)/29))*1.007;
      face('nlCast',[a,x(a),-4.17],[a,x(a),cap(a)],[b,x(b),cap(b)],[b,x(b),-4.17],
           [-q.nx,.08,-q.nz],[.383,.375,.336],1.25,1.74);
      face('nlGravel',[a,x(a),cap(a)],[a,x(a)+6,-2.51],[b,x(b)+6,-2.51],[b,x(b),cap(b)],
           [q.nx,.85,q.nz],[.5,.45,.389],1.75,1.53);
      for(let i=0;i<7;i++){
        const s=a+.57*i,d=.43+r(s)*1.42;
        linkTerrain.leaf(P(s,x(s)+d,cap(s)-.84),Math.atan2(q.nz,q.nx)+r(s),2.74,1.63+r(s+31)*1.41,s,[.583,.741,.423]);
      }
    }
    for(const u of [528725,528750])linkArt.shade(t,u-.64,u+.64,-3.51,-2.21,-.097);
  }
  return {deck,truss,lattice,fixMasts,plaques,detail};
})();
