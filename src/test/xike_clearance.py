"""DBG。汐科至七堵的西正線沒有 R3SIDE 進路，以實際圖磚的 R 補檢。"""
import json
import sys
from pathlib import Path

from side_clearance import JS, activate, launch, sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'M'))
import numpy as np
from side29 import S, T, project, rail


def geometry():
    paths = {}
    last = None
    # 七堵站、七堵隧道、百福、五堵隧道、五堵站及汐止兩端，最後經汐科。
    for tile, index in [(280,14), (280,35), (281,0), (281,-1), (282,-1),
                        (282,1), (283,0), (283,2), (283,4)]:
        t = json.loads((T/f'{tile}.json').read_text())
        if index == -1:
            assert t['R'][index]['westJoin']
        pts = rail(tile,index)
        if last is not None and (tile,index)!=(283,4):  # 汐止另一股單獨檢查
            assert np.linalg.norm(last-pts[0]) < .001, (tile, index, '端點不連續')
        last = pts[-1]
        arc = np.r_[0, np.linalg.norm(np.diff(pts,axis=0),axis=1).cumsum()]
        samples = np.arange(0,arc[-1],1.)
        chainage = [project(S,p)[0] for p in pts]
        paths.setdefault(tile,{})[f'R{tile}-{index}'] = dict(
            X=np.interp(samples,arc,pts[:,0]).tolist(),
            Z=np.interp(samples,arc,pts[:,1]).tolist(),
            s=np.interp(samples,arc,chainage).tolist(),
            h=[0]*len(samples), T0=0)
    return paths


def main():
    paths = geometry()
    with sync_playwright() as pw:
        browser, page, errors = launch(pw,480,270)
        try:
            page.set_default_timeout(180000)
            page.evaluate('window.__keep=1;W3.draw=()=>{}')
            activate(page,280,True)
            for tile, tracks in paths.items():
                page.evaluate('p=>{window.__paths=p;window.__alt=Object.keys(p)}',tracks)
                issues = page.evaluate(JS,tile)
                print(tile, '西正線和汐止外側線侵入群組', len(issues), flush=True)
                assert not issues, issues[:8]
            assert not errors, errors[:3]
        finally:
            browser.close()


if __name__ == '__main__':
    main()
