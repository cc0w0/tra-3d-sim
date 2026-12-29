"""補足十輛 EMU900 對標時的月台面。保留原始軌道、道岔、已量得的停車標和雨棚。

在還原圖磚後執行。預設列差異，--write 同時更新 JSON 及供遊戲載入的 JS。
"""
import argparse
import json
from pathlib import Path

import numpy as np
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

from xg217 import SRC, axis


# 站名、使用股、圖磚內月台、月台在里程遞增時的左右、補至的弧長範圍、月台外緣。
# 位置為遊戲的最小容車範圍，並非現場月台全長。S、N 分別沿各自弧長取樣。
# 嘉北順行從小里程端補，避開木材廠道口。彰化順行避開另一端的分岔。
EXTENTS = [
    ('彰化', 'N', 3, 1, 1365.1, 1579.1, 3.2),
    ('大村', 'S', 0, -1, 12541.2, 12755.2, 7.7),
    ('大村', 'N', 1, 1, 12586.5, 12800.5, 7.7),
    ('石龜', 'S', 1, -1, 62576.5, 62790.5, 7.7),
    ('石龜', 'N', 0, 1, 62614.8, 62828.8, 7.7),
    ('嘉北', 'S', 0, -1, 79625.8, 79839.8, 7.5),
    ('嘉北', 'N', 1, 1, 79631.8, 79845.8, 7.5),
    ('中里', 'S', 0, 1, 591912.5, 592138.1, 6.6),
    ('二結', 'S', 0, 1, 593178.2, 593400.1, 6.6),
    ('四城', 'S', 0, -1, 602580.0, 602796.0, 6.8),
    ('石城', 'S', 0, 1, 632736.9, 632961.5, 6.8),
    ('牡丹', 'S', 1, -1, 650504.0, 650727.0, 5.5),
    ('三貂嶺', 'S', 0, -1, 654026.0, 654276.0, 5.1),
    ('三貂嶺', 'N', 1, 1, 654089.0, 654304.0, 4.6),
    ('百福', 'S', 1, 1, 675078.0, 675318.7, 6.6),
    ('松山', 'S', 1, -1, 688221.0, 688553.5, 9.7),
    ('板橋', 'S', 1, -1, 701780.4, 702012.1, 12.7),
    ('板橋', 'N', 0, 1, 701754.7, 701977.7, 8.2),
    ('浮洲', 'S', 0, 1, 704255.8, 704488.5, 6.6),
    ('浮洲', 'N', 0, -1, 704279.9, 704494.0, 6.6),
    ('樹林', 'S', 0, -1, 707110.0, 707445.8, 5.6),
]


