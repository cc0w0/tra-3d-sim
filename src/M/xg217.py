"""用行車時的兩股弧長表核對 217 次平交道。圖磚重建和 xgfix 後執行 --write。"""
import argparse
import json
import os
from pathlib import Path

import numpy as np

SRC = Path(os.environ.get("R3D", Path(__file__).resolve().parents[1]))


def axis(line, name):
    p = np.asarray(line[name]).reshape(-1, 2).cumsum(axis=0) / 50
    distance = np.r_[0, np.linalg.norm(np.diff(p, axis=0), axis=1).cumsum()]
    adjust = line["dc"][name]
    distance += np.interp(np.arange(len(p)) / 250, np.arange(len(adjust)), adjust)
    return p, distance


def at(track, s):
    p, distance = track
    return np.array([np.interp(s, distance, col) for col in p.T])


def intersections(p, origin, direction):
    # 直接求公路中心線與每一股的相交點。斜交時垂足不等於交點。
    delta = p - origin
    cross = delta @ [-direction[1], direction[0]]
    for j in np.flatnonzero((cross[:-1] * cross[1:] <= 0) & (np.diff(cross) != 0)):
        f = cross[j] / (cross[j] - cross[j+1])
        point = (1-f)*delta[j] + f*delta[j+1]
        yield j, f, float(point @ direction)


def revise(tile, south, north):
    if tile["s"][0] == 660000 and not any(g["n"] == "逢甲路" for g in tile["XG"]):
        # 1:44:11.45 逢甲路。臺鐵 K009+332，路寬 10 m，鋪面寬 10.8 m。
        # OSM way 186326209 位於主股和另一股的兩個道口節點。
        d = at(south, 660812.51) - at(south, 660812.11)
        v = at(south, 660813.11) - at(south, 660811.11)
        d += np.array([-v[1], v[0]]) * (5.30-.83) / np.linalg.norm(v)
        tile["XG"].append(dict(n="逢甲路", s=660812.1, d=(d/np.linalg.norm(d)).round(5).tolist(),
                               w=10.8, t=[0.0], p=[0, 0]))
        tile["XG"].sort(key=lambda g: g["s"])
    count = 0
    for g in tile["XG"]:
        s = g["s"]
        if not 500608 <= s <= 707446:
            continue
        p = at(south, s)
        direction = np.asarray(g["d"], dtype=float)
        direction /= np.linalg.norm(direction)
        if np.linalg.norm(g["p"] + np.asarray(tile["o"]) - p) > .025:
            g["p"] = (p - tile["o"]).round(2).tolist()
        n, dist = north
        j = np.searchsorted(dist, s)
        a, b = max(0, j-250), min(len(n), j+250)
        hits = [(abs(u), u, dist[a+k] + f*(dist[a+k+1]-dist[a+k]))
                for k, f, u in intersections(n[a:b], p, direction) if abs(u) < 31]
        if not hits:
            raise ValueError((g["n"], s, "未找到順行股"))
        _, u, sn = min(hits)
        g["sn"] = round(float(sn), 1)
        lanes = [0., u]
        for r in tile["R"]:
            if r["g"] or len(r["p"]) < 2:
                continue
            for k, f, x in intersections(np.asarray(r["p"]) + tile["o"], p, direction):
                if abs(x) > 28 or min(abs(v-x) for v in lanes) < .8:
                    continue
                if r["h"] and abs((1-f)*r["h"][k] + f*r["h"][k+1]) > .45:
                    continue
                lanes.append(x)
        g["t"] = sorted(round(v, 2) for v in lanes)
        count += 1
    return count


def update(folder, write):
    line = json.loads((folder/"line.json").read_text())
    south, north = axis(line, "S"), axis(line, "N")
    changes = []
    count = 0
    for path in sorted(folder.glob("[0-9]*.json")):
        if not 208 <= int(path.stem) <= 294:
            continue
        old = path.read_text()
        tile = json.loads(old)
        count += revise(tile, south, north)
        new = json.dumps(tile, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
        if json.loads(old)["XG"] != tile["XG"]:
            changes.append((path, new))
    if count != 44:
        raise ValueError(("217 次平交道資料筆數變動，請核對", count))
    for path, data in changes:
        if write:
            for dst, text in [(path, data), (path.with_suffix(".js"), f'W3T("{path.stem}",{data});')]:
                tmp = dst.with_suffix(dst.suffix + ".part")
                tmp.write_text(text)
                tmp.replace(dst)
    print("平交道資料", count, "圖磚差異", [p.stem for p, _ in changes])
    return bool(changes) and not write


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    parser.add_argument("--tiles", type=Path, default=SRC/"H/site/t")
    options = parser.parse_args()
    raise SystemExit(update(options.tiles, options.write))
