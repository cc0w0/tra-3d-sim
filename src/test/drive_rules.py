"""DBG 行車規則回歸。用兩股實際弧長檢查洞口、過彎、通過點與碰撞。"""
import collections
import json
from pathlib import Path
from loopmeet import START, launch, sync_playwright

SRC = Path(__file__).resolve().parents[1]


def compare_diagram():
    direct = json.loads((SRC/'H/ref/tt.json').read_text())
    station = json.loads((SRC.parent/'diagram/data/stations.json').read_text())
    names = {p[0]: p[1] for axis in station['axes'] for p in axis}
    stop = collections.defaultdict(set)
    seen = set()
    for path in (SRC.parent/'diagram/data').glob('t20*.json'):
        for no, _, _, _, _, rows, *_ in json.loads(path.read_text()):
            seen.add(no)
            for i, (number, a, d, *_) in enumerate(rows):
                if a != d or i == 0 or i == len(rows)-1:
                    stop[no].add(names.get(number))
    assert seen
    cuts, calls = collections.Counter(), collections.Counter()
    for no, *row in direct:
        records = row[5].split(',')
        for i, station_time in enumerate(records):
            n, a, d = station_time.split()
            if a == d and 0 < i < len(records)-1:
                cuts[n] += 1
                assert n not in stop[no], (no, n, '運行圖有停車，需查版本')
            elif a != d:
                calls[n] += 1
    assert cuts['八堵'] == 74 and calls['八堵'] == 223, (cuts, calls['八堵'])
    print('運行圖對照', dict(cuts), '八堵實停', calls['八堵'])


ROUTES = """()=>{
 const out={},F=__fn;
 for(const id of ['south','south~r','southlink','southlink~r','taitung','taitung~r','suao','suao~r','north','north~r','sea','sea~r','cheng','cheng~r']){
  __ll(id);
  out[id]=__ev(`(()=>{
   const M=R3.map,rev=M.k==='N',D=R3.D,T=TRAINS;
   const z=km=>OFF+km*1000,P=s=>M.t2p(W3.tOf(s));
   const ck=(ok,...args)=>{if(!ok)throw Error([CUR.id,...args].join(' '))};
   let count=0,gaps=0,boards=0,calls=0,edges=0;
   const read=s=>[T.chukuang,T.local,T.puyuma,T.taroko,T.pp,T.pp500].map(t=>limArr(t)[segOfZ(P(s))]);
   for(const [i,t] of TUNS.entries()){
    const a=z(t[0]),b=z(t[1]);
    if(b<STOPS[0].pos||a>STOPS.at(-1).pos)continue;
    const A=M.p2t(a),B=M.p2t(b);
    const shared=D.mt.some(r=>Math.abs(W3.tOf(rev?r[1]:r[0])-A)<.15&&Math.abs(W3.tOf(rev?r[0]:r[1])-B)<.15);
    const single=rev&&D.tn.some(r=>Math.abs(D.NL-r[7]-A)<.15&&Math.abs(D.NL-r[6]-B)<.15);
    ck(shared||single,t[2],A,B,'模型洞口');
    for(const p of [a-.25,a+.25,b-.25,b+.25]){
     const inside=TUNS.some(q=>z(q[0])<=p&&p<z(q[1]));
     ck(driverTunnel(p)===inside&&!!tunF(p)[0]===inside,t[2],p,'聲音與顯示');
    }
    const c=i&&z(TUNS[i-1][1]);
    if(c&&a>c+.1&&a-c<1200){
     const middle=(a+c)/2;
     ck(!driverTunnel(middle)&&!tunF(middle)[0],t[2],'洞間未恢復');gaps++;
    }
    count++;
   }
   ck(curveClasses(95,120).join()==='95,100,110,120','雙牌');
   ck(curveClasses(75,null,80).join()==='75,80,90,100','半徑');
   if(isTt(CUR.id)){
    ck(read(580450).join()==='75,80,90,100,75,75','蘇澳新北端',read(580450));
    ck(read(580900).join()==='65,70,75,85,65,65','新馬',read(580900));
    ck(read(695350).join()===(rev?'65,65,85,85,65,65':'65,70,75,85,65,65'),'臺北至萬華');
    for(const s of [606750,608400,610300,612650])ck(read(s)[1]===95,'宜蘭－頭城',s);
    if(!rev)for(const st of STOPS){
     const marks=R3.DA.stop25[st.n]?.stops||[];
     for(const k of ['semi','local','emu500','emu600','emu700','emu500s','emu600s']){
      const t=T[k],m=marks.find(x=>x[2]===(t.cars===4?'4':'8/10')&&x[5]!==false);
      if(!m)continue;
      ck(Math.abs(r3X(t,st)-m[4])<=.251,st.n,k,'停車標');boards++;
     }
    }
   }
   if(CUR.id==='south~r'){
    ck(read(22930).join()==='85,90,100,110,85,85','社頭西正線',read(22930));
    ck(read(8698)[4]===115,'番花路三甲');
   }
   if(isSu(CUR.id))ck(read(578400).join()==='65,70,75,85,65,65','蘇澳支線',read(578400));
   for(let i=0;i<NS;i++){
    ck(LIMO[i]<=LIM[i]&&LIMP[i]<=LIMT[i]&&LIMT[i]<=130,'分類或上限',i);
    if(CUR.id.startsWith('southlink')&&i*SEG>OFF+1200&&i*SEG<OFF+96000)
     ck(LIMT[i]<=120&&LIMP[i]<=120,'路線上限',i);
   }
   for(const row of TT){
    const sv=ttGet(row[0]);if(!sv?.seg[CUR.id])continue;
    const x=sv.st.split(',').map(q=>q.split(' ')),svc=svcStops(sv);
    for(const a of svc){
     const point=x.find(q=>q[0]===a.st.n);
     if(point&&point[1]!==point[2])ck(!a.boundary,row[0],a.st.n,'真停誤判');
     if(a.boundary)edges++;
     if(a.st.n==='八堵'&&!a.boundary){ck(a.arr!==a.dep||point===x[0]||point===x.at(-1),row[0],'八堵');calls++}
    }
   }
   return {count,gaps,boards,calls,edges};
  })()`);
 }
 return out;
}"""

