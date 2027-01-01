"""DBG 檢查前窗投影、同幀刮水、折返和雨聲。--release 用正式版操作鍵盤及觸控。"""
import argparse
import os

from scene_lifetime import START, launch, sync_playwright


ALIGN = """()=>{
 const {ren,THREE}=W3._(),render=ren.render,cab=__ev('cab3');
 const g=__g(),tr=__TR(),freight=__ev('makeFreight'),F=__fn;
 const sh=__ev('SH.o'),film=__ev('GF'),glass=__ev('C3');
 const keys=['puyuma','taroko','emu500','emu600','emu700','dr1000','dr3100','pp500',
             'r200','chukuangge','pp','local','semi','express','lanpi','r180'];
 const sizes=[[2560,1440,false],[844,390,false],[390,439,true],[1440,900,false],[568,320,false],[480,270,false]];
 const drops=__ev('DROPS'),step=__ev('wxStep'),original=__ev('[W,H,HZ]');
 const required={pp:2,express:1,chukuangge:4,lanpi:3};
 let centers=0,covered=0;
 const wet=([x,y],w,h)=>({u:x/w,v:y/h,n:1,r:1.4,a:1});
 function checkCenter(key,w,h,ref){
   // 停車，停止補水。獨立在軌道消失點、左右及各片可見玻璃中央放水滴。
   Object.assign(g,{rainBase:0,rain:0,wipMode:3,wipP:0,wipT:0,v:0});
   film.a.fill(.9);film.b.fill(229);film.on=.9;film.c=film.t=0;drops.length=0;
   const points=[.475,.5,.525].map(x=>[x*w,.42*h]);
   for(const [,edge] of glass.win){
     const xs=edge.map(q=>q[0]),ys=edge.map(q=>q[1]);
     const x=(Math.min(...xs)+Math.max(...xs))/2,y=(Math.min(...ys)+Math.max(...ys))/2;
     if(x>=8&&x<w-8&&y>=8&&y<h-8)points.push([x,y]);
   }
   const samples=points.map(q=>wet(q,w,h));
   drops.push(...samples);
   const corner=wet([w*.51,Math.min(...glass.win[0][1].map(p=>p[1]))+.012*h],w,h);
   drops.push(corner);
   for(let j=0;j<63;j++)step(1/60,w,h);
   for(const d of samples){
     test(!drops.includes(d),'中央漏刷水滴 '+[key,w,d.u,d.v]);centers++;
   }
   test(drops.includes(corner),'窗頂也被清空 '+[key,w]);
   test(new Set(ref.map(b=>b.pane)).size===glass.win.length,'分窗漏刷 '+key);
   // 已知四張照片的代表車，在 1440p 與直屏另驗整個視野小區塊。
   if(['pp','express','semi','chukuangge'].includes(key)&&(w===2560||w===390)){
     for(let i=0;i<film.b.length;i++){
       const x=(i%film.W+.5)/film.W,y=(Math.floor(i/film.W)+.5)/film.H;
       if(Math.abs(x-.5)<.045&&Math.abs(y-.42)<.04){
         test(!film.a[i]&&!film.b[i],'中央水膜 '+[key,w,x,y]);covered++;
       }
     }
   }
 }
 let err=0,frames=0,cam,mesh,projections=[];
 __ev('R3.on=true');
 Object.assign(g,{paused:true,boot:null,doors:false,atIdx:-1,dir:1,v:17,lim:85,
   mr:7.8,bcAvg:0,ebOn:false,notch:0});
 const test=(condition,msg)=>{if(!condition)throw Error(msg)};
 try{
   // 攔截實際交給渲染器的模型及兩個雨水 shader，獨立核對玻璃平面映射。
   ren.render=(scene,c)=>{
     if(c.isPerspectiveCamera&&c.far===12){
       cam=c;scene.updateMatrixWorld(true);mesh=scene.getObjectByName('windshield-wipers');
     }
     const m=scene.children[0]?.material?.uniforms?.glassView;
     if(m)projections.push(m.value.clone());
   };
   for(const key of keys){
     g.T=['r200','r180'].includes(key)?freight(key,'frt'):tr[key];
     g.cfg.floco=key;g.cfg.train=key;
     g.air=g.T.air?__ev('airInit')(g.T):null;
     g.scMode=__ev('canSpeed(G.T)');g.scOn=false;
     let first=true;
     for(const [w,h,pt] of sizes){
       __ev('W='+w+';H='+(pt?844:h)+';HZ='+h*.42);
       const before=first?null:W3.cab.wipers(__ev('cabKey()'),w,h,pt);
       first=false;
       let corner;
       for(const sign of [0,1,-1]){
         Object.assign(sh,{x:.052*sign,y:-.032*sign,b:.003*sign,w:.010*sign,r:.028*sign,p:.010*sign});
         const phase=sign===0?0:sign===1?.26:.505;
         g.wipMode=3;g.wipT=phase*1.05;g.wipP=Math.sin(Math.PI*phase)**2;
         projections=[];film.on=.9;
         cab(w,h,pt,{light:1,night:false},1,{vw:w,vh:h,film,light:1,
           drops:[{u:.4,v:.3,r:2,a:1}],cov:0});
         const ref=W3.cab.wipers(),q=glass.win[0][1][0];
         test(mesh&&ref.length===(required[key]||2)&&projections.length===2,'雨刷或玻璃 '+key);
         if(!sign){
           corner=q.slice();
         }else test(Math.hypot(q[0]-corner[0],q[1]-corner[1])>.1,'窗框未移動 '+key);
         // 找出實際三角網格中橡膠接觸面最靠近玻璃的兩個頂點。
         const {position,color}=mesh.geometry.attributes;
         const rubber=new THREE.Color(0x101318),tips=[];
         for(let i=0;i<position.count;i+=12){
           if(Math.abs(color.getX(i)-rubber.r)>1e-6)continue;
           let end=i;
           for(let j=i+2;j<i+12;j+=2)if(position.getZ(j)>position.getZ(end))end=j;
           tips.push([end,end+1]);
         }
         test(tips.length===ref.length,'膠條數 '+key);
         for(let i=0;i<ref.length;i++){
           const b=ref[i],p=b.timing?b.timing.position(phase):g.wipP,ends=b.at(p,[]);
           if(before){
             const prev=before[i].at(p,[]);
             test(prev.every((p,j)=>Math.abs(p-ends[j])<.001),'旋轉首幀 '+key);
           }
           const pane=glass.win[b.pane][1],ys=pane.map(q=>q[1]);
           if(!sign){
             const top=b.py<Math.min(...ys),bottom=b.py>Math.max(...ys);
             if(['emu500','emu600','pp','chukuangge'].includes(key))test(top,'上置 '+key);
             if(key==='taroko')test(bottom&&!!b.timing&&(i?ends[0]>b.px:ends[0]<b.px),'太魯閣停放側');
             if(key==='express')test(bottom&&ends[0]<w*.5&&ends[2]<ends[0],'EMU3000 停放側');
             if(['semi','local','emu700','puyuma'].includes(key))test(bottom&&ends[2]>ends[0],'同向停放 '+key);
           }
           for(let j=0;j<2;j++){
             const tip=new THREE.Vector3().fromBufferAttribute(position,tips[i][j])
               .applyMatrix4(mesh.matrixWorld).project(cam);
             const x=ends[j*2]*2/w-1,y=1-ends[j*2+1]*2/h;
             for(const a of projections){
               const p=new THREE.Vector3(x,y,1).applyMatrix3(a);
               err=Math.max(err,Math.hypot((p.x/p.z-tip.x)*w,(p.y/p.z-tip.y)*h)/2);
             }
           }
         }
         if(!sign)checkCenter(key,w,h,ref);
         frames++;
       }
     }
   }
   test(err<.01,'刷片投影誤差 '+err);
   return {types:keys.length,sizes:sizes.length,frames,centers,covered,maxErrorPx:err};
 }finally{ren.render=render;W3.cab.reset();__ev('[W,H,HZ]=['+original+']')}
}"""

