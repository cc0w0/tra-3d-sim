"""實際時刻表交叉驗證待避進路。使用 DBG，記錄留在素材目錄。"""
from drive217 import WORK, VIEW, launch, sync_playwright
from sv3 import SVS
import json

CHANGE="""([n,tile,toe])=>{
 const G=__g(),F=__fn,M=F.M(),D=W3._(),e=G.sched.find(e=>e.st.n===n),i=G.sched.indexOf(e);
 const limits=F.r3Zone({p:e.st.pos}).map(([a,b])=>F.limitAt((a+b)/2,1,F.la()));
 const t=D.TILES.get(tile),s=t.SW.find(x=>x.Q.k===M.k&&Math.abs(x.s-toe)<4);
 const signal=D.SIG[M.k].find(q=>q.kind==='dep'&&q.gs===e.st.i);
 const events=[];let last='',cleared=false,saw=false;
 G.k=i;G.pos=e.st.pos-F.soAt(e.st);G.clock=e.arr;G.atIdx=e.st.i;G.doors=true;G.dwellEnd=e.dep;
 G.v=0;G.paused=false;G.pendingAdv=true;G.lamp=G.sg=G.itl=G.onc=G.pre=G.ovt=null;G.itlK=-1;
 G.bellDone=G.closeDone=false;F.setNotch(-F.NB(G.T));G.tr=0;G.xev=[];
 for(let k=0;k<40000;k++){
   F.update(.02);
   const prev=G.ovt,On=prev&&prev.z+prev.len>M.t2p(W3.tOf(s.s))-80&&prev.z<M.t2p(W3.tOf(s.s))+5;
   if(On)saw=true;if(prev?.clr)cleared=true;
   const state=[!!On,!!prev?.clr,G.itl?.ph,s.rv,s.locked217,F.r3Asp(signal,e),G.doors,F.departure217()?.road||''];
   if(last!==String(state)){events.push([+(G.clock-e.arr).toFixed(2),...state]);last=String(state)}
   if(On&&(s.rv||!s.locked217))throw Error('通過車壓岔中轉換');
   if(!G.doors&&(F.departure217()||G.clock>G.dClose+4))break;
 }
 return {events,limits,side:e.st.side,on:saw,clear:cleared,key:e.taihi?.k,offset:W3.side(M.p2t(G.pos)),no:G.cfg.svc}
}"""
SINGLE="""()=>{
 const F=__fn,G=__g(),M=F.M(),RT=F.RTL(),a=RT.L.slice(),L=F.sgSec();
 const i=L.findIndex(s=>Math.abs(M.p2t(s.z1)-499845)<5),s=L[i];
 const R=a.find(R=>!R.skip&&R.A[0].z>s.z1+25&&R.A.at(-1).z+R.len<s.ze-2);
 if(!R)throw Error('找不到實車時刻');
 RT.L=[R];G.doors=false;G.atIdx=-1;G.v=0;G.pos=s.hp-12;
 const time=z=>{let l=R.t0,r=R.t1;for(let n=0;n<48;n++){const t=(l+r)/2;if(F.rtAt(R,t)[0]>z)l=t;else r=t}return l};
 R.dl=0;R.rt=1;G.sg=null;G.clock=time((s.z0+s.z1)/2);F.sgStep(.02);
 const blocked=G.sg.wait?.i===i,limit=G.sg.lim;
 // 單線盡頭到兩股拉開之間還有道岔。確認對向車尾越過出清點前後的聯鎖狀態。
 const edge=s.ze-R.len;
 G.clock=time(edge+2);F.sgStep(.02);
 const held=G.sg.wait?.i===i&&G.sg.own!==i&&F.rtAt(R,G.clock)[0]+R.len>s.ze;
 G.clock=time(edge-2);F.sgStep(.02);
 const clear=!G.sg.wait&&G.sg.own===i&&F.rtAt(R,G.clock)[0]+R.len<s.ze;
 G.pos=s.z0+60;G.clock=time(s.hz+.3);F.sgStep(.02);
 const other=R.wt>0&&R.rt===0;
 RT.L=a;
 return {no:R.no,blocked,limit,held,clear,other,clearance:s.z0-s.ze};
}"""

if __name__=='__main__':
    out=WORK/'第七輪'
    out.mkdir(exist_ok=True,parents=True)
    result={}
    with sync_playwright() as pw:
        # 以 12/29 改點後週末運行圖核對。週六 4035 在和平停靠，237 不行駛。
        # 週日同時段是 4037 待避 237。不能依測試機器的日期決定案例。
        for no,day,weekday in [('4035','s',6),('4037','u',0),('4124','w',3),('217','w',3)]:
            b,g,er=launch(pw,844,390,is_mobile=True,has_touch=True)
            g.evaluate('W3.draw=()=>{}')
            g.evaluate("""day=>{
              const sel=document.getElementById('selDay');
              sel.value=day;sel.dispatchEvent(new Event('change'));
            }""",day)
            g.evaluate(SVS,[no,None])
            assert g.evaluate('__g().serviceDay')==weekday,(no,day)
            g.evaluate(VIEW,574930 if no=='4124' else 540150)
            if no!='217':
                q=g.evaluate(CHANGE,['和平',225,540670] if no!='4124' else ['永樂',239,574730])
                result[no]=q
                print(q)
            else:
                result[no]=g.evaluate("""()=>{const F=__fn,s=F.STOPS().find(s=>s.n==='和平');return F.r3Zone({p:s.pos}).map(([a,b])=>F.limitAt((a+b)/2,1,F.la()))}""")
                print(no,result[no])
            if no=='4035':
                result['單線']=g.evaluate(SINGLE)
                print(result['單線'])
            assert not er,er
            b.close()
    (out/'待避.json').write_text(json.dumps(result,ensure_ascii=False,indent=1))
    q=result['4035']
    assert q['key'] is None and not q['on'] and not q['clear'],q
    assert min(q['limits'])>45 and q['events'][-1][8]=='本線',q
    for no,other in [('4037','237'),('4124','406')]:
        q=result[no]
        assert q['limits']==[45,45] and q['key']==other and q['on'] and q['clear']
        events=q['events']
        times=[next(t for t,x,y,ph,*_ in events if ph==i) for i in (1,1.5,2,3)]
        assert all(abs(t-times[0]-d)<.05 for t,d in zip(times,[0,3,7,9.5]))
        assert all(a[6]=='R' and a[7] and not a[8] for a in events if a[0]<times[-1])
        assert all(a[4] and a[5] for a in events if a[0]>=times[-1])
        assert not events[-1][7]
    assert result['4037']['events'][-1][8]=='側線'
    assert result['4124']['events'][-1][8]==''
    assert min(result['217'])>45
    x=result['單線']
    assert x['blocked'] and x['limit']==0 and x['held'] and x['clear'] and x['other'],x
