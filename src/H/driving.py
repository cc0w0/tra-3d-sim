"""3D 行車判定。保留原版模板，替換時以固定片段確認版本。"""
from pathlib import Path

ROOT=Path(__file__).resolve().parent


def patch(h, r):
    h=r(h,'HEAD,LIM,LIMO,LIMF,','HEAD,LIM,LIMP,LIMPP,LIMO,LIMF,')
    h=r(h,'LIMT=new Uint8Array(NS);','LIMT=new Uint8Array(NS);LIMP=new Uint8Array(NS);')
    h=r(h,"const limArr=T=>T.tilt?LIMT:T.freight?LIMF:T.id==='chukuang'?LIMO:LIM;",
        "const limArr=T=>T.freight?LIMF:T.id==='puyuma'?LIMP:T.id==='taroko'?LIMT:T.id==='pp'||T.id==='pp500'?LIMPP:T.loco?LIMO:LIM;")
    h=r(h,'（傾斜提速幅度比照太魯閣）','（彎道依上牌減 10，缺牌依白牌加 15 推定）')
    h=r(h,'傾斜 5°、曲線可快約 25 km/h','傾斜 5°、彎道依上牌，缺牌依白牌加 25 推定')
    h=r(h,'    const vt=Math.min(130,v+25);  // 傾斜式：曲線可快約 25 km/h\n','')
    h=r(h,'[z,z+tot,v,vt,vo]','[z,z+tot,v,vo]')
    h=r(h,'[z0,z0+tot,v,Math.min(130,v+25),curveV(R,2)]','[z0,z0+tot,v,curveV(R,2)]')
    h=r(h,'function build(){',(ROOT/'curve_limits.js').read_text()+'\nfunction build(){')
    i=h.index('  const setLim=(a,b,v,vt,vo)=>')
    j=h.index('  // 下坡限制速度（行進方向',i)
    h=h[:i]+'  LIMP.fill(130);routeLimits(segOf,curveLims);\n'+h[j:]
    h=r(h,'if(LIMT[i]>vp)LIMT[i]=vp;','if(LIMT[i]>vp)LIMT[i]=vp;if(LIMP[i]>vp)LIMP[i]=vp;')
    # 起駛與改道共用同一套拐股限速及還原順序。
    i=h.index('  for(const b of LIMBAK){')
    j=h.index('  for(const e of G.sched)if(e.taihi&&e.st.lay)',i)
    h=h[:i]+'  sdLim();\n'+h[j:]
    # 既有牌面下排取白牌。新增的西正線事件資料只作行車限制，不憑資料產生預告牌。
    h=r(h,"{t:'lim',x:-2.9,v:LIM[i],vt:LIMT[i]}",
        "{t:'lim',x:-2.9,v:LIMO[i],vt:LIMT[i]}")
    h=r(h,"{t:'limw',x:-3.2,v:LIM[i]}","{t:'limw',x:-3.2,v:LIMO[i]}")
    h=r(h,'if(LIM[i]!==LIM[i-1]){const zz=i*SEG;',
        'if(LIM[i]!==LIM[i-1]&&!unseenLimit(i)){const zz=i*SEG;')
    # 旗標僅供地形與場景佈置。HUD、雨水、音效與行車規則直接判斷司機位置。
    h=r(h,'FL[segOfZ(G.pos)]&F_TUN','driverTunnel(G.pos)',0)
    h=r(h,'if(FL[segOfZ(G.pos)]&(F_TUN|F_CUT))chip',
        'if(driverTunnel(G.pos)||(FL[segOfZ(G.pos)]&F_CUT))chip')
    h=r(h,'if(pf<1||span)G.vcbT=2;',
        'G.neutralSpan=span;if(pf<1||span)G.vcbT=2;')
    h=r(h,"G.pf<1?'中性區間 無動力':'VCB 投入中'",
        "G.pf<1?'中性區間 無動力':G.neutralSpan?'中性區間 等待後弓通過':'VCB 投入中'")
    # 在同一物理步比較前後位置。舊判斷藏在只有舊北段會開的閉塞模式中。
    i=h.index('  if(G.pre){const gap=G.pre.pos-G.pre.len-G.pos;')
    h=h[:i]+h[h.index('  // 停站時出發號誌',i):]
    i=h.index('  // 平交道障礙（特殊')
    j=h.index('  {const dark=NIGHT',i)
    assert "G.xHit++" in h[i:j]
    h=h[:i]+"  crossingStep(prevPos,h);\n"+h[j:]
    h=r(h,'  G.v=nv;G.pos+=nv*h;', '  G.v=nv;G.pos+=nv*h;guardAhead(prevPos);')
    h=r(h,'function update(h){',(ROOT/'hazards.js').read_text()+'\nfunction update(h){')
    h=r(h,"G.results.map(x=>x.dp?",
        "G.results.map(x=>x.nearTrain?'<tr><td>列車間距</td><td colspan=2>緊急停車</td><td>−200</td></tr>':x.dp?")
    h=h.replace("e.st==='alarm'||e.st==='stopped'",
                "e.st==='alarm'||e.st==='stopped'||e.st==='leaving'")
    return pass_points(h,r)


