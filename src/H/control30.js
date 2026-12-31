// 運安會 423 次，PDF 36、41：電門零速位。上限 140 依遊戲操作規則，實車刻度未確認。
// 既有行車引擎以 notch / NP 表示行程。這裡保留連續值，速控與牽引百分比互斥。
function drive30(T){return (T?.comp||T?.id)==='express'}
function label30(n){
 if(n<0)return n===-9?'EB':'B'+(-n);
 if(!n&&!G.scOn)return 'OFF';
 return G.scMode?Math.round(n/NP(G.T)*140)+' km/h':Math.round(n/NP(G.T)*100)+'%';
}
function set30(n,zero=false){
 if(G.stop30)n=-9;
 const max=NP(G.T);
 n=n<0?clamp(Math.round(n),-9,0):clamp(n,0,max);
 if(n<-NB(G.T)&&n>-9)n=-NB(G.T);
 if(n!==G.notch){audioInit();sfx('click')}
 G.notch=n;G.scOn=G.scMode&&(n>0||n===0&&zero);
 G.scTgt=G.scOn?Math.round(n/max*140):0;
 if(!G.scOn)G.scI=0;
 updateLever();
}
function mode30(){
 if(G.notch>0)set30(0);
 G.scMode=!G.scMode;G.scOn=false;G.scTgt=G.scI=0;
 scUpd();leverBuild();updateLever();
}
function step30(d){
 if(!d)return;
 if(G.notch<0){if(d>0)set30(G.notch===-9?-NB(G.T):G.notch+1);else set30(Math.max(-NB(G.T),G.notch-1));return}
 if(G.notch===0&&d<0){set30(G.scOn?0:-1);return}
 const scale=G.scMode?140:100;
 let z=G.scMode&&!G.scOn&&d>0?0:Math.max(0,Math.round(G.notch/NP(G.T)*scale)+d);
 if(G.scMode&&z>0&&z<5)z=d>0?5:0; // 第一格 5 km/h（運安會兩次紀錄）
 set30(z/scale*NP(G.T),z===0);
}
function lever30(el){
 const d=document.createElement('div');d.className='p';d.style.flex='5';
 d.setAttribute('role','slider');d.setAttribute('aria-label',G.scMode?'目標速度':'牽引力');
 d.setAttribute('aria-valuemin','0');d.setAttribute('aria-valuemax',G.scMode?'140':'100');el.appendChild(d);
 for(let n=0;n>=-9;n--){
  if(n<-NB(G.T)&&n>-9)continue;
  const b=document.createElement('div');b.dataset.n=n;b.className=n===-9?'eb':n?'b':'n';
  b.textContent=n?label30(n):'OFF';el.appendChild(b);
 }
 leverFs();
}
function paint30(){
 const d=lever.firstElementChild;
 if(G.notch<-NB(G.T)&&G.notch>-9)G.notch=-NB(G.T);
 if(!d||!d.hasAttribute('role'))return;
 const f=Math.max(0,G.notch/NP(G.T)),v=Math.round(f*(G.scMode?140:100));
 d.style.background='linear-gradient(to bottom,#25567b '+(100*f)+'%,transparent 0)';
 d.textContent=G.notch>0||G.scOn?label30(G.notch):G.scMode?'km/h':'%';
 d.setAttribute('aria-valuenow',v);
 for(const b of lever.children)b.classList.toggle('on',!G.scOn&&+b.dataset.n===G.notch);
}
function pick30(e){
 const r=lever.firstElementChild.getBoundingClientRect();
 if(e.clientY>=r.top){
  const m=G.scMode?140:100;let v=Math.round(clamp((e.clientY-r.top)/r.height,0,1)*m);if(G.scMode&&v<5)v=v<3?0:5;
  set30(v*NP(G.T)/m,v===0);return;
 }
 for(const b of lever.children)if(b.dataset.n!=null&&e.clientY>=b.getBoundingClientRect().top){set30(+b.dataset.n);return}
 set30(-9);
}
