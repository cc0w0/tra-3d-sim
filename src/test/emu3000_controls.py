"""DBG 驗證 EMU3000 手把、TCMS、三合一開關與客室，取樣正反兩向。"""
import argparse
from pathlib import Path
from loopmeet import START, launch, sync_playwright


# 在 3D 場景實體讀取旋轉軸。各段之間省略 WebGL 畫面提交，保留實際把手更新。
AXES = """()=>__ev(`(()=>{
 const screens=W3.cab._scr(),root=screens[0].M.parent;
 for(const name of ['sta30','speed30','rad30','atp','tcms30']){
   const s=screens.find(x=>x.name===name);
   if(!s||s.first)throw Error('未繪製 '+name);
 }
 const dbv=root.getObjectByName('dbv30'),mc=root.getObjectByName('mc30');
 const ren=W3._().ren,render=ren.render,notch=G.notch,zero=G.scOn,eb=G.ebOn;
 const read=n=>{
   setNotch(n);
   for(let i=0;i<24;i++)cab3(844,390,false,{light:1},0);
   if(dbv.rotation.x||dbv.rotation.y||mc.rotation.y||mc.rotation.z)throw Error('轉軸錯誤');
   return [dbv.rotation.z,mc.rotation.x];
 };
 try{
   ren.render=()=>{};G.ebOn=false;
   const [v,off]=read(0),[v2,on]=read(80);
   if(v!==v2||on===off)throw Error('主控制器連動錯誤');
   let prev=v;
   for(const n of [-1,-2,-3,-4,-5,-6,-7,-9]){
     const [a,x]=read(n);
     if(!(a>prev)||x!==off)throw Error('加軔方向或電門連動 '+n);
     prev=a;
   }
   return read(0)[0]===v;
 }finally{ren.render=render;G.ebOn=eb;setNotch(notch,zero)}
})()`)"""


def tap(page, selector):
    r=page.locator(selector).bounding_box()
    assert r,selector
    page.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)


def panel_key(page, name):
    xy=page.evaluate("""id=>{
      const tc=__tcx(), b=tc.B.find(x=>x.id===id),r=tc.cv.getBoundingClientRect();
      if(!b)throw Error('無 TCMS 鍵 '+id);
      return [r.x+r.width*(b.x+b.w/2)/640,r.y+r.height*(b.y+b.h/2)/480]
    }""",name)
    page.touchscreen.tap(*xy)


