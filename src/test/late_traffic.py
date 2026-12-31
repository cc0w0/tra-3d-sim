"""實際關門後繼續停車，讓追越車追上，再開到終點，檢查顯示的每一列車。"""
from loopmeet import DRIVE, START, launch, sync_playwright

# 每班都從表定出發時刻開始跑，晚點期間照樣更新號誌和其他列車。
# 中洲連續兩班追越，新營、南靖追越同時還要等對向車。
CASES = [
    (['3191','south','f','保安','大湖','w'],450,{'115','131','3736'}),
    (['3158','south','r','隆田','後壁','w'],510,{'164','3171'}),
    (['3277','south','f','嘉義','新營','w'],450,{'179','386'}),
    (['4516','taitung','r','池上','鹿野','w'],420,{'406','4521','408'}),
    (['4540','taitung','r','玉里','池上','u'],420,{'324','21'}),
    (['3191','south','f','保安','大湖','w'],2160,{'115','131'}),
    (['3158','south','r','隆田','後壁','w'],2160,{'164'}),
    (['301','southlink','f','枋寮','大武','w'],420,{'7802'}),
    (['306','southlink','r','大武','枋寮','w'],420,{'7801'}),
]
HOLD = """seconds=>{
  const G=__g(),F=__fn,p=G.pos;
  F.setNotch(-F.NB(G.T));
  for(let i=0;G.doors&&i<4800;i++)F.update(.25);
  if(G.doors||G.shunt)throw Error('未完成發車程序');
  const t=G.clock;
  for(let i=0;i<seconds*4;i++)F.update(.25);
  if(Math.abs(G.pos-p)>1||G.clock-t!==seconds)throw Error('未重現臨時停車');
  return [p,t,G.clock];
}"""

def main():
    with sync_playwright() as pw:
        b,g,err=launch(pw,440,256)
        try:
            for job,delay,expected in CASES:
                g.evaluate(START,[*job,True])
                hold=g.evaluate(HOLD,delay)
                result=g.evaluate(DRIVE)
                assert expected.issubset(result['trains']), (job,expected,result)
                assert not err,(job,err[:3])
                print(job[0],hold,result,flush=True)
        finally:
            b.close()

if __name__=='__main__':
    main()
