"""不需瀏覽器。含 217 文字表時，另外驗證報告與遊戲資料可以重現。"""
import json
import sys
import unittest
from collections import Counter
from functools import lru_cache
from pathlib import Path

import numpy as np

SRC = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SRC/'M'))
from t217 import Timeline, error, interp, read_line, seconds
from tracks217 import room
from check217 import OUTPUT, Review, encoded, validate_face

ROOT = SRC.parent.parent/'217次資料'
CFG = json.loads((SRC/'M/b217.json').read_text())
DATA = json.loads((SRC/'M/obs217.json').read_text())
GAME = json.loads(OUTPUT.read_text())


class Conversion(unittest.TestCase):
    def test_interpolation(self):
        self.assertEqual(seconds('0:46:23.5'), seconds('46:23.5'))
        points = [(1,10), (2,21), (3,30)]
        self.assertEqual(interp(points,2.5),25.5)
        self.assertEqual(error(points,1),-1)
        self.assertIsNone(interp(points,0))
        self.assertIsNone(interp(points,4))

    def test_filter(self):
        for word in ('125 不確定','像125','125□','看不清楚','120'):
            with self.assertRaises(ValueError):
                validate_face('125',word,'','')
        with self.assertRaises(ValueError):
            validate_face('115','115','','背面')

    @unittest.skipUnless(ROOT.is_dir(),'未提供本機 217 資料')
    def test_replay(self):
        axis = Timeline(ROOT,CFG)
        self.assertAlmostEqual(axis.zero,579946.9)
        self.assertEqual(len(axis.marks),47)
        self.assertEqual(axis.posts,510)
        self.assertEqual(len(axis.half),23)
        self.assertTrue(axis.at('45:52.8') < axis.at('45:56.3') < axis.at('46:08.1'))
        self.assertIsNone(axis.at('00:42'))
        self.assertAlmostEqual(axis.at('29:03.7'),545546.3)
        r = Review(axis,DATA)
        report = r.run()
        self.assertEqual(len(r.groups['限速表甲']),99)
        self.assertEqual(len(r.groups['限速表乙']),46)
        self.assertEqual(encoded(r.game),OUTPUT.read_text())
        self.assertIn('未確認（範圍外）',report)
        boards = {(s,np.sign(o)):v for s,v,o,*_ in GAME['boards']}
        for b in CFG['batches']:
            for row in axis.lines(b,'限速牌表'):
                a = row.split('｜')
                if len(a)!=10 or not a[0].isdigit():
                    continue
                no,t,d=a[:3]
                key = round(axis.at(t)),1 if d=='右' else -1
                if (b,no)==('01','32'):
                    self.assertEqual(boards[key],'半')  # 半公里牌與被遮住的小牌同處
                elif no not in DATA['speed'][b]:
                    self.assertNotIn(key,boards)
                elif no in DATA['blank'][b]:
                    self.assertNotRegex(boards[key],r'\d')

    @unittest.skipUnless(ROOT.is_dir(),'未提供本機 217 資料')
    def test_split_chainage(self):
        a=Timeline(ROOT,CFG)
        self.assertEqual(len(a.cross),13)
        self.assertEqual(sum(t is not None for t,*_ in a.cross),12)
        self.assertFalse(any('康樂村' in p[2] for p in a.points))
        self.assertEqual(a.mt['新清水隧道'],[526320.4,528526.4])
        self.assertEqual(a.gallery,(528526.4,528652.4))
        self.assertEqual(a.at('18:09.8'),528526.4)
        self.assertEqual(a.at('20:32.9'),531312.4)
        self.assertEqual(len(a.lengths),22)
        lengths={name:round(y-x,1) for _,name,_,x,y,_ in a.lengths}
        self.assertEqual((lengths['南澳隧道'],lengths['新南澳隧道']),(5285.9,5336.3))
        self.assertEqual((lengths['新崇德隧道'],lengths['新永春隧道']),(2687.9,4437.9))
        self.assertAlmostEqual(a.from_k(1000),579062.6,delta=.1)
        self.assertAlmostEqual(a.to_n(a.from_k(1000))-a.to_n(a.from_k(18000)),17005,delta=.1)
        self.assertIsNone(a.from_k(0))
        for s in [561946.9,564000,568900,574940,579062.6]:
            self.assertAlmostEqual(a.to_s(a.to_n(s)),s)
        for t,limit in [('20:32.9',17),('45:56.3',6)]:
            i=next(i for i,p in enumerate(a.points) if p[0]==seconds(t))
            self.assertLess(abs(a.leave_one(i)),limit)
        u,v,w,_=a.slow
        s=[a.estimate(t) for t in np.linspace(u,w,800)]
        self.assertTrue(all(x<y for x,y in zip(s,s[1:])))
        self.assertLess(a.estimate(v)-a.estimate(v-1),a.estimate(v-30)-a.estimate(v-31))
        self.assertFalse(any(u<t<v for t,*_ in a.points))

    def test_verified_scenery(self):
        plaques={n:title.strip() for n,title,*_ in GAME['plaques']}
        self.assertEqual(plaques['南澳隧道'],'道隧澳南')
        names=['柑坪隧道','龍鎮隧道','龍潭隧道']
        source=json.loads((SRC/'M/b25cfg.json').read_text())
        for key in ['TUN','TUNN']:
            self.assertEqual([r[3] for r in source[key] if 660050<r[0]<660600],names)
        for name in names:
            self.assertEqual(plaques[name],name[::-1])
        for n in ('新武塔隧道','新東澳隧道'):
            self.assertEqual(plaques[n],'')
        self.assertIn([579063,'公里1',7.4],GAME['boards'])
        self.assertEqual([round(b-a,1) for _,a,b in GAME['railLimits']],[29.5,1183.1])

    def test_signals(self):
        positions = {s for s,*_ in GAME['blocks']} | {s for _,_,s,*_ in GAME['signals']}
        self.assertEqual(len(GAME['companions']),26)
        for s,o,kind,lamp,*_ in GAME['companions']:
            self.assertIn(s,positions)
            self.assertIn(lamp,[None,0,1,2])
        self.assertIn([505284,2.6,'dw',2],GAME['companions'])
        self.assertIn(505284,GAME['greenTop'])
        self.assertEqual({n for n,_,_,_,ty in GAME['signals'] if ty=='dw4'}, {'和仁','南澳'})
        self.assertIn("北埔:'xxcSPNcx'",(SRC/'H/glue.js').read_text())

    def test_fixtures(self):
        records=GAME['fixtures']
        self.assertEqual(len(records),272)
        self.assertEqual(sum(r[2]=='方板' for r in records),15)
        self.assertTrue(all(r[2]!="單燈" for r in records))
        self.assertTrue(all(500608<=v[0]<580134 for v in records))
        pairs=[r for r in records if 559680<=r[0]<=559715]
        self.assertEqual(pairs,[[559705,-3.08,'圓背','空'],[559705,7.27,'圓側','空']])
        for s,*_ in pairs:
            self.assertFalse(any(r[0]==s for r in GAME['blocks']+GAME['companions']))
            self.assertFalse(any(r[2]==s for r in GAME['signals']))
        self.assertEqual(len(GAME['blocks']),14)
        for s,ty,km,l,r in GAME['blockPairs']:
            self.assertTrue(any(q[0]==s and q[2:]==[km,l] for q in GAME['blocks']))
            self.assertTrue(any(q[0]==s and q[2:]==[ty,None] for q in GAME['companions']))
        self.assertEqual(len(GAME['otherBlockNames']),2)

    def test_observations(self):
        self.assertEqual([len(d) for d in DATA['speed'].values()],[39,39])
        self.assertEqual(Counter(v for _,v,*_ in GAME['boards'])['三角60'],2)
        self.assertIn([568712,'120/95',2.07],GAME['boards'])
        self.assertIn([560615,'橘100',-3.6],GAME['boards'])
        self.assertIn([502196,'切',8],GAME['boards'])
        self.assertNotIn([560629,'100',-3.6],GAME['boards'])
        s = [s for s,*_ in GAME['blocks']]
        self.assertEqual(s,sorted(set(s)))
        self.assertEqual(sum(545546<s0<555865 for s0 in s),5)
        self.assertEqual(len(GAME['signals']),len({tuple(q[:2]) for q in GAME['signals']}))


