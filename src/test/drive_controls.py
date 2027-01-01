"""DBG 模擬 4003 及 272 次。只用手把控制速度，不改車速或里程。

加 --xike 改跑 1122 次汐科至七堵、1127 次七堵至汐科，並在沿線實繪。
加 --nanao 以 217、207、472、224 次檢查南澳兩方向通過和停車。
本測試的預讀、限速裕度與進站控制是測試駕駛的操作，未放入車上的速控器。
加 --shots 目錄可在沿途指定位置載入圖磚並實繪駕駛室。
加 --rt 在大雨天以極致光追實繪，--rt cinema 使用電影級。取景時推進雨刷和積雨，可搭配 --shots 留存畫面。
"""
import argparse
import base64
from pathlib import Path

from loopmeet import START, launch, sync_playwright


CASES = [
    (['4003','suao','f','蘇澳','羅東','w'], 'semi', ['蘇澳新','冬山','羅東'],
     [579040,580480,580563,580688,584874,585265,590185]),
    (['272','taitung','r','蘇澳新','花蓮','w'], 'pp500', ['新城','花蓮'],
     [579548,568262,559893,525440,502510,502192,502074,500392]),
]

XIKE = [
    (['1122','north','r','汐科','七堵','w'], 'semi', ['汐止','五堵','百福','七堵'],
     [680370,679534,679270,678940,678170,677777,677100,676620,675250,674760,673800,672650]),
    (['1127','north','f','七堵','汐科','w'], 'semi', ['百福','五堵','汐止','汐科'],
     [672780,673430,674700,675180,676600,677100,678000,678970,679550,680580]),
]

GATES = [560904,560935,560953,560992,561022,561039,561091,561170]
NANAO = [
    (['217','taitung','f','花蓮','羅東','w'], 'taroko', ['羅東'], GATES),
    (['207','taitung','f','花蓮','羅東','w'], 'express', ['南澳','羅東'], GATES),
    (['472','taitung','r','羅東','花蓮','w'], 'express', ['花蓮'], GATES[::-1]),
    (['224','taitung','r','蘇澳新','新城','w'], 'puyuma', ['南澳','新城'], GATES[::-1]),
]

DRIVE = """async (views,controls={})=>{
 const G=__g(),F=__fn,A=F.la(),T=G.T,M=F.M(),D=W3._(),start=G.clock;
 const station=e=>e.st.pos-F.soAt(e.st)-G.pos;
 const chainage=()=>Math.round(W3.sOf(M.p2t(G.pos)));
 let seed=27;
 Math.random=()=>(seed=seed*16807%2147483647)/2147483647;
 async function snap(){
   G.paused=true;
   const t=M.p2t(G.pos);
   for(let i=0;;++i){
     W3.tick(t,58,0,.1);
     if(i>4&&W3.ready(t)&&[...D.TILES.values()].every(e=>e.state==='on'))break;
     if(i===3000)throw Error('圖磚逾時 '+chainage());
     if(i%4===0)await new Promise(r=>setTimeout(r,3));
   }
   __step(1,16);
   if(G.wx==='heavy'){
     // 測試駕駛在取景點暫停物理。先建立前窗，再讓天氣跑過一次低速往返。
     if(!G.wipMode){__ev('wipCycle()');__ev('wipCycle()')}
     const step=__ev('wxStep');
     for(let i=0;i<57;i++)step(1/30,844,390);
   }
   __step(1,16);
   if(G.wx==='heavy'){
     if(!__ev('C3.on')||!W3.cab.wipers().length)throw Error('取景缺少雨刷');
     const tunnel=__ev('driverTunnel(G.pos)'),cover=__cov();
     if(!tunnel&&!cover.some(Boolean)&&!__drops())throw Error('露天沒有雨滴');
     if((tunnel||cover.every(Boolean))&&__drops())throw Error('遮蔽下仍有雨滴');
   }
   await capture(G.cfg.svc,chainage(),document.getElementById('gl').toDataURL('image/jpeg',.9).split(',')[1]);
   G.paused=false;
 }
 if(views.length)await snap();
 let idle=0,cut=0,peak=0;
 // 速控每 10 km/h 一擋，往下取擋。E500 在 5 以上無段。
 const neutral=__nt(),b=F.NB(T),grid=T.vv==='e500'?1:10;
 if(!G.scMode)throw Error('應預設速度控制');
 for(let i=0;i<160000&&!G.done;i++){
   const e=G.sched[G.k];if(!e)break;
   const d=Math.min(station(e),controls.redBuffer!=null&&G.sg?.wait?
     G.sg.wait.e-controls.redBuffer:Infinity),speed=G.v*3.6;
   peak=Math.max(peak,speed);
   if(G.doors||(G.lamp&&!G.lamp.ok))F.setNotch(-b);
   else{
     // 預設測試巡航上限 100 km/h，在前方降速點和停車點預留距離。
     // E500 貨運的測試駕駛提早收速，車輛本身的制動值不變。
     const a=T.freight ? .17 : .36;
     const ceiling=controls.cruise?controls.cruise(d):104;
     let v=Math.max(0,Math.min(ceiling,T.max,G.lim,F.limitAt(G.pos,T.len,A),G.sg?.lim??999)-4);
     for(let z=G.pos+10;z<G.pos+3200;z+=10){
       const t=A[F.seg(z)]-6;
       if(t<v)v=Math.min(v,Math.sqrt(t*t+2*a*Math.max(z-G.pos-65,0)*12.96));
     }
     if(!e.boundary)v=Math.min(v,Math.sqrt(2*a*Math.max(d-1,0)*12.96));
     let cmd=Math.floor(v/grid)*grid;
     if(!e.boundary&&d<.25)cmd=-b;
     else if(!e.boundary&&d<100){
       const goal=Math.max(1.8,(Math.sqrt(Math.max(0,d-.8)*(T.freight ? .30 : .68))-(T.freight ? .65 : .41))*3.6);
       const need=(speed-goal)/3.6;
       cmd=need>-.35?-Math.min(b,Math.max(1,Math.round(((T.freight ? .15 : .34)+need*.8)*b/T.brk)))
            :speed<1?Math.max(grid===1?3:10,Math.floor(goal)):0;
     }
     // 中性區須回 OFF。進花蓮前若只惰行，可能以超過 80 的速度進入限速區。
     const coast=G.neut||neutral.some(n=>n.a-(controls.cutBefore??115)<G.pos&&G.pos<n.b+25+
       (controls.wholeTrain?T.len:0));
     if(coast&&cmd>0)cmd=0;
     if(coast&&speed>v+1){
       cmd=-Math.min(b,Math.max(1,Math.ceil((speed-v)*.58)));
       cut++;
     }
     F.setNotch(controls.redBuffer&&G.sg?.wait&&d<.25&&G.v<.1?-4:cmd);
   }
   F.update(.1);
   controls.observe?.(G);
   idle=G.v<.01&&!G.doors&&d>5?idle+1:0;
   if(idle>(controls.maxIdle??750))throw Error('站外停滯 '+chainage());
   if(views.length&&i%10===0&&(M.k==='N'?chainage()<=views[0]:chainage()>=views[0])){
     views.shift();await snap();
   }
 }
 return {train:T.id,done:G.done,s:G.cfg.svc,duration:Math.round(G.clock-start),
    peak:Math.round(peak),atp:G.atpN,neut:G.neutPen,brakingDuringCoast:cut,remaining:views.length,
    stops:G.results.map(r=>[r.n,r.err,r.miss])};
}"""


