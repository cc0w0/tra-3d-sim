import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.dirname(_o.path.abspath(__file__))))
# 測試：車次 起站 停站：從停妥開始跑到開車，記錄流程
import sys;sys.path.insert(0,(R3D+'/H'));sys.path.insert(0,'/tmp')
from t import *
from sv3 import SVS,GO
J="""async([st,shots])=>{const G=__g(),u=__fn.update,O=[];const e=G.sched.find(q=>q.st.n==st);G.paused=false;G.k=G.sched.indexOf(e);G.doors=false;G.atIdx=-1;G.ovt=null;G.ovtDone=-1;G.itl=null;G.itlK=-1;G.clock=e.arr-2;G.pos=e.st.pos-__fn.soAt(e.st)-.2;G.v=0;G.notch=-8;G.br=1;let last='',n=0;const f=t=>{t=Math.round(t);return [t/3600|0,(t%3600)/60|0,t%60].map(x=>String(x).padStart(2,'0')).join(':')};
 for(let i=0;i<60000;i++){u(.05);const I=G.itl,s=[G.doors?'門開':'門關',I?'ph'+I.ph:'-',G.closeDone?'關門中':'',G.ovt?(G.ovt.z>G.pos?'後車已過':G.ovt.z+G.ovt.len>G.pos?'通過中':'後車在後'):'無後車',G.onc?G.onc.no:'' ].join(' ');if(s!=last){O.push(f(G.clock)+' '+s);last=s}if(!G.doors&&i>400)break;if(G.clock>e.dep+1500)break}
 O.push('dwellEnd '+f(G.dwellEnd||0)+' k'+G.k+' '+G.sched.length+' pos '+(G.pos-e.st.pos));return [O,'表定 '+f(e.arr)+'-'+f(e.dep),e.st.side,JSON.stringify(e.taihi),JSON.stringify(e.meet)]}"""
if __name__=='__main__':
  with sync_playwright() as p:
    b,pg,er=launch(p,800,450)
    for a in sys.argv[1:]:
        no,fr,st=a.split(',')
        try:
            r=pg.evaluate(SVS,[no,fr if fr!='-' else None]);print('##',no,[(x[0],x[1],(x[4] or {}).get('no'),(x[5] or {}).get('no')) for x in r if x[4] or x[5]])
            if st!='-':
                r=pg.evaluate(J,[st,0]);print(st,r[1:]);[print('   ',x) for x in r[0]]
        except Exception as x:print('ERR',str(x)[:700])
        pg.reload();pg.wait_for_function('window.__raf&&window.W3&&W3.ok&&document.getElementById("selTo").options.length>0',timeout=60000,polling=150)
    print(er[:5]);b.close()
