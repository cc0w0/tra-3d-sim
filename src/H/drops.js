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
