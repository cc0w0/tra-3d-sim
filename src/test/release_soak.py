"""正式版長途資源實繪。預設至少 420 秒，--smoke 只驗一次換線。

--rt 以極致光追實繪，--rt cinema 使用電影級，另檢查光追檔位和 WebGL 錯誤。
--xike 改用七堵至汐科的固定觀測點，保留東西部換線與相同的回收檢查。
--horns 在每次換線後按空笛和電笛，檢查每一個有發聲的節點收到 ended。
--nanao 兩線都選大雨，重複載入南澳門架、電車線接縫與地下段。
--arrays 另跑固定十趟，四次在同一里程記錄 V8 的 array 與 code 類別。
快照解析較耗記憶體，只取類別大小，不存整份快照。此模式不替代 420 秒長測。

使用單一分頁和正式版 W3 的圖磚串流、繪圖介面。快速移到各個觀測點，
不改正式版內容。回到相同區段後比較貼圖、幾何及受追蹤的存活畫布。
"""
import argparse
import functools
import http.server
import json
import os
import threading
import time

from release_mobile import Quiet, ROOT, sync_playwright


INIT = """(()=>{
 const stats=window.soak={canvases:[],frames:0,lost:0};
 const create=document.createElement;
 document.createElement=function(tag,...args){
   const e=create.call(this,tag,...args);
   if(tag==='canvas')stats.canvases.push(new WeakRef(e));
   return e;
 };
 // Three.js 的觀測事件會提供實際繪圖器，無須在正式版保留除錯介面。
 window.__THREE_DEVTOOLS__=new EventTarget();
 __THREE_DEVTOOLS__.addEventListener('observe',e=>{
   if(e.detail.isWebGLRenderer)stats.renderer=new WeakRef(e.detail);
 });
 let t=1000,frame;
 requestAnimationFrame=f=>{frame=f;return 1};
 stats.step=()=>{if(frame)frame(t+=24)};
 document.addEventListener('webglcontextlost',()=>stats.lost++,true);
})()"""

START = """async east=>{
 const $=k=>document.getElementById(k);
 const change=(k,v)=>{
   const e=$(k);e.value=v;
   if(e.value!==v)throw Error('無選項 '+k+' '+v);
   e.dispatchEvent(new Event('change'));
 };
 const station=(key,name)=>{
   const o=[...$(key).options].find(x=>x.textContent.split("　",1)[0]===name);
   if(!o)throw Error('無站 '+name);
   change(key,o.value);
 };
 if(!soak.paint){
   soak.paint=W3.draw.bind(W3);
   W3.draw=o=>{soak.view=o};
 }else{
   $('bToMenu').click();
   if(!$('menu').offsetWidth)throw Error('無法回到選單');
 }
 soak.view=null;
 if(east){$('svcQ').value='217';$('svcGo').click()}
 change('selLine',east?'taitung':'south');
 change('selDir','f');
 if(east)change('selSvc','217');
 else{change('selSvc','');change('selTrain','local')}
 station('selFrom',east?'花蓮':'彰化');
 station('selTo',east?'樹林':'枋寮');
 change('selWx',east?'clear':'heavy');
 change('selTod',east?'day':'night');
 for(const id of ['chkObs','chkDepot','chkThru'])$(id).checked=false;
 $('btnStart').click();
 const until=performance.now()+90000;
 for(let i=0;performance.now()<until;i++){
   soak.step();
   if(soak.view&&!$('w3l').offsetWidth&&!$('menu').offsetWidth){
     if(!soak.renderer?.deref())throw Error('未取得正式版繪圖器');
     if(soak.lost)throw Error('繪圖環境中斷');
     return $('selSvc').value;
   }
   if(i%4===0)await new Promise(r=>setTimeout(r,5));
 }
 throw Error('開車逾時 '+$('w3status').innerText);
}"""

DRAW = """async s=>{
 const T=W3.tOf(s),until=performance.now()+70000;
 const ren=soak.renderer.deref(),gl=ren.getContext(),pixel=new Uint8Array(4);
 for(let i=0;performance.now()<until;i++){
   W3.tick(T,40,0,.09);
   if(i>3&&W3.ready(T)&&W3.prog(T)>.999)break;
   if(i%3===0)await new Promise(r=>setTimeout(r,4));
 }
 if(!W3.ready(T)||W3.prog(T)<.999||W3.tileMessage(T))throw Error('載入逾時 '+s+' '+W3.tileMessage(T));
 const o={...soak.view,onc:null,onc2:null,wt:null,ovt:null,obs:[],alarm:[],v:25,dt:.024};
 if(Math.abs(W3.sOf(T)-s)>1)throw Error('里程換算異常 '+s);
 // 雨天還會另外畫水珠。統計整幀，以免只記到最後一道合成。
 const before=ren.info.render.frame,auto=ren.info.autoReset;
 ren.info.autoReset=false;ren.info.reset();
 try{soak.paint(o)}finally{ren.info.autoReset=auto}
 gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
 if(soak.lost||gl.isContextLost()||ren.info.render.frame<=before||ren.info.render.triangles<10000)
   throw Error('未完整繪圖 '+s);
 soak.frames++;
 return {s,frames:soak.frames,triangles:ren.info.render.triangles,draws:ren.info.render.calls};
}"""

