import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# sat24.py out S0 S1 O0 O1 px [zoom]：ns.json 原始里程
import sys,json,numpy as np,cv2,math;sys.path.insert(0,(R3D+'/M'));import sat15
from PIL import Image
p=np.array(json.load(open((R3D+'/M/ns.json')))['p1']);c=np.r_[0,np.hypot(*np.diff(p,axis=0).T).cumsum()];m=c>613000;p=p[m];c=c[m];t=np.arange(c[0],c[-1],2.);S=np.stack([np.interp(t,c,p[:,j]) for j in(0,1)],1)
n=np.gradient(S,axis=0);k=np.ones(60)/60;n=np.c_[np.convolve(n[:,0],k,'same'),np.convolve(n[:,1],k,'same')];n/=np.hypot(*n.T)[:,None]+1e-9
def im(s0,s1,o0,o1,px,z=19,g=20):
    sat15.c=t;sat15.Zm=z;co=(o0+o1)/2;sat15.S=S+np.c_[-n[:,1],n[:,0]]*co
    a=np.asarray(sat15.strip(s0,s1,(o1-o0)/2,px)).copy()
    for s in range(int(math.ceil(s0/50)*50),int(s1),50):X=int((s-s0)*px);cv2.line(a,(X,0),(X,a.shape[0] if s%100==0 else 8),(255,255,0),1);cv2.putText(a,str(s-600000),(X+2,10),0,.36,(255,255,0),1)
    for o in range(int(math.ceil(o0/g)*g),int(o1),g):Y=int((o-o0)*px);cv2.line(a,(0,Y),(a.shape[1],Y),(255,60,60) if o==0 else (120,60,60),1);cv2.putText(a,str(o),(3,Y+11),0,.36,(255,60,60),1)
    return a
if __name__=='__main__':
    A=[float(v) for v in sys.argv[2:7]];Image.fromarray(im(*A,int(sys.argv[7]) if len(sys.argv)>7 else 19)).save(sys.argv[1],quality=88)
