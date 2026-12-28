// ===== 運轉紀錄：開過哪、開到哪，存在這台裝置；沒開完的可以接著開 =====
const RL_K='r3d_runs',RLG={L:null,id:null,t:0,ds:null,km:0,sec:0};
function rlLoad(){if(RLG.L)return RLG.L;let o=null;try{o=JSON.parse(localStorage.getItem(RL_K)||'null')}catch(e){}RLG.L=o&&Array.isArray(o.runs)?o:{v:1,runs:[],seen:{}};RLG.L.seen=RLG.L.seen||{};return RLG.L;}
function rlStore(){const L=rlLoad();L.runs.sort((a,b)=>b.u-a.u);let n=0;L.runs=L.runs.filter(r=>{if(!r.ok&&r.sv&&++n>15)delete r.sv;return true}).slice(0,120);try{localStorage.setItem(RL_K,JSON.stringify(L));RLG.bad=false;return true}catch(e){RLG.bad=true;return false}}
const rlRec=()=>RLG.id&&rlLoad().runs.find(r=>r.id===RLG.id);
function rlStart(cfg){const C=cfg.carry;if(C&&RLG.id&&(C.res||rlRec()||RLG.pre)){RLG.ds=null;return}RLG.id='r'+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36);RLG.pre=true;RLG.km=0;RLG.sec=0;RLG.ds=null;RLG.d=Date.now();RLG.fst=G.sched[0].st.n;}
function rlSnap(){const g=G,S=g.sched,n=S.length,e=S.filter(q=>!q.st.dep),at=g.doors&&g.atIdx>=0?S.findIndex(q=>q.st.i===g.atIdx):g.k-1,i=Math.max(0,Math.min(e.length-1,at)),A=S[i],p=A.st.pos,c=Object.assign({},g.cfg);for(const k of['cfg0','carry','t1','depot'])delete c[k];
  const dep=!!(g.shunt||g.boot&&!g.boot.done||g.pos<p-60),dp=g.doors||dep?0:Math.max(0,Math.round(g.pos-p));
  return{c,ln:CUR.id,a:A.st.n,b:e[e.length-1].st.n,dp,t1:A.dep??g.clock,ck:Math.round(g.clock),sc:Math.round(g.score),rs:g.results,an:g.atpN||0,ot:+(g.overT||0).toFixed(1),wx:g.wx,li:g.lights,sp:(g.carryStops||0)+i,fr:g.thruFrom||S[0].st.n,nx:S[i+1]&&!S[i+1].st.dep?S[i+1].st.n:'',end:i>=e.length-1};}
function rlSave(){if(!G||G.resultShown||!RLG.id)return;let r=rlRec();if(!r){if(RLG.km<.3)return;const sv=G.cfg.svc?SVC.find(x=>x.no===G.cfg.svc):null;r={id:RLG.id,d:RLG.d||Date.now(),no:G.cfg.svc||'',tr:G.cfg.train,nm:(sv?sv.label:G.T.name).replace(/（.*/,''),ln:CUR.id,a:RLG.fst||G.sched[0].st.n};rlLoad().runs.unshift(r)}
  const s=rlSnap();r.u=Date.now();r.b=s.b;r.at=s.a;r.nx=s.nx;r.dp=s.dp;r.km=+((r.k0||0)+RLG.km).toFixed(2);r.s=Math.round((r.s0||0)+RLG.sec);r.sc=s.sc;r.mx=(s.sp||0)*150;if(!r.ok){if(s.end&&!(G.cfg.segs&&G.cfg.thruI<G.cfg.segs.length-1))delete r.sv;else r.sv=s}rlStore();}
function rlDone(rank,max){if(!RLG.id)return;rlSave();const r=rlRec();if(!r)return;r.ok=1;r.rk=rank;r.mx=max;r.sc=Math.round(G.score);r.at=r.b;r.u=Date.now();delete r.sv;rlStore();}
function rlTick(){if(!G||!RLG.id)return;const p=G.pos,g=RLG;if(G.paused){g.ds=p;return}
  if(g.ds!=null){const d=p-g.ds;if(d>0&&d<120)g.km+=d/1000;if(g.ck!=null&&G.clock-g.ck>0&&G.clock-g.ck<20)g.sec+=G.clock-g.ck}
  // 停過、通過的站
  if(g.ds!=null&&(!g.si||g.sL!==STOPS)){g.sL=STOPS;g.si=STOPS.map(s=>[s.pos,s.n])}if(g.si&&g.ds!=null&&p>g.ds&&p-g.ds<120)for(const[q,n]of g.si)if(q-20>g.ds&&q-20<=p&&n){const k=CUR.id,S=rlLoad().seen;(S[k]=S[k]||{})[n]=(S[k][n]||0)+1}
  g.ds=p;g.ck=G.clock;const w=performance.now(),dr=G.doors;if(w-g.t>6000||dr!==g.dr){g.t=w;g.dr=dr;rlSave()}}
