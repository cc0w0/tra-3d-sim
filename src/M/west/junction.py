"""成追線。保留兩個站各自的穿越股，不繞行彰化。"""
from model import *

def make():
    w,_=load();points=[]
    for key in 'SN':
        r=[]
        for i in JUNCTION[key]:
            v=w[i][1][::-1]
            if r:
                assert r[-1][0]==v[0][0],(i,v[0],r[-1])
                v=v[1:]
            r.extend(v)
        points.append(curve(np.asarray(r)[:,1:]))
    p,q=points
    nx=normal(p)
    gap=np.sum((project(p,q)-p)*nx,axis=1)
    st=json.loads(Path(__file__).with_name('stations.json').read_text())
    line=LineString(p);d=chain(p)
    anchors={n:line.project(Point(st[n])) for n in NAMES['L']}
    print('成追',[(n,round(s,2),np.interp(s,d,gap))for n,s in anchors.items()],np.percentile(gap,[0,25,75,100]))
    sep=smooth(np.clip(gap,3.95,17),7)
    # 追分兩站的成追股在站內靠近另一面。以圖面分股，站區寬度取兩股間平台。
    for n,u in anchors.items():
        sep=np.maximum(sep,3.95+5.4*blend(d,u-150,u+150,100))
    q=p+nx*sep[:,None]
    start=380*TL
    s=d+start;n=chain(q)+start
    a0=min(s);a1=max(s)
    meta=dict(start=a0,end=a1,station={n:start+v for n,v in anchors.items()},
              join=[0,0],bridges=[],tunnels=[],single=[])
    for i in JUNCTION['S']:
        t,v=w[i]
        if t.get('bridge')=='yes':
            a,b=sorted(start+line.project(Point(e[1:]))for e in (v[0],v[-1]))
            meta['bridges'].append([round(a,2),round(b,2)])
    np.savez_compressed(WORK/'L-track.npz',s=s,n=n,left=p,right=q,basis=d)
    (WORK/'L-meta.json').write_text(json.dumps(meta,ensure_ascii=False))
    ax=Axis('L')
    records,by=platforms(ax)
    heights(ax,DEM(),by)
    print(records)

if __name__=='__main__':make()
