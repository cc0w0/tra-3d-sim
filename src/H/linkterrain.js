// 北迴線的森林、岩面及海岸。地形仍取各圖磚高程，色帶按 217 前方展望分區。
// 層次由坡度與實際世界座標決定，切換圖磚或反向行駛不重新抽樣。
const linkTerrain=(()=>{
  const active=t=>!brOn&&t.s[0]>=499200&&t.s[0]<580134;
  function init(){
    if(M.nlForest)return;
    linkArt.init();
    // 兩種不規則的細枝葉叢。邊緣留透明餘量，從正面看不會露出樹片的直線底邊。
    const leaves=linkArt.texture(512,(ctx,w,R)=>{
      for(let j=0;j<4;j++){
        ctx.save();ctx.translate(128+256*(j%2),128+256*Math.floor(j/2));
        for(let e=0;e<65;e++){
          const angle=R()*Math.PI*2,d=R()**.54*88,x=d*Math.cos(angle),y=d*Math.sin(angle)*.87;
          const hue=67+R()*26,lit=13+e*.25+R()*7-y*.062;
          ctx.strokeStyle='hsl(65,27%,18%)';ctx.lineWidth=.9;
          ctx.beginPath();ctx.moveTo(x*.35,y*.13+6);ctx.lineTo(x,y);ctx.stroke();
          for(let i=0;i<36;i++){
            const b=R()*Math.PI*2,rad=R()**.55*23,dx=Math.cos(b)*rad,dy=Math.sin(b)*rad;
            const l=lit+R()*8-dy*.22;
            ctx.fillStyle='hsl('+hue+','+(27+R()*27)+'%,'+l+'%)';
            ctx.beginPath();ctx.ellipse(x+dx,y+dy,2+R()*4,1.4+R()*1.6,b,0,2*Math.PI);ctx.fill();
          }
        }
        ctx.restore();
      }
    });
    M.nlLeaf=L({map:leaves,alphaTest:.38,side:THREE.DoubleSide});
    M.nlLeaf.onBeforeCompile=M.veg.onBeforeCompile;
    M.nlLeaf.alphaToCoverage=true;
    NOCAST.add('nlLeaf');
    // 以平滑雜訊的不同尺度切分樹冠、樹影、岩層和砂石沖刷。
    const n=256,raw=new Uint8Array(n*n*4);
    let seed=2207;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<raw.length;i+=4){
      raw[i]=random()*255;raw[i+1]=random()*255;raw[i+2]=random()*255;raw[i+3]=255;
    }
    const noise=new THREE.DataTexture(raw,n,n);
    noise.wrapS=noise.wrapT=THREE.RepeatWrapping;noise.magFilter=THREE.LinearFilter;
    noise.minFilter=THREE.LinearMipmapLinearFilter;noise.generateMipmaps=true;noise.needsUpdate=true;
    const patch=(m,code)=>{
      m.onBeforeCompile=shader=>{
        shader.uniforms.nlNoise={value:noise};
        shader.vertexShader='varying vec3 nlP;varying vec3 nlN;\n'+shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n nlP=position;nlN=normal;');
        shader.fragmentShader='varying vec3 nlP;varying vec3 nlN;uniform sampler2D nlNoise;\n'+
          shader.fragmentShader.replace('#include <map_fragment>',code);
      };
    };
    M.nlForest=L({map:M.cnp.map,side:THREE.DoubleSide});
    patch(M.nlForest,`
      vec2 uv=vMapUv;
      vec2 w=texture2D(nlNoise,uv*.0031).rg;
      vec2 f=uv+vec2(w.y-.5,w.x-.5)*.53;
      float high=texture2D(nlNoise,uv*.0205).g;
      float crown=texture2D(nlNoise,uv*.049).r;
      float macro=texture2D(nlNoise,uv*.00089).b;
      vec3 a=texture2D(map,f*.39).rgb;
      vec3 b=texture2D(map,vec2(f.y,-f.x)*.137+.35).rgb;
      vec3 shrub=texture2D(map,vec2(f.y+f.x*.41,f.x-f.y*.69)*1.58).rgb;
      vec3 trees=mix(mix(a,b,.46),shrub,.23+.17*high);
      float depth=smoothstep(195.,1350.,length(vViewPosition));
      vec2 canopyPos=(nlP.xz+nlP.y*vec2(.23,.56))*.0014;
      float treeTop=texture2D(nlNoise,canopyPos*1.75+macro*.17).b;
      float grove=texture2D(nlNoise,canopyPos*.129).g;
      trees*=.62+treeTop*.45+grove*.34;
      trees+=vec3(.008,.019,.004)*smoothstep(.44,.77,grove);
      float grey=smoothstep(.47,.95,1.-abs(nlN.y))*.34;
      float light=.65+.56*high+.27*crown-.22*w.x;
      vec3 leaves=mix(vec3(.96,1.02,.97),vec3(1.27,1.17,.72),w.y);
      vec3 woods=trees*leaves*light+vec3(.009,.015,.014);
      vec3 rock=vec3(.27,.247,.222)*(.48+.59*high+.13*crown);
      float ledge=smoothstep(.63,.89,grey+.48*w.x-.24*macro+.31*high);
      vec3 base=mix(woods,rock,ledge*.84);
      base=mix(base,vec3(.059,.079,.108)+base*.77,.48*depth);
      diffuseColor.rgb*=base;
    `);
    // 自己的程序快取鍵，避免著色器程式被其他圖磚的同型材質共用。
    const forest=M.nlForest.onBeforeCompile;
    M.nlForest.onBeforeCompile=shader=>{
      forest(shader);
      shader.uniforms.linkNight=uN;
      shader.fragmentShader='uniform float linkNight;\n'+shader.fragmentShader.replace('#include <lights_fragment_end>',
        '#include <lights_fragment_end>\n reflectedLight.indirectDiffuse+=diffuseColor.rgb*(.14+.18*(1.-abs(nlN.y)))*(1.-linkNight);');
    };
    M.nlForest.customProgramCacheKey=()=>'nr-hill';
    const shingle=linkArt.texture(512,(c,n,R)=>{
      c.fillStyle='#988f80';c.fillRect(0,0,n,n);
      for(let i=0;i<7300;i++){
        const x=R()*n,y=R()*n,a=R()*3.14,r=1.3+R()**3*8,k=79+R()*166;
        c.fillStyle='#261e18a1';c.beginPath();c.ellipse(x+1.62,y+2.31,r,r*.62,a,0,6.29);c.fill();
        c.fillStyle='rgb('+k+','+(k-3)+','+(k-7)+')';
        c.beginPath();c.ellipse(x,y,r,r*.61,a,0,6.29);c.fill();
        if(r>3.7){c.fillStyle='#fff8e656';c.beginPath();c.ellipse(x-r*.12,y-r*.13,r*.43,r*.22,a,0,6.29);c.fill()}
      }
    });
    M.nlGravel=L({map:shingle});
    patch(M.nlGravel,`
      vec2 p=nlP.xz+nlP.y*vec2(.4,-.74);
      float broad=texture2D(nlNoise,p/15000.).r;
      float fan=texture2D(nlNoise,vec2(p.x*.14+p.y*.29,p.y*.11-p.x*.40)/1953.).g;
      float shock=texture2D(nlNoise,p*.00378+fan*.042).b;
      vec2 q=p/47.+vec2(shock,fan)*.024;
      vec3 fines=texture2D(map,p.yx*.094+.73).rgb;
      vec3 pebble=texture2D(map,q).rgb;
      vec3 stone=mix(pebble,fines,.25+.37*broad);
      vec3 dry=mix(vec3(.89,.934,1.01),vec3(1.03,.984,.87),broad);
      float wash=smoothstep(.23,.88,fan*.83+.35*shock);
      vec3 wet=vec3(.46,.49,.51);
      diffuseColor.rgb*=(vec3(.057)+stone*1.33)*mix(wet,dry,.13+wash*.87);
    `);
    M.nlGravel.customProgramCacheKey=()=>'nr-gravel';
    M.nlStream=L({map:noise,side:THREE.DoubleSide});
    patch(M.nlStream,`
      vec2 p=nlP.xz;
      float d=length(vViewPosition);
      float front=texture2D(nlNoise,vec2(p.y+.32*p.x,.25*p.x)*.0117).g;
      float gloss=texture2D(nlNoise,p*.0031).r;
      float current=texture2D(nlNoise,p*.00038).b;
      float ripple=smoothstep(.586,.772,front*.73+gloss*.27)*(1.-smoothstep(38.,178.,d));
      diffuseColor.rgb*=vec3(.76,.868,.976)*(.81+current*.49+.61*ripple);
      diffuseColor.rgb+=vec3(.083,.12,.134)*ripple;
    `);
    M.nlStream.customProgramCacheKey=()=>'nr-water';
    NOCAST.add('nlStream');
    M.nlSea=L({map:noise});
    patch(M.nlSea,`
      float d=length(vViewPosition);
      vec2 p=nlP.xz;
      float q=texture2D(nlNoise,vec2(p.x*.25,p.y)*.0031).b;
      float h=texture2D(nlNoise,p*.000072).r;
      float glint=smoothstep(.724,.914,q)*(1.-smoothstep(90.,580.,d));
      diffuseColor.rgb*=vec3(.53,1.34,1.53)*(.84+h*.31+.125*q);
      diffuseColor.rgb+=vec3(.018,.069,.076)*glint;
    `);
    M.nlSea.customProgramCacheKey=()=>'nr-sea';
    for(const m of ['nlGravel','nlSea','nlForest'])NOCAST.add(m);
  }
  // 和仁的近軌斷面到 -52 m 為止，裝料場跨過此處，需一併修正背後的 25 m 格網。
  function herenGround(t){
    const m=t.mt;
    for(const [a,b,type,,,A,B] of m.st){
      if(type!=='o')continue;
      // 20:33～20:35。兩股分離的最後一個斷面接回合併斷面，補齊右側露出的落差。
      if(b===531334.8)for(let j=11;j<=32;j++)B[j]=-.65;
      for(const [s,y] of [[a,A],[b,B]]){
        if(s>531433&&s<531563)for(let j=2;j<=6;j++)y[j]=Math.min(y[j],.31);
        if(s>531970&&s<532153)y[0]=Math.min(y[0],-.67);
      }
    }
    // 以建物角點組成斜向的場坪範圍。遠側道路及山稜沿用原來地形。
    const [x,,z]=LF(t,532013.62,-34.42),[X,,Z]=LF(t,532125.49,-59.98);
    const d=Math.hypot(X-x,Z-z),ux=(X-x)/d,uz=(Z-z)/d;
    const inside=(a,b,pad)=>{
      const v=(a-x)*ux+(b-z)*uz,o=(b-z)*ux-(a-x)*uz;
      return v> -pad&&v<d+pad&&o<pad&&o> -15.2-pad;
    };
    const [x0,z0,nx,nz]=m.g,land=m.t.split('');
    const i0=Math.max(0,Math.floor((Math.min(x,X)-x0-50)/25)),i1=Math.min(nx-1,Math.ceil((Math.max(x,X)-x0+50)/25));
    const j0=Math.max(0,Math.floor((Math.min(z,Z)-z0-50)/25)),j1=Math.min(nz-1,Math.ceil((Math.max(z,Z)-z0+50)/25));
    for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
      const a=x0+i*25,b=z0+j*25,k=i+j*nx,l=i+j*(nx-1);
      if(inside(a,b,26))m.h[k]=Math.min(m.h[k],-7);
      if(inside(a+12.5,b+12.5,17)&&'FE'.includes(land[l]))land[l]='g';
    }
    m.t=land.join('');
    // 工業區兩條短便道跟著場坪調低，避免在後方透空的料斗之間懸著。
    for(const r of m.rd)if(r.f===2&&r.w===3)for(let k=0;k<r.p.length;k++){
      const p=r.p[k];
      if(!inside(p[0],p[1],43))continue;
      const [s,o]=offS(t,p),y=linkRiver.elevation(t,s,o);
      r.y[k]=Math.min(r.y[k],y+.105);
    }
    m.T=m.T.filter(p=>{
      if(inside(p[0],p[1],27))return false;
      if(Math.abs(p[0]-x)>415||Math.abs(p[1]-z)>509)return true;
      const [s,o]=offS(t,p);
      return !(s>531427&&s<531567&&o< -6&&o> -35||
        s>531707&&s<531777&&o< -8&&o> -72||s>531955&&s<532207&&o>35&&o<73);
    });
  }

  // 25:14～26:03 海堤內為礫石路，堤外砂灘緩降。抑制堤內局部抬高的格網，
  // 保留海岸線和海面高度。漢本站以北則讓海側低草和明線洞口間留出視線。
  function hepingCoast(t){
    const tile=t.s[0]/2400;
    if(tile<224||tile>227)return;
    const m=t.mt;
    // 27:12～27:42 左側坡腳。25 m 格網把整個山腳分到礫石灘；
    // 只調整坡面上的地表種類，河道的低窪處仍保有水面和碎石。
    if(tile===225||tile===226){
      const [x0,z0,w,h]=m.g,cover=m.t.split('');
      for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){
        const k=j*(w-1)+i;
        if(!'pwg'.includes(cover[k]))continue;
        const u=j*w+i,row=[m.h[u],m.h[u+1],m.h[u+w],m.h[u+w+1]];
        const peak=Math.max(...row),slope=peak-Math.min(...row);
        if(peak<11||slope<15)continue;
        const [s,o]=offS(t,[x0+25*i+12.5,z0+25*j+12.5]);
        if(s>541636&&s<542909&&o< -29&&o> -695&&
            (slope>49||peak>31||s>542633&&o< -63))cover[k]='f';
      }
      m.t=cover.join('');
    }
    if(tile===224)t.car=t.car.filter(p=>{
      const [s,o]=offS(t,p);return !(s>=538050&&s<539040&&o<0&&o> -46);
    });
    m.T=m.T.filter(p=>{
      const [s,o]=offS(t,p);
      if(s>=538050&&s<538800&&o>0)return false;
      if(s>=538090&&s<539010&&o<0&&o> -17)return false;
      if(s>=540416&&s<541476&&o> -34&&o<64)return false;
      if(s>=544185&&s<544518&&o<0&&o> -32)return false;
      if(s>=544795&&s<544827&&o<0&&o> -13)return false;
      if(s>=544645&&s<545547&&o>0)return false;
      if(s>=545136&&s<545303&&o> -12||s>=545516&&s<545547&&o> -9)return false;
      return true;
    });
    // 台 9 在漢本北方的原道路取到山頂高度，S544870～544930 由 19 m 竄至 56 m。
    // 用兩端的路面高程銜接，消除直立在坡面上的車道與懸空車輛。
    if(tile===227){
      const main=m.rd.find(r=>r.w===11&&Math.abs(ptN(t,...r.p[r.p.length-1])-544797)<2);
      if(main){
        for(let j=0;j<main.p.length;j++){
          const s=ptN(t,...main.p[j]);
          if(s<545109.42)main.y[j]=9.53+Math.max(0,s-544796.96)*.02394;
        }
        t.car=t.car.filter(p=>{
          const [s,o]=offS(t,p);return !(s>544802&&s<545111&&o< -22);
        });
      }
    }
    // 這幾棟按相同圖元的牆面和窗帶重做，避免通用廠房穿入料塔及漢本外側車庫。
    if(tile===225||tile===226)m.B=m.B.filter(r=>{
      const [s,o]=offS(t,r.p[0]);
      if(tile===225)return !(s>540712&&s<540941&&o>45&&o<64||
        s>540570&&s<540698&&o< -66&&o> -96);
      return !(s>544439&&s<544476&&o> -37&&o< -21||s>=544312&&s<544369&&o> -47&&o< -32);
    });
    for(const [a,b,k,n0,n1,ya,yb,q] of m.st){
      if(tile===227&&k==='t'&&!q&&a<545583){
        // 海側洞頂從爬梯外緣收下，保留軌道上方的拱頂。
        for(const [s,Y] of [[a,ya],[b,yb]]){
          const f=Math.min(1,Math.max(0,(s-545546.27)/39));
          for(let j=14;j<=20;j++)Y[j]=Math.min(Y[j],8.04-(j-14)*1.91+f*8);
        }
      }
      if(k!=='o'||q)continue;
      if(Math.abs(b-545546.27)<.1){
        // 斷面變化時山側兩頂點不能完全重合，否則洞門上方三角面沒有法線。
        yb[4]=12.741;yb[5]=10.14;yb[6]=6.43;yb[7]=2.681;
      }
      for(const [s,n,Y] of [[a,n0,ya],[b,n1,yb]]){
        if(s>=538050&&s<539416){
          // 右側前四個點保持和原路基同高，再從堤腳以下往海側遞降。
          for(let j=12;j<=15;j++)Y[j]=-.65;
          for(let j=16;j<=20;j++)Y[j]=Math.min(Y[j],s<538818?-.82-(j-16)*.12:1.21);
          if(s<539015){
            Y[8]=Y[9]=-.65;
            Y[7]=Math.min(Y[7],.27);Y[6]=Math.min(Y[6],1.04);
            Y[5]=Math.min(Y[5],3.41);Y[4]=Math.min(Y[4],5.91);
          }
        }
        if(s>=539690&&s<540556)for(let j=15;j<=18;j++)Y[j]=-.65;
        if(s>=540556&&s<541360)for(let j=14;j<=17;j++)Y[j]=-.74;
        if(s>=540887&&s<541372)for(let j=4;j<=8;j++)Y[j]=-.73;
        if(s>540682&&s<540955)for(let j=12;j<=14;j++)Y[j]=-.65;
        if(s>=544281&&s<544537){
          for(let j=2;j<=6;j++)Y[j]=-.65;
        }
        if(s>=544640&&s<545547){
          for(let j=12;j<21;j++)Y[j]=Math.min(Y[j],-.65-(j-12)*.13);
        }
        if(s>545137&&s<545302){
          Y[8]=Y[9]=-.65;Y[7]=3.445;
          Y[6]=Math.max(Y[6],4.66);
        }
      }
    }
    // 近軌斷面改高程後，25 m 的粗格網也要退回坡面內，避免從下方看到懸在空中的三角面。
    // 只取沿線需要銜接的格點，不更新遠山或海面。
    if(tile===224||tile===227){
      const [x0,z0,n,w]=m.g,seen=new Set(),coast=tile===224;
      const a=coast?538050:544802,b=coast?539037:545544;
      const cover=coast?m.t.split(''):null;
      for(let u=a;u<=b+13;u+=14){
        const q=gat('S',u);
        for(let v=coast?-41:11;v<(coast&&u<538214?169:54);v+=14){
          const i=Math.round((q.gx-t.o[0]+v*q.nx-x0)/25),j=Math.round((q.gz-t.o[1]+v*q.nz-z0)/25);
          if(i<0||j<0||i>=n-1||j>=w-1)continue;
          const k=j*n+i;
          if(seen.has(k))continue;
          seen.add(k);
          const [s,o]=offS(t,[x0+25*i,z0+25*j]);
          if(s<a||s>b)continue;
          if(coast&&s<538199&&o>15&&o<168){
            const slot=j*(n-1)+i;
            if('gFEofr'.includes(cover[slot]))cover[slot]='p';
          }
          if(Math.abs(o)>45||o> -7&&o<9||!coast&&o<8||m.h[k]===-9999)continue;
          const y=mtY(t,s,o);
          if(y!=null)m.h[k]=Math.min(m.h[k],Math.floor((y-(45-Math.abs(o))*.105)*10));
        }
      }
      if(coast)m.t=cover.join('');
    }
    // 圖磚道路的高度偶爾跨到坡頂。以向軌道一側的坡面作上限，讓道路兩側貼地。
    if(tile===224||tile===227)for(const r of m.rd){
      if(tile===224&&r.w!==11||tile===227&&r.w!==4)continue;
      for(let j=0;j<r.p.length;j++){
        const [s,o]=offS(t,r.p[j]);
        if(tile===224&&s>=538050&&s<539040&&o<0&&o> -46)
          r.y[j]=Math.min(r.y[j],mtY(t,s,o+5.54)??r.y[j],.18);
        if(tile===227&&s>544809&&s<545544&&o>8&&o<45)
          r.y[j]=Math.min(r.y[j],mtY(t,s,o)??r.y[j]);
      }
    }
  }
  function* hepingBed(t){
    if(t.s[0]!==537600)return;
    const {P}=linkArt.frame(t);
    let count=0;
    for(const [a,b,k,n0,n1,ya,yb,q] of t.mt.st){
      if(a<538052||a>=538971||q||k!=='o')continue;
      for(let i=11;i<(a<538192?21:15);i++){
        const p=(s,n,y,j)=>P(s,n+OF9[j-11],y[j]+.052),A=p(a,n0,ya,i);
        const hi=a<538192&&i>=12,f=hi?1.72:1.08,mat=hi?'peb':'earth';
        quad(bl(mat,A[0],A[2]),A,p(a,n0,ya,i+1),p(b,n1,yb,i+1),p(b,n1,yb,i),
          UV(OF9[i-11]/5.3,OF9[i-10]/5.3,a/5.3,b/5.3),[0,1,0],hi?[f,f,f]:[f,.893,.684]);
      }
      if(++count%32===0)yield;
    }
  }

  // 洞口上方高程常比明線邊坡多出數十公尺。保留山稜，讓 52 m 內的近景斷面從拱頂接到山坡。
  function shape(t){
    if(!active(t)||t.linkShaped)return;
    t.linkShaped=true;
    // 保留田埂以外的樹列，避免背景生成的近樹遮住雨棚、田地和箱涵內壁。
    if(t.s[0]>=501600&&t.s[0]<=506400){
      const clearings=[
        [501859,502244,-42,-6],[501865,502140,7.48,24],[502251,502357,-37,-5],
        [502424,502666,-35,-7],[502913,503032,-36,-7],[503105,503224,-21,21],
        [503262,503532,-42,-5],[504389,504627,-44,-6],[505143,505231,-28,-16],
        [505907,506054,7,23],[506238,506556,-38,39],[507622,507812,8,40],
        [508057,508302,-40,40],[508556,508614,-36,-8]
      ].filter(([a,b])=>a<t.s[1]&&b>=t.s[0]);
      t.mt.T=t.mt.T.filter(p=>{
        const [s,x]=offS(t,p);
        return !clearings.some(([a,b,l,h])=>s>a&&s<b&&x>l&&x<h);
      });
    }
    if(t.s[0]===501600){
      // 02:29～02:38 田邊的窄路沒有看到近軌車流。
      t.car=t.car.filter(p=>{
        const [s,x]=offS(t,p);
        return !(s>501817&&s<502239&&x< -3&&x> -17);
      });
      for(const row of t.mt.rd){
        if(row.w!==5.5)continue;
        const [s,x]=offS(t,row.p[0]);
        if(s>501680&&s<501936&&x> -13&&x< -9)row.w=2.634;
      }

      // 02:16 路邊是低圍牆和院子，清掉圖磚沿著鐵軌排出的近軌店面。
      t.mt.H=t.mt.H.filter(p=>{
        const [s,o]=offS(t,p);
        return !(s>501600&&s<501648&&o>-13&&o< -8);
      });
    }
    if(t.s[0]===504000){
      // 04:22 左側低棚改在 linkIndustry 畫，避免同一座棚房再出現一層高外牆。
      t.mt.B=t.mt.B.filter(r=>{
        if(r.k!=='shed')return true;
        const [s,o]=offS(t,r.p[0]);
        return !(s>505149&&s<505231&&o< -24&&o> -50&&r.h>10);
      });
    }

    // 46:35.9～46:42 蘇澳新月台尾。白欄外的停車場與前方小屋同高，
    // 保留較遠的山坡和右側軌道。小車沿用圖磚原有的共用車體。
    if(t.s[0]===578400){
      // 聖湖左隔孔外保留可支撐道床的路肩，外側仍銜接原碎石堆場。
      for(const [a,b,k,,,A,B] of t.mt.st){
        if(k!=='o'||b<579255||a>579510)continue;
        for(const [s,Y] of [[a,A],[b,B]]){
          const u=Math.max(0,Math.min(1,(s-579255)/31,(579510-s)/36));
          for(let j=6;j<=10;j++)Y[j]+=Math.max(0,-.67-Y[j])*u;
        }
      }
      for(const [a,b,k,n,m,A,B,q] of t.mt.st){
        if(k!=='o'||q||b<580115||a>580384)continue;
        for(const [s,y] of [[a,A],[b,B]]){
          const u=Math.min(1,Math.max(0,(s-580115)/21),Math.max(0,(580384-s)/22));
          for(let j=1;j<=5;j++)y[j]+=(-.69-y[j])*u;
        }
      }
      t.mt.T=t.mt.T.filter(p=>{
        const [s,o]=offS(t,p);
        return !(s>579274&&s<579492&&o< -3.32&&o> -11.91||
          s>580125&&s<580366&&o< -15.66&&o> -48.5||
          s>578859&&s<579146&&o> -6.68&&o<11.8||
          s>579536&&s<579643&&o>20.4&&o<49);
      });
      t.car=t.car.filter(p=>{
        const [s,o]=offS(t,p);
        return !(s>580126&&s<580365&&o< -15&&o> -45);
      });
      for(const [a,b,x] of [[580146,580183,-32],[580194,580237,-25.6],[580256,580303,-23.28]]){
        for(let s=a;s<b;s+=3.24){
          if(rand217(s)>.61)continue;
          const p=LF(t,s,x+(rand217(s+5)-.5)*.45);
          t.car.push([p[0],p[2],Math.atan2(p[3].nx,p[3].nz)+(rand217(s-1)>.5?Math.PI:0),.098]);
        }
      }
    }
    linkXincheng.prepare(t);
    if(t.s[0]===530400)herenGround(t);
    hepingCoast(t);
    if(t.s[0]===573600){
      for(const [a,b,k,n,m,A,B] of t.mt.st)if(a>575296&&a<575711&&k==='o'){
        for(const Y of [A,B])for(const i of [4,5,6,7,8])Y[i]=Math.min(-.645,Y[i]);
      }
      t.mt.T=t.mt.T.filter(p=>{
        const [s,o]=offS(t,p);
        return !(s>=575286&&s<=575731&&o>-24&&o< -3.4);
      });
    }
    if(t.s[0]===576000){
      t.mt.T=t.mt.T.filter(p=>{
        const [s,o]=offS(t,p);
        return !(s>576089&&s<576140&&o>2&&o<nOff(s)-2||
          s>577780&&s<577919&&o<0&&o> -34||s>577553&&s<577645&&o>-5&&o<21);
      });
      for(const [a,b,k,n,m,ya,yb,q] of t.mt.st){
        if(k!=='o'||!q||a<576082||b>576140)continue;
        for(const [Y,row,d] of [[ya,q[2],n],[yb,q[3],m]])for(let j=0;j<row.length;j++)
          if(row[j]>2&&row[j]<d-2)Y[j]=Math.min(Y[j],-.66+.096*Math.sin(row[j]));
      }
    }
    if(t.s[0]===525600||t.s[0]===528000){
      // 小清水橋左側的河床格點延伸到山坡上，高差可達 22 m。
      // 只保留低谷的礫石面，避免遠方出現一整面灰色直牆。
      if(t.s[0]===525600){
        const [x0,z0,w,h]=t.mt.g,land=t.mt.t.split('');
        for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){
          const v=j*(w-1)+i;
          if(land[v]!=='p')continue;
          const k=j*w+i,y=t.mt.h,top=Math.max(y[k],y[k+w],y[k+1],y[k+w+1]);
          if(top<27)continue;
          const [s,o]=offS(t,[x0+i*25+12.5,z0+j*25+12.5]);
          if(s>526193&&s<526328&&o< -30&&o> -271)land[v]='f';
        }
        t.mt.t=land.join('');
      }
      t.mt.T=t.mt.T.filter(p=>{
        const [s,o]=offS(t,p);
        return !(s>526226&&s<526329&&o>-31&&o<21||s>528690&&s<528778&&o>-29&&o<28);
      });
    }
    // 西小清水溪橋尾。兩股路基外坡在谷底銜接，綠色堤坡貼到順行股道碴下緣。
    if(t.s[0]===525600){
      for(const [a,b,k,n,m,ya,yb,q] of t.mt.st){
        if(k!=='o'||a<526270||b>526321||!q)continue;
        for(const [s,g,Y,O] of [[a,n,ya,q[2]],[b,m,yb,q[3]]]){
          for(let i=11;i<33;i++){
            const x=O[i];
            if(x>g-2.8||x<3)continue;
            const d=Math.min(x,g-x);
            const toe=-.61-.116*Math.max(0,d-3)+.11*Math.sin(s*.23+x);
            Y[i]=Math.max(Y[i],toe);
          }
        }
      }
    }
    // 西大清水溪橋左岸是斜坡礫床。修正 DEM 在兩側橋台之間的深槽，
    // 右側另一孔下方仍為溪溝，讓對岸的舊棚與柱列露出來。
    if(t.s[0]===528000){
      for(const [a,b,k,n,m,ya,yb,q] of t.mt.st){
        if(a<528714||b>528777||!q)continue;
        for(const [s,Y,O] of [[a,ya,q[2]],[b,yb,q[3]]]){
          for(let i=0;i<22;i++){
            const x=O[i];
            if(x< -3.1&&x> -39){
              const back=Math.min(1,Math.max(0,(s-528718)/9));
              const v=-.692+.161*(-x-3.1)+.157*Math.sin(x*1.67+.48*s);
              Y[i]+=Math.max(0,v-Y[i])*back;
            }
          }
        }
      }
    }
    const ranges=rows=>rows.filter(r=>r[2]==='bore'&&r[4]!==22&&r[0]>=523250&&r[0]<580000);
    const S=ranges(LI.mt),N=ranges(LI.tn);
    const smooth=x=>{const u=Math.min(1,Math.max(0,x));return u*u*(3-2*u)};
    for(const [a,b,kind,n0,n1,ya,yb,q] of t.mt.st){
      const inRange=r=>(a+b)/2>=r[0]&&(a+b)/2<=r[1];
      const left=kind==='t'&&S.find(inRange),right=q&&q[1]==='t'&&N.find(inRange);
      if(!left&&!right)continue;
      for(const [s,n,Y,part] of [[a,n0,ya,2],[b,n1,yb,3]]){
        for(let i=0;i<Y.length;i++){
          const r=i>=22?right:left;
          if(!r)continue;
          const d=Math.min(Math.abs(s-r[0]),Math.abs(s-r[1]));
          if(d>98)continue;
          const o=q?q[part][i]:i<11?-OF9[10-i]:n+OF9[i-11];
          const span=Math.abs(o-(q?(i>=22?n:0):n/2)),rim=r[4]===18?
            (r[3]==='新武塔隧道'||r[3]==='新東澳隧道'?9.2:11.3):9.05;
          const top=rim+Math.max(0,span-4)*.44+Math.sin(.78*o+2)*.42;
          const w=(1-smooth(d/98))*(1-smooth((span-16)/36));
          if(Y[i]>top)Y[i]+=w*(top-Y[i]);
        }
        if(!q)continue;
        // 分洞時同一個中線頂點可能重複十多次。兩邊共用較低的山腳，
        // 免得兩股先後進洞的高差變成懸在空中的垂直三角面。
        const heights=q[part],mid=n/2;
        let y=Infinity;
        for(let i=0;i<44;i++)if(Math.abs(heights[i]-mid)<.016)y=Math.min(y,Y[i]);
        if(isFinite(y))for(let i=0;i<44;i++){
          const d=Math.abs(heights[i]-mid),edge=Math.min(8,mid-4.4);
          if(d<.016)Y[i]=y;
          else if(d<edge&&Y[i]>y)Y[i]=y+(Y[i]-y)*smooth(d/edge);
        }
      }
    }
    // 森林點位來自原地形。修過斷面的地方，樹根與新坡面一起落下。
    const near=[...S,...N].filter(r=>[r[0],r[1]].some(s=>s>=t.s[0]-104&&s<t.s[1]+104))
      .flatMap(r=>[r[0],r[1]]).map(s=>gat('S',s));
    if(!near.length)return;
    // 粗格網到近軌斷面的過渡，用相同座標取高。保留遠方稜線與海面的原高度。
    const [x0,z0,nx,nz]=t.mt.g;
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
      const x=x0+i*25,z=z0+j*25;
      if(!near.some(q=>Math.abs(q.gx-t.o[0]-x)+Math.abs(q.gz-t.o[1]-z)<320))continue;
      const [s,o]=offS(t,[x,z]);
      if(![...S,...N].some(v=>s>=v[0]-1&&s<=v[1]+1&&Math.min(s-v[0],v[1]-s)<104))continue;
      const y=mtY(t,s,o),k=j*nx+i;
      if(y!=null&&t.mt.h[k]!==-9999&&t.mt.h[k]>y*10)t.mt.h[k]=Math.floor(y*10)-2;
    }
    for(const p of t.mt.T){
      const x=p[0]+t.o[0],z=p[1]+t.o[1];
      if(!near.some(q=>Math.abs(q.gx-x)+Math.abs(q.gz-z)<340))continue;
      const [s,o]=offS(t,p);
      const y=mtY(t,s,o);
      if(y!=null&&Math.abs(y-p[4])>1.1)p[4]=y-.3;
      if(y>=8&&Math.min(Math.abs(o),Math.abs(o-nOff(s)))<7)p[4]=Math.max(11.65,p[4]);
    }
  }

  // 洞口與路塹坡面。枝葉分兩層錯開，樹叢方向隨山勢而變，左右股由同一片林地遮擋。
  function leaf(p,angle,width,height,seed,color){
    const dx=Math.cos(angle)*width*.5,dz=Math.sin(angle)*width*.5;
    const [x,y,z]=p,i=Math.floor(rand217(seed)*4),u=i%2*.5,v=Math.floor(i/2)*.5;
    quad(bl('nlLeaf',x,z),[x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx,y+height,z+dz],[x-dx,y+height,z-dz],
      UV(u+.003,u+.497,v+.003,v+.497),null,color,VN);
  }
  function* fringe(t){
    if(!active(t))return;
    yield*hepingBed(t);
    const {P}=linkArt.frame(t),r=rand217;
    let count=0;
    for(const [a,b,k,n,m,ya,yb,split] of t.mt.st){
      if(k!=='t'&&split?.[1]!=='t')continue;
      if(![...LI.mt,...LI.tn].some(v=>v[4]!==22&&Math.min(Math.abs(v[0]-a),Math.abs(v[1]-a))<115))continue;
      for(let j=0;j<ya.length-1;j++){
        if(j===21||j<21&&k!=='t'||j>21&&split[1]!=='t')continue;
        const off=(i,e)=>split?split[2+e][i]:i<11?-OF9[10-i]:(e?m:n)+OF9[i-11];
        const width=off(j+1,0)-off(j,0);
        if(width<.08)continue;
        const area=(b-a)*Math.hypot(width,ya[j+1]-ya[j],(yb[j]-ya[j])*.37);
        const limit=Math.min(10,area/(mob?31:15));
        for(let i=0;i<limit;i++){
          const seed=a*100+j*11+i;
          if(i+r(seed+1)>limit)continue;
          const u=r(seed+23),v=r(seed-17),s=a+(b-a)*u,x=off(j,0)*(1-v)+off(j+1,0)*v;
          const o=x*(1-u)+(off(j,1)*(1-v)+off(j+1,1)*v)*u;
          const y=(ya[j]*(1-v)+ya[j+1]*v)*(1-u)+(yb[j]*(1-v)+yb[j+1]*v)*u;
          if(s>=528719&&s<528797&&o>2.7&&o<24&&y<13)continue;
          if(y<7&&(Math.abs(o)<6.2||Math.abs(o-nOff(s))<6.2))continue;
          const h=2.2+r(seed+7)*4.7,w=h*(1.25+r(seed+16)*.68),q=gat('S',s);
          const close=Math.min(Math.abs(o),Math.abs(o-nOff(s)))<6.3+w/2;
          const p=P(s,o,close?Math.max(nOff(s)>12?7.28:8.26,y-h*.38):y-h*.38),c=.48+r(seed+8)*.57,shade=[c*(.84+.28*r(seed+9)),c,c*(.79+r(seed+43)*.26)];
          const angle=Math.atan2(q.nz,q.nx)+r(seed+2)*1.84-.92;
          leaf(p,angle,w*1.15,h*1.31,seed,shade);
          if(!mob&&i%2===0)leaf(p,angle+Math.PI/2,w,h*1.12,seed+12,shade);
        }
        if(++count%50===0)yield;
      }
    }
  }
  function finish(t){
    if(!active(t))return;
    init();
    const hoods=[];
    if(t.s[0]===576000)for(const r of LI.mt)if(r[4]===23&&r[0]>=576000&&r[0]<578400)
      for(const s of [r[0]-2.75,r[1]+2.75]){
        const q=gat('S',s);
        hoods.push([q.gx-t.o[0],q.gz-t.o[1],q]);
      }
    for(const [key,b] of [...BK]){
      const mat=key.split('|')[0];
      // 伸進突出段的枝葉會從洞壁穿出來。用整張樹片的寬度檢查兩端。
      if(hoods.length&&(mat==='veg'||mat==='nlLeaf')&&b.i.length%6===0){
        const p=b.p,idx=b.i;
        let k=0;
        for(let j=0;j<idx.length;j+=6){
          const i=idx[j]*3;
          const x=(p[i]+p[i+3])*.5,z=(p[i+2]+p[i+5])*.5;
          const radius=Math.hypot(x-p[i],z-p[i+2]);
          if(p[i+1]<6.762&&p[i+7]>-.67&&hoods.some(([a,c,q])=>
            Math.abs((x-a)*q.dx+(z-c)*q.dz)<3.61+radius&&
            Math.abs((x-a)*q.nx+(z-c)*q.nz)<3.145+radius))continue;
          for(let h=0;h<6;h++)idx[k++]=idx[j+h];
        }
        idx.length=k;
      }
      const target=linkXincheng.terrain(t,mat,b)||{cnp:'nlForest',peb:'nlGravel',sea:'nlSea'}[mat];
      if(!target)continue;
      if(mat==='cnp'){
        // 把縱向座標投到斜面，山壁不再是一條條被拉高的草地貼圖。
        for(let j=0,k=0;j<b.p.length;j+=3,k+=2){
          const x=b.p[j]+t.o[0],y=b.p[j+1],z=b.p[j+2]+t.o[1];
          b.u[k]=(x+.41*y)/12.5;b.u[k+1]=(z-.62*y)/12.5;
        }
      }
      const next=target+key.slice(mat.length),prior=BK.get(next);
      // 原有碎石地和另畫的護坡可能同屬一格。換材質時保留兩批頂點，
      // 不可用整批地形覆蓋橋台下的補面。
      if(prior&&prior!==b){
        for(const name of ['p','n','u','c'])for(const v of prior[name])b[name].push(v);
        for(const i of prior.i)b.i.push(i+b.k);
        b.k+=prior.k;
      }
      BK.set(next,b);BK.delete(key);
    }
  }
  return {active,init,shape,fringe,finish,leaf};
})();
