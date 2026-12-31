"""電力車以 OFF 惰行入中性區後，從原存檔、舊版無速度檔、已停車檔實際續開。"""
from loopmeet import DRIVE, START, launch, sync_playwright

# 潮州－崁頂是單線，順行的三塊厝－鼓山位於另一方向，需用各自的中性區里程。
CASES = [
    (['3053','south','f','潮州','南州','w'],'潮州站西南'),
    (['3158','south','r','三塊厝','鼓山','w'],'鼓山–三塊厝'),
    (['301','southlink','f','枋寮','大武','w'],'內獅站北'),
]
SAVE = """name=>{
  const G=__g(),F=__fn,n=__nt().find(q=>q.name===name);
  if(!n||G.pos>=n.a||n.b>=G.sched[1].st.pos)throw Error('未找到站間的中性區');
  const a=n.a+G.T.len*Math.min(...G.T.pantos),b=n.b+G.T.len*Math.max(...G.T.pantos);
  for(let i=0;i<16000&&G.pos<b;i++){
    const v=Math.min(70,G.lim-3,G.sg?.lim??999)/3.6;
    F.setNotch(G.doors?-F.NB(G.T):G.pos>n.a-180?0:G.v<v-.5?F.NP(G.T):G.v>v+1?-2:0);
    F.update(.1);
    if(G.neut&&G.pos>a+12&&G.pos<b-5&&G.v>3&&G.notch===0){
      __rl()[2](true);
      return {a,b,p:G.pos,t:G.clock,v:G.v,score:G.score};
    }
  }
  throw Error('未能惰行進入中性區');
}"""
CHECK = """([s,mode])=>{
  const G=__g(),p=G.pos,panel=document.getElementById('pause');
  const near=(a,b)=>Math.abs(a-b)<1;
  if(!near(s.t,G.clock)||!near(s.score,G.score))throw Error('時間或分數改變');
  if(mode==='moving'){
    if(!G.paused||panel.classList.contains('hide')||!panel.textContent.includes('中性區')||
        G.notch!==0||!near(p,s.p)||G.v!==s.v||!G.neut)throw Error('未停在原處等玩家確認續滑');
    __step(4,80);
    if(G.pos!==p||!near(s.t,G.clock))throw Error('確認前自行開車');
    document.getElementById('bResume').click();
  }else if(G.paused||G.v||p>=s.a||p<G.sched[0].st.pos||s.p-p>500||
            !G.msgs.some(m=>/退回.+公尺/.test(m.sub)))throw Error('舊檔或停止檔未退到安全位置');
  return [p,G.clock,G.v];
}"""
CLEAR = """s=>{
  const G=__g(),F=__fn;
  if(G.paused||document.querySelector('#pause h2').textContent.includes('中性區'))
    throw Error('暫停未正常還原');
  for(let i=0;i<1200;i++){
    if(G.pos<s.a-90)F.setNotch(F.NP(G.T));
    else F.setNotch(0);
    F.update(.1);
    if(G.pos>s.b&&!G.neut&&G.v>1)return [G.pos,G.clock,G.v];
  }
  throw Error('不能出清中性區');
}"""


def main():
    with sync_playwright() as pw:
        b,g,err=launch(pw,640,360)
        try:
            for job,neutral in CASES:
                g.evaluate(START,[*job,True])
                saved=g.evaluate(SAVE,neutral)
                g.evaluate("document.getElementById('bToMenu').click()")
                log=g.evaluate("JSON.parse(localStorage.getItem('r3d_runs'))")
                for mode in ['moving','stopped','legacy']:
                    sv=log['runs'][0]['sv']
                    if mode=='stopped':
                        sv['v']=0
                    elif mode=='legacy':
                        sv.pop('v',None)
                    g.evaluate("log=>localStorage.setItem('r3d_runs',JSON.stringify(log))",log)
                    g.reload()
                    g.wait_for_function('window.W3?.ok&&!!window.__raf',polling=100)
                    g.evaluate("W3.draw=()=>{};document.getElementById('nCon').click()")
                    after=g.evaluate(CHECK,[saved,mode])
                    clear=g.evaluate(CLEAR,saved)
                    result=g.evaluate(DRIVE)
                    g.evaluate("document.getElementById('bToMenu').click()")
                    if job[0]=='301':
                        assert '7802' in result['trains'],(job,mode,result)
                    assert not err,(job,err[:3])
                    print(job[0],mode,after,clear,result,flush=True)
        finally:
            b.close()


if __name__=='__main__':
    main()
