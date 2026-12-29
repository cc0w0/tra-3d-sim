"""北迴站名牌、217 次沿線平交道路面及場景回收檢查，只在 DBG 版執行。"""
import json
import os
from pathlib import Path
import sys

SRC = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SRC/'H'))
from t import START, launch, sync_playwright

# 先記錄每塊讀入的圖資。畫面仍要保留模型，已完成建模的原始 JSON 可以回收。
WATCH = """() => {
 const parse=JSON.parse;
 window.rawTiles=[];window.roads=new Map;window.__keep=1;
 JSON.parse=function(text,...args){
   const data=parse(text,...args);
   if(data?.o&&data?.R&&data?.s){
     rawTiles.push([data.s[0]/2400,new WeakRef(data)]);
     // 只留下道路中心線的座標，不能藉此持有原始圖磚。
     for(const g of data.XG)Object.defineProperty(g,'approaches',{configurable:true,set(value){
       roads.set(this.s,Object.values(value).map(({path,dir,edge,start})=>({path,dir,edge,start})));
       delete this.approaches;this.approaches=value;
     }});
   }
   return data;
 };
 W3.draw=()=>{};
}"""

SCAN = """async i=>{
 const D=W3._(),T=(i+.45)*D.LI.TL;
 const G=__g();G.paused=true;G.pos=__fn.M().t2p(T);G.v=0;
 for(let j=0;;j++){
   W3.tick(T,36,0,.18);
   if(j>2&&D.TILES.get(i)?.state==='on'&&W3.ready(T)&&[...D.TILES.values()].every(t=>t.state==='on'))break;
   if(j>2000)throw Error('圖磚建模逾時 '+i);
   if(j%3===0)await new Promise(resolve=>setTimeout(resolve,6));
 }
 const t=D.TILES.get(i),signs=[],crossings=[],samples=[];
 const names=new Map(Object.entries(t.panels||{}).filter(([k])=>k.startsWith('linkName:')).map(([k,m])=>[m,k]));
 let worst=0;
 t.g.traverse(o=>{
   if(!o.isMesh)return;
   if(!Number.isFinite(o.geometry.boundingSphere?.radius??0))throw Error('模型半徑 '+i);
   if(!names.has(o.material))return;
   const x=o.position.x+t.o[0],z=o.position.z+t.o[1],key=names.get(o.material);
   let err=Infinity,s=T;
   for(let a=i*D.LI.TL;a<=(i+1)*D.LI.TL;a+=50){
     const p=D.gat('S',a),d=(p.gx-x)**2+(p.gz-z)**2;
     if(d<err){err=d;s=a}
   }
   for(let j=0;j<5;j++){
     const q=D.gat('S',s);s+=(x-q.gx)*q.dx+(z-q.gz)*q.dz;
   }
   const p=D.gat('S',s),n=(x-p.gx)*p.nx+(z-p.gz)*p.nz;
   const nx=Math.sin(o.rotation.y),nz=Math.cos(o.rotation.y),d=Number(key.split(':').pop());
   const dot=nx*p.dx+nz*p.dz;
   worst=Math.max(worst,Math.abs(dot));
   if(Math.abs(dot)>.003||d*(nx*p.nx+nz*p.nz)<.9999||o.material.side!==D.THREE.FrontSide)
      throw Error('站牌方向 '+[i,s,key,dot]);
   if(!o.material.map.image.width||!o.material.map.image.height)throw Error('空白站牌 '+key);
   const label=key.slice(9,key.lastIndexOf(':'));
   if(label==='dongaoStep')return; // 梯間單面「1月台」導引牌
   signs.push([label,d,s,n,o.position.y,o.geometry.parameters.width,o.geometry.parameters.height]);
 });
 for(const X of t.xs){
   const g=X.g;
   if(g.s<500608||g.s>707446)continue;
   const p=D.gat('S',g.s),back=D.gat('N',g.sn);
   if(Math.hypot(p.gx-g.x-t.o[0],p.gz-g.z-t.o[1])>.06)throw Error('道口與逆行股不合 '+g.n);
   if(!g.t.some(v=>Math.hypot(back.gx-g.x-t.o[0]-g.dx*v,back.gz-g.z-t.o[1]-g.dz*v)<.12))
     throw Error('道口與順行股不合 '+g.n);
   if(!X.arms.length||!X.lamps.length)throw Error('缺少遮斷桿、警報燈 '+g.s);
   crossings.push([g.n,g.s,g.t,X.arms.length,X.lamps.length]);
   const routes=roads.get(g.s)||[];
   if(routes.length!==2)throw Error('未找到兩側道路 '+g.n);
   const sample=(x,z,distance)=>{
     samples.push({x,z,distance,name:g.n,road:-Infinity,ground:-Infinity});
   };
   for(const {dir,path,edge,start} of routes){
     for(let d=edge+.5;d<start;d+=.75)sample(g.x+g.dx*dir*d,g.z+g.dz*dir*d,dir*d);
     let d=start;
     for(let j=1;j<path.length&&d<75;j++){
       const [x,z]=path[j-1],u=path[j][0]-x,v=path[j][1]-z,l=Math.hypot(u,v);
       for(let s=.32;s<l;s+=1)for(const w of [-.32,0,.32]){
         const k=w*g.w/l;
         sample(x+s*u/l-k*v,z+s*v/l+k*u,dir*(d+s));
       }
       d+=l;
     }
   }
 }
 // 逐三角形比較實際模型的路面和地表高度，涵蓋雙側引道、中心及兩輪跡。
 const ground=new Set(['grass','earth','rice','cnp','ground','nlForest','crop','urban','paddy','pond']);
 const road=new Set(['asph','road1','road2']);
 const grid=new Map,key=(x,z)=>x*8192+z;
 for(const q of samples){
   const k=key(Math.floor(q.x/6),Math.floor(q.z/6));
   if(!grid.has(k))grid.set(k,[]);
   grid.get(k).push(q);
 }
 if(samples.length)t.g.traverse(obj=>{
   if(!obj.isMesh||obj.isInstancedMesh)return;
   const mat=Object.keys(D.M).find(k=>D.M[k]===obj.material);
   const attr=road.has(mat)?'road':ground.has(mat)?'ground':null;
   if(!attr)return;
   const p=obj.geometry.attributes.position.array,idx=obj.geometry.index.array;
   for(let i=0;i<idx.length;i+=3){
     const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;
     const x=p[a],z=p[a+2],u=p[b]-x,v=p[b+2]-z,r=p[c]-x,s=p[c+2]-z,d=u*s-v*r;
     if(Math.abs(d)<1e-6)continue;
     const x0=Math.floor((x+Math.min(0,u,r))/6),x1=Math.floor((x+Math.max(0,u,r))/6);
     const z0=Math.floor((z+Math.min(0,v,s))/6),z1=Math.floor((z+Math.max(0,v,s))/6);
     for(let X=x0;X<=x1;X++)for(let Z=z0;Z<=z1;Z++){
       const list=grid.get(key(X,Z));if(!list)continue;
       for(const q of list){
         const e=q.x-x,f=q.z-z,B=(e*s-f*r)/d,C=(f*u-e*v)/d;
         if(B<-.0001||C<-.0001||B+C>1.0001)continue;
         q[attr]=Math.max(q[attr],p[a+1]*(1-B-C)+p[b+1]*B+p[c+1]*C);
       }
     }
   }
 });
 const gaps=samples.filter(q=>!isFinite(q.road)||q.ground>q.road+.002);
 return {i,worst,signs,crossings,roadSamples:samples.length,gaps};
}"""

