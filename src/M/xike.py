"""七堵至汐科西正線。從 src/X/r25_b.json 接回 gen25 的 60 m 取樣範圍外的軌道。"""
import argparse
import json
from pathlib import Path

import numpy as np
from shapely.geometry import LineString, Point
from shapely.ops import substring

from route import P
from side29 import S, T, project, axis, intersect


def resample(line):
    # 保留原折點，長直線按既有側線的間隔細分。
    return np.array(line.segmentize(6).coords)


def cut_ground(t, points):
    # 沿用 groundfix.py 的路基高度和寬度。只處理靠西正線的格子，
    # 留下新七堵、新五堵隧道正上方的山體。
    m = t['mt']
    offsets = np.array([3.1,4.6,4.9,7,10,14,19,25,32,40,52])
    x0,z0,nx,nz = m['g']
    line = LineString(points)
    samples = np.array(line.segmentize(1).coords)
    so = np.array([project(S,q) for q in samples])
    for row in m['st']:
        subset = so[(so[:,0]>=row[0]-1) & (so[:,0]<=row[1]+1),1]
        if not len(subset):
            continue
        assert len(row)==7
        for k in (0,1):
            xs = offsets+row[3+k]
            lo = max(0, xs.searchsorted(min(subset)-2.8)-1)
            hi = min(len(xs),xs.searchsorted(max(subset)+2.8)+1)
            for j in range(lo,hi):
                if row[2]=='t' and offsets[j]<10:
                    continue
                y = row[5+k]
                y[11+j]=min(y[11+j],-.65)
    # 中心線和道床兩側都要取樣。當格網接點落在軌間，只查中心會漏掉相鄰格。
    tangent=np.gradient(samples,axis=0)
    tangent/=np.linalg.norm(tangent,axis=1)[:,None]
    normal=np.column_stack((-tangent[:,1],tangent[:,0]))
    for x,z in np.concatenate([samples+u*normal for u in (-2.8,0,2.8)])-t['o']:
        i,j=int((x-x0)//25),int((z-z0)//25)
        if 0<=i<nx-1 and 0<=j<nz-1 and m['t'][j*(nx-1)+i]!='.':
            for pos in (i+j*nx,i+j*nx+1,i+(j+1)*nx,i+(j+1)*nx+1):
                m['h'][pos]=min(-7,m['h'][pos])


def patch(tiles):
    data=json.loads((T.parents[2]/'X/r25_b.json').read_text())
    ways={r['id']:r for r in data['elements'] if r['type']=='way'}
    def way(number):
        return LineString([P(p['lon'],p['lat']) for p in ways[number]['geometry']])
    def path(i,j):
        return np.asarray(tiles[i]['R'][j]['p'])+tiles[i]['o']
    def local(i,coords):
        return np.round(coords-tiles[i]['o'],3).tolist()
    for i in (281,282):
        tiles[i]['R']=[r for r in tiles[i]['R'] if not r.get('westJoin')]
    # 西正線五堵隧道及貨場旁的明線，兩段在 OSM 共用同一個節點。
    first,last=194089101,395582823
    assert ways[first]['nodes'][-1]==ways[last]['nodes'][0]
    source=LineString([*way(first).coords,*list(way(last).coords)[1:]])
    left,right=path(281,0)[-1],path(282,1)[0]
    assert all(source.distance(Point(q))<.2 for q in (left,right))
    tail=substring(source,source.project(Point(left)),source.project(Point(right)))
    points=resample(tail)
    points[0],points[-1]=left,right
    s=np.array([project(S,q)[0] for q in points])
    assert np.all(np.diff(s)>0)
    j=s.searchsorted(tiles[282]['s'][0])
    for i,p in [(281,points[:j+1]),(282,points[j:])]:
        tiles[i]['R'].append(dict(p=local(i,p),g=0,e=1,h=None,westJoin=True))
    print('五堵補回長度',round(LineString(points).length,2),'m')
    for i in (280,281,282,283):
        tiles[i]['westBores']=[]
    # 洞口取圖資兩端，再投影回既有鋼軌。單線洞不改變行車股的隧道表。
    for number,ids in [(194095479,[(280,35)]),(194089101,[(281,0),(281,-1),(282,-1)])]:
        bore=way(number)
        assert ways[number]['tags']['tunnel']=='yes'
        chain=np.concatenate([path(i,k) for i,k in ids])
        line=LineString(chain)
        a,b=sorted(line.project(Point(q)) for q in [bore.coords[0],bore.coords[-1]])
        tube=resample(substring(line,a,b))
        tiles[ids[0][0]]['westBores'].append(local(ids[0][0],tube))
        print(ways[number]['tags']['name'],round(b-a,2),'m')
    for i,j in [(280,35),(281,0),(281,-1),(282,-1),(282,1),(283,2)]:
        p=path(i,j)
        so=np.array([project(S,q)for q in p])
        # 只在地形相交的部分降路基。主線高架段另依橋寬表處理。
        if i==282 and j==1:p=p[so[:,0]<677368]
        if i==283:p=p[so[:,0]>680700]
        cut_ground(tiles[i],p)
    # 汐止第二月台的外側軌在彎道中超出部分橋寬格。取每米斷面的外緣。
    t=tiles[283]
    rail=path(283,4)
    width=[]
    for s in range(679336,679940):
        o=intersect(rail,*axis(S,s))
        if o is not None:width.append([s,round(o+2.9,2)])
    t['westWidth']=width


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write',action='store_true')
    args=parser.parse_args()
    tiles={i:json.loads((T/f'{i}.json').read_text()) for i in range(280,284)}
    patch(tiles)
    for i,t in tiles.items():
        file=T/f'{i}.json'
        if t==json.loads(file.read_text()):continue
        print('需更新',i)
        if args.write:
            tmp=file.with_suffix('.part')
            tmp.write_text(json.dumps(t,ensure_ascii=False,allow_nan=False,separators=(',',':')))
            tmp.replace(file)
