# pk24.py S0 S1 step O0 O1 [thr]：每段找出所有股道中心（兩條亮軌夾暗中心的樣板）；o 是衛星圖座標（未扣影像偏移）
from sat24 import *
from scipy.ndimage import gaussian_filter1d as gf
def peaks(a,b,st,o0,o1,px=12,z=20):
    R=[]
    for s0 in np.arange(a,b,120):
        e=min(b,s0+120);sat15.c=t;sat15.Zm=z;co=(o0+o1)/2;sat15.S=S+np.c_[-n[:,1],n[:,0]]*co
        I=np.asarray(sat15.strip(s0,e,(o1-o0)/2,px)).astype('f4').mean(2);h,W=I.shape;o=o0+(np.arange(h)+.5)/px;k=int(st*px)
        for x in range(0,W-k+1,k):
            g=np.median(I[:,x:x+k],1);g=g-gf(g,1.5*px);g=g/(gf(np.abs(g),4*px)+3);f=lambda d:np.interp(o+d,o,g)
            q=gf(np.minimum(f(-.55),f(.55))*1.0+.5*(f(-.55)+f(.55))-f(0)-.5*f(-1.05)-.5*f(1.05),.08*px);v=[(q[i],o[i]) for i in range(2,h-2) if q[i]>q[i-1] and q[i]>=q[i+1] and q[i]>TH]
            v.sort(reverse=True);K=[]
            for w,u in v:
                if all(abs(u-y)>2.2 for _,y in K):K.append((w,u))
            R.append((s0+(x+k/2)/px,sorted((round(float(u),1),round(float(w),1)) for w,u in K)))
    return R
if __name__=='__main__':
    a,b,st,o0,o1=map(float,sys.argv[1:6]);TH=float(sys.argv[6]) if len(sys.argv)>6 else 1.6
    for s,v in peaks(a,b,st,o0,o1):print(int(s),' '.join(f'{u}' if w>2.4 else f'({u})' for u,w in v))
