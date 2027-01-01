"""西部第 28 批。以實際操縱桿開山線、海線及成追線，另驗證站間出清和跨線續開。"""
from drive_controls import START,DRIVE,launch,sync_playwright
import argparse,base64
from pathlib import Path
import json

# 車次、路線、方向、起訖站、隨行取景的實體 S 座標。
CASES=[
 ('110','north','r','彰化','七堵',[867880,845470,844387,832660,825425,791800,754780,729790,701980,675245]),
 ('127','north','f','松山','彰化',[694520,701970,723840,773520,806990,825999,826123,833602,836109,857950]),
 ('1122','north','r','新竹','基隆',[762272,735502,729800,711800,701944,695140,678630,675235,668950,666540]),
 ('1127','north','f','七堵','苗栗',[678754,682891,694751,710839,723901,754425,772875,779123,802950]),
 ('171','sea','f','松山','彰化',[692580,719660,791855,799740,811674,818900,830112,846567,866335]),
 ('178','sea','r','彰化','松山',[869927,861160,846610,834320,821627,811312,803347,791643,770208,721180,701942]),
 ('2543','sea','f','北湖','彰化',[796370,808456,818451,827120,842412,867602]),
 ('2558','sea','r','彰化','新竹',[875105,869869,864820,860368,845697,822941,799298]),
 ('2600','cheng','r','成功','追分',[914630,914001,913206,912605]),
 ('2601','cheng','f','追分','成功',[912577,913241,914253,914633]),
 ('145','sea','f','沙鹿','彰化',[864995,870050,874960,881600]),
]
# 透過速控和軔位操縱。保留 ATP 及實際聯鎖處理，與 loopmeet.py 的快速回歸分開。
RUN="views=>("+DRIVE+")(views,{cruise:()=>126,redBuffer:22,maxIdle:6400,cutBefore:83,wholeTrain:true})"
MEET="""()=>{
 const G=__g(),{L,S,rtAt}=__sg(),R=L.find(r=>r.no==='145'),plan=R?.pace;
 const sec=S.find(s=>s.lo?.n==='追分'&&s.hi?.n==='大肚');
 if(S.length!==8||!sec||!plan?.samples||plan.station!=='追分')throw Error('缺海線交會');
 const a=R.A[plan.i-1],b=R.A[plan.i],stop=G.sched.find(e=>e.st.n==='追分');
 if(a.st.n!=='沙鹿'||b.st.n!=='彰化'||a.d!==74160||b.a!==75180||stop.dep!==74700)throw Error('交會改到表定時刻');
 let prev=null;
 for(let t=a.d;t<=b.a;t+=.25){
   const q=rtAt(R,t);
   if(!q||q[1]<0||q[1]*3.6>__TR()[R.typeId].max+.01)throw Error('交會速度');
   if(t===a.d||t===b.a){
     if(q[1]!==0||Math.abs(q[0]-(t===a.d?a.z:b.z))>.01)throw Error('表定停點');
   }
   if(prev&&(q[0]>prev[0]+.001||Math.abs(prev[1]-q[1])>.55*.25+.001||
      Math.abs(prev[0]-q[0]-(q[1]+prev[1])*.125)>.016))throw Error('交會曲線不連續 '+t);
   prev=q;
 }
 const before=rtAt(R,plan.release-3),after=rtAt(R,plan.release);
 if(before[0]+R.len<=sec.ze||after[0]+R.len>sec.ze||plan.release>=stop.dep)throw Error('未出清');
 R.dl=90;
 if(rtAt(R,plan.release)[0]+R.len<=sec.ze)throw Error('晚點仍按時鐘放行');
 R.dl=0;
 return [plan.station,plan.release,stop.dep]
}"""

THROUGH="""()=>{
 const g=__g(),leg=g.cfg.thruI,sv=__fn.ttGet(g.cfg.svc),last=g.sched.at(-1);
 if(!g.cfg.segs||!g.done||!last)throw Error('未抵達接點');
 if(leg===g.cfg.segs.length-1)return null;
 const before=[last.st.n,g.score,g.results.length],target=g.cfg.segs[leg+1];
 __ev('thruNext()');
 const h=__g();
 if(h===g||h.cfg.thruI!==leg+1||__ev('CUR.id')!==target||h.sched[0].st.n!==before[0]||
    h.results.length!==before[2]||h.score!==before[1]||h.sched.some(e=>e.st.n==='彰化'))throw Error('成追接線錯位');
 return target;
}"""
def exercise(p,shots,only):
    def capture(no,s,data):
        (shots/f'{no}-{s}.jpg').write_bytes(base64.b64decode(data))
    start=START
    if shots:
        shots.mkdir(parents=True,exist_ok=True)
        p.expose_function('capture',capture)
        start=start.replace('W3.draw=()=>{};', '').replace("$('btnStart').click();","choose('selWx','heavy');$('btnStart').click();")
    for no,line,d,a,z,views in CASES:
        if only and no not in only:continue
        p.evaluate(start,[no,line,d,a,z,'w',not shots])
        if no=='2558':print('追分推定交會',p.evaluate(MEET),flush=True)
        expected=p.evaluate("__g().sched.slice(1).map(e=>e.st.n)")
        x=p.evaluate(RUN,views[:] if shots else [])
        assert x['done'] and not x['remaining'] and not x['atp'] and not x['neut'],x
        assert [s[0]for s in x['stops']]==expected,x
        assert all(not miss and abs(err)<.5 for _,err,miss in x['stops']),x
        print(json.dumps(x,ensure_ascii=False),flush=True)

def through(p):
    start=START.replace("$('btnStart').click();","$('chkThru').checked=true;$('btnStart').click();")
    for row,expected in [(['2600','north','f','臺中','成功'],['cheng~r','sea~r']),
                         (['2601','sea','f','大甲','追分'],['cheng','north~r'])]:
        p.evaluate(start,[*row,'w',True])
        for target in [*expected,None]:
            x=p.evaluate(RUN,[])
            assert x['done'] and not x['atp'] and not x['neut'],x
            assert p.evaluate(THROUGH)==target
        results=p.evaluate("__g().results.filter(e=>!e.pass).map(e=>e.n)")
        assert results.count('成功')==results.count('追分')==1 and '彰化'not in results,results
        print(row[0],results,flush=True)

if __name__=='__main__':
    arg=argparse.ArgumentParser(description=__doc__)
    arg.add_argument('--shots',type=Path,help='用手機橫式與大雨天候保存實際行車畫面')
    arg.add_argument('numbers',nargs='*')
    args=arg.parse_args()
    with sync_playwright() as pw:
        b,p,e=launch(pw,844,390,is_mobile=True,has_touch=True)
        p.set_default_timeout(200000)
        try:
            p.evaluate('window.AudioContext=window.webkitAudioContext=undefined')
            exercise(p,args.shots,args.numbers)
            if not args.numbers and not args.shots:through(p)
            assert not e,e[:4]
        finally:b.close()
