"""只在組裝 3D 版時套用的共用駕駛室與行車修正。"""
from pathlib import Path


def patch(h, replace):
    def edit(before, after):
        nonlocal h
        h = replace(h, before, after)

    # 藍皮車重聯，nCars 只計客車，locoMass 是所有機車的合計。
    edit('function airInit(T){const n=T.nCars+1;', 'function airInit(T){const n=T.cars;')
    edit('let s=T.locoMass*A.bc[0];for(let j=1;j<A.n;j++)s+=T.carMass*A.bc[j];',
         'const m=A.n-T.nCars;let s=0;for(let j=0;j<A.n;j++)s+=(j<m?T.locoMass/m:T.carMass)*A.bc[j];')
    edit("const isMotor=n=>/^(EM|TEM|", "const isMotor=n=>/^(R100|EM|TEM|")
    edit("j===0&&T.air?'機車':'3門'", "T.air&&j<T.cars-T.nCars?'機車':'3門'")
    edit('  build();r3Line(id);', '''  build();
  // Y 是有待避股的配線標記。等排好進路，才把開門側寫進該班車的停靠表。
  for(const s of STOPS)if(s.side!=='Y')s.side=mainPlatform(s.n,L.rev?'N':'S')||s.side;
  r3Line(id);''')
    edit('  depInit(cfg,sched,tod,C);', '  depInit(cfg,sched,tod,C);setPlatformDoors();')
    edit("const st=G.atIdx>=0?STOPS[G.atIdx]:null,side=st?st.side:'L';", "const st=G.atIdx>=0?G.sched.find(e=>e.st.i===G.atIdx)?.st:null,side=st?.side==='I'?'I':'L';")
    edit("開門側依停靠月台：左側岸式／右側島式。","開門側依實際停靠股道及行車方向顯示。")
    edit("(s?(s.st.side==='I'?'右側':'左側'):'—')", "(G.doors&&st?(side==='I'?'右側':'左側'):s&&!s.st.dep?(s.st.side==='I'?'右側':'左側'):'—')")
    edit('總風缸 MR<b>8.6 kg/cm²', "總風缸 MR<b>'+G.mr.toFixed(1)+' kg/cm²")
    edit("if(k==='crash'){const A=AU.ctx,t=A.currentTime;",
         "if(k==='crash'){const A=AU.ctx;if(!A||!AU.buf||!AU.master)continue;const t=A.currentTime;")
    edit("if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume();return;}",
         "if(away()||!soundOn)return;if(AU.ctx){syncAudio(true);return;}")
    edit("AU.ctx=A;setTimeout(loadArrBuf,0);","AU.ctx=A;watchAudio(A);setTimeout(loadArrBuf,0);")
    # speechSynthesis.cancel() 無法取消還在等進站音樂結束的計時器。
    edit("speechSynthesis.cancel();const wait=music?annJingle():0;setTimeout(()=>{try{speak(text);",
         "cancelAnnouncement();const wait=music?annJingle():0;annTimer=setTimeout(()=>{if(away()||!G||G.paused||G.resultShown||!annOn||!soundOn)return;try{speak(text);")
    # 舊 Safari 不支援 CSS :has()，暫停時也要收起出庫面板與就地開門鈕。
    edit("body:has(#pause:not(.hide)) :is(#bootP,#bOvr)", "body.paused #bootP,body.paused #bOvr")
    edit("function clearDrivePanels(){", "function clearDrivePanels(){document.body.classList.remove('paused');")
    edit("if(p)try{speechSynthesis.cancel();}catch(e){}G.paused=p;",
         "G.paused=p;document.body.classList.toggle('paused',p);if(p){cancelAnnouncement();cancelLit()}else audioInit();")
    edit("()=>{audioInit();setPause(false);}","()=>setPause(false)")
    edit("b.addEventListener('pointercancel',litUp);","b.addEventListener('pointercancel',cancelLit);")
    edit("addEventListener('keydown',e=>{\n  if(!G){",
         """addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||away())return;
  if(e.target?.matches?.('input,textarea,[contenteditable=true]'))return;
  if(!G){""")
    # 只有出發準備畫面可用 Enter 直接出發。輸入框和觸控共用「找車」，避免組字、長按或查無車次誤開。
    edit("if(e.code==='Enter'&&!$('menu').classList.contains('hide'))",
         "if(e.code==='Enter'&&!e.repeat&&$('menu').dataset.p==='go'&&!$('menu').classList.contains('hide')&&!e.target?.matches?.('button,select'))")
    edit("if(e.key==='Enter'){e.preventDefault();svcSearch();$('svcQ').blur();}",
         "if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();if(!e.repeat)$('svcGo').click();}")
    # 先排好下一幀。繪圖失去 context 時不可繼續呼叫 WebGL，也不推進模擬時間。
    edit("  requestAnimationFrame(frame);\n}\nrequestAnimationFrame(frame);", "}\nrequestAnimationFrame(frame);")
    edit("function frame(t){\n  const rawDt=", """function frame(t){
  requestAnimationFrame(frame);
  if(away()){last=t;return;}
  const rawDt=""")
    edit("function startGame(cfg){\n  clearDrivePanels();", """function startGame(cfg){
  clearDrivePanels();clearTimeout(annTimer);restoreLimits();window.W3?.resetTrip?.();""")
    edit("  rlStart(cfg);", "  rlStart(cfg);syncAudio();fitLever();")
    edit("function toMenu(){try{speechSynthesis.cancel();}catch(e){}",
         "function toMenu(){restoreLimits();window.W3?.resetTrip?.();cancelAnnouncement();")
    # 清除舊行程的限速後才排自由運轉時刻。側線排完後由 sdLim 套用。
    edit("if(z-last<2000||Math.random()>=0.04)", "if(z-last<2000||!crossingCanRestart(T,z)||Math.random()>=0.04)")
    edit("CUR.id!=='northlink'", "!/^(taitung|suao|northlink)$/.test(CUR.id)")
    edit("b=all.findIndex(x=>x.n===sg[1])","b=all.findIndex((x,i)=>i>a&&x.n===sg[1])")
    # 只過濾中途到開相同的通過點，保留當前遊戲區段的始發、終到。
    edit("for(const x of all.slice(a,b+1)){const st=STOPS.find",
         "for(const x of all.slice(a,b+1)){if(x!==all[a]&&x!==all[b]&&x.arr===x.dep)continue;const st=STOPS.find")
    edit("const ts=Math.max(0,Math.round(50-Math.max(0,ad-2)*1.2));", "const ts=s.est?50:Math.max(0,Math.round(50-Math.max(0,ad-2)*1.2));")
    edit("['到站時間',fmtD(td),ts]", "[s.est?'推算到站時間（不扣分）':'到站時間',fmtD(td),ts]")
    edit('G.results.push({n:s.st.n,err,td,ps,ts,pen,tot});','G.results.push({n:s.st.n,err,td,ps,ts,est:s.est,pen,tot});')
    return h