WIPE = """()=>{
 const g=__g(),f=__ev('GF'),drops=__ev('DROPS'),step=__ev('wxStep');
 const check=(ok,n)=>{if(!ok)throw Error(n)};
 const width=2560,height=1440;
 __ev('R3.on=true;HZ=1440*.42');
 Object.assign(g,{pos:__fn.M().t2p(W3.tOf(501620)),rainBase:1,paused:true,doors:false,
   atIdx:-1,v:0,boot:null,wipP:0,wipT:0,wipMode:0});
 __ev('cab3')(width,height,false,{light:1,night:false},1);
 const w=W3.cab.wipers()[0];
 check(!__cov().some(Boolean),'測點未露天');
 const test=(t,dt,p)=>{
   f.a.fill(.9);f.b.fill(229);f.on=.9;f.t=0;f.c=0;drops.length=0;
   g.wipT=t;g.wipMode=3;g.wipP=(1-Math.cos(t/1.05*2*Math.PI))*.5;
   const [x,y,X,Y]=w.at(p,[]);
   const d={u:(x+X)*.5/width,v:(y+Y)*.5/height,
     r:1.6,n:1,a:.8};
   drops.push(d);
   step(dt,width,height);
   let count=0,stale=0;
   f.a.forEach((v,i)=>{if(!v)count++;if(f.b[i]!==Math.floor(v*255))stale++});
   check(count>0&&!stale&&!drops.includes(d),'同幀未刮淨 '+[t,count,stale]);
   return count;
 };
 const wiped=[test(.2,1/24,.38),test(.425,.2,.998),test(.95,.20,.002),test(.65,1.08,.999)];
 g.wipMode=1;g.wipT=.95;g.wipP=(1-Math.cos(.95/1.5*2*Math.PI))*.5;
 step(.01,width,height);
 const prev=g.wipP;
 __ev('wipCycle()');
 step(.001,width,height);
 check(g.wipMode===2&&g.wipP<prev&&prev-g.wipP<.003,'換速後跳動');
 for(let i=0;i<2;i++)__ev('wipCycle()');
 for(let i=0;i<12;i++)step(.1,width,height);
 check(g.wipMode===0&&g.wipP===0,'關閉後沒有歸位');
 return {wiped,stale:0};
}"""

