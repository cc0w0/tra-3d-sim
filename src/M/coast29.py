"""修補南迴沿海原始地形的異常低值。以海面為基準，保留設計海床與有效岸坡。
先還原 H/site/t。可指定 --dem dem14.npz 重新取樣，無原始 DEM 時用相鄰有效格點內插。
"""
import argparse
import json
from pathlib import Path

import numpy as np
from scipy.ndimage import map_coordinates

TILES=Path(__file__).resolve().parents[1]/'H/site/t'


def land_sample(a,u,v):
    """陸地格網雙線性內插。四角有缺值時重新分配權重，無有效樣本時回到海平面。"""
    x=u.astype(int)
    y=v.astype(int)
    f=u-x
    g=v-y
    h=np.zeros_like(u,dtype=float)
    count=np.zeros_like(u,dtype=float)
    for i,wx in [(0,1-f),(1,f)]:
        for j,wy in [(0,1-g),(1,g)]:
            z=a[y+j,x+i]
            valid=np.isfinite(z)&(z>=-5)
            weight=wx*wy*valid
            h+=np.where(valid,z,0)*weight
            count+=weight
    return np.divide(h,count,out=np.zeros_like(h),where=count>0)


def sampler(path):
    import pyproj
    inv=pyproj.Transformer.from_crs(3826,4326,always_xy=True)
    with np.load(path) as d:
        a,n,x0,y0=d['a'],int(d['n']),int(d['x0']),int(d['y0'])

    def heights(x,z):
        lon,lat=inv.transform(x+190000,2580000-z)
        u=((np.asarray(lon)+180)/360*n-x0)*256-.5
        v=((1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)/2*n-y0)*256-.5
        return land_sample(a,np.clip(u,0,a.shape[1]-2),np.clip(v,0,a.shape[0]-2))
    return heights


def repair(tile,dem=None):
    m=tile.get('mt')
    if not m or not m.get('w'):return (0,0,0)
    step,cols,rows,water=m['w']
    x,z,nx,nz=m['g']
    h=np.array(m['h'],float).reshape(nz,nx)/10
    wnd=np.asarray(water,dtype=float).reshape(rows,cols)
    sea=map_coordinates(wnd,np.indices(h.shape)/step,order=1)
    def at(p,field):
        return map_coordinates(field,[(p[:,1]-z)/25,(p[:,0]-x)/25],order=1,mode='nearest')
    # mt2.py 的海床最深 18.25 m，粗海面容許額外內插誤差。
    bad=h<sea-24
    js,ii=np.where(bad)
    new=h.copy()
    if len(ii) and dem is not None:
        e=dem(x+ii*25+tile['o'][0],z+js*25+tile['o'][1])
        new[js,ii]=np.maximum(sea[js,ii]+.05,sea[js,ii]+e)
    else:
        for j,i in zip(js,ii):
            b=np.s_[max(0,j-2):j+3,max(0,i-2):i+3]
            r=(h[b]-sea[b])[(h[b]!=0)&~bad[b]]
            new[j,i]=sea[j,i]+max(.05,float(np.median(r)) if r.size else .05)
    m['h']=np.rint(new*10).astype(int).ravel().tolist()
    trees=roads=0
    if m['T']:
        p=np.asarray(m['T'],float)
        change=at(p,new-h)
        # 跟隨受影響的三角網格，近軌斷面上另外擺放的樹不動。
        for j in np.flatnonzero((change>0)&(p[:,4]<at(p,sea)-3)):
            m['T'][j][4]=round(float(at(p[j:j+1],new)[0]+1.05),1)
            trees+=1
    for r in m['rd']:
        p=np.asarray(r['p'])
        surface=at(p,sea)
        y=np.asarray(r['y'],float)
        invalid=y<surface-5
        if not invalid.any():continue
        # 道路原本有平滑處理，按相鄰有效點相對海面的高度銜接，避免路尾再次斷崖。
        distance=np.r_[0,np.linalg.norm(np.diff(p,axis=0),axis=1).cumsum()]
        dy=y-surface
        if (~invalid).any():
            yp=surface[invalid]+np.interp(distance[invalid],distance[~invalid],dy[~invalid])
        else:yp=surface[invalid]+.5
        y[invalid]=yp
        r['y']=np.round(y,2).tolist()
        roads+=int(invalid.sum())
    return (len(ii),trees,roads)


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--dem',type=Path)
    parser.add_argument('--check',action='store_true')
    args=parser.parse_args()
    dem=sampler(args.dem) if args.dem else None
    total=np.zeros(3,int)
    for i in range(104,146):
        path=TILES/f'{i}.json'
        tile=json.loads(path.read_text())
        result=repair(tile,dem)
        if any(result):
            print(i,result)
            total+=result
            if not args.check:
                assert not any(repair(tile,dem))
                out=path.with_suffix('.part')
                out.write_text(json.dumps(tile,ensure_ascii=False,separators=(',',':'),allow_nan=False))
                out.replace(path)
    print('地形、樹、道路',*total)
    if args.check and total.any():raise SystemExit(1)


if __name__=='__main__':main()
