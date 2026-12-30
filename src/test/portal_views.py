"""DBG 駕駛室、車外、車內的同股隧道明暗。實繪並從相機位置反查最近軌道。"""
from loopmeet import launch, sync_playwright
from t import START

VIEWS = """async cars=>{
 const g=__g(),F=__fn,M=F.M(),D=W3._(),k=M.k,inside=__ev('driverTunnel'),sound=__ev('tunF');
 g.paused=true;g.doors=false;g.lights=2;g.onc=g.onc2=g.ovt=g.wt=null;
 const result=[];
 let camera=null;window.__cam=c=>{camera=c.position.clone()};
 async function snap(s,v){
   const t=W3.tOf(s);
   g.pos=M.t2p(t);g.v=0;__ext(v);
   for(let i=0;i<2400;i++){
     W3.tick(t,65,v,.12);
     if(i>4&&W3.ready(t)&&[...D.TILES.values()].every(e=>e.state==='on'))break;
     if(i===2399)throw Error('圖磚逾時 '+s);
     if(i%3===0)await new Promise(r=>setTimeout(r,4));
   }
   camera=null;
   __step(2,16);
   if(!camera)throw Error('視角未繪製 '+[s,v]);
   // 不使用行車畫面自己的鏡頭里程演算法。
   let best=Infinity,u,h;
   for(let x=t-350;x<t+130;x+=.25){
     const q=D.at(k,x),dist=Math.hypot(q.x-camera.x,q.z-camera.z);
     if(dist<best){u=x;best=dist;h=camera.y-q.h}
   }
   const driver=inside(g.pos),camIn=inside(M.t2p(u)),lit=W3.tun(),audio=sound(g.pos)[0];
   if(!!lit!==camIn||!!audio!==driver||v>0&&v<5&&camIn&&h>5.1)
     throw Error(JSON.stringify({s,v,u,h,camIn,driver,lit,audio}));
   result.push([s,v,driver,camIn,+lit.toFixed(3),Math.round(W3.sOf(u))]);
 }
 for(const v of [0,1,2,3,4,5,4+cars])await snap(576412,v);
 for(const v of [0,1,2,3,4])await snap(576590,v);
 // 用搖桿靠近隧道端，確認鏡頭不會隨車頭在另一座洞內一起熄暗。
 W3.stick(.8,1);await snap(576412,2);W3.stick(0,0);W3.nolook();
 if(!result.some(a=>a[2]!==a[3]))throw Error('未涵蓋鏡頭和車頭分處洞內外');
 window.__cam=null;
 return result;
}"""


def run():
    with sync_playwright() as pw:
        browser, pg, errors = launch(pw, 720, 360, is_mobile=True, has_touch=True)
        try:
            for train,cars in [('local',8),('semi',10)]:
                if pg.evaluate('!!__g()'):
                    pg.evaluate("document.getElementById('bToMenu').click()")
                pg.evaluate(START,['taitung','f',train,'花蓮','宜蘭','day','clear'])
                results=pg.evaluate(VIEWS,cars)
                print(train,len(results),'視角與車頭分離',sum(r[2]!=r[3] for r in results),flush=True)
                assert not errors, errors[:4]
        finally:
            browser.close()


if __name__=='__main__':
    run()
