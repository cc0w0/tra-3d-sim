"""美術館。實際進兩座島式月台的外股，檢查站台面、外緣牆與警示燈。"""
from loopmeet import START,launch,sync_playwright

PROBE="""()=>{
  const F=__fn,G=__g(),M=F.M(),D=W3._(),{THREE:T}=D;
  const e=G.sched.find(q=>q.st.n==='美術館'),key=F.sideK('美術館');
  if(!e.taihi||e.st.side!=='I'||!G.sidings.some(r=>r.p===e.st.pos))throw Error('待避進路 '+key);
  const lane=__yard.sdOff(key),tile=D.TILES.get(77),p=M.pl['美術館'],o=tile.o;
  const root=tile.g;root.updateWorldMatrix(true,true);
  const lamp=D.M['rl美術館'+M.k];
  if(!lamp)throw Error('無月台警示燈');
  const all=[],edges=[0,0];
  root.traverse(m=>{
    if(!m.isMesh||m.isInstancedMesh||m.isSprite||m.material.transparent)return;
    all.push(m)
  });
  for(let k=0;k<8;k++){
    const t=p.p+38+k*(p.q-p.p-76)/7,q=D.gat(M.k,t),side=lane(t);
    if(!(side<-8&&side>-12))throw Error('外股偏移 '+side);
    const point=(u,y)=>new T.Vector3(q.gx-o[0]+root.position.x+q.nx*u,q.h+y,q.gz-o[1]+root.position.z+q.nz*u);
    const ray=(start,dir,range)=>new T.Raycaster(start,dir,0,range).intersectObjects(all,false);
    for(const [i,v]of [side+2.37,-2.37].entries()){
      const hits=ray(point(v,1.32),new T.Vector3(0,-1,0),.36);
      if(hits.some(x=>Math.abs(x.point.y-q.h-1.08)<.04))edges[i]++;
    }
    const wall=ray(point(side+3,2.45),new T.Vector3(-q.nx,0,-q.nz),2.82);
    if(wall.length)throw Error('外側乘降面遭牆遮住 '+key+' '+t);
  }
  if(edges.some(n=>n!==8))throw Error(key+' 月台邊緣缺面 '+edges);
  return [key,e.taihi.k,edges];
}"""

if __name__=='__main__':
    with sync_playwright() as pw:
        b,p,errors=launch(pw,800,450)
        try:
            p.evaluate('window.__keep=1')
            for no,dir,a,z,other in [('3217','f','左營','鼓山','123'),('3198','r','鼓山','左營','304')]:
                p.evaluate(START,[no,'south',dir,a,z,'w',True])
                p.evaluate("""async()=>{
                  const M=__fn.M(),a=M.pl['美術館'],S=(a.p+a.q)/2;
                  for(let i=0;i<1500;i++){
                    W3.tick(S,42,0,.12);
                    if(W3.ready(S)&&W3._().TILES.get(77)?.state==='on')return;
                    await new Promise(r=>setTimeout(r,3));
                  }
                  throw Error('美術館未載入')
                }""")
                key,train,edges=p.evaluate(PROBE)
                assert train==other,(key,train)
                print(no,key,train,edges)
            assert not errors,errors[:3]
        finally:b.close()
