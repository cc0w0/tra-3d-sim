// 溪床與海岸出口，取現有地形高度。渠道按當次影片可見的濕痕與水面估計，非固定水位。
const linkRiver=(()=>{
  // 起訖 S、稀疏草洲分布、各支流在本線交會的 S、寬、斜率、顏色
  const rivers=[
    [512646,512934,.76,[[512798,34,.24,0]]],
    [518135,519179,.3,[[518692,35,.26,1],[518735,24,.16,1]]],
    [532466,532796,.19,[[532752,11,-.17,2]]],
    [541517,542632,.41,[[541779,67,-.12,1],[541833,13,.26,1],[541897,16,-.16,1],[542078,23,-.32,1]]],
    [556213,556602,.65,[[556429,24,.58,0]]],
    [559189,559518,.37,[[559345,32,.42,1],[559390,14,.34,1]]],
    [569549,569755,.99,[]],[575323,575516,.78,[]]
  ];
  const spans=(a,b)=>rivers.find(r=>r[0]<b&&r[1]>a);
  const R=rand217;
  const active=(t,s)=>!brOn&&t.s[0]>=511200&&t.s[0]<576000&&!!spans(s,s+.03);
  // 近軌斷面外使用圖磚的局部 25 公尺格網，每格按原三角面插值。
  function elevation(t,s,x){
    const a=mtY(t,s,x);
    if(a!=null&&Math.abs(x)<51)return a;
    const m=t.mt,[x0,z0,n,w]=m.g,[px,,pz]=LF(t,s,x);
    const u=(px-x0)/25,v=(pz-z0)/25,i=Math.floor(u),j=Math.floor(v);
    if(i<0||j<0||i>=n-1||j>=w-1)return -12;
    const f=u-i,g=v-j,Y=(a,b)=>m.h[(j+b)*n+i+a]/10;
    const val=f>g?(1-f)*Y(0,0)+(f-g)*Y(1,0)+g*Y(1,1):(1-g)*Y(0,0)+(g-f)*Y(0,1)+f*Y(1,1);
    if(a==null)return val;
    return Math.max(a,val);
  }
  function bounds(flow,x){
    const [s,w,m]=flow;
    const c=s+x*m+Math.sin(s+x*.063)*w*.193+Math.sin(s+x*.018)*w*.217;
    const width=w*(.81+.147*Math.sin(x*.113+s)+.217*Math.sin(x*.042+s));
    return [c-width*.5,c+width*.5];
  }
  function* channel(t,flow){
    const [s0,,,kind]=flow;
    if(s0<t.s[0]||s0>=t.s[1])return;
    const colors=[[.217,.325,.289],[.194,.281,.303],[.273,.427,.451]];
    const c=colors[kind],P=(s,x,y)=>PT_(t,s,x,y);
    const profile=[0,.034,.13,.33,.59,.85,.959,1];
    const edge=[.34,.57,.84,1,.97,.82,.55,.28];
    let previous,count=0;
    for(let x=-185;x<=218;x+=Math.abs(x)<62?3.23:6.1){
      const [a,b]=bounds(flow,x),row=[];
      for(let j=0;j<profile.length;j++){
        const u=profile[j],s=a+(b-a)*u+.62*(R(x*3+s0+j)-.5);
        const h=elevation(t,s,x),y=h+.123+(j===0||j===profile.length-1?-.093:0);
        row.push(P(s,x,y));
      }
      if(previous)for(let j=1;j<row.length;j++){
        const A=previous[j-1],B=previous[j],C=row[j],D=row[j-1];
        if(Math.max(A[1],B[1],C[1],D[1])> -2.51)continue;
        const buf=bl('nlStream',A[0],A[2]);
        const v=1.24-.18*R(j+s0+Math.floor(x/19));
        const shade=j===1||j===row.length-1?[.47,.499,.437]:c;
        quad(buf,A,B,C,D,UV(profile[j-1],profile[j],count*.11,count*.11+.11),[0,1,0],
          linkArt.scale(shade,v*(.68+.32*edge[j])));
      }
      previous=row;
      if(++count%19===0)yield;
    }
  }
  // 27:36～27:48 漢本端橋下的林帶一路接到山腳。平坦的河床和橋台
  // 高差約六公尺，樹根分別落在各自的斷面上。中間保留舊橋及便道路幅。
  function* hepingBank(t){
    if(t.s[0]!==542400)return;
    const {P}=linkArt.frame(t);
    const roads=t.mt.rd.filter(r=>r.w<6&&r.p.some(p=>ptN(t,...p)<542901));
    const onRoad=(x,z)=>roads.some(r=>r.p.some(([a,b],i)=>{
      if(!i||Math.abs(x-a)>17||Math.abs(z-b)>17)return false;
      const u=r.p[i-1][0]-a,v=r.p[i-1][1]-b;
      const f=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
      return (x-a-u*f)**2+(z-b-v*f)**2<(r.w*.5+1.2)**2;
    }));
    let count=0;
    for(let s=542524;s<542898;s+=mob?4.17:2.87){
      const q=gat('S',s),base=Math.atan2(q.nz,q.nx);
      for(let i=0;i<18;i++){
        const k=s*41+i,v=s+R(k)*3,d=i%2?1:-1;
        const o=(d<0?0:nOff(v))+d*(7.13+R(k+1)**1.45*(d<0?83:51));
        if(s<542643&&Math.abs(o+22)<4.37)continue;
        const a=Math.min(1,(s-542520)/83);
        if(R(k+2)>a||s>542824&&Math.abs(o)<12.5)continue;
        const h=elevation(t,v,o),p=P(v,o,h);
        if(h>25||h< -14||onRoad(p[0],p[2]))continue;
        const y=(6.72+R(k+4)*5.54)*(.55+.45*a),w=Math.min(7.68+R(k+3)*4.536,
          2*(Math.min(Math.abs(o),Math.abs(o-nOff(v)))-2.16));
        p[1]-=y*.278;
        const l=.614+.454*R(k+5);
        linkTerrain.leaf(p,base+R(k+6)*1.68-.84,w,y,k,[.81*l,.92*l,.726*l]);
      }
      if(++count%9===0)yield;
    }
  }
  function* build(t){
    if(brOn||!spans(t.s[0],t.s[1]))return;
    linkTerrain.init();
    yield*hepingBank(t);
    const {P}=linkArt.frame(t);
    let count=0;
    for(const [lo,hi,vegetation,flows] of rivers){
      const a=Math.max(lo,t.s[0]),b=Math.min(hi,t.s[1]);if(a>=b)continue;
      for(const f of flows)yield*channel(t,f);
      for(let s=a+1;s<b;s+=mob?4.65:3.12){
        const q=gat('S',s);
        const nearEnd=Math.min(s-lo,hi-s)<82;
        for(let i=0;i<14;i++){
          const k=s*37+i,side=i%2?1:-1;
          const x=side*(4.2+R(k+3)**1.65*126)+(side>0?nOff(s):0);
          const u=s+R(k+9)*3.16;
          const wet=flows.some(f=>{const [l,h]=bounds(f,x);return u>l&&u<h});
          const h=elevation(t,u,x);if(h>2.65||h< -21)continue;
          const pale=lo===532466||lo===518135;
          const meadow=lo===541517&&s>542061&&s<542410;
          const brush=R(k+1)<vegetation*(meadow?1.71:nearEnd?1.16:.48);
          if(!wet&&brush){
            const y=meadow?.88+R(k)*.69:nearEnd?.9+R(k)*3.48:.68+R(k)*1.58;
            // 把三棧溪、立霧溪的股心退距套用到其餘橋台。低於軌面的草洲保留原寬。
            const reach=lo===512646||lo===518135||h+.71*y>0
              ?Math.min(Math.abs(x),Math.abs(x-nOff(u)))-1.99:Infinity;
            if(reach<=0)continue;
            const c=.66+R(k+5)*.6,p=P(u,x,h-.29*y),theta=Math.atan2(q.nz,q.nx)+R(k+7)*2.79;
            if(y<1.64){
              const w=Math.min(reach,1.7+R(k+4)*2.4);
              const dx=Math.cos(theta)*w,dz=Math.sin(theta)*w,uv=TUF(true,Math.floor(R(k)*4));
              quad(bl('veg',p[0],p[2]),[p[0]-dx,p[1],p[2]-dz],[p[0]+dx,p[1],p[2]+dz],
                [p[0]+dx,p[1]+y,p[2]+dz],[p[0]-dx,p[1]+y,p[2]-dz],
                [uv[0],uv[2],uv[1],uv[2],uv[1],uv[3],uv[0],uv[3]],null,[c,c*.83,c*.59],VN);
            }else linkTerrain.leaf(p,theta,Math.min(reach,y)*2,y,k,[.71*c,.818*c,.554*c]);
          }else if(Math.abs(x)<72&&R(k+10)>(wet?.92:mob?.73:.46)){
            const w=.12+(pale?.78:.67)*R(k+13)**1.84;
            linkArt.rock(P(u,x,h-.14*w),w,w*(.34+.36*R(k+14)),k);
          }
        }
        if(++count%18===0)yield;
      }
    }
  }
  return {build,active,elevation};
})();
