"""DBG。雙向過走倒車、離開月台、過走按鍵、出庫及所有路段的對標位置。"""
import argparse
import csv
from pathlib import Path

from loopmeet import START, launch, sync_playwright

# 只設定初始過走位置，之後用遊戲本身的逆轉機、電門、軔機退車。
REVERSE = """()=>{
 const g=__g(),F=__fn,s=g.sched[1].st,t=s.pos-F.soAt(s),m=F.M(),a=m.pl[s.n];
 const button=document.getElementById('bOvr'),visible=()=>button.style.display==='block';
 const key=code=>window.dispatchEvent(new KeyboardEvent('keydown',{code,cancelable:true}));
 const check=(ok,why)=>{if(!ok)throw Error(s.n+' '+why)};
 document.activeElement.blur();
 Object.assign(g,{atIdx:-1,doors:false,paused:false,pos:t+26,notch:-7,k:1,v:0,boot:null,shunt:false,
   dir:1,clock:g.sched[1].arr,ovr:false,ovrUsed:false,bcAvg:2});
 F.update(.05);
 check(g.ovr&&!g.doors,'過走未觸發');
 check(visible()===(m.p2t(g.pos)<=a.q&&m.p2t(g.pos)-g.T.len>=a.p),'就地開門位置');
 document.getElementById('bRev').click();check(g.dir===-1,'逆轉機');
 if(g.scMode)__ev('applySpeedMode')(false);
 for(let i=0;i<2700;i++){
   F.setNotch(g.pos<t-50?-7:g.v< -2.5?0:65);F.update(.1);
   if(g.doors||(!g.v&&g.pos<t-50))break;
 }
 check(!g.v&&g.pos<t-12&&!g.doors&&!visible()&&!g.ovr,'倒退後仍可開門');
 const back=Math.round(t-g.pos),score=g.score,num=g.results.length;
 // 模擬停車前收到舊按鈕的延遲點擊。重建失效旗標也不應繞過里程判定。
 for(const x of [a.p-195,a.q+g.T.len+1]){
   g.pos=m.t2p(x);g.ovr=true;g.ovrStation=s.i;
   key('KeyO');button.click();
   check(!g.doors&&g.results.length===num&&g.score===score&&g.atIdx===-1,'整列在月台外仍開門');
 }
 g.pos=t+91;key('KeyO');button.click();check(!g.doors,'車頭超出月台仍開門');
 g.pos=t+26;g.v=-.01;button.click();key('KeyO');check(!g.doors,'未停穩');
 g.v=0;g.paused=true;button.click();check(!g.doors,'暫停中');
 g.paused=false;g.ovrStation=s.i+1;key('KeyO');check(!g.doors,'錯站');
 g.ovrStation=s.i;g.pos=t;F.setNotch(-7);F.update(.05);
 check(g.doors&&g.atIdx===s.i&&!visible()&&g.results.length===num+1,'回標未開門');
 check(g.results.at(-1).pen>=15,'倒車扣分遺失');
 return [s.n,back,g.results.at(-1).err]
}"""

VALID = """mode=>{
 const g=__g(),F=__fn,s=g.sched[1].st,t=s.pos-F.soAt(s);
 Object.assign(g,{atIdx:-1,doors:false,paused:false,pos:t+26,notch:-7,k:1,v:0,boot:null,shunt:false,clock:g.sched[1].arr});
 F.update(.05);
 const b=document.getElementById('bOvr');
 if(b.style.display!=='block')throw Error('合法過走按鈕未出現');
 if(mode==='key')window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyO'}));
 else b.click();
 if(!g.doors||g.atIdx!==s.i||g.results.at(-1).pen<40||b.style.display==='block')throw Error('合法過走開門或扣分錯誤');
 return g.results.at(-1).err
}"""

