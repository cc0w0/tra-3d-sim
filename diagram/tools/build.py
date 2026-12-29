#!/usr/bin/env python3
"""臺鐵運行圖：每天抓臺鐵開放資料（政府資料開放平臺 6138 臺鐵每日時刻表），轉成網頁用的 JSON。
用法：
  python3 diagram/tools/build.py                 # 從臺鐵網站抓今天起 7 天
  python3 diagram/tools/build.py --raw 資料夾     # 用本機已下載的 YYYYMMDD.json 測試
只用 Python 標準函式庫。"""
import json, re, os, sys, time, heapq, bisect, collections, datetime, urllib.request
import hashlib
import shutil
import tempfile
from html.parser import HTMLParser
from http.client import HTTPException
from urllib.parse import urljoin, urlsplit

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(os.path.dirname(HERE), 'data')
LIST_URL = 'https://ods.railway.gov.tw/tra-ods-web/ods/download/dataResource/railway_schedule/JSON/list'
MIRROR = 'https://ods.trc.com.tw'
LIST_URLS = (LIST_URL, urljoin(MIRROR, urlsplit(LIST_URL).path))
HOSTS = {urlsplit(v).hostname for v in LIST_URLS}
DAYS_AHEAD = 7
TZ = datetime.timezone(datetime.timedelta(hours=8))

ST = json.load(open(os.path.join(DATA, 'stations.json'), encoding='utf-8'))
AX = ST['axes']
TRK = json.load(open(os.path.join(DATA, 'track.json'), encoding='utf-8'))
ALIAS = {'1001': '1000'}  # 臺北-環島 → 臺北

# ---------- 車種名稱 ----------
NAMES = {'1101': '自強(太魯閣)', '1106': '自強(商務專開)', '1107': '自強(普悠瑪)', '1108': '自強(推拉式)',
         '1109': '自強(推拉式,親子車廂)', '110A': '自強(推拉式12輛)', '110F': '自強(DMU3100)', '110G': '自強(EMU3000)',
         '110H': '自強(EMU3000,親子車廂)', '110K': '自強(EMU3000,第9~11節自由座)', '110M': '自強(EMU3000,第9~11節自由座)',
         '1110': '莒光', '1131': '區間車', '1132': '區間快', '1150': '普通車(專開)'}
PREFIX = {'110': '自強', '111': '莒光', '112': '復興', '113': '區間車', '114': '普快車', '115': '普通車'}

def kname(c):
    return NAMES.get(c) or PREFIX.get(c[:3], '其他')

def sec(x):
    if not isinstance(x, str):
        raise ValueError('缺少時刻')
    h, m, s = map(int, x.split(':'))
    if (h, m, s) != (24, 0, 0) and not (0 <= h < 24 and 0 <= m < 60 and 0 <= s < 60):
        raise ValueError(f'時刻超出範圍：{x}')
    return h * 3600 + m * 60 + s

# ---------- 路網：車站在哪條軸、第幾公里 ----------
code_nodes = {}
for a, A in enumerate(AX):
    for i, s in enumerate(A):
        code_nodes.setdefault(s[0], []).append((a, i))
NAME = {s[0]: s[1] for A in AX for s in A}

def nbrs(n, line):
    a, i = n
    out = []
    for j in (i - 1, i + 1):
        if 0 <= j < len(AX[a]):
            w = abs(AX[a][j][2] - AX[a][i][2])
            if line == '2' and a == 0 and min(AX[a][i][2], AX[a][j][2]) >= 1001.2 - 1e-6:
                w += 500  # 走海線的車不要算到山線
            if line == '1' and a == 1:
                w += 500
            out.append(((a, j), w))
    for m in code_nodes[AX[a][i][0]]:
        if m != n:
            out.append((m, 0.001))
    return out

