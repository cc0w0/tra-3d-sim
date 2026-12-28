// ------------- 駕駛 ------------
const NT=['EB','B7','B6','B5','B4','B3','B2','B1','N','P1','P2','P3','P4'];
const st={k:'S',s:0,v:0,n:8,run:false,view:+(localGet('v')||0),t:0,lx:0,ly:0,ox:0,ov:0};
let trip=null,demoS=177300,last=0,shT=null,sm=0;const VMAX=130;
const limAt=s=>{let v=VMAX;for(const[a,b,l]of LIMS)if(s>=a&&s<b)v=Math.min(v,l);return v};
function mkTrip(a,b,exp){const k=a<b?'S':'N',L=[];for(let i=a;k=='S'?i<=b:i>=b;i+=k=='S'?1:-1){const s=LI.st[i];if(i!=a&&i!=b&&exp&&!EXP.has(s.n))continue;const[p,q]=k=='S'?s.S:[PA.N.L-s.N[1],PA.N.L-s.N[0]],len=q-p;L.push({idx:i,n:s.n,en:s.en,a:p,b:q,x:len<172?q-2:Math.min(q-6,(p+q)/2+82)})}return{k,stops:L,i:1,free:true,dwell:0,log:[],from:L[0].n,to:L[L.length-1].n}}
const EXP=new Set(['彰化','員林','田中','斗六','斗南','嘉義','新營','善化','臺南','岡山','新左營','高雄']);
async function loadAt(s,txt){$('wait').hidden=false;$('waitT').textContent=txt||'鋪軌中';recenter(s);const t0=performance.now();for(;;){want();if(ready(s))break;const e=performance.now()+45;while(performance.now()<e&&pump(12));const L=needKey(s),k=L.filter(j=>TILES.get(j)?.state=='on').length;$('waitB').style.width=Math.round((k+.3)/(L.length)*100)+'%';await new Promise(r=>setTimeout(r,0));if(performance.now()-t0>90000){note('載入太久，請重新整理試試');break}}$('wait').hidden=true}
async function start(a,b,exp){audio();$('menu').hidden=true;$('res').hidden=true;trip=mkTrip(a,b,exp);st.k=trip.k;st.s=trip.stops[0].x;Object.assign(st,{v:0,n:8,t:0,run:false});sm=0;st.ox=T_of(st.k=='S'?'N':'S',S_of(st.k,st.s))-3200;st.ov=24;job=null;for(const[k,t]of[...TILES])if(t.state=='build')drop(k,t);await loadAt(S_of(st.k,st.s),`${trip.from} 準備中`);st.run=true;$('hud').hidden=false;view(st.view);note(`${trip.from} 出發，下一站 ${trip.stops[1].n}。推 P 加速。`);ui()}
async function skip(){if(!trip||trip.i>=trip.stops.length||$('wait').hidden==false)return;const p=trip.stops[trip.i],s=Math.max(st.s,p.x-1500);if(s-st.s<200){note('已經很近了，自己開啦');return}st.run=false;st.s=s;st.v=Math.min(limAt(S_of(st.k,s)),80)/3.6;st.n=8;sm=0;trip.dwell=0;trip.free=true;await loadAt(S_of(st.k,s),`前往 ${p.n}`);st.run=true;note(`${p.n} 前 1.5 公里，準備停車。`)}
function note(t,s=4200){const e=$('note');e.textContent=t;e.classList.add('on');clearTimeout(note.t);note.t=setTimeout(()=>e.classList.remove('on'),s)}
let nl='';function noteOnce(t){if(t!=nl){nl=t;note(t)}}
function phys(dt){const T=trip;let n=NT[st.n],a=0;const kv=st.v*3.6,S=S_of(st.k,st.s),lim=limAt(S);st.lim=lim;
 if(T.dwell>0){T.dwell-=dt;n=n[0]=='P'?'N':n;if(T.dwell<=0){T.free=true;note(`${T.stops[T.i]?`出發，下一站 ${T.stops[T.i].n}`:''}`);chime()}}
 if(kv>lim+4){if(!st.atp){st.atp=true;note(`超速！限速 ${lim}，ATP 幫你煞車`)}}else if(kv<lim-1)st.atp=false;
 if(st.atp&&n!='EB'&&(n[0]!='B'||+n[1]<4))n='B4';
 if(n[0]=='P'){a=.9*Math.min(1,48/Math.max(kv,1))*+n[1]/4}else if(n=='EB')a=-1.25;else if(n[0]=='B')a=-(.16+.14*+n[1]);
 sm+=(a-sm)*Math.min(1,dt*(n=='EB'?6:2.4));let ac=sm-(st.v>.02?.012+.0000052*kv*kv:0);if(st.v>.5){const g=(HhS(S+20)-HhS(S-20))/40*(st.k=='S'?1:-1);ac-=9.8*g}
 if(kv>VMAX&&ac>0)ac=0;st.v=Math.max(0,st.v+ac*dt);if(st.v<.05&&n[0]!='P')st.v=0;st.s=Math.min(st.s+st.v*dt,PA[st.k].L-8);st.t+=dt;
 const p=T.stops[T.i];if(p){const d=p.x-st.s;if(st.v>3&&d<900&&T.an!=T.i){T.an=T.i;note(`${p.n}，快到了。停車標再 ${Math.round(d)} 公尺。`)}
  if(st.v==0&&n[0]!='P'&&Math.abs(d)<16)arrive(p,d);else if(st.v==0&&d<90&&d>=16&&n[0]!='P')noteOnce(`短了 ${d.toFixed(0)} 公尺，再往前一點`);else if(d<-70){T.log.push([p.n,d]);note(`${p.n} 過站了啦，直接開下一站`);T.i++;if(T.i>=T.stops.length)finish()}}
 const o=st.k=='S'?'N':'S';st.ox+=st.ov*dt;const meet=PA[o].L-0,mine=T_of(o,S);if(st.ox-mine>500)st.ox=mine-3500-Math.random()*5500,st.ov=22+Math.random()*11;
 opp.forEach((c,i)=>{const s=st.ox-i*20;if(s<20||s>PA[o].L-20||Math.abs(s-mine)>2600){c.visible=false;return}c.visible=true;const q=at(o,s),f=i==7?-1:1;c.position.set(q.x,q.h,q.z);c.rotation.y=Math.atan2(q.dx*f,q.dz*f)})}
