import sys,numpy as np,cv2;import satq;from satq import sat15
from PIL import Image
# satr.py out S0 S1 O0 O1 px ：可指定左右不對稱範圍
out,s0,s1,o0,o1,px=sys.argv[1],*map(float,sys.argv[2:7]);c=(o0+o1)/2;w=(o1-o0)/2
import math
S=sat15.S.copy();n=np.gradient(S,axis=0);k=np.ones(400)/400;n=np.c_[np.convolve(n[:,0],k,'same'),np.convolve(n[:,1],k,'same')];n/=np.hypot(*n.T)[:,None]+1e-9
sat15.Zm=int(sys.argv[7]) if len(sys.argv)>7 else 18;sat15.S=S+np.c_[-n[:,1],n[:,0]]*c
im=sat15.strip(s0,s1,w,px).copy()
for s in range(int(math.ceil(s0/200)*200),int(s1),200):X=int((s-s0)*px);cv2.line(im,(X,0),(X,im.shape[0]),(255,255,0),1);cv2.putText(im,str(s),(X+3,14),0,.5,(255,255,0),1)
for o in range(int(math.ceil(o0/200)*200),int(o1),200):Y=int((o-o0)*px);cv2.line(im,(0,Y),(im.shape[1],Y),(255,60,60),1);cv2.putText(im,str(o),(3,Y+14),0,.5,(255,60,60),1)
Image.fromarray(im).save(out,quality=88);print(im.shape)
