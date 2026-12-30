// ===== 運轉紀錄：開過哪、開到哪，存在這台裝置；沒開完的可以接著開 =====
const RL_K='r3d_runs',RLG={L:null,id:null,t:0,ds:null,km:0,sec:0};
function rlLoad(){if(RLG.L)return RLG.L;let o=null;try{o=JSON.parse(localStorage.getItem(RL_K)||'null')}catch(e){}RLG.L=o&&Array.isArray(o.runs)?o:{v:1,runs:[],seen:{}};RLG.L.seen=RLG.L.seen||{};return RLG.L;}
function rlStore(){const L=rlLoad();L.runs.sort((a,b)=>b.u-a.u);let n=0;L.runs=L.runs.filter(r=>{if(!r.ok&&r.sv&&++n>15)delete r.sv;return true}).slice(0,120);try{localStorage.setItem(RL_K,JSON.stringify(L));RLG.bad=false;return true}catch(e){RLG.bad=true;return false}}
const rlRec=()=>RLG.id&&rlLoad().runs.find(r=>r.id===RLG.id);
function rlStart(cfg){
  RLG.si=null;RLG.marked=new Set();RLG.ck=null;RLG.done=false;
  const C=cfg.carry;if(C&&RLG.id&&(C.res||rlRec()||RLG.pre)){RLG.ds=null;return}RLG.id='r'+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36);RLG.pre=true;RLG.km=0;RLG.sec=0;RLG.ds=null;RLG.d=Date.now();RLG.fst=G.sched[0].st.n;}
function rlSnap(){
  const g=G,S=g.sched,e=S.filter(q=>!q.st.dep);
  const at=g.doors&&g.atIdx>=0?S.findIndex(q=>q.st.i===g.atIdx):g.k-1;
  const i=Math.max(0,Math.min(e.length-1,at)),A=e[i],p=A.st.pos,c={...g.cfg,serviceDay:g.serviceDay};
  for(const k of ['cfg0','carry','t1','depot'])delete c[k];
  const dep=!!(g.shunt||g.boot&&!g.boot.done||g.pos<p-60);
  const dp=g.doors||dep?0:Math.max(0,Math.round(g.pos-p));
  // 清車和入庫仍是同一趟。保留末兩個客站，以便重建末站的到開時間、
  // 車頭停點和基地進路。已經計入的客站成績不能在續開時重算。
  const entry=g.dep?.i;
  const yard=entry&&i>0&&i===e.length-1&&S[S.length-1].st.dep&&!g.done?{
    key:entry.key,prev:e[i-1].st.n,t0:e[i-1].dep,offset:g.pos-entry.P,
    doors:!!g.doors,dwell:g.dwellEnd,open:g.dOpen,wash:!!g.dW
  }:null;
  return {c,ln:CUR.id,a:A.st.n,b:e[e.length-1].st.n,dp,v:g.v,t1:A.dep??g.clock,ck:Math.round(g.clock),
    sc:Math.round(g.score),rs:g.results,an:g.atpN||0,ot:+(g.overT||0).toFixed(1),wx:g.wx,li:g.lights,
    sp:(g.carryStops||0)+i,fr:g.thruFrom||S[0].st.n,nx:yard?DEPN[entry.key]:e[i+1]?.st.n||'',
    yard,end:!yard&&i>=e.length-1};
}
function rlGrade(){
  const stops=G.sched.length-1,max=(scoredStops(G.sched)+(G.carryStops||0))*150,r=max?G.score/max:0;
  const rank=r>=.9?'S':r>=.75?'A':r>=.55?'B':r>=.35?'C':'D';
  return {stops,max,r,rank};
}
function rlSave(force=false){
  if(!G||G.resultShown&&!force||!RLG.id)return;
  let r=rlRec();
  if(r?.ok&&!RLG.bad)return;
  const complete=G.done&&!(G.cfg.segs&&G.cfg.thruI<G.cfg.segs.length-1);
  if(!r){
    if(!force&&!complete&&RLG.km<.3)return;
    const sv=G.cfg.svc?SVC.find(x=>x.no===G.cfg.svc):null;
    r={id:RLG.id,d:RLG.d||Date.now(),no:G.cfg.svc||'',tr:G.cfg.train,
      nm:(sv?sv.label:G.T.name).replace(/（.*/,''),ln:CUR.id,a:RLG.fst||G.sched[0].st.n};
    rlLoad().runs.unshift(r);
  }
  const s=rlSnap();
  r.u=Date.now();r.b=s.b;r.at=s.a;r.nx=s.nx;r.dp=s.dp;
  r.km=+((r.k0||0)+RLG.km).toFixed(2);r.s=Math.round((r.s0||0)+RLG.sec);
  r.sc=s.sc;r.mx=s.sp*150;
  if(complete){
    // 停妥就完成紀錄。結算畫面延遲顯示的幾秒內也可能切到背景。
    const {rank,max}=rlGrade();
    r.ok=1;r.rk=rank;r.mx=max;r.at=r.b;delete r.sv;
  }else r.sv=s;
  rlStore();
}
function rlTick(){if(!G||!RLG.id)return;const p=G.pos,g=RLG;if(G.paused){g.ds=p;return}
  if(g.ds!=null){const d=p-g.ds;if(d>0&&d<120)g.km+=d/1000;if(g.ck!=null&&G.clock-g.ck>0&&G.clock-g.ck<20)g.sec+=G.clock-g.ck}
  // 停車點以車種對標，通勤車車頭可能停在名義站點前 42 公尺。開門即記錄，
  // 不必越過站牌才算到站。同一班、同一站倒車重越不再加一次。
  if(!g.si||g.sL!==STOPS){
    g.sL=STOPS;
    const stops=new Set(G.sched.filter(e=>!e.st.dep&&!e.boundary).map(e=>e.st.i));
    g.si=STOPS.map(s=>[stops.has(s.i)?s.pos-soAt(s):s.pos-20,s]);
  }
  const visit=s=>{
    if(!s||s.dep||g.marked.has(s.i))return;
    const S=rlLoad().seen,k=CUR.id;
    (S[k]??={})[s.n]=(S[k][s.n]||0)+1;
    g.marked.add(s.i);
  };
  if(G.doors&&G.atIdx>=0)visit(STOPS[G.atIdx]);
  if(g.ds!=null&&p>g.ds&&p-g.ds<120)
    for(const [q,s] of g.si)if(q>g.ds&&q<=p)visit(s);
  g.ds=p;g.ck=G.clock;const w=performance.now(),dr=G.doors;if(w-g.t>6000||dr!==g.dr||G.done&&!g.done){g.t=w;g.dr=dr;g.done=G.done;rlSave()}}
