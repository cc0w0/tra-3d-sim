// 四級依序為機車牽引與推拉、電聯與柴聯、普悠瑪、太魯閣。
// 套用時再與車種、路線、下坡、拐股和號誌取較小值。
function curveClasses(white,upper,emu=white+5){
  return [white,emu,upper==null?white+15:upper-10,upper??white+25].map(v=>Math.min(130,v));
}
function applyBand(a,b,[o,e,p,t],seg){
  for(let i=seg(a),j=seg(b);i<=j;i++){
    LIMO[i]=Math.min(LIMO[i],o);LIMF[i]=Math.min(LIMF[i],o);
    LIM[i]=Math.min(LIM[i],e);LIMP[i]=Math.min(LIMP[i],p);LIMT[i]=Math.min(LIMT[i],t);
  }
}
const commonLimit=v=>[v,v,v,v];
function routeLimits(seg,curveLims){
  const M=r3Map(CUR.rev?'N':'S',STOPS);
  const east=isTt(CUR.id),branch=isSu(CUR.id);
  const shared=R3.D.code==='M'||R3.D.code==='C';
  const atS=s=>M.t2p(CUR.rev?r3TN(s):s);
  const band=(a,b,v)=>{
    const start=atS(a),end=atS(b);
    applyBand(Math.min(start,end),Math.max(start,end),v,seg);
  };
  // 沒有可辨認的牌，保留既有半徑查表的兩欄，傾斜式從白牌起算。
  for(const [a,b,e,o] of curveLims){
    if(shared){
      const mid=(a+b)/2;
      if(mid>=Math.min(atS(672000),atS(710400))&&mid<Math.max(atS(672000),atS(710400)))continue;
    }
    if(east){
      const s=CUR.rev?null:M.p2t((a+b)/2);
      if(CUR.rev?(a+b)/2<atS(branch?580300:500900):s>(branch?580300:500900))continue;
    }
    applyBand(a,b,curveClasses(o,null,e),seg);
  }
  for(const [a,b,v] of CUR.lims||[]){
    // 蘇澳支線 0:04:00、0:05:15 兩組 85／65。鄰接的 75、60 保留共同限制。
    const cls=branch&&v===65?curveClasses(65,85):commonLimit(v);
    applyBand(OFF+a*1000,OFF+Math.min(b,CUR.len-.6)*1000,cls,seg);
  }
  if(!east&&!shared)return;
  const Q=R3.DA.n217.lims.filter(([s])=>!shared||inWestCore(s));
  const boards=[...R3.DA.observed.boards,...R3.DA.n217.boards]
    .filter(([s,label,side])=>side<0&&/^(?:(?:黑|空|\d+)\/)?\d{2,3}$/.test(label));
  // 宜蘭至頭城的 EMU 維持原本每一格的值。原北段資料以兩股站中心作內插。
  const northS=legacyNorthS(M);
  const oldRanges=(a,b,v,use)=>{
    const left=atS(a),right=atS(b);
    for(let i=seg(Math.min(left,right)-500),j=seg(Math.max(left,right)+500);i<=j;i++){
      const s=northS(i*SEG);
      if(s>=a&&s<=b)use(i,v);
    }
  };
  const paired=new Set;
  for(const [a,b,r] of CV15){
    if(a<(branch?580300:500900)||shared&&!inWestCore(a))continue;
    const mid=(a+b)/2,old=Q.find(([l,u])=>l<=mid&&mid<=u);
    if(old)paired.add(old);
    // 新馬的連續曲線有兩組牌。217 次 46:44 與 46:53，不沿用第一組穿越整站。
    if(a===580435){
      band(580371,580572,curveClasses(75,100));
      band(580572,581245,curveClasses(65,85));
      continue;
    }
    if(a===695185){
      // 217 次 2:23:21.6 右側 85／65，逆行依影像分級。順行僅核對。
      if(CUR.rev)oldRanges(695115,695815,[65,65,85,85],(i,c)=>applyBand(i*SEG,i*SEG,c,seg));
      else band(695115,695815,curveClasses(65,85));
      continue;
    }
    let cls=curveClasses(curveV(r,2),null,curveV(r,1));
    // 僅使用本股可讀牌。北段有逐彎配對，排除只按半徑猜出的牌值。
    const found=boards.filter(([s])=>a-450<=s&&s<=a+80);
    const actual=old?found.reverse().find(([,v])=>{
      const [w,u]=v.split('/').reverse();
      return +w===old[2]&&(!Number.isFinite(+u)||+u===old[3]);
    }):found[found.length-1];
    if(actual){
      const [w,u]=actual[1].split('/').reverse();
      // 同值上下牌是共同限制，不能套出低於白牌的傾斜式速度。
      cls=+u===+w?commonLimit(+w):curveClasses(+w,Number.isFinite(+u)?+u:null);
    }
    if(old&&mid>599000&&mid<613800){
      // 玩家已核定此段 EMU。保留原限制值及同一個 10 m 格的起訖，連同邊界兩側都核對。
      cls[1]=old[2];
      cls[0]=Math.min(cls[0],cls[1]);
      oldRanges(old[0],old[1],cls,(i,v)=>applyBand(i*SEG,i*SEG,v,seg));
      continue;
    }
    const first=old?.[0]??a-35,last=old?.[1]??Math.max(b+35,a+125);
    band(first,last,cls);
  }
  for(const q of Q){
    const [a,b,v]=q;
    if(paired.has(q))continue;
    if(a>599000&&a<613800)oldRanges(a,b,commonLimit(v),(i,x)=>applyBand(i*SEG,i*SEG,x,seg));
    else band(a,b,commonLimit(v));
  }
}

