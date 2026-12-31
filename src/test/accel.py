import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
"""每種車從停止全力加速，量到 60／80／100／109／130 km/h 的秒數，跟使用者的表（H/ref/perf.json）比。
用遊戲本身的 update()，平地、乾軌、位置固定。只對 DBG 測試版。用法：accel.py [index.html ...]，多個檔同時跑。"""
import sys,json;sys.path.insert(0,R3D+'/H')
from concurrent.futures import ProcessPoolExecutor
V=[60,80,100,109,130];J=json.load(open(R3D+'/H/ref/perf.json',encoding='utf8'))
# 表上牽引噸數假設不含機車，跟 perf.json 一樣
CASE=[(k,g,c['秒'],c.get('噸')) for k,c in J['車種'].items() for g in c['遊戲']]+[('E500牽引1250噸','chukuang',J['只留資料']['E500牽引1250噸']['秒'],1346)]
JS="""([C,V])=>{const G=__g(),TR=__TR(),F=__fn,P=G.pos,out=[];window.__flat=1;G.paused=true;G.shunt=false;G.boot=null;
for(const[k,g,s,m]of C){let T=g[0]=='貨'?__mf('r200','mil'):TR[g];if(m)T=Object.assign({},T,{mass:m});T=Object.assign({},T,{max:Math.max(T.max,s[4]?130:110)});
 G.T=T;G.cfg.manGear=false;G.gear='conv';G.gearReq=false;G.helper=false;G.tr=0;G.rpm=T.DE?T.DE.idle:650;G.notch=0;
 const st=()=>{G.doors=false;G.atp=false;G.scMode=false;G.dir=1;G.neut=false;G.vcbT=0;G.rain=0;G.pos=P;G.grade=0;F.update(.02)};
 for(let i=0;i<4000;i++){G.v=0;st()}
 const t=V.map(()=>null);G.v=0;G.notch=F.NP(T); // 各車型的滿開位置
 const top=Math.max(...V.filter((v,i)=>s[i]));
 for(let i=1;i<20000;i++){const a=G.v*3.6;st();const b=G.v*3.6;V.forEach((v,j)=>{if(s[j]&&t[j]==null&&b>=v-1e-6)t[j]=+((i-(b-v)/Math.max(1e-9,b-a))*.02).toFixed(1)});if(b>=top-1e-6)break}
 out.push([k,g,t])}return out}"""
def run(h):
    import t as T
    s=open(R3D+'/H/site/'+h,encoding='utf8').read();q='_flat_'+h
    for a,b in(("function avgGrade(pos,len){","function avgGrade(pos,len){if(window.__flat)return 0;"),("G.lim=lim;","if(window.__flat)lim=999;G.lim=lim;"),("window.__fn={","window.__mf=(...a)=>makeFreight(...a);window.__fn={")):
        assert s.count(a)==1,a;s=s.replace(a,b)
    open(R3D+'/H/site/'+q,'w',encoding='utf8').write(s);T.U=f'http://127.0.0.1:{T.srv.server_port}/{q}'
    try:
        with T.sync_playwright() as p:
            b,pg,er=T.launch(p,320,180);pg.evaluate(T.START,['south','f','chukuang','彰化','高雄','day','clear']);r=pg.evaluate(JS,[CASE,V]);b.close()
    finally:_o.remove(R3D+'/H/site/'+q)
    return h,r,er
if __name__=='__main__':
    H=sys.argv[1:] or ['index.html'];f=lambda a:'/'.join('－' if x is None else f'{x:g}' for x in a);bad=0
    with ProcessPoolExecutor(len(H)) as ex:R=list(ex.map(run,H))
    # 12/31 選擇保留 #13 的 EMU3000 馬達曲線。另列原表差距，與該版獨立量測值比對。
    reference30=[19.3,27.2,39.8,47.9,76.0]
    print('車種｜表上｜'+'｜'.join(H))
    for i,(k,g,s,m) in enumerate(CASE):
        print(k,g,'｜',f(s),'｜',' ｜ '.join(f(r[1][i][2]) for r in R))
        observed=R[-1][1][i][2]
        d=[abs(a-b) for a,b in zip(observed,s) if b and a is not None]
        assert len(d)==sum(v is not None for v in s),(k,g,'未到目標速度',observed)
        if g=='express':
            assert max(abs(x-y) for x,y in zip(observed,reference30))<.11,(k,observed,reference30)
            print(f'EMU3000 與原表最大差 {max(d):.1f} 秒，與 #13 馬達曲線相符')
        else:
            bad+=max(d)>max(1,.02*max(x for x in s if x))
    print('其他車種差超過 1 秒（或 2%）：',bad,'｜網頁錯誤：',[r[2][:2] for r in R])
    assert not bad and not any(r[2] for r in R)