_cache = {}
def path(A, B, line):
    k = (A, B, line)
    if k in _cache:
        return _cache[k]
    src = code_nodes.get(A)
    dst = set(code_nodes.get(B, []))
    res = None
    if src and dst:
        D, P, h = {}, {}, []
        for s in src:
            D[s] = 0
            heapq.heappush(h, (0, s))
        while h:
            d, n = heapq.heappop(h)
            if d > D.get(n, 1e18):
                continue
            if n in dst:
                p = [n]
                while p[-1] in P:
                    p.append(P[p[-1]])
                res = p[::-1]
                break
            for m, w in nbrs(n, line):
                nd = d + w
                if nd < D.get(m, 1e18):
                    D[m] = nd
                    P[m] = n
                    heapq.heappush(h, (nd, m))
    _cache[k] = res
    return res

def nm(c):
    return NAME.get(c, c).replace('台', '臺')

def convert(raw):
    out = []
    for T in raw['TrainInfos']:
        Q = sorted(T['TimeInfos'], key=lambda z: int(z['Order']))
        st, last, add = [], -1, 0
        for z in Q:
            a = sec(z['ARRTime']) + add
            if a < last:
                add += 86400; a += 86400
            d = sec(z['DEPTime']) + add
            if d < a:
                add += 86400; d += 86400
            st.append([ALIAS.get(z['Station'], z['Station']), a, d])
            last = d
        if not st:
            continue
        groups = []
        cur = [None]
        def push(ax, pt):
            if cur[0] is None or cur[0][0] != ax:
                cur[0] = [ax, []]
                groups.append(cur[0])
            if not cur[0][1] or cur[0][1][-1] != pt:
                cur[0][1].append(pt)
        prev_end = None
        for i in range(len(st) - 1):
            p = path(st[i][0], st[i + 1][0], T.get('Line', ''))
            if not p:
                prev_end = None; cur[0] = None
                continue
            t0, t1 = st[i][2], st[i + 1][1]
            cum = [0]
            for x, y in zip(p, p[1:]):
                cum.append(cum[-1] + (abs(AX[x[0]][x[1]][2] - AX[y[0]][y[1]][2]) if x[0] == y[0] else 0))
            L = cum[-1] or 1
            if prev_end is not None and prev_end != p[0]:
                cur[0] = None
            for j, n in enumerate(p):
                a, ix = n
                km = AX[a][ix][2]
                if j == 0:
                    push(a, [i, km]); continue
                if j == len(p) - 1:
                    push(a, [i + 1, km]); continue
                prevn, nextn = p[j - 1], p[j + 1]
                if nextn[0] != a or AX[a][nextn[1]][0] == AX[a][ix][0]:
                    push(a, [-1, km, round(t0 + (t1 - t0) * cum[j] / L)]); cur[0] = None
                elif prevn[0] != a or AX[prevn[0]][prevn[1]][0] == AX[a][ix][0]:
                    push(a, [-1, km, round(t0 + (t1 - t0) * cum[j] / L)])
            prev_end = p[-1]
        out.append([T['Train'], kname(T.get('CarClass', '')), int(T.get('LineDir') or 0), nm(st[0][0]), nm(st[-1][0]), st, groups])
    return out

# ---------- 交會、待避、追越 ----------
def bucket(d):
    for lim, v in ((5, 40), (10, 60), (20, 90), (40, 140), (80, 190), (160, 330)):
        if d < lim:
            return v
    return 520

