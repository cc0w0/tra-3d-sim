// 拍照模式。沿用遊戲的暫停與渲染迴圈，取景狀態不寫入行車進度。
const PHOTO=(()=>{
  const ui=$('photoMode'),view=$('photoView'),pad=$('photoPad'),slider=$('photoZoom');
  const keys=new Set(),drag=new Map(),height=new Map();
  let shot=null,fromPause=false,stick=null,x=0,y=0,timer=0;
  const name=['','車側','空拍','路旁','車尾'];
  function note(text){
    clearTimeout(timer);$('photoNote').textContent=text;
    timer=setTimeout(()=>$('photoNote').textContent='',3300);
  }
  function zoom(value){
    shot.zoom=clamp(value,.6,4);
    slider.value=shot.zoom;
    $('photoScale').value=Number(slider.value).toFixed(2).replace(/0$/,'')+'×';
  }
  function center(){
    stick=null;x=y=0;pad.firstElementChild.style.transform='';
  }
  let shown=0;
  function progress(){
    const b=$('photoSave'),n=shot?W3.photoSamples():0;
    if(n===shown)return;
    shown=n;
    if(!n){b.style.removeProperty('--rt');b.classList.remove('sampling','exposed');return}
    b.style.setProperty('--rt',(n/32)+'turn');
    b.classList.toggle('sampling',n<32);b.classList.toggle('exposed',n>=32);
  }
  function release(){
    center();keys.clear();drag.clear();height.clear();
  }
  function reset(ext){
    release();
    shot={ext,zoom:1,turn:0,tilt:0,position:null};
    $('photoPreset').textContent=name[ext];
    zoom(1);
  }
  function grid(on){
    $('photoGrid').hidden=!on;
    $('photoLines').setAttribute('aria-pressed',String(on));
  }
  function open(){
    if(shot||!G||G.resultShown||!R3.on||R3.wait||away())return;
    fromPause=G.paused;
    setPause(true);STK.up?.();tcxZoom(false);
    reset(EXT>0&&EXT<=4?EXT:1);
    grid(false);
    ui.hidden=false;document.body.classList.add('photoMode');
    $('photoExit').focus({preventScroll:true});
    note(matchMedia('(pointer:coarse)').matches?
      '左桿移動 · ↑↓ 升降 · 拖曳轉向 · 雙指縮放 · 輕點恢復介面':
      'WASD 移動 · Q/E 升降 · 拖曳轉向 · 滾輪縮放 · H 隱藏 · 空白鍵拍照');
  }
  function close(resume=true){
    if(!shot)return;
    release();shot=null;progress();clearTimeout(timer);
    ui.hidden=true;ui.classList.remove('clean');document.body.classList.remove('photoMode');
    if(!G||!resume)return;
    setPause(fromPause);
    if(fromPause)$('bPhoto').focus({preventScroll:true});
    else document.activeElement.blur();
  }
  function tick(dt){
    if(!shot)return;
    const a=shot,has=k=>Number(keys.has(k)),z=dt/Math.max(1,a.zoom);
    a.turn+=(has('ArrowLeft')-has('ArrowRight'))*z*1.6;
    a.tilt+=(has('ArrowUp')-has('ArrowDown'))*z*1.4;
    a.right=x+has('KeyD')-has('KeyA');
    a.forward=y+has('KeyW')-has('KeyS');
    a.up=has('KeyE')-has('KeyQ');
    for(const v of height.values())a.up+=v;
    a.travel=(keys.has('ShiftLeft')||keys.has('ShiftRight')?34:9)*Math.min(dt,.1);
  }
  function hide(){
    ui.classList.toggle('clean');release();
    document.activeElement.blur();
  }
  function preset(){reset(shot.ext%4+1)}
  $('bPhoto').onclick=open;
  $('photoExit').onclick=()=>close();
  $('photoPreset').onclick=preset;
  $('photoReset').onclick=()=>reset(shot.ext);
  $('photoHide').onclick=hide;
  $('photoLines').onclick=()=>grid($('photoGrid').hidden);
  $('photoSave').onclick=stkShot;
  slider.oninput=()=>zoom(+slider.value);
  view.onwheel=e=>{e.preventDefault();zoom(shot.zoom*Math.exp(-e.deltaY*(e.deltaMode ? .1 : .0015)))};
  const span=()=>{
    const [a,b]=drag.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
  };
  view.onpointerdown=e=>{
    view.setPointerCapture(e.pointerId);
    const v={x:e.clientX,y:e.clientY,moved:0,tap:!drag.size};
    if(drag.size)for(const p of drag.values())p.tap=false;
    drag.set(e.pointerId,v);
  };
  view.onpointermove=e=>{
    const p=drag.get(e.pointerId);if(!p)return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y,d=drag.size===2?span():0;
    p.x=e.clientX;p.y=e.clientY;
    p.moved+=Math.hypot(dx,dy);if(p.moved>6)p.tap=false;
    if(d)zoom(shot.zoom*span()/d);
    else if(drag.size===1){
      const scale=1.55/Math.max(240,innerHeight)/shot.zoom;
      shot.turn-=dx*scale;shot.tilt-=dy*scale;
    }
  };
  view.onpointerup=e=>{
    const tap=drag.get(e.pointerId)?.tap;drag.delete(e.pointerId);
    if(tap&&ui.classList.contains('clean'))hide();
  };
  view.onlostpointercapture=view.onpointercancel=e=>drag.delete(e.pointerId);
  pad.onpointerdown=e=>{
    if(stick!=null)return;
    stick=e.pointerId;pad.setPointerCapture(stick);pad.onpointermove(e);
  };
  pad.onpointermove=e=>{
    if(e.pointerId!==stick)return;
    const r=pad.getBoundingClientRect(),w=r.width*.3;
    x=(e.clientX-r.left-r.width/2)/w;y=(r.top+r.height/2-e.clientY)/w;
    const n=Math.max(1,Math.hypot(x,y));x/=n;y/=n;
    pad.firstElementChild.style.transform='translate('+x*w+'px,'+(-y*w)+'px)';
  };
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId===stick)center()};
  for(const [id,d] of [['photoUp',1],['photoDown',-1]]){
    const b=$(id);
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);height.set(e.pointerId,d)};
    b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>height.delete(e.pointerId);
  }
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||away())return;
    const k=e.code;
    if(!shot){
      if(k==='F8'&&G&&!e.repeat){e.preventDefault();open()}
      return;
    }
    e.stopImmediatePropagation();
    if(k==='Tab'||k==='Enter')return;
    if(e.target===slider&&k.startsWith('Arrow'))return;
    e.preventDefault();
    if(e.repeat)return;
    switch(k){
      case 'Escape':case 'F8':close();break;
      case 'KeyH':hide();break;
      case 'KeyR':reset(shot.ext);break;
      case 'KeyV':preset();break;
      case 'KeyG':grid($('photoGrid').hidden);break;
      case 'Space':stkShot();break;
      case 'Equal':zoom(shot.zoom+.1);break;
      case 'Minus':zoom(shot.zoom-.1);break;
      default:keys.add(k);
    }
  },true);
  addEventListener('keyup',e=>keys.delete(e.code));
  addEventListener('blur',release);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)release()});
  $('gl').addEventListener('webglcontextlost',()=>close(false));
  return {get current(){return shot},tick,note,close,progress};
})();