MEM = """()=>{
 const ren=soak.renderer.deref(),alive=[];
 let bytes=0;
 for(const ref of soak.canvases){
   const c=ref.deref();
   if(c){bytes+=c.width*c.height*4;alive.push(ref)}
 }
 soak.canvases=alive;
 return {...ren.info.memory,canvasMiB:+(bytes/1048576).toFixed(2),canvases:alive.length,
   programs:ren.info.programs.reduce((n,p)=>n+p.usedTimes,0),lost:soak.lost};
}"""


def heap_categories(cdp):
    """加總 V8 節點本身的大小，不含節點指向的其他物件。"""
    chunks=[]
    def receive(event):
        chunks.append(event['chunk'])
    cdp.on('HeapProfiler.addHeapSnapshotChunk',receive)
    try:
        cdp.send('HeapProfiler.takeHeapSnapshot',{'reportProgress':False})
    finally:
        cdp.remove_listener('HeapProfiler.addHeapSnapshotChunk',receive)
    snapshot=json.loads(''.join(chunks))
    chunks.clear()
    meta=snapshot['snapshot']['meta']
    fields=meta['node_fields']
    types=meta['node_types'][fields.index('type')]
    t=fields.index('type')
    size=fields.index('self_size')
    nodes=snapshot['nodes']
    totals=[0]*len(types)
    for i in range(0,len(nodes),len(fields)):
        totals[nodes[i+t]]+=nodes[i+size]
    return {key+'Bytes':totals[types.index(key)] for key in ('array','code')}


# 只觀察按鍵事件內新建的音源。計數器不留節點引用，亦不替遊戲呼叫 stop。
HORN_TEST="""()=>{
 const c=soak.horns={started:0,ended:0,buttons:0,collect:false};
 for(const name of ['createOscillator','createBufferSource']){
   const proto=AudioContext.prototype,fn=proto[name];
   proto[name]=function(...args){
     const node=fn.apply(this,args);
     if(c.collect){
       c.started++;
       node.addEventListener('ended',()=>c.ended++,{once:true});
     }
     return node;
   };
 }
 soak.play=()=>{
   const old=c.started;
   c.collect=true;
   try{
     for(const id of ['bHorn','bHornE','bHorn']){
       document.getElementById(id).click();
       c.buttons++;
     }
   }finally{c.collect=false}
   if(c.started===old)throw Error('按鈕沒有建立任何音源');
 };
}"""


