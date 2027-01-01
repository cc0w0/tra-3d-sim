"""檢驗實際選單、班次及續開存檔，確認只選音色，車型參數沒有跟著變。"""
import argparse
from pathlib import Path
from loopmeet import launch,sync_playwright


CHOICES="""()=>{
 const el=id=>document.getElementById(id);
 return [el('selTrain').value,el('hornRow500').hidden,el('hornRowGE').hidden,
         __ev('chooseHorn()'),el('nMain').scrollWidth<=el('nMain').clientWidth+1];
}"""

MAP="""()=>__ev(`(()=>{
 const expected={semi:'emu900',local:'emu800',express:'emu3000',taroko:'temu1000',
   puyuma:'temu2000',pp:'e1000',pp500:'e500',dr3100:'dr3100',dr1000:'dr1000',
   chukuang:'e500',chukuangge:'e400',lanpi:'r100',emu500:'emu500_unmod',
   emu500s:'emu500_unmod',emu600:'emu600',emu600s:'emu600',emu700:'emu700'};
 let count=0;
 for(const [name,T] of Object.entries(TRAINS)){
  if(T.freight)continue;
  const id=hornModel(T,{});
  if(!HORN_BANK[id]||id!==expected[name])throw Error([name,id]);
  count++;
 }
 for(const loco of Object.keys(FLOCO))for(const kind of Object.keys(FKIND)){
   const id=hornModel(makeFreight(loco,kind),{floco:loco});
   if(!HORN_BANK[id]||id!==(loco==='ge'?'e400':loco))throw Error([loco,kind,id]);
   count++;
 }
 return count;
})()`)"""


def run(shots=None):
    with sync_playwright() as pw:
        b,p,errors=launch(pw,844,390,is_mobile=True,has_touch=True)
        p.set_default_timeout(30000)
        try:
            assert p.evaluate(MAP)>=47
            p.evaluate('W3.draw=()=>{}')
            # 透過真正的車次搜尋和換車選單，包含 GE 牽引莒光及貨運。
            p.fill('#svcQ','217')
            p.tap('#svcGo')
            assert p.evaluate(CHOICES)==['taroko',True,True,'',True]
            for model,variant in [('emu500','emu500_unmod'),('emu500s','emu500_retrofit'),
                                  ('chukuangge','e400'),('chukuang','e200'),('freight','e300')]:
                if p.evaluate('!!__g()'):
                    p.evaluate("document.getElementById('bToMenu').click()")
                    if model=='freight':
                        p.tap('[data-m="free"]')
                        p.tap('#nLines [data-l="south"][data-d="f"]')
                        p.tap('#nCars [data-t="freight"]')
                    else:
                        p.fill('#svcQ','217')
                        p.tap('#svcGo')
                if model!='freight':p.select_option('#selTrain',model)
                five=model.startswith('emu500')
                if model in ['chukuang','freight']:
                    p.select_option('#selLoco' if model=='chukuang' else '#selFLoco','ge')
                sel='#selHorn500' if five else '#selHornGE'
                if model in ['emu500','chukuangge']:
                    assert p.input_value(sel)==variant
                p.select_option(sel,variant)
                for width,height in [(320,640),(568,280),(844,390),(1366,768)]:
                    p.set_viewport_size(dict(width=width,height=height))
                    if width==320:
                        p.wait_for_timeout(80)
                        if p.is_visible('#rotNo'):p.tap('#rotNo')
                    p.locator(sel).scroll_into_view_if_needed()
                    assert p.is_visible(sel) and p.evaluate(CHOICES)==[model,not five,five,variant,True],p.evaluate(CHOICES)
                    if shots and width in (320,844) and model in ('emu500s','chukuangge'):
                        p.screenshot(path=str(shots/f'{variant}-{width}.jpg'))
                p.set_viewport_size(dict(width=844,height=390))
                p.tap('#btnStart')
                key,train,gauge,copy=p.evaluate("""()=>__ev(`(()=>{
                    const T=G.T;
                    const id=hornModel(T,G.cfg);
                    rlSave(true);
                    const copy=rlRec()?.sv?.c?.horn;
                    return [id,G.cfg.train,[T.vv,T.brk,T.eb,T.max,T.cars,T.len],copy];
                })()`)""")
                print(model,variant,key,train,gauge,copy,flush=True)
                assert key==variant and train==('chukuangge'if model=='chukuang'else model)
                if five:assert gauge[0]=='siemens'
                assert copy==variant,(key,copy)
                if model=='emu500s':
                    key2=p.evaluate("""()=>__ev(`(()=>{
                      const s=RLG.id;
                      toMenu();
                      const error=rlResume(s);
                      if(error)throw Error(error);
                      return [hornModel(G.T,G.cfg),G.T.cars,G.T.vv];
                    })()`)""")
                    assert key2==[variant,4,'siemens'],key2
            p.evaluate("document.getElementById('bToMenu').click()")
            # 自由駕駛經車種卡片進入，不經過班次的 change 事件。
            p.tap('[data-m="free"]')
            p.tap('#nLines [data-l="south"][data-d="f"]')
            p.tap('#nCars [data-t="emu500"]')
            assert p.is_visible('#selHorn500') and not p.is_visible('#selHornGE')
            p.tap('#nBack')
            p.tap('#nCars [data-t="local"]')
            assert p.evaluate(CHOICES)==['local',True,True,'',True]
            assert not errors,errors[:3]
        finally:b.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--shots',type=Path)
    opts=parser.parse_args()
    if opts.shots:opts.shots.mkdir(parents=True,exist_ok=True)
    run(opts.shots)