def platform(tile, key, name, index, side, first, last, width, paths, branch):
    origin = tile['o']
    data = tile['plat'][index]
    deck = Polygon(data['p']).buffer(0)
    pts, distances = paths[key]
    sl = slice(np.searchsorted(distances, first-110), np.searchsorted(distances, last+110))
    points, arc = pts[sl]-origin, distances[sl]
    along = LineString(points)
    raw = np.r_[0, np.linalg.norm(np.diff(points, axis=0), axis=1).cumsum()]

    def station(p):
        return np.interp(along.project(Point(p)), raw, arc)

    extent = [station(p) for p in deck.exterior.coords]
    if first >= min(extent)-.1 and last <= max(extent)+.1:
        return

    # 使用原有軌道（含側線）作為裁切界線。只補露天或地下的月台面和緣線。
    rails = [LineString(p[(s>first-260)&(s<last+260)]-origin) for p,s in paths.values()]
    rails += [LineString(r['p']) for r in tile['R'] if len(r['p'])>1 and not r['g']]
    clear = unary_union([r.buffer(1.59) for r in rails if r.distance(deck)<85])
    if along.distance(deck)>21:
        raise ValueError((name,key,'未找到原月台'))

    for direction,(a,b) in enumerate([(first,min(extent)+1.5),(max(extent)-1.5,last)]):
        if b-a<1.6:
            continue
        ts=np.linspace(a,b,max(3, int(np.ceil((b-a)/1.4))+1))
        def center(s):
            return np.column_stack([np.interp(s,arc,col) for col in points.T])
        p=center(ts)
        tangent=center(ts+3)-center(ts-3)
        normal=tangent[:,::-1]*[-1,1]/np.linalg.norm(tangent,axis=1)[:,None]
        if name=='板橋' and key=='N':
            # 順行在板橋經停靠股，沿 Tr|板橋，而非直通的正線。
            start,offsets,*_=branch
            offset=-np.interp((distances[-1]-ts-start)/4,np.arange(len(offsets)),offsets)/100
            p+=normal*offset[:,None]
            tangent=np.gradient(p,axis=0)
            normal=tangent[:,::-1]*[-1,1]/np.linalg.norm(tangent,axis=1)[:,None]
        def strip(x,y):
            return Polygon(np.vstack([p+normal*side*x,(p+normal*side*y)[::-1]])).buffer(0)
        extra=strip(1.62,width).difference(clear)
        # 板橋順行另一股岔線會切過外側，只取與原月台相連的部分。
        if extra.geom_type=='MultiPolygon':
            extra=unary_union([part for part in extra.geoms if part.intersects(deck)])
        joined=deck.union(extra)
        if joined.geom_type!='Polygon' or joined.interiors or extra.is_empty:
            raise ValueError((name,key,'月台無法接合',a,b))
        deck=joined
        # 只移動端部斜坡、禁行牌，原有雨棚柱與站名牌仍使用原斷面。
        end=0 if direction==0 else -1
        point=p[end]+tangent[end]/np.linalg.norm(tangent[end])*(.15 if direction==0 else -.15)
        n=normal[end]
        cut=deck.intersection(LineString([point+side*n,point+side*n*(width+.1)]))
        if cut.geom_type!='LineString' or cut.length<.68:
            raise ValueError((name,key,'月台端過窄',cut.length))
        offsets=sorted((np.asarray(cut.coords)-point)@n)
        canopy=tile['can'][index]
        heads=canopy.setdefault('ramp',[None,None])
        heads[direction]=np.round([*point,*n,offsets[0],offsets[-1]],4).tolist()
        for group,u,v in [('edge',1.62,1.82),('tact',2.3,2.63)]:
            band=strip(u,v).intersection(extra)
            for part in getattr(band,'geoms',[band]):
                if part.geom_type=='Polygon' and part.area>.05:
                    tile[group].append(dict(p=outline(part),h=data['h']))
    data['p']=outline(deck)


# 逐節抽查時發現月台內縮或直線弦切進車輛界限。只處理停靠股的那一緣。
EDGES = [
    ('石龜','S',1,None), ('田中','N',1,None), ('嘉義','S',0,None),
    ('嘉義','N',1,None), ('隆田','N',1,None),
    ('臺南','S',2,None), ('路竹','S',0,None), ('屏東','N',0,None),
    ('八堵','N',1,1), ('七堵','S',0,-1), ('汐科','N',2,-1),
]


def align_edge(tile, path, span, index, side):
    p,s=path
    a,b=span
    local=p[(s>a-70)&(s<b+70)]-tile['o']
    track=LineString(local)
    data=tile['plat'][index]
    old=Polygon(data['p'])
    deck=old
    if side:
        # 沿彎道補回月台中段，端頭與對向股維持原有形狀。
        strip=track.buffer(4.1*side,single_sided=True)
        positions=[track.project(Point(q)) for q in data['p']]
        u,v=min(positions),max(positions)
        inner=track.interpolate(u+4)
        outer=track.interpolate(v-4)
        keep=LineString([inner.coords[0],*[q for q in local if u+4<track.project(Point(q))<v-4],
                         outer.coords[0]]).buffer(4.1*side,single_sided=True)
        if old.covers(keep.difference(track.buffer(1.68))) and old.distance(track)>=1.55:
            return
        deck=old.union(keep.intersection(strip))
    elif old.distance(track)>=1.55:
        return
    deck=deck.difference(track.buffer(1.59))
    if deck.geom_type!='Polygon' or deck.interiors or deck.area<old.area*.96:
        raise ValueError(('月台接面異常',a,b))
    data['p']=outline(deck)
    for group,lo,hi in [('edge',0,1.8),('tact',2.3,2.63)]:
        # 保留島式月台另一邊的標線和相鄰月台。
        def keep_row(row):
            zone=Polygon(row['p'])
            return zone.distance(old)>.23 or zone.distance(track)>3.1
        tile[group]=[v for v in tile[group] if keep_row(v)]
        paint=deck.intersection(track.buffer(hi))
        if lo:
            paint=paint.difference(track.buffer(lo))
        for q in getattr(paint,'geoms',[paint]):
            if q.geom_type=='Polygon' and q.area>.05:
                tile[group].append(dict(p=outline(q),h=data['h']))


