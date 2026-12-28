import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys,json,math,numpy as np,cv2;sys.argv0=sys.argv[:];A=sys.argv[:];sys.argv=A[:1]
sys.path.insert(0,(R3D+'/M'));import sat15
from PIL import Image
p=np.array(json.load(open((R3D+'/M/ns.json')))['p1']);c=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(p,axis=0).T))]);m=c>415000;p=p[m];c=c[m];t=np.arange(c[0],c[-1],2.);S=np.stack([np.interp(t,c,p[:,j]) for j in(0,1)],1)
sat15.S=S;sat15.c=t
out,s0,s1,o0,o1,px=A[1],*map(float,A[2:7]);co=(o0+o1)/2;w=(o1-o0)/2
n=np.gradient(S,axis=0);k=np.ones(40)/40;n=np.c_[np.convolve(n[:,0],k,'same'),np.convolve(n[:,1],k,'same')];n/=np.hypot(*n.T)[:,None]+1e-9
sat15.Zm=int(A[7]) if len(A)>7 else 18;sat15.S=S+np.c_[-n[:,1],n[:,0]]*co
g=float(A[8]) if len(A)>8 else 100;h=float(A[9]) if len(A)>9 else 10
im=sat15.strip(s0,s1,w,px).copy()
for s in np.arange(math.ceil(s0/g)*g,s1,g):X=int((s-s0)*px);cv2.line(im,(X,0),(X,im.shape[0]),(255,255,0),1);cv2.putText(im,str(int(s)),(X+3,14),0,.5,(255,255,0),1)
for o in np.arange(math.ceil(o0/h)*h,o1,h):Y=int((o-o0)*px);cv2.line(im,(0,Y),(6,Y),(255,60,60),2);cv2.putText(im,str(int(o)),(8,Y+5),0,.4,(255,60,60),1)
Image.fromarray(im).save(out,quality=88);print(im.shape)
