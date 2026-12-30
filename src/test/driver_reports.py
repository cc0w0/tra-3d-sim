"""DBG 重現 EMU900 停車、宜蘭進站及 ATP 速度容許值。"""
import json
import os
import re
from pathlib import Path
import sys

from shapely.geometry import LineString,Point,Polygon
from shapely.ops import unary_union

SRC=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(SRC/'H'))
from t import launch,sync_playwright


STOPS="""berths=>{
 const F=__fn,T=__TR().semi,D=W3._(),body=D.trainOf('emu900'),rows=[],trains=new Set();
 let legs=0,stops=0;
 if(T.cars!==10||body.cars.length!==10)throw Error('編組不符');
 for(const line of ['south','southlink','taitung','suao'])for(const suffix of ['','~r']){
   const id=line+suffix;
   __ll(id);
   const M=F.M(),jobs=new Map();
   for(const q of __TT()){
     if(q[3]!=='semi')continue;
     const sv=F.ttGet(q[0]);
     if(!sv?.seg[id])continue;
     const list=F.svcStops(sv);
     if(!list)throw Error(q[0]+' 無停站資料 '+id);
     trains.add(q[0]);legs++;
     for(const e of list){
       if(e.boundary)continue;
       const n=e.st.n;
       if(!jobs.has(n))jobs.set(n,[]);
       jobs.get(n).push(q[0]);stops++;
     }
   }
   for(const st of F.STOPS()){
     const n=st.n,services=jobs.get(n);
     if(!services)continue;
     const a=M.pl[n],target=F.r3X(T,st),front=M.p2t(st.pos-42-a.x+target);
     const station=R3DATA.yard[n]||R3DATA.stop25[n];
     const marker=M.k==='S'&&station?.stops?.find(v=>v[2]==='8/10'&&v[5]!==false);
     const offset=marker?front-marker[4]:null;
     const margin=Math.min(a.q-front,front-body.len-a.p);
     const outside=body.cars.filter(c=>{
       const {d,L}=c.userData;
       return front-d-L/2<a.p-.01||front-d+L/2>a.q+.01;
     }).length;
     if(!Number.isFinite(margin)||margin<-.01||outside||Math.abs(front-target)>.01||
        (marker&&Math.abs(offset)>.25))throw Error(JSON.stringify({id,n,front,margin,outside,offset}));
     // 讀取 e900n.js 每側兩片門板相接的實際座標，尾端駕駛車的模型方向相反。
     const route=F.sideK(n),side=berths.includes(route)?__yard.sdOff(route):null;
     const samples=[];
     for(const car of body.cars){
       const {d,flip}=car.userData,leaf=car.children.find(m=>m.name==='dr');
       const verts=leaf?.geometry.attributes.position;
       if(!verts||verts.count!==24)throw Error('車門模型變更，請重新核對門緣 '+verts?.count);
       for(const i of [0,8,16]){
         const t=front-d+(flip?-1:1)*verts.getZ(i);
         const p=D.gat(M.k,t),o=side?side(t):0;
         samples.push([p.gx+p.nx*o,p.gz+p.nz*o,p.nx,p.nz]);
       }
     }
     // 月台歸站中心所在的圖磚。善化順行的車頭會先跨過圖磚交界。
     const tile=Math.floor(W3._().LI.st.find(z=>z.n===n).s/2400);
     rows.push({id,n,front,margin,offset,services,samples,tile:(line==='suao'&&tile<242?'s':'')+String(tile).padStart(2,'0')});
   }
 }
 if(!rows.some(r=>r.id==='suao'&&r.n==='頭城'&&r.services.includes('4003')&&Math.abs(r.offset)<.01))
   throw Error('4003 次未套用共線停車標');
 return {trains:trains.size,legs,stops,stations:new Set(rows.map(r=>r.n)).size,rows};
}"""

SELECT="""no=>{
 const $=k=>document.getElementById(k);
 if(__g())$('bToMenu').click();
 $('svcQ').value=no;$('svcGo').click();
 for(const id of ['chkThru','chkDepot','chkObs'])$(id).checked=false;
 $('btnStart').click();
 if(__g()?.cfg.svc!==no)throw Error('未選到 '+no);
}"""

