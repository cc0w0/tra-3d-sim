"""217 次時間軸。只讀外部文字表和遊戲線形，座標一律為逆行 S 公尺。"""
import argparse
import json
import re
from bisect import bisect_left
from pathlib import Path
from statistics import median

SRC = Path(__file__).resolve().parents[1]
WORK = SRC / '素材/217'


def seconds(t):
    return sum(float(x)*k for x, k in zip(t.split(':')[::-1], (1, 60, 3600)))


def stamp(t):
    return f'{int(t//60):02d}:{t%60:05.2f}'.rstrip('0').rstrip('.')


def table(header, rows):
    def row(cols):
        return '| ' + ' | '.join(str(v).replace('|', '｜') for v in cols) + ' |'
    return '\n'.join([row(header), row(['---']*len(header)), *map(row, rows)]) + '\n'


def read_line():
    # 讀已完成的版本，避免把進行中的線形、暫存圖磚帶進來。
    line = (SRC.parent / 't/line.js').read_text()
    return json.loads(line[line.index('{'):line.rindex('}')+1])


def interp(points, t):
    """不跨越資料邊界外插。"""
    i = bisect_left(points, (t,))
    if i < len(points) and t == points[i][0]:
        return points[i][1]
    if not 0 < i < len(points):
        return None
    a, x, *_ = points[i-1]
    b, y, *_ = points[i]
    return x+(t-a)/(b-a)*(y-x)


def error(points, i):
    t, s, *_ = points[i]
    est = interp(points[:i]+points[i+1:], t)
    return None if est is None else est-s


def delta(x):
    return '—' if x is None else f'{x:+.1f}'


def summary(errors):
    a = sorted(abs(x) for x in errors if x is not None)
    return f'{len(a)} 點，絕對差中位 {median(a):.1f} m，最大 {max(a):.1f} m'


