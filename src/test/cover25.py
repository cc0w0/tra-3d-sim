"""DBG 雨天行經橋梁、跨站站房、平交道及高鐵門形橋墩的水珠、水膜和雨聲。"""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'H'))
from t import START, launch, sync_playwright

CHECK = """async reverse=>{
  const G=__g(),M=__fn.M(),sound=document.getElementById('chkSound');
  sound.checked=true;sound.dispatchEvent(new Event('change'));
  if(!__AU().ctx)__audInit();
  await __AU().ctx.resume();
  G.rainBase=1;G.wipMode=0;G.v=0;G.paused=false;
  // 每次進入全遮蔽區前，先在相鄰的露天區讓玻璃淋濕。
  const samples=[[501620,501566],[503262,503174],[521080,520997],[523225,523127],
    [540809,540726],[541001,540930],[557106,557318],[574723,574847],
    [578900,578974],[579302,579400],[580164,580031],
    [659867,660812,660824,660896],[706160],
    reverse?[705620,705569,705507,705420]:[705420,705507,705550,705620]];
  const open=new Set([659867,660812,660824,706160,705420,705620,...samples.map(a=>a[0])]);
  return samples.flat().map(s=>{
    G.pos=M.t2p(W3.tOf(s));
    const covered=!open.has(s);
    for(let j=0;j<(covered?1:35);j++)__wx(.04);
    __aud();
    const drops=__drops(),film=__gf(),rain=__AU().x3.gl,mask=__cov();
    const result={s,mask,drops,film,rain};
    if(covered?(!mask.every(Boolean)||drops||film||rain!==0):
               (mask.some(Boolean)||!drops||!(film>0)||!(rain>0)))
      throw Error(JSON.stringify(result));
    return result;
  });
}"""

if __name__ == '__main__':
    with sync_playwright() as pw:
        for d in ('f', 'r'):
            b, pg, errors = launch(pw, 844, 390, is_mobile=True, has_touch=True)
            try:
                pg.evaluate('W3.draw=()=>{}')
                stops = ['花蓮', '樹林'] if d == 'f' else ['樹林', '花蓮']
                pg.evaluate(START, ['taitung', d, 'local', *stops, 'day' if d == 'f' else 'night', 'clear'])
                print(d, pg.evaluate(CHECK, d == 'r'), flush=True)
                assert not errors, errors
            finally:
                b.close()