ASPECT="""no=>{
 const G=__g(),F=__fn,M=F.M(),st=F.STOPS().find(s=>s.n==='宜蘭');
 const home=W3.sigs()[M.k].find(x=>x.kind==='home'&&x.gs===st.i&&x.own);
 if(!home)throw Error(no+' 無宜蘭進站號誌');
 const next=G.sched.find(e=>e.st.i>=st.i);
 if(!next)throw Error(no+' 未經過宜蘭');
 G.k=G.sched.indexOf(next);G.atIdx=-1;G.doors=false;G.pos=M.t2p(home.s-120);
 const aspect=F.r3Asp(home,next);
 if(M.k==='S'&&next.st.i===st.i){
   const saved=G.sg;
   G.sg={wait:{s:{hp:M.t2p(home.s)}}};
   const red=F.r3Asp(home,next);G.sg=saved;
   if(red!=='R')throw Error('進站注意不得蓋過險阻');
 }
 return [no,M.k,next.st.n,aspect,home.s];
}"""

ATP="""()=>{
 const G=__g(),F=__fn,M=F.M(),rows=[];
 // 從 4003 次頭城開出後取樣，避免把前一例的宜蘭當作漏停站扣分。
 G.k=G.sched.findIndex(e=>e.st.n==='福隆');
 if(G.k<1||G.sched[G.k-1].st.n!=='頭城')throw Error('4003 次測試站序不符');
 G.doors=false;G.atIdx=-1;G.notch=0;G.dir=1;G.paused=false;
 for(const s of [614310,615600]){
   G.pos=M.t2p(s);G.v=0;F.update(.02);
   const limit=G.lim;
   for(const extra of [1,2.99,3,3.01,4]){
     G.pos=M.t2p(s);G.atp=false;G.notch=0;G.v=(limit+extra)/3.6;
     const n=G.atpN,score=G.score,t=G.overT;
     F.update(.02);
     const bad=extra>3;
     if(limit!==G.lim||G.atp!==bad||G.over!==bad||G.atpN-n!==Number(bad)||
       (G.overT>t)!==bad||(G.score<score)!==bad)throw Error(JSON.stringify({limit,extra,atp:G.atp,over:G.over,points:G.score-score}));
     rows.push([limit,extra,G.atp,G.over]);
   }
   G.v=(limit-4)/3.6;F.update(.02);
   if(G.atp)throw Error('降速後未解除 ATP');
 }
 return rows;
}"""


def check_edges(rows, sample_count=30):
    surfaces={}
    widths=[]
    for row in rows:
        tile=row['tile']
        if tile not in surfaces:
            data=json.loads((SRC/'H/site/t'/(tile+'.json')).read_text())
            ox,oz=data['o']
            surfaces[tile]=unary_union([Polygon([(x+ox,z+oz) for x,z in p['p']]).buffer(0)
                                        for p in data['plat']])
        samples=row.pop('samples')
        assert len(samples)==sample_count,row
        for x,z,nx,nz in samples:
            line=LineString([(x-5*nx,z-5*nz),(x+5*nx,z+5*nz)])
            at=surfaces[tile].intersection(line)
            gap=at.distance(Point(x,z))
            assert not at.is_empty and 1.45<=gap<=2.6,(row['id'],row['n'],gap,x,z)
            widths.append(gap)
    print('客門斷面',len(widths),'股道中心至月台緣',round(min(widths),2),round(max(widths),2))


def main():
    with sync_playwright() as pw:
        b,g,errors=launch(pw,844,390,is_mobile=True,has_touch=True)
        try:
            g.evaluate('W3.draw=()=>{}')
            source=(SRC/'H/sg.js').read_text()
            berths=re.findall(r"'(\w\w\|[^']+)':1",source.split('const BERTH={')[1].split('}')[0])
            result=g.evaluate(STOPS,berths)
            check_edges(result['rows'])
            if os.getenv('EMU_REPORT'):
                Path(os.environ['EMU_REPORT']).write_text(json.dumps(result,ensure_ascii=False,indent=1))
            rows=result.pop('rows')
            print('EMU900',result,'可辨識本股牌面',sum(r['offset'] is not None for r in rows),
                  '車體最小餘裕',round(min(r['margin'] for r in rows),3),flush=True)
            for no,expected in [('217','Y'),('223','G'),('214','G'),('4003','Y')]:
                g.evaluate(SELECT,no)
                data=g.evaluate(ASPECT,no)
                print('宜蘭進站',data,flush=True)
                assert data[3]==expected,data
            print('ATP',g.evaluate(ATP),flush=True)
            assert not errors,errors[:3]
        finally:
            b.close()


if __name__=='__main__':
    main()
