import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys;sys.path=[q for q in sys.path if q!="/tmp"];sys.path.insert(0,(R3D+'/H'))
from t import *
F="""()=>{window.__cam=(cam,sc,T3,h)=>{window.__H=h;window.__SC=sc;window.__3=T3};
window.__scan=(p0,p1)=>{const M=__R3(),mp=M.map,st=.5,s0=Math.round(W3.sOf(mp.p2t(p0))),s1=Math.round(W3.sOf(mp.p2t(p1))),P=[],G=new Map,O=[-2.2,-1.1,0,1.1,2.2],H=__H;const n0=Math.floor((s1-s0)/st),n=n0*2;let mn=1e9;
 for(let i=0;i<n;i++){const k=i<n0?'S':'N',S=s0+(i%n0)*st,T=(H.T_of||W3.T_of)(k,S),q=H.gat(k,T);q.x=q.gx-H.OO[0];q.z=q.gz-H.OO[1];q.S=S;P.push(q);mn=Math.min(mn,q.h);O.forEach((o,j)=>{const x=q.x+q.nx*o,z=q.z+q.nz*o,c=Math.floor(x/4)+','+Math.floor(z/4);let L=G.get(c);if(!L)G.set(c,L=[]);L.push([x,z,i,j,q.h])})}
 const C=P.map(()=>0),W=P.map(()=>null);let X0=1e9,X1=-1e9,Z0=1e9,Z1=-1e9;for(const q of P){X0=Math.min(X0,q.x);X1=Math.max(X1,q.x);Z0=Math.min(Z0,q.z);Z1=Math.max(Z1,q.z)}
 const V=new __3.Vector3,im=new __3.Matrix4,mm=new __3.Matrix4;let nt=0;
 const tri=(a,b)=>{};
 __SC.updateMatrixWorld();__SC.traverse(m=>{if(!m.isMesh||!m.geometry.attributes.position)return;const mt=m.material;if(mt.isShaderMaterial||mt.transparent||mt.alphaTest>0)return;for(let q=m;q;q=q.parent)if(q.visible===false&&q!==m&&0)return;const g=m.geometry,p=g.attributes.position,ix=g.index,cnt=ix?ix.count:p.count,I=m.isInstancedMesh?m.count:1;if(I>1&&cnt>2000)return;
  for(let u=0;u<I;u++){mm.copy(m.matrixWorld);if(m.isInstancedMesh){m.getMatrixAt(u,im);mm.multiply(im)}const e=mm.elements;const xs=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);xs[i*3]=e[0]*x+e[4]*y+e[8]*z+e[12];xs[i*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13];xs[i*3+2]=e[2]*x+e[6]*y+e[10]*z+e[14]}
   for(let t=0;t<cnt;t+=3){const A=(ix?ix.getX(t):t)*3,B=(ix?ix.getX(t+1):t+1)*3,D=(ix?ix.getX(t+2):t+2)*3,ya=xs[A+1],yb=xs[B+1],yd=xs[D+1];if(Math.max(ya,yb,yd)<mn+4)continue;const xa=xs[A],za=xs[A+2],xb=xs[B],zb=xs[B+2],xd=xs[D],zd=xs[D+2],x0=Math.min(xa,xb,xd),x1=Math.max(xa,xb,xd),z0=Math.min(za,zb,zd),z1=Math.max(za,zb,zd);if(x1<X0-2||x0>X1+2||z1<Z0-2||z0>Z1+2)continue;const ar=(xb-xa)*(zd-za)-(xd-xa)*(zb-za);if(Math.abs(ar)<.02)continue;nt++;
    for(let cx=Math.floor(Math.max(x0,X0-3)/4);cx<=Math.floor(Math.min(x1,X1+3)/4);cx++)for(let cz=Math.floor(Math.max(z0,Z0-3)/4);cz<=Math.floor(Math.min(z1,Z1+3)/4);cz++){const L=G.get(cx+','+cz);if(!L)continue;for(const[x,z,i,j,h]of L){if(C[i]>>j&1)continue;const w1=((x-xa)*(zd-za)-(xd-xa)*(z-za))/ar,w2=((xb-xa)*(z-za)-(x-xa)*(zb-za))/ar;if(w1<0||w2<0||w1+w2>1)continue;const y=ya+w1*(yb-ya)+w2*(yd-ya)-h;if(y>4.3&&y<70){C[i]|=1<<j;W[i]=(mt.name||'')+y.toFixed(1)}}}}}});
 return P.map((q,i)=>C[i]?[+q.S.toFixed(1),C[i],W[i],i<n0?0:1]:0).filter(Boolean)}}"""
if __name__=='__main__':
    line,d,a,b_,out=sys.argv[1:6];lo,hi=(float(sys.argv[6]),float(sys.argv[7])) if len(sys.argv)>7 else (None,None)
    R=[];t0=time.time()
    with sync_playwright() as p:
        b,pg,er=launch(p,320,200);pg.set_default_timeout(150000)
        pg.evaluate('window.__keep=1');print(pg.evaluate(START,[line,d,'local' if line!='x' else 'local',a,b_,'day','clear']));pg.evaluate(F);pg.evaluate('()=>{window.NR=1}')
        p0,p1=pg.evaluate("()=>{const g=__g();window.__P1=g.sched[g.sched.length-1].st.pos;return[g.pos,window.__P1]}")
        if lo is not None:p0,p1=p0+lo,min(p1+300,p0+hi)
        x=p0-200;print(p0,p1,flush=True)
        while x<p1+300:
            pg.evaluate("async x=>{const g=__g();g.doors=false;g.v=0;g.pos=x;g.paused=false;for(let i=0;i<900;i++){g.pos=x;g.v=0;__step(1,1);window.__ns=i;if(i>3&&W3.prog(__R3().map.p2t(x))>.99)break;await new Promise(r=>setTimeout(r,2))}__step(2,1)}",x+500)
            pg.evaluate("async()=>{window.NR=0;__H.OO=null;for(let i=0;i<200&&!(window.__H&&__H.OO);i++){__step(1,16);await new Promise(r=>setTimeout(r,20))}window.NR=1}")
            ta=time.time();r=pg.evaluate("([a,b])=>__scan(a,b)",[x,x+1000]);R+=r;json.dump(R,open(out,'w'));print(pg.evaluate('__ns'),round(time.time()-ta,1),int(x),len(r),round(time.time()-t0),flush=True);x+=1000
        print(er[:3]);b.close()
