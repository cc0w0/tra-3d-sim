"""DBG。檢查站棚、門架吊桿、跨圖磚的正線腕臂。只在測試分頁攔截建模函式。"""
import argparse
import json
import os
from pathlib import Path

from scene_lifetime import LOAD, launch, sync_playwright
from t import U


PROBE = r"""
window.roofAudit={};
let inspectTile,inspectFaces,inspectPosts,inspectStart,inspectStage,inspectBeams,missedWires;
function beginStation(t){
  inspectTile=t;inspectFaces=[];inspectPosts=[];inspectStage='station';
  inspectBeams=[];missedWires=[];
  markRoof();
}
function markRoof(){
  inspectStart=new Map();
  for(const [id,b] of BK)inspectStart.set(id,b.i.length);
}
function captureRoof(){
  for(const [id,b] of BK){
    if(!/^(nlCeil|nlCast|nlTile|nlTin|nlStone|col|lamp|conc|corr|steel)\|/.test(id))continue;
    const p=b.p;
    for(let j=inspectStart.get(id)||0;j<b.i.length;j+=3){
      const i=b.i[j]*3,m=b.i[j+1]*3,n=b.i[j+2]*3;
      const x=p[i],z=p[i+2],a=p[m]-x,d=p[m+2]-z,c=p[n]-x,e=p[n+2]-z,D=a*e-d*c;
      if(Math.abs(D)<.6)continue;
      inspectFaces.push([x,z,a,d,c,e,D,p[i+1],p[m+1]-p[i+1],p[n+1]-p[i+1]]);
    }
  }
}
function keepPost(shape,x,z,lo,hi,r){
  if(!inspectTile||hi-lo<.6||r>.32||r<.018)return;
  let kind;
  // 依產生器及零件分辨桿件。一般月台樑柱、磁磚包覆、樓梯和欄杆不在內。
  if(inspectStage==='wire'){
    if(shape==='pole'||shape==='box:steel'&&hi-lo>4)kind='mast';
    else if((shape==='bar:steel'||shape==='bar:col')&&[.06,.075,.08].includes(r)
            &&hi-lo>1.2&&hi-lo<3.1)kind='hanger';
  }else if(inspectStage==='lamp'&&hi-lo>1.4)kind='lamp';
  else if(inspectStage==='station'&&(shape==='box:col'&&r===.05||shape==='cyl:col'&&r===.07)
          &&Math.abs(hi-lo-3.7)<.01)kind='lamp';
  else if(inspectStage==='board'&&r<=.11&&hi-lo>.7)kind='board';
  if(kind)inspectPosts.push([kind,x,z,lo,hi,r]);
}
// 從實際畫出的橫桿檢查連接。投影到吊桿局部座標，短接板須同時跨到前後下弦。
function checkHangers(t){
  const wh=wireH(t),faults=[],pairs=[],bases=t.cat.map(([x,z,nx,nz,H])=>[x,z,nx,nz,H,ptN(t,x,z)]);
  let count=0;
  for(const [kind,x,z,lo,hi,r] of inspectPosts){
    if(kind!=='hanger')continue;
    count++;
    const s=ptN(t,x,z);
    let base,best=Infinity;
    for(const b of bases){
      if(Math.abs(s-b[5])>35)continue;
      const d=Math.abs((x-b[0])*b[3]-(z-b[1])*b[2]);
      if(d<best){base=b;best=d}
    }
    if(!base){faults.push(['找不到門架',s]);continue}
    const [X,Z,nx,nz,H,station]=base,wire=wh(station)+H;
    const offset=(x-X)*nx+(z-Z)*nz;
    const level=wire+(r===.075?2.35:1.95);
    const project=p=>[(p[0]-x)*nx+(p[2]-z)*nz,(p[2]-z)*nx-(p[0]-x)*nz];
    const rails=[],ties=[];
    for(const [a,b] of inspectBeams){
      if(Math.abs(a[1]-level)>.065||Math.abs(b[1]-level)>.065)continue;
      const [u,v]=project(a),[p,q]=project(b);
      if(Math.abs(u-p)>1.7&&Math.min(u,p)<.03&&Math.max(u,p)>-.03&&Math.abs(v-q)<.1)
        rails.push((v+q)/2);
      if(Math.max(Math.abs(u),Math.abs(p))<r&&v*q<0)ties.push([Math.min(v,q),Math.max(v,q)]);
    }
    if(hi<level-.04||!ties.some(([l,h])=>rails.some(v=>v<-.12&&v>=l-.05)&&rails.some(v=>v>.12&&v<=h+.05)))
      faults.push(['吊桿未連到兩側下弦',s,offset]);
    if(lo<=wire)faults.push(['吊桿過低',s,offset]);
    if(!brOn&&s>560900&&s<561165&&offset>0&&offset<nOff(s))pairs.push([s,offset]);
  }
  return {count,pairs,faults,missedWires};
}
function checkStation(t){
  inspectTile=null;
  const names=LI.st.filter(q=>q.S[1]>=t.s[0]&&q.S[0]<=t.s[1]);
  const issues=[],counts={};
  for(const [kind,x,z,lo,hi,r] of inspectPosts){
    const [s,o]=offS(t,[x,z]);
    const st=names.find(q=>q.S[0]-40<=s&&q.S[1]+40>=s);
    if(!st||Math.abs(o)>65)continue;
    counts[kind]=(counts[kind]||0)+1;
    let hit=null;
    for(const [X,Z,a,b,c,d,D,y,f,h] of inspectFaces){
      for(const [ox,oz] of [[0,0],[r,0],[-r,0],[0,r],[0,-r]]){
        const u=((x+ox-X)*d-(z+oz-Z)*c)/D,v=((z+oz-Z)*a-(x+ox-X)*b)/D;
        if(u<0||v<0||u+v>1)continue;
        const level=y+u*f+v*h;
        if(level>=st.h+2.95&&level>lo+.13&&level<hi-.13){hit=level;break}
      }
      if(hit!==null)break;
    }
    if(hit!==null)issues.push([st.n,kind,...[s,o,lo,hi,hit].map(x=>+x.toFixed(3))]);
  }
  const id=(brS(t)?'branch':'main')+t.s[0];
  // 從蘇澳支線預載的共用區段不可覆蓋主線本身的量測值。
  if(!brOn||brS(t))roofAudit[id]={stations:names.map(q=>q.n),counts,issues,gates:checkHangers(t)};
  inspectFaces=inspectPosts=inspectStart=inspectBeams=null;
}
"""


