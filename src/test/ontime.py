"""加速性能改過之後，各車種照真實時刻表開一段，量：到站比表定晚幾秒、ATP 觸發次數、停車誤差。另測 16‰ 上坡的平衡速度。
只對 DBG 測試版。用法：ontime.py [index.html ...]，多個檔、多個車種同時跑。"""
import json,sys,os
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
SRC=Path(__file__).resolve().parents[1];os.environ.setdefault('R3D',str(SRC));sys.path[:0]=[str(SRC/'H'),str(SRC/'test')]
from loopmeet import START
import t as T
DRIVE="""()=>{const G=__g(),F=__fn,step=.1,late=[],err=[],seg=__ev('SEG');G.rain=0;
for(let i=0;i<260000&&!G.done;i++){const n=G.sched[G.k];if(!n)break;
 if(!G.doors){
  const d=n.st.pos-F.soAt(n.st)-G.pos,A=F.la();
  let v=F.limitAt(G.pos,G.T.len,A)/3.6;
  // 逐格讀真正的降速點。舊版每 40 m 取樣，4548 次會在 45 區前多算近 40 m。
  const end=Math.min(A.length,F.seg(G.pos+1600)+1);
  for(let j=F.seg(G.pos)+1;j<end;j++){
    const l=A[j]/3.6;
    if(l<v)v=Math.min(v,Math.sqrt(l*l+1.1*(j*seg-G.pos)));
  }
  v=Math.min(v,G.T.max/3.6)-.7;if(!n.boundary&&d>-3)v=Math.min(v,Math.sqrt(1.24*Math.max(0,d-.2)));if(G.sg?.lim<900)v=Math.min(v,Math.max(0,G.sg.lim/3.6-.5));if(G.lim<900)v=Math.min(v,Math.max(0,G.lim/3.6-.5));
  const e=v-G.v;if(!n.boundary&&d<.25&&d>-3){F.setNotch(-7);if(G.v<1.2)G.v=0}else if(v<.06&&G.v<.4){F.setNotch(-5);G.v=0}else if(e<-.05){F.setNotch(-1);G.v=Math.max(0,v,G.v-.13)}else F.setNotch(G.scMode?(e>.2?Math.ceil(v*.36)*10:0):Math.round(F.NP(G.T)*(e>.6?1:e>.2?.4:0)))}
 const was=G.doors;F.update(step);if(!was&&G.doors&&n.arr!=null){late.push(Math.round(G.clock-n.arr));err.push(Math.abs(n.st.pos-F.soAt(n.st)-G.pos))}}
return{done:G.done,ty:G.T.name,n:late.length,end:late.at(-1),max:Math.max(...late),atp:G.atpN,err:+Math.max(...err).toFixed(2),late}}"""
HILL="""()=>{const G=__g(),F=__fn,P=G.pos,o=[];G.paused=true;G.boot=null;G.shunt=false;window.__flat=.016;
for(const[l,k]of[['r200','frt'],['r200','mil'],['ge','frt'],['e500','frt'],['r180','frt']]){const T=__mf(l,k);G.T=T;G.tr=1;G.rpm=T.DE?T.DE.rmax:650;G.v=8;for(let i=0;i<30000;i++){G.doors=false;G.atp=false;G.scMode=false;G.dir=1;G.notch=F.NP(T);G.neut=false;G.vcbT=0;G.pos=P;F.update(.02)}o.push(l+' '+T.mass+'t '+(G.v*3.6).toFixed(0))}return o}"""
def pick():
    """每種車挑一班停站數偏少的（前 1/4），省時間"""
    B={}
    for r in json.loads((SRC/'H/ref/tt.json').read_text()):
        for q in r[5].split(';'):
            l,a,b=q.split(':')
            if l.removesuffix('~r') in('south','taitung','southlink'):B.setdefault(r[3],[]).append((r[6].count(','),[r[0],l.removesuffix('~r'),'r' if l.endswith('~r') else 'f',a,b,'w']))
    return [(k,[x[1] for x in sorted(v,key=lambda x:x[0])[len(v)//4:]][:4]) for k,v in sorted(B.items())]
def run(a):
    try:return run1(a)
    except Exception as x:return a[0],a[1],a[2][0][0],'沒跑成：'+str(x)[:80],[]
def run1(a):
    h,ty,jobs=a;s=(SRC/'H/site'/h).read_text();q=f'_ot_{ty}_{h}'
    if ty=='坡':s=s.replace("function avgGrade(pos,len){","function avgGrade(pos,len){if(window.__flat)return window.__flat;",1).replace("G.lim=lim;","if(window.__flat)lim=999;G.lim=lim;",1).replace("window.__fn={","window.__mf=(...a)=>makeFreight(...a);window.__fn={",1)
    (SRC/'H/site'/q).write_text(s);T.U=f'http://127.0.0.1:{T.srv.server_port}/{q}';e=''
    try:
        with T.sync_playwright() as p:
            b,pg,er=T.launch(p,640,360);pg.set_default_timeout(100000)
            for j in jobs:
                try:pg.evaluate(START,[*j,True])
                except Exception as x:e=str(x)[:90];continue
                r=pg.evaluate(HILL if ty=='坡' else DRIVE);b.close();return h,ty,j[0],r,er[:2]
            b.close();return h,ty,jobs[0][0],e,er[:2]
    finally:(SRC/'H/site'/q).unlink()
if __name__=='__main__':
    H=sys.argv[1:] or ['index.html'];P=pick();J=[(h,k,v) for k,v in P for h in H]+[(h,'坡',P[0][1]) for h in H]
    failures=[]
    with ProcessPoolExecutor(int(os.environ.get("DRIVE_WORKERS","1"))) as ex:
        for h,ty,no,r,er in ex.map(run,J):
            if er or isinstance(r,str) or (isinstance(r,dict) and not r['done']):
                failures.append((h,ty,no))
            if isinstance(r,dict):r=f"到終點 {r['done']}｜{r['n']} 站｜最晚 {r['max']} 秒｜終點 {r['end']} 秒｜ATP {r['atp']}｜停車誤差 {r['err']} m"
            print(f'{ty:<11}{h:<13}{no:<6}{r} {er or ""}',flush=True)
    if failures:raise SystemExit(f"未完成或有頁面錯誤 {failures}")
