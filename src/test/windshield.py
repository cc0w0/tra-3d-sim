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
 const sizes=[[2560,1440,false],[844,390,false],[390,439,true],[1440,900,false]];
 const sweep=__ev('WIP_SWEEP');
 let err=0,frames=0,cam,arms,projections=[];
 __ev('R3.on=true');
 Object.assign(g,{paused:true,boot:null,doors:false,atIdx:-1,dir:1,v:17,lim:85,
   mr:7.8,bcAvg:0,ebOn:false,notch:0});
 const test=(condition,msg)=>{if(!condition)throw Error(msg)};
 try{
   // 攔截實際交給渲染器的模型及兩個雨水 shader，獨立核對玻璃平面映射。
   ren.render=(scene,c)=>{
     if(c.isPerspectiveCamera&&c.far===12){
       cam=c;arms=[];scene.updateMatrixWorld(true);
       scene.traverse(m=>{if(m.name==='windshield-wiper')arms.push(m)});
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
       __ev('HZ='+h*.42);
       const before=first?null:W3.cab.wipers(__ev('cabKey()'),w,h,pt);
       first=false;
       let corner;
       for(const sign of [0,1,-1]){
         Object.assign(sh,{x:.052*sign,y:-.032*sign,b:.003*sign,w:.010*sign,r:.028*sign,p:.010*sign});
         g.wipP=sign===0?0:sign===1?.57:1;
         projections=[];film.on=.9;
         cab(w,h,pt,{light:1,night:false},1,{vw:w,vh:h,film,light:1,
           drops:[{u:.4,v:.3,r:2,a:1}],cov:0});
         const ref=W3.cab.wipers(),q=glass.win[0][1][0];
         test(arms.length===2&&ref.length===2&&projections.length===2,'缺少雨刷或玻璃 '+key);
         if(!sign)corner=q.slice();
         else test(Math.hypot(q[0]-corner[0],q[1]-corner[1])>.1,'窗框未移動 '+key);
         for(let i=0;i<arms.length;i++){
           const m=arms[i],b=ref[i],theta=b.a0-g.wipP*sweep;
           if(before)for(const k of ['px','py','a0','len'])
             test(Math.abs(before[i][k]-b[k])<.001,'旋轉首幀 '+key+' '+k);
           const len=m.children[0].geometry.attributes.position;
           let end=0;
           for(let j=0;j<len.count;j++)end=Math.max(end,len.getX(j));
           for(const v of [0,1]){
             const tip=new THREE.Vector3(end*v,0,0).applyMatrix4(m.matrixWorld).project(cam);
             const x=(b.px+Math.cos(theta)*b.len*v)*2/w-1;
             const y=1-(b.py+Math.sin(theta)*b.len*v)*2/h;
             for(const a of projections){
               const p=new THREE.Vector3(x,y,1).applyMatrix3(a);
               err=Math.max(err,Math.hypot((p.x/p.z-tip.x)*w,(p.y/p.z-tip.y)*h)/2);
             }
           }
         }
         frames++;
       }
     }
   }
   test(err<.01,'刷片投影誤差 '+err);
   return {types:keys.length,sizes:sizes.length,frames,maxErrorPx:err};
 }finally{ren.render=render;W3.cab.reset()}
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
   const angle=w.a0-p*__ev('WIP_SWEEP');
   const d={u:(w.px+Math.cos(angle)*w.len*.75)/width,v:(w.py+Math.sin(angle)*w.len*.75)/height,
     r:1.6,n:1,a:.8};
   drops.push(d);
   step(dt,width,height);
   let count=0,stale=0;
   f.a.forEach((v,i)=>{if(!v)count++;if(f.b[i]!==Math.floor(v*255))stale++});
   check(count>0&&!stale&&!drops.includes(d),'同幀未刮淨 '+[t,count,stale]);
   return count;
 };
 const wiped=[test(.2,1/24,.38),test(.425,.2,.998),test(.95,.20,.002)];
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
 const ctx=new OfflineAudioContext(2,rate*4,rate);
 window.AudioContext=function(){return ctx};
 ctx.resume=async()=>{};
 __ev('soundOn=true');__audInit();
 if(a.ctx!==ctx)throw Error('無法建立離線音源');
 let now=0;
 Object.defineProperty(ctx,'currentTime',{get:()=>now,configurable:true});
 Object.assign(g,{paused:false,resultShown:false,v:12,wipMode:0,rainBase:1,rain:0});
 __ev('sndPost()');
 a.master.disconnect();a.x3.rain.disconnect();a.x3.rain.connect(ctx.destination);
 // 晴天、小雨、大雨、全遮蔽、隧道、車外、暫停、關閉聲音。
 const route=[501620,501620,501620,501566,528260,501620,501620,501620];
 for(const [i,s] of route.entries()){
   now=i*period;
   g.pos=__fn.M().t2p(W3.tOf(s));g.rain=i===0?0:i===1?.45:1;g.paused=i===6;
   __ext(i===5?1:0);
   if(i===7)__ev('soundOn=false');
   __ev('sndPost()');
 }
 delete ctx.currentTime;
 const buf=await ctx.startRendering();
 const rms=[];
 for(let i=0;i<8;i++){
   let square=0;
   for(let c=0;c<2;c++){
     const channel=buf.getChannelData(c);
     for(let j=0;j<12000;j++)square+=channel[i*24000+12000+j]**2;
   }
   rms.push(Math.sqrt(square/24000));
 }
 if(!(rms[1]>.001&&rms[2]>rms[1]&&[rms[0],...rms.slice(3)].every(x=>x<.00001)))
   throw Error('白噪音包絡 '+JSON.stringify(rms));
 return rms.map(n=>+n.toFixed(6));
}"""


def debug_test():
    with sync_playwright() as pw:
        browser, page, errors = launch(pw, 2560, 1440, device_scale_factor=1)
        try:
            page.set_default_timeout(120000)
            page.evaluate("window.AudioContext=window.webkitAudioContext=undefined;W3.draw=()=>{}")
            page.evaluate(START, ['taitung', 'f', 'express', '花蓮', '蘇澳新', 'day', 'heavy'])
            print('清水膜', page.evaluate(WIPE))
            print('雨聲 RMS', page.evaluate(SOUND))
            print('雨刷和水膜', page.evaluate(ALIGN))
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
