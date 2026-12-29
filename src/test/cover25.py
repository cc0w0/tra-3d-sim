"""DBG 大雨進出高鐵門形橋墩、跨線橋。先淋濕玻璃，再檢查水珠、水膜和雨聲。"""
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
  const samples=reverse?[705620,705569,705507,705420]:[705420,705507,705550,705620];
  return samples.map((s,i)=>{
    G.pos=M.t2p(W3.tOf(s));
    const covered=i===1||i===2;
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
                stops = ['板橋', '樹林'] if d == 'f' else ['樹林', '板橋']
                pg.evaluate(START, ['taitung', d, 'local', *stops, 'day' if d == 'f' else 'night', 'clear'])
                print(d, pg.evaluate(CHECK, d == 'r'), flush=True)
                assert not errors, errors
            finally:
                b.close()