def run(browser, url, seconds, smoke, arrays=False, rt=False, xike=False, nanao=False, horns=False):
    page=browser.new_page(viewport={'width':568,'height':320},is_mobile=True,has_touch=True)
    page.set_default_timeout(100000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)[:240]))
    page.on('response',lambda r: errors.append((r.status,r.url)) if r.status>=400 else None)
    page.add_init_script(INIT)
    page.goto(url)
    page.wait_for_function("window.W3?.ok&&document.getElementById('selTo').options.length>0",polling=100)
    assert page.evaluate('!window.__fn&&!window.__g&&!window.__rl')
    if horns:page.evaluate(HORN_TEST)
    if rt:
        rt='ultra' if rt is True else rt
        page.select_option('#menu .vRT',rt,force=True)
        assert page.evaluate("W3.rayTracing()")==rt
    cdp=page.context.new_cdp_session(page)
    east=[500540,503752,522002,528721,532119,540041,542121,557352,560674,568925,574906,
          576418,579974,589581,602430,660812,668743,706440]
    west=[3240,105426,144600,190440,225300]
    checkpoints=(500540,706440,190440)
    start_game=START
    if nanao:
        east=[500540,531380,560654,560935,560953,561036,575517,580789,590374,599059,705566,706440]
        west=[3240,183863,190440,196230,218666]
        checkpoints=(500540,560953,706440,190440)
        start_game=START.replace("east?'clear':'heavy'", "'heavy'")
    if xike:
        east=[500540,672432,673585,674752,675163,676689,676852,677336,
              678135,679263,679514,680359,680852,706440]
    if arrays:
        east=[500540,540041,706440]
        west=[105426,190440]
        cdp.send('HeapProfiler.enable')
    elif smoke:
        east=[500540,706440]
        west=[190440]
    results=[]
    trips=10 if arrays else 3 if smoke else None
    trip=0
    start=None
    print('正式版單頁繪圖',flush=True)
    while True:
        route=trip%2==0
        no=page.evaluate(start_game,route)
        if horns:
            page.wait_for_function('soak.horns.started===soak.horns.ended',timeout=3500,polling=25)
            page.evaluate('soak.play()')
        assert no==('217' if route else ''), no
        if start is None:
            start=time.monotonic()
        trip+=1
        for s in east if route else west:
            r=page.evaluate(DRAW,s)
            if rt:
                assert page.evaluate("q=>W3.rayTracing()===q&&soak.renderer.deref().getContext().getError()===0",rt),s
            r['gc']=s in checkpoints
            if r['gc']:
                # 在發聲期間會有尚未移除的 ended 監聽器，等播放結束後再比較同一位置。
                if horns:page.wait_for_function('soak.horns.started===soak.horns.ended',timeout=3500,polling=25)
                cdp.send('HeapProfiler.collectGarbage')
            r.update(page.evaluate(MEM))
            heap=cdp.send('Runtime.getHeapUsage')
            r['heapMiB']=round(heap['usedSize']/1048576,2)
            # JS 堆包含編譯資料。分開記錄 ArrayBuffer 等外部儲存、頁面節點和監聽器。
            if 'backingStorageSize' in heap:
                r['backingMiB']=round(heap['backingStorageSize']/1048576,3)
            if r['gc']:
                r.update(cdp.send('Memory.getDOMCounters'))
            if arrays and s==190440 and trip>=4:
                r.update(heap_categories(cdp))
            r.update(trip=trip,seconds=round(time.monotonic()-start,2))
            results.append(r)
            print(json.dumps(r),flush=True)
            assert not errors and not r['lost'],errors[:4]
            if trips is None and time.monotonic()-start>=seconds:
                break
        if (trip>=trips if trips is not None else time.monotonic()-start>=seconds):
            break
    elapsed=time.monotonic()-start
    if horns:
        page.evaluate("document.getElementById('bToMenu').click()")
        page.wait_for_function('soak.horns.started===soak.horns.ended',timeout=3500,polling=25)
        counts=page.evaluate('soak.horns')
        assert counts['buttons']==trip*3 and counts['started']>0 and counts['started']==counts['ended']
        print('換線笛音',counts,flush=True)
    page.close()
    print('實繪秒數',round(elapsed,2),'繪圖次數',len(results),'換線次數',trip-1,flush=True)
    if arrays:
        series=[r['arrayBytes'] for r in results if 'arrayBytes' in r]
        assert len(series)==4
        print('第 4、6、8、10 趟 V8 陣列占用 bytes',series)
    assert trips is not None or elapsed>=seconds
    if seconds>=420 or trips is not None:
        assert trip>=3 and len(results)>=5
    for s in checkpoints:
        rows=[r for r in results if r['s']==s]
        if len(rows)<2:
            continue
        columns=('canvasMiB','heapMiB','geometries','textures','programs','backingMiB','nodes','jsEventListeners')
        print('同位置複查',s,[[r.get(k) for k in columns] for r in rows])
        # 第一趟可能還有首次使用的全線共用材質，第二趟以後不應每次再增加。
        if len(rows)>2:
            for k,delta in [('canvasMiB',1),('geometries',4),('textures',3),('programs',4)]:
                assert rows[-1][k]<=rows[1][k]+delta,(s,k,rows)
            if 'backingMiB' in rows[1]:
                assert rows[-1]['backingMiB']<=rows[1]['backingMiB']+1,(s,'外部儲存',rows)
            assert rows[-1]['jsEventListeners']<=rows[1]['jsEventListeners']+1,(s,'監聽器',rows)


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--seconds',type=int,default=420)
    cli.add_argument('--rt',nargs='?',const='ultra',choices=['ultra','cinema'])
    cli.add_argument('--horns',action='store_true')
    mode=cli.add_mutually_exclusive_group()
    mode.add_argument('--smoke',action='store_true')
    mode.add_argument('--arrays',action='store_true')
    mode.add_argument('--xike',action='store_true')
    mode.add_argument('--nanao',action='store_true')
    opt=cli.parse_args()
    handler=functools.partial(Quiet,directory=str(ROOT))
    with http.server.ThreadingHTTPServer(('127.0.0.1',0),handler) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=os.environ['CHROME'],
                args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
            try:
                run(browser,f'http://127.0.0.1:{server.server_port}/index.html',opt.seconds,opt.smoke,opt.arrays,opt.rt,opt.xike,opt.nanao,opt.horns)
            finally:
                browser.close()
