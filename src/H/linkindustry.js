// 北迴場區。原始影像只用於辨識輪廓、分層、相對位置與配色，外牆皆為程式材質。
const linkIndustry=(()=>{
  const sky=[.71,.709,.694],slab=[.563,.54,.495],old=[.359,.346,.308],steel=[.252,.27,.275];
  const soot=[.085,.083,.078],black=[.04,.044,.047],wine=[.282,.104,.076],glass=[.084,.122,.133];
  // 不同方向和高差的斜廊面。縱向以兩端點決定，側向與鉛直分開算。
  function span(t,a,b,w,h,c,mat='nlTin',floor=true){
    const {P}=linkArt.frame(t),A=P(...a),B=P(...b),u=B[0]-A[0],v=B[2]-A[2],len=Math.hypot(u,v);
    const x=-v/len,z=u/len,f=(p,d,y)=>[p[0]+x*d*w/2,p[1]+y,p[2]+z*d*w/2],m=bl(mat,A[0],A[2]);
    for(const d of [-1,1]){
      quad(m,f(A,d,0),f(B,d,0),f(B,d,h),f(A,d,h),UV(0,len/3,0,h/3),[d*x,0,d*z],c);
      const p=d<0?A:B;
      quad(m,f(p,-1,0),f(p,1,0),f(p,1,h),f(p,-1,h),UV(0,w/3,0,h/3),[u*d,0,v*d],c);
      if(d<0&&!floor)continue;
      const y=d<0?0:h;
      quad(m,f(A,-1,y),f(A,1,y),f(B,1,y),f(B,-1,y),UV(0,w/3,0,len/3),[0,d,0],
        linkArt.scale(c,d<0?.52:1.05));
    }
  }
  function silo(t,s,o,y,r,h,paint){
    const {B,rod,P}=linkArt.frame(t),p=P(s,o,0),n=mob?16:24;
    const top=y+h;
    cylz('nlSilo',p[0],p[2],y,top,r,r,paint,n);
    for(const [z,w,d,c] of [[y+.18,1.03,.35,steel],[top-.435,1.02,.32,old],[top-.16,1.046,.21,sky]])
      cylz('col',p[0],p[2],z,z+d,r*w,r*w,c,n);
    cylz('nlCast',p[0],p[2],top,top+.57,r*1.043,0,slab,n);
    const at=(u,z)=>[p[0]+Math.cos(u)*r*.975,z,p[2]+Math.sin(u)*r*.975];
    for(let j=0;j<16;j++){
      const u=j*Math.PI/8,v=u+Math.PI/8;
      bar('col',at(u,top),at(u,top+.98),.063,steel);
      bar('col',at(u,top+.91),at(v,top+.91),.063,steel);
    }
    for(const d of [-1,1]){
      const x=o+d*(r+.06);
      rod([s,x,y],[s,x,top+.39],.17,steel);
      for(let z=y+1;z<top;z+=3.73)B(s,x,z,.32,.127,.29,soot);
    }
    B(s,o,top+.3,r*.91,1.97,r*.85,slab,'nlTin');
    B(s,o,top+2.27,r*1.02,.134,r*.93,steel);
  }

  // 強調機廠與站場的水平窗列、立柱及外露雨庇，兩邊按面向股道的方向開口。
  function shed(t,a,b,l,h,y,H,body,roof,rows=1,spacing=4){
    const {B,rod}=linkArt.frame(t),d=l+h<0?1:-1,x=d>0?h:l;
    lbox(t,'nlTin',a,b,l,h,y,y+H,body,4);
    lbox(t,'nlCast',a,b,l-.09,h+.09,y,y+.76,old,3.5);
    lbox(t,'col',a-.73,b+.73,l-.66,h+.66,y+H-.16,y+H+.14,roof);
    const num=Math.ceil((b-a)/spacing),pitch=(b-a)/num;
    for(let j=0;j<num;j++){
      const s=a+(j+.5)*pitch;
      for(let k=0;k<rows;k++){
        const v=y+H*(k+.46)/rows,w=pitch*.625,z=Math.min(1.47,H/rows*.391);
        B(s,x+d*.029,v,w*.087,z+.15,w+.15,steel);
        B(s,x+d*.114,v+.093,.168,z,w,glass);
        B(s,x+d*.16,v+.02,.32,.103,w+.286,slab);
        B(s,x+d*.209,v,.05,z+.136,.074,slab);
        B(s,x+d*.209,v+z*.72,.052,.062,w,slab);
      }
      if(j%2===0)B(s-.48*pitch,x,y,.49,H-.06,.35,linkArt.scale(body,.72),'nlCast');
    }
    rod([a,x+d*.292,y+H-.46],[b,x+d*.292,y+H-.46],.12,steel);
  }

  // 股道間有成帶的低草，露出枕木與鋼軌。按實際側線向量取樣，不跨過岔心。
  function* green(t,id,a,b,sign,width,tint){
    let count=0;
    const {P}=linkArt.frame(t);
    for(let s=a;s<b;s+=3.5){
      if(s>580016&&s<580054)continue;
      const e=Math.min(s+3.5,b),m=(s+e)/2,A=linkStock.siding(t,id,s),B=linkStock.siding(t,id,e);
      if(!A||!B)continue;
      const w=width*(.62+.36*rand217(m)),x=A.o+sign*1.78,y=B.o+sign*1.78;
      if(Math.min(Math.abs(x),Math.abs(y),Math.abs(x-nOff(s)),Math.abs(y-nOff(e)))<1.75+w*.5)continue;
      const p=P(s,x-w*.5,-.152),q=gat('S',m);
      quad(bl('nlMoss',p[0],p[2]),p,P(s,x+w*.5,-.152),P(e,y+w*.5,-.152),P(e,y-w*.5,-.152),
        UV(0,1,0,1),[0,1,0],tint);
      const seed=rand217(s+id),ox=(x+y)*.5+(seed-.5)*.6,tip=P(m,ox,-.27);
      linkTerrain.leaf(tip,Math.atan2(q.nz,q.nx)+1.13,.74+w*.47,.235+seed*.27,s,tint);
      if(++count%26===0)yield;
    }
  }
  function* suao(t){
    const {B,P,rod}=linkArt.frame(t);
    // 46:14.5 左工務棚、右黃色廠房。46:21.8 紅磚色兩層及無法讀字的綠色看板。
    shed(t,579570,579614,-29,-13.4,-.94,6.46,[.113,.116,.121],steel,1,10);
    shed(t,579618,579690,-31,-13.4,-.91,9.1,[.201,.21,.207],soot,2,6.32);
    // 右邊淺黃外牆在背光面。窗列前的地界是一圈低牆及綠籬。
    shed(t,579543,579637,29,46,-1.4,8.31,[2.605,2.044,.872],steel,1,7.8);
    for(let s=579547;s<579634;s+=5.4){
      const q=gat('S',s);
      B(s,26.94,-1.32,.38,1.84,5.41,old,'nlPortal');
      linkTerrain.leaf(P(s,26.6,.162),Math.atan2(q.dz,q.dx)+.212,6.88,1.21+rand217(s),s,[.818,1.19,.632]);
    }
    shed(t,579694,579759,-34,-14.4,-.99,8.19,wine,steel,2,4.8);
    lbox(t,'col',579692,579761,-14.59,-11.71,7.29,7.53,steel);
    for(let s=579696;s<579759;s+=7.3){
      B(s,-11.95,-.71,.2,8.14,.22,steel);
      rod([s,-14.4,5.48],[s,-11.95,7.34],.116,old);
      if(s>579707&&s<579743){
        B(s+1.3,-14.16,1.16,.41,1.05,1.18,sky);
        B(s+1.3,-13.935,1.25,.075,.87,.895,soot);
      }
    }
    for(const s of [579752.3,579756.7])B(s,-12.02,-.81,.096,3.15,.095,steel);
    B(579754.5,-11.97,.12,.093,2.35,5.51,[.069,.246,.133],'nlTin');
    yield;
    // 46:29.8 左前方的三個圓筒倉，可見高低差及連接斜廊。筒身紅字無法完整辨識。
    for(const [s,o,r,h,c] of [[580003,-41.1,4.86,16.59,[.59,.533,.465]],[580013,-41.38,4.61,16.12,[.471,.436,.409]],
      [580023.3,-43.31,5.36,19.09,[.422,.399,.391]]])silo(t,s,o,-1.41,r,h,c);
    span(t,[579979,-42.4,3.74],[579997,-40.96,16.7],2.14,1.32,steel);
    span(t,[579996,-41.22,16.72],[580012.8,-41.42,16.72],2.47,1.21,slab);
    span(t,[580012,-41.41,16.43],[580023,-43.4,19.25],2.63,1.17,slab);
    B(579997,-41,16.35,3.86,3.2,4.76,slab,'nlTin');
    B(580005,-41,17.7,2.46,1.65,4.81,steel,'nlTin');
    for(let j=0;j<7;j++){
      const s=579985+j*3.44;
      for(const x of [-42.43,-39.59])B(s,x,-.9,.115,Math.min(17.76,8.7+j*2.52),.135,old);
    }
    // 倉庫前的卸料牆及兩道傾斜的料槽。
    lbox(t,'nlCast',579876,579995,-36.5,-29.82,-1.43,4.68,old,5.4);
    for(let s=579878;s<=579992;s+=5.33){
      B(s,-29.769,-.42,.152,1.86,4.41,soot);
      B(s+2.48,-29.6,-.62,.523,5.47,.471,slab,'nlCast');
    }
    lbox(t,'nlCast',579875,579996,-37,-29.36,4.62,4.97,slab);
    shed(t,579996,580018,-36.41,-28.4,-.95,6.28,sky,steel,1,4.57);
    for(const x of [-27.34,-25.69])span(t,[579970,x,-.2],[580006,x,2.5],1.32,.572,old,'nlCast');
    for(const x of [-27.04,-30.42]){
      B(580011,x,-.68,.52,8.21,.61,slab,'nlCast');
      B(580011,x,6.91,1.68,.49,1.37,steel,'nlCast',4,true);
    }
    B(580011,-28.73,7.4,5.62,1.443,2.877,slab,'nlCast',4,true);
    for(const [s,o] of [[579979.51,-8.67],[579995.9,-8.65]]){
      const color=[.345,.25,.117];
      B(s,o,-.74,.319,8.41,.369,color);
      if(s>579980){
        B(s,-26.16,-.8,.366,8.44,.41,steel);
        for(const y of [6.99,7.61])rod([s,-26.16,y],[s,o,y],.089,steel);
        for(let i=0;i<34;i++){
          const point=j=>[s,-26.16+(o+26.16)*j/34,j%2?7.59:7.02];
          rod(point(i),point(i+1),.052,steel);
        }
      }
      B(s,o,-.43,.5,.55,.57,old,'nlCast');
      B(s-.198,o,.049,.345,.972,.024,soot);
      for(let j=0;j<3;j++)rod([s-.232,o-.158,.13+j*.307],[s-.232,o+.154,.34+j*.307],.094,[.85,.568,.066]);
    }
    for(const id of [0,1,2,3,4]){
      yield*green(t,id,579897+id*4,580092+id*3,-1,2.41,[.92,1.17,.72]);
      if(id===0||id===4)yield*green(t,id,579925,580098,1,1.79,[.901,1.4,.73]);
    }
    yield*stationEnd(t);
    yield;
  }

  // 46:35～46:42。後段里程接在另一批觀測上，以白欄和末端岔線找位置。
  function* stationEnd(t){
    const {B,P,rod,pole,face}=linkArt.frame(t);
    const rail=[.881,.855,.782],grass=[.917,1.42,.497],mint=[.714,.899,.712];
    const curb=s=>-27.98+Math.min(9.33,Math.max(0,s-580153)*.156);
    for(let s=580134;s<580314;s+=3){
      const x=curb(s),z=curb(s+3);
      face('asph',[s,-38.4,-.558],[s,x,-.558],[s+3,z,-.558],[s+3,-38.4,-.558],
        [0,1,0],[.724,.74,.692],3,.74);
      for(const y of [-.349,.228])rod([s,x,y],[s+3,z,y],.067,rail);
      rod([s,x,-.62],[s,x,.35],.085,rail);
      for(let j=1;j<10;j++){
        const o=x+(z-x)*j*.1;
        rod([s+j*.3,o,-.382],[s+j*.3,o,.291],.048,rail);
      }
      if((s-580134)%30===12){
        pole(s,x-1.71,-.79,5.016,.061,steel);
        rod([s,x-1.71,4.99],[s,x-2.212,5.642],.085,steel);
        B(s,x-2.527,5.575,.918,.124,.197,sky);
      }
    }
    // 左方淺綠四層房舍及旁邊的暗色棚。
    const a=580186,b=580226;
    lbox(t,'nlCast',a,b,-47,-31.72,-1.26,13.36,mint,5.7);
    for(let j=0;j<4;j++){
      const y=j*3.22;
      lbox(t,'col',a-.12,b+.12,-47.24,-31.53,y+.16,y+.34,slab);
      for(let i=0;i<11;i++){
        const s=a+1.98+i*3.59;
        B(s,-31.645,y+1.23,.172,1.47,2.48,glass);
        B(s,-31.524,y+1.961,.079,.059,2.516,slab);
        B(s,-31.5,y+1.18,.066,1.569,.072,slab);
      }
      for(let i=0;i<4;i++){
        const x=-33.842-i*3.47;
        B(a-.049,x,y+1.16,2.11,1.525,.17,glass);
        B(a-.16,x,y+1.151,.093,1.541,.104,slab);
      }
    }
    for(const s of [a,b]){
      const q=gat('S',s),d=s===a?-1:1;
      face('nlCast',[s,-47,13.36],[s,-31.72,13.36],[s,-39.31,14.59],[s,-39.31,14.59],
        [q.dx*d,0,q.dz*d],mint,2.63,.37);
    }
    for(const x of [-47.37,-31.24])face('nlTin',[a-.49,x,13.468],[b+.49,x,13.468],
      [b+.49,-39.31,14.59],[a-.49,-39.31,14.59],[0,1,0],sky,9.44,2.365);
    shed(t,580243,580282,-39.43,-29.89,-1.2,5.34,[.141,.147,.149],steel,1,8.7);
    yield;
    // 左前方淡黃色矮房，面向來車那面只有一小排深窗。
    const yellow=[1.043,.783,.416];
    lbox(t,'nlCast',580326,580338,-29.46,-18.03,-.856,4.984,yellow,4.15);
    lbox(t,'col',580325.4,580338.4,-29.91,-17.693,4.957,5.243,old);
    for(let j=0;j<5;j++)B(580325.928,-20.13-j*1.83,1.352,1.05,1.66,.166,steel);
    for(let s=580136;s<580191;s+=2.42){
      const q=gat('S',s),x=nOff(s)*.5,w=2*(x-1.72),y=-.157;
      const e=s+2.42,z=nOff(e)*.5;
      face('nlMoss',[s,1.72,y],[s,x+w*.5,y],[e,2*z-1.72,y],[e,1.72,y],[0,1,0],grass);
      const p=P(s,x+(rand217(s)-.5)*.57*w,-.178);
      linkTerrain.leaf(p,Math.atan2(q.dz,q.dx)+.55,1.82,.32+rand217(s+8)*.26,s,grass);
    }
  }
  function* yongle(t){
    const {B,P,rod,face,pole}=linkArt.frame(t),wall=[.443,.447,.414],shaded=[.215,.209,.192];
    // 43:29.7 站房前的兩層房舍，底層退縮，走廊和油桶在屋簷下。
    for(const [a,b,x,h] of [[574739,574769,19.8,34.4],[574791,574814,20.8,32.5]]){
      lbox(t,'nlCast',a,b,x+2.22,h,-1.49,6.63,slab);
      lbox(t,'nlCast',a,b,x,h,2.86,6.66,wall);
      for(const y of [2.764,6.53])lbox(t,'col',a-.27,b+.27,x-.57,h+.32,y,y+.25,steel);
      for(let s=a+2;s<b;s+=4.21){
        B(s,x-.091,4.2,.146,1.43,2.63,glass);
        B(s,x-.117,4.19,.27,.091,2.82,old);
        B(s,x,0,.383,2.77,.523,old,'nlCast');
        B(s,x+2.144,.77,.126,1.362,2.13,black);
      }
      B(b-5,x-1,-.74,1.51,1.35,2.16,[.131,.293,.163]);
      for(const z of [-2,0,2]){
        pole(a+5+z,x-1,-.62,.436,.359,wine,'col');
        for(const y of [-.33,.25])pole(a+5+z,x-1,y,y+.069,.379,steel,'col');
      }
      yield;
    }
    // 43:45.2～48.7 左側敞口，後方兩層工業建築。黑色窗帶有垂直分格。
    const a=575313.6,b=575365.2,o=-5.11;
    for(const x of [-13.829,o])lbox(t,'nlPortal',a,b,x-.222,x+.222,-1.71,8.11,slab,5.1);
    lbox(t,'nlPortal',a+.064,a+.53,-13.77,o,5.45,8.17,old);
    lbox(t,'nlCast',a-1,b+.63,-14.6,o+.651,7.97,8.271,steel);
    lbox(t,'nlCast',a,b,-14.02,-4.91,-12.97,-.39,old,3.71);
    lbox(t,'nlCast',a+17.64,b,-13.72,-5.22,-.36,7.96,shaded);
    // 內側的陰影和門楣，開口留給機車與白色踏梯。
    B(a-.088,-9.445,5.26,8.637,.245,.517,soot);
    B(a+.931,-9.47,6.68,8.583,.42,2.34,black);
    for(const d of [-1,1]){
      const x=-9.54+d*5.16,normal=gat('S',a);
      face('nlTin',[a-.95,x,8.21],[b,x,8.21],[b,-9.54,10.34],[a-.95,-9.54,10.34],
        [d*normal.nx,.93,d*normal.nz],old,(b-a)/4,1.46);
      rod([a-1,x,8.19],[a-1,-9.54,10.37],.167,slab);
    }
    for(let s=a+3.05;s<b-1;s+=6.06){
      B(s,o+.262,3.63,.245,.381,6.11,soot);
      B(s,o+.41,3.83,.176,.062,6.12,steel);
      for(const y of [1.98,5.72]){
        B(s,o+.232,y,.191,.943,4.431,black);
        for(let j=-2;j<=2;j++)B(s+j*.861,o+.333,y+.09,.036,.779,.767,glass);
      }
      B(s-2.9,o+.294,-.73,.13,8.84,.112,shaded);
    }
    B(a-1.14,-6.59,-.73,2.82,1.57,2.96,old,'nlCast');
    for(let j=1;j<=6;j++)B(a-2.6-j*.24,-6.76,-.69,1.353,1.54-j*.22,.237,castGray,'nlCast');
    for(const x of [-7.39,-6.12]){
      rod([a-4.02,x,.693],[a-2.62,x,1.999],.052,sky);
      for(const [s,y] of [[a-4.02,.623],[a-2.62,2.01],[a-.23,2.01]])B(s,x,-.6,.067,y+.6,.062,sky);
      rod([a-2.62,x,1.993],[a-.2,x,1.993],.058,sky);
    }
    for(const x of [-12.88,-5.1])B(a-.31,x,-.88,.725,9.13,.688,castGray,'nlPortal');
    for(const [s,x,H] of [[575311.17,-4.21,1.61],[575313.8,-4.21,1.47],[575317,-4.17,1.754]])
      linkLine.cabinet(t,s,x,H,.855,wall);
    for(const y of [1.57,3.65,3.891])rod([a,o+.59,y],[b,o+.59,y],.062,black);
    // 低廊在獨立軌道之外，不覆蓋橋面。
    span(t,[575321,-26.82,4.64],[575377,-28.21,1.935],1.94,1.16,old);
    for(let s=575379;s<575509;s+=21){
      span(t,[s-2,-28.21,1.935],[s+19,-28.21,1.935],1.94,1.16,old);
      B(s,-28.21,-13.03,.736,15.16,.729,steel,'nlCast');
    }
    for(const [s,x] of [[575395,51],[575413,64],[575465,76],[575487,93]]){
      const y=linkRiver.elevation(t,s,x);
      shed(t,s-9,s+9,x,x+9,y-.741,4.53,slab,[.229,.511,.617]);
    }
    yield;
  }
  // 花蓮機廠 01:49～02:16。窗框及通風片併入既有色塊批次，每片只畫朝外的一面。
  function depotPanel(t,s,o,y,w,h,kind,front=false){
    const {face}=linkArt.frame(t),q=gat('S',s),g=o>0?-1:1;
    const normal=front?[-q.dx,0,-q.dz]:[q.nx*g,0,q.nz*g];
    const at=(u,v,z)=>front?[s-z,o+w*u,y+h*v]:[s+w*u,o+g*z,y+h*v];
    const rect=(a,b,l,r,z,c)=>face('col',at(a,l,z),at(b,l,z),at(b,r,z),at(a,r,z),normal,c);
    const trim=kind==='vent'?[.89,.85,.726]:[.687,.683,.639];
    rect(-.5,.5,0,1,.032,trim);
    rect(-.481,.481,.033,.968,.043,kind==='shutter'?soot:glass);
    if(kind==='window'){
      // 每樘兩排四格，少數玻璃反射偏藍。
      rect(-.47,-.254,.51,.961,.048,[.174,.203,.211]);
      for(const a of [-.25,0,.25])rect(a-.012,a+.012,.01,.987,.06,trim);
      rect(-.5,.5,.468,.516,.061,trim);
    }else{
      const n=kind==='vent'?8:mob?10:24;
      for(let i=0;i<n;i++)rect(-.48,.48,(i+.38)/n,(i+.91)/n,.053,kind==='vent'?trim:steel);
      if(kind==='vent')rect(-.025,.025,0,1,.061,trim);
    }
  }
  function* hualien(t){
    linkArt.init();
    const {B,rod,pole,P,face}=linkArt.frame(t);
    const panel=(...args)=>depotPanel(t,...args);
    const roof=(a,b,l,r,y,rise,c)=>{
      const m=(l+r)/2;
      for(const x of [l,r]){
        for(const d of [-1,1])
          face('nlTin',[a,x,y],[b,x,y],[b,m,y+rise],[a,m,y+rise],[0,d,0],c,(b-a)/4,2);
        rod([a,x,y],[b,x,y],.22,steel);
      }
      for(const s of [a,b]){
        const q=gat('S',s),d=s===a?-1:1;
        face('nlTin',[s,l,y],[s,r,y],[s,m,y+rise],[s,m,y+rise],[d*q.dx,0,d*q.dz],c,(r-l)/5,rise/4);
        for(const x of [l,r])rod([s,x,y],[s,m,y+rise],.135,steel);
      }
    };
    const disc=(s,o,y,label,w)=>observedPanel(t,s,o,y,w,w,'hlBay'+label,(c,W,H)=>{
      c.fillStyle='#25283b';c.beginPath();c.arc(W*.5,H*.5,W*.49,0,7);c.fill();
      tx_(c,label,W*.5,H*.539,W*.552,'#eeeedd',740);
    },false);
    const iron=(a,b,x,y)=>{
      for(const h of [.49,1])rod([a,x,y+h],[b,x,y+h],.056,soot);
      for(let s=a;s<b;s+=2.78)B(s,x,y,.056,1.07,.056,soot);
    };
    // 01:11～01:40 長廠房。底層柱廊留空，立面退到通勤車所停的彎股以外。
    const cream=[1.231,1.144,1.034];
    lbox(t,'nlCast',500759,500977,34.7,43.5,-1.17,12.64,cream,5);
    lbox(t,'nlCast',500759,500977,30.8,34.8,3.66,12.64,cream,5);
    lbox(t,'nlCast',500758.5,500977.49,30.27,43.93,12.64,13.14,slab);
    rail9(t,500759,500977,31.1,13.12,'fen3',1.164,steel);
    for(let i=0;i<17;i++){
      const s=500762.95+i*12.8;
      for(const y of [5.46,9.36]){
        for(const n of [0,5.46])panel(s+n,30.73,y,4.84,1.863,'window');
        B(s+2.71,30.72,y-.094,.501,.152,11.347,old);
      }
      B(s-3.55,30.93,-.892,.74,13.55,.71,slab,'nlCast');
      B(s+2.8,34.61,.46,.205,2.04,8.46,soot);
      if(i%6===0)yield;
    }
    for(let i=0;i<4;i++)linkLine.cabinet(t,500898+i*2.3,-8.3,1.332,.877,old);
    shed(t,500954,500962,-15.3,-10.69,-.83,3.43,sky,steel);
    linkLine.lattice(t,501045,29.27,-.66,17.21,1.28,steel);
    linkLine.lattice(t,501131,-25.8,-.66,16.5,1.11,steel);
    linkLine.lattice(t,501261,27.01,-.66,17.83,1.19,steel);
    yield;
    // 入口不放封口板。柱間透視到庫內的短軌、檢修通道和遠端牆。
    const bay=(a,b,l,r,y,rise,c,ids)=>{
      const step=(r-l)/ids.length,h=5.21;
      lbox(t,'nlTin',a,b,l,l+.233,-.68,y,c,4);
      lbox(t,'nlTin',a,b,r-.233,r,-.68,y,c,4);
      lbox(t,'nlTin',b-.233,b,l,r,-.68,y,old,4);
      lbox(t,'nlTin',a,a+.361,l,r,h,y,c,4);
      lbox(t,'col',a-1.41,a+.37,l-.156,r+.156,h-.22,h+.014,steel);
      roof(a,b,l-.12,r+.12,y,rise,c);
      // 將向著庫內的背面壓暗，保留真正透空的棚口，不用黑色封板。
      lbox(t,'col',a+.188,b-.243,l+.199,l+.29,-.218,y-.04,soot);
      lbox(t,'col',a+.188,b-.243,r-.29,r-.199,-.218,y-.04,soot);
      lbox(t,'col',b-.277,b-.169,l,r,-.219,y-.02,black);
      lbox(t,'col',a+.224,b-.261,l+.232,r-.232,h+.076,h+.223,black);
      const many=ids.length>2;
      for(const [j,id] of ids.entries())disc(a-(many?1.437:.062),l+(j+.5)*step,many?h-.11:h+1.75,id,many?.814:1.09);
      if(many)B(a-1.39,(l+r)/2,h-.425,r-l,.62,.121,[.148,.14,.142]);
      for(let j=0;j<=ids.length;j++){
        const x=l+j*step;
        B(a,x,-.338,.474,y+.339,.557,old,'nlCast');
        B(a-.114,x,-.253,.52,1.74,.58,[.108,.208,.187]);
        for(const d of [-1,1])rod([a,x,h-.947],[a,x+d*.791,h-.161],.103,steel);
        if(j<ids.length){
          B(a+1.4,x+.844,-.24,.102,1.8,.102,[.708,.491,.038]);
          B(a+1.4,x+.583,1.52,.719,.106,.106,[.708,.491,.038]);
        }
      }
      for(let s=a+5;s<b-3;s+=8.18){
        B(s,(l+r)*.5,h-.23,r-l,.373,.282,steel);
        for(const x of [l+.322,r-.322])B(s,x,-.2,.223,h+.2,.254,steel);
        if(!mob)for(const id of [l+2.5,r-2.5])B(s,id,h-.36,1.45,.155,.294,sky);
      }
      linkArt.shade(t,a-2.01,b,l,r,-.106,true);
    };
    // 01:56 黃綠浪板 T 庫，白框窗中段兩處捲門。
    const sand=[.721,.676,.354],sage=[.583,.678,.489];
    bay(501217,501326,-18.7,-6.5,7.38,2.14,sand,['T']);
    lbox(t,'nlTin',501265.2,501326,-6.526,-6.435,-.32,7.31,sage,4);
    for(let i=0;i<17;i++){
      const s=501220.59+6.31*i,x=i>7?-6.41:-6.49;
      const door=i===4||i===11;
      panel(s,x,door?-.13:.866,door?4.33:3.186,door?4.977:1.659,door?'shutter':'window');
      B(s-2.964,x,-.58,.122,7.89,.107,old);
      if(i%3===2){
        const p=P(s,-5.755,-.634),q=gat('S',s);
        card(...p,q.dx,q.dz,3.93,1.71+rand217(s),'b1',0,1,[.753,.924,.58]);
      }
    }
    iron(501217,501310,-5.787,-.31);
    yield;
    // 02:01～02:03 成對圓筒槽。環頂護欄、樓梯、支架及前方格網。
    const tank=(s,x,r)=>{
      const p=P(s,x,0),top=8.62,n=mob?12:20,rail=[.31,.293,.262];
      const ring=(a,y,d=1)=>[s+r*d*Math.sin(a),x-r*d*Math.cos(a),y];
      cylz('col',p[0],p[2],-.327,top,r,r,[.718,.737,.781],n);
      cylz('col',p[0],p[2],top-.11,top+.098,r+.22,r+.22,old,n);
      cylz('col',p[0],p[2],top+.098,top+.528,r+.22,0,sky,n);
      for(let i=0;i<n;i++){
        const a=2*Math.PI*i/n,b=2*Math.PI*(i+1)/n;
        rod(ring(a,top+.08,.967),ring(a,top+.97,.967),.038,rail);
        rod(ring(a,top+.926,.967),ring(b,top+.926,.967),.052,rail);
        if(!(i%2))rod(ring(a,top-.75),ring(a,top,1.099),.087,rail);
      }
      pole(s,x,top+.38,top+2.34,.053,rail);
      for(let i=0;i<20;i++){
        const a=(i-10)*.125,b=a+.125,y=top*i/20;
        rod(ring(a,y,1.09),ring(b,y+.412,1.09),.219,steel);
        rod(ring(a,y+.891,1.13),ring(b,y+1.297,1.13),.059,rail);
        if(i%2===0)rod(ring(a,y,1.13),ring(a,y+.897,1.13),.056,rail);
      }
    };
    tank(501284,14.54,4.023);tank(501307.3,14.54,4.023);
    lbox(t,'nlCast',501274.5,501319,9.406,9.682,-.7,.75,old);
    rail9(t,501274.5,501319,9.5,.75,'fen3',3.737,steel);
    for(let s=501274.5;s<501320;s+=3.161)B(s,9.5,.644,.092,3.874,.103,steel);
    for(const y of [2.04,4.459])rod([501274.5,9.54,y],[501319,9.54,y],.077,steel);
    // 圓盤為淺色放射紋，沒有數字。
    pole(501272.6,8.44,GY,1.59,.048,[.669,.433,.043]);
    observedPanel(t,501272.6,8.44,1.542,.65,.65,'hlWheel',(c,W,H)=>{
      c.fillStyle='#bfbeb7';c.beginPath();c.arc(W*.5,H*.5,W*.49,0,7);c.fill();
      c.strokeStyle='#999996';c.lineWidth=3;
      for(let j=0;j<16;j++){
        const a=j*Math.PI/8;c.beginPath();c.moveTo(W/2,H/2);
        c.lineTo(W*(.5+.47*Math.cos(a)),H*(.5+.47*Math.sin(a)));c.stroke();
      }
    });
    yield;
    // 02:03.98 檐下的藍、紅桶及半開放工作區。
    lbox(t,'nlDeck',501322,501389,9.14,29,-1.1,-.245,slab);
    lbox(t,'nlTin',501334,501358,11.24,26.8,4.77,4.968,steel);
    lbox(t,'nlTin',501334,501358,19.68,26.8,-.244,4.79,slab);
    for(let s=501334;s<501359;s+=5.982)B(s,11.471,-.24,.198,5.03,.187,steel);
    for(let i=0;i<10;i++)pole(501335+i*1.16,12.78,-.193,.824,.356,i%4?[.072,.116,.265]:[.432,.036,.023]);
    shed(t,501358,501387,13.45,21.13,-.38,4.16,sky,old,1,5);
    // 02:07 左 25、24 庫。下層退色浪板及兩排八格窗。
    const faded=[.687,.802,.769];
    bay(501417,501547,-18.96,-7.2,8.92,2.64,[.632,.713,.636],['25','24']);
    for(const x of [-13.82,-12.33])for(const y of [6.04,7.499])B(501416.962,x,y,1.056,1.061,.135,glass);
    for(let i=0;i<22;i++){
      const s=501420.06+i*5.865;
      const color=linkArt.scale(i%4===2?[.581,.485,.445]:faded,.842+.18*rand217(i));
      B(s,-7.153,-.54,.162,4.707,5.843,color,'nlFreight',3.643);
      B(s,-7.189,4.168,.092,4.643,5.843,sage,'nlTin');
      if(i===18||i===8)panel(s,-7.056,-.153,4.348,4.28,'shutter');
      else panel(s,-7.046,.33,3.126,2.23,'window');
      panel(s,-7.092,4.808,3.29,2.18,'window');
      B(s-2.888,-7.009,-.539,.134,9.51,.138,steel);
      if(i%7===0)yield;
    }
    // 對面 23～19 庫。正面留五孔，上層天窗帶及低簷各自有深度。
    bay(501496,501542,13.74,38.74,8.122,3.012,[.366,.349,.333],['23','22','21','20','19']);
    lbox(t,'nlTin',501496,501542,17.29,32.7,8.31,11.51,old);
    lbox(t,'col',501495.7,501542,16.86,33.16,11.514,11.74,steel);
    for(let s=501498;s<501541;s+=4.19){
      panel(s,13.712,2.03,3.71,3.575,'window');
      panel(s,17.21,10.245,3.626,.957,'window');
    }
    for(const x of [15.18,21.12,26,31,37.58]){
      linkLine.cabinet(t,501496.97,x,1.343,.81,[.279,.329,.33],-.235);
      B(501499,x,1.42,1.08,.857,1.11,[.449,.094,.038]);
    }
    yield;
    // 廊橋仍在原來的 S 501564～501571。四組白百葉取代整片黑窗。
    const red=[1.096,.117,.172],brown=[.673,.483,.349],cream2=[1.338,1.188,1.024];
    lbox(t,'nlTin',501564,501571,-8.75,14.55,6.6,10.21,red,4.63);
    lbox(t,'col',501563.796,501571.231,-8.84,14.68,10.21,10.504,slab);
    lbox(t,'col',501563.891,501571.12,-8.75,14.55,6.5,6.631,steel);
    for(const x of [-6.865,-.445,5.906,11.406])panel(501563.97,x,8.503,1.835,1.098,'vent',true);
    for(const x of [-7.13,10.096]){
      for(const s of [501564.22,501570.78]){
        for(const d of [-1,1]){
          const o=x+d*.79;
          B(s,o,-.71,.256,7.348,.249,steel);
          for(const y of [0,3.135])rod([s,o,y],[s,x-d*.79,y+3.151],.142,steel);
          rod([s,o,5.568],[s,x+d*1.79,6.588],.149,steel);
        }
        B(s,x,3.071,1.972,.26,.267,steel);
      }
      for(const d of [-1,1]){
        const o=x+d*.79;
        rod([501564.23,o,-.125],[501570.75,o,6.49],.137,steel);
        rod([501570.75,o,-.125],[501564.23,o,6.49],.137,steel);
      }
    }
    // 左方褐樓的低層是開放柱廊。被遮擋的題字未補。
    lbox(t,'nlDeck',501544,501595.82,-26.64,-5.303,-1.121,-.335,[.663,.646,.62]);
    lbox(t,'nlDeck',501541,501574,8.427,23.44,-1.13,-.303,slab);
    iron(501544,501586,-5.416,-.307);
    iron(501544,501572,8.422,-.287);
    lbox(t,'nlStone',501547.7,501593,-26.64,-15.39,-1.21,14.528,brown);
    lbox(t,'nlStone',501547.7,501581.42,-15.45,-8.645,6.881,14.528,brown);
    lbox(t,'nlStone',501561.9,501578.48,-15.43,-8.64,3.665,6.885,brown);
    for(const y of [3.512,6.7])lbox(t,'nlCast',501547.4,501593,-24.98,-8.391,y,y+.343,cream);
    lbox(t,'nlCast',501547.4,501581.73,-26.92,-8.391,14.438,14.781,cream);
    lbox(t,'nlCast',501581.73,501593.25,-26.92,-15.117,14.438,14.781,cream);
    for(let s=501548;s<501593;s+=5.476){
      B(s,-8.916,-.64,.596,7.798,.473,cream,'nlCast');
      if(s<501558)panel(s+2.39,-15.321,4.254,4.09,1.733,'window');
      if(s<501558)for(const y of [7.748,10.73])panel(s+2.325,-8.605,y,3.31,1.441,'vent');
      if(s>501561&&s<501578)panel(s+2.017,-8.56,3.963,4.046,2.639,'window');
    }
    for(const s of [501560.46,501579.42]){
      B(s,-10.1,-.68,3.14,15.41,1.034,brown,'nlStone');
      B(s,-9.12,14.737,5.376,.37,1.38,cream);
    }
    // 右廠房兩排白色百葉，外廊、室外機與設備基座。
    lbox(t,'nlStone',501544.2,501634.81,12.44,23.33,-1.21,8.792,cream2,4);
    lbox(t,'col',501543.76,501635.22,12.08,23.724,8.711,9.05,old);
    lbox(t,'nlCast',501574,501637,9.235,12.583,-1.21,.61,slab);
    lbox(t,'nlCast',501574,501637,9.161,9.444,.55,.89,old);
    lbox(t,'nlCast',501543.99,501552.91,11.683,23.666,3.544,3.91,old);
    for(let s=501547.68;s<501634;s+=6.404){
      B(s-3.16,12.396,-.61,.423,9.26,.418,old,'nlCast');
      for(const y of [1.37,5.254])panel(s,12.373,y,2.219,1.944,'vent');
      if(s<501563||s>501581&&s<501609){
        B(s+1.817,11.979,1.052,.953,.116,1.5,steel);
        B(s+1.817,11.989,1.151,.728,1.088,1.343,sky);
        panel(s+1.818,11.608,1.223,1.113,.827,'vent');
        rod([s+2.59,12.063,1.162],[s+2.59,12.063,5.681],.064,steel);
      }
    }
    for(const x of [14.87,18.64,21.808]){
      panel(501544.065,x,5.066,1.361,1.973,'vent',true);
      B(501544.063,x,.056,1.097,2.497,.315,sky);
    }
    for(let x=12;x<24;x+=1.81)B(501543.963,x,3.88,.058,1.096,.063,steel);
    for(const y of [4.402,4.926])rod([501543.96,12,y],[501543.96,23.85,y],.057,steel);
    yield;
  }
  // 北埔 04:16～04:25.5。月台外的小棚、架子與後方樓房，保留兩條正線及待避線的空間。
  function* beipu(t){
    linkArt.init();
    const {B,rod,face}=linkArt.frame(t);
    const panel=(...args)=>depotPanel(t,...args),iron=[.28,.245,.187];
    // 04:13 進站時左前小棚，調車機後方是無牆的低棚。
    shed(t,504838,504849,-21.32,-15.943,-.839,3.111,old,slab);
    lbox(t,'nlCast',504996,505062,20.91,29.91,-1.45,-.18,slab);
    lbox(t,'nlTin',504998,505057,20.39,28.67,4.705,4.895,old);
    lbox(t,'nlTin',504998,505057,27.69,27.9,-.194,4.846,steel);
    for(let s=504999;s<505058;s+=7.2){
      B(s,20.899,-.262,.19,5.042,.193,steel);
      rod([s,20.92,3.827],[s,22.32,4.721],.114,steel);
      B(s,24.32,4.523,7.988,.248,.166,steel);
    }
    lbox(t,'nlTin',505064,505085,23.29,27.14,-.84,3.666,[.249,.491,.422]);
    lbox(t,'col',505063.8,505085.4,21.81,27.38,3.675,3.91,steel);
    for(let s=505068;s<505086;s+=5.441)panel(s,23.227,.44,3.611,1.96,'window');
    // 紅褐樓有凹入的窗與挑檐。往站尾逐漸轉成粉灰及米白。
    for(const [a,b,x,w,h,c] of [
      [505091,505112,34.01,12.33,13.712,[.582,.222,.152]],
      [505116,505142,33.141,10.11,14.11,[.61,.276,.219]],
      [505151,505171,34.88,11.76,13.321,[.625,.526,.495]],
      [505177,505197,32.13,10.55,12.694,[.709,.634,.574]],
      [505201,505218,26.71,10.79,14.42,[.804,.742,.689]]]){
      const n=4,p=(b-a)/n;
      lbox(t,'nlTile',a,b,x,x+w,-1.245,h,c,3.44);
      lbox(t,'nlStone',a-.44,b+.45,x-.64,x+w+.55,h,h+.397,slab);
      B(a+2.87,x+w*.58,h+.36,5.59,1.46,4.2,c,'nlCast');
      for(let i=0;i<n;i++)B(a+i*p+.123,x,-.715,.521,h+.782,.496,slab,'nlCast');
      for(let j=0;j<4;j++){
        const y=(h-.22)*j/4;
        lbox(t,'nlCast',a-.15,b+.14,x-.653,x+.322,y+.462,y+.717,slab);
        for(let i=0;i<n;i++)panel(a+(i+.5)*p,x-.066,y+1.03,p*.742,1.86,'window');
        for(const d of [.277,.702])panel(a-.034,x+d*w,y+1.07,2.654,1.758,'window',true);
      }
      yield;
    }
    // 04:21 右側橘框，04:22.5 左側另有較高的鏽色門架。沒有判讀到設備型號。
    const frame=(a,b,x,w,y,c)=>{
      for(const s of [a,b]){
        for(const d of [-1,1]){
          const u=x+d*w/2;
          B(s,u,-1.022,.512,1.366,.974,iron);
          B(s,u,.312,.279,y,.281,c);
          rod([s,u,y-1.63],[s,u-d*1.617,y-.26],.16,c);
        }
        B(s,x,y-.373,w+.993,.588,.448,c);
        B(s,x,y+.193,w+1.234,.109,.647,iron);
      }
      for(const d of [-1,1])B((a+b)/2,x+w*.5*d,y-.271,.42,.475,b-a,c);
    };
    frame(505120.81,505128.55,23.4,5.941,5.63,[.723,.214,.051]);
    frame(505181.4,505196.5,-31.65,8.934,6.485,[.512,.203,.099]);
    lbox(t,'nlTin',505155,505230,-25.92,-17.76,-1.22,3.492,[.523,.632,.584]);
    lbox(t,'nlTin',505154.61,505230.46,-26.04,-17.639,3.49,3.744,slab);
    B(505154.925,-21.538,-.662,4.063,3.381,.16,soot);
    for(const s of [505168.7,505181.4,505193.2,505210.4])panel(s,-17.699,.637,3.143,1.537,'window');
    yield;
    // 末段大型弧棚，下方透空，靠鐵路放藍綠色貨櫃屋。斜弧分片共用已有浪板材質。
    const a=505235.42,b=505270.81;
    const section=(s,k)=>[s,21.34+1.86*k,5.831+1.75*Math.sin(k*Math.PI/7)];
    for(let k=0;k<7;k++){
      for(const d of [-1,1])face('nlTin',section(a,k),section(b,k),section(b,k+1),section(a,k+1),
        [0,d,0],d>0?old:steel,8,.47);
      for(const s of [a,b])rod(section(s,k),section(s,k+1),.242,steel);
    }
    for(let s=a;s<=b;s+=(b-a)/5)for(const x of [21.4,34.22])B(s,x,-.998,.304,6.85,.258,steel);
    for(const s of [505243.6,505256.5]){
      const blue=[.117,.343,.424],x=21.916;
      B(s,x,-.52,2.573,2.911,11.707,blue,'nlTin',3.36);
      B(s,x,2.396,2.67,.14,11.831,slab);
      B(s-5.893,x,-.499,2.506,2.759,.136,steel);
      for(const d of [-1,1]){
        B(s-5.977,x+d*.586,-.426,1.14,2.584,.067,blue,'nlTin');
        B(s-6.057,x+d*.586,-.311,.048,2.37,.058,sky);
      }
    }
    for(let s=505219;s<505273;s+=3.342){
      B(s,19.41,-.553,.641,.335,2.998,slab,'nlCast');
      B(s,19.41,-.256,.324,.529,2.86,sky,'nlCast');
    }
    yield;
  }
  // 花蓮到北埔 02:29～05:59。沿圖磚本身的高程斷面鋪田面和砂石，不拉跨股道的大平面。
  function* beipuFields(t){
    linkArt.init();
    const {B,P,face,rod,pole}=linkArt.frame(t),r=rand217;
    const ground=(s,x)=>mtY(t,s,x)??GY;
    const field=(a,b,l,h,mat,c)=>{
      for(const [u,v,,n,m] of t.mt.st){
        if(v<=a||u>=b)continue;
        const s=Math.max(u,a),e=Math.min(v,b);
        const L=OF9.map(o=>l<0?-o:o+(n+m)/2).filter(o=>o>l&&o<h).sort((a,b)=>a-b);
        const line=[l,...L,h];
        const at=(s,x)=>[s,x,ground(s,x)+.097];
        for(let i=1;i<line.length;i++){
          const x=line[i-1],z=line[i];
          face(mat,at(s,x),at(e,x),at(e,z),at(s,z),[0,1,0],c,(e-s)/6.15,(z-x)/6.15);
        }
      }
    };
    if(t.s[0]===501600){
      // 綠網貼著田埂走，不拿單一高度跨過地勢起伏。
      for(let s=501700;s<502237;s+=4.658){
        const x=-4.965,u=s+4.66,y=ground(s,x),z=ground(u,x),c=[.217,.352,.292];
        B(s,x,y-.245,.078,1.75,.078,c);
        rod([s,x,y+.213],[u,x,z+.213],.235,old);
        rod([s,x,y+1.409],[u,x,z+1.409],.058,c);
        face('fen3',[s,x,y+.28],[u,x,z+.28],[u,x,z+1.42],[s,x,y+1.42],null,c,3.08,1);
        const q=gat('S',s),p=P(s,x-1.48,y-.46);
        linkTerrain.leaf(p,Math.atan2(q.dz,q.dx)+r(s)-.4,4.31,1.791+r(s+1),s,[.831,1.136,.488]);
      }
      yield;
      field(501834,502251,-47.8,-13.45,'rice',[.751,1.047,.663]);
      field(502326,502666,-41.83,-15.14,'rice',[.812,1.013,.616]);
      field(503257,503647,-47.43,-8.31,'rice',[.944,1.037,.744]);
      // 02:46 高架橋左下的散料、02:56 田邊低屋及藍桶。
      field(502269,502308,-26.67,-7.1,'earth',[.665,.604,.557]);
      for(let j=0;j<18;j++){
        const s=502275+r(j)*19,x=-8.4-r(2*j)*10.4;
        B(s,x,ground(s,x)-.206,.294+r(j+1)*1.183,.32+.456*r(j+3),.42+r(j+2),j%4?old:sky,'nlCast');
      }
      shed(t,502511,502522,-26,-16.7,-1.31,3.35,sky,old);
      pole(502508,-17.421,ground(502508,-17.421),.18,.376,[.061,.291,.497]);
      // 03:17 低窪水田與遠處紅頂小屋。
      field(502891,503032,-38.63,-13.976,'rice',[.759,1.072,.625]);
      for(const x of [-33,-23,-17])field(502903,502991,x,x+.85,'paddy',[.511,.733,.486]);
      for(let i=0;i<30;i++){
        const s=502892+r(i+4)*130,o=-15.2-r(i+18)*19,q=gat('S',s);
        card(...P(s,o,ground(s,o)),q.dx,q.dz,7.46,1.184,'gg',0,1,[.631,.823,.454]);
      }
      shed(t,502998,503013,-48.7,-37.49,-4.25,4.46,[.728,.766,.71],wine);
      for(const x of [13.41,14.847])linkLine.cabinet(t,503750.2,x,1.266,.933,old);
      yield;
    }
    if(t.s[0]===504000){
      // 04:04 空曠的砂石場。只留兩條不等寬的低色帶。
      field(504390,504625,-41,-8.35,'earth',[.681,.712,.768]);
      field(504401,504622,-21.1,-13.32,'nlGravel',[.91,.891,.86]);
      linkLine.back(t,504905.4,2.933,1.893,1);
      B(504905.137,2.933,1.605,.065,.583,.049,slab);
      // 04:45 既有右側舊矮欄間的直條和高冠椰樹。
      for(let s=505915;s<506057;s+=.693){
        const x=nOff(s)+5.5;
        B(s,x,GY-.188,.113,1.14,.106,[.237,.219,.194],'nlCast');
      }
      yield;
    }
    if(t.s[0]>=504000){
      for(const [a,b,x,z] of [[506238,506555,-41,-10.1],[506232,506551,12.3,42.41],
        [507621,507816,11.29,46.8],[508055,508277,-44.14,-11.37],[508058,508329,11.428,47.17]]){
        if(a>=t.s[1]||b<t.s[0])continue;
        field(a,b,x,z,'rice',[.716,1.211,.621]);
        if(a===508058)for(const o of [14,23,33])field(a,b,o,o+.74,'paddy',[.431,.67,.598]);
      }
    }
    if(t.s[0]!==506400)return;
    // 05:33 右後方灰樓，05:46 左側小路邊紅白棚。
    shed(t,507747,507796,37.61,50.88,-1.66,14.71,[.913,.862,.768],slab,4,6.98);
    for(let j=0;j<4;j++)for(const x of [40.83,46.982])
      depotPanel(t,507746.91,x,.533+3.173*j,2.438,1.522,'window',true);
    field(508065,508166,-9.35,-7.445,'earth',[.734,.696,.622]);
    field(508118,508139,-18.38,-9.28,'earth',[.751,.723,.64]);
    for(let i=0;i<3;i++){
      const s=508125+3.34*i,x=-14.65,c=i===1?[.752,.154,.117]:sky;
      for(const d of [-1,1]){
        for(const z of [-1,1])B(s+1.509*d,x+z*1.833,-1.06,.07,3.126,.071,old);
        face('nlTin',[s-1.677,x+d*1.95,2.034],[s+1.677,x+d*1.95,2.034],
          [s+1.677,x,2.843],[s-1.677,x,2.843],[0,1,0],c);
        B(s,x+d*1.929,1.621,.056,.417,3.352,c);
      }
    }
    // 05:59 左側鋼棚。保留無牆開口、薄簷、底下的橫梁和角撐。
    const a=508581.4,b=508612.57,l=-35.48,h=-9.374,m=(l+h)/2;
    lbox(t,'nlCast',a,b,l,h,-1.39,.27,slab,4.217);
    for(const x of [l,h]){
      for(const d of [-1,1])face('nlTin',[a,x,5.283],[b,x,5.283],[b,m,6.43],[a,m,6.43],[0,d,0],d<0?steel:old,8,3);
      rod([a,x,5.211],[b,x,5.211],.27,steel);
      for(let i=0;i<=6;i++){
        const s=a+(b-a)*i/6;
        B(s,x,.197,.278,5.11,.293,steel);
        rod([s,x,5.14],[s,m,6.37],.274,steel);
        rod([s,x,3.958],[s,x+(m-x)*.148,5.359],.148,steel);
      }
    }
    rail9(t,a,b,h+.281,.231,'fen3',2.27,[.083,.151,.093]);
    yield;
  }
  // 料倉長邊跟鐵路斜交。以圖上兩角取方向，v 沿廠房、x 自近軌一面往廠內為負。
  function herenFrame(t,a,b){
    const {P}=linkArt.frame(t),p=P(...a,0),q=P(...b,0);
    const yaw=Math.atan2(q[0]-p[0],q[2]-p[2]),u=Math.sin(yaw),w=Math.cos(yaw);
    const at=(v,x,h)=>[p[0]+v*u-x*w,h,p[2]+v*w+x*u];
    const beam=(v,x,y,width,h,len,c,mat='col',bottom=false)=>{
      const [X,,Z]=at(v,x,y);box(mat,X,y,Z,width,h,len,yaw,c,4,!bottom);
    };
    const rod=(a,b,r,c)=>bar('col',at(...a),at(...b),r,c);
    const face=(m,a,b,c,d,n,tint,l=1,h=1)=>{
      const A=at(...a);
      quad(bl(m,A[0],A[2]),A,at(...b),at(...c),at(...d),UV(0,l,0,h),n,tint);
    };
    return {beam,rod,face,right:[-w,0,u]};
  }
  // 21:52 入口左孔有低矮黃車，前下方黑黃斜紋，後側駕駛室。用途與車號未確認。
  function herenYellow({beam,rod}){
    const x=-11.14,yellow=[.98,.492,.039],trim=[.995,.706,.142];
    beam(.53,x,.06,2.23,.88,7.21,black);
    beam(.53,x,.91,2.69,.312,7.72,yellow);
    beam(-.77,x,1.22,1.75,1.085,4.07,yellow);
    beam(-.81,x,2.3,1.81,.087,4.19,trim);
    beam(2.7,x,1.2,2.58,2.4,2.765,yellow);
    beam(2.7,x,3.59,2.73,.142,2.98,trim);
    beam(-2.809,x,1.36,1.22,.673,.09,[.349,.175,.053]);
    beam(-3.289,x,.251,2.58,.824,.142,black);
    for(const d of [-1,1]){
      beam(1.291,x+d*.599,2.533,1.049,.803,.11,black);
      beam(2.7,x+d*1.298,2.39,.08,.937,1.98,glass);
      for(let j=0;j<3;j++)rod([-3.384,x+d*(.077+.384*j),.271],[-3.384,x+d*(.452+.384*j),1.054],.172,trim);
      rod([-3.177,x+1.256*d,1.179],[-3.177,x+1.256*d,2.115],.084,trim);
      rod([-3.177,x+1.256*d,2.115],[1.32,x+1.256*d,2.115],.078,trim);
    }
    beam(-3.429,x,.594,.394,.25,.409,soot);
  }
  function* herenMill(t){
    // OSM 1467726660。面寬 15.18 m，近側長 115.52 m，背側長 108.13 m。
    const frame=herenFrame(t,[532013.62,-34.42],[532125.49,-59.98]);
    const {beam,rod,face,right}=frame;
    const cast=[.727,.711,.643],stained=[.564,.542,.481],iron=[.222,.263,.135];
    const green=[.668,.957,.586],rim=[.334,.393,.231],gold=[.976,.617,.106];
    const join=58.8,L=115.52;
    beam(53,-7.59,-1.57,16.51,1.27,110.23,old,'nlDeck');
    beam(111.6,-3.35,-1.61,7.17,1.33,8.18,old,'nlDeck');
    beam(-3.64,-8.14,-1.32,17.45,1.19,7.83,old,'nlDeck');
    // 兩個入口、遮蔭中的第二排柱與上部平台。
    beam(join/2,-7.59,8.91,15.18,3.658,join,stained,'nlPortal',true);
    beam(join*.5,-14.51,-.38,1.34,9.33,join-.396,soot,'nlCast');
    beam(join*.5,-7.27,-.38,.94,9.33,join-.396,soot,'nlCast');
    beam(10.76,-7.59,-.33,14.67,9.41,.62,black);
    beam(1.414,-3.711,4.714,2.421,1.681,1.387,soot);
    beam(1.148,-3.711,4.553,1.526,.212,.934,steel);
    for(const x of [-4.635,-3.847,-3.051])beam(.66,x,4.87,.092,1.166,.146,old);
    for(const x of [-14.52,-7.28,-.567]){
      beam(.572,x,-.41,1.136,12.96,1.144,cast,'nlPortal');
      beam(.542,x,-.3,1.309,1.12,1.38,slab,'nlCast');
    }
    beam(.725,-3.753,6.12,7.545,6.46,1.45,cast,'nlPortal',true);
    beam(.446,-11.365,8.223,7.617,6.852,1.486,cast,'nlPortal',true);
    beam(.286,-11.365,14.992,7.951,.264,1.981,steel);
    beam(join*.5,-11.303,12.54,7.48,2.425,join-1.55,stained,'nlPortal');
    beam(-.377,-11.34,9.639,2.14,1.074,.139,steel);
    for(let j=-1;j<=1;j++)beam(-.463,-11.34+j*.619,9.731,.548,.87,.074,glass);
    for(const [v,x,y,w] of [[-.576,-11.03,4.193,5.773],[-.558,-3.835,13.982,6.726]]){
      beam(v,x,y-.289,w+.51,.288,1.397,steel,'col',true);
      for(const h of [.541,1.122])beam(v-.673,x,y+h,w,.073,.07,gold);
      for(let j=0;j<=7;j++)beam(v-.68,x+w*(j/7-.5),y,.077,1.123,.068,gold);
    }
    for(const x of [-14.355,-7.739]){
      rod([-5.628,x,-.169],[-1.12,x,4.14],.203,steel);
      rod([-5.628,x,.812],[-1.12,x,5.127],.077,gold);
      rod([-5.628,x,-.208],[-5.628,x,.865],.078,gold);
      rod([-1.12,x,4.003],[-1.12,x,5.176],.078,gold);
      for(let j=0;j<17;j++)beam(-5.55+.261*j,x,-.07+.248*j,.86,.121,.282,old);
    }
    herenYellow(frame);
    yield;
    // 21:56 水泥柱間保留通孔，兩側上緣切角。腰梁下方也透空。
    const pitch=join/10;
    for(let j=0;j<=10;j++){
      const v=.59+j*(join-1.18)/10;
      beam(v,-.598,-.381,1.209,10.676,j===6?1.604:1.043,cast,'nlPortal');
      beam(v,-.423,9.25,.997,3.357,.542,stained,'nlCast');
      for(const d of [-1,1]){
        const a=v+d*.46,b=a+d*.923;
        if(b<0||b>join)continue;
        face('nlCast',[a,.031,7.953],[b,.031,8.94],[b,.031,9.184],[a,.031,9.184],right,cast);
        face('nlCast',[a,.031,7.953],[b,.031,8.94],[b,-1.12,8.94],[a,-1.12,7.953],[0,-1,0],old);
      }
      if(j!==10){
        beam(v+pitch*.5,-1.253,11.972,2.584,.611,pitch,old,'nlCast');
        for(let k=0;k<5;k++)beam(v+.534+k*.991,-.03,11.126,.198,.86,.164,slab);
      }
    }
    beam(join/2,-.622,3.727,1.317,.844,join,stained,'nlPortal',true);
    beam(join/2,-.116,11.018,.289,.277,join,old);
    for(const y of [7.71,8.12])beam(join/2,-1.51,y,.097,.101,join,steel);
    // 21:58～22:01 鋼架後段，密格柵、雙層斜撐及收口料斗。
    const cell=(L-join)/12;
    for(let j=0;j<12;j++){
      const a=join+j*cell,b=a+cell,v=(a+b)/2,depth=j<10?14.84:6.372;
      const dark=[.053,.062,.036];
      beam(v,-depth/2,7.51,depth,5.031,cell-.055,dark,'nlTin');
      beam(v,-depth/2,3.656,depth-1.877,3.85,cell-1.731,soot);
      for(const [h,w] of [[.73,1.96],[4.364,1.388]]){
        face('nlTin',[v-w/2,-.774,h],[v+w/2,-.774,h],[b-.31,-.414,h+3.51],[a+.31,-.414,h+3.51],right,[.086,.116,.063]);
        if(!mob)beam(v,-.782,h-.273,.776,.402,w-.228,black);
        rod([a+.291,-.31,h+3.545],[v-w/2,-.31,h+.072],.255,iron);
        rod([b-.291,-.31,h+3.545],[v+w/2,-.31,h+.072],.255,iron);
        beam(v,-.36,h-.156,.405,.272,w,iron);
      }
      for(const x of [-.27,-depth+.248]){
        beam(a,x,-.356,.529,13.995,.498,iron);
        if(j===11)beam(b,x,-.35,.529,13.995,.49,iron);
      }
      beam(v,-.271,12.1,.683,.517,cell,iron);
      for(const h of [8.58,10.33,11.731,12.59])beam(v,.165,h,.153,.147,cell,rim);
      face('fen3',[a,+.09,8.347],[b,+.09,8.347],[b,+.09,12.781],[a,+.09,12.781],right,[.559,.604,.387],3.2,1.821);
      face('fen8',[a,+.129,8.347],[b,+.129,8.347],[b,+.129,12.781],[a,+.129,12.781],right,[.425,.503,.283],1.951,1);
      if(j%4===3)yield;
    }
    for(const y of [4.043,7.91,12.757])beam((L+join)/2,-.274,y,.769,.36,L-join,iron);
    // 上段細長的淡綠板人字棚。前後端開放，室內屋頂及底面可朝下看見。
    const cx=-3.719,E=19.63,peak=20.86;
    beam(L/2,cx,13.489,7.517,.458,L,soot,'col',true);
    for(const d of [-1,1]){
      const x=cx+d*3.644,n=right.map(v=>v*d);
      face('nlTin',[0,x,14.343],[L,x,14.343],[L,x,E],[0,x,E],n,green,L/3.24,1);
      face('col',[0,x-d*.04,14.343],[L,x-d*.04,14.343],[L,x-d*.04,E],[0,x-d*.04,E],n.map(k=>-k),iron);
      const rimX=cx+d*3.999;
      for(const g of [-1,1])face('nlTin',[-.509,rimX,E], [L+.44,rimX,E],
        [L+.44,cx,peak],[-.509,cx,peak],[0,g,0],g<0?soot:rim,L/3.24,1);
      beam(L/2,x+d*.071,19.415,.235,.253,L+.57,iron);
      for(const y of [14.302,16.923])beam(L/2,x+d*.071,y,.109,.092,L,rim);
      for(const v of [-.16,L+.19]){
        rod([v,x,13.533],[v,x,E],.206,rim);
        rod([v,rimX,E],[v,cx,peak],.152,iron);
      }
      for(let j=0;j<22;j++){
        const v=(j+.137)*L/22;
        beam(v,x,12.48,.271,2.08,.348,rim);
        if(d===1)beam(v,cx,13.29,7.471,.35,.326,steel);
      }
    }
    yield;
    yield*herenConveyor(t);
  }
  // 1467726665 的有蓋輸送廊。投影里程間沿世界座標取直線，避免廊柱跟著彎道偏出。
  function* herenConveyor(t){
    const A=[532008,-51,13.17],B=[532063.59,-61.72,24.2],C=[532398.07,-144.11,4.26];
    const tint=[1.139,.953,.544],truss=[.207,.218,.163];
    const {B:boxAt}=linkArt.frame(t);
    boxAt(B[0],B[1],14.183,7.26,15.722,9.101,tint,'nlTin');
    boxAt(B[0],B[1],29.86,7.42,.273,9.48,steel);
    for(const [a,b,n] of [[A,B,3],[B,C,15]]){
      span(t,a,b,3.374,2.041,tint);
      span(t,[a[0],a[1],a[2]-.461],[b[0],b[1],b[2]-.461],3.65,.462,truss,'col');
      span(t,[a[0],a[1],a[2]+2.03],[b[0],b[1],b[2]+2.03],3.51,.161,old,'col');
      const f=herenFrame(t,a.slice(0,2),b.slice(0,2));
      const p=LF(t,a[0],a[1]),q=LF(t,b[0],b[1]),L=Math.hypot(q[0]-p[0],q[2]-p[2]);
      for(let j=0;j<=n;j++){
        const v=L*j/n,h=a[2]+(b[2]-a[2])*j/n-.44;
        f.beam(v,0,h-.62,4.527,.62,.875,truss);
        for(const d of [-1,1]){
          const x=d*1.687;
          f.beam(v,x,-5.1,.432,h+4.514,.497,truss);
          if(!mob)f.rod([v,x,h-3.84],[v+2.73,x,h-.28],.174,truss);
          f.beam(v,x,h+.351,.096,2.23,.185,old);
        }
      }
      yield;
    }
  }

  // 20:33～20:46。近軌矮牆與後方分階護坡分開；高牆先結束，白樓露出端面。
  function* herenCut(t){
    const {face,rod,B}=linkArt.frame(t);
    const verd=[.191,.374,.233],brown=[.386,.167,.067];
    for(let a=531313;a<531409;a+=6){
      const b=a+6,s=(a+b)/2,g=gat('S',s),n=[g.nx,.22,g.nz];
      for(const [u,v,y,z,high] of [[-6.86,-7.39,-.95,3.77,false],[-8.32,-9.17,3.77,8.43,true]]){
        if(high&&a>=531391)continue;
        face('nlPortal',[a,u,y],[b,u,y],[b,v,z],[a,v,z],n,[.632,.605,.555],.81,.59);
        lbox(t,'nlCast',a,b,v-(high?3.05:1.3),v+.063,z-.184,z+.012,old);
        if(b===(high?531391:531409)){
          const x=high?-12.22:-8.69;
          face('nlPortal',[b,x,y],[b,u,y],[b,v,z],[b,x,z],[g.dx,0,g.dz],old);
        }
        for(const h of [y+1.358,z-1.133])for(let j=0;j<2;j++){
          const x=u+(v-u)*(h-y)/(z-y),q=a+1.53+3*j;
          if(high)B(q,x+.115,h,.354,.319,.398,steel,'nlCast');
          B(q-.814,x+.081,h-.144,.158,.121,.154,soot);
        }
      }
      if(a<531379){
        face('fen3',[a,-9.17,8.44],[b,-9.17,8.44],[b,-9.17,9.72],[a,-9.17,9.72],n,verd,3.25,1);
        face('net9',[a,-9.19,8.44],[b,-9.19,8.44],[b,-9.19,9.72],[a,-9.19,9.72],n,verd,4,1);
      }
      if(a<531361){
        face('nlTin',[a,-10.33,8.43],[b,-10.33,8.43],[b,-10.33,11.38],[a,-10.33,11.38],n,brown,.62,1);
        for(let k=0;k<12;k++){
          const x=a+k*.5;
          face('col',[x,-10.31,8.42],[x+.115,-10.16,8.42],[x+.115,-10.16,11.38],[x,-10.31,11.38],n,wine);
        }
      }
      if(a%4===1)yield;
    }
    // 雙道黑線沿著近軌側面轉向場坪，留出 R0 岔線。
    const lateral=s=>-4.55-4.95*Math.min(1,Math.max(0,(s-531412)/21));
    for(let a=531313;a<531673;a+=9){
      const b=a+9,x=lateral(a),u=lateral(b),g=gat('S',a),n=[g.nx,0,g.nz];
      const color=a<531439?[.672,.662,.615]:[.34,.324,.294];
      face('nlPortal',[a,x,-1.43],[b,u,-1.43],[b,u,1.041],[a,x,1.041],n,color,1.31,.56);
      face('nlCast',[a,x,1.04],[b,u,1.04],[b,u-.582,1.04],[a,x-.582,1.04],[0,1,0],slab,1.73,.128);
      face('nlPortal',[a,x-.582,-1.45],[b,u-.582,-1.45],[b,u-.582,1.04],[a,x-.582,1.04],[-g.nx,0,-g.nz],old);
      for(const y of [-.034,.352])rod([a,x+.072,y],[b,u+.072,y],.044,black);
      if(a<531403)lbox(t,'nlCast',a,b,x+.512,x+.662,-.82,-.262,old);
      if(a>=531565)for(let k=0;k<4;k++)B(a+k*2.25,x+.104,-.53,.321,.871,.438,slab,'nlCast');
      if(a%5===3)yield;
    }
  }

  // 20:46～20:56。依 1270313200 與 1270313199 的四角，側面分別是外凸陽台和百葉窗。
  function* herenBuildings(t){
    const {B,face,rod}=linkArt.frame(t);
    const white=[.929,.891,.819],tile=[.978,.971,.934],trim=[.713,.677,.599],red=[.56,.107,.053];
    const a=531466.3,b=531483.89;
    lbox(t,'nlDeck',531442,531548,-30.15,-9.76,-1.297,1.018,[.736,.713,.642]);
    lbox(t,'col',a,b,-28.89,-18.38,.976,14.09,[.682,.661,.602]);
    lbox(t,'col',a-.278,b+.448,-29.01,-16.316,13.961,14.381,white);
    lbox(t,'nlStone',b-6.16,b-.39,-24.603,-17.64,14.37,15.672,tile);
    lbox(t,'col',b-6.425,b-.21,-24.96,-17.2,15.667,15.982,red);
    for(const x of [-28.73,-22.681,-16.561])B(a-.119,x,1.01,.528,13.542,.515,white);
    for(let j=0;j<4;j++){
      const y=1.018+j*3.237;
      B(a-.055,-17.43,y,2.218,3.256,.36,[.682,.661,.602]);
      B(a-.182,-22.6,y+2.741,12.643,.481,.557,white);
      for(const x of [-27.89,-24.568,-23.404,-17.18]){
        B(a-.12,x,y+1.941,.736,.384,.091,glass);
        B(a-.188,x,y+1.869,.892,.076,.118,white);
      }
      for(let k=0;k<3;k++){
        const u=a+2.946+k*5.818;
        B(u,-18.326,y+.302,.17,2.281,3.9,glass);
        if(j)B(u,-17.084,y+.22,.575,.767,.859,trim);
        B(u,-18.191,y+.302,.136,2.337,.135,trim);
        B(u+2.68,-17.414,y,.399,3.27,.418,white);
        B(u,-17.314,y+2.968,2.267,.28,5.84,white,'col',true);
        if(j===0)continue;
        B(u,-16.379,y,.253,.765,5.837,white);
        for(const h of [.829,1.089])B(u,-16.307,y+h,.056,.062,5.842,steel);
        for(const q of [-2.595,0,2.594])B(u+q,-16.318,y+.737,.061,.409,.071,trim);
        B(u-.78,-17.542,y+.287,.483,.588,.899,slab);
        B(u-.78,-17.281,y+.37,.051,.414,.654,steel);
      }
    }
    for(const x of [-17.42,-23.937]){
      rod([b-4.35,x,15.69],[b-4.35,x,17.719],.095,old);
      B(b-4.35,x,16.184,.291,1.145,.317,slab);
    }
    for(const s of [a+7.38,a+14.31])B(s,-16.084,13.71,.843,.33,6.9,red);
    yield;
    const p=531498.26,q=531520.76,x=-14.62;
    lbox(t,'nlTile',p,q,-27,x,1.018,5.097,tile,2.05);
    lbox(t,'nlTile',p-.461,q+.281,-27.36,x+1,4.153,5.277,tile,2.46);
    for(const s of [p+4.44,p+16.304]){
      B(s,-21.18,5.29,9.064,.433,8.741,black);
      B(s,-21.18,5.716,9.508,.184,9.423,slab);
    }
    for(let k=0;k<7;k++){
      const s=p+1.657+k*3.17,z=k===3?1.06:1.889,h=k===3?2.803:1.902;
      const g=gat('S',s),n=[g.nx,0,g.nz];
      B(s,x+.034,z,.092,h,2.371,black);
      face('fen3',[s-1.179,x+.099,z],[s+1.179,x+.099,z],[s+1.179,x+.099,z+h],[s-1.179,x+.099,z+h],n,steel,3,h*2.5);
      B(s,x+.14,z-.043,.204,.084,2.492,white);
      if(k===3)B(s-.995,x+.495,1.012,.659,.592,1.028,red);
    }
    B(p-.084,-18.701,1.876,.996,1.273,.493,slab);
    // 空地上可見灰車與小藍貨車。
    for(const [s,o,blue] of [[531458,-21.77,false],[531486.49,-12.519,true]]){
      const body=blue?[.033,.126,.417]:[.232,.223,.199];
      B(s,o,1.24,1.995,.622,4.79,body);
      B(s-(blue?1.435:.113),o,1.855,1.745,.586,blue?1.608:3.165,glass);
      B(s-(blue?1.435:.113),o,2.439,1.833,.109,blue?1.749:3.347,body);
      B(s-2.411,o,1.287,1.674,.126,.062,black);
      if(blue){
        B(s+.91,o,1.867,1.82,.063,2.788,steel);
        for(const d of [-1,1])B(s+.91,o+d*.909,1.863,.097,.341,2.855,body);
      }
      for(const d of [-1,1]){
        B(s-2.414,o+d*.683,1.556,.372,.206,.072,sky);
        B(s-2.168,o+d*.899,1.851,.087,.591,.104,body);
        B(s+(blue?-.675:.26),o+d*.892,1.851,.091,.59,.095,body);
      }
      for(const d of [-1,1])for(const v of [-1.483,1.491]){
        B(s+v,o+d*.878,1.03,.341,.565,.635,black);
        B(s+v,o+d*1.051,1.152,.034,.317,.332,old);
      }
    }
    yield;
    // 21:19～21:22 粉灰色兩層。面向場區的一邊有高窄窗與下層金屬格柵。
    const h=herenFrame(t,[531725.92,-46.5],[531753.73,-42.61]);
    h.beam(13.94,-10.714,-5.92,21.42,14.816,27.985,[.836,.593,.452]);
    for(const y of [-.145,4.037,8.476])h.beam(13.94,-10.588,y,21.956,.866,28.64,slab);
    for(let j=0;j<=5;j++){
      const v=j*5.553;
      h.beam(v,.135,-2.713,.741,11.684,.711,slab);
      if(j===5)continue;
      h.beam(v+2.78,.082,.648,.244,2.618,3.905,glass);
      h.face('fen8',[v+.843,.259,.69],[v+4.733,.259,.69],[v+4.733,.259,3.187],[v+.843,.259,3.187],h.right,slab,1.6,1);
      h.beam(v+2.78,.081,8.013,.176,.461,4.1,steel);
    }
    for(const x of [-21.22,-14.18,-7.134,-.24])h.beam(-.18,x,-2.91,.883,12.134,.71,slab);
    yield;
  }

  // 堆礦場的坡頂有多個起伏，底緣接到現有地形。各堆共用河床碎石材質。
  function herenPile(t,s,o,r,h){
    const {P}=linkArt.frame(t),p=P(s,o,0),m=bl('peb',p[0],p[2]);
    const count=mob?10:16,peak=P(s+r*.07,o-r*.04,h);
    const ring=(i,upper)=>{
      const k=i%count,u=2*Math.PI*k/count,d=upper?.31+rndPile(k)*.237:.817+rndPile(k)*.218;
      const v=s+Math.cos(u)*r*d*1.33,x=o+Math.sin(u)*r*d;
      return P(v,x,upper?h*(.539+.233*rndPile(k+1)):(linkRiver.elevation(t,v,x)-.44));
    };
    const rndPile=k=>rand217(s+k*21.5);
    for(let j=0;j<count;j++){
      const a=ring(j,0),b=ring(j+1,0),c=ring(j+1,1),d=ring(j,1);
      const normal=[(a[0]+b[0])/2-p[0],.6*r,(a[2]+b[2])/2-p[2]];
      const k=.78+.21*rndPile(j+66),shade=[k*.96,k,k*1.079];
      quad(m,a,b,c,d,UV(0,1,0,1),normal,shade);
      quad(m,d,c,peak,peak,UV(0,1,0,1),[0,1,0],shade);
    }
  }
  function* herenYard(t){
    yield*herenBuildings(t);
    const {B,P,rod}=linkArt.frame(t);
    // 20:56～21:28 低牆旁的木料與堆軌，保留外側股與轉轍器。
    lbox(t,'nlDeck',531548,531601,-16.13,-9.88,-2.518,1.019,slab);
    for(const s of [531532,531544,531557,531572,531584]){
      const timber=[.31,.228,.155];
      for(let j=0;j<3;j++)for(let k=0;k<3;k++)
        B(s+.39*j,-10.822-.33*k,1.021+j*.191,.293,.173,4.826+1.553*rand217(s+j+k),timber,'nlCast');
    }
    for(const [s,x] of [[531679,-9.136],[531702.5,-9.259],[531787,-10.495],[531813,-13.292]]){
      const y=Math.max(-.378,linkRiver.elevation(t,s,x));
      B(s,x,-3.11,2.011,y+3.11,17.52,old,'nlCast');
      for(const q of [-6.24,-2.01,2.05,6.367])B(s+q,x,y,1.932,.192,.297,soot);
      for(let j=0;j<3;j++)for(let k=0;k<4;k++)
        B(s+j*.53,x+(k-1.5)*.286,y+.188+j*.166,.158,.136,15.24,linkArt.scale([.121,.058,.039],.69+j*.19));
    }
    // 21:19 米色箱體、舊枕和 21:22 料堆後方可辨的黃臂、紅褐色機身。
    lbox(t,'nlDeck',531669,531714,-13.238,-8.062,-4.08,-.571,slab);
    B(531692,-9.36,-.683,1.557,1.658,1.982,[.908,.783,.534],'nlTin');
    B(531692,-9.36,.97,1.674,.08,2.086,slab);
    for(const s of [531683.2,531685.1,531686.4])for(let j=0;j<2;j++)
      B(s+j*.21,-10.88,-.57+j*.191,2.342,.178,.368,old,'nlCast');
    const orange=[.927,.469,.048];
    B(531755,-18.885,-6.098,9.331,5.679,20.263,old,'nlDeck');
    B(531756,-19.764,-.402,3.37,.765,4.563,black);
    B(531755.5,-19.764,.339,3.345,1.106,4.036,wine);
    B(531756.01,-20.297,1.445,1.285,1.163,1.698,glass);
    B(531756.01,-20.297,2.604,1.404,.139,1.753,orange);
    rod([531755.4,-18.72,.87],[531758.98,-18.72,4.024],.392,orange);
    rod([531758.98,-18.72,4.024],[531761.46,-18.72,1.26],.312,orange);
    rod([531761.46,-18.72,1.26],[531760.52,-18.72,-.114],.231,steel);
    B(531760.28,-18.72,-.37,1.49,.691,.697,soot);
    for(const s of [531748.63,531763.34])B(s,-16.425,-.42,1.733,1.603,2.539,[.059,.216,.114]);
    for(const [s,x,r,h] of [[531739,-13.93,4.028,.68],[531750,-15.21,3.264,.836],
      [531961,-36.88,5.24,1.733],[531984,-42.716,8.411,2.621],
      [531973,50.61,8.387,3.817],[531991,56.63,10.257,4.178],
      [532011,55.6,10.26,4.375],[532046,57.13,11.398,5.169],[532073,58.18,9.915,4.888],
      [532102,55.93,9.953,4.685],[532134,57.18,11.411,5.368],[532163,54.17,9.95,5.374]]){
      herenPile(t,s,x,r,h);
    }
    yield;
    // 空地及路燈在最外股之外。21:37 右側灰色料箱、較高的燈桿有爬梯。
    lbox(t,'asph',531471,531737,22.68,29.69,-6.98,-.535,[.903,.894,.846]);
    lbox(t,'nlDeck',531767,531886,22.08,42.602,-9.82,.118,old);
    for(const s of [531508,531547,531587,531628,531667,531706,531852]){
      const high=s===531852,x=high?21.54:24.17,y=high?13.42:6.97;
      B(s,x,-.804,.135,y+.81,.138,slab);
      B(s,x,y-.114,.626,.113,.583,steel);
      B(s,x,y-.247,.432,.134,.462,sky);
      if(high){
        for(const u of [-.252,.252])B(s+u,x-.34,-.711,.084,10.323,.083,slab);
        for(let j=0;j<22;j++)B(s,x-.349,.101+j*.43,.085,.069,.563,slab);
      }
    }
    for(const s of [531802,531817,531831,531863,531875]){
      B(s,29.412,.124,2.416,1.91,9.114,slab,'nlFreight');
      B(s,29.412,2.015,2.552,.108,9.183,sky);
      for(const x of [28.412,29.412,30.412])B(s-4.551,x,.124,.139,1.979,.202,old);
    }
    for(let s=531482;s<531735;s+=mob?6.1:3.54){
      const q=gat('S',s),h=2.399+rand217(s)*2.617;
      linkTerrain.leaf(P(s,28.454,-1.171),Math.atan2(q.nz,q.nx)+1.321,10.465,h+1.065,s,[.551,.568,.439]);
    }
    for(let s=531737;s<531877;s+=mob?5.8:3.06){
      const x=15.316+3.26*rand217(s),q=gat('S',s),y=linkRiver.elevation(t,s,x);
      linkTerrain.leaf(P(s,x,y-.23),Math.atan2(q.nz,q.nx)+1.323,7.56,1.637+rand217(s),s,[1.014,.944,.541]);
    }
    for(let s=531595;s<531728;s+=mob?7.3:4.11){
      const x=-20.081-.03*(s-531592),q=gat('S',s),h=2.63+rand217(s)*2.593;
      linkTerrain.leaf(P(s,x,linkRiver.elevation(t,s,x)-.787),Math.atan2(q.nz,q.nx)+1.24,10.056,h+1.037,s,[.933,1.034,.678]);
    }
    yield*green(t,0,531463,531612,-1,2.16,[.813,1.251,.632]);
    yield*green(t,0,531463,531612,1,1.77,[.813,1.251,.632]);
    yield*green(t,4,532010,532204,1,2.12,[.81,1.337,.648]);
    yield*green(t,3,531978,532151,1,1.745,[.813,1.331,.621]);
    yield*green(t,2,531971,532050,1,2.43,[.833,1.318,.642]);
    yield;
  }

  // 和平 26:46.5、26:52.5，圖資管廊 1272217938、1272217939 的交點已經在遊戲 S 座標。
  // 不套用舊版 R20 的偏移。側面的直肋用共用浪板紋理，另畫金屬條與兩片式小窗。
  function* hepingBridge(t,s,second){
    const {B,rod,pole,P}=linkArt.frame(t),q=gat('S',s);
    const slope=second?.00358:-.01868,left=second?-162.74:-156.01,right=second?52.3:55.94;
    const at=o=>s+slope*o,y=second?8.78:8.34,h=second?3.39:3.87,width=7.29;
    const side=[1.359,1.649,1.829],trim=second?[.289,.272,.243]:[.613,.547,.303];
    const beam=[.393,.377,.351],rim=[.753,.792,.756];
    const across=(x1,x2,z,w,H,c,mat)=>span(t,[at(x1),x1,z],[at(x2),x2,z],w,H,c,mat);
    across(left,right,y,width,h,side,'nlTin');
    across(left,right,y+h-.025,width+.21,.141,steel,'col');
    across(left,right,y-.36,width+.189,.395,[.046,.054,.079],'col');
    across(left,right,y-.168,width+.23,.091,steel,'col');
    // 長廊四百餘條細邊都用主體端點作線性內插。沿大橫距逐點重取法線會讓細帶沉進牆裡。
    const A=P(at(left),left,0),E=P(at(right),right,0),dx=E[0]-A[0],dz=E[2]-A[2];
    const norm=Math.hypot(dx,dz);
    for(const d of [-1,1]){
      const wall=(x,Z,w,H,c,distance)=>{
        const point=(u,Y)=>{
          const f=(u-left)/(right-left),r=d*(width/2+distance)/norm;
          return [A[0]+dx*f+dz*r,Y,A[2]+dz*f-dx*r];
        };
        quad(bl('col',A[0],A[2]),point(x-w/2,Z),point(x+w/2,Z),point(x+w/2,Z+H),point(x-w/2,Z+H),
          UV(0,1,0,1),[d*q.dx,0,d*q.dz],c);
      };
      for(let j=-34;j<=11;j++){
        const x=j*4.51;
        if(x<left||x>right)continue;
        wall(x,y+.035,.537,h-.06,trim,.024);
        if(x< -72||x>39)continue;
        const u=x+2.281;
        if(second?(j+8)%4===1:j===4||j===-10){
          const z=y+h*.425;
          wall(u,z,1.09,.969,rim,.059);
          for(const a of [-.239,.239])wall(u+a,z+.088,.422,.785,glass,.089);
          B(at(u)+d*(width/2+.082),u,z-.046,1.21,.053,.203,steel);
        }
      }
      if(d===1&&!mob)for(let x=-35;x<45;x+=4.51)
        rod([at(x)+d*width*.455,x,y-.33],[at(x)-d*width*.455,x,y-.33],.124,steel);
      yield;
    }
    // 帽梁在一對圓柱頂部，廊底另隔一小段以支承墊塊承重。
    for(const o of [-151,-123,-84,-55,-33,-10.58,13.17,35.24]){
      const u=at(o),top=y-.58;
      const bottom=Math.min(-1,linkRiver.elevation(t,u,o))-1;
      B(u,o,top-1.07,1.58,1.075,9.39,beam,'nlCast',4,true);
      for(const f of [-1,1]){
        pole(u+f*2.534,o,bottom,top-.969,.651,[.659,.646,.592],'nlCast',mob?9:14);
        B(u+f*3.308,o,top,.863,.243,.731,sky);
        B(u+f*3.308,o,top+.057,.91,.135,.738,black);
      }
    }
    // 後側窄走道，從門架下方看得到托架和踏板底面。
    const far=width/2+1.025;
    for(const z of [y+.52,y+1.021])rod([at(-34)+far,-34,z],[at(39)+far,39,z],.061,steel);
    for(let x=-34;x<=39;x+=2.92){
      const v=at(x)+far;
      rod([v,x,y-.21],[v,x,y+1.07],.048,steel);
      rod([v,x,y-.16],[v-1.26,x,y-.35],.105,beam);
    }
    span(t,[at(-34)+far-.531,-34,y-.094],[at(39)+far-.531,39,y-.094],1.086,.127,steel,'col');
    yield;
  }
  // 右側方塔的背面及側面有間隔的小窗。高差、窗寬依司機視角估計。
  function hepingTower(t,s,o,length,w,top,levels){
    const {B,rod}=linkArt.frame(t),base=Math.min(-1,linkRiver.elevation(t,s,o)-1.22);
    const paint=[1.336,1.594,1.764],rim=[.513,.568,.59];
    B(s,o,base,w,top-base,length,paint,'nlStone',20);
    B(s,o,top,w+.54,.235,length+.46,rim);
    for(let j=0;j<levels;j++){
      const z=top-4.64-j*3.83;
      for(const d of [-1,1]){
        const x=o+d*1.965,a=s-length*.5-.074,u=s+d*2.143,v=o-w*.5-.052;
        B(a,x,z,1.12,.958,.141,glass);
        B(a-.098,x,z,.093,.943,.07,steel);
        B(u,v,z,.129,.962,1.17,glass);
        B(u,v-.063,z,.135,.947,.065,rim);
      }
    }
    if(levels>3)rod([s+.75,o,top],[s+.75,o,top+1.31],.081,steel);
  }
  // 工業區縱向輸送廊，混凝土墩與後段透空的鋼支架。
  function hepingRun(t,a,b,open=false){
    const {B,rod,pole}=linkArt.frame(t),n=Math.max(1,Math.round((b[0]-a[0])/32));
    const point=i=>a.map((v,j)=>v+(b[j]-v)*i/n);
    span(t,a,b,4.54,3.16,[.591,.592,.591]);
    span(t,[a[0],a[1],a[2]-.241],[b[0],b[1],b[2]-.241],4.685,.251,black,'col');
    span(t,[a[0],a[1],a[2]+3.15],[b[0],b[1],b[2]+3.15],4.671,.121,steel,'col');
    for(let j=0;j<n*5;j++){
      const [s,x,y]=point((j+.5)/5);
      B(s,x,y,4.677,3.16,.221,steel);
    }
    for(let j=1;j<n;j++){
      const [s,o,y]=point(j),base=Math.min(-2,linkRiver.elevation(t,s,o)-1);
      B(s,o,y-1.15,6.27,.935,1.67,old,'nlCast',3,true);
      if(!open)pole(s,o,base,y-1.1,.92,slab,'nlCast');
      else{
        const k=Math.ceil((y-base)/5),h=(y-1.1-base)/k;
        for(const d of [-1,1]){
          B(s,o+2.24*d,base,.362,h*k,.381,soot);
          for(let u=0;u<k;u++){
            const z=base+h*u;
            rod([s,o+2.24*d,z],[s,o-2.24*d,z+h],.163,black);
            rod([s,o+2.24*d,z],[s+3.31,o+2.24*d,z+h],.143,black);
            rod([s+3.31,o+2.24*d,z],[s,o+2.24*d,z+h],.143,black);
          }
          B(s+3.31,o+2.24*d,base,.342,h*k+.827,.362,soot);
        }
      }
    }
  }
  function* hepingFactory(t){
    const {B,P,rod,pole}=linkArt.frame(t),paint=[.809,.835,.787];
    // 26:31～38 水泥廠。雙高塔輪廓中間透空，階層台面、外露管線及筒倉分開。
    for(const [s,x,h] of [[540452,-190,71],[540483,-175,59]]){
      for(const a of [-8,8])for(const d of [-8,8])
        B(s+a,x+d,-4,1.53,h+4,1.698,slab,'nlCast');
      for(let y=4;y<h;y+=8){
        B(s,x,y,17.51,.822,17.64,old);
        if(y<h-6)for(const d of [-8,8])rod([s-8,x+d,y],[s+8,x+d,y+8],.561,steel);
      }
      pole(s,x,-3,h,4.67,steel,'nlSilo',12);
      for(const d of [-4.5,4.5])pole(s+d,x+7.4,4,h+3.57,1.282,sky,'nlSilo',8);
      B(s,x,h-1.55,17.95,2.43,18.04,sky,'nlTin');
    }
    for(let j=0;j<4;j++){
      silo(t,540459+j*22.2,-152,-2.56,10.22,36.22+2.4*(j%2),paint);yield;
    }
    span(t,[540453,-186,54],[540537,-151,34.32],3.755,2.97,slab);
    // 左側廠房原有輪廓跨兩道貨線，保留底下的開口。
    const a=540572.18,b=540695.91,x=-69.58;
    for(let s=a+1;s<b;s+=11.94){
      for(const o of [-93,-70.64])B(s,o,-2.51,.684,9.67,.915,old,'nlCast');
    }
    lbox(t,'nlCast',a,b,-94.35,x,6.63,16.89,paint,7);
    B(a+12.61,-82.15,15.9,23.3,8.23,22.21,slab,'nlTin',6);
    for(const y of [8.68,13.04]){
      for(let s=a+4.62;s<b;s+=9.313)B(s,x+.072,y,.156,1.32,8.432,glass);
      lbox(t,'col',a,b,x-.08,x+.362,y-.143,y+.043,steel);
    }
    for(const y of [8.14,10.76]){
      const c=[.536,.58,.268];
      rod([540197,-52.06,y],[540535,-51.69,y],1.66,c);
      rod([540535,-51.69,y],[540589,-72.3,y+.64],1.66,c);
    }
    for(let s=540223;s<540544;s+=31.28)B(s,-51.86,-3,.614,14.29,.812,old);
    yield;
    // 26:40～26:49 以煙囪對消失點的水平視差估位，頂部短紅白環帶。
    const chimney=P(541395,458,0),clay=[.811,.651,.436];
    cylz('nlCast',chimney[0],chimney[2],-25,188,10.273,8.34,clay,16);
    for(let i=0;i<5;i++)
      cylz('col',chimney[0],chimney[2],188+7.3*i,188+7.3*(i+1),8.34,8.34,i%2?sky:[.664,.173,.151],16);
    // 山側深綠機房及成對的綠管。
    B(540881,-88.71,-2.91,16.74,29.87,25.29,[.038,.116,.102],'nlTin');
    for(const x of [-96.12,-81.16])B(540868.19,x,-1.01,1.19,27.941,.631,[.264,.614,.061]);
    const mint=[.064,.472,.276];
    for(const u of [540901,540906]){
      pole(u,-79.88,-1.51,15.81,1.36,mint);
      rod([u,-79.88,15.74],[u-1.81,-79.88,17.25],1.89,mint);
      rod([u-1.81,-79.88,17.25],[540893,-84.74,17.25],1.89,mint);
    }
    span(t,[540890,-88.9,15.07],[540929.66,-88.98,10.14],4.7,2.816,slab);
    for(const y of [7.38,13.83])for(let j=0;j<6;j++)
      B(540870.2+j*4.24,-80.192,y,.141,1.05,1.13,glass);
    hepingTower(t,540414,57,17.4,12.5,25.8,6);
    span(t,[540414,61,11.65],[540416,161,11.65],5.61,3.66,sky);
    for(const o of [79,102,125,148]){
      pole(540415,o,-16,10.6,.93,slab,'nlCast');
      B(540415,o,10.51,1.85,1.21,6.99,old);
    }
    hepingTower(t,540725.5,52.35,19.83,12.6,21.98,5);
    hepingTower(t,540932.5,56.4,14.11,13.77,20.55,4);
    hepingTower(t,541246,52.1,14.77,11.27,20.76,2);
    hepingTower(t,541312,72.7,14.18,12.23,17.67,0);
    hepingRun(t,[540416,56.12,11.33],[540721,52.61,7.81]);
    hepingRun(t,[540731,53.23,5.88],[540932,55.7,13.91],true);
    hepingRun(t,[540934,56.25,12.77],[541246,52.31,7.871],true);
    hepingRun(t,[541246,52.31,8.06],[541312,73.1,8.54],true);
    span(t,[540725.1,55.94,8.34],[540728.33,108.08,8.34],7.29,3.87,sky);
    yield;
    yield*hepingBridge(t,540726.15,false);
    yield*hepingBridge(t,540929.96,true);
    // 第一座廊後的小白亭及第二座廊前的成對機箱。
    const u=540736.58,o=8.327;
    B(u,o,-1.78,2.24,4.203,2.079,[1.09,1.063,.982],'nlStone');
    B(u,o,2.42,2.669,.161,2.508,sky);
    B(u-1.062,o,1.03,1.524,1.054,.085,glass);
    B(u-1.119,o,1.03,.064,1.053,.052,sky);
    B(u,o-1.13,-.46,.116,2.65,1.312,steel);
    B(u,o-1.19,1.02,.085,1.069,1.196,black);
    for(const [s,x,h,w] of [[540814,-8.27,1.54,1.38],[540924.66,-8.09,1.01,.72],[540927.2,-8.73,1.79,1.57]])
      linkLine.cabinet(t,s,x,h,w,[.278,.236,.179]);
    for(const [s,x] of [[540413,10.78],[540414.48,10.76]])linkLine.cabinet(t,s,x,1.217,.89,slab);
    yield*green(t,0,540805,541083,-1,2.349,[1.12,1.34,.61]);
    yield*green(t,7,540204,540501,1,2.11,[1.026,1.21,.65]);
    yield*green(t,4,540295,540466,1,2.51,[1.093,1.22,.68]);
    yield;
  }

  // 漢本 28:27.18 單柱圓塔與 28:28.68 白色天線架為不同物件。
  function hanbenTowers(t){
    const {B,rod,pole,P}=linkArt.frame(t),s=544291.23,o=-25.384;
    const stone=[.294,.276,.244],zinc=[.515,.504,.487],base=[.173,.16,.147];
    const ladder=(u,x,h,c)=>{
      for(const a of [-.25,.25])rod([u,x+a,-.21],[u,x+a,h],.049,c);
      for(let j=0;j<h-.04;j+=.336)rod([u,x-.257,j],[u,x+.257,j],.039,c);
    };
    const p=P(s,o,0),shell=(y,h,r,R,c)=>cylz('nlPortal',p[0],p[2],y,h,r,R,c,mob?16:24);
    shell(-1.2,.28,1.51,1.31,stone);
    shell(.28,8.257,1.224,1.057,stone);
    shell(8.24,9.2,1.057,3.087,base);
    shell(9.18,9.44,3.106,3.106,base);
    shell(9.413,11.207,2.89,2.89,stone);
    shell(11.19,11.38,2.957,2.957,base);
    const rim=(j,y)=>[s+2.91*Math.cos(j*Math.PI/9),o+2.91*Math.sin(j*Math.PI/9),y];
    for(let j=0;j<18;j++){
      rod(rim(j,11.27),rim(j,12.34),.061,zinc);
      for(const y of [11.78,12.3])rod(rim(j,y),rim(j+1,y),.045,zinc);
    }
    rod([s-1.22,o,-.39],[s-1.22,o,8.71],.11,base);
    ladder(s-3.15,o,12.314,zinc);
    for(const y of [2.26,4.7,7.71,9.56,11.38])rod([s-3.18,o,y],[s-.97,o,y],.071,base);
    for(const a of [-.673,.575])rod([s+.92,o+a,-.68],[s+.92,o+a,9.36],.094,base);
    // 柱旁灰屋，筒狀白色板件之間可看到支架。
    const u=544346.84,x=-23.422,white=[.946,.984,1.068];
    B(u,x,-.787,2.91,1.145,2.815,steel,'nlCast');
    pole(u,x,.34,13.843,.26,zinc,'col',10);
    ladder(u-.376,x,13.373,steel);
    for(const h of [9.96,11.78,13.55])pole(u,x,h,h+.111,1.233,zinc);
    for(let i=0;i<8;i++){
      const a=i*Math.PI*.25,v=u+1.176*Math.cos(a),o=x+1.176*Math.sin(a);
      for(const h of [10.12,11.91]){
        const p=P(v,o,h),q=gat('S',u);
        box('col',p[0],h,p[2],.688,1.625,.171,YAW(q)-a,white);
        rod([u,x,h+.65],[v,o,h+.65],.082,steel);
      }
    }
    for(const [s,x,w] of [[544330,-29.67,4.6],[544353.8,-22.72,4.45]]){
      B(s,x,-1.2,w,3.95,7.44,slab,'nlCast');
      B(s,x,2.69,w+.72,.301,8.11,steel);
    }
    shed(t,544358.44,544379.34,-30.51,-21.62,-.99,4.492,[.376,.392,.367],steel,1,7.131);
  }

  // 28:30.18～31.18。漢本建物 1271480416 的灰色翼房凸出，主入口退後，樓上橫匾向前挑出。
  function hanbenStation(t){
    const {P,B,pole,rod}=linkArt.frame(t);
    const turquoise=[.192,.689,.803],green=[.222,.468,.183],stone=[.493,.493,.463];
    const dark=[.108,.148,.136],white=[1.124,1.102,1.017];
    // 灰色翼房，高低錯落的窗帶與朝近端的兩層梯間窗。
    lbox(t,'nlTile',544394.85,544400.62,-29.54,-18.691,-1.12,7.989,stone,4.1);
    lbox(t,'nlCast',544394.76,544400.73,-29.72,-18.518,7.965,8.265,sky);
    for(const y of [1.22,4.97]){
      B(544394.796,-20.327,y,2.098,1.628,.104,glass);
      B(544394.714,-20.327,y+.784,2.173,.115,.119,slab);
      B(544394.705,-20.327,y,.081,1.628,.102,slab);
      B(544397.735,-18.67,y,.142,1.595,4.93,glass);
      B(544397.735,-18.507,y-.141,.435,.163,5.176,slab);
      B(544397.735,-18.507,y+1.622,.655,.168,5.176,old);
      for(const u of [-1.28,0,1.28])B(544397.74+u,-18.554,y,.098,1.64,.084,steel);
    }
    // 二層藍綠色外牆，內縮入口上有橫匾；下方暗紅橫幅看不清小字。
    const a=544400.61,b=544411.17,x=-20.273;
    lbox(t,'nlTile',a,b,-29.51,x-1.86,-1.13,3.047,[.096,.143,.146]);
    lbox(t,'nlStone',a,b,-29.51,x,3.01,7.126,turquoise,3.85);
    lbox(t,'col',a,b,-29.553,x+.14,7.116,7.362,steel);
    lbox(t,'col',a,b,x-.7,x+.051,2.652,3.056,[.141,.034,.023]);
    for(const u of [a+.142,a+3.842,b-.223]){
      B(u,x,-.712,.463,7.921,.387,turquoise,'nlTile');
      B(u,x,2.611,.549,.291,.504,steel);
    }
    for(const u of [a+1.362,a+4.812,a+8.469]){
      B(u,x+.033,4.442,.173,1.254,1.334,dark);
      B(u,x+.154,4.537,.073,1.113,1.169,glass);
      B(u,x+.195,4.421,.099,1.252,.054,steel);
      B(u,x-1.831,.085,.197,2.283,2.526,black);
    }
    B(544407.436,x+.117,3.082,.358,1.098,5.878,white);
    const plate=P(544407.436,x+.312,3.623),q=gat('S',544407.436);
    plane(pane('hanbenEntrance',736,128,(c,w,h)=>{
      c.fillStyle='#eeeeda';c.fillRect(0,0,w,h);
      [...'漢本車站'].forEach((v,i)=>tx_(c,v,w*(.139+i*.241),h*.532,h*.667,'#2c3031',800));
    }),5.794,1.057,...plate,Math.atan2(q.nx,q.nz));
    B(544400.346,-20.207,2.576,4.018,.201,2.176,green);
    B(544406.082,-21.24,7.311,.87,.458,1.83,slab);
    pole(544406.132,-24.514,7.064,12.35,.131,steel);
    for(let j=0;j<5;j++){
      const u=544406.132+.398*Math.cos(1.257*j),o=-24.514+.398*Math.sin(1.257*j);
      B(u,o,11.609,.2,1.127,.239,sky);
    }
    for(const s of [544399.32,544402.65]){
      pole(s,-26.57,7.111,10.16,.052,steel);
      rod([s,-26.85,10.11],[s,-26.13,10.11],.042,slab);
    }
    lbox(t,'nlDeck',544386.1,544419,-20.24,-15.48,-.83,-.515,[.764,.733,.604]);
    for(let j=0;j<38;j++){
      const a=j*Math.PI/19;
      linkArt.rock(P(544390.18+Math.cos(a)*4.33,-17.72+Math.sin(a)*1.76,-.514),.328,.244,j);
    }
    linkArt.shade(t,544398,544415,-25,-17,-.461,true);
  }
  function* hanben(t){
    const {B,rod}=linkArt.frame(t);
    // 28:09 左線側的藍白浪板屋、連排機箱。
    shed(t,543623,543646,-24.7,-11.12,-2.858,6.161,[.493,.649,.795],[.288,.378,.472],1,6.4);
    for(const s of [543634.75,543636.01,543637.41])linkLine.cabinet(t,s,-8.25,1.63,.98,[.26,.204,.167]);
    yield*green(t,0,543598,543683,-1,1.45,[.928,1.051,.72]);
    hanbenTowers(t);
    yield;
    hanbenStation(t);
    // 28:31.2 近站房短鋪板，板面在鋼軌頂之下，外股邊的小平車與綠帆布。
    for(const x of [-12.2,-8.2,-4.3,0]){
      B(544410.86,x,-.145,.899,.116,1.61,[.441,.341,.232],'nlCast');
      for(const d of [-1,1])B(544410.86,x+d*1.251,-.172,1.28,.122,1.622,old,'nlCast');
    }
    for(const s of [544431.55,544434.03,544436.51]){
      B(s,-12.16,.275,1.651,.181,2.405,old);
      for(const d of [-.727,.727])B(s+d,-12.16,-.035,1.319,.336,.346,black);
    }
    B(544431.4,-12.16,.439,1.662,.531,2.214,[.067,.571,.118],'nlFreight');
    B(544431.4,-12.16,.963,1.155,.169,1.85,[.042,.584,.094]);
    for(const [a,b,o,w] of [[544441.87,544457.29,-35.68,-22.03],[544459.54,544467.96,-34.9,-22.73]]){
      B((a+b)*.5,(o+w)*.5,-1,w-o,4.511,b-a,[.751,.703,.404],'nlTin',4);
      B((a+b)*.5,(o+w)*.5,3.51,w-o+.78,.252,b-a+.91,[.287,.439,.548]);
      B((a+b)*.5,w+.043,-.69,.146,3.192,3.467,soot);
    }
    shed(t,544484.07,544501.48,-28.62,-19.71,-.89,4.16,[.563,.586,.579],wine,1,6.97);
    shed(t,544503.76,544515.18,-28.64,-15.22,-.94,3.96,slab,[.392,.372,.353],1,7.77);
    // 月台尾海側暫放的短鋼軌。
    for(const x of [2.943,3.246,3.516])rod([544506,x,-.345],[544519,x,-.345],.112,[.174,.106,.062]);
    yield;
  }

  // 片中沿線山腳、軌邊窄帶、站前庭院的灌叢。避免把林冠尺寸的樹片插在月台或軌道上。
  function* hepingPlants(t){
    if(t.s[0]<537600||t.s[0]>544800)return;
    const sets={
      224:[
        [538070,538903,-7.831,2.16,3.41,4.81,1.13],[538093,539009,-6.638,1.71,2.284,2.97,1.28],
        [538789,539372,18.6,4.64,5.94,6.21,.79],[539534,539728,28.56,4.04,5.94,7.03,.91],
        [539714,540000,28.32,3.37,6.09,7.22,.67]
      ],
      225:[
        [540000,540553,28.32,3.37,6.09,7.22,.67],[540103,540452,-42.72,2.96,4.27,6.41,.89],
        [540413,540563,-28.73,3.64,6.65,6.95,.83],[540484,540603,-20.59,3.07,4.81,6.07,.914],
        [540569,540939,-14.57,2.64,5.02,5.79,.728],[540600,540976,-9.35,2.64,4.628,4.61,.69],
        [540913,541064,-19.16,3.48,4.97,5.87,.687],[541037,541433,-26.53,4.08,5.42,7.06,.861],
        [540525,541165,16.91,3.4,5.36,7.43,.763],[540740,541359,10.851,2.59,3.98,4.424,.719],
        [541161,541411,15.13,3.16,3.98,4.93,.849],[541376,541474,9.942,2.51,2.13,3.71,1.277]
      ],
      226:[
        [543619,543699,-7.75,1.48,1.212,2.29,1.31],[544135,544311,-27.486,3.63,5.07,5.66,.69],[544286,544379,-34.51,3.64,6.968,6.88,.78],
        [544271,544357,-31.19,3.62,5.91,6.92,.655],[544343,544378,-18.607,1.51,2.668,3.69,.986],
        [544373,544390,-20.17,1.79,1.743,3.27,1.056],[544410,544436,-20.08,2.04,3.72,3.045,.707],
        [544475,544488,-17.548,1.246,2.054,2.24,1.104],[544536,544658,-16.68,3.261,2.781,4.26,.951],
        [544095,544635,42.367,3.068,3.68,4.631,1.279]
      ],
      227:[
        [544801,545052,14.227,1.608,2.177,3.162,1.496],[545042,545538,10.141,1.688,2.271,3.049,1.417],
        [545054,545546,13.603,2.706,2.716,4.024,1.217],[545309,545521,-6.27,2.304,2.482,3.72,1.084],
        [545516,545546,-6.758,1.524,3.991,4.206,1.031]
      ]
    }[t.s[0]/2400];
    if(!sets)return;
    const {P}=linkArt.frame(t),R=rand217;
    let i=0;
    for(const [a,b,o,step,maxH,w,tone] of sets)for(let u=a;u<b;u+=step){
      const s=u+R(u)*step*.713,k=o+u,x=o+(R(k)-.5)*w*.46,h=maxH*(.52+.57*R(k+5));
      const p=P(s,x,(mtY(t,s,x)??-.65)-.165*h);
      if(t.TD&&t.TD(p[0],p[2])<1.85+w*.55)continue;
      if(s>=544286&&s<544297&&x> -31||s>543630&&s<543639||
        s>540732&&s<540741&&x>0||s>545532&&s<545546&&x<0)continue;
      const g=.765+.538*R(k+13),c=[tone*g,g*(tone>1.1?.781:1.026),g*(tone>1.1?.59:.803)];
      const q=gat('S',s),angle=Math.atan2(q.nz,q.nx)+.666+R(k+4)*.74;
      linkTerrain.leaf(p,angle,w,h,k,c);
      if(!mob||step>3)linkTerrain.leaf(p,angle+1.628,w*.912,h*.953,k+22,c);
      if(++i%74===0)yield;
    }
    if(t.s[0]===542400){
      const hedge=(s,x,h,w)=>{
        const p=P(s,x,-.67),q=gat('S',s),a=Math.atan2(q.nz,q.nx),seed=s+x;
        for(let i=0;i<5;i++)linkTerrain.leaf(p,a+i*.626,w,h,seed+i,[.93,1.37,.609]);
      };
      for(let j=0;j<11;j++)hedge(544352.97+j*2.622,-17.94,3.3+R(j),3.68);
      for(const [s,x,h,w] of [[544392,-16.4,1.3,1.7],[544396.58,-17.15,1.9,2.4],[544401.27,-17.662,1.3,2.7],
        [544403.722,-16.627,1.57,1.68],[544410.13,-17.629,4.04,3.74],[544413.13,-17.629,4.44,3.74],
        [544424.71,-19.85,5.563,3.877],[544429.75,-19.97,2.121,2.567],[544479.83,-17.376,1.83,2.57]])hedge(s,x,h,w);
    }
  }

  // 南澳左站場與洞口道碴堆。長軸沿側線，不動實際道床或軌跡。
  function ballastPile(t,s,o,len,r,h,base){
    const {P}=linkArt.frame(t),p=P(s,o,base),buf=bl('ballast',p[0],p[2]),n=mob?9:15;
    const ring=(i,top)=>{
      const a=(i%n)*2*Math.PI/n,u=rand217(s+i%n),v=top?.278+u*.137:.886+.107*u;
      return P(s+Math.cos(a)*len*v,o+Math.sin(a)*r*v,base+(top?h*(.82+.16*u):-.154));
    };
    const c=[1.24,1.25,1.187],top=P(s,o,base+h);
    for(let i=0;i<n;i++){
      const a=ring(i),b=ring(i+1),A=ring(i,true),B=ring(i+1,true);
      quad(buf,a,b,B,A,UV(0,Math.max(.54,len*.187),0,h*.6),[a[0]-p[0],2.2,a[2]-p[2]],c);
      quad(buf,A,B,top,top,UV(0,.71,0,.837),[0,1,0],c);
    }
    if(!mob)for(let j=0;j<12;j++){
      const u=rand217(s*2+j)*2*Math.PI;
      linkArt.rock(P(s+Math.cos(u)*len,o+Math.sin(u)*r,base+.017),.091,.096,s+j);
    }
  }
  function* nanaoSite(t){
    const {B,rod}=linkArt.frame(t);
    // 36:41.3 站外黃庫。靠線側與端面僅在高處開小窗。R2 及外側門架留在庫牆外。
    const body=[.879,.714,.387],s=560856.56,x=-23.963;
    B(s,x,-3.34,8.438,8.853,31.52,body,'nlTin',3.012);
    B(s,x,5.45,8.942,.246,32.56,old,'nlTin',3.61,true);
    B(s,-19.701,-1.957,.122,1.73,31.52,old,'nlCast');
    for(const o of [x-1.944,x+1.944]){
      B(s-15.798,o,3.318,1.364,1.201,.12,steel);
      B(s-15.879,o,3.4,1.185,1.034,.04,glass);
    }
    for(let i=0;i<7;i++){
      const z=560843.421+4.312*i;
      B(z,-19.697,3.56,.119,1.076,2.198,steel);
      B(z,-19.621,3.637,.053,.915,2.025,glass);
      B(z,-19.574,3.607,.052,.976,.063,body);
      B(z,-19.584,3.571,.181,.081,2.211,old);
    }
    yield;
    // 36:43.75 白色小貨車及後方的深綠貨斗。沒有補不可讀的字樣。
    const truck=560929.45,o=-22.631;
    B(truck,o,-1.612,4.332,1.007,8.146,[.518,.517,.477],'nlCast');
    B(truck,o,-.216,1.76,.304,4.689,soot);
    B(truck-1.442,o,-.16,1.891,1.773,1.669,sky);
    B(truck-2.294,o,.651,1.654,.736,.061,glass);
    B(truck-2.312,o,.158,1.244,.221,.067,soot);
    B(truck+.847,o,.071,1.947,1.678,3.113,[.138,.222,.16],'nlTin');
    for(const d of [-1,1]){
      B(truck-1.491,o+.948*d,.681,.049,.66,.981,glass);
      B(truck-2.312,o+.718*d,.191,.369,.198,.074,[.874,.851,.722]);
      for(const u of [-1.633,1.572])B(truck+u,o+.822*d,-.61,.298,.671,.656,black);
    }
    // 36:46.5～47.28 藍綠色履帶挖土機與高出站場的淺灰石碴。
    B(560992,-23.45,-3.567,9.11,2.937,42.36,[.476,.454,.41],'ballast',3);
    for(const [s,length,h] of [[560987.5,7.543,2.83],[560996.2,8.998,3.17],[561005.4,6.81,2.52]])
      ballastPile(t,s,-23.586,length,4.029,h,-.611);
    const z=560978.72,p=-22.246,blue=[.046,.538,.555];
    for(const d of [-1,1]){
      B(z,p+d*.811,-.605,.538,.413,3.186,black);
      B(z,p+d*1.092,-.553,.05,.274,2.635,old);
    }
    B(z,p,-.185,1.985,.435,2.836,steel);
    B(z+.255,p,.251,2.043,.952,2.214,blue);
    B(z-.361,p+.365,.261,1.159,1.902,1.466,soot);
    B(z-.394,p+.943,.628,.065,1.366,1.187,[.081,.15,.175]);
    B(z-.335,p+.998,.545,.054,1.489,.064,steel);
    B(z-1.113,p+.371,.582,.981,1.414,.077,[.091,.156,.166]);
    B(z-.361,p+.365,2.065,1.215,.129,1.533,blue);
    rod([z-.482,p-.616,.61],[z-2.082,p-.616,2.34],.284,blue);
    rod([z-2.062,p-.616,2.31],[z-3.67,p-.616,1.94],.266,blue);
    rod([z-3.66,p-.616,1.965],[z-3.127,p-.616,-.359],.257,blue);
    rod([z-1.894,p-.461,2.173],[z-3.63,p-.461,1.81],.116,steel);
    B(z-3.009,p-.615,-.588,.982,.521,.664,old);
    yield;
  }
  const castGray=[.491,.48,.419];
  function* build(t){
    if(brOn)return;
    if(t.s[0]===499200)yield*hualien(t);
    if(t.s[0]===504000)yield*beipu(t);
    if(t.s[0]>=501600&&t.s[0]<=506400)yield*beipuFields(t);
    if(t.s[0]===530400){
      yield*herenCut(t);
      yield*herenYard(t);
      yield*herenMill(t);
    }
    yield*hepingPlants(t);
    if(t.s[0]===542400)yield*hanben(t);
    if(t.s[0]===540000)yield*hepingFactory(t);
    if(t.s[0]===578400)yield*suao(t);
    if(t.s[0]===573600)yield*yongle(t);
    if(t.s[0]===556800){
      // 34:48.0 左側道碴堆在外股向正線匯入處。
      ballastPile(t,557480.19,-5.969,6.72,2.118,1.526,-.566);
    }
    if(t.s[0]===559200){
      yield*nanaoSite(t);
      yield*green(t,1,560886,561127,-1,.862,[.822,1.17,.59]);
    }
    if(t.s[0]===566400){
      ballastPile(t,568022.43,7.366,4.702,1.965,1.082,-.392);
      for(const side of [-1,1])yield*green(t,0,568102,568305,side,.928,[.874,1.116,.646]);
    }
    if(t.s[0]===568800){
      shed(t,569096,569117,24.53,31.4,-1.02,5.64,old,steel,1,5.4);
      lbox(t,'nlCast',569113,569169,18.63,28.52,-7.62,-.45,[.435,.435,.407]);
      const {B}=linkArt.frame(t);
      B(569153,24.82,-.79,2.37,2.11,4.25,[.108,.31,.204],'nlTin');
    }
  }
  return {build};
})();