// 電力車進了中性區後，若像一般讀檔那樣停車就沒有牽引力。
// 只在集電弓跨著斷電區時檢查，按本段坡度和走行阻力估計能否惰行出清。
function rlCoast(v,from){
  const T=G.T,p=G.pos;
  if(T.de||T.diesel||!T.pantos.length)return;
  const front=Math.min(...T.pantos)*T.len,rear=Math.max(...T.pantos)*T.len;
  const n=NEUTRAL.find(q=>p-front>=q.a&&p-rear<q.b);
  if(!n)return;
  let vv=Number.isFinite(v)&&v>0&&v*3.6<=T.max+6?v*v:0;
  for(let z=p;vv>1&&z<n.b+rear;z+=5)
    vv-=10*(avgGrade(z,T.len)*9.8/1.06+resist(Math.sqrt(vv)*3.6)+.004);
  if(vv<=1){
    // 舊檔沒有速度，或已停在無電區。只退到同一站間，保留原時鐘與通過紀錄。
    G.pos=Math.max(from,n.a+front-250);
    msg('中性區內無法起步','已退回 '+Math.round(p-G.pos)+' 公尺，請助跑後惰行通過','#ffd54f',9);
    return;
  }
  G.v=v;G.notch=G.br=G.tBd=G.prevTB=0;G.scPv=v;
  G.neut=true;G.vcbT=2;G.pf=pantoFrac(T,p);G.kv=0;
  updateLever();setPause(true);
  const speed=Math.round(v*3.6)+' km/h';
  // 先讓玩家看見續滑速度，按「繼續駕駛」才走。離開暫停畫面即還原標題。
  const panel=$('pause'),title=panel.querySelector('h2'),original=title.textContent;
  title.textContent='中性區　'+speed+' 惰行續開';
  const reset=new MutationObserver(()=>{
    if(panel.classList.contains('hide')){title.textContent=original;reset.disconnect()}
  });
  reset.observe(panel,{attributes:true,attributeFilter:['class']});
  msg('中性區內續開','以 '+speed+' 惰行，出清後再加速','#ffd54f',8);
}
// 接著開：從最後停的那一站重建，再把車放回離開時的位置
function rlResume(id){const L=rlLoad(),r=L.runs.find(x=>x.id===id),s=r&&r.sv;if(!s)return'這筆沒有可以接的進度';if(!(window.W3&&W3.ok))return'3D 還在載入，等一下再按';
  const c=Object.assign({},s.c),r0=s.c.r0||{svRng:s.c.svRng||null,from:s.c.from,to:s.c.to},c0=Object.assign({},s.c,r0);delete c0.r0;c.r0=r0;if(c.svc&&!SVC.find(x=>x.no===c.svc)){const v=ttGet(c.svc);if(!v)return c.svc+' 次現在的時刻表找不到了，沒辦法接';SVC.push(v)}
  // 跨線到站後、thruNext() 前存檔，本站就是本段終點。按原本的接續規則開下一段。
  const next=s.end&&c.svc&&c.segs?.[c.thruI+1],line=next||s.ln;
  if(!LINES[line.split('~')[0]])return'找不到這條路線';
  if(CUR.id!==line)loadLine(line);
  const yard=s.yard;
  const ix=n=>STOPS.findIndex(q=>q.n===n),i=ix(yard?yard.prev:s.a),j=ix(s.b);
  if(yard){
    const key=depKey(c.svc,yard.prev,s.b,CUR.id.endsWith('~r')?'N':'S',c.dep||'a').i;
    if(next||key!==yard.key||!W3.altOf(key)||!Number.isFinite(yard.offset))return'入庫進路已變更，這筆接不回去';
  }
  if(!next&&(i<0||j<0||j<=i))return'車站資料改過，這筆接不回去';
  let contig=true;
  if(c.svc){
    const st=svcStops(SVC.find(x=>x.no===c.svc));
    if(!st||st.length<2)return'這班車的停站改過，這筆接不回去';
    if(next){
      c.thruI++;c.svRng=null;contig=st[0].st.n===s.a;
    }else{
      if(!st.some(q=>q.st.i===i)||!st.some(q=>q.st.i===j))return'這班車的停站改過，這筆接不回去';
      c.svRng=[i,j];
    }
  }else{c.from=i;c.to=j;c.t1=yard?yard.t0:s.t1}
  if(c.segs){delete c0.segs;delete c0.thruI;delete c0.svRng;c0.ln=c.segs[0]}c.cfg0=c0;c.depot=false;
  c.carry={score:s.sc,results:s.rs||[],atpN:s.an,overT:s.ot,wx:s.wx,lights:s.li,mult:1,clock:s.ck,stops:Math.max(0,(s.sp||0)-(yard?1:0)),from:s.fr,contig,lastN:s.a,res:1};
  RLG.id=id;RLG.pre=false;r.k0=r.km||0;r.s0=r.s||0;RLG.km=0;RLG.sec=0;RLG.ds=null;RLG.t=performance.now();startGame(c);
  const nx=G.sched[1];
  if(yard){
    const last=G.sched.length-1,entry=G.dep.i;
    G.clock=s.ck;G.pos=entry.P+yard.offset;G.v=0;G.shunt=false;G.dW=yard.wash;
    G.doors=G.pendingAdv=yard.doors;G.atIdx=yard.doors?entry.gi:-1;
    G.k=yard.doors?last-1:last;G.dClose=null;G.dOpen=yard.open;
    G.dwellEnd=yard.doors?Math.max(s.ck,yard.dwell||s.ck):Infinity;
    G.bellDone=G.closeDone=!yard.doors;G.pi=G.passes.length;
    for(const event of G.xev)event.st='gone';
    RLG.marked.add(entry.gi);
    G.msgs=[];
    if(yard.doors)msg('接續清車',entry.st+' 清車完畢後開往'+DEPN[entry.key],'#9be7a1',7);
    else depMsg();
  }else if(!next&&s.dp>150&&nx&&nx.st.pos-STOPS[i].pos>400){
    G.pos=Math.min(STOPS[i].pos+s.dp,nx.st.pos-60);
    G.doors=false;G.dClose=null;G.atIdx=-1;G.pendingAdv=false;G.k=1;G.v=0;
    G.clock=Math.max(s.ck,G.sched[0].dep);G.annNextAt=G.clock+10;G.annArrDone=-1;
    G.bellDone=true;G.closeDone=true;
    while(G.pi<G.passes.length&&G.passes[G.pi].st.pos<=G.pos)G.pi++;
    for(const e of G.xev)if(e.z<G.pos+1500)e.st='gone';
    G.msgs=[];
    rlCoast(s.v,STOPS[i].pos);
    if(!G.msgs.length)msg('接著上次開','停在 '+s.a+' 站之後 '+(s.dp/1000).toFixed(1)+' km，'+(nx.boundary?'通過 ':'下一站 ')+nx.st.n,'#9be7a1',7);
  }
  // 起點與讀檔位置不同，必須依實際車尾和讀檔時刻重新取得單線進路。
  sgInit();
  return'';}
