"""依實際使用的側線偏移、兩公尺採樣及世界座標，檢查所有停靠與待避路徑。"""
import argparse
import json
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'H'))
from t import START,launch,sync_playwright
from clr23 import JS

BUILD="""()=>{
 const D=W3._(),paths=window.__paths={},out=[];
 W3.alt([],[]);
 for(const [id,[first,offsets]] of Object.entries(R3SIDE)){
   if(/^[MCJ]/.test(id))continue; // 西部第 28 批由 west_clearance 以相符的 PA 另掃。
   const k=id[1]==='f'?'S':'N',off=__yard.sdOff(id),X=[],Z=[],s=[],h=[];
   for(let i=0;i<=2*(offsets.length-1);i++){
     const T=first+i*2,p=D.at(k,T),o=off(T);
     X.push(p.gx+p.nx*o);Z.push(p.gz+p.nz*o);s.push(D.S_of(k,T));h.push(p.h);
   }
   paths[id]={X,Z,s,h,T0:first};
   out.push([id,Math.min(...s),Math.max(...s)]);
 }
 return out;
}"""


def activate(g,i,reverse,previous=None):
    # 各線的停車標、前後向號誌及岔路只有實際選到該線才會建立。
    line,a,z=('south','彰化','枋寮') if i<104 else (
        ('southlink','枋寮','臺東') if i<146 else ('taitung','臺東','南樹林'))
    if line!=previous:
        if previous:g.evaluate("document.getElementById('bToMenu').click()")
        if reverse:a,z=z,a
        started=g.evaluate(START,[line,'r' if reverse else 'f','local',a,z,'day','clear'])
        assert started=='none',(line,started)
        g.evaluate("W3.alt([],[])")
    return line


def scan(first,last,reverse):
    with sync_playwright() as p:
        b,g,er=launch(p,480,270)
        g.set_default_timeout(240000)
        g.evaluate('window.__keep=1;W3.draw=()=>{}')
        line=activate(g,first,reverse)
        bounds=g.evaluate(BUILD)
        print('側線',len(bounds),flush=True)
        issues=[]
        for i in range(first,last+1):
            paths=[r[0] for r in bounds if r[1]<(i+1)*2400+110 and r[2]>=i*2400-110]
            if not paths:continue
            line=activate(g,i,reverse,line)
            g.evaluate('k=>{window.__alt=k}',paths)
            h=g.evaluate(JS,i)
            issues.extend([[i]+v for v in h])
            print(i,len(paths),json.dumps(h,ensure_ascii=False),flush=True)
        b.close()
        assert not er,er[:4]
        print('侵入群組',len(issues))
        return issues

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('first',nargs='?',type=int,default=0)
    parser.add_argument('last',nargs='?',type=int,default=296)
    parser.add_argument('--reverse',action='store_true')
    a=parser.parse_args()
    if scan(a.first,a.last,a.reverse):sys.exit(1)