def check(page, case, shots):
    no=case[0]

    def photo(tag):
        if shots:
            page.screenshot(path=shots/f'{no}-{tag}.jpg',quality=88)

    # 保留真實繪圖，使用正常的車次選單。
    page.evaluate(START.replace('W3.draw=()=>{};',''),[*case,'w',False])
    page.evaluate("document.activeElement.blur();__step(2,16)")
    assert page.evaluate("__ev('cabKey()')==='e3000'&&__g().T.cars===12&&__fn.NB(__g().T)===7")
    assert page.evaluate(AXES)
    page.keyboard.press('s')
    page.keyboard.press('z')
    assert page.evaluate('__g().scOn&&__g().scTgt===0')
    page.keyboard.press('z')
    assert page.evaluate('__g().scTgt===5')
    page.keyboard.press('s')
    tap(page,'#bTC')
    assert page.evaluate("__tcx().on&&__g().tcx.nm===24")
    panel_key(page,'run')
    assert page.evaluate("__g().tcx.pg==='run'")
    photo('run')
    panel_key(page,'iso')
    for is_off in [True,False]:
        for i in range(1,5):
            panel_key(page,f'm2_{i}')
        panel_key(page,'isogo')
        fraction=page.evaluate("__ev('tcxMot()')")
        assert abs(fraction-(20/24 if is_off else 1))<1e-7,fraction
    tap(page,'#bTC')
    assert not page.evaluate('__tcx().on')

    # 在按鈕本身的投影中心觸控，不能直接呼叫緊急緊軔函式代替。
    xy=page.evaluate("""()=>{
      const q=W3.cab.quad('stop30'),r=__ev('cv').getBoundingClientRect();
      return [r.left+r.width*q.reduce((a,p)=>a+p[0],0)/4,r.top+r.height*q.reduce((a,p)=>a+p[1],0)/4]
    }""")
    page.touchscreen.tap(*xy)
    assert page.evaluate('__g().stop30&&__g().notch===-9'),xy
    page.keyboard.press(',')
    assert page.evaluate('__g().notch===-9')
    page.keyboard.press('z')
    page.evaluate('__fn.update(.02)')
    assert page.evaluate('!__g().pwr&&__g().notch===-9&&__g().ebOn')
    page.touchscreen.tap(*xy)
    assert not page.evaluate('__g().stop30')
    page.keyboard.press('s')
    page.evaluate('__step(2,16)')
    photo('cab')
    # 第 3 車兩端應選 A、B，第 7 車應選 B、C，清潔通報貼紙另取圖。
    for car in [3,7]:
        shown=page.evaluate("""car=>{
          const i=__fn.M().k==='S'?car-1:12-car;
          __ext(5+i);W3.nolook();__step(2,16);
          return W3.e9t().X3.active?.parent?.userData.t3;
        }""",car)
        assert shown==car,(no,car,shown)
        page.wait_for_function('window.R3AD?.ready',polling=80,timeout=30000)
        ads=page.evaluate('''()=>{
          const material=R3AD.m(),image=material.map.image,keys=new Set();
          if(!material.visible||image.width!==1440||image.height!==1668)throw Error('車內圖集尺寸或材質錯誤');
          const sources=['A','B','C','s'].map(k=>[k,R3AD.uv(k,.482,.322)]);
          W3.e9t().X3.active.traverse(o=>{
            if(o.material!==material)return;
            const uv=o.geometry.attributes.uv;
            for(let i=0;i<uv.count;i++)for(const [key,[x,y]] of sources){
              if(Math.abs(uv.getX(i)-x)<1e-6&&Math.abs(uv.getY(i)-y)<1e-6)keys.add(key);
            }
          });
          return [...keys].sort()
        }''')
        assert ads==(['A','B','s'] if car==3 else ['B','C','s']),(no,car,ads)
        photo(str(car))
    page.evaluate('__ext(0);__step(2,16)')
    assert page.evaluate('!W3.e9t().X3.active')
    print(no,'七段常用、電門零速與起步、TCMS 隔離、緊急開關與客室切換通過',flush=True)


def run(shots=None):
    if shots:
        shots.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        b,p,err=launch(pw,844,390,is_mobile=True,has_touch=True)
        try:
            p.set_default_timeout(180000)
            p.evaluate("window.AudioContext=window.webkitAudioContext=undefined")
            for job in [['161','south','f','彰化','枋寮'],['168','southlink','r','臺東','枋寮']]:
                check(p,job,shots)
                assert not err,err[:4]
            # 301 次的屏東到站時間含秒。驗證完整中文跑馬燈與中英文單站格式。
            p.evaluate(START,['301','south','f','臺南','枋寮','w',True])
            assert p.evaluate('''()=>__ev(`(()=>{
              const row=TT.find(r=>r[0]==='301'),st='屏東';
              const v=row[6].split(',').find(t=>t.startsWith(st+' ')).split(' ')[1];
              if(v.length!==6)throw Error('案例需含秒數');
              G.dClose=G.clock;
              const q=e8In(),tm='('+v.slice(0,2)+':'+v.slice(2,4)+')';
              const text=w30(e8Info('301'),G.sched[0],[st]);
              return q.wel().includes(st+tm)&&text.includes(st+tm)&&text.includes(EN8(st)+tm);
            })()`)''')
            print('301 次中英文時刻與三張橫式廣告通過')
            assert not err,err[:4]
        finally:
            b.close()


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--shots',type=Path)
    run(cli.parse_args().shots)
