"""DBG。分別開 408、411 次，核對吉安交會、表定到開、單線聯鎖及晚點。"""
from drive_controls import DRIVE, START, launch, sync_playwright


CHECK = """async late=>{
  const g=__g(),Q=__sg(),outbound=g.cfg.svc==='408',other=outbound?'411':'408';
  const R=Q.L.find(r=>r.no===other),plan=R?.pace;
  const segment=Q.S.find(s=>s.lo?.n==='吉安'&&s.hi?.n===(outbound?'志學':'花蓮'));
  const approach=Q.S.find(s=>s.hi?.n==='吉安');
  const assert=(v,why)=>{if(!v)throw Error(why)};
  assert(plan?.station==='吉安'&&segment&&approach,'缺交會方案');
  const p=R.A[plan.i-1],n=R.A[plan.i];
  const checkTimes=(no,a,t0,b,t1)=>{
    if(no==='408')assert(a==='花蓮'&&t0===9*3600+38*60&&b==='玉里'&&t1===10*3600+27*60,'408 時刻');
    else assert(no==='411'&&a==='鳳林'&&t0===9*3600+20*60+30&&b==='花蓮'&&t1===9*3600+50*60,'411 時刻');
  };
  const [start,end]=g.sched;
  checkTimes(R.no,p.st.n,p.d,n.st.n,n.a);
  checkTimes(g.cfg.svc,start.st.n,start.dep,end.st.n,end.arr);
  const rows=__ev('ttRows()'),gan=rows.find(r=>r.n==='干城(廢)');
  assert(gan.pass!=null&&!gan.arr&&g.sched.length===2,'廢站或停靠變動');
  const times=rows.map(r=>r.pass??r.arr??r.dep);
  assert(times.every((t,i)=>!i||t>times[i-1]),'通過順序');
  const loop=__fn.loops3().find(q=>q.n==='吉安');
  let prev;
  for(let t=p.d;t<=n.a;t+=.25){
    const [z,v]=Q.rtAt(R,t);
    assert(Number.isFinite(z)&&v>=0&&v<=__TR()[R.typeId].max/3.6,'速度超出車種上限');
    if(z<=loop.zh&&z+R.len>=loop.zl)assert(v*3.6<=45.001,'對向車未降速過岔');
    if(prev){
      assert(z<=prev[0]+.0001&&Math.abs(v-prev[1])<=.55*.25+.0001,'軌跡不連續');
      assert(Math.abs((prev[0]-z)-(v+prev[1])*.125)<.01,'速度與里程不一致');
    }
    if(t===p.d||t===n.a)assert(v===0&&z===(t===p.d?p.z:n.z),'時刻錨點不符');
    prev=[z,v];
  }
  // 408 的反例讓對向車晚 90 秒，411 的反例由測試駕駛自行放慢。
  const delay=outbound&&late?90:0;
  R.dl=delay;
  const next=rows.find(r=>r.n===(outbound?'志學':'吉安'));
  const hud=label=>{
    const ctx=__ev('ctx'),write=ctx.fillText,text=[];
    ctx.save();
    try{
      ctx.fillText=(str,...args)=>{text.push(str);write.call(ctx,str,...args)};
      __ev('drawHUD(false,W,H)');
    }finally{ctx.fillText=write;ctx.restore()}
    const i=text.indexOf(label);
    return i<0?null:text[i+1];
  };
  let held=false,released=null,behind=false,displayed=false,firstStop,passedGan=false,tailClear;
  const waits=new Set();
  const pilot={
    redBuffer:35.5,maxIdle:6000,cutBefore:200,wholeTrain:true,
    // 測試操作。408 末段降一級，411 在進吉安之前提早收速。沿途仍遵守限速。
    cruise:d=>{
      if(outbound)return d<25000?114:130;
      return end.st.pos-g.pos<(late?4000:5650)?34:late?74:94;
    },
    observe:G=>{
      assert(!G.lamp?.warned,'未收到開車許可就起步');
      const wait=G.sg?.wait;
      if(wait)waits.add(wait.R.no);
      if(wait?.s===segment&&wait.R===R){
        held=true;
        if(!displayed)displayed=hud('推定交會')==='吉安・'+other+' 次';
        if(G.v<.1&&wait.e<45){
          firstStop??=G.clock;
          if(G.clock>plan.release+1)behind=true;
        }
      }else if(held&&released==null){
        const tail=Q.rtAt(R,G.clock)[0]+R.len;
        assert(tail<=segment.ze+.01,'對向車尾未出清');
        if(outbound)assert(G.sg.own===Q.S.indexOf(segment),'尚未取得進路');
        released=G.clock;
      }
      if(!outbound&&G.pos>approach.z0&&G.pos-G.T.len<approach.cz){
        const pos=Q.rtAt(R,G.clock);
        if(pos)assert(pos[0]>=approach.hz-1,'對向車進入本車佔用區間');
      }
      if(!outbound&&G.pos-G.T.len>=approach.cz)tailClear??=G.clock;
      if(!passedGan&&!wait&&G.pos>gan.pos+2&&G.pos<next.pos){
        const text=hud('下一通過'),t=__ev('fmtT')(next.pass);
        const hm=t.slice(0,5)+(+t.slice(6)>=30?'½':'');
        assert(text===next.n+'　約 '+hm,'通過時刻不一致 '+text+' / '+hm);
        passedGan=true;
      }
    }
  };
  const result=await ("""+DRIVE+""")([],pilot);
  if(outbound){
    assert(held&&displayed&&firstStop<released&&passedGan,'未完成會車');
    assert(Math.abs(released-plan.release-delay)<.2,'未依實際出清時間放行');
    if(delay)assert(behind,'晚點測試未保持紅燈');
  }else if(!late)assert(held&&displayed&&released&&passedGan,'逆行提示或會車異常');
  assert(result.done&&result.stops.length===1&&result.stops[0][0]===end.st.n,'未抵達');
  assert(!result.atp&&!result.neut&&!result.stops[0][2],'制動或通過異常');
  if(outbound)assert(Math.abs(R.dl-delay)<.1,'額外拖延對向車');
  else{
    // 週六在壽豐還需要等 22 次。只有本車車尾晚出清才應讓對向車減速。
    assert(tailClear!=null&&(tailClear>plan.release+.1)===(R.dl>0),'對向車未按本車出清情形減速');
    if(late)assert(R.dl>0,'逆行晚點未擋住對向車');
    else if(!waits.has('22'))assert(R.dl<.1,'無其他交會仍拖延對向車');
    else assert(R.dl<10,'短暫讓車後仍長時間扣車');
  }
  const error=g.clock-end.arr;
  if(!late)assert(Math.abs(error)<10,'無法按表抵達');
  return {firstStop,released,tailClear,waits:[...waits],arrival:g.clock,error,opposingDelay:R.dl,offset:result.stops[0][1]};
}"""


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser, page, errors = launch(pw, 480, 270)
        try:
            page.set_default_timeout(120000)
            page.evaluate("window.AudioContext=window.webkitAudioContext=undefined")
            trips=[('408','r','花蓮','玉里'),('411','f','鳳林','花蓮')]
            for no,direction,start,end in trips:
                for day,late in [('w',False),('s',False),('u',False),('w',True)]:
                    page.evaluate(START,[no,'taitung',direction,start,end,day,True])
                    print(no,day,late,page.evaluate(CHECK,late),flush=True)
                    assert not errors,errors[:3]
        finally:
            browser.close()
