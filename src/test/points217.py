"""以 DBG 逐組走訪尖軌、岔後分支與轍叉，另驗證有進路的正線與待避。"""
import json
from drive217 import WORK, START, VIEW, launch, sync_playwright

OUT=WORK/'第七輪'

CHECK="""ti=>{
 const F=__fn,D=W3._(),A=__yard,t=D.TILES.get(ti);
 const rows=[];
 for(const [i,s] of (t.SW||[]).entries()){
  if(s.s<499200||s.s>=580800)continue;
  const id=ti+'-'+(i+1),record={id,s:s.s,lane:s.Q.k||'側',test:[],hit:null};
  if(!s.mN||!s.mR)throw Error('無尖軌 '+id);
  for(const rev of [0,1]){
    A.blade217(s,0);A.blade217(s,.5);
    if(s.locked217||s.rv)throw Error('轉換中鎖定 '+id);
    A.blade217(s,rev);
    if(!s.locked217||s.rv!==!!rev||s.mR.visible!==!!rev||s.mN.visible===!!rev)throw Error('未密貼 '+id);
    const coords=(s.rv?s.mR:s.mN).geometry.attributes.position.array;
    if(!coords.every(Number.isFinite))throw Error('尖軌非數值 '+id);
    for(const dir of [1,-1]){
      const toe=s.toe-2,end=s.uf+3,span=end-toe;
      let jump=0,previous=null;
      // 車頭與兩轉向架沿母線和分支雙向取樣，量連續兩點間最大距離。
      for(let j=0;j<=Math.ceil(span*5);j++){
        const u=dir===1?toe+Math.min(j/5,span):end-Math.min(j/5,span);
        const pos=[0,2.1,15.9].map(d=>{const y=u-dir*d;return s.P(y,rev?s.off(y):0)});
        if(!pos.flat().every(Number.isFinite))throw Error('路徑非數值 '+id);
        if(previous)for(let m=0;m<3;m++)jump=Math.max(jump,Math.hypot(...pos[m].map((v,k)=>v-previous[m][k])));
        previous=pos;
      }
      record.test.push([rev,dir,jump]);
    }
  }
  A.blade217(s,0);
  if(s.Q.k){
    const k=s.Q.k,a=D.T_of(k,s.s),b=D.T_of(k,s.sf);
    const hit=W3.swHits(k,Math.min(a,b)-1,Math.max(a,b)+1);
    record.hit=[a,b].every((v,j)=>hit.some(h=>Math.abs(h[0]-v)<.01&&h[1]===j));
    record.direct=A.route217(s,t,k,()=>0);
    if(record.direct===true)throw Error('正線誤判反位 '+id);
  }
  rows.push(record);
 }
 return rows
}"""
# 由既有側線軌跡判斷哪些岔點會走反位。檢查預先密貼、佔用鎖錠、放行復位及他車。
SIDES="""ti=>{
 const D=W3._(),A=__yard,t=D.TILES.get(ti),out=[];
 for (const [i,s]of (t.SW||[]).entries()){
   const id=ti+'-'+(i+1);
   for(const [key,[a,V]] of Object.entries(window.R3SIDE)){
     if(!/^T[fr]/.test(key)||!R3DATA.yard[key.slice(3)])continue;
     const k=key.startsWith('Tf')?'S':'N',b=a+4*(V.length-1),T=D.T_of(k,s.s),sf=D.T_of(k,s.sf);
     if(T<a-100||T>b+100||s.Q.k&&s.Q.k!==k)continue;
     const side=A.sdOff(key),actual=A.route217(s,t,k,side);
     if(actual!==true)continue;
     D.SIDX.clear();W3.prepareSide(1,a,1,key);
     s.busy217=false;
     const lo=Math.min(T,sf),hi=Math.max(T,sf);
     W3.swTick(k,lo-80,160,false,{});
     const before=s.rv&&s.locked217;
     let ok=true;
     for(let x=lo-2;x<hi+158;x+=2){
       W3.swTick(k,x,160,false,{});
       ok=ok&&s.rv&&s.locked217;
     }
     W3.swTick(k,hi+170,160,false,{});
     const after=!s.rv&&s.locked217;
     D.SIDX.clear();s.busy217=false;
     W3.swTick(k,lo-80,160,false,{held:[hi+2,lo-40,key]});
     const held=s.rv&&s.locked217;
     W3.swTick(k,lo-80,160,false,{});
     W3.swTick(k,lo-80,160,false,{pass:[hi+2,lo-40]});
     const straight=!s.rv&&s.locked217;
     W3.swTick(k,lo-80,160,false,{});
     if(!(before&&ok&&after&&held&&straight))throw Error('進路不同步 '+id);
     out.push([key,id,s.s,T,sf]);
   }
 }
 return out
}"""
ZONES="""()=>{
 const F=__fn,M=F.M(),key=M.k==='S'?'Tf|':'Tr|',result={};
 for(const s of F.STOPS())if(R3DATA.yard[s.n]&&R3SIDE[key+s.n])
   result[key+s.n]=F.r3Zone({p:s.pos}).map(pair=>pair.map(z=>M.p2t(z)));
 return result;
}"""
LOCK="""()=>{
 const G=__g(),F=__fn,D=W3._(),M=F.M(),n='和平',e=G.sched.find(e=>e.st.n===n);
 const p=e.st.pos,segment=F.r3Zone({p}),key='Tf|和平';
 D.SIDX.clear();G.sidings=[{p,a:9.6}];G.v=0;G.k=G.sched.indexOf(e);G.atIdx=e.st.i;
 G.clock=e.dep-15;G.pos=p-F.soAt(e.st);G.doors=true;G.dwellEnd=G.clock+2;
 G.onc=G.pre=G.ovt=G.wt=null;G.itlK=e.st.i;G.ovtDone=e.st.i;G.sg=null;e.taihi={k:'test',t:G.clock-50};
 const t=D.TILES.get(225),s=t.SW.find(x=>x.Q.k==='S'&&Math.abs(x.s-540670)<4);
 const signal=D.SIG.S.find(q=>q.kind==='dep'&&q.gs===e.st.i);
 const state=()=>[G.itl?.ph,s.throw217,s.locked217,F.r3Asp(signal,e),G.doors];
 const R=[];
 G.itl={i:e.st.i,p:p+45,ph:0,ov:true,W:[],t0:G.clock,side:true};
 // 將同向直行列車放在出站岔上，先確認佔用時不能反位。
 const T=D.T_of('S',s.s);
 W3.swTick('S',M.p2t(G.pos),G.T.len,true,{pass:[T+20,T-150]});
 R.push(state());
 F.itlStep(.02);R.push(state());
 for(const dt of [3.1,2,2.1,2.5]){G.clock+=dt;F.itlStep(.02);F.switchStep217();R.push(state())}
 const egress=__yard.route217(s,t,'S',__yard.sdOff(key));
 const x=F.M().t2p(T),zones=segment.map(q=>q.map(z=>M.p2t(z)));
 const prev=G.pos;
 G.pos=x+2;G.swT=T-1;G.swQ=G.swS=null;G.v=10;F.r3Rail(3);
 const sound=!!(G.swS&&G.swS.length);G.pos=prev;
 return {R,egress,zones,sound,route:s.rv,single:F.sgSec().length};
}"""
if __name__=='__main__':
    d=OUT/'岔測';d.mkdir(exist_ok=True,parents=True)
    with sync_playwright() as pw:
        b,pg,er=launch(pw,844,390,is_mobile=True,has_touch=True)
        pg.evaluate("W3.draw=()=>{}")
        pg.evaluate(START,['taitung','f','local','花蓮','蘇澳新','day','clear'])
        sides=[]
        for ti in [225,208,209,210,213,215,217,221,222,224,226,227,232,233,234,236,237,239,241]:
            f=d/(str(ti)+'.json')
            pg.evaluate(VIEW,ti*2400+1200)
            rows=pg.evaluate(CHECK,ti)
            sides.extend(pg.evaluate(SIDES,ti))
            print(ti,len(rows),[q['id'] for q in rows if q['hit'] is False],flush=True)
            f.write_text(json.dumps(rows,ensure_ascii=False))
            if ti==225:
                r=pg.evaluate(LOCK)
                print('聯鎖',r,flush=True)
                (d/'聯鎖.json').write_text(json.dumps(r))
                assert [z[0] for z in r['R']]==[0,1,1.5,1.5,2,3]
                assert all(z[3]=='R' and z[4] for z in r['R'][:-1])
                assert r['R'][-1][3]=='G' and r['R'][4][2] and not r['R'][2][2]
                assert r['egress'] and r['sound'] and r['route']
                pg.evaluate('__g().sidings=[];W3._().SIDX.clear();__g().itl=null')
        zones=pg.evaluate(ZONES)
        pg.evaluate("__ll('taitung~r')")
        zones.update(pg.evaluate(ZONES))
        assert set(zones)=={r[0] for r in sides}
        for key,id,s,toe,frog in sides:
            assert any(a<=min(toe,frog) and max(toe,frog)<=b for a,b in zones[key]),(key,id,toe,frog,zones[key])
        print('待避路徑',len(zones),'已對上尖軌及 45 限速範圍',len(sides))
        (d/'側線進路.json').write_text(json.dumps(dict(zones=zones,sides=sides),ensure_ascii=False))
        b.close()
        assert not er,er
    allrows=[r for f in d.glob('[0-9]*.json') for r in json.loads(f.read_text())]
    assert all(q['hit'] is not False for q in allrows)
    assert all(all(z[2]<=.25 for z in q['test']) for q in allrows)
    print('總組數',len(allrows),'大於 0.25 m 的跳動',[q['id'] for q in allrows if any(z[2]>.25 for z in q['test'])])
