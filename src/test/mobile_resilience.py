"""DBG 手機橫式，故障注入及觸控。用 Chromium 模擬，不代表 iPhone 實機結果。"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'H'))
from t import START, launch, sync_playwright

LEVER="""()=>{
 const h=window.visualViewport.height,el=document.getElementById('lever'),r=el.getBoundingClientRect();
 const rows=[...el.children].map(d=>[d.dataset.n,d.getBoundingClientRect().top,d.getBoundingClientRect().bottom]);
 const y=rows.find(q=>q[0]==='-9');
 if(!y||y[1]<0||rows.some(([_,a,b])=>a<r.top||b>h||b>r.bottom+.5||b-a<5))throw Error('控制桿裁切 '+JSON.stringify([h,rows]));
 return [rows.length,r.x+r.width/2,(y[1]+y[2])/2,r.top,r.bottom]
}"""

def test():
    with sync_playwright() as p:
        b,g,err=launch(p,844,390,is_mobile=True,has_touch=True,device_scale_factor=2)
        g.set_default_timeout(120000)
        g.evaluate('window.paint=W3.draw;W3.draw=()=>{}')
        for train in ('local','dr3100','lanpi'):
            if g.evaluate('!!__g()'):g.evaluate("document.getElementById('bToMenu').click()")
            g.evaluate(START,['taitung','f',train,'花蓮','樹林','day','clear'])
            g.evaluate('__step(1,16)')
            for w,h in [(844,390),(812,325),(667,292),(568,268)]:
                g.set_viewport_size({'width':w,'height':h})
                g.wait_for_function('h=>Math.abs(parseFloat(document.getElementById("ctrl").style.getPropertyValue("--panel-height"))-h)<1',arg=h,polling=50,timeout=6000)
                n,x,y,t,d=g.evaluate(LEVER)
                g.touchscreen.tap(x,y)
                assert g.evaluate('__g().notch')==-9,(w,h,n,x,y,t,d)
                print('緊急',train,w,h,n,round(t,1),round(d,1))
            # 版面高度不變，模擬瀏覽器工具列露出後只剩 306 px。
            g.set_viewport_size({'width':844,'height':390})
            g.evaluate("""()=>{Object.defineProperty(visualViewport,'height',{configurable:true,get:()=>306});
             visualViewport.dispatchEvent(new Event('resize'))}""")
            g.wait_for_timeout(120)
            g.evaluate(LEVER)
            g.evaluate("delete visualViewport.height;visualViewport.dispatchEvent(new Event('resize'))")
        g.evaluate("document.getElementById('bToMenu').click()")
        g.evaluate(START,['taitung','f','local','花蓮','蘇澳新','day','clear'])
        g.evaluate("""()=>{const G=__g();G.paused=false;G.doors=false;
          Object.defineProperty(document,'hidden',{configurable:true,value:true});
          document.dispatchEvent(new Event('visibilitychange'))}""")
        g.wait_for_function("__AU().ctx?.state==='suspended'",polling=80)
        assert g.evaluate('()=>{const a=__g().clock;__step(10,80);return a===__g().clock}')
        g.evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))")
        g.wait_for_function("__AU().ctx?.state==='running'",polling=80)
        print('背景靜音、時間凍結、回前景恢復')
        stats=g.evaluate("""()=>{
          const d=W3._(),real=d.ren.render,before=d.quality();
          try{
            d.ren.render=()=>{};W3.draw=paint;
            for(let i=0;i<160;i++)__step(1,100);
          }finally{W3.draw=()=>{};d.ren.render=real}
          return [before,d.quality()]
        }""")
        print('慢速畫質',stats)
        assert stats[0]>stats[1]
        path='**/t/224.js*'
        g.route(path,lambda route:route.fulfill(status=404))
        g.evaluate("""()=>{const G=__g();G.paused=true;
          G.pos=__fn.M().t2p(538460);
          __step(30,32)}""")
        g.wait_for_function("""()=>{__step(2,50);
            return document.getElementById('w3status').textContent.includes('HTTP 404')}""",polling=100,timeout=25000)
        assert g.is_visible('#w3back')
        print('暫時失敗',g.inner_text('#w3status'))
        g.unroute(path)
        g.wait_for_function("""()=>{__step(3,50);
            return document.getElementById('w3l').style.display==='none'&&W3.ready(538460)}""",polling=80,timeout=60000)
        print('重試後載入成功')
        # 外層欄位齊全，內層損壞要等建模才會報錯。連續兩次壞檔，
        # 第三次成功之後才可以撤掉提示和發車。
        path='**/t/225.js*'
        count=[]
        def broken(route):
            response=route.fetch()
            count.append(1)
            if len(count)>2:
                return route.fulfill(response=response)
            import json
            raw=response.text()
            data=json.loads(raw[raw.index('{'):raw.rindex('}')+1])
            data['fields' if len(count)==1 else 'R']=[None]
            route.fulfill(response=response,body='W3T("225",'+json.dumps(data)+');')
        g.evaluate("""()=>{
            const G=__g();
            G.pos=__fn.M().t2p(551200);__step(6,30)
        }""")
        g.wait_for_function("()=>{__step(2,40);return !W3._().TILES.has(225)}",polling=50)
        injected_at=len(err)
        g.route(path,broken)
        g.evaluate("__g().pos=__fn.M().t2p(540080)")
        g.wait_for_function("""()=>{__step(2,35);
            return W3.tileMessage(540080).includes('建模失敗')}""",polling=50)
        assert g.evaluate("!W3.ready(540080)&&W3._().TILES.get(225)?.state!=='on'")
        g.wait_for_function("""()=>{__step(3,40);
            return W3.ready(540080)&&W3._().TILES.get(225)?.state==='on'&&!W3.tileMessage(540080)}""",
            polling=70,timeout=60000)
        assert len(count)==3,count
        g.unroute(path,broken)
        print('圖磚田地及軌道內層故障，兩次失敗後重新建模成功')
        # pump 捕獲建模錯誤時會 console.warn。只接受上面兩筆故障在預期位置的
        # 堆疊。舊測試比對任意 '404'，連函式行號或伺服器連接埠都會改變結果。
        before=err[:injected_at]
        bad=[v for v in before if not (
            v.startswith('404 ') and '/t/224.js' in v or
            v.startswith('RF ') and '/t/224.js' in v or
            v.startswith('Failed to load resource:') and '404' in v)]
        assert not bad,bad[:4]
        injected=err[injected_at:]
        assert len(injected)==2,injected
        for warning,origin in zip(injected,('buildTile','swPrep')):
            assert warning.startswith('TypeError:') and 'at buildStep (' in warning,warning
            assert warning.splitlines()[1].strip().startswith('at '+origin+' ('),warning
        b.close()

if __name__=='__main__':test()