def hms(t):
    t = int(round(t)) % 86400
    return '%02d:%02d:%02d' % (t // 3600, t // 60 % 60, t % 60)

def events(TT):
    PS = [[s for s in A if s[3]] for A in AX]
    PK = [[s[2] for s in P] for P in PS]
    ALLK = [sorted(A, key=lambda s: s[2]) for A in AX]
    name = {(ax, round(s[2], 3)): s[1] for ax, P in enumerate(PS) for s in P}
    pres = collections.defaultdict(list)
    pieces = collections.defaultdict(list)
    for q in TT:
        n, S = q[0], q[5]
        for ax, pts in q[6]:
            P = [(S[w[0]][1], S[w[0]][2], w[1], True) if w[0] >= 0 else (w[2], w[2], w[1], False) for w in pts]
            segs = [(a[1], b[0], a[2], b[2], bucket(abs(b[2] - a[2]))) for a, b in zip(P, P[1:])]
            for i, pt in enumerate(P):
                dk = P[i + 1][2] - pt[2] if i + 1 < len(P) else 0
                if dk == 0 and i > 0:
                    dk = pt[2] - P[i - 1][2]
                dr = 1 if dk > 0 else -1
                er = 0 if pt[3] else max([s[4] for s in segs[max(0, i - 1):i + 1]] or [0])
                role = ''
                if pt[3]:
                    si = pts[i][0]
                    if si == 0:
                        role = 'first'
                    elif si == len(S) - 1:
                        role = 'last0' if pt[0] == pt[1] else 'last'
                pres[(ax, round(pt[2], 3))].append((pt[0], pt[1], pt[3], dr, n, er, role))
            for t0, t1, k0, k1, er in segs:
                if k0 == k1:
                    continue
                lo, hi = min(k0, k1), max(k0, k1)
                dr = 1 if k1 > k0 else -1
                K = PK[ax]
                f = lambda k: t0 + (t1 - t0) * (k - k0) / (k1 - k0)
                i0 = bisect.bisect_left(K, lo - 1e-6)
                i1 = bisect.bisect_right(K, hi + 1e-6)
                for j in range(i0, i1):
                    k = K[j]
                    if lo + 1e-6 < k < hi - 1e-6:
                        pres[(ax, round(k, 3))].append((f(k), f(k), False, dr, n, er, ''))
                for j in range(i0, i1 - 1):
                    kl, kr = K[j], K[j + 1]
                    if kl >= lo - 1e-6 and kr <= hi + 1e-6:
                        pieces[(ax, j)].append((dr, f(kl), f(kr), n, er))
    E, seen = [], set()
    tg = lambda ax, place: TRK['g'].get('%d|%s' % (ax, place), 2)
    ts = lambda ax, st: TRK['s'].get('%d|%s' % (ax, st), 2)
    for (ax, k), L in pres.items():
        stn = name.get((ax, k))
        if stn is None:
            continue
        L.sort(key=lambda x: (x[0], -x[3], x[1]))
        for i, X in enumerate(L):
            if not X[2] or X[1] <= X[0]:
                continue
            for Y in L[i + 1:]:
                if Y[0] > X[1]:
                    break
                if Y[4] == X[4] or Y[0] < X[0] or Y[6] in ('first', 'last0'):
                    continue
                key = (stn, ax, frozenset((X[4], Y[4])))
                if key in seen:
                    continue
                if X[3] != Y[3]:
                    typ = '交會'
                elif Y[1] < X[1]:
                    typ = '待避'
                else:
                    continue
                seen.add(key)
                E.append([typ, stn, X[4], hms(X[0]), hms(X[1]), Y[4], hms(Y[0]), 1 if Y[2] else 0, Y[5], ts(ax, stn), '', int(round(Y[0])), k, ax])
    for (ax, j), L in pieces.items():
        kl, kr = PK[ax][j], PK[ax][j + 1]
        D = kr - kl
        place = PS[ax][j][1] + '－' + PS[ax][j + 1][1]
        up = [x for x in L if x[0] > 0]
        dn = [x for x in L if x[0] < 0]
        nodes = [s for s in ALLK[ax] if kl - 1e-6 <= s[2] <= kr + 1e-6]
        T_ = tg(ax, place)
        dn.sort(key=lambda b: b[2])
        for a in up:
            for b in dn:
                if a[2] > b[2] and a[1] < b[1]:
                    va = D / (a[2] - a[1]); vb = D / (b[1] - b[2])
                    t = (kr - kl + va * a[1] + vb * b[2]) / (va + vb)
                    km = kl + va * (t - a[1])
                    nr = min(nodes, key=lambda s: abs(s[2] - km))[1] if T_ else ''
                    E.append(['交會', place, a[3], '', '', b[3], hms(t), 0, max(a[4], b[4]), T_, nr, int(round(t)), round(km, 3), ax])
        for grp in (up, dn):
            for x in grp:
                for y in grp:
                    xi, xo = (x[1], x[2]) if x[0] > 0 else (x[2], x[1])
                    yi, yo = (y[1], y[2]) if y[0] > 0 else (y[2], y[1])
                    if not (xi < yi and xo > yo):
                        continue
                    v1 = D / (xo - xi); v2 = D / (yo - yi)
                    t = (v2 * yi - v1 * xi) / (v2 - v1)
                    d = v1 * (t - xi)
                    km = kl + d if x[0] > 0 else kr - d
                    done = False
                    for kk in sorted((kl, kr), key=lambda z: abs(z - km)):
                        ty = y[1] if kk == kl else y[2]
                        sn = name[(ax, round(kk, 3))]
                        for P_ in pres.get((ax, round(kk, 3)), []):
                            if P_[4] == x[3] and P_[2] and P_[1] > P_[0] and P_[0] <= ty <= P_[1]:
                                # 待避標記必須同時落在本站的停車線和另一車的通過線上。
                                # 推算交點落在站外時，保留實際的站間追越交點。
                                key = (sn, ax, frozenset((x[3], y[3])))
                                if key not in seen:
                                    seen.add(key)
                                    E.append(['待避', sn, x[3], hms(P_[0]), hms(P_[1]), y[3], hms(ty), 0, y[4], ts(ax, sn), '', int(round(ty)), kk, ax])
                                done = True
                                break
                        if done:
                            break
                    if not done:
                        E.append(['追越', place, x[3], '', '', y[3], hms(t), 0, max(x[4], y[4]), T_, '', int(round(t)), round(km, 3), ax])
    E.sort(key=lambda e: (e[11], e[12]))
    return E

# ---------- 下載 ----------
class FileList(HTMLParser):
    """臺鐵下載頁的連結。支援相對網址、單引號、換行和檔名外的 span。"""
    def __init__(self, page):
        super().__init__()
        self.page = page
        self.found = {}
        self.href = ''
        self.label = []

    def handle_starttag(self, tag, attrs):
        if tag == 'a':
            self.href = dict(attrs).get('href') or ''
            self.label = []

    def handle_data(self, value):
        if self.href:
            self.label.append(value)

    def handle_endtag(self, tag):
        if tag != 'a' or not self.href:
            return
        target = urlsplit(urljoin(self.page, self.href))
        self.href = ''
        if target.scheme != 'https' or target.hostname not in HOSTS:
            return
        match = re.search(r'(?<!\d)(\d{8})\.json\b', ''.join(self.label), re.I)
        if match and '/download/' in target.path:
            self.found[match[1]] = target.geturl()


def parse_listing(page, content):
    parser = FileList(page)
    parser.feed(content.decode('utf-8-sig', 'replace'))
    parser.close()
    if not parser.found:
        raise ValueError(f'下載清單沒有日期檔名（取得 {len(content)} 位元組）')
    return parser.found


def download(urls, parse, tries=4):
    # 200 也可能是暫時的說明頁或錯誤頁。解析亦列入重試，兩個臺鐵官方站交替使用。
    for k in range(tries):
        url = urls[k % len(urls)]
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (tra-diagram updater)'})
            with urllib.request.urlopen(req, timeout=30) as response:
                return parse(url, response.read())
        except (OSError, HTTPException, ValueError, KeyError, TypeError) as exc:
            print(f'第 {k+1} 次讀取 {urlsplit(url).hostname} 失敗，{exc}', file=sys.stderr)
            if k+1 == tries:
                raise RuntimeError('無法取得完整的臺鐵時刻資料，保留原有資料') from exc
            time.sleep(3 * (k+1))


def remote_files(required=()):
    def read(page, body):
        files = parse_listing(page, body)
        if not all(day in files for day in required):
            raise ValueError('清單缺少未來七天的時刻檔')
        return files
    return download(LIST_URLS, read)


def write_batch(pending):
    """先寫妥所有內容，最後更換日期清單。替換失敗便復原前面換過的檔案。"""
    staging = tempfile.mkdtemp(prefix='.timetable-', dir=DATA)
    changed = []
    keep_backup = False
    try:
        for name, text in pending.items():
            path = os.path.join(DATA, name)
            backup = None
            if os.path.exists(path):
                with open(path, encoding='utf-8') as handle:
                    if handle.read() == text:
                        continue
                backup = os.path.join(staging, name + '.old')
                shutil.copy2(path, backup)
            tmp = os.path.join(staging, name)
            with open(tmp, 'w', encoding='utf-8') as handle:
                handle.write(text)
                handle.flush()
                os.fsync(handle.fileno())
            changed.append((tmp, path, backup))
        try:
            for tmp, path, _ in changed:
                os.replace(tmp, path)
        except BaseException:
            # 以暫存檔是否仍在判斷替換已完成，涵蓋兩次替換之間的鍵盤中斷。
            keep_backup = True
            for tmp, path, backup in reversed(changed):
                if os.path.exists(tmp):
                    continue
                if backup is None:
                    os.replace(path, tmp)
                else:
                    os.replace(backup, path)
            keep_backup = False
            raise
    finally:
        if keep_backup:
            print('復原未完成，原始檔保留於', staging, file=sys.stderr)
        else:
            shutil.rmtree(staging)


def serialize(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':'), allow_nan=False)


