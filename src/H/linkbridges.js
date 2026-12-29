// 217 次沿線橋梁。位置採圖磚已載入的道路中心線與公用斷面 S，不另載外部圖資。
const linkBridges=(()=>{
  const cream=[.733,.721,.686],cast=[.513,.502,.466],dark=[.216,.212,.192];
  const white=[.93,.952,.936],gray=[.412,.426,.417],char=[.161,.15,.123];
  // 圳頭路的折線與軌道相近，但 43:51 正線上方是天空。道路退回原始地面高程。
  function groundRoad(t,q){
    if(brOn||Math.abs(q.s-575487.8)>.16||q.k!==0||q.w!==5.5)return false;
    ribbon('asph',q.p,q.g,.092,-q.w/2,q.w/2,[q.w/5,5]);
    return true;
  }

  // 同一座公路橋取兩幅車道的中線。既有地面道路高度會隨河床下陷，需一併接回橋面。
  function prepare(t){
    if(brOn||t.linkRoads)return;
    if(t.s[0]===540000||t.s[0]===542400)hepingLinks(t);
    const baimi=t.s[0]===573600;
    if(!baimi&&t.s[0]!==559200)return;
    const paths=[];
    for(const q of t.mt.rd){
      if(q.w!==11)continue;
      const a=ptN(t,...q.p[0]),b=ptN(t,...q.p[q.p.length-1]);
      const lo=Math.min(a,b),hi=Math.max(a,b);
      if(baimi?Math.abs(lo-575224)>2||Math.abs(hi-576001)>20:
        Math.abs(lo-559264)>3||Math.abs(hi-559602)>4)continue;
      const points=[];
      for(let j=0;j<q.p.length;j++){
        const k=b>a?j:q.p.length-1-j;
        const p=q.p[k],v=points[points.length-1];
        points.push({x:p[0],z:p[1],k,ground:q.y[k],L:v?v.L+Math.hypot(p[0]-v.x,p[1]-v.z):0});
      }
      paths.push({points,q});
    }
    if(paths.length!==2)return;
    const length=(paths[0].points[paths[0].points.length-1].L+paths[1].points[paths[1].points.length-1].L)/2;
    const y=f=>{
      if(!baimi)return .42+1.8*Math.sin(Math.PI*f);
      const i=f*length;
      return i<205?16.4-(16.4-4.2)*i/205:i<475?4.2-(i-205)*.0075:2.175-(i-475)*.027;
    };
    for(const {points,q} of paths){
      for(const p of points){
        const f=p.L/points[points.length-1].L,d=Math.min(f,1-f)*length,w=Math.min(1,d/(baimi?76:29));
        q.y[p.k]=Math.max(p.ground,p.ground*(1-w)+y(f)*w);
      }
    }
    t.linkRoads={baimi,length,paths};
  }

  // 和平溪兩幅橋面跨過圖磚邊界。圖資把中間約 760 m 分成四段一般道路，
  // 車道原本各自掉到河床。沿這四段原折線接回兩端既有橋面，車輛使用同一縱坡。
  function hepingLinks(t){
    const {rd,ov}=t.mt;
    const length=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
    const levels=(p,y)=>{
      for(const c of t.car){
        let best=5.54,h;
        for(let i=1;i<p.length;i++){
          const [x,z]=p[i-1],dx=p[i][0]-x,dz=p[i][1]-z;
          const u=Math.min(1,Math.max(0,((c[0]-x)*dx+(c[1]-z)*dz)/(dx*dx+dz*dz||1)));
          const d=Math.hypot(c[0]-x-dx*u,c[1]-z-dz*u);
          if(d<best){best=d;h=y[i-1]+(y[i]-y[i-1])*u}
        }
        if(h!=null)c[3]=h-GY;
      }
    };
    if(t.s[0]===540000){
      for(const q of ov){
        if(q.s<541566||q.s>541598||q.w!==11)continue;
        const end=q.s>541580?q.p.length-1:0,p=q.p[end],h=q.y[end]-.072;
        for(const r of rd){
          if(r.w!==11)continue;
          const rev=length(r.p[0],p)>9,j=rev?r.p.length-1:0;
          if(length(r.p[j],p)>9)continue;
          const P=rev?r.p.slice().reverse():r.p,Y=rev?r.y.slice().reverse():r.y;
          if(length(P[0],p)>.01){P.unshift(p);Y.unshift(h)}
          let d=0;
          for(let k=0;k<P.length&&d<95;k++){
            if(k)d+=length(P[k],P[k-1]);
            Y[k]+=(h-Y[k])*Math.max(0,1-d/95);
          }
          r.p=rev?P.reverse():P;r.y=rev?Y.reverse():Y;
          levels(r.p,r.y.map(a=>a+.1));
          break;
        }
      }
      return;
    }
    const roads=rd.filter(r=>r.w===11);
    const extensions=[],taken=new Set;
    for(const q of ov){
      if(q.w!==11||q.s<543419||q.s>543490)continue;
      const j=q.s<543450?q.p.length-1:0,far=q.p[j];
      const run=[],ground=[];
      let p=far;
      for(let k=0;k<2;k++){
        const r=roads.find(r=>!taken.has(r)&&Math.min(length(p,r.p[0]),length(p,r.p[r.p.length-1]))<.4);
        if(!r)break;
        const rev=length(p,r.p[0])>.4;
        for(let i=k;i<r.p.length;i++){
          const ix=rev?r.p.length-1-i:i;
          run.push(r.p[ix]);ground.push(r.y[ix]);
        }
        p=run[run.length-1];taken.add(r);
      }
      if(run.length<2)continue;
      const P=run.reverse(),g=ground.reverse(),D=[0];
      for(let k=1;k<P.length;k++)D.push(D[k-1]+length(P[k],P[k-1]));
      // 相鄰 225 圖磚兩個端點高程取自 mt.ov，位置由兩幅橋各自的折線決定。
      const start=q.s<543450?6.78:6.53,end=q.y[j],span=D[D.length-1];
      const y=D.map(s=>start+(end-start)*s/span);
      extensions.push({p:P,y,g,w:11,k:2,s:542700,connector:true});
    }
    if(extensions.length!==2||taken.size!==4)return;
    // 路線最靠近處，兩幅仍要留一道中央縫，不能把護欄疊在同一個平面上。
    const [a,b]=extensions;
    for(let i=1;i<a.p.length-1;i++){
      const p=a.p[i];
      let q=b.p[0],d=length(q,p);
      for(const r of b.p){
        const h=length(p,r);if(h<d){q=r;d=h}
      }
      if(d>.01&&d<8.74&&q!==b.p[0]&&q!==b.p[b.p.length-1]){
        const k=(8.74-d)/(2*d),x=(p[0]-q[0])*k,z=(p[1]-q[1])*k;
        p[0]+=x;p[1]+=z;q[0]-=x;q[1]-=z;
      }
    }
    const reserve=ov.find(q=>q.s>543490&&q.s<543504&&q.w===11);
    t.mt.rd=rd.filter(r=>!taken.has(r)&&!(reserve&&r.w===11&&
      Math.min(length(r.p[0],reserve.p[0]),length(r.p[r.p.length-1],reserve.p[0]))<.4));
    for(const q of extensions){
      levels(q.p,q.y.map(h=>h+.028));
      viaduct(t,q);
    }
  }

  function* cable(t){
    if(!t.linkRoads)return;
    const {baimi,length,paths}=t.linkRoads;
    const sample=(path,u)=>{
      const {points:p,q}=path;
      const l=Math.min(1,Math.max(0,u/length))*p[p.length-1].L;
      let i=1;while(i<p.length-1&&p[i].L<l)i++;
      const a=p[i-1],b=p[i],f=(l-a.L)/(b.L-a.L||1);
      return [a.x+f*(b.x-a.x),q.y[a.k]*(1-f)+q.y[b.k]*f,a.z+f*(b.z-a.z)];
    };
    const axis=u=>{
      const A=sample(paths[0],u),B=sample(paths[1],u);
      return A.map((v,j)=>(v+B[j])*.5);
    };
    const at=(u,o,y)=>{
      const p=axis(u),a=axis(u-2),b=axis(u+2),l=Math.hypot(b[0]-a[0],b[2]-a[2])||1;
      return [p[0]-(b[2]-a[2])*o/l,p[1]+y,p[2]+(b[0]-a[0])*o/l];
    };
    const beam=(a,b,r,c)=>bar('col',at(...a),at(...b),r,c);
    const plane=(a,b,c,d,color,n)=>{
      const p=at(...a);
      quad(bl('nlCast',p[0],p[2]),p,at(...b),at(...c),at(...d),UV(0,2.3,0,1),n,color);
    };
    // 以河道交點定中心。白米 95+150+95，南澳北溪從武塔端起 105+160+95。
    const towers=baimi?[210,360]:[105,265],W=baimi?9.63:12.14;
    for(let i=0;i<length;i+=10){
      const e=Math.min(length,i+10);
      const depth=u=>baimi?3.48+Math.max(0,1-Math.min(...towers.map(x=>Math.abs(x-u)))/61):2.91;
      const d0=depth(i),d1=depth(e);
      plane([i,-W,-d0],[i,W,-d0],[e,W,-d1],[e,-W,-d1],dark,[0,-1,0]);
      plane([i,-W,-.2],[i,W,-.2],[e,W,-.2],[e,-W,-.2],dark,[0,1,0]);
      for(const g of [-1,1]){
        const x=W*g,A=at(i,x,0),B=at(i,0,0),n=[A[0]-B[0],0,A[2]-B[2]];
        plane([i,x,-d0],[e,x,-d1],[e,x,-.12],[i,x,-.12],baimi?gray:cast,n);
        for(const y of [-.17,.78])beam([i,x,y],[e,x,y],y<0?.6:.16,cream);
        if(baimi)for(let j=0;j<6;j++){
          const l=i+j*(e-i)/6;
          beam([l,x,-d0+.23],[l+.24,x,-.38],.072,gray);
        }
      }
      if(i%80===0)yield;
    }
    for(const u of towers){
      const y=baimi?31.72:23;
      for(const sign of baimi?[-1,1]:[0]){
        const x=sign*(W-.83),start=at(u,x,-3.1);
        cylz('nlCast',start[0],start[2],start[1]-24,start[1]+1.74,2.03,2.484,cast,12);
        // 兩種不同收分的塔身。米粒輪廓中間膨出，南澳北溪塔頭往外張開。
        const section=j=>{
          const f=j/12,h=-1+(y+1)*f;
          const radius=baimi?2.72+Math.sin(f*Math.PI)*2.32-1.23*f:2.6+2.15*f*f;
          const c=baimi?x+Math.sin(f*Math.PI)*1.34*sign:0;
          return [[u-radius,c-1.19,h],[u+radius,c-1.19,h],[u+radius,c+1.19,h],[u-radius,c+1.19,h]];
        };
        for(let j=0;j<12;j++){
          const a=section(j),b=section(j+1);
          for(let i=0;i<4;i++){
            const k=(i+1)%4,A=at(...a[i]),B=at(...a[k]),C=at(u,x,0);
            plane(a[i],a[k],b[k],b[i],white,[(A[0]+B[0])*.5-C[0],0,(A[2]+B[2])*.5-C[2]]);
          }
        }
        plane(...section(12),cream,[0,1,0]);
        for(const d of [-1,1])for(let k=0;k<10;k++){
          const z=(baimi?34:27)+k*4.51;
          beam([u+d*.87,x,y-1.3-(9-k)*.836],[Math.max(1,Math.min(length-1,u+z*d)),x,.28],.203,white);
        }
        yield;
      }
    }
    if(baimi)for(let l=6;l<length;l+=37){
      if(l>115&&l<455)continue;
      const p=axis(l);
      cylz('nlCast',p[0],p[2],p[1]-19,p[1]-2.77,1.85,2.13,cast,12);
    }
  }

  // 和平溪「生」字造型電塔。位置直接取該張圖磚的輸電塔點，取代原來的格構塔。
  function hpTower(t,p){
    if(brOn||t.s[0]!==540000)return false;
    const [s,o]=offS(t,p);
    if(Math.abs(s-542272)>3||Math.abs(o+118.5)>2)return false;
    const {P,B,rod}=linkArt.frame(t),y=p[2]+12.3;
    // 塔體高 48 m，底面 16.5 m × 14.5 m，混凝土台座高度按 27:27.5 畫面比例。
    cylz('nlCast',p[0],p[1],p[2]-9,y-.96,6.62,4.47,cast,16);
    cylz('nlCast',p[0],p[1],y-2.4,y-.24,4.53,10.9,cast,16);
    B(s,o,y-.72,16.49,.85,18.1,dark,'nlCast');
    for(const a of [-1,1])for(const b of [-1,1]){
      for(let j=0;j<16;j++){
        const at=(u,d,w)=>{
          const f=u/16,k=1.13+6.64*(1-f)**2.76+2.23*f**6;
          const z=(.632+.34*(1-f)**2),x=(k+.322)*a,z0=k*.861*b;
          return P(s+x+d*z,o+z0+w*z*.762,y+48*f);
        };
        const point=(u,i)=>at(u,i===0||i===3?-1:1,i<2?-1:1);
        for(let i=0;i<4;i++){
          const k=(i+1)%4,A=point(j,i),D=point(j,k),m=at(j,0,0);
          quad(bl('col',p[0],p[1]),A,D,point(j+1,k),point(j+1,i),UV(0,1,0,1),
            [A[0]+D[0]-m[0]*2,0,A[2]+D[2]-m[2]*2],white);
        }
      }
      rod([s+a*.23,o+b*4.68,y],[s+2.97*a,o+2.62*b,y+20],.63,cream);
      rod([s+a*6.13,o+b*.22,y],[s+a*3.16,o+b*2.35,y+17],.69,cream);
    }
    for(const [h,w] of [[8,5.2],[17,3.4],[28,1.98],[37,2.46],[47.68,4.3]]){
      B(s,o,y+h,w*1.77,.32,w*2,cream);
      if(h<28)continue;
      for(const d of [-1,1]){
        rod([s,o,y+h],[s+d*6.67,o,y+h+.35],.295,gray);
        rod([s+d*1.51,o,y+h-1.73],[s+d*6.14,o,y+h+.35],.18,gray);
        if(h<47)rod([s+d*6.3,o,y+h+.28],[s+d*6.3,o,y+h-1.73],.21,dark);
      }
    }
    return true;
  }

  // 舊橋各孔之間有伸縮縫，墩身自上而下收分。橋位只作景物，沒有行車資料。
  function* outer(t,points,y,span,mode){
    const {P,rod,face}=linkArt.frame(t),a=points[0][0],b=points[points.length-1][0],pier=Math.round((b-a)/span);
    if(a>=t.s[1]||b<t.s[0])return;
    const x=s=>{
      let i=1;while(i+1<points.length&&points[i][0]<s)i++;
      const [l,f]=points[i-1],[r,g]=points[i];return f+(g-f)*(s-l)/(r-l);
    };
    const track=mode==='track',old=mode==='old',paint=old?[.195,.166,.127]:[.204,.21,.2];
    const at=(s,o,h)=>P(s,x(s)+o,h);
    for(let j=0;j<pier;j++){
      const u=a+(b-a)*j/pier,v=a+(b-a)*(j+1)/pier-.082;
      if((u+v)*.5<t.s[0]||(u+v)*.5>=t.s[1])continue;
      const q=gat('S',u);
      for(const d of [-1,1]){
        const width=1.885*d,normal=[q.nx*d,0,q.nz*d];
        for(const [k,h,m] of [[-1.61,1.23,paint],[-.387,.39,gray]]){
          const o=k===-1.61?1.28*d:width;
          face('nlCast',[u,x(u)+o,y+k],[v,x(v)+o,y+k],[v,x(v)+o,y+k+h],[u,x(u)+o,y+k+h],
            normal,m,(v-u)/4,.56);
        }
        bar('col',at(u,width,y-.08),at(v,width,y-.08),.116,old?dark:gray);
        if(!old){
          for(let s=u;s<v;s+=2.59)bar('col',at(s,width,y),at(s,width,y+.66),.068,dark);
          bar('col',at(u,width,y+.64),at(v,width,y+.64),.079,dark);
        }
      }
      const A=at(u,-1.886,y),B=at(v,-1.886,y);
      quad(bl('nlCast',A[0],A[2]),A,B,at(v,1.886,y),at(u,1.886,y),UV(0,4,0,1),[0,1,0],old?dark:cast);
      if(track){
        quad(bl('track',A[0],A[2]),at(u,-1.35,y+.015),at(u,1.35,y+.015),
          at(v,1.35,y+.015),at(v,-1.35,y+.015),UV(0,1,0,(v-u)/4.8),[0,1,0],[1,1,1]);
        for(const z of [-.534,.534])bar('col',at(u,z,y+.133),at(v+.082,z,y+.133),.092,gray);
      }
      for(const z of j===pier-1?[u,v]:[u]){
        const ground=Math.min(y-2.8,(mtY(t,z,x(z))??-6.8)-2.6),top=y-1.62;
        const p=at(z,0,0);
        box('nlCast',p[0],top-.68,p[2],4.26,.696,1.64,YAW(q),cast,4);
        const rect=[[-1.22,-.68],[1.22,-.68],[1.22,.68],[-1.22,.68]];
        for(let i=0;i<4;i++){
          const [x1,z1]=rect[i],[x2,z2]=rect[(i+1)%4];
          const e=at(z+z1,x1,top-.53),f=at(z+z2,x2,top-.53);
          quad(bl('nlCast',p[0],p[2]),e,f,at(z+z2*1.12,x2*1.38,ground),at(z+z1*1.12,x1*1.38,ground),
            UV(0,.77,0,1.93),[e[0]+f[0]-p[0]*2,0,e[2]+f[2]-p[2]*2],cast);
        }
      }
      if(j%6===0)yield;
    }
  }
  // 和平溪及高架段依原本的道路折線設梁。連續箱梁往墩柱處逐漸加深。
  function viaduct(t,q){
    const river=q.connector||q.s>541566&&q.s<541598,han=q.s>543419&&q.s<543504;
    const wuta=q.s>557156&&q.s<557219,dong=q.s>569874&&q.s<569921;
    if(brOn||q.w<10||!(river||han||wuta||dong))return false;
    // 漢本較外側的預留平行線與既有兩幅橋面重疊。
    if(han&&q.s>543490)return true;
    const n=q.p.length,W=river?4.31:5.68,m=river?12:7;
    // 27:12～27:32 兩幅高架的折點間距不同。沿橋長放緩縱坡，避免接縫前
    // 突然下降一層樓。跨鐵路處維持原梁下淨空，末端對回另一張圖磚的橋面。
    const span=[0];
    if(river&&!q.connector)for(let i=1;i<n;i++){
      span.push(span[i-1]+Math.hypot(q.p[i][0]-q.p[i-1][0],q.p[i][1]-q.p[i-1][1]));
    }
    const height=i=>{
      if(q.connector)return q.y[i];
      if(!river)return q.y[i]+1.17*Math.min(1,Math.min(i,n-1-i)/13);
      const land=q.s>541580?n-1:0,L=span[n-1],d=Math.abs(span[land]-span[i]);
      const u=Math.min(1,d/321,(L-d)/692);
      return q.y[i]+7.47*u*u*(3-2*u);
    };
    const points=q.p.map((p,i)=>{
      const a=q.p[Math.max(0,i-1)],b=q.p[Math.min(n-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
      const y=height(i);
      const g=q.g[i],k=(i+1)%m,h=Math.min(.75+Math.max(.02,y-g)*.5,
        1.97+(river?2.18:.97)*(Math.abs(k*2/m-1))**2);
      return {p,y,g,h,k,dx:dx/l,dz:dz/l,nx:-dz/l,nz:dx/l};
    });
    ribbon(q.k===2?'road2':'asph',q.p,points.map(p=>p.y),.028,-W+.28,W-.28,[1,16]);
    const at=(p,o,v)=>[p.p[0]+o*p.nx,p.y+v,p.p[1]+o*p.nz];
    for(let j=1;j<points.length;j++){
      const a=points[j-1],b=points[j],p=a.p;
      const band=(l,r,u,v,x,y,c,normal)=>{
        quad(bl('nlCast',p[0],p[1]),at(a,l,u),at(b,l,v),at(b,r,y),at(a,r,x),UV(0,1.56,0,.81),normal,c);
      };
      const width=W*.634;
      band(-width,width,-a.h,-b.h,-a.h,-b.h,[.35,.343,.308],[0,-1,0]);
      for(const d of [-1,1]){
        const edge=W*d,nm=[a.nx*d,0,a.nz*d];
        band(edge,edge,-.427,-.427,.91,.91,cream,nm);
        band(edge,width*d,-.427,-.427,-.75,-.75,cast,[0,-1,0]);
        band(width*d,width*d,-.75,-.75,-a.h,-b.h,cast,nm);
        bar('col',at(a,edge,.92),at(b,edge,.92),.152,gray);
        bar('col',at(a,edge,-.411),at(b,edge,-.411),.17,gray);
        if(river){
          bar('col',at(a,edge,1.24),at(b,edge,1.24),.061,gray);
          for(let i=0;i<3;i++){
            const p0=at(a,edge,.86),p1=at(b,edge,.86),bottom=p0.map((v,k)=>v+(p1[k]-v)*i/3);
            bar('col',bottom,[bottom[0],bottom[1]+.4,bottom[2]],.055,gray);
          }
        }
      }
      if(!a.k&&a.y-a.g>4.7&&(!TDG||TDG(p[0],p[1])>6.3)){
        const top=a.y-a.h,base=a.g-2.69,yaw=Math.atan2(-a.nz,a.nx);
        if(river)cylz('nlCast',p[0],p[1],base,top+.04,1.917,1.87,cast,18);
        else box('nlCast',p[0],base,p[1],3.62,top-base+.09,2.59,yaw,cast,5);
        box('nlCast',p[0],top-.75,p[1],W*1.34,.84,3.8,yaw,cast,3.65,false);
      }
    }
    return true;
  }
  // 橋邊檢修台對準實際電桿。支柱與外欄間留下可以看見河床的間隙。
  function* refuges(t){
    const {B,rod,P}=linkArt.frame(t);
    let n=0;
    for(const m of t.mast||[]){
      const [s,o]=offS(t,m);
      const tri=s>512648&&s<512884;
      if(!(tri||s>518155&&s<519163||s>541496&&s<542679||s>556162&&s<556637||s>559175&&s<559512))continue;
      if(Math.min(Math.abs(o),Math.abs(o-nOff(s)))>4.2)continue;
      if(tri&&o>1)continue;
      const d=o>0?1:-1,x=d<0?-3.12:nOff(s)+3.12;
      const steel=[.365,.383,.378],w=1.3;
      B(s,x+d*.71,-.364,1.79,.213,w*2.08,steel,'nlCast');
      for(const h of [.42,.912])rod([s-w,x+d*1.51,h],[s+w,x+d*1.51,h],.058,steel);
      for(const g of [-1,1]){
        const p=s+w*g;
        rod([p,x+d*1.51,-.32],[p,x+d*1.51,.92],.065,steel);
        rod([p,x+d*1.53,-.29],[p,x,-1.17],.124,dark);
        for(const h of [.42,.912])rod([p,x,h],[p,x+d*1.51,h],.05,steel);
      }
      if(++n%12===0)yield;
    }
  }
  // 豐村與中性區前後的兩座公路橋。取原道路折線最外緣，不移橋面和跨徑。
  function* fengcun(t){
    linkArt.init();
    const {B,rod,pole,face,P}=linkArt.frame(t);
    const net=[.217,.234,.231],paint=[.518,.502,.423];
    for(const path of t.mt.ov){
      const narrow=Math.abs(path.s-502292.7)<.8;
      if(!narrow&&Math.abs(path.s-501668.8)>.8)continue;
      const w=path.w/2+.5;
      for(let k=1;k<path.p.length;k++){
        const p=path.p[k-1],r=path.p[k],dx=r[0]-p[0],dz=r[1]-p[1],length=Math.hypot(dx,dz);
        const [s,x]=offS(t,p);
        if(length<.02||Math.abs(x)>46)continue;
        const q=gat('S',s),g=Math.sign(q.dx*dz-q.dz*dx),nx=-g*dz/length,nz=g*dx/length;
        const at=(u,y,d=0)=>[p[0]+dx*u+nx*(w+d),path.y[k-1]*(1-u)+path.y[k]*u+y,p[1]+dz*u+nz*(w+d)];
        const centreNet=Math.abs(x-3.5)<15;
        const n=Math.ceil(length/2.26),h=narrow?(centreNet?2.13:1.67):(centreNet?2.45:1.116);
        const c=narrow?(x< -19?[.574,.493,.171]:x< -6?[.163,.436,.415]:[.155,.302,.41]):net;
        for(const y of [.837,h])bar('col',at(0,y,-.119),at(1,y,-.119),.081,c);
        for(let j=0;j<n;j++){
          const u=j/n,v=(j+1)/n;
          bar('col',at(u,.81,-.119),at(u,h+.03,-.119),.069,c);
          if(!narrow){
            if(centreNet)bar('col',at(u,1.611,-.122),at(v,1.611,-.122),.064,net);
            continue;
          }
          quad(bl('fen',p[0],p[1]),at(u,.87,-.119),at(v,.87,-.119),at(v,h,-.119),at(u,h,-.119),
            UV(0,1.29,0,1),[nx,0,nz],c);
        }
        if(narrow&&Math.abs(x)<24){
          for(const j of [0,.5]){
            bar('col',at(j,.51),at(j,.51,1.268),.102,net);
            bar('col',at(j,-.33),at(j,.51,1.268),.072,net);
          }
          bar('col',at(0,.51,1.257),at(1,.51,1.257),.098,net);
        }
      }
      yield;
    }
    // 02:18 橋下雙墩、擴頭和分開的橫梁。舊道路模型只有遠在兩側的墩。
    const centre=x=>501670.07-x*.201;
    for(const x of [-6.844,11.341]){
      const s=centre(x);
      for(const v of [s-3.012,s+3.012]){
        pole(v,x,-2.06,5.015,1.146,cast,'nlCast',12);
        B(v,x,4.961,2.757,.78,2.754,cast,'nlCast');
      }
      B(s,x,5.65,2.961,.751,14.277,cast,'nlCast');
      B(s,x,6.266,3.106,.175,14.409,gray);
    }
    for(let d=-6;d<=6;d+=2.399){
      const beam=(x,y)=>[centre(x)+d,x,y];
      rod(beam(-12,6.304),beam(16.54,6.304),.386,dark);
      rod(beam(-12,6.083),beam(16.54,6.083),.117,gray);
    }
    lbox(t,'nlCast',501620.27,501649.43,-8.561,-8.134,-1.326,1.89,cast);
    lbox(t,'nlCast',501620.25,501649.53,-8.6,-7.94,1.874,2.117,gray);
    for(let s=501618;s<501644;s+=.688)B(s,-5.121,GY-.15,.153,1.292,.117,[.322,.169,.085]);
    for(let i=0;i<9;i++){
      const s=501634.28+i*1.647,x=13.472+rand217(s)*1.723,q=gat('S',s);
      card(...P(s,x,-.84),q.nx,q.nz,4.441,3.497+rand217(i),'ban',0,1,[.781,.951,.682]);
    }
    linkLine.number(t,501635.67,-3,1.932,'78/2A');
    yield;
    // 02:49 的兩面圓牌及菱形牌只見背面。
    linkLine.back(t,502340.22,-4.119,2.124,2);
    linkLine.back(t,502343.06,-4.032,1.988);
    // 03:12、03:17 橋外錯開的維修平台。主橋欄杆在平台入口留缺口。
    for(const [s,d] of [[502860.76,-1],[502989.24,1]]){
      const o=d<0?-3:11,x=o+d*1.809,v=s+3.948;
      lbox(t,'nlCast',s,v,Math.min(o,x),Math.max(o,x),-.475,-.151,cast);
      for(const u of [s,v]){
        rod([u,o,-.163],[u,x,-.163],.179,net);
        rod([u,o,-1.51],[u,x,-.284],.132,net);
        for(const a of [o,(o+x)/2,x])rod([u,a,-.168],[u,a,1.031],.066,white);
        for(const y of [.222,.613,1.004])rod([u,o,y],[u,x,y],.057,white);
      }
      for(const y of [.222,.613,1.004])rod([s,x,y],[v,x,y],.061,white);
      for(const u of [s+1.316,s+2.632])rod([u,x,-.122],[u,x,1],.063,white);
    }
    for(const [s,o] of [[502849.68,-15.81],[502861.05,-26.22]]){
      pole(s,o,-5.85,1.24,.092,net);
      rod([s,o,1.198],[s-1.19,o,1.523],.063,paint);
      B(s-1.334,o,1.45,.296,.121,.579,gray);
    }
    // 03:12 灰色桿上的兩行號碼。依圖磚實際門架中心固定於柱面。
    linkLine.number(t,502850.63,-3,2.548,'76/34');
    yield;
    // 03:23 斜交的公路箱涵沿用 48 m 的外形，右牆向洞外延伸。
    const a=503148,b=503196,at=(s,x,y)=>[s-.62*(x-4),x,y],q=gat('S',a);
    for(let x=-34;x<44;x+=6){
      for(const d of [-1,1]){
        const y=d>0?8.225:6.5;
        face('nlCast',at(a,x,y),at(b,x,y),at(b,x+6,y),at(a,x+6,y),[0,d,0],d>0?cast:[.318,.291,.246],8,1);
        const u=d>0?b:a,normal=[q.dx*d,0,q.dz*d];
        face('nlCast',at(u,x,6.407),at(u,x+6,6.407),at(u,x+6,8.569),at(u,x,8.569),normal,cast,2,.82);
        rod(at(u,x,6.41),at(u,x+6,6.41),.125,char);
        rod(at(u,x,8.577),at(u,x+6,8.577),.161,gray);
        rod(at(u,x,9.959),at(u,x+6,9.959),.069,net);
        for(const z of [x,x+2,x+4])rod(at(u,z,8.599),at(u,z,9.978),.081,net);
        face('fen3',at(u,x,8.561),at(u,x+6,8.561),at(u,x+6,9.97),at(u,x,9.97),normal,net,3.6,1);
      }
    }
    // 路面下分開畫兩側內牆，牆面法向朝軌道。左右洞外收邊的長度不同。
    for(const [x,u,v] of [[-6.63,503154.58,503202.59],[12.101,503124.91,503216.37]]){
      lbox(t,'nlPortal',u,v,x-.203,x+.203,-1.781,6.61,[.613,.585,.556],6.78);
      lbox(t,'nlCast',u,v,x-.286,x+.286,6.47,6.779,gray);
      for(const s of [u,v])B(s,x,-.784,.72,7.56,.78,cast,'nlCast');
    }
    for(const u of [a+.49,a+9.8,a+19.6,b-18.8,b-9.6,b-.56])
      rod(at(u,-6.61,6.453),at(u,12.15,6.453),.319,dark);
    // 左側斜坡撐到洞頂，護網以後才是平地。藤蔓分段垂在外側。
    const flank=(s,u)=>{
      const h=Math.min(1,(s-503118)/36);
      return [s,-4.951-u*(8.249-h*4.783),-.784+(7.496+rand217(s)*.47)*h*Math.min(1,u*1.3)];
    };
    for(let i=0;i<10;i++){
      const u=503118+i*3.74,v=u+3.74;
      for(const z of [0,.5])face('grass',flank(u,z),flank(v,z),flank(v,z+.5),flank(u,z+.5),[0,1,0],[.568,.665,.331],.76,1.067);
      const [s,x,y]=flank(u,.69);
      if(i>3){
        const [e,o,h]=flank(v,.69);
        rod([s,x,y],[e,o,h],.154,cast);
        rod([s,x,y+.918],[e,o,h+.918],.081,[.228,.446,.055]);
        B(s,x,y-.106,.118,1.253,.093,net);
        face('fen3',[s,x,y],[e,o,h],[e,o,h+.85],[s,x,y+.85],[q.nx,0,q.nz],[.351,.593,.225],3,1);
      }
      for(let j=0;j<5;j++){
        const z=.075+j*.146,p=flank(u+rand217(u+j)*3,z),r=rand217(v+j);
        p[2]-=.581;
        linkTerrain.leaf(P(...p),Math.atan2(q.dz,q.dx)+r*.94-.47,3.642+r,1.743+r,u+j,[.871,1.093,.518]);
      }
    }
    yield;
    for(const [x0,x1] of [[-6.58,-2.77],[9.841,12.09]])
      lbox(t,'nlCast',503155,503201,x0,x1,-1.357,-.257,[.279,.26,.223]);
    // 03:26 桿上藍框白底北埔小牌。依現有電車線桿的座標貼附。
    linkArt.alongName(t,503255.62,-3,2.65,.563,.415,'beipuMast',(c,W,H)=>{
      c.fillStyle='#f3f2ec';c.fillRect(0,0,W,H);c.strokeStyle='#164479';c.lineWidth=4;c.strokeRect(4,4,W-8,H-8);
      tx_(c,'北埔',W*.5,H*.538,H*.492,'#164479',660);
    },.427);
  }
  function* build(t){
    if(brOn)return;
    if(t.s[0]===501600)yield*fengcun(t);
    yield*cable(t);
    if(t.s[1]>512600&&t.s[0]<559520)yield*refuges(t);
    yield*outer(t,[[541527,-21.4],[542226,-21.95],[542640,-22.2]],-1.17,20.4,'old');
    yield*outer(t,[[556150,100.9],[556310,54.2],[556406,36.4],[556438,32.5],[556502,26.8],[556598,21],[556629,20]],-1.53,20.6,'old');
    yield*outer(t,[[569539.6,-58.63],[569578.5,-51.84],[569635,-40.22],[569656,-34.71],[569711,-20.41],[569739.8,-13.06]],-1.6,20.4,'old');
    yield*outer(t,[[575359.4,-11.98],[575517.7,-12.82]],-.385,23,'track');
  }
  function heren(t,s,side){
    const base=side<0?0:nOff(s);
    // 道岔附近不跳到消失的外股，用相鄰圖磚已量得的線形接回正線。
    const A=side<0?[[532460,-9.68],[532515,-8.7],[532563,-7.48],[532598,-5.28],[532643,-3.3]]:
      [[532460,19.64],[532507,16.77],[532537,12.53],[532568,8.38],[532609,7.4]];
    let d=base+side*3.41;
    for(let j=1;j<A.length;j++)if(s<=A[j][0]){
      const [u,l]=A[j-1],[v,r]=A[j];
      d=l+(r-l)*Math.max(0,s-u)/(v-u);break;
    }
    return d;
  }
  return {prepare,groundRoad,viaduct,hpTower,build,heren};
})();
