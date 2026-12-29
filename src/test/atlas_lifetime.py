"""DBG 版。用相同路標輸入切換原圖集與裁去留白的圖集，比對像素與實際 WebGL 取樣。"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'H'))
from t import launch, sync_playwright


CHECK = """async ([line,s])=>{
  const {THREE,ren,TILES}=W3._();
  ren.shadowMap.enabled=false;
  ren.setPixelRatio(1);
  ren.setSize(480,240,false);
  const gl=ren.getContext();
  function sample(map,uv){
    // 同一張圖集取三個牌面，分別正面、偏轉 65 度、反面，並在三種距離看。
    const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,2,.1,100);
    const mat=new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide,toneMapped:false});
    const g=new THREE.BufferGeometry(),vertices=[],coords=[],indices=[];
    for(let col=0;col<9;col++)for(let row=0;row<3;row++){
      const i=Math.floor((uv.length/8-1)*(col%3)/2)*8;
      const z=[2,5,20][row],angle=[0,65,180][Math.floor(col/3)]*Math.PI/180;
      const x=(col-4)*.25*z,y=(1-row)*.37*z,k=vertices.length/3;
      for(const [dx,dy] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        vertices.push(x+dx*.18*Math.cos(angle),y+dy*.21,-z+dx*.18*Math.sin(angle));
      }
      coords.push(...uv.slice(i,i+8));
      indices.push(k,k+1,k+2,k,k+2,k+3);
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(coords,2));
    g.setIndex(indices);
    sc.background=new THREE.Color(0x121f2a);
    sc.add(new THREE.Mesh(g,mat));
    ren.render(sc,cam);
    const data=new Uint8Array(480*240*4);
    gl.readPixels(0,0,480,240,gl.RGBA,gl.UNSIGNED_BYTE,data);
    mat.dispose();g.dispose();
    if(!data.some((v,i)=>v!==data[i%4]))throw Error('沒有畫出牌面');
    return data;
  }
  async function collect(full){
    const proto=window.testAtlas.prototype,orig=proto.texture;
    if(full)proto.texture=function(b,an){
      const t=new THREE.CanvasTexture(this.c);
      t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=an;
      return t;
    };
    try{
      __ll(line);
      const T=W3.tOf(s);
      for(let i=0;;i++){
        W3.tick(T,40,0,.2);
        if(i>3&&W3.ready(T)&&[...TILES.values()].every(t=>t.state==='on'))break;
        if(i>1500)throw Error('圖磚載入逾時 '+s);
        if(i%4===0)await new Promise(r=>setTimeout(r,4));
      }
      const rows=[];
      for(const [i,t] of TILES)t.g.traverse(m=>{
        if(!m.userData.tx)return;
        const map=m.material.map,c=map.image,w=c.width,h=c.height,uv=m.geometry.attributes.uv.array;
        const xy=Array.from(uv,(v,j)=>j%2?(1-v)*h:v*w);
        const right=Math.min(w,1+Math.ceil(Math.max(...xy.filter((_,j)=>j%2===0))));
        const bottom=Math.min(h,1+Math.ceil(Math.max(...xy.filter((_,j)=>j%2===1))));
        rows.push({i,w,h,xy,an:map.anisotropy,lit:m.material.isMeshBasicMaterial,
          pixels:c.getContext('2d').getImageData(0,0,right,bottom).data,view:sample(map,uv)});
      });
      return rows;
    }finally{proto.texture=orig}
  }
  const before=await collect(true),after=await collect(false),results=[];
  const diff=(a,b)=>a.length===b.length?a.reduce((n,v,j)=>n+(v!==b[j]),0):Infinity;
  if(!before.length||before.length!==after.length)throw Error('路標圖集數量不符');
  for(const [index,a] of before.entries()){
    const b=after[index];
    if(a.i!==b.i||a.an!==b.an||a.lit!==b.lit)throw Error('路標材質設定改變');
    results.push({i:a.i,lit:!!a.lit,old:a.w*a.h*4/1048576,new:b.w*b.h*4/1048576,
      uv:diff(a.xy,b.xy),pixels:diff(a.pixels,b.pixels),view:diff(a.view,b.view),
      maxDelta:a.view.reduce((n,v,j)=>Math.max(n,Math.abs(v-b.view[j])),0)});
  }
  return results;
}"""


def main():
    with sync_playwright() as pw:
        b, page, errors = launch(pw,480,240,is_mobile=True)
        try:
            page.set_default_timeout(180000)
            # 測試頁只在記憶體開放圖集類別。正式程式不加偵錯介面。
            html = Path(__file__).resolve().parents[1]/'H/site/index.html'
            body = html.read_text().replace('var Atlas = class {', 'var Atlas = window.testAtlas = class {')
            assert 'window.testAtlas =' in body, '請先編 DBG 版'
            page.route('**/index.html',lambda route:route.fulfill(body=body,content_type='text/html; charset=UTF-8'))
            page.reload()
            page.wait_for_function('window.__raf && window.W3 && W3.ok && !!window.testAtlas', polling=150)
            data=[]
            for case in [('south',180840),('south~r',182000),('taitung',349600),
                         ('taitung',686440),('taitung',696840),('taitung~r',685680)]:
                rows=page.evaluate(CHECK,list(case))
                print(case, json.dumps(rows),flush=True)
                data.extend(rows)
            print('畫布 MiB 加總',sum(r['old'] for r in data),sum(r['new'] for r in data))
            assert not errors,errors[:4]
            assert any(r['lit'] for r in data)
            assert any(r['new'] < r['old'] for r in data)
            assert all(r['uv'] == r['pixels'] == 0 for r in data)
            # UV 由原來的 1024 高換算到新高度，三角形片段內插允許最多 1 級量化誤差。
            assert all(r['maxDelta'] <= 1 for r in data)
        finally:
            b.close()


if __name__ == '__main__':
    main()
