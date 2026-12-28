"""逆行股法線上各股中心的橫距（公尺，右為正），以及把號誌移離鋼軌的貼齊規則。"""
import json
from functools import lru_cache
from pathlib import Path

import numpy as np

from t217 import read_line

TILES = Path(__file__).resolve().parents[2]/'t'


@lru_cache(None)
def paths():
    line = read_line()
    out = {}
    for k in 'SN':
        p = np.array(line[k]).reshape(-1,2).cumsum(0)/50
        d = np.r_[0,np.linalg.norm(np.diff(p,axis=0),axis=1).cumsum()]
        dc = line['dc'][k]
        out[k] = p,d+np.interp(np.arange(len(d))/250,np.arange(len(dc)),dc)
    return out


@lru_cache(None)
def sidings(i):
    raw = (TILES/f'{i}.js').read_text()
    t = json.loads(raw[raw.index('{'):raw.rindex('}')+1])
    return [np.array(r['p'])+t['o'] for r in t['R']]


@lru_cache(None)
def offsets(s):
    """第一個是逆行股 0，第二個（有的話）是順行股，其餘是側線。"""
    p,c = paths()['S']
    i = c.searchsorted(s)
    v = p[i]-p[i-1]
    v = v/np.linalg.norm(v)
    center = p[i]+v*(s-c[i])
    n,d = paths()['N']
    j = d.searchsorted(s)
    out = [0.]
    for path in [n[j-600:j+600],*sidings(int(s//2400))]:
        u = (path-center)@v
        for h in np.flatnonzero((u[:-1]*u[1:]<=0)&(u[1:]!=u[:-1])):
            x = path[h]+(path[h+1]-path[h])*u[h]/(u[h]-u[h+1])
            out.append(float((x-center)@[-v[1],v[0]]))
    return out


def room(s,o,kind):
    """離各股夠不夠遠。正線 1.8 m（方板會伸向軌道，取 2.6 m）。
    側線彼此常只隔 2.8～3.7 m，小型號誌本來就立在中間，近側取 1.6 m、8 m 以外取 1.35 m。"""
    q = offsets(s)
    if kind=='方板':
        return min(abs(o-t) for t in q)>=2.6
    main = [0.]+[t for t in q[1:2] if 2.5<abs(t)<25]
    return (all(abs(o-t)>=1.8 for t in main)
            and all(abs(o-t)>=(1.35 if abs(o)>8 else 1.6) for t in q))


def settle(s,o,kind):
    """影片反推的橫距誤差約 0.5 m。在兩正線之間的放正中間，其他的移到最近、夠遠的位置。
    同側 3.3 m 內找不到就回傳 None，由呼叫端列為未確認。"""
    right = [x for x in offsets(s)[1:] if 3.6<x<5.4]
    if right and 0<o<right[0]-1.2 and kind!='方板' and room(s,right[0]/2,kind):
        return round(right[0]/2,2)
    for k in range(0,34):
        for x in (o+k*.1*np.sign(o),o-k*.1*np.sign(o)):
            if x*o>0 and room(s,x,kind):
                return round(float(x),2)
    return None