def validate_day(data, d, previous):
    raw = json.loads(data.decode('utf-8-sig'))
    trains = raw['TrainInfos']
    if not isinstance(trains, list):
        raise ValueError(f'{d} 的 TrainInfos 格式錯誤')
    # 同一份全臺資料平常約 900 班。與同日或前一批相較，少三成就保留完整的舊檔。
    counts = {q['d']: q['n'] for q in previous.get('days', [])}
    reference = counts.get(d) or (sum(counts.values())/len(counts) if counts else 0)
    minimum = max(100, reference*.7)
    if len(trains) < minimum:
        raise ValueError(f'{d} 只收到 {len(trains)} 班，前一批約 {reference:.0f} 班')
    rows = convert(raw)
    if (len(rows) != len(trains) or
            any(not isinstance(r[0], str) or not r[0].strip() or '@' in r[0] for r in rows) or
            len({r[0] for r in rows}) != len(rows)):
        raise ValueError(f'{d} 有空白或重複車次')
    if any(len(r[5]) < 2 for r in rows) or sum(bool(r[6]) for r in rows) < minimum:
        raise ValueError(f'{d} 車次缺少可用停站或路線')
    return rows


NEXT_UNTIL = 8 * 3600  # 隔天清晨這個時間以前出發的車，也接在當天圖的右邊（24:00 以後）