def main():
    cfg=json.loads((SRC/'M/b217.json').read_text())
    with sync_playwright() as pw:
        b,page,errors=launch(pw,568,320,is_mobile=True,has_touch=True)
        page.set_default_timeout(180000)
        try:
            cdp=page.context.new_cdp_session(page)
            page.evaluate(WATCH)
            page.evaluate(START,['taitung','f','local','花蓮','樹林','day','rain'])
            rows=[]
            for i in range(208,295):
                r=page.evaluate(SCAN,i)
                rows.append(r)
                if i%4==3 or i in (241,294):
                    cdp.send('HeapProfiler.collectGarbage')
                    held=page.evaluate("rawTiles.filter(([,r])=>r.deref()).map(([n])=>n)")
                    assert not held,('原始圖磚未回收',held)
                print(i,'牌面',len(r['signs']),'平交道',len(r['crossings']),'道路',r['roadSamples'],
                      '遮住或缺口',len(r['gaps']),flush=True)
            sampled=set(page.evaluate("rawTiles.map(([n])=>n)"))
            missing=set(range(208,295))-sampled
            assert not missing,('未取樣',sorted(missing))
            print('花蓮至樹林 87 塊建模原始資料回收通過')
            assert not errors,errors[:4]
        finally:
            b.close()
    # 同一里程可能在兩座島式月台各有一面雙面牌，依牌面法向及橫距逐一配對。
    if os.getenv('SCENE_REPORT'):
        Path(os.environ['SCENE_REPORT']).write_text(json.dumps(rows,ensure_ascii=False,indent=1))
    boards=[];walls=[]
    for r in rows:
        walls.extend(face for face in r['signs'] if face[0].startswith('wall'))
        faces=[face for face in r['signs'] if not face[0].startswith('wall')]
        assert len(faces)%2==0,r
        for a,b in zip(faces[::2],faces[1::2]):
            assert (a[1],b[1])==(-1,1) and a[0]==b[0],(a,b)
            limit=5.7 if a[0].startswith('column') else 1.8
            assert abs(a[2]-b[2])<.02 and 0<b[3]-a[3]<limit and a[4:]==b[4:],(a,b)
            boards.append((a[0],a[2],(a[3]+b[3])/2))
    assert len(boards)>=61,len(boards)
    assert sum(k=='column蘇澳新' for k,s,x in boards)==2
    assert any(k=='小牌永樂' for k,s,x in boards)
    assert sorted((w[0],w[1]) for w in walls)==[('wall和仁',1),('wall永樂',-1)],walls
    lines=json.loads((SRC/'H/site/t/line.json').read_text())
    assert [v[3] for v in lines['mt'] if 660050<v[0]<660600]==['柑坪隧道','龍鎮隧道','龍潭隧道']
    extents={row['n']:row['S'] for row in lines['st']}
    for station in ('花蓮','北埔','景美','新城','崇德','和仁','和平','漢本','武塔','南澳','東澳','永樂','蘇澳新'):
        a,b=extents[station]
        assert any(a<=s<=b and (station in k or station=='東澳' and k=='dongaoName')
                   for k,s,x in boards),station
    crossings=[x for r in rows for x in r['crossings']]
    assert sum(c[1]<580134 for c in crossings)==len(cfg['crossings']),crossings
    assert len(crossings)==44 and any(c[0]=='逢甲路' for c in crossings),crossings
    for key,(_,s,_) in cfg['crossings'].items():
        match=[x for x in crossings if x[1]<580134 and x[0].removesuffix('平交道')==key]
        assert len(match)==1 and abs(match[0][1]-s)<10,(key,match)
        assert len(match[0][2])>=2,(key,match)
    gaps=[q for r in rows for q in r['gaps']]
    assert not gaps,(len(gaps),gaps[:3])
    print('雙面站牌及柱牌',len(boards),'單面牆牌及柱牌',len(walls),'法線沿軌分量最大值',max(r['worst'] for r in rows),
          '平交道',len(crossings),'路面取樣',sum(r['roadSamples'] for r in rows))

if __name__=='__main__':main()
