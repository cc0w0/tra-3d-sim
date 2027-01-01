"""DBG 實測。四組路線共用板橋，雙向各驗停靠及自由駕駛直通貨列，另查限速和電分相。"""
from drive_controls import DRIVE,START,launch,sync_playwright
from t import START as FREE

LINES=['taitung','suao','north','sea']
# 自由駕駛貨運沒有中間客運停站。使用選單原有牽引設定，不改班表。
PASS=FREE.replace("ch($('selTrain'),train);",
 """ch($('selSvc'),'');ch($('selTrain'),train);ch($('selFLoco'),'e500');
 ch($('selBlk'),'0');$('chkDepot').checked=false;$('chkThru').checked=false;""").replace(
    'o.textContent==n','o.textContent.split("　")[0]===n')
PASS=PASS[:PASS.index('for(let i=0;i<4000')]+ 'return __g()?.T.id}'
CHECK="""pass=>__ev(`((pass)=>{
 const M=R3.map,b=CUR.banqiao,tag=CUR.id+' '+G.T.id+' ';
 const test=(ok,...msg)=>{if(!ok)throw Error(tag+msg.join(' '))};
 const p=s=>M.t2p(W3.tOf(s)),read=s=>[LIMO,LIM,LIMP,LIMT,LIMPP].map(a=>a[segOfZ(p(s))]);
 const rev=!!CUR.rev;
 const four=(s,x)=>test(read(s).join()===x+','+x.split(',')[0],s,read(s),x);
 const east='85,90,100,110',middle='95,100,110,120',sharp='75,80,90,100';
 four(678841,rev?east:sharp);
 four(679510,rev?middle:east);
 four(680400,rev?middle:east);
 four(680865,rev?'80,85,95,105':sharp);
 four(681186,rev?'80,85,95,105':east);
 four(686460,rev?'130,130,130,130':middle);
 four(687442,rev?'130,130,130,130':middle);
 four(692285,rev?'130,130,130,130':middle);
 four(692820,rev?'120,125,130,130':'90,95,105,115');
 four(693290,rev?'105,110,120,130':'90,95,105,115');
 four(693710,'60,60,60,60');
 if(!rev){
   four(685566,'115,115,115,115');
   if(isTt(CUR.id))for(const s of [590722,647108,676245])four(s,middle);
   else four(775010,middle);
 }
 test(b.home<b.dep&&b.dep<b.exit,'板橋順序');
 const target=G.sched.find(x=>x.st.n==='板橋');
 test(pass?G.T.freight&&!target:!!target,'停靠或通過',G.sched.map(e=>e.st.n));
 const sig=W3.sigs()[M.k].filter(s=>s.own&&s.n==='板橋'&&s.kind!=='blk');
 test(sig.length===2,'機位數',sig.length);
 const [home,dep]=sig;
 test(home.kind==='home'&&dep.kind==='dep','號誌種類');
 for(const s of sig){
   const pos=M.t2p(s.s);
   test(Math.abs(pos-b[s.kind])<.25,'機位',pos,b[s.kind]);
   test(r3Asp(s,target)==='YY','雙黃',s.kind,r3Asp(s,target));
 }
 for(const arr of [LIM,LIMO,LIMP,LIMT,LIMPP,LIMF]){
   for(let i=segOfZ(b.home);i<=segOfZ(b.exit);i++)test(arr[i]===60,i,arr[i]);
   test(limitAt(b.exit+G.T.len-1,G.T.len,arr)===60,'後弓或車尾提前解除');
   test(limitAt(b.exit+G.T.len+15,G.T.len,arr)>60,'車尾已出清');
 }
 const old={pre:G.pre,itl:G.itl,sg:G.sg,pos:G.pos,dir:G.dir,v:G.v};
 try{
   // 單獨注入前車、號誌聯鎖，確認停車權限不被中速蓋掉。實際行車另用 DRIVE。
   G.sg=null;G.itl=null;G.pre={pos:b.home+10,len:100};
   test(r3Asp(home,target)==='R','前車佔用仍錯誤開放');
   G.pre=null;G.itl={ph:1,p:b.dep,i:dep.gs};
   test(r3Asp(dep,target)==='R'&&r3Asp(home,target)==='Y','前方紅燈');
   G.itl=null;G.dir=1;G.v=10;G.pos=b.home-500;
   const approach=banqiaoApproach();
   G.pos=b.home-4;
   test(approach>60&&approach<105&&banqiaoApproach()===60,'接近曲線');
 }finally{Object.assign(G,old)}
 return [tag,G.sched.map(s=>s.st.n),sig.map(s=>r3Asp(s,target))];
})(${pass})`)"""
# 整段以遊戲手把開，不改列車速度、位置或燈號。
RUN="""async()=>{const g=__g(),b=__ev('CUR.banqiao'),checks=[0,0];
 const o=await ("""+DRIVE+""")([],{cruise:()=>127,cutBefore:140,wholeTrain:true,redBuffer:25,maxIdle:6000,
  observe:G=>{
   if(G.pos>b.home+1&&G.pos<b.exit+G.T.len-1){
     if(G.lim>60.01||G.v*3.6>63.01)throw Error('中速未受控 '+[G.pos,G.v*3.6,G.lim]);
     checks[+(G.pos>b.dep)]++;
   }
  }});
 if(!checks.every(Boolean)||!o.done||o.neut||o.atp||o.stops.some(t=>t[2]))throw Error(JSON.stringify({checks,o}));
 return [o.s,checks,o.peak,o.atp,o.neut,o.stops.length];
}"""

def main():
    with sync_playwright() as pw:
        b,p,e=launch(pw,940,490)
        try:
            p.set_default_timeout(150000)
            p.evaluate('window.AudioContext=window.webkitAudioContext=undefined')
            for line in LINES:
                for dr,a,z in [('f','臺北','樹林'),('r','樹林','臺北')]:
                    p.evaluate("()=>{if(__g())document.getElementById('bToMenu').click()}")
                    p.evaluate(PASS,[line,dr,'freight',a,z,'day','clear'])
                    print(p.evaluate(CHECK,True),p.evaluate(RUN),flush=True)
            for no,line,dr,a,z in [('217','taitung','f','松山','樹林'),('22','taitung','r','樹林','松山'),
                    ('1127','north','f','七堵','樹林'),('1122','north','r','樹林','七堵')]:
                p.evaluate(START,[no,line,dr,a,z,'w',True])
                print(p.evaluate(CHECK,False),p.evaluate(RUN),flush=True)
            assert not e,e[:2]
        finally:b.close()

if __name__=='__main__':main()