// 縱貫線用原有實體里程快照。站場等共同限制不加成，高雄地下段整段保留。
let unseenBands=[];
function unseenLimit(i){return unseenBands.some(([l,h])=>i>=l&&i<=h+1)}
function westLimits(){
  unseenBands=[];
  LIMPP=LIMO;
  if(!/^south(~r)?$/.test(CUR.id))return;
  r3Lim0([LIM,LIMT,LIMO,LIMF]);
  LIMPP=LIMO.slice();
  const rev=!!CUR.rev,M=r3Map(rev?'N':'S',STOPS);
  // 番花路三甲（西正線 K222+809）144 次報告只有 115，級別待查。
  // 僅沿包含該處的現有曲線推定作用範圍，沒有資料可延伸至整站。
  if(rev){
    const p=M.t2p(R3.D.NL-8707);
    for(const [a,l] of CUR.curves||[]){
      const begin=OFF+a*1000,end=begin+(l+.14)*1000;
      if(begin<=p&&p<=end){
          applyBand(begin,end,commonLimit(115),segOfZ);
          unseenBands.push([segOfZ(begin),segOfZ(end)]);
        }
    }
  }
  if(rev)unseenBands.push([segOfZ(M.t2p(R3.D.NL-23214.7)),segOfZ(M.t2p(R3.D.NL-22767.4))]);
  for(let i=0;i<NS;i++){
    const T=M.p2t(i*SEG),s=rev?R3.D.NL-T:T;
    if(s>=181500&&s<=197650){LIMP[i]=LIMT[i];LIMPP[i]=LIM[i];continue}
    LIMP[i]=Math.min(LIMT[i],LIMO[i]+15);
    LIMT[i]=Math.min(LIMT[i],LIMO[i]+25);
    if(!rev)continue;
    // 西正線 K237+318～K236+870。N 軌由社斗路與中興路平交道量距推定。
    if(s>=22684.4+83&&s<=23202.7+12){
      applyBand(i*SEG,i*SEG,curveClasses(85,110),segOfZ);
    }
    LIMPP[i]=LIMO[i];
  }
}