class TrackOffsets(unittest.TestCase):
    """只檢查設備中心到圖磚軌道中心的橫距。完整三角形淨空另用 clr23。"""
    @classmethod
    def setUpClass(cls):
        line = read_line()
        cls.paths = {}
        for k in 'SN':
            p = np.array(line[k]).reshape(-1,2).cumsum(0)/50
            d = np.r_[0,np.linalg.norm(np.diff(p,axis=0),axis=1).cumsum()]
            dc = line['dc'][k]
            d += np.interp(np.arange(len(d))/250,np.arange(len(dc)),dc)
            cls.paths[k] = p,d

    @staticmethod
    @lru_cache(None)
    def sidings(i):
        raw = (SRC.parent/f't/{i}.js').read_text()
        t = json.loads(raw[raw.index('{'):raw.rindex('}')+1])
        return [np.array(r['p'])+t['o'] for r in t['R']]

    def offsets(self,s):
        p,c = self.paths['S']
        i = c.searchsorted(s)
        v = p[i]-p[i-1]
        v /= np.linalg.norm(v)
        center = p[i]+v*(s-c[i])
        n,d = self.paths['N']
        j = d.searchsorted(s)
        yield 0
        for path in [n[j-600:j+600],*self.sidings(int(s//2400))]:
            u = (path-center)@v
            for h in np.flatnonzero((u[:-1]*u[1:]<=0)&(u[1:]!=u[:-1])):
                x = path[h]+(path[h+1]-path[h])*u[h]/(u[h]-u[h+1])
                yield (x-center)@[-v[1],v[0]]

    def test_centers(self):
        entries = [(s,o) for s,_,o,*_ in GAME['boards']]
        entries += [(s,o) for s,o,*_ in GAME['blocks']]
        entries += [(s,o) for _,_,s,o,_ in GAME['signals']]
        for s,o in entries:
            with self.subTest(s=s,o=o):
                self.assertGreaterEqual(min(abs(q-o) for q in self.offsets(s)),2)

    def test_yard_clearance(self):
        yard=json.loads((SRC/'M/yard217.json').read_text())
        for n,st in yard.items():
            signs=[(s,o,.195) for _,s,o,*_ in st.get('lamps',[])]
            signs.extend((s,o,.27) for _,o,_,_,s,*_ in st.get('stops',[]))
            for _,o,label,_,*x in st.get('boards',[]):
                signs.append((x[0] if x else st['first']-(int(label)-1)*20.3,o,.255))
            for s,o,width in signs:
                with self.subTest(station=n,s=s,o=o):
                    for center in self.offsets(s):
                        self.assertGreaterEqual(abs(o-center)-width,1.5)

    def test_fixture_clearance(self):
        for s,o,style,_ in GAME['fixtures']:
            with self.subTest(s=s,o=o,style=style):
                self.assertTrue(room(s,o,style))
                for track in self.offsets(s):
                    if style in ('圓背','圓側','五燈','高柱','五角背','八角背'):
                        # 向軌道側短臂 53 cm 加上燈盤半寬。
                        self.assertGreaterEqual(abs(track-o+.53*np.sign(o))-.4,1.5)

    def test_companions(self):
        # 新城與永樂兩股中心距略小於 4 m，改量實際外緣至兩側軌道。
        for s,o,kind,*_ in GAME['companions']:
            with self.subTest(s=s,o=o):
                for line in self.offsets(s):
                    if kind=='dw':
                        box = o - (.30 if abs(o)<2.1 else .42)*np.sign(o)
                        self.assertGreaterEqual(abs(line-box)-.13,1.5)
                        self.assertGreaterEqual(abs(line-o)-.165,1.5)
                    else:
                        self.assertGreaterEqual(abs(line-o)-.32,1.5)


if __name__=='__main__':
    unittest.main()
