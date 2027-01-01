"""內政部 2026 版 TWD97 / TWVD2001 地形高程。工程橋面、軌頂另行估計。"""
from pathlib import Path
import os,sys,zipfile
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from b28cfg import WORK
from scipy.ndimage import map_coordinates, distance_transform_edt

STEP=20
X0,Z0=-12000,-218000
W,D=8001,7301

def prepare():
    a=np.full((D,W),-10000,dtype='f4')
    years=set()
    seen=set()
    for f in sorted(WORK.glob('分幅_*20MDEM(2026).zip')):
        with zipfile.ZipFile(f) as z:
            for info in z.infolist():
                if not info.filename.endswith('.grd')or info.filename in seen:continue
                seen.add(info.filename)
                hdr=z.read(info.filename[:-3]+'hdr').decode('cp950','replace').splitlines()
                years.add(hdr[19])
                arr=np.fromstring(z.read(info),dtype='f8',sep=' ').reshape(-1,3)
                if not len(arr):continue
                x,y,h=arr.T
                i=np.rint((x-190000-X0)/STEP).astype(int)
                j=np.rint((2580000-y-Z0)/STEP).astype(int)
                mask=(i>=0)&(i<W)&(j>=0)&(j<D)&(h>-30)&(h<4000)
                a[j[mask],i[mask]]=h[mask]
        print(f.stem,len(seen),flush=True)
    print('dates',sorted(years)[:3],sorted(years)[-3:], 'valid',int((a>-1000).sum()))
    np.save(WORK/'dtm.npy',a)
class DEM:
    def __init__(self):
        self.a=np.load(WORK/'dtm.npy',mmap_mode='r')
    def at(self,pts,raw=False):
        xy=np.asarray(pts,dtype=float)
        v=(xy.reshape(-1,2)-[X0,Z0])/STEP
        h=map_coordinates(self.a,[v[:,1],v[:,0]],order=0 if raw else 1,cval=-10000)
        return h.reshape(xy.shape[:-1])
if __name__=='__main__':prepare()