def outline(poly):
    pts=np.round(poly.simplify(.008).exterior.coords[:-1],3).tolist()
    if not Polygon(pts).is_valid:
        raise ValueError('補面後多邊形有交疊')
    return pts


def suao_branch(tile, route):
    # 支線使用另一套站場及弧長，不能把北迴正線投影到 s241。
    station=next(v for v in route['st'] if v['n']=='蘇澳新')
    for key in 'SN':
        track=route[key]
        path=np.column_stack([track['x'],track['z']]),np.asarray(track['c'])
        align_edge(tile,path,station[key],1,None)
    # 月台端斜坡長 6.5 m，順行股會向坡底彎入，外緣需再收窄。
    canopy=tile['can'][1]
    end=canopy['c'][-1][:]
    end[5]=min(end[5],21.64)
    canopy.setdefault('ramp',[None,None])[1]=end
    # 站前道路的護網距逆行軌道中心只剩 1.34 m。只退開貼近的折點。
    track=route['S']
    rail=LineString(np.column_stack([track['x'],track['z']])-tile['o'])
    for road in tile['mt']['rd']:
        if road['w']!=11 or road['k']<2:
            continue
        for p in road['p']:
            if not (350<p[0]<366 and 220<p[1]<240):
                continue
            pt=Point(p)
            near=np.asarray(rail.interpolate(rail.project(pt)).coords[0])
            distance=rail.distance(pt)
            if 6.9<distance<7.64:
                p[:]=np.round(near+(np.asarray(p)-near)*7.66/distance,3).tolist()


def update(folder,write):
    line=json.loads((folder/'line.json').read_text())
    stations={s['n']:s for s in line['st']}
    paths={k:axis(line,k) for k in 'SN'}
    branch=json.loads((SRC/'H/ref/side.json').read_text())['Tr|板橋']
    tiles={}
    for name,key,index,side,first,last,width in EXTENTS:
        st=stations[name]
        number=f"{int(st['s']//2400):02d}"
        if number not in tiles:
            tiles[number]=json.loads((folder/(number+'.json')).read_text())
        platform(tiles[number],key,name,index,side,first,last,width,paths,branch)
        st[key]=[first,last]
    for name,key,index,side in EDGES:
        st=stations[name]
        number=f"{int(st['s']//2400):02d}"
        if number not in tiles:
            tiles[number]=json.loads((folder/(number+'.json')).read_text())
        align_edge(tiles[number],paths[key],st[key],index,side)
    suao=json.loads((SRC/'H/ref/r3br.json').read_text())
    tiles['s241']=json.loads((folder/'s241.json').read_text())
    suao_branch(tiles['s241'],suao)
    tiles['line']=line
    pending={}
    for number,data in tiles.items():
        file=folder/(number+'.json')
        if data!=json.loads(file.read_text()):
            pending[file]=json.dumps(data,ensure_ascii=False,allow_nan=False,separators=(',',':'))
    print('EMU900 月台需更新', [p.stem for p in pending])
    if write:
        for file,data in pending.items():
            for target,body in [(file,data),(file.with_suffix('.js'),f'W3T("{file.stem}",{data});')]:
                part=target.with_suffix(target.suffix+'.part')
                part.write_text(body)
                part.replace(target)
    return bool(pending) and not write


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--tiles',type=Path,default=SRC/'H/site/t')
    parser.add_argument('--write',action='store_true')
    opts=parser.parse_args()
    raise SystemExit(update(opts.tiles,opts.write))
