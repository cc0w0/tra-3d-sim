"""用實際順行股重切汐止彎道月台緣和黃線。還原圖磚後可用 --write 套用。"""
import argparse
import json
from pathlib import Path

import numpy as np
from shapely.geometry import LineString, Polygon

from xg217 import SRC, axis


def trim_xizhi(tile, north):
    # 只處理汐止順行股。圖磚 283 也含汐科，不能按整塊圖磚一起偏移月台。
    line = LineString(north - tile["o"])
    decks = [p for p in tile["plat"] if Polygon(p["p"]).distance(line) < 1.9]
    paint = [p for p in tile["edge"] if Polygon(p["p"]).distance(line) < 1.9]
    if len(decks) != 1 or not paint:
        raise ValueError("汐止月台形狀已變動，請重新核對")
    deck = Polygon(decks[0]["p"])
    if min(p.distance(line) for p in [deck, *(Polygon(e["p"]) for e in paint)]) >= 1.58:
        return False
    # 沿曲線裁去侵入淨空的弦。輪廓和黃線共用這條邊，不動導盲磚和另一側。
    cut = deck.difference(line.buffer(1.60, join_style=2))
    band = cut.intersection(line.buffer(1.80, join_style=2))
    pieces = [b for b in getattr(band, "geoms", [band]) if b.area > 2.5]
    if len(pieces) != len(paint) or cut.area < .99 * deck.area:
        raise ValueError("汐止月台裁切超出預期")

    def outline(polygon):
        ring = np.round(polygon.simplify(.007).exterior.coords[:-1], 2).tolist()
        result = Polygon(ring)
        if not result.is_valid or result.distance(line) < 1.58:
            raise ValueError("汐止彎道邊線未通過淨空檢查")
        return ring

    decks[0]["p"] = outline(cut)
    for item in paint:
        old = Polygon(item["p"])
        hit = max(pieces, key=lambda b: b.intersection(old).area)
        if hit.intersection(old).area < old.area * .5:
            raise ValueError("汐止黃線位置有誤")
        pieces.remove(hit)
        item["p"] = outline(hit)
    return True


def update(folder, write):
    line = json.loads((folder/"line.json").read_text())
    points, dist = axis(line, "N")
    start, end = next(station["N"] for station in line["st"] if station["n"] == "汐止")
    path = folder/"283.json"
    tile = json.loads(path.read_text())
    changed = trim_xizhi(tile, points[(dist >= start - 60) & (dist <= end + 60)])
    if changed and write:
        data = json.dumps(tile, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
        for dst, text in [(path, data), (path.with_suffix(".js"), f'W3T("{path.stem}",{data});')]:
            tmp = dst.with_suffix(dst.suffix + ".part")
            tmp.write_text(text)
            tmp.replace(dst)
    print("汐止順行月台和黃線", "已修正" if changed and write else "需要修正" if changed else "通過")
    return changed and not write


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    parser.add_argument("--tiles", type=Path, default=SRC/"H/site/t")
    args = parser.parse_args()
    raise SystemExit(update(args.tiles, args.write))
