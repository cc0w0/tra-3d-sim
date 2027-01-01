// ===== 蘇澳支線：蘇澳–蘇澳新南端換另一套線形（R3BR），蘇澳新以北跟臺東線共用 =====
// 里程接在蘇澳新：北邊同一個數字，往蘇澳往回數。圖磚 240、241 用 s240、s241
let BRS=null,brOn=false;
const brMk=()=>{const A={PA,LI},B=window.R3BR,mk=k=>{const p=A.PA[k],q=B[k],m=q.c.length,j=bs(p.c,q.c[m-1]+.5)+1,n=m+p.n-j,x=new Float64Array(n),z=new Float64Array(n),c=new Float64Array(n);for(let i=0;i<m;i++){x[i]=q.x[i];z[i]=q.z[i];c[i]=q.c[i]}x.set(p.x.subarray(j),m);z.set(p.z.subarray(j),m);c.set(p.c.subarray(j),m);return{x,z,c,n,L:p.L}};
 const L=A.LI,i0=L.st.findIndex(s=>s.n==='永樂'),i1=L.st.findIndex(s=>s.n==='蘇澳新'),st=L.st.slice();st[i0]=B.st[0];st[i1]=B.st[1];
 const nf={s0:L.nf.s0,st:L.nf.st,n:L.nf.n.slice()},k0=Math.round((B.nf[0]-nf.s0)/nf.st);B.nf[1].forEach((v,i)=>nf.n[k0+i]=v);for(let i=k0-1;i>=0;i--)nf.n[i]=nf.n[i+1]-nf.st;
 const far=r=>r[0]<569000||r[0]>579560,cat=(k,a)=>(L[k]||[]).filter(far).concat(a||[]);
 return BRS={A,B:{PA:{S:mk('S'),N:mk('N')},LI:Object.assign({},L,{st,nf,mt:cat('mt',B.mt),br:cat('br',B.br),tn:cat('tn'),brn:cat('brn'),rv:cat('rv'),bw:cat('bw'),ug:L.ug})}}};
const brFlush=()=>{tileFailures.clear();job=null;BK.clear();for(const[k,t]of[...TILES])drop(k,t);SIDX.clear();OO[0]=OO[1]=0};
W3.br=v=>{
  W3.brW=v;
  if(!PA||!LI||v===(westKey||brOn))return;
  const b=BRS||brMk(),key=typeof v==='string'?v:'';
  const q=key?westTrack(key,b.A):b[v?'B':'A'];
  brFlush();PA=q.PA;LI=q.LI;brOn=v===true;westKey=key;
};
const brF=k=>(westKey?westPrefix(k):brOn&&k<242?'s':'')+String(k).padStart(2,'0');
// 蘇澳新站內的東西是照正線里程、正線橫距擺的：那一段用正線的座標去畫
function*brWrap(t,it,main,r){const s=t.s;let sr;for(;;){const P=PA,L=LI,S=t.s,R=t.sr;if(main){PA=BRS.A.PA;LI=BRS.A.LI}t.s=r;t.sr=sr;let q;try{q=it.next()}finally{sr=t.sr;PA=P;LI=L;t.s=S;t.sr=R}if(q.done)return;yield}}
const brS=t=>brOn&&t.s[0]<580800;
function*brStation(t){if(!brS(t)||t.s[0]<578400){yield*station(t);return}yield*brWrap(t,station(t),true,[579450,580800]);yield*brWrap(t,photoExtra16(t),false,[578400,579840])}
// 支線的號誌：進站、出發的位置照影片；沒看到的不放
const SGB3=[['S','dep','蘇澳',576942,-2.3,'dw'],['S','home','蘇澳新',579010,-3,'hi4'],['N','home','蘇澳',578556,-2.75,'mid'],['N','dep','蘇澳新',579796,-2.95,'dw']];
function brSig(){for(const k of['S','N']){SIG[k]=SIG[k].filter(q=>{const S=S_of(k,q.s),n=q.own?q.n:LI.st[q.st]&&LI.st[q.st].n;if(/^蘇澳/.test(n||'')){const e=SGB3.find(e=>e[0]==k&&e[1]==q.kind&&e[2]==n);if(!e)return S>579560;q.s=T_of(k,e[3]);q.o=e[4];q.ty=e[5];return true}return S>579560});SIG[k].sort((a,b)=>a.s-b.s)}}
