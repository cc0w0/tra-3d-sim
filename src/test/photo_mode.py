"""DBG。實際開 415 次，驗證取景、鍵盤和手機、存圖與行車狀態恢復。"""
from pathlib import Path
from tempfile import TemporaryDirectory
import argparse

from PIL import Image, ImageStat
from loopmeet import START, launch, sync_playwright


def run(output):
    output.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b, pg, errors=launch(p,740,360,is_mobile=True,has_touch=True)
        pg.set_default_timeout(120000)
        try:
            pg.evaluate("window.AudioContext=window.webkitAudioContext=undefined")
            pg.evaluate(START.replace('W3.draw=()=>{};', ''),['415','south','f','屏東','枋寮','w'])
            pg.evaluate("""()=>{document.activeElement.blur();__step(1,16);
              window.state=()=>{const g=__g();return [g.clock,g.pos,g.v,g.notch,g.k,g.score,__ev('EXT')]};
              window.camera=()=>{const c=W3._().cam;return [...c.position.toArray(),c.rotation.x,c.rotation.y,c.fov]};
            }""")
            pg.tap('#bPause');pg.tap('#bPhoto')
            original=pg.evaluate('state()')
            pg.evaluate('__step(1,16)')
            assert pg.evaluate('__g().paused') and pg.is_visible('#photoMode')
            assert not pg.is_visible('#ctrl') and not pg.is_visible('#pause')
            pg.screenshot(path=output/'landscape.jpg')
            base=pg.evaluate('camera()')
            print('取景起點',base,flush=True)
            pg.keyboard.down('w');pg.keyboard.down('e')
            pg.evaluate('__step(1,80)')
            pg.keyboard.up('w');pg.keyboard.up('e')
            moved=pg.evaluate('camera()')
            assert moved[1]>base[1] and moved[0:3:2]!=base[0:3:2]
            pg.mouse.move(390,145);pg.mouse.down();pg.mouse.move(330,166);pg.mouse.up()
            pg.mouse.wheel(0,-240);pg.wait_for_timeout(200)
            pg.evaluate('__step(1,50)')
            rotated=pg.evaluate('camera()')
            assert rotated[3]!=base[3] and rotated[4]!=base[4] and rotated[5]<base[5],rotated
            pg.tap('#photoReset');pg.evaluate('__step(1,16)')
            assert pg.evaluate('camera()')==base
            touch=pg.context.new_cdp_session(pg)
            def send(kind,*points):
                touch.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[
                    dict(id=i+1,x=x,y=y) for i,(x,y) in enumerate(points)]))
            send('touchStart',(320,145),(420,145))
            send('touchMove',(290,145),(450,145))
            send('touchEnd')
            pg.evaluate('__step(1,35)')
            assert pg.evaluate('camera()[5]')<base[5]
            def center(selector):
                r=pg.locator(selector).bounding_box()
                return (r['x']+r['width']/2,r['y']+r['height']/2)
            x,y=center('#photoPad')
            send('touchStart',(x,y-24),center('#photoUp'))
            pg.evaluate('__step(1,70)')
            send('touchEnd')
            m=pg.evaluate('camera()')
            assert m[1]>base[1] and m[0:3:2]!=base[0:3:2],m
            pg.evaluate('__step(1,70)')
            assert pg.evaluate('camera()')==m
            pg.tap('#photoReset')
            pg.tap('#photoLines')
            assert pg.is_visible('#photoGrid')
            with pg.expect_download() as download:
                pg.tap('#photoSave')
            f=output/'photo.jpg'
            download.value.save_as(f)
            with Image.open(f) as im:
                assert im.size==tuple(pg.evaluate("()=>{const g=document.getElementById('gl');return [g.width,g.height]}"))
                assert max(ImageStat.Stat(im).stddev)>10, '空白照片'
                print('存圖',im.size,flush=True)
            pg.tap('#photoHide')
            assert not pg.is_visible('#photoGrid') and not pg.is_visible('#photoExit')
            pg.touchscreen.tap(155,148)
            assert pg.is_visible('#photoExit')
            pg.tap('#photoPreset');pg.evaluate('__step(1,16)')
            assert pg.evaluate('camera()')!=base
            pg.set_viewport_size({'width':360,'height':740})
            pg.wait_for_timeout(250);pg.evaluate('__step(1,16)')
            assert pg.evaluate("document.getElementById('gl').clientHeight===innerHeight")
            pg.screenshot(path=output/'portrait.jpg')
            for w,h in [(320,640),(390,844),(568,268),(844,390)]:
                pg.set_viewport_size({'width':w,'height':h})
                pg.wait_for_timeout(130)
                assert pg.evaluate("""()=>[...document.querySelectorAll('#photoMode button,#photoZoom,#photoPad')].every(e=>{
                   const r=e.getBoundingClientRect();
                   return r.top>=0&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&
                     e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
                })"""),(w,h)
            pg.keyboard.press('.');pg.keyboard.press('z');pg.keyboard.press('1')
            assert pg.evaluate('state()')==original
            pg.tap('#photoExit')
            assert pg.is_visible('#pause') and pg.evaluate('__g().paused')
            pg.tap('#bResume')
            assert not pg.evaluate('__g().paused')
            pg.keyboard.press('F8');pg.keyboard.press('h');pg.keyboard.press('Escape')
            assert not pg.evaluate('__g().paused') and not pg.is_visible('#photoMode')
            assert pg.evaluate('state()')==original
            pg.evaluate('__step(1,40)')
            assert pg.evaluate("__ev('C3.on')") and pg.evaluate('__g().clock')>original[0]
            # 行進中從外部視角進入，切換相機和倍率之後要恢復原外部視角。
            # 每幀先同步場景里程、後更新物理。再走一幀零秒，確保前後都比較同一個里程。
            pg.evaluate("""()=>{const g=__g();g.doors=false;g.atIdx=-1;g.v=15;g.notch=0;
               g.boot=null;g.clock=21*3600;g.wx='rain';g.rain=g.rainBase=.7;
               document.getElementById('bView').click();__step(1,16);__step(1,0)}""")
            running=pg.evaluate('state()')
            prev=pg.evaluate('camera()')
            assert running[-1]==1 and running[2]>0
            pg.keyboard.press('F8');pg.keyboard.press('v');pg.keyboard.press('=')
            pg.evaluate('__step(2,80)')
            assert pg.evaluate('state()')==running
            pg.screenshot(path=output/'rain.jpg')
            pg.keyboard.press('Escape')
            pg.evaluate('__ev("render()")')
            assert pg.evaluate('camera()')==prev
            assert pg.is_visible('#stkShot') and pg.evaluate('state()')==running
            with pg.expect_download() as direct:
                pg.tap('#stkShot')
            assert direct.value.suggested_filename.endswith('.jpg')
            pg.keyboard.press('F8')
            pg.evaluate("document.getElementById('bToMenu').click()")
            assert pg.evaluate("!__g()&&!__ev('PHOTO.current')&&!document.body.classList.contains('photoMode')")
            assert pg.is_visible('#menu')
            print('暫停、移動、旋轉、縮放、隱藏、復原及繼續通過')
            assert not errors,errors[:4]
        finally:
            b.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--shots',type=Path)
    args=parser.parse_args()
    with TemporaryDirectory() as d:
        run(args.shots or Path(d))