SOUND = """async ()=>{
 // 讓 Web Audio 將遊戲裡的前窗雨聲單獨渲染成 PCM，避免馬達聲掩蓋靜音失敗。
 const g=__g(),a=__AU(),rate=48000,period=.5;
 const ctx=new OfflineAudioContext(4,rate*4,rate);
 window.AudioContext=function(){return ctx};
 ctx.resume=async()=>{};
 __ev('soundOn=true');__audInit();
 if(a.ctx!==ctx)throw Error('無法建立離線音源');
 let now=0;
 Object.defineProperty(ctx,'currentTime',{get:()=>now,configurable:true});
 Object.assign(g,{paused:false,resultShown:false,v:12,wipMode:0,rainBase:1,rain:0});
 __ev('sndPost()');
 const s=a.x3,join=ctx.createChannelMerger(4);
 if(s.rainReady||a.rg)throw Error('晴天預載或舊噪音路徑仍在');
 a.master.disconnect();join.connect(ctx.destination);
 for(const [i,channel] of [s.rain,s.rx].entries()){
   const split=ctx.createChannelSplitter(2);
   channel.disconnect();channel.connect(split);
   for(let c=0;c<2;c++)split.connect(join,c,2*i+c);
 }
 // 晴天、小雨、大雨、全遮蔽、隧道、車外、暫停、關閉聲音。
 const route=[501620,501620,501620,501566,528260,501620,501620,501620];
 for(const [i,position] of route.entries()){
   now=i*period;
   g.pos=__fn.M().t2p(W3.tOf(position));g.rain=i===0?0:i===1?.45:1;g.paused=i===6;
   __ext(i===5?1:0);
   if(i===7)__ev('soundOn=false');
   __ev('sndPost()');
   if(i===1&&!await s.rainReady)throw Error('雨聲解碼失敗');
 }
 const sources=[s.taps,s.wash];
 const bytes=sources.reduce((v,n)=>v+n.buffer.length*n.buffer.numberOfChannels*4,0);
 if(bytes>4200000||sources.some(n=>!n.loop)||sources[0].buffer===sources[1].buffer)throw Error('循環資源 '+bytes);
 delete ctx.currentTime;
 const buf=await ctx.startRendering();
 const rms=[],outside=[];
 for(let i=0;i<8;i++){
   let square=0,other=0;
   for(let c=0;c<4;c++){
     const channel=buf.getChannelData(c);
     for(let j=0;j<12000;j++){
       const v=channel[i*24000+12000+j];
       if(c<2)square+=v*v;else other+=v*v;
     }
   }
   rms.push(Math.sqrt(square/24000));outside.push(Math.sqrt(other/24000));
 }
 if(!(rms[1]>.001&&rms[2]>rms[1]&&[rms[0],...rms.slice(3)].every(x=>x<.00001)))
   throw Error('前窗雨聲 '+JSON.stringify(rms));
 if(!(outside[5]>.001&&[0,3,4,6,7].every(i=>outside[i]<.00001)))
   throw Error('車外雨聲 '+JSON.stringify(outside));
 return {front:rms.map(n=>+n.toFixed(6)),outside:outside.map(n=>+n.toFixed(6)),bytes};
}"""


