"""只對 DBG 測試版執行，畫面及淨空紀錄留在 src/素材/217。"""
import argparse
import base64
import json
from pathlib import Path
import sys

SRC = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SRC/'H'))
from t import START, launch, sync_playwright
from clr23 import JS as CLEARANCE

WORK = SRC/'素材/217'
STOPS = list(json.loads((SRC/'M/b217.json').read_text())['stations'])

# 沿用 s23s 的停車點檢查法。列車直接定位在停車點前 30 cm，非全程自動駕駛。
STOP = """async name=>{
  const G=__g(), s=__fn.STOPS().find(x=>x.n===name);
  const j=G.sched.findIndex(x=>x.st.i===s.i);
  if(j<0)throw Error(name+' 不在停靠表');
  G.over=false;G.paused=true;G.onc=null;G.nextOnc=1e12;G.pendingAdv=false;
  G.doors=false;G.atIdx=s.i-1;G.k=j;G.v=0;
  const target=s.pos-__so(s);
  for(let i=0;i<4000;i++){
    G.pos=target;const T=__fn.M().p2t(target);W3.tick(T,50,0,.1);
    if(i>3&&W3.ready(T)&&
       [...W3._().TILES.values()].every(t=>t.state==='on'))break;
    if(i===3999)throw Error('圖磚載入逾時 '+name);
    if(i%3===0)await new Promise(r=>setTimeout(r,3));
  }
  __step(1,16);G.paused=false;G.pos=target-.3;G.v=.4;
  for(let i=0;i<75;i++){
    if(G.v>0&&G.pos>=target-.02)G.v=0;
    __fn.update(.02);
  }
  return {name,side:s.side,doors:G.doors,d:G.pos-target,v:G.v};
}"""

VIEW = """async S=>{
  const G=__g(),M=__fn.M();
  G.over=false;G.paused=true;G.onc=null;G.v=0;
  for(let i=0;i<4000;i++){
    const T=W3.tOf(S);G.pos=M.t2p(T);W3.tick(T,50,0,.1);
    if(i>3&&W3.ready(T)&&W3._().TILES.get(Math.floor(S/2400))?.state==='on'){
      __step(1,16);
      if(document.getElementById('w3l').style.display==='none')return;
    }
    if(i%3===0)await new Promise(r=>setTimeout(r,3));
  }
  throw Error('無法定位 '+S);
}"""


def check(playwright, direction, scan):
    reverse = direction=='r'
    names = STOPS[::-1] if reverse else STOPS
    browser,pg,errors = launch(playwright,844,390,has_touch=True,is_mobile=True)
    try:
        pg.set_default_timeout(240000)
        # 定位期間仍逐步載入圖磚及更新物理，省略中間幀的 WebGL 繪製。
        pg.evaluate("window.draw217=W3.draw;W3.draw=()=>{}")
        pg.evaluate(START,['taitung',direction,'local',names[0],names[-1],
                           'night' if reverse else 'day','rain' if reverse else 'clear'])
        # 把班表公里映回本股弧長，避免順行鏡像到逆行的洞名或棚段。
        pg.evaluate("""reverse=>{
          const tunnels=__fn.LINES()[reverse?'taitung~r':'taitung'].tunnels;
          const M=__fn.M(),arc=v=>M.p2t(__off()+v*1000);
          const rows=reverse?W3._().LI.tn:W3._().LI.mt;
          const expected=reverse?'新南澳隧道':'南澳隧道';
          const wrong=reverse?'南澳隧道':'新南澳隧道';
          if(!rows.some(r=>r[3]===expected)||tunnels.some(t=>t[2]===wrong))
            throw Error('南澳洞名不符');
          for(const r of rows){
            if(r[0]<523000||r[0]>580134||r[2]!=='bore')continue;
            const v=tunnels.filter(t=>t[2]===r[3]);
            if(v.length!==1)throw Error('洞名重複或遺漏 '+r[3]);
            const [a,b]=reverse?[R3DATA.NL-r[7],R3DATA.NL-r[6]]:r;
            if(Math.max(Math.abs(arc(v[0][0])-a),Math.abs(arc(v[0][1])-b))>.2)
              throw Error('洞口投影不符 '+r[3]);
          }
          const gal=tunnels.filter(t=>t[2]==='新清水明隧道');
          if(gal.length!==(reverse?0:1)||(!reverse&&Math.abs(arc(gal[0][1])-arc(gal[0][0])-126)>.2))
            throw Error('新清水明隧道邊界不符');
        }""",reverse)
        if not reverse:
            missing = pg.evaluate("""()=>{
              const a=R3DATA.observed,S=W3.sigs().S;
              return [...a.blocks.map(b=>b[0]),...a.signals.map(s=>s[2])]
                .filter(p=>!S.some(q=>Math.abs(q.s-p)<1));
            }""")
            if missing:
                raise RuntimeError(('號誌位置不符',missing))
        if scan and not reverse:
            hits=[]
            for tile in range(208,242):
                hits.extend([tile,*q] for q in pg.evaluate(CLEARANCE.replace('const inv=new','t.g.updateWorldMatrix(true,true);const inv=new'),tile))
                print('淨空',tile,len(hits),flush=True)
            (WORK/'淨空.json').write_text(json.dumps(hits,ensure_ascii=False))
            if hits:
                errors.append(f'淨空待查 {len(hits)} 筆')
        views = [501440,505250,519830,526245,545455,550000,557600,560540,562595,568570,576055,579780]
        for s in (views[::-1] if reverse else views):
            pg.evaluate(VIEW,s)
            pg.evaluate('''()=>{
              const G=__g(),i=G.sched.findIndex(e=>e.st.pos>G.pos);
              if(i>0){G.k=i;G.atIdx=G.sched[i-1].st.i}
              G.doors=false;G.panel=null;
            }''')
            # 在同一幀讀取 WebGL，再由 Playwright 擷取含駕駛台的手機畫面。
            frame = pg.evaluate('''()=>{
              let data;
              W3.draw=o=>{draw217(o);data=document.getElementById('gl').toDataURL('image/png')};
              try{__step(1,16)}finally{W3.draw=()=>{}}
              return data;
            }''')
            if not frame:
                raise RuntimeError(('未繪製',direction,s))
            (WORK/f'遊戲-{direction}-{s}.png').write_bytes(base64.b64decode(frame.split(',')[1]))
            if s==505250:
                pg.evaluate('''async data=>{
                  const gl=document.getElementById('gl'),im=new Image();
                  im.src=data;await im.decode();
                  im.style.cssText=gl.style.cssText;im.style.position='absolute';im.style.inset='0';
                  im.id='testFrame';gl.after(im);
                }''',frame)
                pg.screenshot(path=str(WORK/f'手機-{direction}.png'))
                pg.evaluate("document.getElementById('testFrame').remove()")
            print(direction,s,'已取景',flush=True)
        for name in names[1:]:
            stop = pg.evaluate(STOP,name)
            print(direction,stop,flush=True)
            if not stop['doors'] or abs(stop['d'])>.8:
                errors.append(str(stop))
        print('主控台及檢查',direction,errors[:5],flush=True)
        return errors
    finally:
        browser.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--clearance',action='store_true')
    args=parser.parse_args()
    WORK.mkdir(exist_ok=True,parents=True)
    with sync_playwright() as pw:
        problems = [p for k in 'fr' for p in check(pw,k,args.clearance)]
    if problems:
        raise SystemExit(str(problems[:20]))
