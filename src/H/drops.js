// 一次往返所需的秒數，間歇模式另有停放時間。
const wipeSeconds=[0,1.5,1.7,1.05];
// wipP 是同步刷片的行程，wipT 另保留去程／回程給交錯動作的雙組雨刷。
function wiperPhase(){return Math.min(1,G.wipT/(wipeSeconds[G.wipMode]||1))}
function nextWiperMode(){
  const phase=wiperPhase()%1;
  G.wipMode=(G.wipMode+1)%4;
  G.wipT=phase*(wipeSeconds[G.wipMode]||1);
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
  // 即使首尾角度相同，中間經過的區域也必須在當幀刷乾淨。
  const m=G.wipMode,prev=G.wipP,from=wiperPhase();
  const sw=wipeSeconds[m],period=m===1?5:sw,start=G.wipT,end=start+dt;
  const crosses=peak=>end>=(start<peak?0:period)+peak;
  let p=0,top=false,park=false;
  if(m>0){
    top=crosses(sw*.5);
    park=crosses(sw);
    G.wipT=end%period;
    p=G.wipT<sw?(1-Math.cos(G.wipT/sw*2*Math.PI))*.5:0;
    if(park&&!EXT)wipThunk();
  }else if(prev>0){
    p=Math.max(0,prev-dt*1.2);
    const angle=Math.acos(clamp(1-2*p,-1,1))/(2*Math.PI);
    G.wipT=from>.5?1-angle:angle;
  }
  G.wipRate=dt>0?(p-prev)/dt:0;
  G.wipP=p;
  if(p!==prev||top||park){
    const low=park?0:Math.min(prev,p),high=top?1:Math.max(prev,p);
    if(!covered&&(GF.on||DROPS.length)){
      const key=R3.on&&cabKey();
      const list=key&&W3.cab?.has(key)?W3.cab.wipers(key,vw,vh,H>W*1.05):wiperGeo(vw,vh);
      for(const w of list){
        if(!w.timing){wipeGlass(w,low,high,vw,vh);continue}
        const {position,peak}=w.timing,to=wiperPhase(),a=position(from),b=position(to);
        const turn=m?crosses(peak*sw):Math.min(from,to)<=peak&&peak<=Math.max(from,to);
        if(turn||a!==b||park)wipeGlass(w,park?0:Math.min(a,b),turn?1:Math.max(a,b),vw,vh);
      }
    }
  }
  for(let i=DROPS.length-1;i>=0;i--){
    const d=DROPS[i];
    if(d.dead||d.v<.02||d.v>1||d.u<0||d.u>1)DROPS.splice(i,1);
  }
}

// 刮片可能近乎平移，也可能轉動。逐段掃過膠條兩端圍成的區域，
// 大水珠和水膜共用同一條邊界。沒有刮到的窗角繼續積水。
const wipeA=new Float64Array(4),wipeB=new Float64Array(4);
function wipeGlass(w,low,high,width,height){
  let prev=wipeA,next=wipeB;
  const count=Math.max(1,Math.ceil((high-low)*24));
  function sample(p,out){
    if(w.at)return w.at(p,out);
    // 未使用 3D 駕駛室時，沿用原本的平面雨刷。
    const a=w.a0-p*WIP_SWEEP,x=w.len*Math.cos(a),y=w.len*Math.sin(a);
    out[0]=w.px+x*.12;out[1]=w.py+y*.12;
    out[2]=w.px+x;out[3]=w.py+y;
  }
  sample(low,prev);
  for(let i=1;i<=count;i++){
    sample(low+(high-low)*i/count,next);
    wipeStrip(prev,next,width,height,w.radius||width*.002);
    const old=prev;prev=next;next=old;
  }
}
function wipeStrip(a,b,width,height,r){
  const {W,H}=GF,sx=width/W,sy=height/H;
  const minX=Math.min(a[0],a[2],b[0],b[2])-r,maxX=Math.max(a[0],a[2],b[0],b[2])+r;
  const minY=Math.min(a[1],a[3],b[1],b[3])-r,maxY=Math.max(a[1],a[3],b[1],b[3])+r;
  const side=(ax,ay,bx,by,x,y)=>(bx-ax)*(y-ay)-(by-ay)*(x-ax);
  function touches(x,y){
    // 兩個三角形及刮片厚度，包含行程端點。
    const m=side(a[0],a[1],b[2],b[3],x,y);
    const u=side(a[0],a[1],a[2],a[3],x,y);
    const v=side(a[2],a[3],b[2],b[3],x,y);
    if(m<=0&&u>=0&&v>=0||m>=0&&u<=0&&v<=0)return true;
    const w=side(a[0],a[1],b[0],b[1],x,y);
    const z=side(b[0],b[1],b[2],b[3],x,y);
    if(m<=0&&w>=0&&z>=0||m>=0&&w<=0&&z<=0)return true;
    for(let j=0;j<2;j++){
      const seg=j?b:a,dx=seg[2]-seg[0],dy=seg[3]-seg[1];
      const t=clamp(((x-seg[0])*dx+(y-seg[1])*dy)/(dx*dx+dy*dy),0,1);
      if((x-seg[0]-t*dx)**2+(y-seg[1]-t*dy)**2<=r*r)return true;
    }
    return false;
  }
  if(GF.on){
    const x0=Math.max(0,Math.ceil(minX/sx-.5)),x1=Math.min(W-1,Math.floor(maxX/sx-.5));
    const y0=Math.max(0,Math.ceil(minY/sy-.5)),y1=Math.min(H-1,Math.floor(maxY/sy-.5));
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      if(touches((x+.5)*sx,(y+.5)*sy))GF.a[y*W+x]=GF.b[y*W+x]=0;
    }
  }
  for(const d of DROPS){
    if(d.dead)continue;
    const x=d.u*width,y=d.v*height;
    if(x>=minX&&x<=maxX&&y>=minY&&y<=maxY&&touches(x,y))d.dead=true;
  }
}
