// ===== 發車方式依站等（縱貫線南段、屏東線、南迴線） =====
// 有運轉人員的站：開車鈴＋開車燈。甲、乙種簡易站：司機員與車長先呼喚應答，再由車長用行調無線電通告。一般簡易站、招呼站：車長吹哨、關門後用無線電通告
const DSP={B:new Set('花壇,南靖,後壁,林鳳營,佳冬,美術館,枋山,瀧溪,康樂'.split(',')),C:new Set('大村,永靖,石榴,石龜,嘉北,水上,柳營,拔林,南科,大橋,仁德,左營,內惟,鼓山,三塊厝,民族,科工館,正義,後庄,六塊厝,歸來,麟洛,竹田,崁頂,鎮安,東海,內獅'.split(','))};
window.R3NL=n=>DSP.B.has(n)||DSP.C.has(n);
function dspOf(i){
  if(CUR&&/^taitung(~r)?$/.test(CUR.id)&&!(G&&G.T.freight))return window.R3DATA.yard[STOPS[i]?.n]?.radio||'';
  if(!CUR||!/^south(link)?(~r)?$/.test(CUR.id)||G&&G.T.freight)return '';const s=STOPS[i];return s?DSP.B.has(s.n)?'B':DSP.C.has(s.n)?'C':'':'';}
const DGT='零一二三四五六七八九';
function dspNo(v){const n=G.cfg&&G.cfg.svc?String(G.cfg.svc):'';return n?(v?[...n].map(c=>DGT[+c]??c).join(''):n)+(v?'次':' 次'):'';}
function sqk(t,d){const A=AU.ctx;if(!A||!soundOn||annVol<=0)return;const n=Math.floor(A.sampleRate*d),b=A.createBuffer(1,n,A.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1);const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=1700;f.Q.value=.8;g.gain.value=.05*annVol;s.connect(f);f.connect(g);g.connect(AU.master);s.start(A.currentTime+t);}
function rdoSay(L){if(!annOn||!soundOn||annVol<=0||G.mult>2||!('speechSynthesis' in window))return;try{sqk(0,.18);L.forEach(([t,p],i)=>{const u=new SpeechSynthesisUtterance(t);u.lang='zh-TW';const v=annVoice('zh-TW');if(v)u.voice=v;u.rate=1.18;u.pitch=p;u.volume=annVol;u.onend=()=>sqk(0,.14);speechSynthesis.speak(u);});}catch(e){}}
// 車長哨子：約 2.9 kHz，哨珠顫音
function whis9(){const A=AU.ctx;if(!A||!soundOn)return;for(const [a,d] of [[0,.28],[.42,1.25]]){const t=A.currentTime+.03+a,g=A.createGain(),m=A.createGain(),l=A.createOscillator(),lg=A.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.03);g.gain.setValueAtTime(.05,t+d-.06);g.gain.linearRampToValueAtTime(0,t+d);m.gain.value=.62;l.type='triangle';l.frequency.value=34;lg.gain.value=.38;l.connect(lg);lg.connect(m.gain);l.start(t);l.stop(t+d+.05);for(const [f,v] of [[2880,1],[3060,.55],[5800,.12]]){const o=A.createOscillator(),q=A.createGain();o.frequency.setValueAtTime(f*.96,t);o.frequency.linearRampToValueAtTime(f,t+.05);q.gain.value=v;o.connect(q);q.connect(m);o.start(t);o.stop(t+d+.05);}m.connect(g);g.connect(AU.master);}}
const depRed=p=>(blkOn()||G&&G.itl)&&aspAt(p)==='R';
// 甲、乙種簡易站：開車前互相確認出發號誌
function crStep(){crTick();const i=G.atIdx;if(i==null||i<0||!isFinite(G.dwellEnd)||dspOf(i)!=='B')return;if(!G.cr||G.cr.k!==G.k||G.cr.i!==i)G.cr={k:G.k,i,s:0};const c=G.cr,st=STOPS[i];if(c.s||G.clock<G.dwellEnd-closeRecDur()-13||depRed(st.pos+45))return;crSay(c,st);}
function crTick(){const c=G.cr;if(c&&c.s===1&&G.clock>=c.t){c.s=2;msg('車長　'+dspNo()+'機車長',c.w,'#9be7a1',4);}}
function crSay(c,st){c.s=1;const w=/^(southlink|taitung)/.test(CUR.id)?'':CUR.id==='south'?'下行':'上行';c.t=G.clock+2.6;c.w=st.n+w+'出發　All Right';msg('司機員　'+dspNo()+'車長',c.w,'#80deea',4);rdoSay([[dspNo(1)+'車長，'+st.n+w+'出發，歐賴',.78],[dspNo(1)+'機車長，'+st.n+w+'出發，歐賴',1.02]]);}
// 車長通告開車：車門關妥、號誌已開通才喊；喊完才算收到出發號訊
function dspGo(L){if(!L.rd||L.said)return;crTick();if(G.clock<L.t0+1.2||depRed(L.p))return;const st=STOPS[L.st];if(L.rd==='B'&&!(G.cr&&G.cr.i===L.st&&G.cr.s)){G.cr={k:G.k-1,i:L.st,s:0};crSay(G.cr,st);L.t0=G.clock+4.8;return;}
  L.said=true;L.at=G.clock+2.6;msg(st.n+'站　請開車，謝謝','車長無線電'+(dspNo()?'　'+dspNo():''),'#9be7a1',4);rdoSay([[(dspNo(1)?dspNo(1)+'，':'')+st.n+'站，請開車，謝謝',1.02]]);}
