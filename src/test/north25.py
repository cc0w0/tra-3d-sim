"""頭城→南樹林：每站停車對標（兩方向）與淨空。用法：north25.py stop f|r ／ north25.py clear 起塊 迄塊。只對 DBG 測試版。"""
import json,sys,collections
from pathlib import Path
SRC=Path(__file__).resolve().parents[1];sys.path.insert(0,str(SRC/'test'));sys.path.insert(0,str(SRC/'H'))
from drive217 import STOP
from t import START,launch,sync_playwright
from clr23 import JS as CLR
def main():
    m=sys.argv[1]
    with sync_playwright() as p:
        b,g,er=launch(p,640,360);g.set_default_timeout(200000);r=m=='stop' and sys.argv[2]=='r';se=['南樹林','頭城'] if r else ['頭城','南樹林']
        g.evaluate(START,['taitung','r' if r else 'f','local',*se,'day','clear'])
        if m=='stop':
            g.evaluate('W3.draw=()=>{}');names=g.evaluate('__g().sched.map(e=>e.st.n)');bad=0
            for n in names:
                try:
                    v=g.evaluate(STOP,n);w=g.evaluate("""n=>{const M=__fn.M(),a=M.pl[n],T=M.p2t(__g().pos);return [+(T-a.p).toFixed(1),+(a.q-T).toFixed(1),+(a.q-a.p).toFixed(0),__g().T.len]}""",n);ok=v['doors'] and w[0]>=w[3]-3 and w[1]>-1;bad+=not ok;print('OK ' if ok else '不行',n,v['side'],'門',v['doors'],'車頭離月台起點',w[0],'離終點',w[1],'月台長',w[2],'車長',w[3],flush=True)
                except Exception as x:bad+=1;print('錯',n,str(x)[:160],flush=True)
            print('不合格',bad)
        else:
            C=collections.Counter()
            for i in range(int(sys.argv[2]),int(sys.argv[3])):
                R=g.evaluate(CLR,i);print(i,len(R),[q for q in R if 1][:6],flush=True)
        print('頁面錯誤',er[:4]);b.close()
main()