def pass_points(h,r):
    h=r(h,'function svcStops(sv){',(ROOT/'pass_points.js').read_text()+'\nfunction svcStops(sv){')
    h=r(h,"if(st)out.push({st,arr:x.arr,dep:x.dep});",
        """if(st){
    const boundary=sv.train!=='freight'&&x.arr===x.dep&&x!==all[0]&&x!==all[all.length-1];
    out.push({st:boundary?{...st,boundary:true}:st,arr:x.arr,dep:x.dep,boundary});
  }""")
    h=r(h,"  sc.adj=delay;return sc;", """  for(let i=0;i<sc.length;i++)if(L[i].boundary)sc[i].boundary=true;
  sc.adj=delay;return sc;""")
    h=r(h,'function soOf(T,st){','function soOf(T,st){if(st.boundary)return 0;')
    h=r(h,'  depInit(cfg,sched,tod,C);setPlatformDoors();',
        '  depInit(cfg,sched,tod,C);beginPassPoint(C);setPlatformDoors();')
    h=r(h,"else if(!C)\n  msg('準備發車'","else if(!C&&!sched[0].boundary)\n  msg('準備發車'")
    h=r(h,'sidings:sched.filter(e=>e.taihi||(e.st.lay&&e.st.lay.stop!==0))',
        'sidings:sched.filter(e=>!e.boundary&&(e.taihi||(e.st.lay&&e.st.lay.stop!==0)))')
    h=r(h,'stops:(G.carryStops||0)+G.sched.length-1,from:',
        'motion:carryMotion(),stops:(G.carryStops||0)+scoredStops(G.sched),from:')
    h=h.replace("+'｜停靠 '+(sched.length-1)", "+'｜停靠 '+scoredStops(sched)")
    h=h.replace("km<br>停靠 '+(sc.length-1)","km<br>停靠 '+scoredStops(sc)")
    for kind,label in [('dep','開'),('arr','到')]:
        a="fmtT(x."+kind+").slice(0,5)+' "+label+"</option>'"
        h=r(h,a,"fmtT(x."+kind+").slice(0,5)+(x.boundary?' 通過':' "+label+"')+'</option>'")
    h=r(h,"G.sched.forEach((e,k)=>R.push({n:e.st.n,est:e.est,",
        "G.sched.forEach((e,k)=>R.push({n:e.st.n,est:e.est,pass:e.boundary?(e.arr??e.dep):undefined,")
    # 所有乘客提示共用 nextCall。路段交界只在時刻表和上方行車列標示「通過」。
    for begin,end in [('function annNext()', 'function msg(text,'),
                      ('function miss(s)', '/* ---------------- rendering core'),
                      ('function drawCab(', 'function ttRows()'),
                      ('function tcRender()', 'function updMultBtn()')]:
        i=h.index(begin)
        j=h.index(end,i)
        h=h[:i]+h[i:j].replace('G.sched[G.k]','nextCall()')+h[j:]
    # 只替換 3D 版。原本的就地開門僅依賴過走旗標，退離月台後仍會到站。
    i=h.index('function ovrOpen(){')
    j=h.index('\n',i)
    h=h[:i]+(ROOT/'door_interlock.js').read_text()+h[j:]
    i=h.index('  if(G.shunt){const d0=G.sched[0].st.pos-soAt(G.sched[0].st)-G.pos;')
    j=h.index('  while(G.pi<G.passes.length',i)
    assert 'if(Math.abs(dist)<=12)arrive(-dist)' in h[i:j]
    h=h[:i]+'  checkStationArrival();\n'+h[j:]
    h=r(h,"G.ovr=false;G.ovrUsed=false;G.ovrBtn=false;$('bOvr').style.display='none';",
        "endOverrun();G.ovrUsed=false;")
    h=r(h,"else{const n=nextCall();msg('下一站　'", "else{const n=nextCall();if(!n)return;msg('下一站　'")
    h=r(h,"x=>x.nearTrain?","x=>x.boundary?'<tr><td>'+x.n+'</td><td colspan=2>通過</td><td>—</td></tr>':x.nearTrain?")
    return h
