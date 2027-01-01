"""3D Web Audio 實繪。逐型量測音色、觸控選管、緊急汽笛、ATP 提示及清理。"""
import argparse
import base64
from pathlib import Path
import wave

import numpy as np
from loopmeet import START,launch,sync_playwright

RENDER = Path(__file__).with_name('sound_render.js').read_text()
CASES = ['tolerance','info','service','upgrade','stop','signal','reverse']


def rms(x):
    return np.mean(x*x)**.5


def spectrum(x,rate):
    y=np.hanning(len(x))*x
    return abs(np.fft.rfft(y,rate*2))


def strong(p,start,end):
    return np.argmax(p[int(start*2):int(end*2)])/2+start


def render(p,model,kind,rate,folder=None):
    data=p.evaluate("o=>__ev('window.makeTestSound')(o)",dict(model=model,kind=kind,rate=rate))
    raw=base64.b64decode(data['pcm'])
    x=np.frombuffer(raw,'<i2')/32767
    quiet=kind in ('muted','atp-tolerance')
    assert data['peak']<.85 and (data['peak']==0 if quiet else data['peak']>.03),(model,kind,data['peak'])
    assert not np.any(x[-100:]),(model,kind,'尾端未靜音')
    if folder and not quiet:
        with wave.open(str(folder/f'{model}-{kind}.wav'),'wb') as f:
            f.setparams((1,2,rate,0,'NONE','not compressed'))
            f.writeframes(raw)
    return x


def tone(x,rate,t,d=.1):
    q=x[round(t*rate):round((t+d)*rate)]
    if rms(q)<.0003:
        return 0
    p=spectrum(q,rate)
    return np.argmax(p)/2


def test_atp(p,rate,folder):
    expect={
        'info':[(.065,0),(.235,940),(.432,940),(.82,0),(1.82,0)],
        'service':[(.026,0),(.27,524),(.62,786),(1.01,524),(1.34,786),(1.74,0),(2.13,0)],
        'upgrade':[(.15,524),(.55,524),(.78,786),(1.02,524),(1.70,786),(2.4,524),(2.68,0)],
        'stop':[(.15,524),(.33,786),(.75,0),(1.38,0)],
        'signal':[(.15,524),(.51,786),(.91,524),(1.22,786),(2.12,0)],
        'reverse':[(.16,524),(.34,786),(.8,786),(1.23,0)]
    }
    for name in CASES:
        x=render(p,'dmi','atp-'+name,rate,folder)
        for t,hz in expect.get(name,[]):
            assert abs(tone(x,rate,t)-hz)<2,(rate,name,t,hz,tone(x,rate,t))
    print(rate,'ATP',len(CASES),'組通過')


def test_horns(p,rate,folder):
    bank=p.evaluate('__ev("HORN_BANK")')
    assert len(bank)==22
    layers=0
    for model,v in bank.items():
        peaks=[]
        for kind in ['air','lo','hi','el']:
            if kind!='air' and kind not in v:
                continue
            x=render(p,model,kind,rate,folder)
            # 避開按下的音高過渡及放開時的泄氣。
            middle=x[round(.25*rate):round(.65*rate)]
            assert .018<rms(middle)<.17,(model,kind,rms(middle))
            pwr=spectrum(middle,rate)
            h=np.argmax(pwr)/2
            peaks.append((kind,h))
            if kind=='air':
                assert not np.any(x[round(1.04*rate):])
                main={'low':'lo','high':'hi','dual':None}[v['main']]
                if not main:
                    for side in ['hi','lo']:
                        layer=v[side]
                        f=layer['hz']*(1+np.argmax([a[0]for a in layer['partials']]))
                        assert pwr[round(f*2)-18:round(f*2)+19].max()>.06*pwr.max(),(model,side)
                    continue
                voice=v[main]
            else:voice=v[kind]
            target=voice['hz']*(1+np.argmax([a[0] for a in voice['partials']]))
            assert abs(strong(pwr,target-9,target+9)-target)<6,(model,kind,target,h)
            assert pwr[round(target*2)-18:round(target*2)+19].max()>.81*pwr.max(),(model,kind,target,h)
            if kind=='el':
                assert not np.any(x[round(.79*rate):])
            if kind!='air':layers+=1
        print(model,' '.join(f'{k} {v:g}' for k,v in peaks),flush=True)
    assert layers==sum(k in voice for voice in bank.values() for k in ['lo','hi','el'])
    print(rate,'獨立單管或電笛',layers)
    x=render(p,'emu3000','emergency-only',rate,folder)
    high=bank['emu3000']['hi']
    center=high['hz']*(1+np.argmax([a[0] for a in high['partials']]))
    assert abs(tone(x,rate,.25,.3)-center)<6 and rms(x[2*rate:round(2.89*rate)])>.025
    assert not np.any(x[round(3.04*rate):])
    x=render(p,'emu3000','emergency',rate,folder)
    assert rms(x[2*rate:round(2.89*rate)])>.025 and not np.any(x[round(3.04*rate):])
    x=render(p,'emu900','slide',rate,folder)
    for t,peak,other in [(.38,660,370),(.74,370,660)]:
        y=spectrum(x[round(t*rate):round((t+.16)*rate)],rate)
        assert y[int(peak*2)]>12*y[int(other*2)],(t,peak,'高低音未分離')
    render(p,'emu800','muted',rate,folder)
    assert p.evaluate('__ev("HN.active.size===0&&HN.waves.size===0")')


def main():
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument('--out',type=Path)
    args.add_argument('--rates',nargs='+',type=int,default=[48000,44100])
    cfg=args.parse_args()
    if cfg.out:
        cfg.out.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        b,p,e=launch(pw,844,390,is_mobile=True,has_touch=True)
        try:
            p.evaluate('window.AudioContext=window.webkitAudioContext=undefined')
            p.evaluate(START,['217','taitung','f','花蓮','樹林','w',True])
            p.evaluate('src=>{__ev("window.makeTestSound=("+src+")");}',RENDER)
            for i,rate in enumerate(cfg.rates):
                out=cfg.out if not i else None
                test_atp(p,rate,out)
                test_horns(p,rate,out)
                assert not e,e[:3]
        finally:b.close()


if __name__=='__main__':
    main()
