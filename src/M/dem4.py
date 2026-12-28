import numpy as np,math,io,urllib.request,os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
def get(zm,lo0,lo1,la0,la1,f):
    if os.path.exists(f):return
    n=2**zm;tx=lambda lo:int((lo+180)/360*n);ty=lambda la:int((1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n)
    x0,x1,y0,y1=tx(lo0),tx(lo1),ty(la1),ty(la0);A=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),'f4');miss=[]
    def g(q):
        x,y=q
        for _ in range(5):
            try:
                b=np.array(Image.open(io.BytesIO(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{zm}/{x}/{y}.png',timeout=30).read())).convert('RGB')).astype('f4');A[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=b[...,0]*256+b[...,1]+b[...,2]/256-32768;return
            except Exception as e:er=e
        miss.append((q,str(er)))
    with ThreadPoolExecutor(12) as ex:list(ex.map(g,[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]))
    print(A.shape,A.min(),A.max(),miss[:3]);np.savez_compressed(f,a=A,x0=x0,y0=y0,n=n)

get(14,121.02,121.36,22.79,23.26,'dem14c.npz');get(12,120.75,121.75,22.55,23.55,'dem12c.npz')