function arrive(p,d){const T=trip,a=Math.abs(d);T.log.push([p.n,d]);T.i++;nl='';chime();if(T.i>=T.stops.length)return finish();T.dwell=14;T.free=false;st.n=Math.min(st.n,4);note(`${p.n} ${a<1?'神停':a<4?'停得不錯':'有停到'}，誤差 ${a.toFixed(1)} 公尺。開門中`,6000)}
function finish(){const T=trip,L=T.log,ok=L.filter(l=>Math.abs(l[1])<16),av=ok.length?ok.reduce((s,l)=>s+Math.abs(l[1]),0)/ok.length:0;$('resT').textContent=ok.length==L.length?'全部停好，辛苦了':'到終點了';$('resD').textContent=`${T.from} → ${T.to}　停了 ${ok.length}/${L.length} 站　平均誤差 ${av.toFixed(1)} 公尺　用時 ${Math.floor(st.t/60)} 分 ${Math.round(st.t%60)} 秒`;$('res').hidden=false;st.n=4}
const EYE=[[-.45,2.62,0],[0,3.0,1],[0,8.5,-16],[9,3.4,10]];let tf=0;
function env(S){const h=HhS(S),t=h<-6.7?1:h<-5?(-5-h)/1.7:0;tf+=(t-tf)*.08;hemi.intensity=2.1-.95*tf;sun.intensity=3.3*(1-tf);scene.fog.color.copy(HAZE).lerp(DARK,tf);scene.fog.far=(Q>0?2700:2000)*(1-tf)+520*tf;scene.fog.near=60*(1-tf)+20*tf;if(FAR)FAR.visible=tf<.9}
const DARK=new THREE.Color(0x14171a);
function shadow(cx,cz,force){if(Q>0&&(!shT||Math.hypot(shT[0]-cx,shT[1]-cz)>5||force)){shT=[cx,cz];sun.target.position.set(cx,0,cz);sun.position.set(cx+SD.x*200,SD.y*200,cz+SD.z*200);sun.target.updateMatrixWorld();ren.shadowMap.needsUpdate=true}}
function camera(){const S=S_of(st.k,st.s);recenter(S);const q=at(st.k,st.s),v=st.view,sh=st.v*.00006,t=performance.now()/1000,jy=Math.sin(t*23+st.s*.7)*sh*7+Math.sin(st.s*.35)*sh*8,jx=Math.sin(st.s*.21)*sh*10;let e=EYE[v];if(q.h<-5&&v>1)e=[0,4.6,v==2?-9:0];cam.position.set(q.x+q.nx*(e[0]+jx)+q.dx*e[2],e[1]+jy+q.h,q.z+q.nz*(e[0]+jx)+q.dz*e[2]);
 const f=at(st.k,Math.min(PA[st.k].L-1,st.s+45)),yaw=Math.atan2(-(q.dx*.55+f.dx*.45),-(q.dz*.55+f.dz*.45))-st.lx,pit=[-.045,-.05,-.13,0][v]+st.ly+(f.h-q.h)/45;cam.rotation.set(pit,yaw,Math.sin(st.s*.29)*sh*2,'YXZ');env(S);const fw=v==3?0:48;shadow(q.x+q.dx*fw,q.z+q.dz*fw,opp[0]?.visible&&(sf++%6==0));selfTrain(v)}