EXTERIOR = """()=>{
 const {ren,TR_,train,st,scene,cam}=W3._();
 const paint=W3.draw;
 const types=['emu3000b','pp','emu900','chukuangge','emu500','emu600','emu700',
   'emu800','emu800b','taroko','puyuma','freight|ge'];
 const keys=['e3000','e1000','emu900','ge','emu500','emu600','emu700',
   'emu800','emu800','taroko','puyuma','ge'];
 const view={vw:480,vh:270,hz:113,foc:240,camX:0,camY:2.5,roll:0,ext:1,light:.65,
   top:'#969ba0',bot:'#b2b6ba',night:false,rain:1,rainB:1,cloud:1,fogD:2100,
   hl:.5,dt:.016,run:false,len:160};
 const check=(x,k)=>{if(!x)throw Error(k)};
 const same=(a,b)=>a.length===b.length&&a.every((x,i)=>Math.abs(x-b[i])<1e-5);
 let released=0;
 W3.resetTrip();__ll('south');st.s=2000;
 ren.shadowMap.enabled=false;
 for(const [i,key] of types.entries()){
   const self={key,n:4,loco:'ge',kind:'frt'};
   const draw=t=>paint({...view,self,wipe:Math.sin(Math.PI*t)**2,wipeTime:t});
   draw(0);
   const me=TR_.get('me'),other=train('on',key,self);
   const w=r=>r.cars[0].getObjectByName('nose-wipers');
   const m=w(me),away=w(other);
   check(m?.userData.style===keys[i]&&away&&m!==away,'缺車頭雨刷 '+key);
   const parked=m.geometry,positions=parked.attributes.position.array.slice();
   check(positions.every(Number.isFinite),'非數值 '+key);
   draw(.35);
   const moving=m.geometry;
   check(moving!==parked&&!same(positions,moving.attributes.position.array),'未移動 '+key);
   check(same(positions,away.geometry.attributes.position.array),'誤動對向車 '+key);
   let disposed=0;
   moving.addEventListener('dispose',()=>{disposed++;released++});
   // 駕駛室切回車外，沒有新建或跳回停放位置。
   const mid=moving.attributes.position.array.slice();
   paint({...view,self,ext:0,wipeTime:.35});
   draw(.35);
   check(m.geometry===moving&&same(mid,moving.attributes.position.array),'切換視角 '+key);
   draw(1);
   check(same(positions,moving.attributes.position.array),'失去原點 '+key);
   W3.resetTrip();
   check(disposed===1&&!TR_.size,'未回收 '+key);
 }
 ren.render(scene,cam);
 check(ren.getContext().getError()===0,'車外 WebGL');
 return {types:types.length,released};
}"""


