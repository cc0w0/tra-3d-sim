"""以 3D 工作版的 update() 量乾軌各段煞停距離。DBG，無交通干擾。"""
import argparse
import csv
from pathlib import Path

from loopmeet import START, launch, sync_playwright

# 平地只改測試頁的環境。每一試先鬆軔、缸壓歸零、取消速控、車門關閉。
# 固定量測地點，按遊戲每一步實際位移累加，保留手把延遲及機車牽引的軔缸傳遞。
MEASURE = """(opts)=>{
 const F=__fn,g=__g(),all=__TR(),air=__ev('airInit'),NB=__ev('NB'),mf=__ev('makeFreight');
 const rows=[],round=x=>+x.toFixed(4);
 __ev('avgGrade=()=>window._slope;sigUpdate=()=>999;itlStep=()=>{};rtStep=()=>true;annSens=()=>{};r3Rail=()=>{};NEUTRAL=[]');
 const trains=Object.entries(all).filter(([k])=>k!=='freight').map(([k,T])=>[k,T,'']);
 for(const loc of Object.keys(__ev('FLOCO')))for(const kind of Object.keys(__ev('FKIND')))
   trains.push(['freight/'+loc+'/'+kind,mf(loc,kind),loc]);
 const probe=F.STOPS()[0].pos+1900;
 for(const [key,T,loc] of trains){
  if(opts.only.length&&!opts.only.includes(key))continue;
  const top=NB(T),levels=[...Array.from({length:top},(_,i)=>i+1),9];
  for(const vk of new Set([Math.min(130,T.max),Math.min(100,T.max),Math.min(60,T.max)])){
   for(const level of levels){
    const h=opts.dt,v0=vk/3.6;
    Object.assign(g,{T,pos:probe,v:v0,clock:30000,atp:false,atpN:0,notch:-level,prevTB:0,
      pantoIn:0,neut:false,vcbT:0,edb:0,tBd:0,br:0,tr:0,bq:[],bcAvg:0,bcPrev:0,air:T.air?air(T):null,
      scMode:false,scOn:0,scTgt:0,scI:0,grade:0,wet:false,rain:0,rainBase:0,doors:false,
      dir:1,paused:false,done:false,shunt:false,boot:null,dep:null,sg:null,pre:null,ovt:null,
      wt:null,atIdx:-1,helper:false,ebr:false,ebOn:false,xev:[],passes:[],k:1,lights:2,annNextAt:0,
      rpm:T.DE?.idle||650,gear:'conv',load:0,lamp:null,onc:null,onc2:null,neutralSpan:false});
    g.cfg.floco=loc;g.cfg.manGear=false;
    window._slope=opts.slope/1000;
    F.la().fill(255);
    let steps=0,d=0,on=null,t90=null;
    while(g.v>0&&steps<Math.round(900/h)){
      g.pos=probe;F.update(h);steps++;d+=g.pos-probe;
      if(g.atp||g.over||g.doors||!Number.isFinite(g.v+d))throw Error([key,vk,level,steps,'失效'].join());
      if(on===null&&g.br>.001)on=steps*h;
      if(t90===null&&g.br>=(level===9?1:level/top)*.9)t90=steps*h;
    }
    if(g.v>0){if(!opts.slope)throw Error('未煞停 '+[key,vk,level]);continue}
    const dt=h*steps;
    rows.push([key,T.cars,vk,level===9?'EB':'B'+level,level===9?'緊急':level===top?'全常用':'常用',
      round(dt),round(d),round(v0/dt),round(v0*v0/(2*d)),on==null?'':round(on),t90==null?'':round(t90),
      T.brk,T.eb,opts.slope,opts.dt]);
   }
  }
 }
 return rows;
}"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--csv', required=True, type=Path)
    parser.add_argument('--slope', default=0, type=float)
    parser.add_argument('--dt', default=.02, type=float)
    parser.add_argument('--only', nargs='*', default=[])
    args = parser.parse_args()
    assert 0 < args.dt <= .05
    with sync_playwright() as pw:
        browser, page, errors = launch(pw, 460, 300)
        try:
            page.evaluate("window.AudioContext=window.webkitAudioContext=undefined")
            page.evaluate(START, ['272', 'taitung', 'r', '蘇澳新', '花蓮', 'w', True])
            rows = page.evaluate(MEASURE, dict(dt=args.dt, slope=args.slope, only=args.only))
            assert rows and not errors, errors[:4]
        finally:
            browser.close()
    series={}
    for row in rows:
        key=row[0],row[2]
        series.setdefault(key,[]).append(row[6])
        if not args.slope and row[0]=='express' and row[2:4]==[130,'EB']:
            assert 540<=row[6]<=660,row
    for key,dist in series.items():
        assert all(a>=b-.01 for a,b in zip(dist,dist[1:])),(key,dist)
    with args.csv.open('w', newline='', encoding='utf8') as fp:
        writer = csv.writer(fp, lineterminator='\n')
        writer.writerow('車型鍵 輛數 初速km/h 段位 模式 煞停秒 距離m 平均減速度m/s² 等效減速度m/s² 反應秒 目標九成秒 設定常用 設定緊急 坡度‰ 步長秒'.split())
        writer.writerows(rows)
    print('實測組合',len(rows),'車型及編組',len({r[0] for r in rows}))
    for r in rows:
        if r[4]!='常用' and r[2]>=100:
            print(*r[:10])


if __name__ == '__main__':
    main()