HAZARDS = """()=>{
 const g=__g(),F=__fn,P=g.pos+900;g.paused=g.doors=false;g.lamp=null;g.lights=2;
 const cases=[];
 for(const [kind,v,d,state,x,expected] of [
    ['高速',35,1.5,'alarm',2,1],['一般',5,.1,'alarm',2,1],
    ['停妥後搶行',4,.1,'stopped',2,1],['近端',5,.1,'idle',2,1],
    ['開始移動',4,.1,'leaving',2,1],['已淨空',4,.1,'clear',35,0],
    ['倒車',-3,-g.T.len-.1,'alarm',2,1],['遠離',-3,18,'alarm',2,0],
    ['車後淨空',7,-g.T.len-10,'alarm',2,0]]){
   const e={st:state,z:P+d,sp:state==='idle'?null:{x,go:state==='clear'?g.clock-5:undefined}};
   Object.assign(g,{pos:P,v,notch:0,xev:[e],pre:null,dir:v<0?-1:1,atp:false});
   const n=g.xHit,r=g.results.length;
   F.update(.1);F.update(.1);
   const pts=g.results.slice(r).filter(t=>t.xev).reduce((s,t)=>s+t.tot,0);
   if(g.xHit-n!==expected||pts!==-100*expected)throw Error(kind+' '+pts);
   cases.push(kind);
 }
 g.dir=1;g.xev=[];g.pos=P;g.pre={pos:P+167,len:160,life:3,next:6,v:0,vmax:0,dwell:g.clock+60};
 for(let i=0;i<3;i++){
  const score=g.score;g.v=2;if(i===2)g.pre={...g.pre};F.update(.05);
  if(g.v||score-g.score!==(i===1?0:200))throw Error('前車 '+i);
 }
 return cases;
}"""


DISTANCE = """()=>__ev(`(()=>{
 const last=G.sched.at(-1),stop=G.sched[0];
 if(!last.boundary||last.st.n!=='枋寮'||stop.boundary)throw Error('距離案例選錯');
 const old=ctx,doors=G.doors,words=[];
 try{
  G.doors=false;
  ctx=document.createElement('canvas').getContext('2d');
  ctx.fillText=t=>words.push(t);
  for(const [dist,want] of [[30359,'30.4 km'],[1000,'1.0 km'],[240,'0.240 km'],[-1,'0.000 km']]){
    words.length=0;hudBar(170,0,330,false,last,dist);
    if(words[0]!==want||words[1]!=='通過　枋寮')throw Error('跨線里程 '+words);
  }
  words.length=0;hudBar(170,0,330,false,stop,12.3);
  if(words[0]!=='12.3 m')throw Error('對標精度 '+words);
  return true;
 }finally{ctx=old;G.doors=doors}
})()`)"""


