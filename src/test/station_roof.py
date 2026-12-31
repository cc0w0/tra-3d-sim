"""DBG。量測已生成的桿件和站棚三角面。只在測試分頁攔截建模函式。"""
import argparse
import json
import os
from pathlib import Path

from scene_lifetime import LOAD, launch, sync_playwright
from t import U


PROBE = r"""
window.roofAudit={};
let inspectTile,inspectFaces,inspectPosts,inspectStart,inspectStage;
function beginStation(t){
  inspectTile=t;inspectFaces=[];inspectPosts=[];inspectStage='station';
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
    else if(shape==='bar:steel'&&r===.08&&hi-lo>1.8)kind='hanger';
  }else if(inspectStage==='lamp'&&hi-lo>1.4)kind='lamp';
  else if(inspectStage==='station'&&(shape==='box:col'&&r===.05||shape==='cyl:col'&&r===.07)
          &&Math.abs(hi-lo-3.7)<.01)kind='lamp';
  else if(inspectStage==='board'&&r<=.11&&hi-lo>.7)kind='board';
  if(kind)inspectPosts.push([kind,x,z,lo,hi,r]);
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
  roofAudit[id]={stations:names.map(q=>q.n),counts,issues};
  inspectFaces=inspectPosts=inspectStart=null;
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
         end="""if(Math.hypot(q[0]-a[0],q[2]-a[2])<.18)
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
    assert len(data)==299 and len(stations)==153
    assert not hits