def debug_test():
    with sync_playwright() as pw:
        browser, page, errors = launch(pw, 2560, 1440, device_scale_factor=1)
        try:
            page.set_default_timeout(120000)
            page.evaluate("window.AudioContext=window.webkitAudioContext=undefined;window.paint=W3.draw;W3.draw=()=>{}")
            page.evaluate(START, ['taitung', 'f', 'express', '花蓮', '蘇澳新', 'day', 'heavy'])
            print('清水膜', page.evaluate(WIPE))
            print('雨聲 RMS', page.evaluate(SOUND))
            print('雨刷和水膜', page.evaluate(ALIGN))
            page.set_viewport_size({'width':480,'height':270})
            page.evaluate("()=>{W3.draw=paint}")
            print('車頭和回收', page.evaluate(EXTERIOR))
            assert not errors, errors[:3]
        finally:
            browser.close()


def release_test():
    from release_soak import INIT, ROOT, START as release_start

    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'),
            args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        try:
            for mobile in (False, True):
                w, h = (844, 390) if mobile else (2560, 1440)
                page = browser.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1,
                                        is_mobile=mobile, has_touch=mobile)
                errors = []
                page.on('pageerror', lambda e: errors.append(str(e)[:360]))
                page.on('console', lambda m: errors.append(m.text[:300]) if m.type == 'error' else None)
                page.set_default_timeout(150000)
                page.add_init_script(INIT)
                page.goto((ROOT / 'index.html').as_uri())
                page.wait_for_function("window.W3?.ok&&document.getElementById('selTo').options.length",
                                       polling=120)
                page.evaluate("""()=>{
                  W3.qm('max');
                  const rt=document.querySelector('#menu .vRT');
                  rt.value='cinema';rt.dispatchEvent(new Event('change'));
                  const draw=W3.cab.frame;
                  W3.cab.frame=o=>{
                    const result=draw(o);
                    soak.last={angle:o.wipe,portrait:o.portrait,glass:!!o.glass};
                    return result;
                  };
                }""")
                heavy = release_start.replace("east?'clear':'heavy'", "'heavy'")
                assert page.evaluate(heavy, True) == '217'
                page.evaluate("()=>{W3.draw=soak.paint;document.activeElement.blur();soak.step()}")

                def advance(n):
                    sample = page.evaluate("""n=>{
                      let lo=Infinity,hi=-Infinity;
                      for(let i=0;i<n;i++){
                        soak.step();
                        lo=Math.min(lo,soak.last.angle);hi=Math.max(hi,soak.last.angle);
                      }
                      const gl=soak.renderer.deref().getContext();
                      return {...soak.last,range:hi-lo,mode:W3.rayTracing(),lost:soak.lost,
                        button:document.getElementById('bWip').textContent,error:gl.getError()};
                    }""", n)
                    assert sample['mode'] == 'cinema' and sample['glass'], sample
                    assert not sample['error'] and not sample['lost'] and not errors, (sample, errors)
                    return sample

                assert advance(1)['button'] == '雨刷 關'
                for label in ['間歇', '低', '高', '關']:
                    if mobile and label == '高':
                        for width, height in [(h, w), (w, h)]:
                            page.set_viewport_size({'width': width, 'height': height})
                            # innerWidth 先於瀏覽器的 resize 事件更新，等待遊戲畫布收到新尺寸。
                            page.wait_for_function("""([w,h])=>{
                              const s=document.getElementById('cv').style;
                              return s.width===w+'px'&&s.height===h+'px';
                            }""", arg=[width, height], polling=20, timeout=10000)
                            assert advance(1)['portrait'] == (width < height)
                    if mobile:
                        rect = page.locator('#bWip').bounding_box()
                        assert rect
                        page.touchscreen.tap(rect['x']+rect['width']/2, rect['y']+rect['height']/2)
                    else:
                        page.keyboard.press('w')
                    r = advance(40 if label == '關' else 9)
                    assert r['button'] == '雨刷 '+label, r
                    if label == '關':
                        assert r['angle'] == 0, r
                    else:
                        assert r['range'] > .04, r
                print('217 次大雨', '觸控及橫直向' if mobile else '1440p 鍵盤', '通過', flush=True)
                page.close()
        finally:
            browser.close()


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--release', action='store_true')
    if cli.parse_args().release:
        release_test()
    else:
        debug_test()