for(const e of['pagehide','visibilitychange'])addEventListener(e,()=>{if(e==='pagehide'||document.hidden)rlSave()});
// 接著開：從最後停的那一站重建，再把車放回離開時的位置
function rlResume(id){const L=rlLoad(),r=L.runs.find(x=>x.id===id),s=r&&r.sv;if(!s)return'這筆沒有可以接的進度';if(!(window.W3&&W3.ok))return'3D 還在載入，等一下再按';
  const c=Object.assign({},s.c),r0=s.c.r0||{svRng:s.c.svRng||null,from:s.c.from,to:s.c.to},c0=Object.assign({},s.c,r0);delete c0.r0;c.r0=r0;if(c.svc&&!SVC.find(x=>x.no===c.svc)){const v=ttGet(c.svc);if(!v)return c.svc+' 次現在的時刻表找不到了，沒辦法接';SVC.push(v)}
  if(!LINES[s.ln.split('~')[0]])return'找不到這條路線';if(CUR.id!==s.ln)loadLine(s.ln);const ix=n=>STOPS.findIndex(q=>q.n===n),i=ix(s.a),j=ix(s.b);if(i<0||j<0||j<=i)return'車站資料改過，這筆接不回去';
  if(c.svc){const st=svcStops(SVC.find(x=>x.no===c.svc));if(!st||!st.some(q=>q.st.i===i)||!st.some(q=>q.st.i===j))return'這班車的停站改過，這筆接不回去';c.svRng=[i,j]}else{c.from=i;c.to=j;c.t1=s.t1}
  if(c.segs){delete c0.segs;delete c0.thruI;delete c0.svRng;c0.ln=c.segs[0]}c.cfg0=c0;c.depot=false;
  c.carry={score:s.sc,results:s.rs||[],atpN:s.an,overT:s.ot,wx:s.wx,lights:s.li,mult:1,clock:s.ck,stops:s.sp||0,from:s.fr,contig:true,lastN:s.a,res:1};
  RLG.id=id;RLG.pre=false;r.k0=r.km||0;r.s0=r.s||0;RLG.km=0;RLG.sec=0;RLG.ds=null;RLG.t=performance.now();startGame(c);
  const nx=G.sched[1];if(s.dp>150&&nx&&nx.st.pos-STOPS[i].pos>400){G.pos=Math.min(STOPS[i].pos+s.dp,nx.st.pos-60);G.doors=false;G.dClose=null;G.atIdx=-1;G.pendingAdv=false;G.k=1;G.v=0;G.clock=Math.max(s.ck,G.sched[0].dep);G.annNextAt=G.clock+10;G.annArrDone=-1;G.bellDone=true;G.closeDone=true;while(G.pi<G.passes.length&&G.passes[G.pi].st.pos<=G.pos)G.pi++;for(const e of G.xev)if(e.z<G.pos+1500)e.st='gone';G.msgs=[];msg('接著上次開','停在 '+s.a+' 站之後 '+(s.dp/1000).toFixed(1)+' km，下一站 '+nx.st.n,'#9be7a1',7)}
  return'';}
async function rlPack(){const u=new TextEncoder().encode(JSON.stringify(rlLoad())),b64=a=>{let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)};try{const z=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());return'TRA1z.'+b64(z)}catch(e){return'TRA1j.'+b64(u)}}
async function rlUnpack(t){t=String(t).replace(/\s+/g,'');const m=/^TRA1([zj])\.([A-Za-z0-9+/=]+)$/.exec(t);if(!m)throw'這不是運轉紀錄碼，請整段貼上';let u;try{u=Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0));if(m[1]==='z')u=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}catch(e){throw'碼不完整，可能少貼了一段'}
  let o;try{o=JSON.parse(new TextDecoder().decode(u))}catch(e){throw'碼不完整，可能少貼了一段'}if(!o||!Array.isArray(o.runs))throw'這不是運轉紀錄碼';const L=rlLoad();let n=0;for(const r of o.runs){if(!r||typeof r.id!=='string'||!/^r[a-z0-9]{4,24}$/.test(r.id))continue;const q=L.runs.findIndex(x=>x.id===r.id);if(q<0){L.runs.push(r);n++}else if((r.u||0)>(L.runs[q].u||0)){L.runs[q]=r;n++}}
  for(const k in o.seen||{}){const S=L.seen[k]=L.seen[k]||{};for(const s in o.seen[k])S[s]=Math.max(S[s]||0,+o.seen[k][s]||0)}rlStore();return n}
