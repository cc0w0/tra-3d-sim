import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 在壓縮衛星圖上追軌道中心：guess(里程→橫距) ± 範圍內找「兩條鋼軌」的樣子，動態規劃連成平滑線
import sys;_A=sys.argv[:];sys.argv=_A[:1]
sys.path.insert(0,(R3D+'/M'))
import numpy as np,json,math,sat15,cv2
from scipy.ndimage import gaussian_filter1d as gf
def setup(ns=(R3D+'/M/ns.json')):
    p=np.array(json.load(open(ns))['p1']);c=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(p,axis=0).T))]);m=c>449000;p=p[m];c=c[m];t=np.arange(c[0],c[-1],2.);S=np.stack([np.interp(t,c,p[:,j]) for j in(0,1)],1)
    n=np.gradient(S,axis=0);k=np.ones(40)/40;n=np.c_[np.convolve(n[:,0],k,'same'),np.convolve(n[:,1],k,'same')];n/=np.hypot(*n.T)[:,None]+1e-9;sat15.c=t;sat15.S=S;sat15.Zm=19;return S,n,t
def prof(a,b,co,w,st=5,px=10):
    S,n,t=_G;sat15.S=S+np.c_[-n[:,1],n[:,0]]*co;C=[]
    for s in range(int(a),int(b),200):
        e=min(b,s+200);im=np.asarray(sat15.strip(s,e,w,px)).astype('f4').mean(2);h,W=im.shape;k=int(st*px);W=W//k*k;C.append(np.median(im[:,:W].reshape(h,W//k,k),axis=2))
    return np.concatenate(C,1)
def track(G,a,b,R=1.1,st=5,px=10,pen=30.,w=None):
    lo=min(v for s,v in G)-3;hi=max(v for s,v in G)+3;co=(lo+hi)/2;w=(hi-lo)/2;I=prof(a,b,co,w,st,px);h,W=I.shape;o=lo+(np.arange(h)+.5)/px
    I=I-gf(I,1.6*px,axis=0);I=I/(I.std(0)+4);f=lambda d:np.stack([np.interp(o+d,o,I[:,i]) for i in range(W)],1)
    I=gf(I,.12*px,axis=0);sc=-(f(-.53)+f(.53))+f(0)+.5*f(-1.15)+.5*f(1.15);sc=np.abs(gf(sc,2,axis=1))
    s=a+(np.arange(W)+.5)*st;g=np.interp(s,[q[0] for q in G],[q[1] for q in G]);sc=sc-np.abs(o[:,None]-g[None])**2*.35;sc[np.abs(o[:,None]-g[None])>R]=-99
    D=sc[:,0].copy();B=[];K=3
    for i in range(1,W):
        c=np.stack([np.roll(D,d)-pen*(d/px)**2*.5 for d in range(-K,K+1)]);j=c.argmax(0);B.append(j-K);D=c.max(0)+sc[:,i]
    y=[int(D.argmax())]
    for d in B[::-1]:y.append(int(np.clip(y[-1]-d[y[-1]],0,h-1)))
    return s,o[np.array(y[::-1])]
_G=setup()
