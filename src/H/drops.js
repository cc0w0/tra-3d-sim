// 一次往返所需的秒數，間歇模式另有停放時間。
const wipeSeconds=[0,1.5,1.7,1.05];
function nextWiperMode(){
  const returning=G.wipMode?G.wipT>=wipeSeconds[G.wipMode]*.5:G.wipP>0;
  G.wipMode=(G.wipMode+1)%4;
  // 用當前角度和方向換算新週期，換檔時不跳到另一側。
  const phase=Math.acos(clamp(1-2*G.wipP,-1,1))/(2*Math.PI);
  G.wipT=wipeSeconds[G.wipMode]*(returning&&phase>0?1-phase:phase);
}
function wxStep(dt,vw,vh){
  if(!G)return;
  const inTun=driverTunnel(G.pos);
  if(G.rainBase>0)G.rain=G.rainBase*(.75+.25*Math.sin(G.clock/47)+.1*Math.sin(G.clock/9));
  const kmh=Math.abs(G.v)*3.6,rk=inTun?0:G.rain;
  // 擋風玻璃水珠：小的黏著不動、大的才會跑；停車往下流、有速度被風往上往外推，路過的小水珠會被吃掉
  // 進入橋下、雨棚或隧道時，連已附在玻璃上的水珠和水膜一起清掉，避免大水珠繼續分裂。
  const cv_=covAt(),covered=inTun||(cv_[0]&&cv_[1]&&cv_[2]),rk2=EXT||covered?0:rk;
  if(covered){
    DROPS.length=0;
    if(GF.on){GF.a.fill(0);GF.b.fill(0);GF.on=0}
    GF.t=0;
  }else gfStep(dt,rk2,kmh,cv_);
  let n=rk2*(230+kmh*5)*dt;const cap=Math.round(430+470*Math.min(1,G.rainBase||rk));for(const d of DROPS)if(d.n<1)d.n=Math.min(1,d.n+dt*6.5);
  while(n>0&&DROPS.length<cap){if(Math.random()<n){const b=Math.random(),r=b<.7?1.2+Math.random()*1.5:b<.95?2.4+Math.random()*1.6:3.8+Math.random()*(1+rk*1.2);const u_=.01+Math.random()*.98;if(Math.random()>=cv_[u_*3|0])DROPS.push({n:0,u:u_,v:.02+Math.random()*.93,r,a:.62+Math.random()*.38,st:0,s:.95+Math.random()*.3,rot:(Math.random()-.5)*.5,z:Math.random(),g:0});}n-=1;}
  {const w=Math.min(1,kmh/75),asp=vw/vh,add=[];
  for(const d of DROPS){d.st=w;const lim=3.7-1.5*w;if(d.r>lim){d.run=1;d.j=(d.j||0)-dt;if(d.j<=0){d.j=.12+Math.random()*.5;d.g=Math.random()<.3?.12:.5+Math.random();d.w=(Math.random()-.5)*.5;}
      const p=(d.r-lim+.6)*d.g,dn=.045*(1-w)*p,up=w*w*.17*p,dx=(d.u-.5)*w*w*.16*p+d.w*.02*p,dy=dn-up*(.5+Math.max(0,.85-d.v)*.5);d.u+=dx*dt;d.v+=dy*dt;const sp=Math.hypot(dx*asp,dy);d.s=1.1+Math.min(1.5,sp*11);d.rot=sp>.004?Math.atan2(dx*asp,dy>0?dy:-dy)*(dy>0?1:-1):0;
      d.t=(d.t||0)+sp*dt;if(d.t>.016){d.t=0;d.r*=.985;if(DROPS.length+add.length<cap+150)add.push({u:d.u-dx*.05,v:d.v-dy*.05,r:.8+Math.random()*Math.min(1.5,d.r*.3),a:.6,st:0,s:1.15,rot:d.rot,z:Math.random(),g:0});}
      const R=d.r*.0014;if((d.k=((d.k||0)+1)%5)==0)for(const q of DROPS){if(q===d||q.dead||q.r>d.r)continue;const x=(q.u-d.u)*asp,y=q.v-d.v;if(x*x+y*y<R*R&&q.r*1.0<d.r){q.dead=true;d.r=Math.min(6.4,Math.cbrt(d.r**3+q.r**3));}}
    }else{d.run=0;if(!rk2)d.r-=dt*.05;else d.r+=dt*rk2*.05;if(d.r<.6)d.dead=true;}}
  for(const q of add)DROPS.push(q);}
  // 原有間歇、低、高三種週期。掉幀時一幀可能越過頂點或停放點，
  // 即使首尾角度相同，中間經過的扇形也必須在當幀刷乾淨。
  const m=G.wipMode,prev=G.wipP;
  let p=0,top=false,park=false;
  if(m>0){
    const sw=wipeSeconds[m],period=m===1?5:sw;
    const start=G.wipT,end=start+dt;
    top=start<sw*.5&&end>=sw*.5;
    park=start<sw&&end>=sw;
    G.wipT=end%period;
    p=G.wipT<sw?(1-Math.cos(G.wipT/sw*2*Math.PI))*.5:0;
    if(park&&!EXT)wipThunk();
  }else p=Math.max(0,prev-dt*1.2);
  G.wipRate=dt>0?(p-prev)/dt:0;
  G.wipP=p;
  if(p!==prev||top||park){
    const low=park?0:Math.min(prev,p),high=top?1:Math.max(prev,p);
    for(const w of wiperGeo(vw,vh)){
      const lo=w.a0-high*WIP_SWEEP-.03,hi=w.a0-low*WIP_SWEEP+.03;
      gfWipe(w,lo,hi,vw,vh,top);
      for(const d of DROPS){
        if(d.dead)continue;
        const dx=d.u*vw-w.px,dy=d.v*vh-w.py,a=Math.atan2(dy,dx);
        const r2=dx*dx+dy*dy;
        if(a>=lo&&a<=hi&&r2<w.len*w.len&&r2>=.01*w.len*w.len)d.dead=true;
      }
    }
  }
  for(let i=DROPS.length-1;i>=0;i--){
    const d=DROPS[i];
    if(d.dead||d.v<.02||d.v>1||d.u<0||d.u>1)DROPS.splice(i,1);
  }
}