let sf=0;const self=[];
function selfTrain(v){if(!self.length)for(let i=0;i<8;i++){const c=carMesh('emu',i==0||i==7?1:0);scene.add(c);self.push(c)}self.forEach((c,i)=>{const s=st.s-10-i*20;c.visible=v>=2&&s>12;if(!c.visible)return;const q=at(st.k,s),f=i==7?-1:1;c.position.set(q.x,q.h,q.z);c.rotation.y=Math.atan2(q.dx*f,q.dz*f)})}
function size(){const w=innerWidth,h=innerHeight;ren.setPixelRatio(Math.min(devicePixelRatio||1,[1,1.5,2][Q]));ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?66:52;const vy=w<h?.13:.1;if(st.view==0&&st.run)cam.setViewOffset(w,h,0,h*vy,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix()}
function setQ(q){Q=q;localSet('q',q);sun.castShadow=q>0;sun.shadow.mapSize.setScalar(q>1?2048:1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}shT=null;for(const k in M)M[k].needsUpdate=true;document.querySelectorAll('[data-q]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.q==q));size()}
// ----------- UI ------------
const dial=$('dial'),dc=dial.getContext('2d');
function ui(){const T=trip;if(!T)return;const kv=st.v*3.6,p=T.stops[T.i]||T.stops[T.stops.length-1],d=p.x-st.s,n=NT[st.n],S=S_of(st.k,st.s),lim=st.lim||VMAX;$('spd').textContent=Math.round(kv);$('dist').textContent=d>1000?(d/1000).toFixed(1)+' km':Math.max(-99,Math.round(d))+' m';$('nx').textContent=p.n;$('km').textContent='K'+(210.9+(S-1486)/1000).toFixed(1);$('lim').textContent='限 '+lim;$('lim').className=kv>lim?'over':'';$('nt').textContent=T.dwell>0?'開門':n;$('nt').className=n[0]=='P'?'p':n=='N'?'':'b';
 const sg=SIG[st.k].find(s=>s.s>st.s);$('sg').textContent=sg?`${sg.t}號誌 ${{G:'綠 平安',Y:'黃 注意',R:'紅 險阻'}[sg.a]||''} ${Math.round(sg.s-st.s)} m`:'';$('sg').dataset.a=sg?.a||'';$('knob').style.top=(100-st.n/(NT.length-1)*100)+'%';
 const w=dial.width,c=w/2;dc.clearRect(0,0,w,w);const A=v=>Math.PI*.75+v/140*Math.PI*1.5;dc.lineWidth=w*.03;dc.strokeStyle='#2b3238';dc.beginPath();dc.arc(c,c,c*.86,A(0),A(140));dc.stroke();dc.strokeStyle='#d83a2b';dc.beginPath();dc.arc(c,c,c*.86,A(lim),A(140));dc.stroke();dc.fillStyle='#e8ecee';dc.strokeStyle='#e8ecee';dc.textAlign='center';dc.textBaseline='middle';dc.font=`600 ${w*.075}px system-ui`;for(let v=0;v<=140;v+=10){const a=A(v),l=v%20?.07:.12;dc.lineWidth=v%20?w*.008:w*.014;dc.beginPath();dc.moveTo(c+Math.cos(a)*c*.9,c+Math.sin(a)*c*.9);dc.lineTo(c+Math.cos(a)*c*(.9-l),c+Math.sin(a)*c*(.9-l));dc.stroke();if(v%20==0)dc.fillText(v,c+Math.cos(a)*c*.63,c+Math.sin(a)*c*.63)}
 const a=A(Math.min(140,kv));dc.strokeStyle='#ff7a2e';dc.lineWidth=w*.022;dc.beginPath();dc.moveTo(c-Math.cos(a)*c*.14,c-Math.sin(a)*c*.14);dc.lineTo(c+Math.cos(a)*c*.8,c+Math.sin(a)*c*.8);dc.stroke();dc.fillStyle='#cfd5d8';dc.beginPath();dc.arc(c,c,c*.08,0,7);dc.fill()}
function setN(n){n=Math.max(0,Math.min(NT.length-1,n));if(n!=st.n){st.n=n;if(navigator.vibrate)navigator.vibrate(8)}}
{const l=$('lev');let on=false;const mv=e=>{const r=$('rail').getBoundingClientRect();setN(Math.round((1-(e.clientY-r.top)/r.height)*(NT.length-1)))};l.onpointerdown=e=>{on=true;l.setPointerCapture(e.pointerId);mv(e)};l.onpointermove=e=>on&&mv(e);l.onpointerup=l.onpointercancel=()=>on=false;
 let dr=null;cv.onpointerdown=e=>{dr=[e.clientX,e.clientY,st.lx,st.ly];cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(dr){st.lx=dr[2]+(e.clientX-dr[0])*-.004;st.ly=Math.max(-.6,Math.min(.7,dr[3]+(e.clientY-dr[1])*.003))}};cv.onpointerup=cv.onpointercancel=()=>{dr=null}}
addEventListener('keydown',e=>{const k=e.key;if(k=='ArrowUp'||k=='w')setN(st.n+1);else if(k=='ArrowDown'||k=='s')setN(st.n-1);else if(k==' ')setN(0);else if(k=='n')setN(8);else if(k=='c')view();else if(k=='h')horn();else return;e.preventDefault()});
function view(v){st.view=v??(st.view+1)%4;localSet('v',st.view);st.lx=st.ly=0;$('cab').hidden=st.view!=0||!trip;shT=null;size()}
$('bV').onclick=()=>view();$('bH').onclick=()=>horn();$('bM').onclick=()=>{demoS=S_of(st.k,st.s);st.run=false;trip=null;st.v=0;$('menu').hidden=false;$('hud').hidden=true;$('cab').hidden=true;opp.concat(self).forEach(c=>c.visible=false)};$('look').onclick=()=>{st.lx=st.ly=0};$('bK').onclick=skip;
document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>setEra(b.dataset.e));document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>setQ(+b.dataset.q));document.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{EX=b.dataset.x=='1';localSet('x',+EX);typeUI()});
let EX=localGet('x')=='1';const typeUI=()=>document.querySelectorAll('[data-x]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.x=='1')==EX));
$('go').onclick=()=>{const a=+$('fr').value,b=+$('to').value;if(a==b){$('err').textContent='起站跟終站一樣是要開去哪啦';return}$('err').textContent='';localSet('fr',a);localSet('to',b);start(a,b,EX)};$('swap').onclick=()=>{const a=$('fr').value;$('fr').value=$('to').value;$('to').value=a};
$('again').onclick=()=>{const T=trip.stops;start(T[T.length-1].idx,T[0].idx,EX)};$('home').onclick=()=>{$('res').hidden=true;$('bM').onclick()};
// ----------- 聲音 -----------
//SOUND//
function chime(){if(!ac||mute)return;[659,523].forEach((f,i)=>{const t=ac.currentTime+i*.45,o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.0001,t+.8);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.85)})}
// ------------ 迴圈 -----------
let uiT=0,fps=60,slow=0,wT=0;
function frame(t){requestAnimationFrame(frame);const raw=(t-last)/1000;last=t;const dt=Math.min(.05,raw);if(document.hidden||window.__hold||!LI||!$('wait').hidden)return;
 crossings(dt,t/1000);if((wT+=dt)>.4){wT=0;want()}
 if(st.run){phys(dt);camera();setSig();if((uiT+=dt)>.09){uiT=0;ui();sound()}const S=S_of(st.k,st.s);if(!ready(S)&&!TILES.get(Math.floor(S/LI.TL))?.g.children.length){loadAt(S,'前面還在鋪軌');}
  fps+=(1/Math.max(raw,.001)-fps)*.03;if(st.t>8&&fps<19){slow+=dt;if(slow>5&&Q>0){slow=0;setQ(Q-1);note('畫面有點喘，幫你降一級畫質')}}else slow=0}
 else demo(dt);
 pump(st.run?(st.v<1?BUD*2:BUD):14);ren.render(scene,cam)}
