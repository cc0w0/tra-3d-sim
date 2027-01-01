// 每股、每段各自解碼。表中 c 是實際弧長，與跨線前後的取樣密度無關。
let westKey='';
function westTrack(key,A){
  const W=A.LI.west,D=window.R3WEST[key];
  const unpack=s=>{
    const raw=atob(s),v=new DataView(new ArrayBuffer(raw.length));
    for(let i=0;i<raw.length;i++)v.setUint8(i,raw.charCodeAt(i));
    return v;
  };
  const route=key==='L'?[W.L]:key==='M'?[W.K,null,W.M]:[W.K,null,W.M,W.C];
  function lane(k){
    const base=A.PA[k],start=key==='L'?0:W.K[k][1],end=W.M[k][0];
    const i0=bs(base.c,start+.25)+1,i1=bs(base.c,end-.25)+1;
    const parts=route.map((r,i)=>{
      if(!r)return {n:i1-i0};
      const [l,h,x,z,b]=r[k],v=unpack(b),m=v.byteLength/4+1,ds=(h-l)/(m-1);
      const n=route[i+1]?Math.ceil((route[i+1][k][0]-l-.25)/ds):m;
      return {n,l,x,z,ds,v};
    });
    const n=parts.reduce((sum,p)=>sum+p.n,0),x=new Float64Array(n),z=new Float64Array(n),c=new Float64Array(n);
    let j=0;
    for(const p of parts){
      if(!p.v){
        x.set(base.x.subarray(i0,i1),j);z.set(base.z.subarray(i0,i1),j);c.set(base.c.subarray(i0,i1),j);
        j+=p.n;continue;
      }
      let X=p.x,Z=p.z;
      for(let i=0;i<p.n;i++,j++){
        if(i){X+=p.v.getInt16(i*4-4,true);Z+=p.v.getInt16(i*4-2,true)}
        x[j]=X/100;z[j]=Z/100;c[j]=p.l+i*p.ds;
      }
    }
    return {x,z,c,n,L:c[n-1]};
  }
  const PA={S:lane('S'),N:lane('N')},H=new Float32Array(Math.ceil(D.SL/10)+1);
  if(key!=='L')H.set(A.LI.H.slice(67200,71040),67200);
  for(const r of route){
    if(!r)continue;
    const [j,code]=r.height,v=unpack(code);
    for(let i=0;i<v.byteLength/2;i++)H[j+i]=v.getInt16(i*2,true)/100;
    // 基隆月台與車擋比第一個軌心節點更前，保留相同標高，不從海拔零陡降。
    if(r===W.K)H.fill(H[j],j-12,j);
  }
  const LI={...A.LI,first:D.first,NT:Math.ceil(D.SL/2400),L:[D.SL,D.NL],H,nf:D.nf,
    mt:D.mt,tn:D.tn,br:D.br,westRoute:D};
  return {PA,LI};
}
function westPrefix(k){
  return westKey==='L'?'j':k<280?'k':k<296?'':k<329?'w':westKey.toLowerCase();
}
function westBore(s){
  return LI.mt.some(([a,b])=>s>=a&&s<=b);
}
