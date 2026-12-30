"""在 DBG 中逐站比較本股可讀牌、3D 車身和實際停靠班數。輸出為模擬器座標，單位 m。"""
import argparse
import csv
from pathlib import Path

from loopmeet import launch, sync_playwright
from driver_reports import check_edges

CHECK = """()=>{
 const so=__ev("soOf"),F=__fn,types=__TR(),D=W3._(),out=[],doors=[];
 const shapes={dr1000:'dr1000',emu500s:'emu500s',emu600s:'emu600s',emu500:'emu500',
   emu600:'emu600',emu700:'emu700',local:'emu800',semi:'emu900',dr3100:'dr3100',
   chukuang:'chukuang',chukuangge:'chukuangge',express:'emu3000b',
   taroko:'taroko',puyuma:'puyuma',pp:'pp',pp500:'pp500'};
 const round=x=>Math.round(x*1000)/1000;
 const models=Object.entries(shapes).map(([ty,key])=>{
   const r=D.trainOf(key),T=types[ty];
   if(r.cars.length!==T.cars)throw Error([ty,r.cars.length,T.cars].join(' '));
   return [ty,T,r.len,r.cars];
 });
 for(const id of ['taitung','taitung~r','suao','suao~r']){
  __ll(id);
  const M=F.M(),suao=id.startsWith('suao'),reverse=M.k==='N',service=new Map;
  for(const row of __TT()){
   const sv=F.ttGet(row[0]);
   if(!sv?.seg[id])continue;
   for(const e of F.svcStops(sv)){
    if(e.boundary)continue;
    const name=row[3]+'|'+e.st.n;
    service.set(name,(service.get(name)||0)+1);
   }
  }
  for(const st of F.STOPS()){
   const n=st.n,a=M.pl[n],s=W3.sOf(M.p2t(st.pos));
   if(!a||s<576200||s>671000)continue;
   const marks=(!reverse&&(R3DATA.stop25[n]||(!suao&&R3DATA.yard[n])))?.stops||[];
   for(const [ty,T,len,cars] of models){
    const markName=/^emu[56]00s$/.test(ty)?'4':/^(local|semi|emu[567]00)$/.test(ty)?'8/10':null;
    const mark=marks.find(v=>v[2]===markName&&v[5]!==false);
    const front=M.p2t(st.pos-so(T,st)),head=round(a.q-front),tail=round(front-len-a.p);
    const delta=mark?round(front-mark[4]):null,runs=service.get(ty+'|'+n)||0;
    if(mark&&Math.abs(delta)>.25)throw Error([id,n,ty,'停車標',delta].join(' '));
    if(runs&&ty==='semi'&&Math.min(head,tail)<-.01)throw Error([id,n,ty,'月台不足'].join(' '));
    if(ty==='pp500'&&runs&&Math.min(head,tail)<-.01){
      const samples=[];
      for(const c of cars.slice(1,-1)){
        const {d,L}=c.userData;
        // trains.js 的推拉式客車每端一扇門，門寬 0.88 m。
        for(const off of [1.05,L-1.05])for(const edge of [-.44,0,.44]){
          const p=D.gat(M.k,front-d+L/2-off+edge);
          samples.push([p.gx,p.gz,p.nx,p.nz]);
        }
      }
      doors.push({id,n,tile:String(Math.floor(D.LI.st.find(q=>q.n===n).s/2400)),samples});
    }
    out.push([suao?'蘇澳－南樹林':'臺東－南樹林',reverse?'順行':'逆行',n,ty,T.cars,runs,
      round(len),round(a.q-a.p),round(W3.sOf(front)),mark?markName:'待查',mark?.[4]??null,
      delta,tail,head,Math.min(head,tail)<-.01?'圖資較短':'範圍內']);
   }
  }
 }
 return [out,doors];
}"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--csv', type=Path)
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser, page, errors = launch(pw, 520, 320)
        try:
            rows, doors = page.evaluate(CHECK)
            assert len(doors)==5, len(doors)
            check_edges(doors,72)
            assert not errors, errors[:3]
        finally:
            browser.close()
    assert len({r[2] for r in rows}) == 27
    assert len(rows) == (26+27)*2*16
    assert any(r[2:5] == ['冬山', 'semi', 10] and r[5] > 0 and r[11] == 0 for r in rows)
    if args.csv:
        with args.csv.open('w', encoding='utf8', newline='') as out:
            writer = csv.writer(out, lineterminator='\n')
            writer.writerow('遊戲路線 方向 站名 車型鍵 輛數 班表停靠班數 模型長m 圖資月台長m 車頭S 可對位牌 牌S 誤差m 尾餘裕m 頭餘裕m 車身範圍'.split())
            writer.writerows(rows)
    print('車站與編組',len(rows),'可對位',sum(r[11] is not None for r in rows),
          '有停車且模型超出圖資',sum(r[5] > 0 and r[-1] == '圖資較短' for r in rows))


if __name__ == '__main__':
    main()