class Timeline:
    def __init__(self, root, cfg):
        self.cfg, self.root = cfg, root
        game = read_line()
        self.st = {s['n']: s['S'] for s in game['st']}
        self.br = [p for p in game['br'] if 500600 < p[0] < 580134]
        self.nf = game['nf']
        self.mt, self.lengths = {}, []
        for lane in ('mt', 'tn'):
            for row in game[lane]:
                a,b,kind,old = row[:4]
                if kind!='bore' or not 500600<a<580134:
                    continue
                n=cfg['structureNames'][lane].get(old,old)
                if lane=='mt':
                    self.mt[n]=[a,b]
                else:
                    a,b=row[6:8]  # tn 前兩欄為 S 投影，不能直接相減
                if n in cfg['register2011']:
                    num,length=cfg['register2011'][n]
                    self.lengths.append((num,n,'S' if lane=='mt' else 'N',a,b,length))
        tunnel,when=cfg['gallery']
        self.gallery, = [(a,b) for a,b,k,*_ in game['mt']
                         if k=='gal' and a==self.mt[tunnel][1]]
        self.marks, self.skipped, self.posts, self.half = [], [], 0, []
        for batch in cfg['batches']:
            lines = self.lines(batch, '里程牌表')
            for i,line in enumerate(lines):
                if line.startswith('藍色「1/2」圓牌（') and '都在右邊' in line:
                    for item in lines[i+1].split('、'):
                        self.half.append((seconds(item.split('（')[0]),'不確定' in item))
                if not re.match(r'^\d+:\d+:\d+(?:\.\d+)?｜', line):
                    continue
                time, side, kind, word, note = line.split('｜')
                if kind == '電桿牌':
                    self.posts += 1
                    continue
                if kind.startswith('公里牌') or kind == '百公尺樁':
                    if note.startswith('清楚') and not re.search('不確定|□|像', word+note):
                        digits = list(map(int, re.findall(r'「(\d+)」', word)))
                        if len(digits) != (2 if kind == '百公尺樁' else 1):
                            raise ValueError(line)
                        k = digits[0]*1000 + (digits[1]*100 if len(digits)==2 else 0)
                        self.marks.append((seconds(time), k, kind, side))
                        continue
                self.skipped.append((time, side, kind, word, note))
        # S＋K 仍沿用原七處道口的中位數，官表 K 與本股圖點另列。
        self.cross = [(seconds(t) if t else None,s,n,k)
                      for n,(t,s,k) in cfg['crossings'].items()]
        self.zero = cfg['zeroS']
        self.points = []
        for name, times in cfg['portals'].items():
            a,b = self.mt[name]
            if name==tunnel:
                self.points.append((seconds(when),b,name+'本體接棚'))
                b=self.gallery[1]
            self.points.extend([(seconds(times[0]),a,name+'入'),
                                (seconds(times[1]),b,name+('棚段出' if name==tunnel else '出'))])
        for n in cfg['stationControls']:
            for t,s,end in zip(cfg['stations'][n], self.st[n], '頭尾'):
                if t:
                    self.points.append((seconds(t), s, n+'月台'+end))
        self.points.extend((seconds(t), s, label) for t,s,label in cfg['controls'])
        self.points.sort()
        # 先以兩個橋位與過牌秒數獨立定位 K1。K18 至 K1 改沿 N 插值，
        # 經同一條 nf 對應表映回 S，分洞段不硬加固定距離。
        ks,ke,left,right = cfg['northKm']
        times={k:t for t,k,*_ in self.marks}
        n0=self.to_n(self.zero-ks)
        limits=[(seconds(t),self.to_n(interp(self.points,seconds(t)))) for t in (left,right)]
        n1=interp(limits,times[ke])
        self.north=[(-ks,n0),(-ke,n1)]
        self.last_mark=times[ke]
        self.raw = [(t,self.from_k(k),f'{kind} K{k/1000:g}') for t,k,kind,_ in self.marks]
        self.raw.extend((t,s,n+'平交道') for t,s,n,k in self.cross if t is not None)
        self.raw.sort()
        self.points=sorted(self.points+self.raw)
        name,_,kc,kd=cfg['slowExit']
        ta,tb=map(seconds,cfg['portals'][name])
        self.slow=(ta,tb,times[kc],times[kd])
        for p,q in zip(self.points,self.points[1:]):
            if p[0] >= q[0] or p[1] >= q[1]:
                raise ValueError(f'時間或里程倒退 {p} {q}')

    def lines(self, batch, name):
        return (self.root / batch / (name+'.txt')).read_text(encoding='utf-8-sig').splitlines()

    def to_n(self,s):
        f=self.nf
        p=(s-f['s0'])/f['st']
        j=int(p)
        if not 0<=p<len(f['n'])-1:
            raise ValueError(s)
        return f['n'][j]+(p-j)*(f['n'][j+1]-f['n'][j])

    def to_s(self,n):
        f=self.nf
        j=bisect_left(f['n'],n)
        if j==0 or j==len(f['n']):
            raise ValueError(n)
        a,b=f['n'][j-1:j+1]
        return f['s0']+f['st']*(j-1+(n-a)/(b-a))

    def from_k(self,k):
        if -k < self.north[0][0]:
            return self.zero-k
        n=interp(self.north,-k)
        return self.to_s(n) if n is not None else None

    def estimate(self,t):
        ta,tb,tc,_=self.slow
        s=interp(self.points,t)
        if not ta<t<tb:
            return s
        # 新和仁洞內三次 Hermite，兩端斜率取相鄰段均速。限制在
        # 0～2 倍洞內均速，保持單調。出口以後按低速段單獨內插。
        tp,p,*_=self.points[bisect_left(self.points,(ta,))-1]
        a,b,c=[interp(self.points,x) for x in (ta,tb,tc)]
        avg=(b-a)/(tb-ta)
        v0=min(2*avg,(a-p)/(ta-tp))
        v1=min(2*avg,(c-b)/(tc-tb))
        u=(t-ta)/(tb-ta)
        return s+(tb-ta)*u*(1-u)*((1-u)*(v0-avg)+u*(avg-v1))

    def at(self, t):
        return self.estimate(seconds(t))

    def linear_error(self,points,i):
        t,s,*_=points[i]
        # K1 的座標來自兩側橋位，若把它拿來檢查兩橋，等於重用待驗點。
        if t==self.last_mark:
            return None
        others=[p for p in points if p[0]!=self.last_mark and p[0]!=t]
        est=interp(others,t)
        return None if est is None else est-s

    def leave_one(self,i):
        t,s,*_=self.points[i]
        _,tb,tc,td=self.slow
        if t==self.last_mark:
            # 不能用同一對橋位生成 K1 再驗證自己，改用 K18 沿 N 推回。
            ks,ke,*_=self.cfg['northKm']
            return self.to_s(self.north[0][1]+ks-ke)-s
        if t!=tb:
            return self.linear_error(self.points,i)
        # 抽掉北口時不可使用北口 S。以隨後兩座實讀樁的低速回推。
        c,d=interp(self.points,tc),interp(self.points,td)
        return c-(tc-tb)*(d-c)/(td-tc)-s

    def label(self, t):
        s = self.at(t)
        return f'約 {s:.0f}' if s is not None else '未確認（範圍外）'

    def report(self):
        out = ['## 換算方法與誤差（公尺）',
               f'S 沿遊戲逆行線增加，北迴線 K 遞減。前段保留原七處道口基準 S＋K＝{self.zero:.1f}。'
               '另以 13 處官方道口里程與本股圖點核對，12 處有實見秒數。康樂村未確認，不補秒。'
               '營業里程、舊表與工務里程分開，不再減 R19、R20。',
               table(['平交道','通過','官方 K 公尺','本股圖點 S','S＋K 減基準'],
                     [(n,stamp(t) if t else '未確認',k,s,delta(s+k-self.zero)) for t,s,n,k in self.cross]),
               summary(s+k-self.zero for t,s,n,k in self.cross),
               f'兩批共採 {len(self.marks)} 個公里牌／百公尺樁。排除 {self.posts} 筆電桿牌。'
               '鐵道局《臺鐵110年2月23日海端站事故專案調查報告》現場量測表將桿號和里程分列，'
               '無法確認北迴線下排、字尾到公尺的換算。未用電桿底牌、半公里牌或防護區界反推里程。半公里牌只核對通過時間和位置，不補整數公里。',
               '先按里程標及道口分段線性內插，再用可定位的月台邊界、洞口和少數地標細分。'
               '新清水 18:09.8 本體接棚，18:15.5 出棚。新和仁洞內用相鄰段均速作端點斜率的單調三次內插，洞外另分段。其他洞內依兩端平均速度。所有 S 均為約值。'
               '不外插花蓮起動至月台尾及蘇澳新月台尾以外的資料。'
               '無時速，過牌讀秒本身約差 0.1～0.2 秒，按 35 m/s 約 3.5～7 m，另有加減速、鏡頭及線形差。',
               '「留一差」為移除該點後由相鄰兩點估算減該點 S。分段檢查抽掉新和仁北口時，僅用出洞後的 K48.1、K48 兩樁回推。「原差」為只用牌與道口估算減地標 S。'
               '兩者均不是實測定位精度。首尾無法留一。控制點不可用來獨立驗證同一月台或隧道長。']
        out.append('K1 的位置來自兩側橋位。線性留一檢查排除衍生的 K1，避免用它反向核對兩側橋位。分段檢查另以 K18 沿 N 推到 K1。')
        for name, pts in [('僅牌與道口', self.raw), ('加地標後',self.points)]:
            out.append(name+'留一檢查，'+summary(self.linear_error(pts,i) for i in range(len(pts))))
        out.append('分段留一檢查，'+summary(self.leave_one(i) for i in range(len(self.points))))
        out.append(table(['時間','依據','約 S','線性留一差','分段留一差','原差','至下點 m/s'], [
            (stamp(t),name,round(s,1),delta(self.linear_error(self.points,i)),delta(self.leave_one(i)),
             '—' if (t,s,name) in self.raw or (u:=interp(self.raw,t)) is None else delta(u-s),
             '—' if i+1==len(self.points) else round((self.points[i+1][1]-s)/(self.points[i+1][0]-t),1))
            for i,(t,s,name) in enumerate(self.points)]))
        (_,n0),(_,n1)=self.north
        ks,ke,*_=self.cfg['northKm']
        x,y=self.to_s(n0),self.to_s(n1)
        out.append(f'K18 至 K1 依兩股同斷面表 nf 換算。K1 由路塹跨線橋至聖湖橋入口在 N 內插，'
                   f'N {n1:.1f} → S {y:.1f}。對照 K18 的 S {x:.1f}、N {n0:.1f}，'
                   f'兩標間 S 距離差 {delta(y-x-ks+ke)} m，N 距離差 {delta(n1-n0-ks+ke)} m。'
                   '兩端間在 N 線性配準，再映回 S。不外推全線工務斷鏈。')
        name,k,*_=self.cfg['slowExit']
        a,b=self.mt[name]
        length=self.cfg['register2011'][name][1]
        i=bisect_left(self.points,(self.slow[1],))
        out.append(f'{name}南口官方 K{k//1000}+{k%1000:03d}，局部 S＋K＝{a+k:.1f}。工程長 {length:g} m，'
                   f'南口加工程長對北口差 {delta(a+length-b)} m。北口推算 K{int(k-length)//1000}+{int(k-length)%1000:03d}，非公告值。'
                   f'抽掉北口，原均速差 {delta(error(self.points,i))} m，低速回推差 {delta(self.leave_one(i))} m。'
                   '已知北口 S 仍固定，減速過程未確認，模糊牌不參與擬合。')
        # 這三面數字較糊，絕不加入控制點或補上遊戲牌。只供條件試算。
        test=[]
        for time,_,kind,word,note in self.skipped:
            t=seconds(time)
            if not self.slow[0]<t<self.slow[1] or not kind.startswith('公里牌'):
                continue
            num=re.fullmatch('「(\\d+)」',word)
            if not num:
                continue
            target=a+k-int(num[1])*1000
            test.append([time,word,note,delta(interp(self.points,t)-target),delta(self.at(time)-target)])
        out.append('新和仁洞內弱證檢查。假設模糊牌的原表讀值成立且南口 K51+178 至該點無斷鏈，'
                   '對照兩種時間估算。讀值與精確減速起點未確認，不作控制點或補字。')
        out.append(table(['時刻','原表','清晰度','等速差','減速內插差'],test))
        out.append('### 2011 年臺鐵隧道表與本股長度（公尺）')
        out.append(table(['清冊','洞名','弧長','南口','北口','遊戲長','表長','差'],
                         [(num,n,d,a,b,round(b-a,1),l,delta(b-a-l)) for num,n,d,a,b,l in self.lengths]))
        out.append('### 其他讀值（只核對，含用來配對道口的 K 名牌，不當作桿位）')
        out.append(table(['時間','側','類型','原讀值','清晰度','該時間 S'],
                         [(*row,self.label(row[0])) for row in self.skipped]))
        return '\n\n'.join(out)


def arguments():
    p = argparse.ArgumentParser()
    p.add_argument('--data', type=Path, default=SRC.parent.parent/'217次資料')
    p.add_argument('--config', type=Path, default=Path(__file__).with_name('b217.json'))
    p.add_argument('--write', action='store_true', help='由比對程式更新遊戲資料')
    p.add_argument('times', nargs='*', help='分:秒 或 時:分:秒')
    args = p.parse_args()
    return args, Timeline(args.data, json.loads(args.config.read_text()))


if __name__ == '__main__':
    args, axis = arguments()
    if args.times:
        for t in args.times:
            print(t, axis.label(t))
    else:
        print(axis.report())
