// 217 次逆行 14:42～45:20。洞身沿原本兩股的實際弧長建模，分洞時沿用 LFn。
const linkTunnel=(()=>{
  // 依影片的通過時間換算，約有一秒誤差。兩側退縮與小避車洞分開建模。
  // 前三座洞只能看出側壁後退，沒有證據通往另一股，所以保持封閉。
  const wideRight=[523821,524095,524418,524606,524933,525117,525305,525601,525897,
    526613,526907,527200,527599,527892,528185,529071,529428,529750,530072,530381,530649,530922];
  const wideLeft=[524794,527333,530004];
  const bays=[...wideRight.map(s=>[s,1]),...wideLeft.map(s=>[s,-1])];
  const lights=[577030.4,577118.6]; // 44:42.6、44:45.4 新蘇澳二號右側兩個採光洞
  const pockets=[
    [533016,1],[533733,-1],[533835,-1],[534146,-1],
    [557548,1],[559140,-1],[562826,1],[564927,1],
    [569324,1],[569436,1],[569453,-1],
    [570975,-1,3.3,'box'],...lights.map(s=>[s,1,2.2,'light'])
  ];
  const toLight=s=>Math.min(Math.abs(s-lights[0]),Math.abs(s-lights[1]));
  const active=(t,r)=>linkTerrain.active(t)&&r[0]>523000&&r[0]<579300&&r[4]!==22&&r[2]==='bore';
  // 頂點色的第 4 個位元組記錄天空可見度。128 是洞深處，255 是明線，側窗從 128 降到 0。
  // 只處理這段的不透明材質，頭燈照度仍由原本的兩種燈光和日夜控制。
  function lighting(m,name,wall=false){
    const prev=m.onBeforeCompile;
    m.customProgramCacheKey=()=>'nr-'+name;
    m.onBeforeCompile=shader=>{
      prev.call(m,shader);
      shader.uniforms.linkNight=uN;shader.uniforms.linkLamp=uHL;
      const lights=THREE.ShaderChunk.lights_fragment_begin.replace(
        'getDirectionalLightInfo( directionalLight, directLight );',
        'getDirectionalLightInfo( directionalLight, directLight );directLight.color*=outside;');
      shader.fragmentShader='uniform float linkNight,linkLamp;\n'+shader.fragmentShader
        .replace('#include <color_fragment>',`
          #include <color_fragment>
          float daylight=(vColor.a*255.-128.)/127.;
          float outside=clamp(daylight,0.,1.);
          float windowLight=clamp(-daylight,0.,1.)*(1.-linkNight);
          float rangeToEye=length(vViewPosition);
          diffuseColor.a=1.;
        `)
        .replace('#include <lights_fragment_begin>',lights)
        .replace('#include <lights_fragment_end>',`
          #include <lights_fragment_end>
          reflectedLight.indirectDiffuse*=.074+.053*(1.-linkNight)*(1.-outside)+.926*outside;
          reflectedLight.indirectSpecular*=.07+outside*(.93-.64*linkNight);
          float reflected=linkLamp*(1.-outside)*smoothstep(1.,9.,rangeToEye)*(1.-smoothstep(14.,72.,rangeToEye));
          reflectedLight.indirectDiffuse+=vec3(.28,1.48,2.83)*diffuseColor.rgb*windowLight;
          ${wall?'':'reflectedLight.indirectDiffuse+=vec3(.0,.08,.183)*windowLight;'}
          ${wall?`
            float seam=1.-smoothstep(.002,.014,abs(fract(vMapUv.x*.7+.5)-.5));
            seam*=1.-smoothstep(45.,110.,rangeToEye);
            reflectedLight.directDiffuse*=1.62-.58*seam;
            reflectedLight.indirectDiffuse+=vec3(.376,.325,.272)*reflected*diffuseColor.rgb;
            reflectedLight.indirectDiffuse*=1.-.44*seam;
          `:`
            reflectedLight.indirectDiffuse+=vec3(.068,.059,.047)*reflected*diffuseColor.rgb;
            reflectedLight.indirectSpecular+=vec3(.19,.17,.145)*reflected;
          `}
        `);
    };
    NOCAST.add(name);
  }
  function init(){
    if(M.nlBore)return;
    linkArt.init();
    M.nlBore=L({map:M.nlCast.map});
    lighting(M.nlBore,'nlBore',true);
    M.nlBallast=M.ballast.clone();
    M.nlBallast.onBeforeCompile=M.ballast.onBeforeCompile;
    lighting(M.nlBallast,'nlBallast');
    M.nlSteel=M.rail.clone();
    M.nlSteel.vertexColors=true;
    M.nlSteel.onBeforeRender=()=>{M.nlSteel.envMapIntensity=M.rail.envMapIntensity};
    lighting(M.nlSteel,'nlSteel');
    M.nlDaylight=L({map:M.cnp.map,side:THREE.DoubleSide});
    M.nlDaylight.onBeforeCompile=shader=>{
      shader.uniforms.linkNight=uN;
      shader.fragmentShader='uniform float linkNight;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*2.55*(1.-linkNight);');
    };
    NOCAST.add('nlDaylight');
  }

  // 道碴多邊形偶有跨越數百公尺的三角形。只在採光轉折附近沿斷面切開，
  // 否則亮部會從洞外一直拉進洞內。原頂點、貼圖比例和軌道幾何都保持原位。
  function splitBed(b,position,cuts){
    if(!cuts.length)return;
    const loc=Float64Array.from({length:b.k},(_,i)=>position(b.p[i*3],b.p[i*3+2])[0]);
    const next=[],s=Array.from(loc);
    const vertex=(a,d,x)=>{
      const u=(x-s[a])/(s[d]-s[a]);
      for(const src of [b.p,b.n,b.c,b.u]){
        const dim=src===b.u?2:3;
        for(let k=0;k<dim;k++)src.push(src[a*dim+k]*(1-u)+src[d*dim+k]*u);
      }
      s.push(x);return b.k++;
    };
    const emit=p=>{for(let i=2;i<p.length;i++)next.push(p[0],p[i-1],p[i])};
    for(let i=0;i<b.i.length;i+=3){
      let p=[b.i[i],b.i[i+1],b.i[i+2]];
      const [a,c,d]=p,lo=Math.min(s[a],s[c],s[d]),hi=Math.max(s[a],s[c],s[d]);
      if(hi-lo>5)for(const x of cuts){
        if(x<=lo+.01||x>=hi-.01)continue;
        const left=[],right=[];
        for(let j=0;j<p.length;j++){
          const u=p[j],v=p[(j+1)%p.length];
          if(s[u]<=x)left.push(u);
          if(s[u]>=x)right.push(u);
          if((s[u]-x)*(s[v]-x)<0){
            const k=vertex(u,v,x);
            left.push(k);right.push(k);
          }
        }
        emit(left);p=right;
      }
      emit(p);
    }
    b.i=next;
  }

  // 以附近斷面的切線投影取 S，分線區則各取自己的洞口。快取只活在同一塊圖磚。
  // 站房、天橋等橫跨軌面的構造也要同時遮到兩股鋼軌及石碴，不能只塗黑兩股中間。
  const overhead=[
    [501662,501676,-14,20,.645],[502291,502323,-11,18,.73],
    [501564,501571,-8.75,14.55,.673],[503149,503196,-7.5,15.5,.836],
    [517376,517404,-17,21,.83],[520995.7,521001.3,-7,11,.59],[523120.5,523133.5,-6,25,.88],
    [540722.29,540730.85,-14,18,.524],[540926.17,540934.67,-14,18,.537],
    [541558,541617,-15,23,.71],[543416,543442,-12,23,.63],[543469,543502,-12,19,.63],
    [557157,557176,-12,18,.68],[557199,557222,-12,18,.68],
    [569875,569893,-11,13,.68],[569896,569912,-11,14,.66],
    [500507,500553,-16,41,.73],[557316.75,557319.85,-6.2,18.5,.52],[574844.6,574849.3,-7,14,.62],
    [578971.5,578977.5,-9,14,.68],[579359.5,579443.5,-9,16,.77],[580019,580052,-37,39,.81]
  ];
  function* cover(t){
    const overheads=overhead.filter(([a,b])=>t.s[1]>a&&t.s[0]<b);
    if(!overheads.length&&t.s[1]<523480)return;
    const inside=r=>r[1]>=t.s[0]-30&&r[0]<t.s[1]+30&&r[4]!==22;
    const A=LI.mt.filter(inside),B=LI.tn.filter(inside);
    if(!A.length&&!B.length&&!overheads.length)return;
    init();
    const cache=new Map();
    const position=(x,z)=>{
      const key=Math.floor(x/18)+Math.floor(z/18)*8192;
      let q=cache.get(key);
      if(!q){
        const s=ptN(t,x,z);q=gat('S',s);q.dist=s;cache.set(key,q);
      }
      x+=t.o[0]-q.gx;z+=t.o[1]-q.gz;
      const s=q.dist+x*q.dx+z*q.dz,o=x*q.nx+z*q.nz,n=nOff(s);
      return [s,o,n];
    };
    const cuts=[...A,...B].flatMap(r=>[-3,1,7,16,31].flatMap(d=>[r[0]+d,r[1]-d]));
    if(t.s[0]===576000)for(const u of lights)for(const d of [-11,-5,-2,2,5,11])cuts.push(u+d);
    for(const [a,b] of overheads)cuts.push(a-2,a+2,b-2,b+2);
    cuts.sort((a,b)=>a-b);
    const project=(x,y,z)=>{
      const [s,o,n]=position(x,z),far=n>12&&o>n/2;
      for(const r of far?B:A){
        const d=Math.min(s-r[0],r[1]-s);
        if(d< -3)continue;
        if(r[4]===21)return 154+Math.round(101*Math.min(1,Math.max(0,1-(r[1]-s)/19)));
        if(!far&&toLight(s)<13){
          const w=Math.max(0,(toLight(s)-1.1)/(o>0?2.05:3.2));
          const gain=Math.min(1,1.22-.144*Math.max(0,y-1));
          return 128-Math.round(128*gain/(1+w*w*w));
        }
        const atEnd=r[5]?.f1&&s>r[1]-28;
        const f=Math.min(1,Math.max(0,(d+3)/(atEnd?17:37)));
        return 128+Math.round((atEnd?26:127)*(1-f)**2);
      }
      for(const [a,b,left,right,opacity] of overheads){
        const d=Math.min(s-a,b-s,o-left,right-o);
        if(d>=-2)return 255-Math.round(127*opacity*Math.min(1,(d+2)/4));
      }
      return 255;
    };
    for(const [key,b] of [...BK]){
      const mat=key.split('|')[0];
      if(!['nlBore','track217','ballast','rail'].includes(mat))continue;
      if(mat==='ballast')splitBed(b,position,cuts);
      const exterior=mat!=='nlBore',sky=new Uint8Array(b.k);
      let shaded=false;
      for(let j=0;j<b.k;j++){
        const i=j*3;
        const a=sky[j]=project(b.p[i],b.p[i+1],b.p[i+2]);
        if(a<255)shaded=true;
        if(j%4096===4095)yield;
      }
      if(!shaded&&exterior)continue;
      b.sky=sky;
      if(mat==='rail'||mat==='ballast'){
        if(mat==='rail')b.c.fill(2);
        BK.set((mat==='rail'?'nlSteel':'nlBallast')+key.slice(mat.length),b);
        BK.delete(key);
      }
    }
  }
  function pocket(t,[s,d,half=1.37,form],two){
    const a=s-half,b=s+half,x=two?(d>0?nOff(s)+3.6:-3.6):d*2.95;
    const {P,B,rod,face}=linkArt.frame(t),q=gat('S',s),sky=form==='light',square=form==='box';
    const height=two?2.606:3.51,h=sky?2.1:square?2.92:1.22,rise=sky?1.34:.93;
    const depth=sky?1.32:square?2.73:1.64;
    const deep=x+d*depth,normal=[-d*q.nx,0,-d*q.nz];
    const shade=sky?[.37,.366,.337]:[.172,.164,.145],dark=[.039,.037,.032];
    const path=[[a,-.48],[a,h]];
    const steps=square?1:12;
    for(let j=1;j<steps;j++){
      const arc=Math.PI*j/steps;
      path.push([s-half*Math.cos(arc),h+rise*Math.sin(arc)]);
    }
    path.push([b,h],[b,-.48]);
    for(let j=1;j<path.length;j++){
      const [u,y]=path[j-1],[v,z]=path[j];
      if(v>u)face('nlBore',[u,x,y],[v,x,z],[v,x,height],[u,x,height],
        normal,greyConcrete,(v-u)*.5,.51);
      face('nlBore',[u,x,y],[u,deep,y],[v,deep,z],[v,x,z],
        [q.dx*(s-(u+v)*.5),v>u?-1:0,q.dz*(s-(u+v)*.5)],shade,depth*.35,.43);
    }
    const o=deep-d*.024;
    face(sky?'nlDaylight':'nlBore',[a,o,-.5],[b,o,-.5],[b,o,height],[a,o,height],
      normal,sky?[.137,.62,.59]:dark,.84,.88);
    B(s,(deep+x)/2,-.32,depth,.146,b-a,shade,'nlBore');
    if(sky){
      for(const y of [.55,.93])rod([a,x+.97,y],[b,x+.97,y],.06,greyConcrete);
      for(const p of [a+.46,s,b-.46])B(p,x+.97,-.15,.07,1.11,.07,greyConcrete);
    }
  }
  const greyConcrete=[.42,.423,.412];
  // 保持開口與舊洞口的內輪廓相同。用橢圓的梯度做法線，側壁和拱頂接縫連續。
  function* bore(t,r,a,b){
    init();
    const two=r[4]===18,N=mob?14:20;
    const side=two?r[3]==='新和平隧道'?[-1,1]:[-1]:r[3]==='南澳隧道'?[-1]:[1];
    const near=LF===LFn?[]:bays.filter(([z])=>z>a-12&&z<b+12);
    const openings=LF===LFn?[]:pockets.filter(([z])=>z>a-4&&z<b+4);
    const recess=(s,x)=>{
      for(const [z,d] of near){
        const f=Math.min(1,Math.max(0,(9-Math.abs(s-z))/3.8));
        if(f>0)return d*f*(x*d>0?1.25+.91*Math.abs(x):0);
      }
      return 0;
    };
    const win=r[3]==='新蘇澳二號隧道'&&LF!==LFn;
    const ring=s=>{
      const d=two?nOff(s):0,center=d/2,w=two?center+3.6:2.95,
        h=two?2.6:3.5,up=two?5.5:3.25;
      const A=[[-w+center+recess(s,-1),-.75,1,0]];
      for(let j=0;j<=N;j++){
        const q=Math.PI*j/N,x=Math.cos(q),y=Math.sin(q),n=Math.hypot(x*up,y*w);
        A.push([center-x*w+recess(s,-x)*Math.min(1,Math.abs(x)*2),h+up*y,x*up/n,-y*w/n]);
      }
      A.push([w+center+recess(s,1),-.75,-1,0]);return A;
    };
    const span=[a,b];
    const cutAt=s=>{if(s>a+.01&&s<b-.01)span.push(s)};
    if(win)for(const u of lights)for(const d of [-11,-6,-3,3,6,11])cutAt(u+d);
    for(const [u] of near)for(const d of [-9,-5.2,5.2,9])cutAt(u+d);
    for(const [u,,half=1.37] of openings){cutAt(u-half);cutAt(u+half)}
    const gap=s=>openings.find(([u,,half=1.37])=>Math.abs(u-s)<half);
    const step=mob?12:9;
    for(let s=Math.ceil((a-r[0]+.001)/step)*step+r[0];s<b-.01;s+=step)
      if(!gap(s))cutAt(s);
    span.sort((a,b)=>a-b);
    const uv=s=>Math.min(s-r[0],r[1]-s)/6;
    const {P,B,rod,face}=linkArt.frame(t);
    const band=(s,c)=>win?c.map((v,k)=>v+[.06,.24,.21][k]*Math.exp(-toLight(s)/4)):c;
    for(let i=1;i<span.length;i++){
      const s=span[i-1],e=span[i],m=(s+e)/2;
      if(e-s<.01)continue;
      const R=ring(s),S=ring(e),p=LF(t,s,0),q=LF(t,e,0);
      const at=(p,v)=>[p[0]+v[0]*p[3].nx,v[1],p[2]+v[0]*p[3].nz];
      const normal=(p,v)=>[p[3].nx*v[2],v[3],p[3].nz*v[2]];
      const open=gap(m)?.[1];
      const buf=bl('nlBore',p[0],p[2]);let run=0;
      const age=.83+.18*rand217(Math.floor(m/7));
      for(let j=0;j<R.length-1;j++){
        const A=R[j],B0=R[j+1],u=run;
        run+=Math.hypot(A[0]-B0[0],A[1]-B0[1])/5;
        if(open===1&&j===R.length-2||open===-1&&j===0)continue;
        const c=(j===0||j===R.length-2)?[.45,.414,.37]:[.40,.37,.331];
        const color=linkArt.scale(band(m,c),age);
        quad(buf,at(p,A),at(q,S[j]),at(q,S[j+1]),at(p,B0),UV(uv(s),uv(e),u,run),normal(p,A),color);
        const ns=[normal(p,A),normal(q,S[j]),normal(q,S[j+1]),normal(p,B0)];
        for(let k=0;k<4;k++)for(let j=0;j<3;j++)buf.n[buf.n.length-12+3*k+j]=ns[k][j];
      }
      const x0=two?-3.6:-2.95,x1=two?nOff(m)+3.6:2.95;
      // 底板要跟著兩端的實際洞寬，不能在凹壁下方漏出天空。
      quad(buf,P(s,R[0][0],-.62),P(s,R[R.length-1][0],-.62),P(e,S[S.length-1][0],-.62),P(e,S[0][0],-.62),
        UV(uv(s),uv(e),0,1),[0,1,0],[.2,.19,.17]);
      for(const d of [-1,1]){
        const x=d<0?x0:x1,edge=x-.37*d;
        lbox(t,'nlBore',s,e,edge-.37,edge+.37,-.63,-.175,[.178,.162,.145]);
        const guanyin=r[3]==='新觀音隧道'&&Math.min(m-r[0],r[1]-m)<94;
        if(!side.includes(d)&&!guanyin||open===d)continue;
        for(const y of [1.04,1.31,1.65,2.25])rod([s,x-d*.15,y],[e,x-d*.15,y],.062,[.023,.019,.018]);
        if(e-s>=4)for(const y of [1,1.61,2.21])B(m,x-d*.16,y,.31,.062,.08,[.156,.14,.113]);
      }
      const top=two?8.1:6.75,c=(x0+x1)/2;
      rod([s,c,top-.13],[e,c,top-.13],.14,[.055,.049,.042]);
      // 影片中有分環接縫、走道和壁上的反光片，不補推測的里程數字。
      if(e-s>3){
        if(open!==-1&&!near.some(([z,d])=>d===-1&&Math.abs(m-z)<9))
          B(m,x0+.075,.57,.055,.165,.31,[.62,.575,.425]);
        if(!mob||i%2===1)for(let j=1;j<R.length-2;j++)
          bar('col',at(p,R[j]),at(p,R[j+1]),.033,[.026,.023,.021]);
      }
      if(i%6===0)yield;
    }
    for(const p of openings)if(p[0]>=a&&p[0]<b)pocket(t,p,two);
    if(LF===LFn)return;
    // 44:27.9 洞身斷面變化，向內凸起的襯砌。16:15 與 45:13、45:17 反光片成列。
    if(a<=576571&&b>576571){
      const points=ring(576571);
      for(let j=1;j<points.length;j++){
        const at=([x,y])=>P(576571,x,y);
        bar('nlBore',at(points[j-1]),at(points[j]),.266,[.66,.65,.61]);
      }
    }
    for(const [s,n] of [[525472,6],[530892,1],[577944,2],[578054,2]])if(a<=s&&b>s)
      for(let j=0;j<n;j++){
        const y=.47+j*.145;
        if(s!==525472){B(s,-2.88,y,.094,.083,.18,[1.23,.512,.086]);continue}
        const q=gat('S',s);
        face('col',[s,-2.911,y],[s,-2.766,y],[s,-2.838,y+.12],[s,-2.838,y+.12],
          [-q.dx,.02,-q.dz],[1.39,.384,.028]);
      }
  }
  return {active,bore,cover,lighting,init};
})();