function demo(dt){demoS+=dt*9;if(demoS>LI.L[0]-300)demoS=8000;recenter(demoS);const q=at('S',demoS),h=q.h;cam.clearViewOffset();const o=h<-5?0:7.5;cam.position.set(q.x+q.nx*o,5.2+h,q.z+q.nz*o);cam.rotation.set(-.06,Math.atan2(-q.dx,-q.dz)+(h<-5?0:.22),0,'YXZ');env(demoS);shadow(q.x+q.dx*45,q.z+q.dz*45);sound()}
addEventListener('resize',size);
(async()=>{const bar=$('bar'),lb=$('lb');try{const[l,f]=await Promise.all([jget('t/line.json'),jget('t/far.json')]);bar.style.width='35%';LI=l;PA={S:decode(l.S),N:decode(l.N)};LI.L=[PA.S.L,PA.N.L];mkSig();buildFar(f);bar.style.width='50%';while(loaded<pend)await new Promise(r=>setTimeout(r,50));initBld();setQ(Q);setEra(era);typeUI();
  for(const id of['fr','to'])LI.st.forEach((s,i)=>{const o=document.createElement('option');o.value=i;o.textContent=s.n;$(id).append(o)});const ix=n=>LI.st.findIndex(s=>s.n==n);$('fr').value=localGet('fr')??ix('楠梓');$('to').value=localGet('to')??ix('新左營');
  for(let i=0;i<8;i++){const c=carMesh('emu',i==0||i==7?1:0);c.visible=false;scene.add(c);opp.push(c)}
  recenter(demoS);let n=0;while(!ready(demoS)&&n<4000){want();const e=performance.now()+40;while(performance.now()<e&&pump(10));n++;bar.style.width=(55+Math.min(43,[...TILES.values()].filter(t=>t.state=='on').length*15))+'%';await new Promise(r=>setTimeout(r,0))}
  $('load').hidden=true;$('pick').hidden=false;window.__start=(a,b,x)=>start(a,b,!!x);window.__lim=limAt;window.__r3={st,start,skip,at,phys,camera,setSig,ui,view,setN,setEra,crossings,scene,ren,cam,want,pump,ready,S_of,T_of,TILES,loadAt,get trip(){return trip},LI,demo,env,mkTrip,size,XS};requestAnimationFrame(frame)}catch(e){lb.textContent='載入失敗：'+e.message;window.__e=e.stack;throw e}})();