SHUNT = """()=>__ev(`(()=>{
  const e=G.sched[0],a=R3.map.pl[e.st.n],t=e.st.pos-soAt(e.st);
  Object.assign(G,{shunt:true,doors:false,v:0,boot:{done:true,hide:true},pos:R3.map.t2p(a.q+G.T.len+2)});
  checkStationArrival();ovrOpen();
  if(G.doors||!G.shunt||G.ovr)throw Error('越過始發站仍開門');
  G.pos=t+26;checkStationArrival();ovrOpen();
  if(!G.shunt||!G.ovr||G.doors)throw Error('出庫過走未要求回標');
  G.pos=t;checkStationArrival();
  return G.doors&&!G.shunt&&!G.ovr&&G.atIdx===e.st.i;
})()`)"""

ALL = """()=>{
 const counts={},rows=[];
 for(const line of ['south','south~r','southlink','southlink~r','taitung','taitung~r','suao','suao~r']){
  __ll(line);
  counts[line]=__ev(`(()=>{
   const save=G,m=R3.map,edge=new Map;let n=0;
   try{
    for(const row of TT){
     const sv=ttGet(row[0]),T=TRAINS[row[3]];
     if(!sv?.seg[CUR.id]||!T||T.freight)continue;
     for(const e of svcStops(sv)){
      const s=e.st,a=m.pl[s.n];
      G={T,k:0,sched:[e],ovr:true,ovrStation:s.i,v:0,pos:s.pos-soOf(T,s)};
      if(e.boundary||s.dep){if(atDoorPlatform(e)||canOpenHere())throw Error('通過點開門');continue}
      if(!atDoorPlatform(e))throw Error('對標錯誤 '+[CUR.id,row[0],s.n]);
      const head=m.p2t(G.pos),front=a.q-head,rear=head-T.len-a.p;
      if(Math.min(front,rear)<-.1){
        const key=[s.n,row[3]].join('|');
        if(!edge.has(key))edge.set(key,[s.n,row[3],T.len,a.q-a.p,front,rear,0]);
        edge.get(key)[6]++;
      }
      for(const x of [a.p-1,a.q+T.len+1]){
        G.pos=m.t2p(x);
        if(atDoorPlatform(e)||canOpenHere())throw Error('離台 '+[CUR.id,row[0],s.n]);
      }
      G.pos=s.pos-soOf(T,s)+26;
      const h=m.p2t(G.pos);
      if(canOpenHere()!==(h<=a.q&&h-T.len>=a.p))throw Error('過走 '+[CUR.id,row[0],s.n]);
      n++;
     }
    }
   }finally{G=save}
   return [n,[...edge.values()]];
  })()`);
  const [n,warnings]=counts[line];
  rows.push(...warnings.map(r=>[line,...r]));
  counts[line]=n;
 }
 return [counts,rows]
}"""


def run(report=None):
    with sync_playwright() as pw:
        browser,page,errors=launch(pw,844,390,is_mobile=True,has_touch=True)
        try:
            page.evaluate("window.AudioContext=window.webkitAudioContext=undefined")
            counts,rows=page.evaluate(ALL)
            assert all(counts.values()),counts
            print('全線停靠點',sum(counts.values()),counts,flush=True)
            if report:
                with report.open('w',encoding='utf-8-sig',newline='') as file:
                    writer=csv.writer(file,lineterminator='\n')
                    writer.writerow(['遊戲路段','方向','站名','遊戲車型','名目車長_m','圖資月台長_m',
                                     '對標時車頭餘裕_m','對標時車尾餘裕_m','停靠筆數'])
                    for line,name,key,*values,n in sorted(rows):
                        writer.writerow([line.removesuffix('~r'),'順行' if line.endswith('~r') else '逆行',
                                         name,key,*[round(v,2) for v in values],n])
                print('名目車長越端待查',len(rows))
            a=['4003','suao','f','蘇澳','羅東','w',True]
            for job in [a,['272','taitung','r','蘇澳新','花蓮','w',True]]:
                page.evaluate(START,job)
                print('倒車及回標',job[0],page.evaluate(REVERSE),flush=True)
            for mode in ['key','button']:
                page.evaluate(START,a)
                assert abs(page.evaluate(VALID,mode)-26)<.01
            page.evaluate(START,a)
            assert page.evaluate(SHUNT)
            assert not errors,errors[:3]
            print('過走按鍵、按鈕、出庫與扣分通過')
        finally:
            browser.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--report',type=Path)
    run(parser.parse_args().report)