def instrument(html):
    def hook(needle, start='', end=''):
        nonlocal html
        assert needle in html, needle
        html=html.replace(needle,start+needle+end,1)

    hook('function* buildTile(t) {',PROBE)
    call='stationRoof.build' if 'yield* stationRoof.build(t);' in html else 'brStation'
    hook('yield* '+call+'(t);','beginStation(t);','captureRoof();inspectStage=null;')
    hook('yield* catenary(t, S1, N1);',"inspectStage='wire';",'inspectStage=null;')
    hook('if (!hit) return;',"""if(!hit&&!brOn&&(Math.abs(to)<.3||Math.abs(to-nOff(q0))<.3))
           missedWires.push([q0,to]);""")
    hook('yield* signBoards(t);',"inspectStage='board';",'inspectStage=null;')
    hook('yield* north217(t);','markRoof();','captureRoof();checkStation(t);')
    if call=='stationRoof.build':
        hook('for (const draw2 of lamps) draw2();',"inspectStage='lamp';","inspectStage='station';")
    hook('function box(m, x, y, z, sx, sy, sz, yaw = 0, col = W1, us = 0, noB = true) {',
         end="keepPost('box:'+m,x,z,y,y+sy,Math.max(sx,sz)/2);")
    hook('function pole(x, z, y0, y1, r0, r1, c, n = 8) {',end="keepPost('pole',x,z,y0,y1,r0);")
    hook('var cylz = (m, x, z, y0, y1, r0, r1, c, n = 10) => {',
         end="keepPost('cyl:'+m,x,z,y0,y1,r0);")
    hook('function bar(m, a, q, w, col) {',
         end="""if(inspectStage==='wire'&&w>=.06&&Math.abs(a[1]-q[1])<.06)
             inspectBeams.push([a,q]);
           if(Math.hypot(q[0]-a[0],q[2]-a[2])<.18)
             keepPost('bar:'+m,a[0],a[2],Math.min(a[1],q[1]),Math.max(a[1],q[1]),w/2);""")
    return html


def scan(reverse):
    src=Path(os.environ.get('R3D',Path(__file__).resolve().parents[1]))
    html=instrument((src/'H/site/index.html').read_text())
    with sync_playwright() as pw:
        browser,page,errors=launch(pw,400,225)
        try:
            page.set_default_timeout(180000)
            page.route('**/index.html',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8'))
            page.goto(U)
            page.wait_for_function('window.W3?.ok&&window.roofAudit',polling=100)
            last=None
            for i in range(299):
                k=298-i if reverse else i
                s=576850 if k==297 else 579890 if k==298 else min(k*2400+1200,710600)
                line='suao' if k>=297 else 'south' if k<105 else 'southlink' if k<146 else 'taitung'
                if reverse:
                    line+='~r'
                if line!=last:
                    page.evaluate(LOAD,[line,s])
                    last=line
                else:
                    page.evaluate('s=>visit(s)',s)
                if i%40==0:
                    print('已掃',i+1,flush=True)
            assert not errors, errors[:4]
            return page.evaluate('roofAudit')
        finally:
            browser.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--reverse',action='store_true')
    parser.add_argument('--output',type=Path)
    args=parser.parse_args()
    data=scan(args.reverse)
    if args.output:
        args.output.write_text(json.dumps(data,ensure_ascii=False))
    stations={n for row in data.values() for n in row['stations']}
    hits=[x for row in data.values() for x in row['issues']]
    print(len(data),'圖磚',len(stations),'站',len(hits),'處',hits[:6])
    gates=[row['gates'] for row in data.values()]
    faults=[x for g in gates for x in g['faults']]
    missed=[x for g in gates for x in g['missedWires']]
    pairs=[x for g in gates for x in g['pairs']]
    print('門架吊桿',sum(g['count'] for g in gates),'異常',len(faults),faults[:3],
          '正線漏接',len(missed),missed[:3])
    assert len(data)==299 and len(stations)==153
    assert not hits
    assert not faults and not missed
    for s in (560919,560971,561016,561060,561107,561147):
        offsets=sorted(o for p,o in pairs if abs(p-s)<1)
        assert len(offsets)==2 and offsets[1]-offsets[0]>.8,(s,offsets)
