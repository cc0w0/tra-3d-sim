// 行進中才檢查本車追及或倒車逼近。舊前車物件沒有側線，時刻表車要先核對實際進路。
function guardAhead(prev){
  if(G.pos===prev||G.doors)return;
  const forward=G.pos>prev,tail=G.pos-G.T.len;
  function guard(o,a,b,path,other=false){
    const gap=forward?a-G.pos:tail-b;
    if(gap>=8||(forward?b<prev:a>prev-G.T.len))return;
    // 兩車已經並排時，只比較本車掃到的斷面。對車車頭可能已在本車尾後方
    // 進入另一組轉轍器，例如知本附近 3018 與 7801 交會。
    const contact=forward?Math.max(a,prev):Math.min(b,prev-G.T.len);
    if(o!==G.pre&&!W3.sameRoad(R3.map.p2t(contact),path,other))return;
    G.pos=prev;G.v=0;G.notch=-9;updateLever();
    if(G.crashTrain!==o){
      G.crashTrain=o;G.score-=200;
      G.results.push({n:'列車間距',nearTrain:true,tot:-200});
      msg(forward?'與前車過近！':'後退時與列車過近！','緊急停車　−200','#ff3b30',5);
    }
  }
  const p=G.pre;
  if(p)guard(p,p.pos-p.len,p.pos);
  if(!r3Ln()||!G.v)return;
  const w=G.wt,q=G.ovt;
  if(w)guard(w,w.z-w.len,w.z,sideK(w.n));
  if(q&&(q.path||G.kh||W3.side(R3.map.p2t(G.pos))))guard(q,q.z,q.z+q.len,q.path);
  for(const o of [G.onc,G.onc2])if(o?.rt)guard(o,o.z,o.z+o.len,loopDraw(o.rt,o.z),true);
}

// 事件只結算一次。障礙車開始移動後，等車身離開行車淨空才給迴避分數。
function crossingStep(prev,h){
  const lo=Math.min(prev,G.pos)-G.T.len,hi=Math.max(prev,G.pos);
  for(const e of G.xev){
    if(e.st==='hit'||e.st==='gone'||e.sp?.gone)continue;
    const d=e.z-G.pos;
    if(e.st==='idle'&&e.z-hi<1300&&e.z>=prev){
      e.st='alarm';
      e.sp=Object.assign({t:'obscar',x:2,z0:e.z-segOfZ(e.z)*SEG,gone:false},pickObs());
      msg('⚠ 特殊信號（梅花燈）閃爍','前方 '+Math.max(0,Math.round(d))+' m 平交道有障礙物，立即停車！','#ff6b6b',6);
      G.xwT=0;
    }
    if(!e.sp)continue;
    if(e.st==='alarm'||e.st==='stopped'||e.st==='clear'&&G.clock-e.sp.go<60)G.lateOK=(G.lateOK||0)+h;
    const M=R3.map,hit=(a,b)=>W3.roadContact(M.p2t(e.z),e.sp.x,M.p2t(a),M.p2t(b));
    // 用上一物理步到本步的整列掃掠範圍，包含倒車的車尾和仍在移動的障礙物。
    if(e.z>=lo-245&&e.z<=hi+245&&hit(lo,hi)){
      e.st='hit';e.sp.gone=true;G.score-=100;G.xHit++;
      G.results.push({n:'平交道障礙',xev:true,ok:false,tot:-100});
      msg('撞到平交道上的障礙車　−100','障礙物尚未離開軌道','#ff6b6b',6);G.sndQ.push('crash');
      continue;
    }
    if(e.st==='alarm'&&G.v===0&&d>2){e.st='stopped';e.clr=Infinity}
    if(e.st==='stopped'){
      if(!e.cf&&G.v===0&&d>2&&d<=50){
        e.cf=true;e.clr=G.clock+5+Math.random()*5;
        msg('停車確認中','請等障礙物離開軌道','#9fd3ff',4);
      }else if(!e.cf&&G.v===0&&d>50&&G.clock-(e.nearMsg||0)>8){
        e.nearMsg=G.clock;msg('停車確認','請慢行接近至平交道前 50 m 內停車確認','#9fd3ff',4);
      }
      if(e.cf&&G.v!==0&&G.clock<e.clr){e.cf=false;e.clr=Infinity}
      if(e.cf&&G.clock>=e.clr){e.st='leaving';e.sp.go=G.clock}
    }
    if(e.sp.go!=null){
      e.sp.x=2+1.2*(G.clock-e.sp.go)**2;
      if(e.st==='leaving'&&!hit(e.z-245,e.z+245)){
        e.st='clear';G.score+=50;G.xOK++;
        G.results.push({n:'平交道障礙',xev:true,ok:true,tot:50});
        msg('危險迴避成功　+50','障礙車輛已離開，確認淨空後恢復運轉','#9fd3ff',5);
      }
      if(e.sp.x>40)e.sp.gone=true;
    }
  }
}
