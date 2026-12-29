"""離線回歸。執行 python3 diagram/tools/test_build.py，測試資料只寫到暫存目錄。"""
import datetime
import io
import json
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from http.client import IncompleteRead
from pathlib import Path
from unittest.mock import patch
from urllib.parse import urlsplit

import build


def raw_sample(directory, date):
    """取現有臺鐵資料的部分車次，還原轉檔所需的欄位。"""
    data = json.loads((directory / f't{date}.json').read_text(encoding='utf-8'))
    classes = {name: code for code, name in build.NAMES.items()}
    trains = []
    for number, kind, direction, _, _, stops, paths in data:
        if '@' in number:
            continue
        times = [dict(Station=code, Order=str(i), ARRTime=build.hms(arr), DEPTime=build.hms(dep))
                 for i, (code, arr, dep) in enumerate(stops, 1)]
        trains.append(dict(Train=number, CarClass=classes.get(kind, ''), LineDir=str(direction),
                           Line='2' if any(axis == 1 for axis, _ in paths) else '1', TimeInfos=times))
        if len(trains) == 180:
            break
    return {'TrainInfos': trains}


class BuildTest(unittest.TestCase):
    def setUp(self):
        original = Path(build.DATA)
        days = json.loads((original / 'days.json').read_text(encoding='utf-8'))['days']
        self.dates = [day['d'] for day in days[:2]]
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.raw = Path(temp.name) / 'raw'
        self.data = Path(temp.name) / 'data'
        self.raw.mkdir()
        self.data.mkdir()
        self.files = [self.raw / f'{date}.json' for date in self.dates]
        for date, file in zip(self.dates, self.files):
            file.write_text(build.serialize(raw_sample(original, date)), encoding='utf-8')
        self.update()
        self.before = self.snapshot()

    def snapshot(self):
        return {file.name: file.read_bytes() for file in self.data.iterdir()}

    def update(self, offset=0, explicit=True):
        # 固定測試時鐘，避免在同一秒執行或測試跨午夜影響更新時間。
        class Clock(datetime.datetime):
            @classmethod
            def now(cls, tz=None):
                return cls(2026, 12, 29, 12, offset, tzinfo=tz)

        args = ['build.py', '--raw', str(self.raw)]
        if explicit:
            args += ['--dates', ','.join(self.dates)]
        with patch.object(build, 'DATA', str(self.data)), patch.object(sys, 'argv', args), \
                patch.object(build.datetime, 'datetime', Clock), redirect_stdout(io.StringIO()):
            build.main()

    def change_one_second(self):
        first = self.files[0]
        raw = json.loads(first.read_bytes())
        stop = raw['TrainInfos'][0]['TimeInfos'][-1]
        stop['ARRTime'] = stop['DEPTime'] = build.hms(build.sec(stop['DEPTime']) + 1)
        first.write_text(build.serialize(raw), encoding='utf-8')

    def test_revision(self):
        self.update(1)
        self.assertEqual(self.before, self.snapshot())
        self.change_one_second()
        self.update(2)
        after = self.snapshot()
        old, new = (json.loads(s['days.json']) for s in (self.before, after))
        self.assertEqual(old['days'], new['days'])
        self.assertNotEqual(old['revision'], new['revision'])
        self.assertNotEqual(old['updated'], new['updated'])
        self.assertNotEqual(self.before[f't{self.dates[0]}.json'], after[f't{self.dates[0]}.json'])

    def test_bad_second_day(self):
        # 第一天已有合法變更。若提早寫回，第二天失敗後就會新舊混在一起。
        self.change_one_second()
        second = self.files[1]
        trains = json.loads(second.read_bytes())['TrainInfos']
        cases = {'空檔': b'', '半截': b'{"TrainInfos":[', '空表': b'{"TrainInfos":[]}'}
        for n in (20, 110):
            cases[f'只剩 {n} 班'] = build.serialize({'TrainInfos': trains[:n]}).encode()
        for name, fields in (('空車次', {'Train': ''}), ('只有一站', {'TimeInfos': trains[0]['TimeInfos'][:1]})):
            invalid = [trains[0] | fields, *trains[1:]]
            cases[name] = build.serialize({'TrainInfos': invalid}).encode()
        trains[0]['TimeInfos'][0]['DEPTime'] = '11:78:00'
        cases['時間錯誤'] = build.serialize({'TrainInfos': trains}).encode()
        for name, content in cases.items():
            with self.subTest(name):
                second.write_bytes(content)
                with self.assertRaises(ValueError):
                    self.update(1)
                self.assertEqual(self.before, self.snapshot())

    def test_missing_day(self):
        # 模擬原檔目錄只剩第一天。避免 --raw 自動把整份清單縮短。
        with patch.object(build.os, 'listdir', return_value=[self.files[0].name]):
            with self.assertRaises(ValueError):
                self.update(1, explicit=False)
        self.assertEqual(self.before, self.snapshot())

    def test_write_failure(self):
        self.change_one_second()
        with patch.object(build.os, 'fsync', side_effect=OSError('磁碟已滿')):
            with self.assertRaises(OSError):
                self.update(1)
        self.assertEqual(self.before, self.snapshot())

    def test_restore_on_interrupted_replace(self):
        replace = build.os.replace
        for error in (OSError('替換失敗'), KeyboardInterrupt()):
            with self.subTest(error=type(error).__name__):
                def interrupted(src, dst):
                    if Path(dst) == self.data / 'days.json':
                        raise error
                    replace(src, dst)
                updates = {self.files[0].name: '新檔', f't{self.dates[0]}.json': '更新', 'days.json': '清單'}
                with patch.object(build, 'DATA', self.data), patch.object(build.os, 'replace', interrupted):
                    with self.assertRaises(type(error)):
                        build.write_batch(updates)
                self.assertEqual(self.before, self.snapshot())

    def test_midnight(self):
        # 截在臺鐵資料中恰好 00:00 到站的一站，確認前一天的車仍接到新日。
        raw = json.loads(self.files[0].read_bytes())
        for train in raw['TrainInfos']:
            stops = train['TimeInfos']
            index = next((i for i, s in enumerate(stops) if i and s['ARRTime'] == '00:00:00'), None)
            if index is not None:
                break
        else:
            self.skipTest('這批時刻沒有 00:00 到站的樣本')
        train['TimeInfos'] = stops[:index+1]
        self.files[0].write_text(build.serialize(raw), encoding='utf-8')
        self.update(1)
        rows = json.loads((self.data / f't{self.dates[1]}.json').read_bytes())
        shifted = [r for r in rows if r[0] == train['Train']+'@-1']
        self.assertEqual(len(shifted), 1)
        self.assertEqual(shifted[0][5][-1][:2], [stops[index]['Station'], 0])


class DownloadTest(unittest.TestCase):
    def test_retry(self):
        listing = b"<a href='/tra-ods-web/ods/download/dataResource/abc'><span>20270101.json</span></a>"
        attempts = [IncompleteRead(b''), io.BytesIO(b'<html></html>'),
                    io.BytesIO(listing.replace(b'0101', b'0102')), io.BytesIO(listing)]
        with patch.object(build.urllib.request, 'urlopen', side_effect=attempts) as fetch, \
                patch.object(build.time, 'sleep'), redirect_stderr(io.StringIO()):
            result = build.remote_files(['20270101'])
        self.assertEqual([c.args[0].full_url for c in fetch.call_args_list], list(build.LIST_URLS) * 2)
        self.assertEqual(urlsplit(result['20270101']).hostname, urlsplit(build.MIRROR).hostname)


if __name__ == '__main__':
    unittest.main()
