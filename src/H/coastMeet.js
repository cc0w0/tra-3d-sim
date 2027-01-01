// 例如平日 2558 在追分等 145。對向快車沒有中途站的時刻時，
// 等速內插可能把交會排到單線上。只有兩個實停時刻都固定且能算出可行曲線才調整。
// 0.55 m/s² 延用背景列車的加減速度。未更動時刻表、玩家操作、閉塞和聯鎖。
function coastProfile(from,to,pass,start,end,when,train,len){
  const dir=Math.sign(to-from),d0=(pass-from)*dir,d1=(to-pass)*dir;
  const dt0=when-start,dt1=end-when;
  if(!(d0>0&&d1>0&&dt0>0&&dt1>0&&train))return null;
  const ac=.55,max=train.max/3.6,limits=limArr(train);
  // 後段勻速加上煞停時間，決定通過點可接續的速度。
  const disc=dt1*dt1-2*d1/ac;
  if(disc<=0)return null;
  const cruise=ac*(dt1-Math.sqrt(disc));
  if(!(cruise>0&&cruise<max&&cruise*dt0<d0))return null;
  const limit=z=>limitAt(dir<0?z+len:z,len,limits)/3.6;
  for(let s=0;s<d1+10;s+=10){
    const x=Math.min(s,d1);
    if(Math.min(cruise,Math.sqrt(2*ac*(d1-x)))>limit(pass+dir*x)+1e-7)return null;
  }
  // 每格不超過 10 m。向前受牽引力限制，反向受下一個低速點限制，
  // 二分搜尋符合全程時分的巡航上限。取前後一格，包含列車尾端。
  const n=Math.ceil(d0/10),ds=d0/n,cap=new Float64Array(n+1),v=new Float64Array(n+1);
  for(let i=0;i<=n;i++){
    const z=from+dir*i*ds;
    cap[i]=Math.min(max,limit(z),limit(z-ds),limit(z+ds));
  }
  if(cap[n]<cruise)return null;
  cap[n]=cruise;
  for(let i=n-1;i>=0;i--)cap[i]=Math.min(cap[i],Math.sqrt(cap[i+1]**2+2*ac*ds));
  const time=new Float64Array(n+1);
  function solve(ceil){
    for(let i=1;i<=n;i++){
      v[i]=Math.min(cap[i],ceil,Math.sqrt(v[i-1]**2+2*ac*ds));
      time[i]=time[i-1]+2*ds/(v[i]+v[i-1]);
    }
    return time[n];
  }
  if(solve(max)>dt0)return null;
  let lo=cruise,hi=max;
  for(let i=0;i<36;i++){
    const mid=(lo+hi)*.5;
    if(solve(mid)>dt0)lo=mid;else hi=mid;
  }
  if(Math.abs(solve(hi)-dt0)>.001||Math.abs(v[n]-cruise)>.001)return null;
  return {samples:{time,v,ds,dt0,d0,cruise}};
}
function coastAt(samples,z,T,D,x,ac){
  const {time,v,ds,dt0,d0,cruise}=samples;
  if(x>=dt0){
    const stop=T-x;
    return stop<cruise/ac?[z-D+ac*stop*stop/2,ac*stop]:[z-d0-cruise*(x-dt0),cruise];
  }
  let l=0,h=v.length-1;
  while(h-l>1){
    const i=(h+l)>>1;
    if(time[i]<=x)l=i;else h=i;
  }
  const t=x-time[l],a=(v[h]-v[l])/(time[h]-time[l]);
  return [z-l*ds-v[l]*t-a*t*t/2,v[l]+a*t];
}
function coastMeets(sections){
  if(R3.D.code!=='C')return;
  // 角色互換時也以同樣的站間時分推算快車通過表。這只影響未表定的 HUD 通過時刻。
  for(const s of sections){
    if(!s.hi||s.throat||!G.passes.some(q=>q.st.i===s.hi.i))continue;
    const j=G.sched.findIndex(q=>q.st.i>s.hi.i);
    if(j<1)continue;
    const a=G.sched[j-1],b=G.sched[j];
    if(a.dep==null||b.arr==null||a.boundary||b.boundary)continue;
    const from=a.st.pos-soAt(a.st),to=b.st.pos-soAt(b.st),gate=s.cz+G.T.len+4;
    if(from>=s.ze||to<=s.hi.pos+500)continue;
    for(const R of RT.L){
      if(R.pace||R.ty==='freight'||!sgUse(R,s))continue;
      const stop=R.A.find(q=>q.s&&q.st.i===s.hi.i&&q.d-q.a>=60);
      if(!stop)continue;
      const old=a.dep+(b.arr-a.dep)*(gate-from)/(to-from);
      const release=stop.d-38+86400*Math.round((old-stop.d)/86400);
      if(old<=release||old>=release+278)continue;
      const pace=coastProfile(from,to,gate,a.dep,b.arr,release,G.T,G.T.len);
      if(pace){
        R.pace={station:s.hi.n,release,reference:{from,to,start:a.dep,end:b.arr,pace}};
        break;
      }
    }
  }
  for(const s of sections){
    if(s.throat||!s.lo||!s.hi)continue;
    const at=G.sched.find(e=>e.st.i===s.lo.i);
    if(!at||at.dep==null)continue;
    // 從成追線接入時，追分是遊戲區段起點，sched[0] 沒有到時。查回原班表，
    // 只在當班確實有停留時使用，不把起點發車前的預備時間算進交會窗口。
    let dwell=at.arr==null?0:at.dep-at.arr;
    if(at===G.sched[0]&&at.arr==null){
      const row=TT.find(r=>r[0]===String(G.cfg.svc));
      const stop=row?.[6].split(',').find(q=>q.startsWith(at.st.n+' '))?.split(' ');
      if(stop)dwell=(hm(stop[2])-hm(stop[1])+86400)%86400;
    }
    if(dwell<60)continue;
    for(const R of RT.L){
      if(R.pace||R.ty==='freight'||!sgUse(R,s))continue;
      const gate=s.ze-R.len-4,i=R.A.findIndex(x=>x.z<gate);
      if(i<=0)continue;
      const a=R.A[i-1],b=R.A[i];
      if(!a.s||!b.s||a.z<=s.hz||b.z>=s.lo.pos-500)continue;
      const old=rtWhen(R,gate);
      if(old==null)continue;
      // 沿用既有交會排程的出清預留時間，排不下就由原聯鎖處理。
      const release=at.dep-38+86400*Math.round((old-at.dep)/86400);
      if(old<=release||old>=release+278)continue;
      const pace=coastProfile(a.z,b.z,gate,a.d,b.a,release,TRAINS[R.typeId],R.len);
      if(pace)R.pace={...pace,i,station:s.lo.n,release};
    }
  }
}
