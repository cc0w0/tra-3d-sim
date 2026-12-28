import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 第 22～25 批：從設定檔排出各站股道圖（左到右；S＝本股、N＝對向、P＝月台、x＝其他股），再把彎道、坡度接到 glue.js
import json,re,sys,bisect,numpy as np
sys.path.insert(0,R3D+'/M');import b24cfg as B;from cfg25 import J
ed=lambda v,s,n:-1.6 if v=='S' else n-1.6 if v=='N' else float(np.interp(s,*zip(*v))) if isinstance(v,(list,tuple)) else v
w=json.load(open(R3D+'/M/w21.json'));NO=lambda s:float(np.interp(s,*w));PX={**B.PX,**J['PX']};LL=B.L+J['L'];A={};BK={}
for n,q in PX.items():
    m=(max(min(a for a,*_ in q),0)+max(b for _,b,*_ in q))/2;it=[(0,'S'),(NO(m),'N')]
    for a,b,l,r in q:it.append(((ed(l,m,NO(m))+ed(r,m,NO(m)))/2,'P'))
    for t in LL:
        if t[0][0]<m<t[-1][0]:
            o=float(np.interp(m,[x for x,_ in t],[y for _,y in t]))
            if all(abs(o-x)>2.4 for x,k in it if k!='P'):it.append((o,'x'))
    s=''.join(k for _,k in sorted(it));i,j=s.index('S'),s.index('N');s=s[max(0,i-5):j+6];A[n]=s;BK[n]=s[::-1].translate(str.maketrans('SN','NS'))
print(A)
p=R3D+'/H/glue.js';g=open(p,encoding='utf8').read();a=g.index('const LY15={S:{');b=g.index('\n',a);L=g[a:b];f=lambda d:','.join(f"{k}:'{v}'" for k,v in d.items())
if '雙溪' not in L:
    i=L.index("},N:{");L=L[:i]+','+f(A)+L[i:];i=L.rindex("'}}");L=L[:i+1]+','+f(BK)+L[i+1:]
g=g[:a]+L+g[b:]
if '--curve' in sys.argv:
    from curv15 import curves,path
    ns=np.array(json.load(open(R3D+'/M/ns.json'))['p1']);nc=np.r_[0,np.hypot(*np.diff(ns,axis=0).T).cumsum()];a_,c_=path('S');END=c_[-1]
    C=[[int(x),int(y),int(round(r)),d] for x,y,r,d in curves('S',614260,END-100)];from scipy.spatial import cKDTree
    m=c_>612000;T=cKDTree(a_[m]);cm=c_[m];R=[]
    for k in(24,25,26,27):
        for s,v in json.load(open(f'{R3D}/M/rp{k}.json')):
            if s>614000 and s%200==0 or k==24 and s>614000:R.append([round(float(cm[T.query([np.interp(s,nc,ns[:,0]),np.interp(s,nc,ns[:,1])])[1]])),v])
    R=sorted({r[0]:r for r in R}.values());R=[r for i,r in enumerate(R) if i==0 or r[0]>R[i-1][0]+50]
    for nm,new,cut in(('CV15',C,614260),('RP15',R,614000)):
        i=g.index('const '+nm+'=')+len('const '+nm+'=');j=g.index(';\n',i);O=[q for q in json.loads(g[i:j]) if q[0]<cut]+new;g=g[:i]+json.dumps(O,separators=(',',':'))+g[j:];print(nm,len(new),new[-1],'最小半徑',min(q[2] for q in C))
open(p,'w',encoding='utf8').write(g)

if '--curve' in sys.argv:   # 地下段斷面：每 10 公尺的左右牆位置、是不是車站
    q=lambda s:float(cm[T.query([np.interp(s,nc,ns[:,0]),np.interp(s,nc,ns[:,1])])[1]]);a0,b0=next((a,b) for a,b,_,n,*_ in J['TUN'] if n=='臺北地下段');O=[]
    for s in np.arange(a0-20,b0+21,10.):
        n=NO(s);l,r=[-3.1],[n+3.1];st=0
        for t in LL:
            if t[0][0]-15<s<t[-1][0]+15:
                o=float(np.interp(s,[x for x,_ in t],[y for _,y in t]))
                if abs(o)>34:continue
                l.append(o-3.1);r.append(o+3.1)
        for k,v in PX.items():
            for a,b,x,y in v:
                if a-12<s<b+12:
                    x,y=ed(x,s,n),ed(y,s,n)
                    st=1;l.append(x-.3);r.append(y+.3)
        O.append([q(s),min(l),max(r),st])
    A_=np.array(O);from scipy.ndimage import minimum_filter1d as mi,maximum_filter1d as ma
    L_,R_=mi(A_[:,1],5),ma(A_[:,2],5);U=[[round(float(x),1),round(float(y),2),round(float(z),2),int(k)] for x,y,z,k in zip(A_[:,0],L_,R_,A_[:,3])];U=[u for i,u in enumerate(U) if i==0 or u[0]>U[i-1][0]]
    json.dump(U,open(R3D+'/H/ref/ug25.json','w'),separators=(',',':'));print('地下斷面',len(U),'最寬',max(u[2]-u[1] for u in U))
    # 高架、橋面寬度：照每 40 公尺內最外側的股道
    BW=[]
    for a,b,_ in J['BR']:
        k=max(1,round((b-a)/40))
        for i in range(k):
            u,v=a+(b-a)*i/k,a+(b-a)*(i+1)/k;l,r=[0],[NO(x) for x in np.linspace(u-10,v+10,7)]
            for t in LL:
                for x in np.linspace(max(u,t[0][0]),min(v,t[-1][0]),5) if t[0][0]<v and t[-1][0]>u else []:
                    o=float(np.interp(x,[p for p,_ in t],[p for _,p in t]))
                    if abs(o)<26:l.append(o);r.append(o)
            for q_ in PX.values():
                for c,d,x,y in q_:
                    if c<v and d>u:m=(u+v)/2;l.append(ed(x,m,NO(m)));r.append(ed(y,m,NO(m)))
            BW.append([round(q(u),1),round(q(v),1),round(min(l)-3.3,1),round(max(r)+3.3,1)])
    json.dump(BW,open(R3D+'/M/bw25.json','w'),separators=(',',':'))
    print('橋面',len(BW))