// 月台顯示器：照時刻表找這一站、這個方向接下來兩班會停的車
const PIDT={};
function pidList(n,k){const D_=svcDay(G&&G.cfg&&G.cfg.svc),west=!!R3.D.code,K=(west?'w':'')+n+k+D_.getDay();if(PIDT[K])return PIDT[K];const L=[],hm=x=>{x=String(x).padEnd(6,'0');return +x.slice(0,2)*3600+ +x.slice(2,4)*60+ +x.slice(4,6);},re=k==='S'?/(^|;)south(link)?:/:/(^|;)south(link)?~r:/;for(const r of TT){
    if(!r[6].includes(n+' ')||!runsOn(r,D_))continue;
    if(west){
      // 按這一行的出發方向選車。成追線接山、海線時方向會改變，不能只看整列的首段。
      if(!r[5].split(';').some(leg=>{
        const [id,from,to]=leg.split(':');
        if(!LN3.has(id)||id.endsWith('~r')!==(k==='N'))return false;
        const list=LINES[id].sta,idx=x=>list.findIndex(v=>v[0]===x),i=idx(n);
        return i>=0&&i>=idx(from)&&i<idx(to);
      }))continue;
    }else if(!re.test(r[5]))continue;
    const S=r[6].split(',').map(q=>q.split(' ')),i=S.findIndex(q=>q[0]===n);if(i<0||i===S.length-1)continue;const a=hm(S[i][1]),d=hm(S[i][2]);if(i&&d-a<15)continue;const lc=r[1]==='區間';L.push({no:r[0],to:S[S.length-1][0],a,d,lc,fast:/區間快/.test(r[2]),nm:lc?(/區間快/.test(r[2])?'區間快車':'區間車'):(r[2].split(/[ （(]/)[0]||'對號列車')});}L.sort((a,b)=>a.d-b.d);return PIDT[K]=L;}
window.R3PID=(n,k,tk)=>{const c=(G?G.clock:43200)%86400,f=v=>String(Math.floor(v/3600)%24).padStart(2,'0')+':'+String(Math.floor(v/60)%60).padStart(2,'0'),L=khPid(n,k,tk,pidList(n,k));let R=L.filter(q=>q.d>=c-20).slice(0,2);if(R.length<2)R=R.concat(L.slice(0,2-R.length));return {clk:f(c),rows:R.map(q=>({no:q.no,to:q.to,t:f(q.d),lc:q.lc&&!q.fast,re:'準點'})),msg:R[0]?(R[0].lc&&!R[0].fast?'各站暫停　終點站：'+R[0].to:R[0].nm+'　終點站：'+R[0].to):''};};

// 高雄四面看板：列車排在哪一股只有影片看得到的才確定；玩家自己走拐股時移到拐股那面
function khPid(n,k,tk,L){
  if(!tk)return L;
  if(n==='美術館'){
    // 僅用遊戲的待避判定分面，不能將推算股道當成臺鐵公布資料。
    const outer=tk==='1A'||tk==='2B',s=STOPS.find(x=>x.n===n);
    if(!s)return [];
    return L.filter(q=>{
      const mine=String(G?.cfg.svc||'')===q.no&&G.sched.some(e=>e.st.i===s.i);
      const siding=mine?G.sidings.some(r=>r.p===s.pos):
        q.d-q.a>=180&&!!ttOvertake(q.no,s,q.a,q.d,false,k==='N'?'south~r':'south');
      return outer===siding;
    });
  }
  const mine=G&&G.cfg?String(G.cfg.svc||''):'',al=tk==='1B'||tk==='2B',on=q=>khTw(q.no,k)||G&&G.kh&&String(q.no)===mine;return L.filter(q=>al===!!on(q));}
