import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 衛星照拉直成（里程×橫距）比對用，只看位置，不放進模擬器
import sys,math,io,urllib.request,numpy as np,cv2,os
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,(R3D+'/M'));os.chdir((R3D+'/M'))
import pickle,route
from PIL import Image
D=pickle.load(open('state.pkl','rb'));S=D['S'];c=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(S,axis=0).T))]);INV=route.pyproj.Transformer.from_crs(3826,4326,always_xy=True)
Zm=19;C='/tmp/satc';os.makedirs(C,exist_ok=True)
def tile(x,y):
    f=f'{C}/{Zm}_{x}_{y}.jpg'
    if not os.path.exists(f):
        for _ in range(4):
            try:b=urllib.request.urlopen(urllib.request.Request(f'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={Zm}',headers={'User-Agent':'Mozilla/5.0'}),timeout=20).read();open(f,'wb').write(b);break
            except Exception as e:pass
    try:return np.array(Image.open(f).convert('RGB'))
    except:return np.zeros((256,256,3),'u1')
def strip(s0,s1,w=45,px=4.):
    n=int((s1-s0)*px);m=int(2*w*px);ss=s0+(np.arange(n)+.5)/px;oo=-w+(np.arange(m)+.5)/px;i=np.interp(ss,c,np.arange(len(c)))
    x=np.interp(ss,c,S[:,0]);z=np.interp(ss,c,S[:,1]);x2=np.interp(ss+4,c,S[:,0])-np.interp(ss-4,c,S[:,0]);z2=np.interp(ss+4,c,S[:,1])-np.interp(ss-4,c,S[:,1]);l=np.hypot(x2,z2);dx,dz=x2/l,z2/l
    X=x[None]-dz[None]*oo[:,None];Z=z[None]+dx[None]*oo[:,None];lo,la=INV.transform(X.ravel()+190000,2580000-Z.ravel());N=2**Zm*256;u=(lo+180)/360*N;v=(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*N
    x0,x1,y0,y1=int(u.min()//256),int(u.max()//256),int(v.min()//256),int(v.max()//256);q=[(a,b) for a in range(x0,x1+1) for b in range(y0,y1+1)]
    need=set(zip((u//256).astype(int),(v//256).astype(int)));A=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256,3),'u1')
    with ThreadPoolExecutor(12) as ex:
        for (a,b),t in zip(q,ex.map(lambda q_:tile(*q_) if q_ in need else None,q)):
            if t is not None:A[(b-y0)*256:(b-y0+1)*256,(a-x0)*256:(a-x0+1)*256]=t
    return cv2.remap(A,(u-x0*256-.5).reshape(m,n).astype('f4'),(v-y0*256-.5).reshape(m,n).astype('f4'),cv2.INTER_LINEAR)
def sheet(rs,out,w=45,px=4.):
    ims=[]
    for a,b in rs:
        im=strip(a,b,w,px).copy()
        for s in range(int(math.ceil(a/50)*50),int(b),50):
            X=int((s-a)*px);cv2.line(im,(X,0),(X,10),(255,255,0),2);cv2.putText(im,str(s),(X+3,12),0,.45,(255,255,0),1)
        for o in range(-int(w//10*10),int(w),10):
            Y=int((o+w)*px);cv2.line(im,(0,Y),(6 if o else 40,Y),(255,60,60),1);cv2.putText(im,str(o),(8,Y+4),0,.36,(255,60,60),1)
        ims.append(im)
    W=max(i.shape[1] for i in ims);o=np.zeros((sum(i.shape[0]+4 for i in ims),W,3),'u1');y=0
    for i in ims:o[y:y+i.shape[0],:i.shape[1]]=i;y+=i.shape[0]+4
    Image.fromarray(o).save(out,quality=88);print(out,o.shape)
if __name__=='__main__':
    a=sys.argv;sheet([tuple(float(v) for v in q.split(',')) for q in a[2:]],a[1])
