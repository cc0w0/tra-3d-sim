"""在執行中的 3D 班表與 TCMS 查主線、待避股、兩端開門和運轉紀錄。"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'H'))
from t import START,launch,sync_playwright
from loopmeet import START as SERVICE

# 站內月台多邊形以列車行車方向量。I 是右，L 是左。
CASES=[
    ('217','taitung','f','花蓮','樹林',{'花蓮':'L','臺北':'L','樹林':'I'}),
    ('3158','south','r','潮州','彰化',{'田中':'L','南靖':'L','新營':'L','美術館':'L'}),
    ('3218','south','r','潮州','彰化',{'田中':'I','新營':'L','美術館':'I'}),
    ('3242','south','r','潮州','民雄',{'南靖':'I','新營':'I'}),
    ('3267','south','f','彰化','潮州',{'美術館':'I','高雄':'I','潮州':'I'}),
    ('3277','south','f','彰化','潮州',{'南靖':'L','美術館':'L'}),
    ('3067','south','f','新左營','枋寮',{'鎮安':'L','枋寮':'I','林邊':'I'}),
    ('5899','southlink','f','枋寮','臺東',{'枋寮':'I','大武':'L'}),
    ('5898','southlink','r','臺東','枋寮',{'枋寮':'I','大武':'I'}),
    ('4553','taitung','f','臺東','光復',{'玉里':'I'}),
    ('4548','taitung','r','玉里','臺東',{'玉里':'L'}),
]
OPEN="""sides=>{
 const g=__g(),F=__fn,tc=document.getElementById('tcms'),button=document.getElementById('bTC');
 const tab=k=>tc.querySelector('[data-t="'+k+'"]').click();
 const out=[];
 if(!tc.offsetWidth)button.click();
 for(const [n,want] of Object.entries(sides)){
   const i=g.sched.findIndex(e=>e.st.n===n),e=g.sched[i];
   if(!e||e.st.side!==want)throw Error(g.cfg.svc+' '+n+' '+e?.st.side);
   const face=want==='I'?'右側':'左側';
   // 車停在本站時，排程指標已指向下一站。
   g.pos=e.st.pos-F.soAt(e.st);
   g.v=0;g.k=i+1;g.atIdx=e.st.i;g.doors=true;g.dOpen=g.clock-10;g.closeDone=false;
   tab('main');
   const cell=[...tc.querySelectorAll('.kv')].find(x=>x.textContent.startsWith('開門側'));
   if(cell.querySelector('b').textContent!==face)throw Error(n+' TCMS 運轉頁');
   tab('door');
   const red=[...tc.querySelectorAll('.dr')].filter(q=>q.style.backgroundColor==='rgb(229, 57, 53)');
   if(!tc.textContent.includes('目前開啟：'+face)||!red.length||red.some(r=>!r.title.startsWith(face)))
     throw Error(n+' TCMS 車門頁 '+red.length);
   out.push(n+face);
 }
 button.click();
 return out
}"""
HELP="""()=>{
 const g=__g(),F=__fn,A=F.STOPS().find(x=>x.n==='雙溪'),B=F.STOPS().find(x=>x.n==='瑞芳');
 g.doors=false;g.k=g.sched.findIndex(e=>e.st.i>=A.i);g.pos=A.pos-55;g.atIdx=-1;g.v=0;F.update(.05);
 const b=document.getElementById('bHelp');b.click();
 if(!g.helpWant)throw Error('無法預約補機');
 g.pos=A.pos-20;F.update(.05);
 if(!g.helper)throw Error('雙溪未掛補機');
 g.k=g.sched.findIndex(e=>e.st.i>B.i);g.pos=B.pos+210;F.update(.05);
 if(g.helper)throw Error('瑞芳未解掛補機');
 return [A.n,B.n]
}"""
END="""()=>{
 const G=__g(),F=__fn,s=G.sched.at(-1).st,rl=__rl(),log=rl[1],tick=rl[3];
 const count=()=>log.seen.south?.[s.n]||0;
 const old=count(),target=s.pos-F.soAt(s);
 if(target>=s.pos)throw Error('未重現通勤車在名義站位前停車');
 G.paused=false;G.doors=false;G.atIdx=-1;G.pos=target-32;tick();
 G.pos=target-.2;G.atIdx=s.i;G.doors=true;tick();tick();
 if(count()!==old+1)throw Error('終點紀錄缺漏或重複');
 return [s.n,s.pos-G.pos,count()-old]
}"""


if __name__=='__main__':
    with sync_playwright() as pw:
        b,g,e=launch(pw,812,375,is_mobile=True,has_touch=True)
        try:
            for no,line,d,a,z,sides in CASES:
                g.evaluate(SERVICE,[no,line,d,a,z,'w',True])
                print(no,g.evaluate(OPEN,sides))
            g.evaluate("document.getElementById('bToMenu').click()")
            g.evaluate(START,['south','f','local','花壇','員林','day','clear'])
            print('紀錄',g.evaluate(END))
            g.evaluate("document.getElementById('bToMenu').click()")
            g.evaluate(START,['taitung','f','dr3100','宜蘭','臺北','day','clear'])
            print('補機',g.evaluate(HELP))
            assert not e,e[:3]
        finally:
            b.close()
