import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 全線淨空檢查：把每一塊地形、設備的三角形取樣，找出侵入正線車輛界限的東西
import sys,json;sys.path=[q for q in sys.path if q!="/tmp"];sys.path.insert(0,(R3D+"/H"))
from t import *
JS="""async(ti)=>{const G=__g(),F=__fn,D=W3._(),{TILES,PA,LI,gat,THREE}=D,T=(ti+.5)*LI.TL,P=F.M().t2p(W3.tOf(T));G.v=0;G.onc=null;G.nextOnc=1e12;G.pos=P;const dr=W3.draw;W3.draw=()=>{};let ok=0;for(let i=0;i<6000;i++){__step(1,16);G.pos=P;if(TILES.get(ti)?.state=='on'){ok=1;break}if(i%3==0)await new Promise(r=>setTimeout(r,1))}W3.draw=dr;if(!ok)return[['load',ti]];
 const t=TILES.get(ti),O=t.o,out=new Map,ax={};
 if(!window.__alt)for(const k of['S','N']){const p=PA[k],g=new Map;let a=k=='S'?t.s||[ti*LI.TL,(ti+1)*LI.TL]:null;const x0=O[0],z0=O[1];for(let i=0;i<p.n-1;i++){if(Math.abs(p.x[i]-x0)>1700||Math.abs(p.z[i]-z0)>1700)continue;const L=Math.hypot(p.x[i+1]-p.x[i],p.z[i+1]-p.z[i]),n=Math.max(1,Math.ceil(L/2));for(let q=0;q<n;q++){const f=q/n,x=p.x[i]+(p.x[i+1]-p.x[i])*f-x0,z=p.z[i]+(p.z[i+1]-p.z[i])*f-z0,K=Math.floor(x/4)*8192+Math.floor(z/4);let l=g.get(K);if(!l)g.set(K,l=[]);l.push([x,z,p.c[i]+L*f,(p.x[i+1]-p.x[i])/L,(p.z[i+1]-p.z[i])/L])}}ax[k]=g}
 if(window.__alt)for(const nm of window.__alt){const A=window.__paths?.[nm]||W3.altOf(nm),g=new Map,x0=O[0],z0=O[1];for(let i=0;i<A.X.length-1;i++){const X=A.X[i]-x0,Z=A.Z[i]-z0;if(Math.abs(X)>1700||Math.abs(Z)>1700)continue;const dx=A.X[i+1]-A.X[i],dz=A.Z[i+1]-A.Z[i],L=Math.hypot(dx,dz),K=Math.floor(X/4)*8192+Math.floor(Z/4);let l=g.get(K);if(!l)g.set(K,l=[]);l.push([X,Z,i*2+A.T0,dx/L,dz/L,A.h?A.s[i]:A.s[Math.min(A.s.length-1,Math.round(i/10))],A.h?.[i]])}ax[nm]=g}
 const KS=window.__alt||['S','N'];const near=(k,x,z)=>{const g=ax[k],I=Math.floor(x/4),J=Math.floor(z/4);let m=9,b=null;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const q of g.get((I+i)*8192+J+j)||[]){const d=(q[0]-x)**2+(q[1]-z)**2;if(d<m){m=d;b=q}}return b&&[b[2],-(x-b[0])*b[4]+(z-b[1])*b[3],b[5],b[6]]};
 const hS=s=>gat('S',s).h,v=new THREE.Vector3,M=new THREE.Matrix4;
 const chk=(x,y,z,nm)=>{for(const k of KS){const q=near(k,x,z);if(!q)continue;const h=y-(k.length>1?(q[3]??hS(q[2])):k=='S'?hS(q[0]):gat('N',PA.N.L-q[0]).h);if(h<.28||h>4.45)continue;const lim=h<1.12?1.48:1.5;if(Math.abs(q[1])<lim){const K=k+'|'+nm+'|'+Math.round((window.__paths?q[2]:q[0])/25)*25;const o=out.get(K)||[0,9,9,-9];o[0]++;o[1]=Math.min(o[1],Math.abs(q[1]));o[2]=Math.min(o[2],h);o[3]=Math.max(o[3],h);out.set(K,o)}}};
 t.g.updateWorldMatrix(true,true);const inv=new THREE.Matrix4().copy(t.g.matrixWorld).invert();
 t.g.traverse(o=>{if(!o.geometry||o.isLineSegments||o.isSprite)return;const g=o.geometry,p=g.attributes.position;if(!p||!p.array||g.index&&!g.index.array){out.set("X|free|0",[1,0,0,0]);return}const nm=(Object.entries(D.M||{}).find(e=>e[1]===o.material)||[o.material.map&&o.material.map.name||o.material.type+(o.isInstancedMesh?'#inst':'')])[0];o.updateWorldMatrix(true,false);const mats=[];if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);mats.push(new THREE.Matrix4().multiplyMatrices(inv,new THREE.Matrix4().multiplyMatrices(o.matrixWorld,M)))}}else mats.push(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));
  const ix=g.index;const nt=(ix?ix.count:p.count)/3;for(const m of mats){const e=m.elements,V=i=>[e[0]*p.getX(i)+e[4]*p.getY(i)+e[8]*p.getZ(i)+e[12],e[1]*p.getX(i)+e[5]*p.getY(i)+e[9]*p.getZ(i)+e[13],e[2]*p.getX(i)+e[6]*p.getY(i)+e[10]*p.getZ(i)+e[14]];
   for(let i=0;i<nt;i++){const a=V(ix?ix.getX(i*3):i*3),b=V(ix?ix.getX(i*3+1):i*3+1),c=V(ix?ix.getX(i*3+2):i*3+2);const lo=Math.min(a[1],b[1],c[1]),hi=Math.max(a[1],b[1],c[1]);if(hi-(-13)<.28||lo>4.6&&lo>0&&hS<0)continue;const L=Math.max(Math.hypot(a[0]-b[0],a[2]-b[2],a[1]-b[1]),Math.hypot(b[0]-c[0],b[2]-c[2],b[1]-c[1]),Math.hypot(c[0]-a[0],c[2]-a[2],c[1]-a[1]));if(!KS.some(k=>near(k,(a[0]+b[0]+c[0])/3,(a[2]+b[2]+c[2])/3))&&L<3)continue;const n=Math.min(24,Math.ceil(L/.8));for(let u=0;u<=n;u++)for(let w=0;w<=n-u;w++){const A=u/n,B=w/n,C=1-A-B;chk(a[0]*A+b[0]*B+c[0]*C,a[1]*A+b[1]*B+c[1]*C,a[2]*A+b[2]*B+c[2]*C,nm)}}}});
 return[...out].map(([k,v])=>[k,...v.map(x=>+x.toFixed(2))])}"""
if __name__=='__main__':
    a,b=int(sys.argv[1]),int(sys.argv[2]);R=[]
    with sync_playwright() as p:
        br,pg,er=launch(p,640,360);pg.evaluate(START,['taitung','f','local','蘇澳新','頭城','day','clear'])
        A=sys.argv[3:]
        if A:pg.evaluate('a=>{window.__alt=a}',A)
        for i in range(a,b):
            for r in pg.evaluate(JS,i):R.append([i]+r)
        print(er[:4])
    json.dump(R,open(f'/tmp/clear_{a}{len(sys.argv)}.json','w'),ensure_ascii=False)
    import collections
    c=collections.Counter(r[1].split('|')[1] if '|' in str(r[1]) else 'load' for r in R);print(len(R),c)
