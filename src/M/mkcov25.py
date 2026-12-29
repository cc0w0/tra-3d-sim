"""合併 cvscan.py 的掃描結果到 H/cov.json。

預設重算蘇澳新以北。指定 --範圍 起 迄（逆行里程，公尺）可只重算局部。
"""
import argparse
import json
import math
import os
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--範圍', dest='section', nargs=2, type=float, metavar=('起', '迄'))
parser.add_argument('scans', nargs='+', metavar='掃描檔')
args = parser.parse_args()
start, end = args.section or (580134, float('inf'))
if not 0 <= start < end:
    parser.error('里程範圍應由小到大')

target = Path(os.environ.get('R3D') or Path(__file__).resolve().parents[1]) / 'H/cov.json'
old = json.loads(target.read_text())
cover = [{}, {}]
for scan in args.scans:
    for s, bits, _, direction in json.loads(Path(scan).read_text()):
        # 左中右三區。兩邊都有遮蔽時，補齊中間狹窄接縫。
        left, right = bits & 1, (bits >> 4) & 1
        middle = ((bits >> 2) & 1) | (left & right)
        mask = left | (middle << 1) | (right << 2)
        if mask and start < s < end:
            cover[direction][round(s * 2)] = mask

for lane, samples in zip('SN', cover):
    merged = []
    for s, mask in sorted(samples.items()):
        if merged and s - merged[-1][1] <= 3 and merged[-1][2] == mask:
            merged[-1][1] = s
        else:
            merged.append([s, s, mask])
    merged = [row for row in merged if row[1] - row[0] >= 5]
    # 每格 0.5 m。邊界穿過舊區段時，也保留範圍外的部分。
    keep = []
    for a, b, mask in zip(*[iter(old[lane])] * 3, strict=True):
        if a <= start * 2:
            keep.append([a, min(b, int(start * 2)), mask])
        if b >= end * 2:
            keep.append([max(a, math.ceil(end * 2)), b, mask])
    old[lane] = [v for row in sorted(keep + merged) for v in row]
    print(lane, '保留', len(keep), '新', len(merged), '段', sum(b-a for a,b,_ in merged)/2, 'm')

tmp = target.with_suffix('.json.tmp')
tmp.write_text(json.dumps(old, separators=(',', ':')))
tmp.replace(target)
