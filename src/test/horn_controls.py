"""直接渲染遊戲的 Web Audio。檢查每按一次只有一個起音，連按保留每個起音且不疊加。"""
from loopmeet import launch,sync_playwright,START
PULSE="""async ([kind,mode,interval])=>{
 const A=new OfflineAudioContext(1,96000,48000);
 let tick=.02,count=0;
 const create=A.createOscillator.bind(A);
 A.createOscillator=()=>{count++;return create()};
 Object.defineProperty(A,'currentTime',{get:()=>tick});
 const AU=__ev('AU'),v=window.__g();AU.ctx=A;AU.master=A.createGain();AU.master.connect(A.destination);AU.buf=null;
 __ev('soundOn=true;audioInit=()=>{}');
 const key=kind==='J'?'KeyJ':'KeyH',button=document.getElementById(kind==='J'?'bHornE':'bHorn');
 const kb=(event,r=false)=>window.dispatchEvent(new KeyboardEvent(event,{code:key,repeat:r,bubbles:true,cancelable:true}));
 const pointer=type=>button.dispatchEvent(new PointerEvent('pointer'+type,{pointerId:1,button:0,clientY:135,clientX:100,pointerType:'touch',cancelable:true,bubbles:true}));
 if(mode==='hold'){
    kb('keydown');for(tick=.12;tick<.62;tick+=.10)kb('keydown',true);kb('keyup');
 }else for(let i=0;i<3;i++){
   tick=.02+interval*i;
   if(mode==='keyboard'){kb('keydown');tick+=.035;kb('keyup')}
   if(mode==='touch'){pointer('down');tick+=.035;pointer('up');button.dispatchEvent(new MouseEvent('click',{detail:1,bubbles:true}))}
 }
 const x=(await A.startRendering()).getChannelData(0);
 const rms=(a,b)=>{let s=0;for(let j=Math.round(a*48000);j<b*48000;j++)s+=x[j]*x[j];return +Math.sqrt(s/((b-a)*48000)).toFixed(4)};
 if(mode==='keyboard'&&interval===.12)window.hornSample=Array.from(x.slice(0,68000));
 const pulses=[];let loud=false;
 for(let i=0;i<1950;i+=4){
   const v=rms(i/1000,(i+4)/1000)>.006;
   if(v&&!loud)pulses.push(i);
   loud=v;
 }
 return {kind,mode,count,pulses,rms:[rms(.04,.08),rms(.15,.18),rms(.27,.32),rms(.44,.5),rms(1.74,1.85)]};
}"""

def check_offline(p,save=None):
    for k in 'HJ':
        for mode in ['hold','keyboard','touch']:
            for interval in ([.12] if mode=='hold' else [.12,.055,.015]):
                r=p.evaluate(PULSE,[k,mode,interval])
                assert len(r['pulses'])==(1 if mode=='hold' else 3),r
                # 217 次 H 用低音，空笛滑桿能切兩管。J 為雙音暫用聲。
                # 每管一個主波和兩個微調振盪器。
                pipes=1 if k=='H' and mode!='touch' else 2
                assert r['count']==pipes*3*(1 if mode=='hold' else 3),r
                assert r['rms'][-1]==0,r
                if save and mode=='keyboard' and interval==.12:
                    import wave,array
                    with wave.open(str(save/(k+'.wav')),'wb')as stream:
                        stream.setparams((1,2,48000,0,'NONE','not compressed'))
                        stream.writeframes(array.array('h',[round(max(-1,min(1,x)) * 26000)
                            for x in p.evaluate('hornSample')]).tobytes())
                print(k,mode,interval,r['pulses'],flush=True)

def check_input(p):
    p.evaluate("""()=>{
      window.triggers=[];
      __ev(\x60(()=>{const start=hornVoice;
        hornVoice=(a,l)=>{triggers.push(l||0);return start(a,l)};
        soundOn=true;
      })()\x60);
    }""")
    for key,button in [('h','bHorn'),('j','bHornE')]:
        p.evaluate('triggers.length=0')
        for _ in range(4):p.keyboard.down(key)
        p.keyboard.up(key)
        assert p.evaluate('triggers.length')==1
        for _ in range(3):p.keyboard.press(key)
        assert p.evaluate('triggers.length')==4
        for _ in range(3):p.tap('#'+button)
        assert p.evaluate('triggers.length')==7,p.evaluate('triggers')
    rect=p.locator('#bHorn').bounding_box()
    x,y=rect['x']+rect['width']/2,rect['y']+rect['height']/2
    p.mouse.move(x,y);p.mouse.down()
    for delta,v in [(-47,1),(0,0),(47,-1)]:
        p.mouse.move(x,y+delta)
        assert p.evaluate("__ev('HN.z')")==v
    p.mouse.up()
    p.mouse.move(x,y);p.mouse.down()
    p.evaluate('window.dispatchEvent(new Event("blur"))')
    assert p.evaluate("""__ev("!HN.v&&!HN.last&&HN.el.style.display==='none'")""")
    p.mouse.up()
    p.wait_for_function("__ev('HN.active.size===0')",polling=25,timeout=4000)
    print('觸控、放開重按、鍵盤長按、高低音、失焦停止與回收通過')

if __name__=='__main__':
    import sys
    from pathlib import Path
    with sync_playwright() as pw:
        b,p,e=launch(pw,844,390,is_mobile=True,has_touch=True)
        try:
            p.evaluate(START,['217','taitung','f','花蓮','樹林','w',False])
            check_input(p)
            check_offline(p,Path(sys.argv[1]) if len(sys.argv)>1 else None)
            assert not e,e[:4]
        finally:b.close()
