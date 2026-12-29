"""只讀驗證每日資料與標記。從 diagram/tools 或 repo 根目錄執行皆可。"""
import datetime
import hashlib
import json
import sys
from pathlib import Path

import build


def time_at(train, axis, km):
    for route, group in train[6]:
        if route != axis:
            continue
        points = [(k, *train[5][i][1:]) if i >= 0 else (k, t[0], t[0])
                  for i, k, *t in group]
        for k, a, d in points:
            if abs(km-k) < 1e-6:
                yield a, d
        for (a, _, x), (b, y, _) in zip(points, points[1:]):
            if min(a, b) < km < max(a, b):
                value = x+(y-x)*(km-a)/(b-a)
                yield value, value


def verify(root):
    info = json.loads((root/'days.json').read_text())
    assert len(info['days']) > 0
    digest = hashlib.sha256()
    last, prior = None, []
    for day in info['days']:
        stamp = day['d']
        datetime.datetime.strptime(stamp, '%Y%m%d')
        tables = []
        for name in (f't{stamp}.json', f'e{stamp}.json'):
            content = (root/name).read_bytes()
            digest.update(name.encode())
            digest.update(content)
            tables.append(json.loads(content))
        rows, events = tables
        keyed = {r[0]: r for r in rows}
        assert len(keyed) == len(rows)
        assert len([r for r in rows if '@' not in r[0]]) == day['n']
        assert len(events) == day['e']
        if last and stamp == build.day_after(last):
            night = [build.shift(r, -86400, '@-1') for r in prior if '@' not in r[0] and r[5][-1][2] >= 86400]
            early = [build.shift(r, 86400, '@+1') for r in rows if '@' not in r[0] and r[5][0][2] < build.NEXT_UNTIL]
            assert night == [r for r in rows if r[0].endswith('@-1')], (stamp, '前一天跨夜車')
            assert early == [r for r in prior if r[0].endswith('@+1')], (last, '隔日清晨車')
        last, prior = stamp, rows
        checks = 0
        for event in events:
            if event[0] != '待避':
                continue
            t, km, axis = event[11:]
            for no in (event[2], event[5]):
                options = list(time_at(keyed[no], axis, km))
                assert any(a-.51 <= t <= b+.51 for a, b in options), (stamp, event, no, options)
            checks += 1
        print(stamp, '待避', checks, '車次', day['n'])
    assert info['revision'] == digest.hexdigest()[:20], '日期清單和每日資料的版本不一致'


def checks():
    page = b"<a title='test' href='/tra-ods-web/ods/download/dataResource/exceptionDataResource/abc'>\n<span>20270101.json</span> </a>"
    urls = build.parse_listing(build.LIST_URL, page)
    assert urls == {'20270101': 'https://ods.railway.gov.tw/tra-ods-web/ods/download/dataResource/exceptionDataResource/abc'}
    for bad in [b'', b'{}', b'{"TrainInfos":[]}', b'{"TrainInfos":[{}]}',
                json.dumps({'TrainInfos':[{}]*20}).encode()]:
        try:
            build.validate_day(bad, '20270101', {'days':[{'d':'20270101','n':900}]})
        except (ValueError, KeyError):
            pass
        else:
            raise AssertionError('不完整的時刻表通過檢查')


if __name__ == '__main__':
    checks()
    verify(Path(sys.argv[1]) if len(sys.argv)>1 else Path(build.DATA))
