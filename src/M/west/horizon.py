"""區間站外的遠山格網與西岸陸海界。只讀本版 PBF 及政府 20 m 網格。"""
from model import *

class Horizon:
    def __init__(self,a,dem):
        self.a=a;self.dem=dem;self.coast=None
        # 七堵－南樹林在共用的舊圖磚上。K 與 M 各自到端點就終止，
        # 不能把另一段正線上方當成遠山（例如順行進百福同時預讀到八堵）。
        self.shared=None
        if a.k in ('K','M'):
            old=old_axes()['S']
            self.shared=cKDTree(interp(old,np.arange(JOIN_K,JOIN_W+5,5)))
        # 沿正線法向與海岸線求交。使用地圖海岸線，不把水稻田或河口誤當臺灣海峽。
        if a.k in ('M','C'):
            groups=[]
            for line in (WORK/'context.ndjson').open():
                _,tags,p=json.loads(line)
                if tags.get('natural')=='coastline':groups.append(LineString(p))
            if not groups:return
            coast=shp.union_all(groups)
            s=np.arange(775500 if a.k=='M'else 808000,789600 if a.k=='M'else 844000,40)
            pts=a.xy(s)
            rays=shp.linestrings(np.stack((a.xy(s,55),a.xy(s,1400)),axis=1))
            shore=shp.distance(shp.points(pts),shp.intersection(rays,coast))
            mask=np.isfinite(shore)
            if not mask.any():return
            # 海岸不完整的地區只補相鄰小缺口，遠處不畫海。
            v=np.interp(s,s[mask],shore[mask])
            missing=cKDTree(s[mask,None]).query(s[:,None])[0]
            self.coast=(s,smooth(np.minimum(1800,v+np.maximum(0,missing-120)),2))
    def bound(self,s):
        if self.coast is None:return np.full_like(s,1e6)
        return np.interp(s,*self.coast,left=1e6,right=1e6)
    def mesh(self,o,l,r,step=150):
        """粗網格距離跟著鏡頭分塊。切分以最近軌心的里程決定，各塊的接縫共用相同格點。"""
        a=self.a;radius=4700
        low=np.floor((o-radius)/step).astype(int)*step
        hi=np.ceil((o+radius)/step).astype(int)*step
        p=np.mgrid[low[0]:hi[0]:step,low[1]:hi[1]:step].reshape(2,-1).T
        c=p+step/2
        s,y=a.so(c)
        h0,d=a.tree.query(c)
        ps=a.s[d]
        mask=(ps>=l)&(ps<r+.001)&(h0>=570)&(h0<3880)
        if self.shared is not None:
            keep=np.flatnonzero(mask)
            mask[keep]&=self.shared.query(c[keep])[0]>=570
        # 沿線的端部由銜接路段或站體接手，遠山不得跨過端部回到下一塊前景。
        if a.k=='C':mask&=ps>=789600
        p=p[mask]
        if not len(p):return np.empty((0,7))
        corner=(p[:,None,:]+np.array([[0,0],[step,0],[step,step],[0,step]])).reshape(-1,2)
        sep,idx=a.tree.query(corner)
        v=a.s[idx];zero=np.interp(v,a.step,a.zero)
        h=self.dem.at(corner)
        h=np.where(h>-120,h-zero,np.interp(v,a.step,a.floor-a.zero))
        h-=np.clip((1040-sep)/490,0,1)*60
        heights=h.reshape(-1,4)
        water=y[mask]>self.bound(s[mask])
        heights[water]=-np.interp(ps[mask][water],a.step,a.zero)[:,None]-1.2
        return np.c_[p-o,np.rint(heights),water.astype(int)]
