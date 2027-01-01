"""離線正式版。單一分頁開不同車種，在大雨中切換駕駛室和車外再回到選單。"""
import argparse
import json
import os
import time

from release_soak import INIT, MEM, ROOT, sync_playwright


# 藍、黃頭的車體貼圖和幾何分開快取，兩種都要進入第一輪暖機。
CARS = [
    ('express', True, ''), ('semi', False, ''), ('pp', True, ''),
    ('chukuangge', False, ''), ('taroko', True, ''), ('puyuma', False, ''),
    ('emu500', True, ''), ('emu600', False, ''), ('emu700', True, ''),
    ('local', False, 'a'), ('local', False, 'b'),
]

MONITOR = INIT + """;(()=>{
 const s=window.soak,start=AudioBufferSourceNode.prototype.start;
 s.audio=[];s.cabs=0;s.outdoors=0;
 AudioBufferSourceNode.prototype.start=function(...args){
   if(this.loop&&this.buffer?.duration>8&&this.buffer.duration<11){
     s.audio.push([this.buffer.sampleRate,this.buffer.length,this.buffer.numberOfChannels]);
   }
   return start.apply(this,args);
 };
})();"""

START = """async ([kind,east,variant])=>{
 const $=id=>document.getElementById(id),s=soak;
 const change=(id,v)=>{
   const el=$(id);el.value=v;
   if(el.value!==v)throw Error('無選項 '+id+' '+v);
   el.dispatchEvent(new Event('change'));
 };
 const station=(id,n)=>{
   const q=[...$(id).options].find(x=>x.textContent.split('　',1)[0]===n);
   if(!q)throw Error('缺站 '+n);
   change(id,q.value);
 };
 s.paint??=W3.draw.bind(W3);
 s.view=null;W3.draw=o=>{s.view=o};
 change('selLine',east?'taitung':'south');change('selDir','f');
 change('selSvc','');change('selTrain',kind);
 if(variant)change('selE8',variant);
 station('selFrom',east?'花蓮':'彰化');station('selTo',east?'樹林':'枋寮');
 change('selWx','heavy');change('selTod',east?'day':'night');
 for(const id of ['chkObs','chkDepot','chkThru'])$(id).checked=false;
 $('btnStart').click();
 const until=performance.now()+90000;
 for(let i=0;performance.now()<until;i++){
   s.step();
   if(s.view&&!$('w3l').offsetWidth&&!$('menu').offsetWidth)return $('selTrain').value;
   if(i%4===0)await new Promise(r=>setTimeout(r,5));
 }
 throw Error('開車逾時 '+kind);
}"""
DRIVE = """async ()=> {
 const $=id=>document.getElementById(id),s=soak;
 const ren=s.renderer.deref(),gl=ren.getContext();
 const record=o=>{s.view=o;return s.paint(o)};
 W3.draw=record;
 document.activeElement.blur();
 // 新行程保留上次視角。用遊戲按鈕回到車頭，再開始下一輪。
 for(let i=0;i<20&&$('bView').textContent!=='視角';i++)$('bView').click();
 s.step();
 if(!s.view.cabGlass)throw Error('未回駕駛室 '+[s.view.ext,s.view.self?.key,$('bView').textContent]);
 if($('bWip').textContent!=='雨刷 關')throw Error('新行程雨刷未歸位');
 for(let i=0;i<3;i++)$('bWip').click();
 let max=0,cov=0,rain=0,wet=0;
 for(let i=0;i<49;i++){
   s.step();s.cabs++;
   max=Math.max(max,s.view.wipe);rain=Math.max(rain,s.view.rain);
   cov=Math.max(cov,s.view.cov);wet=Math.max(wet,s.view.drops.length);
   if(i%4===0)await new Promise(r=>setTimeout(r,1));
 }
 if(max<.96||rain<=0||!s.view.cabGlass)throw Error('未正常往返 '+[max,rain,s.view.cabGlass]);
 $('bView').click();
 for(let i=0;i<13;i++){s.step();s.outdoors++}
 if(s.view.ext!==1||!s.view.self)throw Error('車外 '+s.view.ext);
 const model=s.view.self.key;
 $('bWip').click();
 for(let i=0;i<41;i++){s.step();s.outdoors++}
 if(s.view.wipe!==0||$('bWip').textContent!=='雨刷 關')throw Error('車外未收回');
 if(gl.getError()||gl.isContextLost()||s.lost)throw Error('WebGL');
 $('bToMenu').click();
 if(!$('menu').offsetWidth)throw Error('未回選單');
 s.view=null;s.step();
 return {model,rain,wet,cov,peak:max,audio:s.audio,lost:s.lost,cabs:s.cabs,outdoors:s.outdoors};
}"""


def run(browser, seconds):
    page=browser.new_page(viewport={'width':640,'height':360},is_mobile=True,
                          has_touch=True,device_scale_factor=1,offline=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)[:300]))
    page.set_default_timeout(150000)
    page.add_init_script(MONITOR)
    page.goto((ROOT/'index.html').as_uri())
    page.wait_for_function("window.W3?.ok&&document.getElementById('selTo').options.length",polling=100)
    page.evaluate("""()=>{
      W3.qm('max');
      const rt=document.querySelector('#menu .vRT');
      rt.value='cinema';rt.dispatchEvent(new Event('change'));
      const sound=document.getElementById('chkSound');
      if(!sound.checked)sound.click();
    }""")
    cdp=page.context.new_cdp_session(page)
    start=time.monotonic()
    rows=[]
    while True:
        job=CARS[len(rows)%len(CARS)]
        assert page.evaluate(START,job)==job[0]
        r=page.evaluate(DRIVE)
        assert not errors,errors[:3]
        if job[2]:
            assert r['model']==('emu800b' if job[2]=='b' else 'emu800'),r
        cdp.send('HeapProfiler.collectGarbage')
        r.update(page.evaluate(MEM))
        r.update(cdp.send('Memory.getDOMCounters'))
        heap=cdp.send('Runtime.getHeapUsage')
        r.update(seconds=round(time.monotonic()-start,2),heap=round(heap['usedSize']/1048576,2),
                 backing=round(heap['backingStorageSize']/1048576,3))
        rows.append(r)
        print(json.dumps(r),flush=True)
        assert len(r['audio'])<=2 and not r['lost']
        # 分段編組的停車點不同。完全停在棚下時玻璃應保持乾燥。
        assert (r['wet']==0)==(r['cov']==1),r
        if r['seconds']>=seconds and (seconds<420 or len(rows)>=3*len(CARS)):
            break
    if seconds>=420:
        assert len(rows[-1]['audio'])==2 and any(r['wet'] for r in rows)
        for i,job in enumerate(CARS):
            _,*revisits=rows[i::len(CARS)]
            # 第一輪逐款載入模型。比較第二輪起同款車的採樣，包含著色器引用數。
            for r in revisits[1:]:
                for k,d in [('geometries',4),('textures',3),('programs',4),('canvasMiB',1),
                            ('backing',1),('jsEventListeners',1)]:
                    assert r[k]<=revisits[0][k]+d,(job,k,revisits[0][k],r[k])
    last=rows[-1]
    print('行程',len(rows),'駕駛室',last['cabs'],'車外',last['outdoors'],'秒',last['seconds'])


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--seconds',type=int,default=420)
    args=cli.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(
            executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),
            args=['--mute-audio','--autoplay-policy=no-user-gesture-required','--ignore-gpu-blocklist'])
        try:
            run(browser,args.seconds)
        finally:
            browser.close()