async function rlPack(){const u=new TextEncoder().encode(JSON.stringify(rlLoad())),b64=a=>{let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)};try{const z=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());return'TRA1z.'+b64(z)}catch(e){return'TRA1j.'+b64(u)}}
async function rlUnpack(t){t=String(t).replace(/\s+/g,'');const m=/^TRA1([zj])\.([A-Za-z0-9+/=]+)$/.exec(t);if(!m)throw'這不是運轉紀錄碼，請整段貼上';let u;try{u=Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0));if(m[1]==='z')u=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}catch(e){throw'碼不完整，可能少貼了一段'}
  let o;try{o=JSON.parse(new TextDecoder().decode(u))}catch(e){throw'碼不完整，可能少貼了一段'}if(!o||!Array.isArray(o.runs))throw'這不是運轉紀錄碼';const L=rlLoad();let n=0;for(const r of o.runs){if(!r||typeof r.id!=='string'||!/^r[a-z0-9]{4,24}$/.test(r.id))continue;const q=L.runs.findIndex(x=>x.id===r.id);if(q<0){L.runs.push(r);n++}else if((r.u||0)>(L.runs[q].u||0)){L.runs[q]=r;n++}}
  for(const k in o.seen||{}){const S=L.seen[k]=L.seen[k]||{};for(const s in o.seen[k])S[s]=Math.max(S[s]||0,+o.seen[k][s]||0)}rlStore();return n}