def shift(q, off, tag):
    """把前一天或隔天的車搬到這一天的時間軸：時刻加減 24 小時，車次後面加 @+1／@-1 區分。"""
    st = [[c, a + off, d + off] for c, a, d in q[5]]
    groups = [[ax, [w if w[0] >= 0 else [w[0], w[1], w[2] + off] for w in pts]] for ax, pts in q[6]]
    return [q[0] + tag, q[1], q[2], q[3], q[4], st, groups]

def day_after(d, k=1):
    return (datetime.datetime.strptime(d, '%Y%m%d') + datetime.timedelta(days=k)).strftime('%Y%m%d')

def main():
    args = sys.argv[1:]
    today = datetime.datetime.now(TZ).date()
    want = [(today + datetime.timedelta(days=i)).strftime('%Y%m%d') for i in range(DAYS_AHEAD)]
    index = os.path.join(DATA, 'days.json')
    if os.path.exists(index):
        with open(index, encoding='utf-8') as handle:
            previous = json.load(handle)
    else:
        previous = {}
    if '--raw' in args:
        src = args[args.index('--raw') + 1]
        avail = sorted(f[:8] for f in os.listdir(src) if re.fullmatch(r'\d{8}\.json', f))
        if '--dates' in args:
            want = args[args.index('--dates') + 1].split(',')
        else:
            want = [d for d in want if d in avail] or avail[:DAYS_AHEAD]
            if len(want) < len(previous.get('days', [])):
                raise ValueError('原檔日期少於現有資料，保留原有清單。只測部分日期時請指定 --dates')
        if not want or any(d not in avail for d in want):
            raise ValueError('找不到指定日期的時刻檔')
        def load(d):
            with open(os.path.join(src, d + '.json'), 'rb') as handle:
                return validate_day(handle.read(), d, previous)
    else:
        files = remote_files(want)
        avail = files.keys()
        def load(d):
            url = files[d]
            alternate = next(host for host in HOSTS if host != urlsplit(url).hostname)
            urls = [url, urlsplit(url)._replace(netloc=alternate).geturl()]
            return download(urls, lambda _, data: validate_day(data, d, previous))
    # 所有日期（含供跨日顯示的相鄰兩天）全部通過後才開始替換。
    own = {d: load(d) for d in want}
    nxt = day_after(want[-1])
    if nxt in avail:
        own[nxt] = load(nxt)
    prv = day_after(want[0], -1)
    old = os.path.join(DATA, 't%s.json' % prv)
    if prv in avail:
        own[prv] = load(prv)
    elif os.path.exists(old):
        with open(old, encoding='utf-8') as handle:
            own[prv] = [q for q in json.load(handle) if '@' not in q[0]]
    pending = {}
    days = []
    digest = hashlib.sha256()
    for d in want:
        tt = list(own[d])
        n_own = len(tt)
        for q in own.get(day_after(d), []):
            if q[5][0][2] < NEXT_UNTIL:
                tt.append(shift(q, 86400, '@+1'))
        for q in own.get(day_after(d, -1), []):
            # 終點恰好 00:00 到站，或跨午夜仍在停站，都要接到新日。
            if q[5][-1][2] >= 86400:
                tt.append(shift(q, -86400, '@-1'))
        events_today = [e for e in events(tt) if e[11] >= 0]
        for kind, rows in [('t', tt), ('e', events_today)]:
            name = f'{kind}{d}.json'
            pending[name] = serialize(rows)
            digest.update(name.encode())
            digest.update(pending[name].encode())
        days.append({'d': d, 'n': n_own, 'e': len(events_today)})
        print(d, '列車', n_own, '含跨日', len(tt), '交會待避追越', len(events_today))
    info = {'days': days, 'source': '臺鐵每日時刻表（政府資料開放平臺 data.gov.tw/dataset/6138）',
            'v': 2, 'revision': digest.hexdigest()[:20]}
    if any(previous.get(k) != v for k, v in info.items()) or 'updated' not in previous:
        info['updated'] = datetime.datetime.now(TZ).strftime('%Y-%m-%d %H:%M:%S')
    else:
        info['updated'] = previous['updated']
    pending[os.path.basename(index)] = serialize(info)
    write_batch(pending)
    # 線上更新保留前一天供跨日使用。本機指定檔案時不清除其他日期。
    if '--raw' not in args:
        keep = set(pending) | {f't{prv}.json', f'e{prv}.json'}
        for name in os.listdir(DATA):
            if re.fullmatch(r'[te]\d{8}\.json', name) and name not in keep:
                os.remove(os.path.join(DATA, name))


if __name__ == '__main__':
    main()