TRANSIT = """()=>{
 const F=__fn,g=__g(),last=g.sched.at(-1);
 if(!last.boundary||last.st.n!=='枋寮'||!g.cfg.segs)throw Error('枋寮接點');
 Object.assign(g,{k:g.sched.length-1,atIdx:-1,doors:false,pos:last.st.pos-20,notch:0,
    v:12,tr:0,br:0,tBd:0,bq:[],boot:null,lights:2,sg:null,shunt:false,xev:[]});
 g.clock=last.arr-2;g.pi=g.passes.length;
 const displays=__ev(`()=>{
   const q=e8In(),words=[],orig=ctx.fillText;
   try{
     ctx.fillText=function(t,x,y,...a){if(x<230&&y<69)words.push(t);return orig.call(this,t,x,y,...a)};
     tcxDraw(960,600);
   }finally{ctx.fillText=orig}
   return [words[1],words[2],words[3],q.cur,q.nx,q.led?.c,q.led?.n1];
 }`);
 const screen=displays();
 if(__ev('e8In().led?.ce'))throw Error('通過點誤播終點');
 const destination=__TT().find(r=>r[0]===g.cfg.svc)[4].split('→')[1];
 if(screen[0]!==destination||screen.includes('枋寮')||screen[1]!==screen[3]||screen[2]!==screen[4])throw Error('接續前錯站 '+screen);
 const pass=__ev('ttRows()').find(q=>q.n==='枋寮');
 if(!pass||pass.pass==null||__ev('nextCall()')||__ev('sensNow()'))throw Error('通過誤作停靠');
 for(let i=0;i<60&&!g.done;i++)F.update(.05);
 const entry=g.results.at(-1);
 if(!g.done||g.doors||g.v<10||!entry.pass||entry.tot!==0||g.ovr)throw Error('分段處誤停 '+JSON.stringify(entry));
 const v=g.v,t=g.clock;
 __ev('thruNext()');
 const h=__g();
 if(h===g||h.sched[0].st.n!=='枋寮'||!h.sched[0].boundary||h.doors||h.v!==v||h.clock!==t||
    h.score!==g.score||h.atIdx!==-1)throw Error('接續誤開門、停車、跳分或時間錯誤');
 const after=displays();
 if(after[0]!==destination||after.includes('枋寮')||after[3]!==screen[3]||after[4]!==h.sched[1].st.n||after[6]!==after[4])
   throw Error('接續後錯站 '+after);
 return [h.cfg.svc,h.sched[0].st.n,h.sched[1].st.n,Math.round(h.v*3.6)];
}"""


END_SIGN = """()=>{
 const g=__g(),F=__fn,D=W3.s8(),a=g.sched;
 const show=i=>{
   const e=a[i];
   Object.assign(g,{pos:e.st.pos-F.soAt(e.st),k:i+1,atIdx:e.st.i,doors:true,dOpen:g.clock-5,closeDone:false});
   const q=__ev('e8In()');
   D.disp8Tick({run:true},q);
   return [q.led.c,q.led.n1,q.led.ce,q.led.ne,D.DS8.e0!=null];
 };
 // 3277 在潮州清車後還有入庫行程。以真實客運停點索引檢查，保留後面的入庫資料。
 const stops=a.map((e,i)=>e.st.dep||e.boundary?-1:i).filter(i=>i>=0);
 const previous=stops.at(-2),p=show(previous),end=show(stops.at(-1));
 if(p[1]!=='潮州'||p[2]||!p[3]||p[4]||end[0]!=='潮州'||!end[2]||end[3]||!end[4])
   throw Error('EMU800 終點顯示 '+JSON.stringify([p,end]));
 const yard=a.findIndex((e,i)=>i>stops.at(-1)&&e.st.dep);
 if(yard<0||show(yard)[4])throw Error('入庫與客運終點混用');
 if(show(previous)[4])throw Error('終點跑馬燈殘留');
 return [p,end];
}"""


ANNOUNCE = """()=>__ev(`(()=>{
 const before=G.T;
 // 轉乘顯示及播報共用的資料源。在實停站有轉乘資訊，路段交界不得誤播。
 R3.on=true;G.shunt=false;
 const st=STOPS.find(q=>q.n==='板橋');
 for(const k of ['semi','local']){
   G.T=TRAINS[k];const info=xfOf({st});
   if(!info||!R3XF.xfTx(info)[0].includes('板橋')||xfOf({st,boundary:true}))throw Error('轉乘 '+k);
 }
 G.T=before;
 return true;
})()`)"""


def run():
    compare_diagram()
    with sync_playwright() as pw:
        browser, page, errors = launch(pw, 670, 360)
        try:
            page.evaluate("window.AudioContext=window.webkitAudioContext=undefined")
            summary = page.evaluate(ROUTES)
            print(summary)
            assert sum(v['count'] for k,v in summary.items() if k.split('~')[0] in ('south','southlink','taitung','suao')) == 239
            for line,count in [('north',14),('sea',8),('cheng',0)]:
                for d in ['', '~r']:assert summary[line+d]['count']==count
            page.evaluate(START, ['272', 'taitung', 'r', '蘇澳新', '花蓮', 'w', True])
            print('碰撞', page.evaluate(HAZARDS))
            page.evaluate(START,['415','south','f','屏東','枋寮','w',True])
            assert page.evaluate(DISTANCE)
            through = START.replace("$('btnStart').click()", "$('chkThru').checked=true;$('btnStart').click()")
            for case in [('161','south','f','彰化','枋寮'), ('168','southlink','r','臺東','枋寮')]:
                page.evaluate(through, [*case, 'w', True])
                assert page.evaluate(DISTANCE)
                print('分段接續',page.evaluate(TRANSIT))
            page.evaluate(START,['217','taitung','f','花蓮','樹林','w',True])
            assert page.evaluate(ANNOUNCE)
            page.evaluate(START,['3277','south','f','彰化','潮州','w',True])
            print('EMU800 終點',page.evaluate(END_SIGN))
            assert not errors, errors[:3]
        finally:
            browser.close()


if __name__ == '__main__':
    run()
