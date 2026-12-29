"""重算新營順行待避與田中、南靖兩方向的側線。先還原 H/site/t 圖磚再執行。
S、N 各用自己的弧長，逆行往右為正。只改列出的路徑，不改正線及車站停點。
"""
import json
from functools import lru_cache
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree

SRC=Path(__file__).resolve().parents[1]
T=SRC/'H/site/t'
L=json.loads((T/'line.json').read_text())
SIDE=SRC/'H/ref/side.json'


def decode(k):
    p=np.asarray(L[k],float).reshape(-1,2).cumsum(0)/50
    c=np.r_[0,np.linalg.norm(np.diff(p,axis=0),axis=1).cumsum()]
    d=L['dc'][k]
    c+=np.interp(np.arange(len(c))/250,np.arange(len(d)),d)
    return p,c,cKDTree(p)


S,N=decode('S'),decode('N')


def axis(path,dist):
    p,c,_=path
    i=c.searchsorted(dist)
    v=p[i+2]-p[i-3]
    v/=np.linalg.norm(v)
    centre=p[i-1]+(p[i]-p[i-1])*((dist-c[i-1])/(c[i]-c[i-1]))
    return centre,v,np.array([-v[1],v[0]])


def project(path,point):
    _,c,tree=path
    u=c[tree.query(point)[1]]
    for _ in range(3):
        a,d,n=axis(path,u)
        u+=(point-a)@d
    return u,(point-a)@n


@lru_cache(None)
def rail(i,j):
    t=json.loads((T/f'{i:02d}.json').read_text())
    return np.asarray(t['R'][j]['p'])[:,:2]+t['o']


def intersect(points,p,d,n):
    u=(points-p)@d
    js=np.where((u[:-1]*u[1:]<=0)&(u[:-1]!=u[1:]))[0]
    if not len(js):return None
    i=js[0]
    return (points[i]+(points[i+1]-points[i])*u[i]/(u[i]-u[i+1])-p)@n


def blend(a,b,f):
    f=min(1,max(0,f))
    return a+(b-a)*f*f*(3-2*f)


def offset(s,name):
    p,d,n=axis(S,s)
    i=N[2].query(p)[1]
    main=intersect(N[0][i-30:i+31],p,d,n)
    if name=='新營':
        # 順行待避在 1B。北端圖磚 43 的 R12，南端圖磚 44 的 R11。
        # 同時有逆行列車時，2A 的進路及兩端的互鎖由 sg.js 控制。
        edge=intersect(rail(43,12) if s<105300 else rail(44,11),p,d,n)
        if edge is not None:return min(main,max(0,edge))
        return main if s<104856 or s>106341 else 0.
    # 田中與南靖的袋狀待避股在圖磚 11 的 R0 和圖磚 38 的 R1。
    # 兩端回到 N。逆行跨到 N 的渡線缺圖資，僅在兩端加平滑漸變，留作查證。
    tan=name=='田中'
    track=intersect(rail(11,0) if tan else rail(38,1),p,d,n)
    if track is not None:
        a,b=(27434,28076) if tan else (91271,92016)
        return blend(main,track,min(s-a,b-s)/18)
    return main


def make(name,reverse):
    start,end={'新營':(104828,106373),'田中':(27205,28239),'南靖':(91131,92150)}[name]
    if reverse:
        a,b={'新營':(104828,106373),'田中':(27408,28098),'南靖':(91240,92042)}[name]
        start,end=[N[1][-1]-project(N,axis(S,s)[0])[0] for s in [b,a]]
    t0=int(start//4*4)
    values=[]
    for t in range(t0,int(end//4*4)+5,4):
        if reverse:
            p,d,n=axis(N,N[1][-1]-t)
            s=project(S,p)[0]
            # 投影到 N 的法線，避免彎道和兩股漸分處的里程偏差。
            for _ in range(3):
                base,_,v=axis(S,s)
                pt=base+offset(s,name)*v
                s+=(p-pt)@d
            x=(p-pt)@n
        else:
            a,b,c,d=(27216,27392,28084,28224) if name=='田中' else (91152,91249,92026,92135)
            x=offset(t,name)
            if t<b:x=blend(0,x,(t-a)/(b-a))
            if t>c:x=blend(x,0,(t-c)/(d-c))
        values.append(x)
    # 取樣以 4 公尺為一格，將岔尖的折角分攤至前後兩格。
    y=np.convolve(values,np.array([1,2,3,2,1])/9,mode='same')
    v=np.rint(y*100).astype(int).tolist()
    assert abs(v[0])+abs(v[-1])<=2 and max(abs(np.diff(v)))<70,(name,v[0],v[-1])
    v[0]=v[-1]=0
    return [t0,v,'I' if reverse and name!='新營' else 'L',1 if reverse else 2]


def museum(reverse):
    # 左邊軌道按 sig.js mfaS 原有的影片配置，右邊取圖磚 77 第 0 股。
    if not reverse:
        values=[]
        for s in range(186446,187011,4):
            full=-9.65+(s-186575)*.006 if s<186758 else -8.55-(s-186758)*.0095
            x=blend(0,full,(s-186446)/134) if s<186758 else blend(full,0,(s-186872)/138)
            values.append(round(100*x))
        return [186446,values,'I',1]
    a=rail(77,0)
    start,finish=sorted(N[1][-1]-project(N,p)[0] for p in a[[0,-1]])
    t0=int(start//4*4)-12
    values=[]
    for t in range(t0,int(finish//4*4)+17,4):
        p,d,n=axis(N,N[1][-1]-t)
        x=intersect(a,p,d,n)
        values.append(-(x or 0))
    y=np.convolve(values,[.1,.2,.4,.2,.1],mode='same')
    return [t0,np.rint(y*100).astype(int).tolist(),'I',1]


def main():
    data=json.loads(SIDE.read_text())
    for name,rev in [('新營',True),('田中',False),('田中',True),('南靖',False),('南靖',True)]:
        key=('Wr|' if rev else 'Wf|')+name
        data[key]=make(name,rev)
    for rev in [False,True]:
        data[('Wr|' if rev else 'Wf|')+'美術館']=museum(rev)
    SIDE.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))


if __name__=='__main__':main()
