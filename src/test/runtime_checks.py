"""手機橫式 DBG。驗證編組、鍵盤、通過時間、限速還原、切到背景和繪圖資源遺失。"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'H'))
from t import START, launch, sync_playwright
from loopmeet import START as SERVICE

TCMS = """()=>{
 const g=__g(),tc=document.getElementById('tcms');
 document.getElementById('bTC').click();
 for(const tab of ['door','brake','trac','main']){
   tc.querySelector('[data-t="'+tab+'"]').click();__step(2,25);
   if(tab==='door'&&[...tc.querySelectorAll('.car')].filter(e=>e.textContent.includes('機車')).length!==2)
     throw Error('重聯機車辨識錯誤');
   if(tc.querySelectorAll('.car').length!==6||/NaN|undefined/.test(tc.innerText))throw Error(tab+' 顯示錯誤');
 }
 g.mr=3.2;g.paused=true;__step(3,100);
 if(!tc.innerText.includes('3.2 kg/cm²'))throw Error('MR 未跟隨總風缸');
 for(const arr of ['ar','bc','bp','ref','st'])if(g.air[arr].length!==6)throw Error('編組 '+arr);
 g.paused=false;
 const count=g.notch=0;
 for(const [code,key] of [['KeyF','ctrlKey'],['Digit1','altKey'],['KeyR','metaKey']]){
   const e=new KeyboardEvent('keydown',{code,[key]:true,bubbles:true,cancelable:true});
   window.dispatchEvent(e);
   if(e.defaultPrevented||g.notch!==count||g.dir!==1)throw Error('誤吃系統鍵 '+code);
 }
 document.getElementById('bTC').click();
 return [g.cfg.train,g.air.n,g.T.cars]
}"""

def run():
    with sync_playwright() as pw:
        b,g,errors=launch(pw,844,390,is_mobile=True,has_touch=True)
        g.set_default_timeout(90000)
        g.evaluate("window.oldDraw=W3.draw;W3.draw=()=>{}")
        for no,d,fr,to in [('5899','f','枋寮','臺東'),('5898','r','臺東','枋寮')]:
            g.evaluate(SERVICE,[no,'southlink',d,fr,to,'w'])
            a=g.evaluate(TCMS)
            assert a==['lanpi',6,6],a
            print(no,a)
        g.evaluate("document.getElementById('bToMenu').click()")
        for n in ['217','999999']:
            g.evaluate("""n=>{const q=document.getElementById('svcQ');q.value=n;
             q.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',bubbles:true,cancelable:true}))}""",n)
            assert g.evaluate('!__g()'),n
        g.evaluate(SERVICE,['217','taitung','f','花蓮','樹林','w'])
        a=g.evaluate("""()=>{const g=__g();return [g.sched.some(e=>e.st.n==='八堵'),g.passes.some(e=>e.st.n==='八堵')]}""")
        assert a==[False,True],a
        print('217 八堵',a)
        g.evaluate("document.getElementById('bToMenu').click()")
        assert g.evaluate("W3._().SIDX.size===0")
        g.evaluate(START,['south','f','local','彰化','潮州','day','clear'])
        times=g.evaluate("""()=>{const t=()=>__g().sched.map(e=>[e.arr,e.dep]);
            const a=t();document.getElementById('bRestart').click();return [a,t()]}""")
        assert times[0]==times[1], '重開時刻不同'
        g.evaluate("document.getElementById('bToMenu').click()")
        g.evaluate(START,['southlink','f','lanpi','枋寮','臺東','day','clear'])
        assert g.evaluate(TCMS)==['lanpi',6,6]
        g.evaluate("""()=>{const g=__g(),A=__AU(),a=A.ctx;A.ctx=null;g.sndQ=['crash'];__step(1,16);A.ctx=a}""")
        assert not errors, errors[:3]
        print('自由運轉、重新開始、無音效裝置及鍵盤通過')
        b.close()

def context():
    with sync_playwright() as pw:
        b,g,er=launch(pw,812,375,is_mobile=True,has_touch=True)
        g.set_default_timeout(90000)
        # 只移除該測試頁面上的網頁 API，模擬舊瀏覽器。
        g.add_init_script('delete CanvasRenderingContext2D.prototype.roundRect')
        g.reload()
        g.wait_for_function("!!(window.W3?.ok&&window.__raf)",polling=100)
        g.evaluate("window.paint=W3.draw;W3.draw=()=>{}")
        g.evaluate(START,['southlink','f','lanpi','枋寮','臺東','day','clear'])
        g.evaluate("W3.draw=paint;__step(1,16);W3.draw=()=>{}")
        assert g.evaluate("!!W3._().ren.getContext().getExtension('WEBGL_lose_context')")
        g.evaluate("""()=>{
          const gl=W3._().ren.getContext();
          window.loss=gl.getExtension('WEBGL_lose_context');
          loss.loseContext()
        }""")
        g.wait_for_function("__g().paused",polling=50)
        a=g.evaluate("""()=>{const t=__g().clock;__step(20,100);
           const r=JSON.parse(localStorage.getItem('r3d_runs')).runs[0];
           return [__g().clock===t,r.sv.c.train,r.sv.a,r.sv.b,document.getElementById('w3l').innerText]}""")
        assert a[:4]==[True,'lanpi','枋寮','臺東'] and '已儲存' in a[4],a
        print('中斷',a)
        with g.expect_navigation(timeout=45000):
            g.evaluate("loss.restoreContext()")
        g.wait_for_function("!!(window.W3?.ok&&window.__raf)",polling=100)
        g.evaluate("W3.draw=()=>{};document.getElementById('nCon').click()")
        g.wait_for_function("!!__g()",polling=50)
        a=g.evaluate("""async()=>{for(let i=0;i<2000;i++){__step(1,16);
        if(document.getElementById('w3l').style.display==='none')return [__g().cfg.train,__g().air.n];
        if(i%4===0)await new Promise(r=>setTimeout(r,4))}throw Error('恢復逾時')}""")
        assert a==['lanpi',6],a
        print('重新載入後接著開',a)
        assert not er,er[:4]
        b.close()

if __name__=='__main__':
    if '--context' not in sys.argv:run()
    if '--basic' not in sys.argv:context()
