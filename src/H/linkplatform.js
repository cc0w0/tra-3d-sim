// 花蓮—蘇澳新，217 次 2026/10/29。月台邊取圖磚，雨棚分段按影片通過秒數內插。
// 每段為 [月台在圖磚中的次序，起點，終點，柱距，樣式]。兩側分開量，不鏡射。
const linkPlatforms=(()=>{
  const light=[.75,.74,.68],grey=[.45,.445,.41],ink=[.045,.048,.052];
  const plans={
    花蓮:[[0,500330,500605,10.5,'hall'],[1,500330,500605,10.5,'hall'],[2,500339,500502,10.5,'hall']],
    北埔:[[0,505031.3,505135.4,10.15,'round']],
    景美:[[0,511495,511576,7.6,'narrow']],
    新城:[[0,516747,516847,9.6,'rose'],[1,516747,516888,9.6,'rose'],[2,516769,516926,10,'rose']],
    崇德:[[0,521958,521993,8,'thin'],[0,522017,522102,9.8,'beam'],[1,522023,522102,9.8,'beam']],
    和仁:[[0,532183,532221,8.8,'ivory'],[1,532150,532223,8.8,'ivory']],
    和平:[[0,539923,540130,10.1,'brown'],[1,539923,540130,10.1,'brown']],
    漢本:[[0,544377,544449,8.7,'slate']],
    武塔:[[0,557339,557364,8.4,'blue'],[1,557339,557364,8.4,'blue']],
    南澳:[[0,561026,561102.8,9.4,'stone'],[1,561026,561102.8,9.4,'stone']],
    東澳:[[0,568839,568994,9.8,'ochre'],[1,568867,569048,9.8,'ochre']],
    永樂:[[0,574866,574912,8,'vault'],[1,574864,574918,8,'vault']],
    蘇澳新:[[0,579922,580000,10.8,'suao'],[0,580054,580095,10.8,'suao'],
           [1,579924,580000,10.8,'suao'],[1,580054,580096,10.8,'suao']]
  };
  // 簷底高度、厚度、邊緣比中心高多少、柱寬、柱距中心、簷面、柱身、柱腳。
  const spec={
    hall:[4.38,.46,.3,.72,2.42,[.28,.265,.24],[.37,.172,.125],[.078,.068,.062]],
    round:[4.21,.27,.44,.57,0,[.36,.37,.37],[.52,.53,.5],[.16,.18,.17]],
    narrow:[4.15,.158,.08,.337,1.37,[.24,.257,.245],[.91,.908,.858],[.146,.251,.157]],
    rose:[4.28,.36,.26,.46,1.58,[.62,.45,.37],[.8,.78,.7],[.51,.31,.21]],
    thin:[4.14,.16,.38,.34,0,[.72,.72,.68],light,light],
    beam:[4.55,.465,.045,.469,1.27,[1.464,1.431,1.395],[1.52,1.51,1.452],[1.28,1.277,1.26]],
    ivory:[4.03,.52,.02,.6,1.61,[.78,.74,.63],[.8,.76,.67],[.69,.66,.56]],
    brown:[4.3,.51,.07,.78,.92,[.44,.37,.3],[.285,.164,.13],[.19,.17,.14]],
    slate:[4.21,.4,.02,.52,0,[.28,.235,.21],[.13,.115,.112],[.17,.15,.15]],
    blue:[4.1,.42,.06,.55,0,[.576,.591,.617],[.72,.73,.71],[.16,.18,.21]],
    stone:[4.14,.46,.06,.518,1.26,[.583,.558,.509],[.871,.855,.811],[.48,.438,.334]],
    ochre:[4.2,.312,.16,.577,1.61,[.277,.262,.221],[.182,.178,.18],[.117,.116,.111]],
    vault:[4.01,.23,.61,.545,0,[.37,.388,.402],[.48,.45,.405],[.44,.425,.4]],
    suao:[4.2,.68,.018,.79,.7,[.52,.45,.375],[.25,.225,.22],[.15,.132,.114]]
  };
  const surface={花蓮:.36,北埔:.51,景美:.4,新城:.44,崇德:.52,和仁:.87,和平:.36,漢本:.5,武塔:.75,
                 南澳:.65,東澳:.81,永樂:.6,蘇澳新:.37};
  const has=t=>!brOn&&t.s[0]>=499200&&t.s[0]<580134&&t.can.some(c=>plans[LI.st[c.st].n]);
  // 和平、東澳的月台跨兩塊，不能用只在圖磚邊緣多找 60 m 的 ptN。
  function localS(t,p,at){
    let s=at;
    for(let i=0;i<4;i++){
      const q=gat('S',s);
      s+=(p[0]+t.o[0]-q.gx)*q.dx+(p[1]+t.o[1]-q.gz)*q.dz;
    }
    return s;
  }
  function deck(t){
    linkArt.init();
    const n=LI.st[t.can[0].st].n;
    // 和仁外側月台尾接近彎回的順行待避股。只內收靠側線的裝飾邊緣，
    // 位置按遊戲的現有路徑取樣，月台兩端 S 與乘降判定仍由原資料決定。
    if(n==='和仁'&&t.plat.length>1){
      const offset=sdOff('Tr|和仁');
      if(offset)for(const p of t.plat[1].p){
        const [s,x]=offS(t,p);
        if(s<532267||x<9.5)continue;
        const gap=nOff(s)-offset(T_of('N',s))-x;
        if(gap>=1.639)continue;
        const q=gat('S',s),d=Math.min(.405,1.639-gap);
        p[0]-=q.nx*d;p[1]-=q.nz*d;
      }
    }
    for(const p of t.plat){
      const tone=surface[n];
      polyTop('nlDeck',[p.p],PY+p.h,3.12,[tone,tone*.984,tone*.932],true);
      skirt('nlCast',p.p,GY-.1,p.h+PY,0,3.7,n==='東澳'||n==='南澳'||n==='武塔'?[.444,.432,.392]:[.20,.19,.165]);
    }
  }
  function setup(t,c,st){
    const n=st.n,id=t.can.filter(v=>v.st===c.st).indexOf(c);
    const profile=c.c.map(p=>[localS(t,p,st.s),p[4],p[5]]).sort((a,b)=>a[0]-b[0]);
    const canopy=s=>{
      let i=0;while(i<profile.length-2&&profile[i+1][0]<s)i++;
      const l=profile[i],r=profile[i+1],z=Math.min(1,Math.max(0,(s-l[0])/Math.max(.01,r[0]-l[0])));
      return [l[1]+z*(r[1]-l[1]),l[2]+z*(r[2]-l[2])];
    };
    // 原雨棚資料比月台短，而且轉彎處端點橫距會變。以 S 的法線去切實際
    // 月台多邊形，飾條、雨棚和投影都落在同一條邊，不沿用最後一個棚架的寬度。
    const poly=t.plat[id].p;
    const body=poly.map(p=>localS(t,p,st.s));
    const from=Math.min(...body),to=Math.max(...body),cache=new Map();
    const bounds=s=>{
      s=Math.max(from+.18,Math.min(to-.18,s));
      if(cache.has(s))return cache.get(s);
      const q=gat('S',s),x=q.gx-t.o[0],z=q.gz-t.o[1];
      let lo=Infinity,hi=-Infinity;
      let a=poly[poly.length-1],u=(a[0]-x)*q.dx+(a[1]-z)*q.dz;
      for(const b of poly){
        const v=(b[0]-x)*q.dx+(b[1]-z)*q.dz;
        if((u>=0)!==(v>=0)){
          const f=u/(u-v),o=(a[0]+f*(b[0]-a[0])-x)*q.nx+(a[1]+f*(b[1]-a[1])-z)*q.nz;
          lo=Math.min(lo,o);hi=Math.max(hi,o);
        }
        a=b;u=v;
      }
      const val=Number.isFinite(lo)&&hi-lo>1?[lo,hi]:canopy(s);
      cache.set(s,val);return val;
    };
    return {n,id,t,st,from,to,bounds,...linkArt.frame(t)};
  }
  function strip(ctx,a,b,left,right,h,c,m='col',depth=0){
    const {t,P}=ctx;
    for(let s=a;s<b-.001;s+=4){
      const e=Math.min(b,s+4),A=P(s,left(s),h),B=P(s,right(s),h),C=P(e,right(e),h),D=P(e,left(e),h);
      const q=gat('S',s),buf=bl(m,A[0],A[2]);
      quad(buf,A,B,C,D,UV(0,(right(s)-left(s))/2,0,(e-s)/2),[0,1,0],c);
      if(depth)for(const [p,r,g] of [[A,D,-1],[B,C,1]]){
        const down=u=>[u[0],u[1]-depth,u[2]];
        quad(buf,p,r,down(r),down(p),UV(0,(e-s)/2,0,depth/2),[q.nx*g,0,q.nz*g],linkArt.scale(c,.55));
      }
    }
  }
  function rim(ctx){
    const {t,n,id,from:a,to:b,bounds}=ctx;
    const hall=n==='花蓮',tall=n==='東澳'||n==='和仁',low=n==='北埔'||n==='景美';
    for(const i of [0,1]){
      const d=i===0?1:-1,edge=s=>bounds(s)[i],off=x=>s=>edge(s)+x*d;
      const band=(x,z,y,c,m,h)=>strip(ctx,a+.2,b-.2,off(i?z:x),off(i?x:z),PY+y,c,m,h);
      const c=hall?[.38,.28,.22]:tall?[.67,.65,.56]:low?[.27,.25,.225]:[.52,.49,.43];
      band(.012,.39,.012,c,'nlCast',.24);
      band(.385,.416,.017,[.12,.112,.101]);
      band(.43,.49,.018,[.29,.28,.246],'nlCast');
      const w=low?.76:.86;
      if(hall||n==='漢本'||tall||n==='南澳')band(.53,.77,.014,hall?[.34,.204,.11]:[.38,.348,.29],'nlTile');
      band(w,w+.105,.02,hall?[.5,.22,.04]:[.68,.396,.045]);
      if(n==='東澳'&&id===0&&i===1){
        // 40:35～40:42 左島深灰帶與矩形洩水蓋，依月台曲線取橫距。
        band(.65,1.03,.022,[.17,.158,.143],'nlCast');
        for(let s=a+4;s<b-.5;s+=9.58){
          const x=edge(s)-.508;
          ctx.B(s,x,PY+.027,.313,.016,.572,[.124,.123,.118]);
          if(!mob)for(let j=-2;j<=2;j++)ctx.B(s+j*.094,x,PY+.044,.259,.009,.031,grey);
        }
      }
      if((n==='武塔'||n==='南澳')&&i!==id){
        band(.578,.745,.023,[.176,.174,.16],'nlCast');
        if(!mob)for(const x of [.605,.655,.705])band(x,x+.017,.026,[.063,.057,.048]);
      }
      if(n==='和平'&&id===0&&i===1)
        strip(ctx,539921,539955,off(.17),off(.04),PY+.021,[.032,.27,.48]);
      if(hall)band(.11,.57,.016,[.34,.22,.166],'nlTile');
    }
  }
  // 下排相鄰站依 S 由小到大記錄。站名本身保持橫排，兩側的相鄰站隨觀看方向對調。
  function stationSign(ctx,s,o){
    const {B,t,n}=ctx,layout={
      '新城':['新城（太魯閣）','','景美','崇德'],
      '和仁':['和仁','Heren','崇德','和平'],
      '景美':['景美','','北埔','新城'],
      '北埔':['北埔','Beipu','',''],
      '南澳':['南澳',"Nan'ao",'武塔',"東澳"],
      '武塔':['武塔','Wuta','漢本','南澳'],
      '漢本':['漢本','Hanben','和平','武塔']
    }[n];
    const w=n==='新城'?2.47:1.91,h=1.026,x=n==='新城'?.122:.062;
    for(const d of [-1,1])B(s+(w*.5-.091)*d,o,PY,x*1.25,1.06,x*1.25,n==='新城'?light:ink);
    B(s,o,PY+1.036,.084,h,w,[.19,.187,.162]);
    linkArt.alongName(t,s,o,PY+1.036+h/2,w,h,n,(c,W,H,side)=>{
      c.fillStyle='#253139';c.fillRect(0,0,W,H);
      c.fillStyle='#e4e6df';c.fillRect(7,7,W-14,H-14);
      tx_(c,layout[0],W*.5,H*.273,H*(n==='新城'?.244:.297),'#17232a',760);
      if(layout[1])tx_(c,layout[1],W*.5,H*.51,H*.146,'#25313a',600);
      c.fillStyle='#32865a';c.fillRect(8,H*.618,W-16,H*.114);
      for(const d of [-1,1]){
        const label=layout[d<0?2:3];
        if(label)tx_(c,label,W*(.5+.315*d*side),H*.837,H*.139,'#303a34',700);
      }
    },.084);
  }
  function hung(ctx,s,o,y,w,h,text,type='dark'){
    const {B,rod,t}=ctx;
    const z=type==='arrow'?'#e8b827':'#212e39',ink=type==='arrow'?'#20201b':'#f4f2e8';
    B(s,o,y-h*.5,w+.021,h+.02,.102,[.093,.106,.109]);
    if(type!=='wall')for(const d of [-1,1])
      rod([s,o+d*w*.31,y+h*.5],[s,o+d*w*.31,4.17],.033,grey);
    observedPanel(t,s,o,y,w,h,'nlSign'+type+text,(c,W,H)=>{
      c.fillStyle=z;c.fillRect(0,0,W,H);
      if(h>w){
        [...text].forEach((ch,i)=>tx_(c,ch,W*.5,H*(i+.5)/text.length,W*.73,ink,660));
      }else tx_(c,text,W*.5,H*.528,Math.min(H*.654,W*1.33/text.length),ink,700);
    },false);
  }
  function sign(ctx,s,o,kind,word){
    const {t,B,rod,n}=ctx;
    // 只重畫實見的站名；小字、廣告、未辨識方向資訊不補字。
    if(kind==='post'&&['北埔','景美','新城','和仁','南澳','武塔','漢本'].includes(n)){
      stationSign(ctx,s,o);return;
    }
    if(kind==='post'){
      const w=1.74,edge=[.14,.13,.12];
      for(const d of [-1,1]){
        B(s+d*(w/2-.04),o,PY,.068,1.89,.08,edge);
        rod([s+d*.846,o,PY+1.848],[s,o,PY+2.071],.062,edge);
      }
      B(s,o,PY+1.02,.08,.844,w,edge);
      linkArt.alongName(t,s,o,PY+1.56,w,1.08,n+':'+(word||''),(c,W,H,side)=>{
        c.clearRect(0,0,W,H);
        c.beginPath();c.moveTo(0,H);c.lineTo(0,H*.22);c.lineTo(W*.5,0);c.lineTo(W,H*.22);c.lineTo(W,H);c.closePath();
        c.fillStyle='#e5e5dc';c.fill();c.strokeStyle='#403831';c.lineWidth=13;c.stroke();
        c.fillStyle='#3c9564';c.fillRect(7,H*.64,W-14,H*.105);
        if(n==='和平'){
          tx_(c,'和仁',W*(.5-.316*side),H*.854,H*.116,'#292927',700);
          tx_(c,'漢本',W*(.5+.316*side),H*.854,H*.116,'#292927',700);
        }
        if(n==='蘇澳新'){
          c.fillRect(W*.474,H*.557,W*.053,H*.14);c.fillRect(W*.5,H*.544,-side*W*.464,H*.067);
          tx_(c,'新馬',W*(.5+.325*side),H*.835,H*.109,'#272928',700);
          tx_(c,'永樂',W*(.5-.325*side),H*.835,H*.109,'#272928',700);
          tx_(c,'蘇澳',W*(.5-.338*side),H*.462,H*.098,'#272928',700);
        }
        tx_(c,n,W*.5,H*(n==='蘇澳新'?.269:word?.334:.393),H*(n==='蘇澳新'?.217:.259),'#1d2227',800);
        if(word)tx_(c,word,W*.5,n==='蘇澳新'?H*.453:H*.55,H*.112,'#262c2a',600);
      },.08);
    }else if(kind==='end'&&n==='漢本'){
      // 28:24.8、28:32.7 兩端是米黃色的低橫桿，和紅字警示牌分開處理。
      for(const d of [-1,1])rod([s,o+d*.956,PY],[s,o+d*.956,PY+1.091],.053,grey);
      for(const y of [.11,.536,1.064])rod([s,o-.94,PY+y],[s,o+.94,PY+y],.051,grey);
      observedPanel(t,s-.025,o,PY+.793,1.866,.458,'hanbenEnd',(c,w,h)=>{
        c.fillStyle='#e8dbb5';c.fillRect(0,0,w,h);
        [...'禁止通行'].forEach((v,i)=>tx_(c,v,w*(.178+i*.217),h*.516,h*.496,'#554b36',600));
      });
    }else if(kind==='end'){
      for(const g of [-.77,.77])rod([s,o+g,PY],[s,o+g,PY+1.22],.065,grey);
      observedPanel(t,s-.075,o,PY+.71,1.64,.55,n==='花蓮'?'hlEnd':'linkEnd',(c,w,h)=>{
        c.fillStyle='#e5e3d7';c.fillRect(0,0,w,h);c.strokeStyle='#892d26';c.lineWidth=5;c.strokeRect(2,2,w-4,h-4);
        tx_(c,'禁止通行',w/2,h*(n==='花蓮'?.352:.52),h*(n==='花蓮'?.43:.48),'#942821',700);
        if(n==='花蓮')tx_(c,'No Entry',w/2,h*.744,h*.244,'#942821',640);
      });
    }
  }
  function foot(ctx,a,b,left,right,y){
    linkArt.shade(ctx.t,a,b,s=>Math.max(left,ctx.bounds(s)[0]+.045),
      s=>Math.min(right,ctx.bounds(s)[1]-.045),y,true);
  }
  function seat(ctx,s,o,type){
    const {B,rod}=ctx;
    const stone=type==='stone',color=type==='color',d=o<0?-1:1;
    const frame=[.11,.112,.104];
    for(const u of [-.71,.71]){
      B(s+u,o,PY,.4,.39,.12,stone?grey:frame);
      B(s+u,o,PY,.53,.052,.22,stone?grey:frame);
    }
    if(stone){B(s,o,PY+.37,.52,.13,2.22,[.53,.52,.47],'nlCast');return}
    B(s,o,PY+.31,.24,.10,2.33,frame);
    const colors=[[.49,.47,.17],[.18,.39,.33],[.49,.16,.155],[.41,.47,.5]];
    for(let i=0;i<4;i++){
      const x=s+(i-1.5)*.57,c=color?colors[i]:[.2,.222,.22];
      B(x,o,PY+.41,.48,.065,.52,c);
      B(x,o+.234*d,PY+.464,.063,.383,.52,c);
      if(!mob)for(let j=0;j<3;j++)B(x,o+.195*d,PY+.529+j*.101,.02,.013,.42,linkArt.scale(c,.48));
    }
    for(const u of [-1.14,0,1.14])rod([s+u,o-.22*d,PY+.62],[s+u,o+.19*d,PY+.62],.043,frame);
  }
  function lamp(ctx,s,o,style){
    const {pole,rod,B}=ctx;
    const c=style==='red'?[.32,.17,.103]:grey;
    stationRoof.lamp(ctx.t,ctx.P(s,o,0),PY+4.655,.94,dy=>{
      const y=PY+4.35+dy;
      B(s,o,PY,.42,.38,.42,ctx.n==='北埔'?[.956,.534,.047]:[.35,.324,.282],'nlCast');
      pole(s,o,PY+.35,y,.047,c,'col',7);
      if(style==='cap'){
        pole(s,o,y,y+.22,.135,[.66,.64,.54],'lampn');
        pole(s,o,y+.22,y+.305,.24,ink);
      }else for(const d of [-1,1]){
        rod([s,o,y-.18],[s+.32*d,o,y+.19],.055,c);
        rod([s+.32*d,o,y+.19],[s+.76*d,o,y+.27],.05,c);
        B(s+d*.8,o,y+.23,.21,.094,.48,[.17,.17,.155]);
        B(s+d*.8,o,y+.201,.166,.03,.37,[.68,.68,.6],'lampn');
      }
    });
  }
  function column(ctx,s,o,y,kind,dim,span){
    const {t,B,pole,rod,n,P}=ctx,[,,,w,,face,post,base]=dim;
    const round=['round','vault','ivory'].includes(kind)||kind==='ochre'&&ctx.id===1;
    const til=['hall','rose','ivory','brown','stone','slate','suao'].includes(kind);
    const p=(bottom,top,width,c,m)=>{
      if(round)pole(s,o,bottom,top,width/2,c,m,mob?8:14);
      else B(s,o,bottom,width,top-bottom,width,c,m,til?1.96:4);
    };
    const split=PY+(kind==='hall'?.41:kind==='rose'?1.4:kind==='blue'?1.55:kind==='stone'?1.648:.99);
    p(PY,split,w+.012,base,til?'nlTile':'nlCast');
    p(split,y,w,post,til?'nlTile':'nlCast');
    p(PY,PY+.1,w+.12,linkArt.scale(base,.75),'col');
    if(kind==='stone')p(PY+1.164,split,w+.019,[.286,.291,.264],'nlTile');
    if(kind==='round'){
      p(PY+.44,PY+1.28,w+.022,[.686,.681,.659],'nlCast');
      p(PY+1.28,PY+2.27,w+.02,[.191,.195,.191],'nlCast');
    }
    if(kind!=='vault'){
      B(s,o,y-.25,w+.2,.25,w+.18,linkArt.scale(post,.93),'nlCast',4,true);
      if(['beam','rose','thin'].includes(kind)){
        for(const d of [-1,1])rod([s,o+d*w*.28,y-.68],[s,o+d*Math.min(1.14,span*.22,kind==='rose'?span*.5-1.82:1.14),y-.13],.21,post);
      }
    }
    if(!mob){
      B(s,o-w/2+.03,PY+.20,.037,y-PY-.29,.05,linkArt.scale(base,.5));
      foot(ctx,s-.78,s+.78,o-.74,o+.74,PY+.025);
    }
  }
  // 武塔、南澳、東澳近照可見柱上監視器、支架與沿底梁的電線。
  function camera(ctx,s,x,d,w,y){
    const {B,rod}=ctx,side=x+d*(w/2+.058),h=y-.519;
    const color=[.207,.216,.201];
    rod([s,x,h-.112],[s-.12,side+d*.122,h-.112],.049,color);
    rod([s-.12,side+d*.12,h-.122],[s-.18,side+d*.12,h+.055],.041,color);
    rod([s-.037,side+d*.115,h+.064],[s-.329,side+d*.132,h-.013],.132,light);
    rod([s-.327,side+d*.132,h-.013],[s-.354,side+d*.132,h-.022],.103,ink);
    rod([s-.144,side,h-.045],[s-.12,side,y-.204],.031,ink);
    rod([s-.12,side,y-.204],[s,side,y-.164],.031,ink);
    B(s-.028,side,h-.063,.097,.17,.116,color);
  }
  function* roof(ctx,[index,a,b,step,kind]){
    const {t,n,id,bounds,P,B,rod,face}=ctx;
    if(id!==index)return;
    const spec0=spec[kind],[height,th,rise,w,twin,fascia]=spec0;
    const arch=kind==='vault',rib=kind==='suao'||kind==='blue'||kind==='rose'||kind==='ivory';
    const ceil=kind==='ochre'?[.996,.786,.441]:kind==='slate'?[.49,.41,.32]:
      kind==='blue'||kind==='stone'?[.92,.891,.81]:[.645,.625,.57];
    const section=s=>{
      let [lo,hi]=bounds(s);lo+=.115;hi-=.115;
      if(kind==='narrow'){lo+=1.65;hi-=1.50}
      if(kind==='vault'){if(id)hi=Math.min(hi,lo+6.55);else lo=hi-5.63}
      const mid=(lo+hi)/2;
      return {lo,hi,mid,width:hi-lo};
    };
    const left=s=>section(s).lo,right=s=>section(s).hi;
    const cells=Math.max(2,Math.round((b-a-2.6)/step)+1);
    const pitch=(b-a-2.6)/(cells-1),cross=arch?6:2;
    const y=(u,slot)=>height+rise*(arch?Math.sin(Math.PI*u):Math.abs(2*u-1))+
      (arch&&!id?(slot%2)*.11:0);
    linkArt.shade(t,a-1.8,b+1.8,s=>left(s)-.065,s=>right(s)+.065,PY+.024);
    for(let j=0;j<cells;j++){
      const s=a+1.3+j*pitch,A=j===0?a:s-pitch*.5,C=j===cells-1?b:s+pitch*.5;
      const e=section(s),r0=section(A),r1=section(C);
      const raised=kind==='stone'&&(j===4||j===5);
      const stepUp=v=>raised?.423:arch&&id?(C-v)/(C-A)*1.066:0;
      const cs=(v,r,k,extra=0)=>[v,r.lo+r.width*k/cross,y(k/cross,j)+stepUp(v)+extra];
      const tangent=gat('S',s);
      for(let k=0;k<cross;k++){
        for(const [up,normal,mat,c] of [[0,-1,'nlCeil',ceil],[th,1,'nlCast',grey]])
          face(mat,cs(A,r0,k,up),cs(A,r0,k+1,up),cs(C,r1,k+1,up),cs(C,r1,k,up),[0,normal,0],c,e.width/(cross*3),(C-A)/3);
        for(const [v,r,d] of [[A,r0,-1],[C,r1,1]]){
          if(!arch&&v!==a&&v!==b&&!(raised&&(j===4&&v===A||j===5&&v===C)))continue;
          face(rib?'nlTile':'nlCast',cs(v,r,k),cs(v,r,k+1),cs(v,r,k+1,th+.05),cs(v,r,k,th+.05),
            [d*tangent.dx,0,d*tangent.dz],fascia,r.width/(cross*2),th/2);
        }
      }
      for(const side of [-1,1]){
        const k=side<0?0:cross;
        face(rib?'nlTile':'nlCast',cs(A,r0,k,-.065),cs(C,r1,k,-.065),cs(C,r1,k,th+.04),cs(A,r0,k,th+.04),
          [side*tangent.nx,0,side*tangent.nz],fascia,(C-A)/1.92,(th+.105)/1.92);
        rod(cs(A,r0,k,-.067),cs(C,r1,k,-.067),.07,linkArt.scale(fascia,.5));
        rod(cs(A,r0,k,th+.064),cs(C,r1,k,th+.064),.07,linkArt.scale(fascia,.79));
        if(rib&&!mob)for(let l=1;l<=3;l++)rod(cs(A,r0,k,th*l/4),cs(C,r1,k,th*l/4),.027,linkArt.scale(fascia,.72));
      }
      const wide=twin&&e.width>4.55&&(kind!=='narrow'||s>511541);
      const colOffset=kind==='stone'&&(j===2||j===3)?.941:twin;
      const os=kind==='round'?[3.55-e.mid,5.316-e.mid]:wide?[-colOffset,colOffset]:[0];
      if(arch&&id){
        // 永樂 43:34.2，較高的拱簷朝來車，後緣降至下一榀的窗台。
        const normal=[-tangent.dx,0,-tangent.dz];
        for(let k=0;k<cross;k++){
          const y0=-stepUp(A)+.19,shade=[.13,.195,.243];
          face('nlGlass',cs(A,r0,k,y0),cs(A,r0,k+1,y0),cs(A,r0,k+1),cs(A,r0,k),normal,shade);
          rod(cs(A,r0,k,y0),cs(A,r0,k+1,y0),.096,ink);
        }
        for(let k=0;k<=cross;k++)rod(cs(A,r0,k,-stepUp(A)),cs(A,r0,k),.103,[.189,.206,.212]);
      }
      for(const offset of os){
        // 南澳方間與圓柱另建，避免穿過電梯門。東澳車序牌固定在靠軌的柱側。
        if(raised)continue;
        const inner=offset*(id?1:-1)<0;
        const x=kind==='ochre'&&inner?(id?8.453:-3.964):e.mid+offset;
        const Y=y((x-e.lo)/e.width,j)+stepUp(s);
        if(kind==='round'){
          if(s<505060||s>505071){
            column(ctx,s+.14,x,Y,kind,spec0,e.width);
            if(Math.abs(s-505103.65)<.2&&offset<0){
              pillarName(ctx,s+.14,x,w,5.316);
              linkLine.number(t,s+.06,x,PY+1.874,'74/30');
            }
          }
          continue;
        }
        // 09:51～53 靠除梯口的柱列在牆外，柱身不可落入電梯內。
        if(kind==='rose'&&id===1&&((s>516796&&s<516803&&offset<0)||(s>=516828&&s<516844)))continue;
        column(ctx,s,x,Y,kind,spec0,e.width);
        const power=kind==='blue'&&(j===cells-1||!id&&j===cells-2)||
          kind==='stone'&&inner&&(j===0||j===2)||kind==='ochre'&&inner&&(!id&&j===9||id&&j===6);
        if(power)camera(ctx,s,x,id?-1:1,w,Y);
        if((kind==='blue'||kind==='stone'&&inner||kind==='ochre'&&inner)&&!mob){
          const o=x+(id?-1:1)*(w*.5+.063);
          rod([A,o,height-.217],[C,o,height-.217],.037,ink);
        }
        if(kind==='rose'&&id===0&&s>516823&&s<516831)linkXincheng.xinchengPillars(ctx,s,x);
        if(kind==='beam'&&id===0&&offset>0&&s>522086&&s<522097)linkXincheng.camera(ctx,s,x);
        let other=wide?e.mid-offset:x;
        if(kind==='rose'&&id===1&&s>516796&&s<516803)other=x;
        // 和平梯口後的方間包住另一根柱。外側貼牆，內側仍貼柱。
        if(kind==='brown'&&s>540055.5&&s<540072.1)other=id?10.766-w*.5:-6.658+w*.5;
        // 永樂站房直接貼著外側。這一柱只有面向股道的一側可供乘客看見。
        if(kind==='vault'&&id&&s>574865&&s<574895)other=null;
        if(kind==='suao'&&!id&&(!wide||inner)&&Math.abs(s-580064.9)<1)
          linkHalls.suaoColumn(t,s,(x+other)*.5,w+Math.abs(x-other)+.032);
        if(kind==='hall'){
          if((j%3===1||j===cells-1)&&(!wide||offset*(id?1:-1)<0)&&
             (id||s<500568||s>500596))pillarName(ctx,s,x,w,other);
          continue;
        }
        if((n==='南澳'||n==='永樂'||n==='崇德'||n==='東澳'||n==='和平'||n==='新城'||n==='武塔')&&
           (n==='武塔'?j===cells-1||!id&&j===cells-2:n==='南澳'?j===6:n==='東澳'?j===6||j===12:j%3===1)&&
           (!wide||inner))
          pillarName(ctx,s,x,w,other);
      }
      if(!arch){
        const hh=kind==='beam'?.31:.19;
        B(s,e.mid,height+stepUp(s)-hh,e.width-.15,hh+.07,.32,ceil,'nlCast',3,true);
        if(kind==='beam')for(const g of [-1,0,1])
          B((A+C)/2,e.mid+g*e.width*.245,height-.18,.487,th+.51,C-A,[1.37,1.38,1.32],'nlCast',3,true);
      }
      // 依簷底接線，燈殼與管分開，使用既有的日夜亮度控制。
      for(const d of e.width>5?[-1,1]:[1]){
        const u=.5+d*.305,oy=y(u,j)-.13;
        const point=v=>{const r=section(v);return r.lo+r.width*u};
        rod([A,point(A),oy+.055+stepUp(A)],[C,point(C),oy+.055+stepUp(C)],.042,[.14,.13,.115]);
        const v=A+(C-A)*.27;
        B(v,point(v),oy+stepUp(v),.19,.075,1.51,[.18,.17,.15]);
        B(v,point(v),oy+stepUp(v)-.026,.133,.033,1.37,[.72,.70,.59],'lampn',1,true);
      }
      if(j%4===3)yield;
    }
  }
  // 地下道出入口。以平台上緣為零，近端留開口，外側的牆、扶手和踏步各自有厚度。
  function stairwell(ctx,a,b,o,w,color,glass=false){
    const {B,rod,t}=ctx,d=b-a,x=(a+b)/2;
    B(x,o,PY+.023,w,.02,d,[.038,.042,.044]);
    for(let i=0;i<6;i++)B(a+.16+i*.33,o,PY+.048,w-.19,.012,.057,linkArt.scale(grey,1-.134*i));
    for(const side of [-1,1]){
      const pos=o+w*.5*side;
      B(x,pos,PY,.17,glass?.28:.96,d,color,'nlTile');
      if(glass)B(x,pos,PY+.28,.044,.73,d,[.155,.31,.27],'col');
      B(x,pos,PY+.99,.19,.09,d+.06,light,'nlCast');
      rod([a,pos-side*.085,PY+1.15],[b,pos-side*.085,PY+1.15],.048,grey);
      for(let v=a+.1;v<b;v+=1.4)B(v,pos,PY,.06,1.15,.054,[.25,.26,.25]);
    }
    B(b,o,PY,w+.16,1.06,.18,color,'nlTile');
    foot(ctx,a-.65,b+.7,o-w*.64,o+w*.64,PY+.063);
  }
  function lift(ctx,s,o,depth,width,height,paint,glass=false){
    const {B,rod,t}=ctx;
    const h=height-PY;
    B(s,o,PY,width,h,depth,paint,glass?'col':'nlTile');
    B(s,o,height,width+.21,.22,depth+.21,[.49,.48,.446],'nlCast',3,true);
    for(const d of [-1,1]){
      const z=s+d*(depth*.5+.018);
      B(z,o,PY,1.74,2.44,.065,[.135,.14,.144]);
      for(const x of [-.37,.37])B(z+d*.042,o+x,PY,.72,2.23,.055,[.296,.315,.31],'nlTin');
      B(z+d*.052,o+.99,PY+.83,.11,.32,.07,ink);
      B(z+d*.087,o+.99,PY+1.05,.054,.047,.016,[.6,.57,.51]);
      if(glass){
        B(s,o+d*width*.5,PY+.6,.035,h-.7,depth-.11,[.072,.126,.137]);
        for(const x of [-.5,-.25,0,.25,.5])B(s+x*depth,o+d*(width*.5+.061),PY,.088,h,.09,light);
        for(const y of [PY+.55,PY+2.25,height-.12])B(s,o+d*(width*.5+.06),y,.1,.092,depth,light);
      }
    }
    foot(ctx,s-depth/2-1,s+depth/2+1,o-width/2-1,o+width/2+1,PY+.024);
  }
  function room(ctx,a,b,o,w,h,c,kind){
    const {t,B,P,rod}=ctx,s=(a+b)/2,f=o<0?1:-1,x=o+f*w/2;
    lbox(t,kind==='tin'?'nlTin':'nlTile',a,b,o-w/2,o+w/2,PY,h,c,kind==='tin'?3:2);
    lbox(t,'col',a,b,x-.06,x+.06,PY,PY+.29,linkArt.scale(c,.44));
    const length=b-a;
    for(let i=0;i<(kind==='tin'?2:Math.floor(length/4));i++){
      const z=kind==='tin'?a+5.412+i*10.23:a+2.03+i*4;
      if(kind==='tin'){
        B(z,x+f*.02,PY+1.14,.088,.58,.95,[.068,.083,.078]);
        for(let j=-3;j<=3;j++)B(z+j*.148,x+f*.095,PY+1.13,.034,.615,.026,[.69,.67,.55]);
        for(const y of [1.13,1.44,1.72])B(z,x+f*.098,PY+y,.04,.033,1.01,[.7,.67,.53]);
      }else if(kind==='room'&&i%3===0){
        B(z,x+f*.024,PY,.096,2.22,1.18,[.132,.13,.13]);
        B(z,x+f*.08,PY+.81,.035,1.1,.86,[.061,.088,.087]);
        B(z,x+f*.25,PY+2.23,.59,.126,1.47,linkArt.scale(c,.68),'nlCast',3,true);
      }else{
        B(z,x+f*.068,PY+.97,.16,1.12,2.95,ink);
        for(let j=0;j<11;j++)B(z,x+f*.167,PY+1+j*.095,.055,.093,2.88,[.23,.245,.24]);
        if(kind==='room'&&i%3===1){
          B(z,x+f*.34,PY+.68,.43,.79,.96,light);
          B(z,x+f*.565,PY+.772,.075,.58,.65,[.105,.11,.125]);
          for(let u=-3;u<=3;u++)B(z+u*.083,x+f*.605,PY+.768,.02,.61,.019,[.38,.38,.38]);
        }
      }
    }
    const door=kind==='tin'?o-1.87:o+f*.19;
    B(a-.02,door,PY,1,2.12,.085,[.137,.155,.16]);
    B(a-.08,door,PY+1.05,.78,.76,.04,[.073,.092,.096]);
    B(a-.12,door-.34,PY+1.06,.05,.13,.05,light);
    if(kind==='tin'){
      for(const pos of [o-.357,o+1.288]){
        B(a-.032,pos,PY+1.035,1.062,.789,.076,[.05,.047,.043]);
        for(let j=-3;j<=3;j++)B(a-.097,pos+j*.162,PY+1.026,.029,.786,.041,light);
        for(const y of [1.025,1.143,1.71,1.813])B(a-.115,pos,PY+y,1.073,.031,.038,light);
      }
    }
    rod([a,x+f*.12,h-.19],[b,x+f*.12,h-.19],.06,[.12,.12,.11]);
    foot(ctx,a-.9,b+.8,o-w/2-.95,o+w/2+.95,PY+.023);
  }
  // 可辨識但不影響列車停點的附加牌，僅用現有繪圖函式。時間可回查放大圖。
  const visible={
    北埔:{
      arms:[[505012.3,3.78,2.623,4.928]],
      boards:[['04:17.98',2.623,'10','橫架',505012.3]]
    },
    新城:{
      boards:[['09:55.7',-4.3,'4','桿',516922.6],['09:56.7',-4.81,'3','橫架',516942.9],
        ['09:57',-4.69,'2','桿',516963.2]],
      stops:[['09:56.7',-6.45,'8/10','桿',516942.9],['09:56.7',-3.23,'8/10','桿',516942.9]]
    },
    和仁:{
      boards:[['22:01.5',-3.84,'15','桿',532068],['22:12.5',9.41,'6','橫架',532257.7],
        ['22:16.2',8.92,'2','橫架',532320.7]],
      stops:[['22:12.5',7.88,'4','桿',532257.7],['22:12.5',10.94,'4','桿',532257.7],
        ['22:13',-3.31,'4','桿',532267],['22:16.2',10.46,'','桿',532320.7]]
    },
    和平:{
      arms:[[539902.6,-4.91,-5.28,-4.54]],
      boards:[['26:21.1',-5.28,'14','橫架',539902.6],['26:21.1',-4.54,'14','橫架',539902.6],
        ['26:25.1',-4.15,'8','柱',540018.4],['26:26',-4.15,'7','柱',540038.7],['26:27.1',-4.15,'5','柱',540079.3]],
      stops:[['26:29.4',8.81,'','桿',540140.2]]
    },
    東澳:{
      boards:[['40:38.18',-5.94,'9','橫架',568838.09],['40:38.18',-5.2,'9','橫架',568838.09],
        ['40:39.68',-3.62,'7','柱',568878.33],['40:39.68',8.13,'7','柱',568878.18],
        ['40:40.18',-3.62,'6','柱',568897.38],['40:41.4',8.13,'4','柱',568947.56]]
    }
  };
  function extraBoards(t){
    for(const [n,row] of Object.entries(visible))yardSigns217(t,n,row);
  }
  // 柱上小牌也沿著軌道排。並排雙柱要貼在兩根柱子的外側，
  // 否則從對側列車望去，前面那根柱子正好把字遮住。
  function pillarName(ctx,s,o,w,other=o){
    const {n,t}=ctx,en=n==='花蓮'?'Hualien':n==='北埔'?'Beipu':'';
    const width=en?.534:Math.min(.614,Math.max(.418,w-.039));
    const one=other===null;
    linkArt.alongName(t,s,one?o:(o+other)*.5,PY+1.427,width,en?.467:.316,(one?'wall':'column')+n,(c,W,H)=>{
      c.fillStyle='#3f3b35';c.fillRect(0,0,W,H);
      c.fillStyle='#e5e4dc';c.fillRect(3,3,W-6,H-6);
      tx_(c,n,W*.5,en?H*.373:H*.515,en?H*.428:Math.min(W*.404,H*.632),n==='南澳'?'#10517e':'#252627',720);
      if(en)tx_(c,en,W*.5,H*.754,H*.22,'#28282a',590);
    },w+.031+(one?0:Math.abs(o-other)),one?-1:0);
  }
  // 花蓮 00:00～00:57。舊行車種別與門側保留，鐵皮屋仍位於目前的島式月台。
  function hualienEnd(ctx){
    const {B,rod,t}=ctx;
    room(ctx,500570,500592,-7.04,6.13,4.327,[.394,.407,.422],'tin');
    const tile=[.409,.189,.14];
    for(const x of [-10.34,-3.73]){
      B(500569.64,x,PY,.812,3.511,.82,tile,'nlTile');
      B(500569.64,x,PY,.906,.486,.925,[.065,.056,.05]);
      B(500569.64,x,4.191,.97,.241,.98,tile,'nlTile');
      for(const v of [-.313,.313])B(500569.64,x+v,PY+.494,.019,2.613,.841,[.17,.081,.066]);
    }
    // 靠軌的柱面有尖頂空牌及簷下監視器。
    observedPanel(t,500569.318,-3.732,PY+1.337,.387,.875,'hlBlank',(c,W,H)=>{
      c.beginPath();c.moveTo(3,H-3);c.lineTo(3,H*.146);c.lineTo(W*.5,4);
      c.lineTo(W-3,H*.146);c.lineTo(W-3,H-3);c.closePath();
      c.fillStyle='#e7e5df';c.fill();c.strokeStyle='#593930';c.lineWidth=5;c.stroke();
    },false);
    B(500569.042,-3.361,4.01,.089,.431,.106,grey);
    rod([500568.926,-3.28,3.961],[500569.372,-3.396,4.072],.143,light);
    B(500568.879,-3.261,3.903,.124,.105,.055,ink);
    for(const x of [-4.076,-3.556])rod([500605,x,PY],[500605,x,4.97],.05,ink);
    for(let y=PY+.21;y<4.8;y+=.33)rod([500605,-4.076,y],[500605,-3.556,y],.042,ink);
    for(const x of [-9.247,-7.153]){
      B(500605.59,x,PY,.182,1.264,.065,[.247,.07,.052]);
      observedPanel(t,500605.65,x,PY+.644,.189,1.236,'hlStop',(c,W,H)=>{
        c.fillStyle='#763528';c.fillRect(0,0,W,H);
        [...'嚴禁通行'].forEach((word,i)=>tx_(c,word,W*.5,H*(.21+i*.2),W*.8,'#ece3cd',660));
      },false);
    }
    // 雨棚的端梁和排水槽延伸到末柱，保留門側淨空。
    for(const x of [-11.83,-2.616]){
      rod([500557,x,4.463],[500604.93,x,4.463],.109,[.202,.186,.156]);
      B(500604.255,x,4.408,.314,.176,.501,grey);
    }
  }
  // 北埔 04:19～04:22。灰屋位於既有車序 8 和 7 之間，門面朝本車股。
  function beipuRoom(ctx){
    const {B,rod,face,t}=ctx,a=505062.18,b=505072.533,o=2.616;
    lbox(t,'nlStone',a,b,o,5.613,PY,4.188,[1.04,1.022,1.023],6.394);
    lbox(t,'col',a,b,o-.017,o+.025,2.566,2.59,[.259,.251,.232]);
    lbox(t,'nlCast',a-.48,b+.58,o-.28,5.868,4.007,4.238,[.664,.654,.622]);
    const q=gat('S',a),normal=[-q.nx,0,-q.nz],stripe=[.158,.161,.154];
    const mark=(x,y,u,v,w,z,r,k)=>face('col',[x,o-.046,y],[u,o-.046,v],[w,o-.046,z],[r,o-.046,k],normal,stripe);
    // 粗灰斜線和門上方的大「1」。只做影片見到的這一面。
    mark(a,3.244,a,3.649,a+2.281,3.649,a+2.198,3.244);
    mark(a+1.865,3.24,a+2.281,3.648,a+5.66,1.29,a+5.079,1.29);
    mark(a+5.075,1.29,a+5.662,1.29,505068.871,1.862,505068.87,2.173);
    mark(505071.325,2.573,505071.919,2.573,b,3.128,b,3.528);
    mark(505069.334,2.553,505069.961,2.553,505069.961,3.847,505069.334,3.847);
    mark(505069.929,3.324,505071.003,2.883,505071.003,3.334,505069.929,3.847);
    B(505070.168,o-.043,PY+.154,.09,1.547,3.374,[.212,.213,.215]);
    for(const d of [-1,1]){
      B(505070.168+d*.821,o-.126,PY+.18,.06,1.497,1.63,[.453,.454,.442]);
      B(505070.168+d*.07,o-.178,PY+.907,.053,.05,.117,ink);
    }
    B(505070.636,o-.167,PY+1.33,.038,.158,.236,[.895,.612,.051]);
    B(a-.012,4.11,PY+.07,1.184,2.269,.134,[.362,.37,.364]);
    B(a-.091,4.475,2.115,.047,.112,.058,ink);
    rod([a-.165,5.39,PY],[a-.165,5.39,4.12],.127,grey);
    foot(ctx,a-.81,b+.842,2.242,5.97,PY+.036);
    for(const [s,y,h,color] of [[505052.9,2.841,.744,[.026,.05,.12]],[505073.2,3.055,.178,[.405,.041,.033]]]){
      B(s-.192,3.55,y-h*.5,.528,h,.061,color);
      B(s-.164,3.55,y-h*.5-.022,.548,.033,.103,grey);
    }
  }
  function herenWalls(ctx){
    const {t,B,rod,id}=ctx,tile=[.745,.726,.65];
    if(id){
      room(ctx,532157.3,532209.8,11.48,4.48,4.04,[.676,.655,.588],'room');
      for(const x of [532198.6,532200.24]){
        B(x,8.819,PY+.01,.707,1.19,1.34,light);
        B(x,8.457,PY+.184,.08,.827,.928,ink);
        for(let i=-3;i<=3;i++){
          B(x+i*.154,8.41,PY+.168,.056,.932,.046,grey);
          B(x,8.379,PY+.62+i*.13,.059,.036,1.105,grey);
        }
        rod([x,8.99,PY+.96],[x,8.99,3.88],.064,grey);
      }
      return;
    }
    // 22:08.5 磁磚房的兩道金屬門朝軌道，內部用途無法由影片判別。
    lbox(t,'nlTile',532186.2,532205.1,-8.13,-4.44,PY,4.066,tile,2.04);
    lbox(t,'col',532186.2,532205.1,-4.45,-4.406,PY,PY+.286,[.292,.253,.211]);
    for(const s of [532195.2,532200.51]){
      B(s,-4.374,PY,.147,2.49,2.443,[.109,.098,.086]);
      for(const d of [-1,1]){
        B(s+.562*d,-4.289,PY+.024,.088,2.327,1.09,[.359,.353,.337],'nlStone');
        B(s+.116*d,-4.22,PY+.896,.051,.445,.046,light);
      }
      for(const y of [2.454,2.553])B(s,-4.327,PY+y,.215,.029,2.562,grey);
    }
    B(532204,-4.397,2.027,.082,1.173,1.59,ink);
    for(let j=0;j<10;j++)B(532204,-4.331,2.097+j*.109,.082,.057,1.6,grey);
    hung(ctx,532192.6,-3.342,3.543,1.767,.368,'出口 Exit →');
    stairwell(ctx,532206,532215.6,-6.237,2.36,[.585,.533,.414]);
    linkArt.alongName(t,532202.72,-4.44,PY+1.58,.69,.312,'wall和仁',(c,w,h)=>{
      c.fillStyle='#e6e5dc';c.fillRect(0,0,w,h);
      tx_(c,'和仁',w*.5,h*.503,h*.682,'#22221f',800);
    },.112,1);
  }
  // 36:43.75 站端短斜坡和灰牌背；36:48.78～51.28 為兩排柱之間的梯道和灰色方間。
  function nanao(ctx){
    const {t,B,rod,pole,face,id,from,bounds}=ctx,x=id?9.11:-4.86;
    const u=from-.023,v=u-3.47,[l,h]=bounds(from+.33),a=l+.25,b=h-.25;
    face('nlCast',[u,a,PY],[u,b,PY],[v,b,-.275],[v,a,-.275],[0,1,0],grey,2,1.5);
    for(const o of [a,b])face('nlCast',[u,o,PY],[v,o,-.275],[v,o,-.85],[u,o,-.85],null,grey,1.5,.8);
    // 36:46.5 左側門柱上可辨識的編號與警語。只在這組支點出現。
    if(!id){
      const gate=linkLine.nanaoGates[1][1];
      linkLine.number(t,gate,-3,PY+1.558,'18/36');
      B(gate-.249,-3,PY+.974,.263,.346,.024,[.866,.465,.059]);
      linkLine.vertical(t,gate,-3,PY+.514,'有電勿近','','#45261b',.277);
    }
    const z=u+1.46;
    B(z,x,PY+.381,.477,1.052,.047,[.292,.281,.264]);
    pole(z-.046,x,PY,PY+1.411,.031,grey,'col',6);

    for(const s of [560912,560935,560979,561114,561129.7,561167,561184])
      lamp(ctx,s,s===561129.7&&!id?-4.815:x,'red');
    if(!id){
      // 成對的 13、4，另一對 3 由 yard217 繪牌面。三處都有橫向支架。
      for(const [s,o,num] of [[560935,x,'13'],[561114,x,'4'],[561129.7,-4.815,'']]){
        B(s,o,PY+2.56,.91,.042,.053,grey);
        if(num)for(const d of [-1,1]){
          B(s,o+d*.298,PY+2.327,.373,.45,.065,ink);
          observedPanel(t,s,o+d*.298,PY+2.58,.351,.371,'naNum'+num,(c,w,h)=>{
            c.fillStyle='#eae9da';c.fillRect(0,0,w,h);
            tx_(c,num,w/2,h*.512,w*(num.length>1?.71:.912),'#151a1c',780);
          },false);
        }
      }
      B(561196,-4.21,PY,.142,1.59,.109,grey);
      linkLine.vertical(t,561196,-4.21,PY+1.26,'嚴禁通行','','#782a21',.328);
    }
    sign(ctx,560967.62,x,'post');sign(ctx,561137.37,x,'post');
    const start=561043.5,end=561059.67,mid=(start+end)*.5;
    stairwell(ctx,start,end,x,2.66,[.853,.81,.693]);
    const room=561070.48,depth=7.76,width=3.294;
    lift(ctx,room,x,depth,width,6.492,[.616,.625,.611]);
    for(const d of [-1,1]){
      const o=x+d*1.426;
      for(const y of [.22,.562])B(mid,o,PY+y,.053,.09,end-start,[.319,.377,.321]);
      // 方間為大塊白、灰板材，隔縫、粉色腰帶和凹門保留。
      for(const [y,H,c] of [[0,.353,grey],[.353,.422,[.749,.48,.436]],[.775,.703,light],[1.478,.696,light],
                             [2.174,.714,grey],[2.888,.694,grey]]){
        B(room,x+d*(width*.5+.019),PY+y,.049,H-.017,depth-.056,c,'nlStone',3.54);
      }
      const r=x+d*1.265;
      for(const s of [561063.46,561076.5]){
        pole(s,r,PY,4.571,.256,[.51,.508,.47],'nlCast',mob?8:14);
        for(let k=1;k<=4;k++)pole(s,r,PY+.56*k,PY+.56*k+.022,.261,grey,'col',mob?8:14);
      }
      rod([561061.6,r,PY+.487],[561064.83,r,PY+.948],.052,light);
      rod([561064.83,r,PY+.948],[561066.36,r,PY+.948],.052,light);
      pole(561061.6,r,PY,PY+.49,.026,light,'col',6);
      for(const s of [561064.82,561066.32])pole(s,r,PY,PY+.953,.026,light,'col',6);
      B(561060.47,r,PY,.534,3.094,.521,[.658,.646,.582],'nlTile');
    }
    for(const s of [561059.76,561078.31])
      B(s,x,3.98,6.149,.684,.303,[.647,.633,.601],'nlCast',4,true);
    for(const s of [561038.55,561041.12,561080.43,561083.61,561086.22,561088.83,561091.44,561094.05])
      seat(ctx,s,x,'steel');
    if(id)hung(ctx,561044.26,7.212,3.433,1.57,.451,'2月台');
    else{
      hung(ctx,561060.182,x+1.42,2.454,.313,.94,'1月台','wall');
      B(561026.975,-3.56,2.02,.396,.766,.077,ink);
      observedPanel(t,561027.018,-3.56,2.411,.37,.754,'naExit',(c,w,h)=>{
        c.fillStyle='#edbe24';c.fillRect(0,0,w,h);
        tx_(c,'↑',w*.5,h*.272,w*.982,'#171811',700);
        tx_(c,'出口',w*.5,h*.718,w*.433,'#171811',760);
      },false);
      for(let j=0;j<5;j++){
        const s=561074.49+.368*j;
        rod([s,-3.008,PY+.035],[s+.793,-1.99,PY+.035],.057,[.837,.483,.024]);
      }
    }
  }
  // 40:38.2 近照能讀到 Dong'ao。站牌為厚灰框尖頂，兩側車窗都讀得到橫排站名。
  function dongaoName(ctx,s,o){
    const {t,B,rod}=ctx,frame=[.327,.314,.285],w=1.713,h=1.287;
    for(const d of [-1,1]){
      B(s+d*.914,o,PY,.185,1.881,.184,frame,'nlCast');
      B(s+d*.914,o,PY,.259,.042,.24,grey);
      rod([s+d*.943,o,PY+1.846],[s,o,PY+2.247],.169,frame);
    }
    B(s,o,PY+.866,.174,.116,1.793,frame);
    B(s,o,PY+.96,.106,.892,w,ink);
    linkArt.alongName(t,s,o,PY+.933+h*.5,w,h,'dongaoName',(c,W,H)=>{
      c.clearRect(0,0,W,H);
      c.beginPath();c.moveTo(0,H);c.lineTo(0,H*.288);c.lineTo(W*.5,0);
      c.lineTo(W,H*.288);c.lineTo(W,H);c.closePath();
      c.fillStyle='#e3e6e4';c.fill();c.strokeStyle='#322f2b';c.lineWidth=11;c.stroke();
      tx_(c,'東澳',W*.5,H*.381,H*.229,'#20262c',790);
      tx_(c,"Dong'ao",W*.5,H*.563,H*.119,'#273039',610);
      c.fillStyle='#337653';c.fillRect(6,H*.667,W-12,H*.108);
    },.126);
  }
  // 40:41.4～42.68，兩座地下道開口朝武塔端。右邊的「1月台」貼在靠軌側牆。
  function dongaoSteps(ctx){
    const {B,rod,id,t}=ctx,x=id?10.075:-5.604,start=id?568934.27:568936.7,end=id?568951.3:568955.45;
    const mid=(start+end)*.5,w=2.733,r=[.354,.369,.365],sill=[.802,.474,.043];
    stairwell(ctx,start,end,x,w,r);
    for(const d of [-1,1]){
      const o=x+d*w/2;
      B(mid,o+d*.094,PY+.204,.031,.663,end-start-.61,[.127,.156,.159]);
      B(mid,o+d*.112,PY+.129,.076,.065,end-start-.25,grey);
      rod([start,o,PY+1.316],[end,o,PY+1.316],.064,ink);
      for(let z=start;z<end;z+=1.732)rod([z,o,PY+.99],[z,o,PY+1.326],.047,ink);
      // 入口回彎扶手與黃線。
      const turn=i=>[start-.25*Math.sin(i*.393),o,PY+1.068+.249*Math.cos(i*.393)];
      for(let i=0;i<8;i++)rod(turn(i),turn(i+1),.051,ink);
      B(start+1.05,o,PY+.071,.172,.035,2.26,sill);
    }
    B(start-.269,x,PY+.047,w+.214,.029,.216,sill);
    if(id){
      const z=start+1.67,o=x-w*.5-.129;
      B(z,o,PY+.229,.039,.612,2.57,ink);
      linkArt.alongName(t,z,o,PY+.536,2.564,.6,'dongaoStep',(c,W,H)=>{
        c.fillStyle='#21272d';c.fillRect(0,0,W,H);
        tx_(c,'1月台',W*.25,H*.5,H*.491,'#f2f0e7',740);
        tx_(c,'→',W*.859,H*.5,H*.726,'#f2f0e7',760);
      },.042,-1);
      room(ctx,568953,568979,11.804,4.381,4.153,[.49,.501,.483],'room');
      B(568965.8,11.804,4.425,3.646,1.082,7.222,[.58,.594,.572],'nlStone');
      B(568965.8,11.804,5.49,3.821,.144,7.48,grey);
    }
  }
  // 月台上的燈柱、座椅、站牌只取看得到的區域，車序牌與停車標仍由 yard217.js 掌管。
  // 和平月台頭及漢本月台尾的坡道只接在露天端面之外。沿用既有乘降邊線、車序和停車資料。
  function endSlope(ctx,tail){
    const {from,to,bounds,face}=ctx,d=tail?1:-1,s=tail?to:from;
    const [l,r]=bounds(s),a=s-.1*d,b=s+d*(tail?3.968:3.12),q=gat('S',s);
    const c=tail?[.46,.446,.416]:[.325,.313,.299],y=PY+.002;
    face('nlDeck',[a,l+.06,y],[a,r-.06,y],[b,r-.248,-.162],[b,l+.248,-.162],[0,1,0],c,1.91,1.23);
    for(const e of [-1,1]){
      const x=e<0?l:r;
      face('nlCast',[a,x-e*.06,y],[b,x-e*.248,-.162],[b,x-e*.248,-.735],[a,x-e*.06,-.735],
        [q.nx*e,0,q.nz*e],[.262,.24,.221],1.22,.53);
    }
  }
  function furniture(ctx){
    const {n,id,t,B,rod,pole,bounds}=ctx;
    const name=(s,o,en)=>sign(ctx,s,o,'post',en),end=(s,o)=>sign(ctx,s,o,'end');
    const lights=(list,o,style='red')=>{for(const s of list)lamp(ctx,s,o,style)};
    const row=(list,o,k='stone')=>{for(const s of list)seat(ctx,s,o,k)};
    switch(n){
      case '花蓮':
        if(id===0){
          hualienEnd(ctx);
          row([500598.2],-6.22);
          end(500605.6,-8.2);
        }
        if(id===1){lift(ctx,500567,10,3.1,2.59,6.55,[.14,.19,.21],true);row([500397,500430,500481],11.38)}
        break;
      case '北埔':
        lights([504971,505004,505196,505228],4.1,'plain');
        name(505148,4.26);
        stairwell(ctx,505036,505046.45,4.21,2.14,[.61,.61,.54]);
        beipuRoom(ctx);
        row([505079,505098],4.84);break;
      case '景美':
        lights([511441,511482,511590],6.25,'plain');
        name(511444,5.9);name(511598,6.48);
        linkXincheng.noEntry(ctx);
        row([511531,511551],6.5,'steel');
        for(let x=6.4;x<=10.6;x+=.82)B(511629.7,x,PY,.057,1,.06,grey);
        for(const h of [.2,.58,.99])rod([511629.7,6.4,PY+h],[511629.7,10.61,PY+h],.053,grey);
        break;
      case '新城':{
        if(id>1)break;
        const x=id?8.16:-5.29;
        if(id)name(516744,x);
        lights([516726],x,'cap');
        lights([516924,516965,516999],x,'plain');
        stairwell(ctx,516778,516792,x,2.33,[.48,.345,.26],true);
        if(id)linkXincheng.yellowWall(ctx);
        else lift(ctx,516800,x,4.63,2.44,4.2,[.07,.138,.153],true);
        stairwell(ctx,516807,516823.4,x,2.38,[.48,.33,.235]);
        linkXincheng.stairFrame(ctx,516807,516823.4,x,2.38);
        if(id)room(ctx,516828,516843,8.65,2.41,4.15,[.854,.849,.765],'room');
        else row([516833],-4.95);
        break;
      }
      case '崇德':{
        const x=id?8.85:-4.75;
        lights([521892,521921,521949],x,'plain');
        name(521905,x);name(522040,x);
        stairwell(ctx,522068,522086,x,1.81,[.686,.684,.611]);
        linkXincheng.tower(ctx,x);
        row([522028,522049],x+.62,'steel');break;
      }
      case '和仁':{
        const x=id?10.2:-5.33;
        lights([532079,532115,532247,532284,532318],x);
        name(532119,x+.7);name(532236.5,x);
        herenWalls(ctx);
        if(!id)row([532184,532222],-4.39,'steel');
        break;
      }
      case '和平':{
        endSlope(ctx,false);
        const x=id?9.05:-5.13;
        lights([539903,540148,540181],x);
        name(539896,x+.66,'Heping');name(540033.9,x+.53,'Heping');
        if(!id)name(540158,x,'Heping');
        room(ctx,540055.5,540072.1,x+(id?.646:-.458),2.14,4.24,id?[.475,.471,.437]:[.396,.209,.143],'shutter');
        stairwell(ctx,540044,540054,x,2.382,[.53,.478,.37]);
        row([539974,540004,540024,540031,540040,540083,540115],x+(id?-.47:.47),'color');break;
      }
      case '漢本':
        endSlope(ctx,true);
        lights([544196,544220,544254,544285,544313,544343,544455],4.29);
        end(544182.6,4.12);name(544316,4.47);name(544451,4.18);
        room(ctx,544418,544432,4.59,2.74,4.08,[.25,.126,.094],'shutter');
        // 出口側有玻璃窗與深色百葉，牆上白牌小字不清。
        B(544426.16,3.007,PY+.976,.145,1.161,2.612,[.056,.075,.079]);
        B(544426.16,2.906,PY+.976,.069,1.155,.094,[.294,.301,.302]);
        B(544426.16,3.083,PY+.624,.061,.235,1.372,[.791,.77,.674]);
        for(const o of [2.13,2.332])rod([544377.4,o,4.027],[544448.4,o,4.027],.069,[.152,.129,.115]);
        stairwell(ctx,544399,544416,4.48,2.08,[.43,.354,.318]);
        end(544465,4.05);break;
      case '武塔':{
        const x=id?8.65:-4.9;
        lights([557267,557386],x);lamp(ctx,557413,id?8.576:-3.82,'red');
        // 34:44.2 吊牌小字和螢幕內容未辨識。
        if(!id){
          const z=557355.23,o=(bounds(z)[0]+bounds(z)[1])/2;
          B(z-.331,o-.131,3.23,.459,.32,.135,ink);
          B(z-.347,o-.151,2.348,.234,.391,.154,grey);
          for(const y of [2.704,2.651,2.598])B(z-.429,o-.151,y,.191,.018,.017,ink);
          for(const u of [o-1.31,o+1.38]){
            B(z-.673,u,3.401,.626,.278,.188,grey);
            B(z-.771,u,3.42,.592,.236,.037,light);
            B(z-.673,u,3.656,.046,.465,.076,ink);
          }
        }
        name(557359.4,x+(id?-.43:.62));
        if(id)hung(ctx,557354.21,7.44,3.474,1.19,.441,'1月台');
        else{
          B(557353.9,-5.4,PY+.8,1.25,1.27,.11,[.174,.163,.156]);
          for(const z of [-5.96,-4.84])B(557353.9,z,PY,.036,1.03,.042,grey);
        }
        end(557418,id?8.55:-3.75);break;
      }
      case '南澳':nanao(ctx);break;
      case '東澳':{
        const x=id?10.32:-5.57;
        lights(id?[568775,568816,569062]:[568704,568745,568786,568838.09],x);
        if(!id){
          for(const y of [PY+2.26,PY+2.8])B(568838.09,x,y,.926,.047,.046,grey);
          dongaoName(ctx,568836.6,x);dongaoName(ctx,568910.7,x);end(568694,x);
        }
        else{dongaoName(ctx,568842,x);end(569069,9.91)}
        dongaoSteps(ctx);
        if(!id)row([568881,568905,568922,568926.5,568931,568982],x+.479,'steel');
        break;
      }
      case '永樂':
        if(!id){end(574826.3,-5.6);
          // 梯段到 574865.87 為止。沿軌排列的小牌要離開梯牆和第一根棚柱。
          B(574870.21,-5.91,PY,.103,1.322,.12,grey);
          B(574870.21,-5.91,PY+1.221,.124,.43,.93,[.74,.731,.673]);
          linkArt.alongName(t,574870.21,-5.91,PY+1.436,.922,.423,'小牌永樂',(c,W,H)=>{
            c.fillStyle='#ebe9d9';c.fillRect(0,0,W,H);
            tx_(c,'永樂',W*.5,H*.358,H*.524,'#23251e',700);
            tx_(c,'Yongle',W*.5,H*.786,H*.228,'#292826',600);
          },.124);row([574877,574890,574902],-5.91,'stone');name(574906,-4.27,'Yongle');lights([574940,574974,575003],-5.3);end(575041,-4.45)}
        else{
          room(ctx,574865,574895,15.33,3.6,4.23,[.42,.38,.322],'room');name(574966,13.45);
          end(575073.6,13.387);
          for(const z of [575069,575071]){
            const p=LF(t,z,15.15);cylz('col',p[0],p[2],PY,PY+.68,.211,.051,[.729,.146,.031],10);
            cylz('col',p[0],p[2],PY+.315,PY+.421,.147,.118,light,10);
          }
        }
        break;
      case '蘇澳新':{
        const x=id?19.66:5.18;
        lights([579865,579909,580114],x);
        if(!id){name(579903,4.81,"Su'aoxin");name(579985.1,4.56);name(580099.2,4.63,"Su'aoxin")}
        row([579940,579951,579962,579973,580073,580082],x-.56,'slat');
        break;
      }
    }
  }
  function* draw(t,c,st){
    const ctx=setup(t,c,st);
    if(st.n==='永樂'&&ctx.id===1){
      // 43:32.4 已看得到站房側月台，圖磚要到 S574927 才開始。邊緣跟著旁邊的停靠股。
      const base=ctx.bounds;
      ctx.bounds=s=>s>=ctx.from?base(s):[9.63-Math.max(0,574898-s)**2*.000218,17.41];
      const low=s=>ctx.bounds(s)[0],high=s=>ctx.bounds(s)[1];
      strip(ctx,574824,ctx.from+.02,low,high,PY,[.61,.59,.55],'nlDeck',1.6);
      for(const offset of [.77,7.09])strip(ctx,574824,ctx.from,s=>low(s)+offset,s=>low(s)+offset+.102,PY+.02,[.57,.35,.07]);
    }
    rim(ctx);yield;
    for(const spec of plans[st.n])yield*roof(ctx,spec);
    furniture(ctx);yield;
  }
  return {has,deck,draw,plans,extraBoards};
})();
