import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 雙線樣板：同時找左股中心 o 與右股 o+w，動態規劃連成平滑線（只用來量位置）
import sys;sys.path.insert(0,(R3D+'/M'))
import numpy as np,json,sat15
from scipy.ndimage import gaussian_filter1d as gf
p=np.array(json.load(open((R3D+'/M/ns.json')))['p1']);c=np.r_[0,np.hypot(*np.diff(p,axis=0).T).cumsum()];m=c>613000;p=p[m];c=c[m];t=np.arange(c[0],c[-1],2.);S=np.stack([np.interp(t,c,p[:,j]) for j in(0,1)],1)
n=np.gradient(S,axis=0);k=np.ones(40)/40;n=np.c_[np.convolve(n[:,0],k,'same'),np.convolve(n[:,1],k,'same')];n/=np.hypot(*n.T)[:,None]+1e-9;sat15.c=t;sat15.S=S;sat15.Zm=19
def run(a,b,st=5,px=8,lo=-9,hi=16,R=6,pen=22.,W=(3.7,3.9,4.1,4.3,4.5,4.8)):
    co=(lo+hi)/2;w=(hi-lo)/2;sat15.S=S+np.c_[-n[:,1],n[:,0]]*co;C=[]
    for s in np.arange(a,b,200):
        e=min(b,s+200);im=np.asarray(sat15.strip(s,e,w,px)).astype('f4').mean(2);h,Wd=im.shape;k=int(st*px);Wd=Wd//k*k;C.append(np.median(im[:,:Wd].reshape(h,Wd//k,k),axis=2))
    I=np.concatenate(C,1);h,Wd=I.shape;o=lo+(np.arange(h)+.5)/px;I=I-gf(I,1.6*px,axis=0);I=I/(I.std(0)+4);I=gf(I,.12*px,axis=0);f=lambda d:np.stack([np.interp(o+d,o,I[:,i]) for i in range(Wd)],1)
    one=-(f(-.53)+f(.53))+f(0)+.5*f(-1.15)+.5*f(1.15)
    g=lambda q,d:np.stack([np.interp(o+d,o,q[:,i]) for i in range(Wd)],1)
    V=np.stack([np.abs(one)*.0+gf(one+g(one,d),2,axis=1) for d in W]);V=np.maximum(V,-V*.8);sc=V.max(0);wi=np.array(W)[V.argmax(0)]
    s=a+(np.arange(Wd)+.5)*st;sc=sc-o[:,None]**2*.01;sc[np.abs(o)>R]=-99
    D=sc[:,0].copy();B=[];K=3
    for i in range(1,Wd):
        cc=np.stack([np.roll(D,d)-pen*(d/px)**2*.5 for d in range(-K,K+1)]);j=cc.argmax(0);B.append(j-K);D=cc.max(0)+sc[:,i]
    y=[int(D.argmax())]
    for d in B[::-1]:y.append(int(np.clip(y[-1]-d[y[-1]],0,h-1)))
    y=np.array(y[::-1]);return s,o[y],wi[y,np.arange(Wd)],sc[y,np.arange(Wd)]
if __name__=='__main__':
    a,b=map(float,sys.argv[1:3]);s,v,w,q=run(a,b);v=gf(v,3);json.dump(dict(S=[[float(x),float(y)] for x,y in zip(s,v)],N=[[float(x),float(y+z)] for x,y,z in zip(s,v,w)]),open('/tmp/ov.json','w'));print([(int(x),round(float(y),1),float(z),round(float(e),1)) for x,y,z,e in zip(s,v,w,q)][::10])
