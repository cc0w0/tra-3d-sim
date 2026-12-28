import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 林邊：停靠車走第二月台（島式）。Wf＝逆行岔到西正線（N 那股）、Wr＝順行岔到西副正線、Wp＝順行通過走第一月台側正線（S 那股）
import json,numpy as np
from shapely.geometry import LineString,Point
from shapely.ops import linemerge,unary_union
ns=json.load(open((R3D+'/M/ns.json')));S=np.array(ns['p1'],float);N=np.array(ns['p2'],float)
def cum(P,o=26.5):return np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]-o
cS=cum(S)
R3=__import__('re');NL=580257.6572642921
c0=np.array([S[np.searchsorted(cS,240760)]])[0];jn=np.argmin(np.hypot(*(N-c0).T))
# N 弧長（跟遊戲同一個原點）：用總長對齊
cN=cum(N,0);offN=cN[-1]-NL;print('N 原點差',offN)
d=[];R=[]
for i in(99,100,101):
    t=json.load(open(f'{R3D}/H/site/t/{i}.json'));ox,oz=t['o']
    for r in t['R']:R.append(LineString([(q[0]+ox,q[1]+oz) for q in r['p']]))
def prof(A,cA,s0,s1,B,step=4):
    out=[]
    for s in np.arange(s0,s1+.1,step):
        x,z=np.interp(s,cA,A[:,0]),np.interp(s,cA,A[:,1]);x2,z2=np.interp(s+1,cA,A[:,0]),np.interp(s+1,cA,A[:,1]);dx,dz=x2-x,z2-z;h=np.hypot(dx,dz);dx/=h;dz/=h;nx,nz=-dz,dx
        g=LineString([(x-nx*16,z-nz*16),(x+nx*16,z+nz*16)]).intersection(B)
        if g.is_empty:out.append((s,None));continue
        o=[(p.x-x)*nx+(p.y-z)*nz for p in(g.geoms if hasattr(g,'geoms') else [g]) if p.geom_type=='Point'];out.append((s,min(o,key=abs) if o else 0.))
    return out
i0,i1=np.searchsorted(cS,[239800,241900]);LNs=LineString(N[jn-1200:jn+1200])
a=prof(S,cS,239900,241800,LNs);print('S→N',[(int(s),None if o is None else round(o,2)) for s,o in a][::12])
r100=[r for r in R if r.distance(Point(c0))<40];print('R 長',[round(r.length) for r in r100])
cNr=NL-(cN-offN);Nr=N[::-1];cr=cNr[::-1]  # 順行里程
sN=np.interp(0,[0],[0]);T0=cr[len(N)-1-jn];print('順行 T',T0)
b=prof(Nr,cr,T0-900,T0+900,linemerge(r100) if len(r100)>1 else r100[0]);print('N→R',[(int(s),None if o is None else round(o,2)) for s,o in b][::12])
LSs=LineString(S[max(0,np.searchsorted(cS,239700)):np.searchsorted(cS,241900)])
c=prof(Nr,cr,T0-1000,T0+1000,LSs);print('N→S',[(int(s),None if o is None else round(o,2)) for s,o in c][::12])
import pickle;pickle.dump((a,b,c),open('/tmp/lb.pkl','wb'))
def build(a,lo=.05):
    a=[(s,o) for s,o in a];ii=[i for i,(s,o) in enumerate(a) if o is not None and abs(o)>lo];i0,i1=ii[0],ii[-1]
    s0=a[i0][0];V=[a[i][1] if a[i][1] is not None else a[i-1][1] for i in range(i0,i1+1)]
    def ext(v0,v1):   # 從端點用岔道斜率收回 0
        k=max(.045,min(.12,abs(v0-v1)/4));o=[];x=abs(v0);sg=np.sign(v0)
        while x>k*4:x-=k*4*(1 if x>.8 else .6);o.append(sg*max(x,0))
        return o+[0,0]
    A=ext(V[0],V[1]);B=ext(V[-1],V[-2]);V=A[::-1]+V+B;s0-=4*len(A);s0=int(round(s0/2)*2)
    w=np.array(V,float);w=np.convolve(np.r_[0,0,w,0,0],[.1,.2,.4,.2,.1],'same')[2:-2];w[0]=w[-1]=0
    return s0,[int(round(v*100)) for v in w]
LN2=LineString(N[max(0,jn-1600):jn+1200]);LS2=LineString(S[np.searchsorted(cS,238200):np.searchsorted(cS,241900)])
o=json.load(open((R3D+'/H/ref/side.json')))
sm=lambda u:(lambda t:t*t*(3-2*t))(min(1,max(0,u)))
# 衛星圖：站北兩組渡線，S→N 在原始里程 239735～239830、N→S 在 239640～239690（弧長減 26.5）
a=[(s,None if v is None else v*sm((s-239704)/98)) for s,v in prof(S,cS,239700,241400,LN2)]
c=[(T,None if v is None else v*sm((340787-T)/52)) for T,v in prof(Nr,cr,T0-800,340792,LS2)]
for k,q,sd in(('Wf|林邊',a,'I'),('Wr|林邊',b,'I'),('Wp|林邊',c,'L')):
    s0,V=build(q);o[k]=[s0,V,sd,1];print(k,s0,s0+4*len(V),V[::12],max(abs(x-y) for x,y in zip(V,V[1:])))
json.dump(o,open((R3D+'/H/ref/side.json'),'w'),ensure_ascii=False,separators=(',',':'))