def run(shots=None,rt=False,xike=False,nanao=False):
    with sync_playwright() as pw:
        browser, page, errors=launch(pw,844,390,is_mobile=True,has_touch=True)
        try:
            page.evaluate('window.AudioContext=window.webkitAudioContext=undefined')
            page.set_default_timeout(240000)
            render=bool(shots or rt or xike or nanao)
            if shots:
                shots.mkdir(parents=True,exist_ok=True)

            def capture(service, pos, data):
                if shots:
                    (shots/f'{int(service)}-{int(pos)}.jpg').write_bytes(base64.b64decode(data))

            if render:
                page.expose_function('capture',capture)
            start=START.replace('W3.draw=()=>{};', '') if render else START
            if rt:
                rt='ultra' if rt is True else rt
                page.select_option('#menu .vRT',rt,force=True)
                start=start.replace("$('btnStart').click();","choose('selWx','heavy');$('btnStart').click();")
            trips=NANAO if nanao else XIKE if xike else CASES
            # 南澳兩端跨過中性區，測試駕駛等全列通過再給電。
            drive="views=>("+DRIVE+")(views,{redBuffer:35.5,maxIdle:6000,cutBefore:200,wholeTrain:true})" if nanao else DRIVE
            for job,kind,stops,views in trips:
                page.evaluate(start,[*job,not render])
                result=page.evaluate(drive,views if render else [])
                if rt:
                    assert page.evaluate("q=>__g().wx==='heavy'&&W3.rayTracing()===q&&W3._().ren.getContext().getError()===0",rt)
                print(result,flush=True)
                assert result['done'] and result['train']==kind and result['s']==job[0]
                assert not result['atp'] and not result['neut'] and not result['remaining']
                assert [r[0] for r in result['stops']]==stops
                assert all(not miss and abs(d)<.5 for _,d,miss in result['stops'])
                if job[0]=='272':
                    assert result['brakingDuringCoast']>0
                assert not errors,errors[:4]
        finally:
            browser.close()


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--shots',type=Path)
    route=cli.add_mutually_exclusive_group()
    route.add_argument('--xike',action='store_true')
    route.add_argument('--nanao',action='store_true')
    cli.add_argument('--rt',nargs='?',const='ultra',choices=['ultra','cinema'])
    args=cli.parse_args()
    run(args.shots,args.rt,args.xike,args.nanao)
