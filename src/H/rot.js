// ===== 手機直著打開：提示轉橫式 =====
{const q=matchMedia('(orientation:portrait)'),D=document.createElement('div');D.id='rotT';D.hidden=true;D.tabIndex=-1;D.setAttribute('role','dialog');D.setAttribute('aria-modal','true');D.setAttribute('aria-labelledby','rotH');
D.innerHTML='<div><svg viewBox="0 0 120 120" aria-hidden="true"><path d="M20 44a46 46 0 0 1 70-17m0 0l1-15m-1 15l-15 1" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><g class="ph"><rect x="41" y="34" width="38" height="68" rx="7" fill="#101823" stroke="currentColor" stroke-width="5"/><path d="M55 93h10" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></g></svg><h2 id="rotH">建議橫著玩</h2><p id="rotP">手機轉橫，前方視野、駕駛台和把手才看得完整。</p><button type="button" id="rotGo">幫我轉成橫式</button><button type="button" id="rotNo">先直著玩</button></div>';
document.body.appendChild(D);let no=false;const touch=()=>(navigator.maxTouchPoints||0)>0&&matchMedia('(pointer:coarse)').matches&&Math.min(innerWidth,innerHeight)<600;
const full=!!(document.documentElement.requestFullscreen&&screen.orientation&&screen.orientation.lock);const say=()=>{$('rotP').textContent='把手機轉橫就可以了。轉了沒反應，先到手機的控制中心或快速設定，關掉直向鎖定。';$('rotGo').hidden=true;};
const ck=()=>{const on=q.matches&&!no&&!G&&touch();if(on===!D.hidden)return;D.hidden=!on;if(on)D.focus({preventScroll:true});};
if(!full)say();
$('rotGo').onclick=async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape');}catch(e){try{if(document.fullscreenElement)await document.exitFullscreen();}catch(_){}say();$('rotNo').focus();}};
$('rotNo').onclick=()=>{no=true;ck();};
q.addEventListener?q.addEventListener('change',ck):q.addListener(ck);addEventListener('resize',ck);ck();}
