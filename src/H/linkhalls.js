// 站內跨線設施。建物依司機視角的開口、梁柱及梯段重建，不動月台多邊形或行車股道。
const linkHalls=(()=>{
  const concrete=[.602,.584,.542],stone=[.417,.398,.362],warm=[.708,.628,.519];
  const dark=[.159,.149,.142],seal=[.044,.042,.041],alloy=[.384,.407,.395];
  // 蘇澳新 46:29.8～31.75。窗洞有進深，淺色腰帶止於牆柱，柱帶交會處是深色的。
  function* suaoFront(t,s,d,lo,hi){
    const {B,rod}=linkArt.frame(t),step=(hi-lo)/12;
    const panel=[.269,.264,.276],trim=[.827,.799,.737],tile='nlStone';
    const rect=(x,w,y,h,c,z=.03,depth=.1,mat=tile)=>
      B(s+d*z,x,y,w,h,depth,c,mat,2.8,true);
    const y0=7.63,y1=13.6,div=.64;
    for(let i=0;i<12;i++){
      const l=lo+i*step,x=l+.5*step,w=step-div;
      const wall=linkArt.scale(panel,.92+.155*rand217(i+11)),windowed=i!==2&&i!==10;
      for(const [y,h] of [[y0,.65],[8.94,1.81],[11.41,y1-11.41]]){
        rect(l,div,y,h,trim);
        if(y===8.94&&windowed){
          for(const g of [-1,1]){
            rect(x+g*(w+1.64)*.25,(w-1.64)*.5,y,h,wall);
            rect(x+.83*g,.073,y,1.8,stone,-.146,.381);
            rect(x+.728*g,.079,y+.065,1.67,alloy,-.28,.107,'col');
          }
          // 從月台看得見的窗檻、凹槽、綠色反光玻璃和銀灰窗框。
          const clear=[.162,.477,.443],dim=[.062,.102,.103],lit=[.298,.649,.584];
          rect(x,1.68,8.93,1.81,seal,-.415,.073,'col');
          rect(x,1.39,9.08,1.46,i===1||i===9?dim:i%3?clear:lit,-.354,.047,'col');
          rect(x,1.37,10.19,.365,i===1?alloy:lit,-.328,.042,'col');
          rect(x,1.75,8.91,.095,trim,-.083,.55);
          rect(x,1.66,10.645,.118,dark,-.129,.439);
          rect(x,.059,9,1.66,alloy,-.257,.077,'col');
          rect(x,1.54,10.13,.073,alloy,-.254,.08,'col');
          if(i===1||i===3||i===4){
            for(const g of [-.64,.64])rect(x+g,.067,9.03,1.28,concrete,.125,.067,'col');
            rect(x,1.35,10.27,.055,concrete,.124,.067,'col');
          }
        }else rect(x,w,y,h,wall);
      }
      for(const y of [8.28,10.75]){
        rect(l,div,y,.66,panel);
        rect(x,w,y,.66,trim);
      }
      if(i%4===3)yield;
    }
    rect(hi,div,y0,y1-y0,trim);
    rect((hi+lo)/2,hi-lo+.86,y1,.154,stone,.043,.34);
    // 外露排管繞入樓梯間，接箍與跨線鋼梁分開。
    const o=3.23;
    for(const [a,b] of [[lo-.8,o],[7.33,hi+.7]]){
      rod([s+d*.47,a,7.38],[s+d*.47,b,7.38],.43,[.131,.13,.134]);
      for(let x=a+1.75;x<b;x+=3.92)B(s+d*.47,x,7.144,.087,.478,.49,alloy);
    }
    for(const g of [-1,1]){
      const o=g<0?lo-6.23:hi+6.23;
      B(s+d*2.64,o,7.63,12.27,6.61,5.74,panel,tile,3.14,true);
      for(const y of [8.28,10.75,13.55])
        B(s+d*2.64,o,y,12.38,.66,5.84,trim,tile,3.14);
      B(s+d*2.66,o,14.19,12.51,.262,5.88,stone,'nlCast');
    }
  }

  function* suao(t){
    linkArt.init();
    const {B,rod}=linkArt.frame(t),a=580019.5,b=580051.7,mid=(a+b)/2;
    const l=-24.72,h=26.58;
    // 高低錯落的後部屋頂與兩端向前伸出的翼樓。中段是連通兩島的跨站大廳。
    B(mid,1.02,6.68,75.76,.96,b-a+.35,stone,'nlCast',6,true);
    B(mid,1.02,7.58,75.3,5.96,b-a-.98,[.202,.185,.169],'nlStone',3.3);
    B(mid,1.02,13.47,75.85,.29,b-a-1.05,[.535,.494,.447],'nlCast');
    for(const d of [-1,1]){
      const s=d<0?a:b;
      yield*suaoFront(t,s,d,l,h);
      B(s-d*8.4,-19.4,13.51,12.7,2.58,11.21,concrete,'nlStone',3.7);
      for(let j=0;j<4;j++)B(s-d*2.76,-23.2+j*2.48,14.47,2.09,.78,.126,[.266,.316,.32]);
    }
    for(const x of [-31.56,5.45,19.69,33])
      B(mid,x,13.64,10.6,2.8,22,[.72,.672,.603],'nlStone',4.8);
    // 46:31.9～32.8，橫向主梁與縱向次梁下緣高於接觸線。
    lbox(t,'nlCast',a-.72,b+.72,-37.2,39.08,6.57,6.89,[.235,.201,.17],6.29);
    for(let j=0;j<=8;j++){
      const s=a+(b-a)*j/8;
      B(s,.97,6.16,76.03,.52,.62,[.261,.237,.201],'nlCast',5,true);
      B(s,.97,6.115,76.07,.085,.69,[.184,.166,.143],'col',2,true);
      for(const o of [-30,-13.12,5.37,19.84,31.36]){
        if(j%2)continue;
        // 柱腳在月台或股道之間。近車側左柱留出黑色敞車軌。
        const x=o===-13.12?o-Math.max(0,s-580026)*.014:o;
        if(o===31.36&&j===8)continue;
        B(s,x,-.92,.92,7.14,1.43,[.57,.561,.524],'nlCast');
        B(s,x,5.49,1.62,.745,1.92,stone,'nlCast',3,true);
        B(s,x,-.61,1.15,.87,1.82,dark,'nlCast');
      }
      if(j%3===0)yield;
    }
    for(let x=-31.7;x<32.7;x+=3.71)
      lbox(t,'col',a,b,x-.112,x+.112,6.32,6.61,[.156,.147,.135]);
    for(const x of [5.38,19.69]){
      suaoStairs(t,a,x);
      suaoRoom(t,a,b,x);
    }
    suaoFurniture(t);
    linkArt.shade(t,a-2,b+2,1.71,8.19,PY+.03);
    linkArt.shade(t,a-2,b+2,16.4,22.49,PY+.03);
  }
  function suaoStairs(t,a,o){
    const {B,rod,face}=linkArt.frame(t),ink=[.115,.106,.09],start=a-17.2;
    const gaps=[[0,6.9,PY,4.1],[6.9,8.8,4.1,4.1],[8.8,15.76,4.1,7.61],[15.76,17.3,7.61,7.61]];
    for(const [u,v,y,h] of gaps){
      const l=start+u,r=start+v,n=y===h?1:19;
      const grade=(s,f)=>y+f+(h-y)*(s-l)/(r-l);
      const q=gat('S',l);
      for(let i=0;i<n;i++){
        const x=l+(i+.5)*(r-l)/n;
        B(x,o,grade(x,-.195),3.54,.204,(r-l)/n+.01,stone,'nlCast');
      }
      for(const d of [-1,1]){
        const side=o+d*1.91,N=[q.nx*d,0,q.nz*d];
        const band=(lo,hi,x,c,mat)=>face(mat,[l,x,grade(l,lo)],[r,x,grade(r,lo)],
          [r,x,grade(r,hi)],[l,x,grade(l,hi)],N,c,(r-l)/2.33,(hi-lo)/2.33);
        if(u<8.8)face('nlStone',[l,side,PY],[r,side,PY],[r,side,h+.61],[l,side,y+.61],
          N,warm,(r-l)/3.9,1.41);
        band(-.27,.59,side+d*.015,warm,'nlStone');
        band(.59,1.12,side+d*.038,[.864,.751,.603],'nlTile');
        for(const z of [1.12,2.4])rod([l,side,y+z],[r,side,h+z],.115,stone);
        band(1.1,2.38,side-d*.14,[.105,.126,.122],'col');
        band(2.36,2.75,side+d*.16,concrete,'nlTile');
        const count=Math.ceil((r-l)/1.31);
        for(let i=0;i<count;i++){
          const x=l+i*(r-l)/count;
          B(x,side,grade(x,1.01),.36,1.54,.137,warm,'nlCast');
        }
        rod([l,side-d*.18,y+.82],[r,side-d*.18,h+.82],.052,alloy);
      }
      for(const [z,e] of [[2.47,-1],[2.73,1]])
        face('nlCast',[l,o-2.13,y+z],[r,o-2.13,h+z],[r,o+2.13,h+z],[l,o+2.13,y+z],
          [0,e,0],warm,1.38,1.72);
    }
    // 梯下凹入的設備間與冷氣機。
    B(a-3.77,o,PY,2.66,2.93,6.67,concrete,'nlStone');
    for(const x of [o-1.86,o+1.86]){
      B(a-4.82,x,3.877,.24,1.048,5.84,warm,'nlStone');
      for(const v of [a-7.66,a-2.05])B(v,x,PY,.265,3.38,.359,warm,'nlStone');
    }
    if(o<10)observedPanel(t,a-7.831,o-1.938,3.372,.29,.46,'saSix',(c,W,H)=>{
      c.fillStyle='#edeadd';c.fillRect(0,0,W,H);
      tx_(c,'6',W*.5,H*.52,H*.495,'#892026',800);
    },false);
    B(a-4.82,o-1.62,3.29,.58,.72,1.05,warm);
    B(a-4.82,o-1.94,3.38,.074,.56,.64,ink);
    for(let j=-2;j<=2;j++)B(a-4.82+j*.112,o-1.989,3.37,.035,.56,.034,alloy);
    rod([a-8.52,o-1.99,3.68],[a+.25,o-1.99,3.68],.035,ink);
  }

  function suaoRoom(t,a,b,o){
    const {B,rod}=linkArt.frame(t),x=o-2.15;
    // 上部梁盒及窗帶前凸，門與消防箱在下面的退縮牆上。
    lbox(t,'nlStone',a-1.38,b+2.71,o-2.24,o+2.24,3.98,6.81,[.483,.432,.375],3.54);
    lbox(t,'col',a-1.43,b+2.8,o-2.34,o+2.34,3.91,4.01,dark);
    for(const [u,v] of [[a-.94,a+10.25],[a+13.9,b+2.71]]){
      lbox(t,'nlStone',u,v,o-1.93,o+1.93,PY,3.99,[.386,.354,.321],3.13);
      lbox(t,'nlCast',u,v,o-1.968,o+1.968,PY,PY+.224,[.233,.231,.222]);
    }
    for(const d of [-1,1]){
      for(const s of [a+2.2,a+5.1,a+8,a+14.9,a+17.8,a+20.7,a+23.6,a+26.5,a+29.4]){
        B(s,o+2.251*d,5.16,.037,.68,2.33,[.054,.057,.053]);
        B(s,o+2.273*d,5.115,.112,.083,2.53,concrete);
      }
      for(const s of [a+2,a+9.1,b-2.71]){
        B(s,o+1.97*d,PY,.094,2.27,1.22,seal);
        B(s,o+2.03*d,PY,.024,2.13,1.07,[.19,.171,.148]);
        B(s+.31,o+2.08*d,PY+.91,.051,.18,.036,alloy);
      }
      for(const u of [a+7.63,b-4.84]){
        B(u,o+d*2.13,PY+.14,.412,1.39,.793,[.398,.012,.017]);
        B(u,o+d*2.35,PY+.64,.03,.4,.53,concrete);
        B(u+.295,o+d*2.37,PY+.53,.043,.188,.04,alloy);
      }
      for(const u of [a+2.18,a+14.46,a+23.27,b-3.81]){
        B(u,o+d*2.24,3.79,.62,.15,1.43,dark,'col',1,true);
        B(u,o+d*2.31,3.776,.21,.032,1.31,[.58,.57,.54],'lampn',1,true);
      }
      for(let j=0;j<4;j++){
        B(b-1.05+j*.86,o+d*1.99,PY+1.01,.095,.96,.843,alloy);
        B(b-1.05+j*.86,o+d*2.057,PY+1.063,.038,.84,.713,[.289,.333,.275]);
      }
    }
    if(o<10){
      // 對準原有四輛電車停車吊牌。
      rod([580028,2.92,4.76],[580028,x,4.76],.064,dark);
      rod([a-.48,x+.035,7.38],[a-1.99,x+.035,8.2],.397,dark);
    }
  }
  function suaoFurniture(t){
    const {B,rod}=linkArt.frame(t),red='#9c361e',ivory='#e7e2cf';
    // 46:25.25 直牌與末端 46:36.0 分開，小字依各自可見程度處理。
    for(const [s,o,first] of [[579858.2,3.34,true],[580127.2,4.11,false]]){
      for(const x of [o-.21,o+.21])B(s,x,PY,.053,1.49,.052,[.257,.193,.148]);
      observedPanel(t,s-.048,o,PY+1.11,.525,1.26,'saEnd'+first,(c,w,h)=>{
        c.fillStyle=ivory;c.fillRect(0,0,w,h);c.strokeStyle='#9c8572';c.lineWidth=3;c.strokeRect(1,1,w-2,h-2);
        [...'禁止通行'].forEach((ch,j)=>tx_(c,ch,w*.52,h*(.136+.192*j),h*.177,red,800));
        if(first)tx_(c,'No Entry',w*.5,h*.916,w*.176,'#51483a',750);
      });
    }
    // 46:27.4 第一月台的橫紋簷板與站名。
    observedPanel(t,579921.87,5.04,4.533,4.94,.612,'saEave',(c,w,h)=>{
      c.fillStyle='#bfb6a2';c.fillRect(0,0,w,h);
      c.fillStyle='#988f80';for(let i=0;i<9;i++)c.fillRect(0,h*i/9,w,2);
      [...'蘇澳新站'].forEach((ch,j)=>tx_(c,ch,w*(.24+.176*j),h*.523,h*.639,'#3a3429',700));
    },false);
    // 46:30.0 橫吊牌，46:31.0 深色柱上的白底站牌同樣沿軌道擺。
    for(const s of [579978.19,579979.81])rod([s,3.14,3.61],[s,3.14,4.26],.037,dark);
    B(579979,3.14,3.23,.176,.465,2.13,seal);
    linkArt.alongName(t,579979,3.14,3.469,2.056,.41,'saName',(c,w,h)=>{
      c.fillStyle=ivory;c.fillRect(0,0,w,h);
      [...'蘇澳新站'].forEach((ch,i)=>tx_(c,ch,w*(.214+i*.191),h*.502,h*.632,'#242729',700));
    },.176);
    B(579996.8,4.32,PY,.73,3.04,.72,[.226,.208,.197],'nlTile');
    // 另一面裝在站房出口後的既有棚柱，避免在半公尺內再立一根柱子。
    suaoColumn(t,579996.8,4.32,.736);
    // 第一月台頭的小階梯，近端未確認的直牌背面不加圖文。
    for(let j=0;j<8;j++)B(579854.37-j*.259,4.07,-.57,1.55,1.62-.196*j,.277,concrete,'nlDeck');
    for(const x of [3.31,4.8]){
      rod([579852.4,x,.556],[579854.63,x,2.034],.051,alloy);
      for(const s of [579852.4,579854.6])B(s,x,-.41,.063,s<579854?.97:2.47,.063,alloy);
    }
  }
  const pea=[.411,.689,.205],leaf=[.292,.484,.122],celery=[.651,.875,.441];
  // 自橋面順著月台降至地面。鋼梯的踏板、側梁、欄杆、柱與斜撐皆可透視。
  function flight(t,s,o,dir,end,Y,w,open,floor=PY){
    const {B,rod,face}=linkArt.frame(t),len=Math.abs(s-end),q=gat('S',s);
    const dx=u=>s+dir*u*len,y=u=>Y+(floor-Y)*u;
    const v=(u,z,h)=>[dx(u),o+z,y(u)+h];
    const n=Math.ceil((Y-floor)/.172),c=open?pea:concrete;
    for(let j=0;j<n;j++)B(dx((j+.5)/n),o,y((j+1)/n)-.13,w,.177,len/n+.018,open?leaf:stone,'nlCast',2,true);
    for(const d of [-1,1]){
      const x=d*w/2,N=[q.nx*d,0,q.nz*d];
      const band=(lo,hi,mat,shade)=>face(mat,v(0,x,lo),v(1,x,lo),v(1,x,hi),v(0,x,hi),N,shade,len/4,(hi-lo)/3);
      band(open?-.5:-.45,open?.76:1.86,open?'col':'nlStone',c);
      rod(v(0,x,-.415),v(1,x,-.415),.116,open?leaf:stone);
      rod(v(0,x,open?.74:1.84),v(1,x,open?.74:1.84),.136,c);
      rod(v(0,x*.838,.949),v(1,x*.838,.949),.055,alloy);
      const k=open?Math.round(len/.168):0;
      if(open){
        for(let i=0;i<k;i++)rod(v(i/k,x,.71),v(i/k,x,1.44),.031,celery);
        rod(v(0,x,1.46),v(1,x,1.46),.074,pea);
      }
      for(let j=0;j<=5;j++){
        const u=j/5;
        rod(v(u,x,open?.71:1.74),v(u,x,2.51),open?.076:.122,c);
      }
      face('nlCast',v(0,-w*.57,2.52+d*.081),v(1,-w*.57,2.52+d*.081),
        v(1,w*.57,2.52+d*.081),v(0,w*.57,2.52+d*.081),[0,d,0],open?lightTin:stone,len/3,w/3);
      rod(v(0,x*1.135,2.52),v(1,x*1.135,2.52),.18,open?lightTin:stone);
      if(open){
        for(const u of [0,.54]){
          const x1=x*.92,h=y(u)-floor;
          B(dx(u),o+x1,floor,.195,h,.226,pea);
          B(dx(u),o+x1,floor,.36,.28,.43,leaf);
          rod([dx(u),o+x1,floor+.24],v(u+.24,x1,-.44),.135,leaf);
        }
        rod([s,o-x*.95,floor+.36],v(0,x*.95,-.24),.116,leaf);
      }else if(d<0){
        face('nlCast',v(0,-w*.5,-.44),v(1,-w*.5,-.44),v(1,w*.5,-.44),v(0,w*.5,-.44),
          [0,-1,0],stone,len/3,w/3);
      }
    }
  }
  const lightTin=[.684,.702,.685];
  function* wuta(t){
    // 34:42.75～43.7。左、右樓梯朝月台雨棚，右外側另有一座面向來車的有頂梯。
    linkArt.init();
    const {B,rod,pole,face}=linkArt.frame(t),s=557318.3,left=-6.24,right=18.47,w=right-left,mid=(right+left)/2;
    const y=6.97;
    B(s,mid,y-.62,w,.62,3.11,leaf,'col',1,true);
    B(s,mid,y+2.53,w+.23,.133,3.63,lightTin,'nlTin',4,true);
    for(const z of [s-1.49,s+1.49]){
      B(z,mid,y-.644,w,1.217,.125,pea);
      for(const h of [-.65,.57,1.29,2.48])B(z,mid,y+h,w,.103,.184,celery);
      for(let o=left;o<right;o+=.165)B(z,o,y+.56,.035,.75,.045,celery);
      const bays=11;
      for(let j=0;j<=bays;j++){
        const o=left+j*w/bays;
        B(z,o,y+.01,.117,2.5,.147,pea);
        for(const d of [-1,1])if((j>0||d>0)&&(j<bays||d<0))
          rod([z,o,y+1.95],[z,o+d*.421,y+2.47],.09,celery);
      }
    }
    for(let x=left;x<right;x+=1.35)B(s,x,y-.712,.095,.136,3.01,leaf,'col',2,true);
    for(const x of [-4.72,8.71,16.95]){
      // 橫跨側線的那一段跨到站外才落柱。
      const floor=x>15?-.54:PY;
      for(const z of [s-1.17,s+1.17])for(const d of [-1,1]){
        const o=x+1.143*d;
        B(z,o,floor,.223,y-.52-floor,.22,pea);
        B(z,o,floor,.396,.277,.492,leaf);
        rod([z,o,floor+.4],[z,x-d*1.14,y-.66],.097,leaf);
      }
      const outer=x>15;
      flight(t,s+(outer?-1.47:1.47),x,outer?-1:1,outer?s-18.67:s+16.16,y,2.41,true,floor);
      yield;
    }
    // 月台頭兩座台階，左側只見橫牌背面。
    for(const o of [-3.5,8.2]){
      for(let j=0;j<8;j++)B(557239-j*.23,o,-.73,1.62,1.76-.213*j,.23,concrete,'nlCast');
      for(const x of [o-.79,o+.79]){
        rod([557237.1,x,.42],[557239.4,x,2.13],.051,alloy);
        B(557239.4,x,PY,.052,1.09,.052,alloy);
      }
    }
    B(557242.3,-3.56,PY+.58,1.68,.63,.074,[.293,.279,.21]);
    for(const x of [-4.28,-2.84])B(557242.3,x,PY,.07,.65,.076,alloy);
    // 34:42.88 右側梯腳旁為白箱。34:44.38 末柱之後各有深色圍框，中央桿由電車線模組建置。
    linkLine.cabinet(t,557315.93,9.82,1.14,.72,[.816,.809,.74],PY);
    const [,frameS,a,b]=linkLine.wutaPosts[1];
    const rim=[.137,.101,.079];
    for(const x of [a,b]){
      const s=frameS;
      for(const o of [x-.99,x+.99]){
        rod([s-1.07,o,PY+1.68],[s+1.07,o,PY+1.68],.076,rim);
        rod([s-1.07,o,PY+.19],[s+1.07,o,PY+.19],.064,rim);
      }
      for(const d of [-1,1]){
        const z=s+d*1.07;
        for(const o of [x-.99,x+.99]){
          B(z,o,PY,.064,1.72,.063,rim);
          B(z,o,PY,.091,.748,.09,[.065,.061,.055]);
        }
        for(const h of [.19,1.68])B(z,x,PY+h-.036,2.05,.072,.061,rim);
        // 34:44.2 左側近照能看出菱形網孔。重用鐵網材質，單面網片雙面可見。
        const y=PY+.208,h=PY+1.649,o=x+.99*d,c=[.483,.389,.277];
        face('cl24',[z,x-.961,y],[z,x+.961,y],[z,x+.961,h],[z,x-.961,h],null,c,3.94,3);
        face('cl24',[s-1.045,o,y],[s+1.045,o,y],[s+1.045,o,h],[s-1.045,o,h],null,c,4.29,3);
      }
      B(s,x,PY,.51,.48,.49,concrete);
      for(const h of [PY+.54,PY+.94])pole(s,x,h,h+.044,.23,alloy,'col',9);
    }
  }
  const steelGrey=[.242,.261,.266];

  function* yongle(t){
    // 43:32.75～33.75。封閉式混凝土天橋，簷下是三道窄窗，左右梯段從橋後下降。
    linkArt.init();
    const {B,rod}=linkArt.frame(t),s=574846.95,w=4.71,h=6.62,upper=10.34;
    const left=-5.85,right=11.99,mid=(left+right)*.5,width=right-left+3.18;
    const body=[.798,.757,.672];
    B(s,mid,h,width,upper-h,w,body,'nlStone',4,true);
    B(s,mid,h-.13,width,.165,w+.13,[.423,.403,.356],'nlCast',4,true);
    B(s,mid,upper,width+.87,.27,w+.98,stone,'nlCast',4,true);
    B(s,mid,upper+.22,width+1.23,.098,w+1.14,steelGrey);
    for(const d of [-1,1]){
      const v=s+d*(w/2+.035);
      for(let j=-1;j<=1;j++){
        B(v,mid+j*5.95,upper-.598,5.31,.479,.09,[.093,.094,.088]);
        B(v+d*.052,mid+j*5.95,upper-.61,5.44,.077,.24,stone);
      }
      for(const x of [left,right]){
        B(s,x,-.99,3.18,h+1.07,w,body,'nlStone',4.3);
        B(v,x,2.62,.35,.25,.22,dark);
        B(v+.11*d,x,2.64,.298,.148,.16,concrete);
      }
    }
    const out=s-w/2-.064;
    rod([out,left,2.85],[out,left,1.14],.03,sootGray);
    rod([out,left,1.74],[out,left-1.54,2.18],.03,sootGray);
    for(const x of [left,right]){
      flight(t,s+w*.5,x,1,s+18.92,7.36,3.025,false);
      yield;
    }
    for(let j=0;j<8;j++)B(574824.7-j*.26,-5.58,-.65,1.616,1.69-.193*j,.26,stone,'nlCast');
    for(const x of [-6.38,-4.76])rod([574822.5,x,.44],[574824.9,x,2.07],.063,alloy);
    for(let x=574826;x<575035;x+=2.09){
      B(x,-3.415,PY+.01,.21,.016,2.046,steelGrey);
      if(!mob)for(let i=0;i<11;i++)B(x+i*.183-.889,-3.415,PY+.026,.204,.009,.053,stone);
    }
  }
  const sootGray=[.091,.094,.088];
  function suaoColumn(t,s,x,depth){
    linkArt.alongName(t,s,x,PY+1.77,.692,.283,'column蘇澳新',(c,w,h)=>{
      c.fillStyle='#ded9cd';c.fillRect(0,0,w,h);
      tx_(c,'蘇澳新站',w*.5,h*.518,w*.215,'#26201d',700);
    },depth);
  }
  return {suao,suaoColumn,wuta,yongle};
})();
