"""DBG 全線電分相試駕。以自由駕駛逐站開車，收電、惰行和煞車均經遊戲手把。"""
from drive_controls import DRIVE, launch, sync_playwright
from line_review import PASS
import sys

SECTIONS = {
    'north': ('基隆','彰化'), 'sea': ('基隆','彰化'), 'cheng': ('追分','成功'),
    'south': ('彰化','枋寮'), 'southlink': ('枋寮','臺東'),
    'suao': ('蘇澳','南樹林'), 'taitung': ('臺東','南樹林')
}
# 每步 0.1 秒，全線逐站運轉超過 16000 秒。觀察由前弓入區直到後弓出清兩秒。
TEST = """async()=>{
 const g=__g(),T=g.T,ns=__nt(),seen=new Map;
 const front=T.len*Math.min(...T.pantos),rear=T.len*Math.max(...T.pantos);
 const approach=168;
 if(T.id!=='local'||!ns||!T.pantos.length||g.cfg.svc)throw Error('車種或開局不符');
 let p=g.pos,n=0,end=0,gap=false;
 const check=G=>{
   const q=ns[n];
   if(q){
     const on=p>=q.a+front&&p<q.b+rear;
     if(on){
       if(!G.neut||!G.neutralSpan||G.notch>0||G.v<=0)throw Error([q.name,'跨區',G.neut,G.v,G.notch]);
       if(!seen.has(q))seen.set(q,{n:q.name,min:999,dead:false,between:false});
       const a=seen.get(q);a.min=Math.min(a.min,G.v*3.6);
       if(G.pf<1)a.dead=true;
       if(G.pf===1)a.between=true;
       end=G.clock;gap=true;
     }
     if(p>=q.b+rear){
       if(!seen.has(q))throw Error('未經過 '+q.name);
       if(G.clock-end<1.95&&!G.neut)throw Error('提早再投入 '+q.name);
       if(G.clock-end>2.15){
         if(G.neut)throw Error('延遲再投入 '+q.name);
         n++;gap=false;
       }
     }
   }
   p=G.pos;
 };
 const result=await ("""+DRIVE.replace('i<160000','i<420000')+""")([],{
   cruise:()=>118,redBuffer:28,maxIdle:1500,cutBefore:approach,wholeTrain:true,observe:check
 });
 if(!result.done||result.atp||result.neut||result.stops.some(t=>t[2])||gap||n!==ns.length)
   throw Error(JSON.stringify([n,ns.length,result.done,result.atp,result.neut,result.stops.filter(t=>t[2])]));
 for(const info of seen.values())if(!info.dead||!info.between)throw Error('弓狀態不全 '+info.n);
 return [n,result.stops.length,...[...seen.values()].map(x=>[x.n,Math.round(x.min*10)/10])];
}"""


def run(lines):
    with sync_playwright() as pw:
        b,p,errors=launch(pw,700,400)
        p.set_default_timeout(300000)
        p.evaluate("window.AudioContext=window.webkitAudioContext=undefined;W3.draw=()=>{}")
        count=stops=0
        failed=[]
        try:
            for line in lines:
                a,z=SECTIONS[line]
                for dr,start,end in [('f',a,z),('r',z,a)]:
                    try:
                        p.evaluate("()=>{if(__g())document.getElementById('bToMenu').click()}")
                        p.evaluate(PASS,[line,dr,'local',start,end,'day','clear'])
                        n,s,*rows=p.evaluate(TEST)
                        count+=n
                        stops+=s
                        print(line,dr,n,s,sorted(rows,key=lambda r:r[1])[:2],flush=True)
                    except Exception as error:
                        failed.append([line,dr,str(error).splitlines()[0][:300]])
                        print(failed[-1],flush=True)
            assert not errors,errors[:3]
            assert not failed,failed
            print('通過',count,'停靠',stops)
        finally:b.close()


if __name__=='__main__':
    run(sys.argv[1:] or SECTIONS)
