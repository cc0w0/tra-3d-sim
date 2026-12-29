// 北迴線 217 次。只在需要的圖磚建立一次材質，使用既有幾何批次與晝夜光源。
// 貼面由程式產生。影片用來比對色調、縫向及構造，不把影格當貼圖。
const linkArt=(()=>{
  const scale=(c,k)=>c.map(v=>v*k);
  function texture(size,draw){
    const c=document.createElement('canvas');c.width=c.height=size;
    const ctx=c.getContext('2d');
    let seed=7131;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    draw(ctx,size,rnd);
    const map=new THREE.CanvasTexture(c);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=2;
    return map;
  }
  function surface(name,grain,draw){
    const map=texture(512,(c,n,R)=>{
      c.fillStyle='#d5d4ce';c.fillRect(0,0,n,n);
      draw(c,n,R);
      const pixels=c.getImageData(0,0,n,n),a=pixels.data;
      for(let i=0;i<a.length;i+=4){
        const v=(R()+R()-1)*grain;
        a[i]+=v;a[i+1]+=v;a[i+2]+=v;
      }
      c.putImageData(pixels,0,0);
    });
    M[name]=L({map});
  }
  function stain(c,n,R,count,base){
    for(let i=0;i<count;i++){
      const x=R()*n,y=R()*n,r=R()*base+4;
      c.fillStyle=R()<.66?'rgba(45,39,30,.045)':'rgba(255,255,255,.14)';
      c.beginPath();c.ellipse(x,y,r,r*(.16+R()*.7),R()*3.1,0,Math.PI*2);c.fill();
    }
  }
  // 宜蘭線共用兩張材質，無須建立整套山區和車站材質。
  function street(){
    useRegion('street');
    if(M.nlDeck)return;
    surface('nlDeck',31,(c,n,R)=>{
      c.fillStyle='#bbbcb9';c.fillRect(0,0,n,n);stain(c,n,R,940,29);
      for(let i=0;i<4300;i++){
        c.fillStyle=R()<.5?'#56555466':'#eceade66';
        c.fillRect(R()*n,R()*n,R()*2+1,R()*2);
      }
      c.fillStyle='rgba(42,38,34,.27)';c.fillRect(0,0,2,n);c.fillRect(0,0,n,2);
    });
    surface('nlCast',22,(c,n,R)=>{
      c.fillStyle='#c2c1ba';c.fillRect(0,0,n,n);stain(c,n,R,570,31);
      for(let i=0;i<480;i++){
        const x=R()*n,w=R()*6;
        c.fillStyle='rgba(54,49,37,'+R()*.085+')';c.fillRect(x,0,w,n*(.04+R()**3));
      }
      for(let x=0;x<n;x+=256)for(let y=0;y<n;y+=128){
        c.fillStyle='#453f334a';c.fillRect(x,y,256,1.6);c.fillRect(x,y,1.6,128);
        for(const dx of [25,128,231])for(const dy of [26,99]){
          c.fillStyle='#554e4060';c.beginPath();c.arc(x+dx,y+dy,2.25,0,Math.PI*2);c.fill();
        }
      }
    });
    NOCAST.add('nlDeck');
    M.nlCrossDeck=L({map:M.nlDeck.map,...po(3)});
    NOCAST.add('nlCrossDeck');
  }
  function init(){
    useRegion('north');
    if(M.nlStone)return;
    street();
    surface('nlSilo',33,(c,n,R)=>{
      c.fillStyle='#d0cfc9';c.fillRect(0,0,n,n);
      for(let y=0;y<n;y+=42){c.fillStyle='#35292133';c.fillRect(0,y,n,1.35)}
      for(let j=0;j<146;j++){
        c.fillStyle='rgba(46,32,21,'+R()*.071+')';c.fillRect(R()*n,n*.86,R()*53,n*.14);
        c.fillRect(R()*n,R()*n*.84,R()*16,n);
      }
      stain(c,n,R,570,36);
    });
    surface('nlFreight',29,(c,n,R)=>{
      c.fillStyle='#d1d2cf';c.fillRect(0,0,n,n);stain(c,n,R,620,25);
      for(let i=0;i<380;i++){
        const x=n*R(),width=R()*9,y=R()*n;
        c.fillStyle='rgba(34,30,21,'+(.022+.104*R())+')';c.fillRect(x,y,width,n-y);
      }
      for(let j=0;j<4;j++){
        c.fillStyle='#23221e44';c.fillRect(128*j,0,3,n);
        c.fillStyle='#f5f4ee79';c.fillRect(128*j+5,0,6,n);
      }
    });
    surface('nlStone',22,(c,n,R)=>{
      c.fillStyle='#dddcd8';c.fillRect(0,0,n,n);
      for(let x=0;x<n;x+=64)for(let y=0;y<n;y+=32){
        const g=196+R()*18;
        c.fillStyle='rgb('+g+','+g+','+(g-3)+')';c.fillRect(x+.7,y+.7,63,31);
      }
      stain(c,n,R,290,29);
    });
    surface('nlTile',12,(c,n,R)=>{
      c.fillStyle='#85837c';c.fillRect(0,0,n,n);
      for(let x=0;x<n;x+=32)for(let y=0;y<n;y+=32){
        const u=185+R()*42;c.fillStyle='rgb('+u+','+(u-.7)+','+(u-3)+')';c.fillRect(x+1,y+1,30,30);
        c.fillStyle='#ffffff60';c.fillRect(x+1,y+1,30,1);c.fillRect(x+1,y+1,1,30);
      }
      stain(c,n,R,170,18);
    });
    surface('nlPortal',33,(c,n,R)=>{
      c.fillStyle='#c5c0b9';c.fillRect(0,0,n,n);
      stain(c,n,R,1360,46);
      for(let y=0;y<n;y+=128)for(let x=0;x<n;x+=128){
        const light=Math.floor(156+R()*88);
        c.fillStyle='rgba('+light+','+light+','+(light-3)+',.27)';c.fillRect(x,y,128,128);
        c.fillStyle='#251f194b';c.fillRect(x,y,128,1.4);c.fillRect(x,y,1.2,128);
        for(const a of [17,111])for(const b of [29,99]){
          c.fillStyle='#5d564db3';c.fillRect(x+a,y+b,2.5,2.5);
        }
      }
      for(let i=0;i<190;i++){
        const w=2+R()**4*26,x=R()*n,y=Math.floor(R()*4)*128,h=8+R()**2*238;
        const g=c.createLinearGradient(0,y,0,y+h);
        g.addColorStop(0,'rgba(37,29,20,'+(.084+R()*.26)+')');g.addColorStop(1,'rgba(41,29,25,0)');
        c.fillStyle=g;c.fillRect(x,y,w,h);
      }
    });
    surface('nlTin',15,(c,n,R)=>{
      for(let i=0;i<n;i+=16){
        const q=179+R()*23;c.fillStyle='rgb('+q+','+(q+2)+','+(q+4)+')';c.fillRect(i,0,16,n);
        c.fillStyle='#39383888';c.fillRect(i+1,0,3,n);c.fillStyle='#eeeae8';c.fillRect(i+4,0,2,n);
      }
      stain(c,n,R,210,15);
    });
    const growth=texture(128,(c,n,R)=>{
      c.clearRect(0,0,n,n);
      for(let i=0;i<2700;i++){
        const y=n*R(),x=(R()+R()+R()-1.5)*44+n*.5+Math.sin(.09*y)*6;
        c.fillStyle='hsla('+(57+R()*36)+',43%,'+(19+R()*29)+'%,'+(.19+R()*.49)+')';
        c.fillRect(x,y,2+R()*9,2+R()*11);
      }
    });
    M.nlMoss=L({map:growth,transparent:true,depthWrite:false,opacity:.53,...po(3)});
    NOCAST.add('nlMoss');
    const mask=texture(128,(c,n)=>{
      const g=c.createLinearGradient(0,0,n,0);
      for(const [u,a] of [[0,0],[.045,.55],[.18,.86],[.5,1],[.82,.86],[.955,.55],[1,0]])
        g.addColorStop(u,'rgba(8,9,12,'+a+')');
      c.fillStyle=g;c.fillRect(0,0,n,n);
      c.globalCompositeOperation='destination-in';
      const e=c.createLinearGradient(0,0,0,n);
      for(const [u,a] of [[0,0],[.075,.92],[.5,1],[.925,.92],[1,0]])e.addColorStop(u,'rgba(0,0,0,'+a+')');
      c.fillStyle=e;c.fillRect(0,0,n,n);
    });
    for(const [m,opacity]of [['nlShadow',.43],['nlFoot',.58]]){
      M[m]=new THREE.MeshBasicMaterial({map:mask,opacity,transparent:true,depthWrite:false,...po(1)});
      NOCAST.add(m);
    }
    M.nlCeil=L({map:M.nlCast.map});
    M.nlCeil.onBeforeCompile=shader=>{
      shader.uniforms.linkNight=uN;
      shader.fragmentShader='uniform float linkNight;\n'+shader.fragmentShader.replace('#include <lights_fragment_end>',
        '#include <lights_fragment_end>\n reflectedLight.indirectDiffuse+=diffuseColor.rgb*(.34-.25*linkNight);');
    };
    M.nlCeil.customProgramCacheKey=()=>'nr-soffit';
    M.nlGlass=new THREE.MeshLambertMaterial({color:0x769792,transparent:true,opacity:.26,depthWrite:false,side:THREE.DoubleSide});
    NOCAST.add('nlGlass');
  }
  // 依實際曲線分段投影，長棚的影子沿著月台走，不拉一條穿過彎道的直線。
  function shade(t,a,b,left,right,y,foot=false){
    const f=(o,s)=>typeof o==='function'?o(s):o;
    const n=Math.max(1,Math.ceil((b-a)/7));
    for(let i=0;i<n;i++){
      const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n,A=PT_(t,u,f(left,u),y);
      quad(bl(foot?'nlFoot':'nlShadow',A[0],A[2]),A,PT_(t,u,f(right,u),y),
        PT_(t,v,f(right,v),y),PT_(t,v,f(left,v),y),UV(0,1,i/n,(i+1)/n),[0,1,0]);
    }
  }
  // 只用圖磚內各建物自己的座標。B 的寬度沿軌道橫向，長度沿里程。
  function frame(t){
    const P=(s,o,y)=>PT_(t,s,o,y);
    const B=(s,o,y,w,h,d,c,m='col',unit=2,closed=false)=>{
      const q=LF(t,s,o);box(m,q[0],y,q[2],w,h,d,YAW(q[3]),c,unit,!closed);
    };
    const rod=(a,b,w,c,m='col')=>bar(m,P(...a),P(...b),w,c);
    const pole=(s,o,y,top,r,c,m='col',n=10)=>{
      const q=LF(t,s,o);cylz(m,q[0],q[2],y,top,r,r,c,n);
    };
    const face=(m,a,b,c,d,normal,color,u=1,v=1)=>{
      const p=P(...a);quad(bl(m,p[0],p[2]),p,P(...b),P(...c),P(...d),UV(0,u,0,v),normal,color);
    };
    return {B,P,rod,pole,face};
  }
  // 站牌長邊沿當地軌道切線。兩面分別排字，站在正橫距側看牌時右方為 S 增加方向。
  function alongName(t,s,o,y,w,h,key,draw,depth,onlySide=0){
    const [x,,z,q]=LF(t,s,o);
    for(const d of [-1,1]){
      if(onlySide&&d!==onlySide)continue;
      const mat=pane('linkName:'+key+':'+d,Math.round(192*w),Math.round(192*h),
        (c,W,H)=>draw(c,W,H,d));
      mat.side=THREE.FrontSide;
      mat.alphaTest=.4;
      const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);
      const off=d*(depth/2+.006);
      p.position.set(x+q.nx*off,y,z+q.nz*off);
      p.rotation.y=Math.atan2(q.nx*d,q.nz*d);
      p.updateMatrix();
      add(p);
    }
  }
  // 低多邊形的圓礫和角礫，底部埋在河床或坡腳。共用圖磚既有的混凝土批次。
  function rock(p,r,h,seed){
    const [x,y,z]=p,u=rand217(seed),v=rand217(seed+11),n=mob?4:6;
    const b=bl('nlCast',x,z),top=[x+r*(u-.57)*.41,y+h,z+r*(.48-v)*.53];
    const gray=.398+rand217(seed+27)*.72,c=[gray*.94,gray,.956*gray];
    const pt=j=>{
      const a=2*Math.PI*(j%n)/n+u*6.2,w=.72+.41*rand217(seed+j%n);
      return [x+Math.cos(a)*r*w,y-.22*h,z+Math.sin(a)*r*w*(.65+v*.45)];
    };
    const edge=(a,j)=>[x+(a[0]-x)*.61,y+h*(.42+.44*rand217(seed+31+j%n)),z+(a[2]-z)*.64];
    for(let j=0;j<n;j++){
      const a=pt(j),d=pt(j+1),A=edge(a,j),D=edge(d,j+1);
      quad(b,a,d,D,A,UV(.06,.44,0,.34),[(a[0]+d[0])*.5-x,.06,(a[2]+d[2])*.5-z],scale(c,.82));
      quad(b,A,D,top,top,UV(.04,.4,.16,.51),[0,1,0],c);
    }
  }
  return {init,street,frame,shade,scale,texture,rock,alongName};
})();
