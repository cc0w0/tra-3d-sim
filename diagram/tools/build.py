#!/usr/bin/env python3
"""臺鐵運行圖：每天抓臺鐵開放資料（政府資料開放平臺 6138 臺鐵每日時刻表），轉成網頁用的 JSON。
用法：
  python3 diagram/tools/build.py                 # 從臺鐵網站抓今天起 7 天
  python3 diagram/tools/build.py --raw 資料夾     # 用本機已下載的 YYYYMMDD.json 測試
只用 Python 標準函式庫。"""
import json, re, os, sys, time, heapq, bisect, collections, datetime, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(os.path.dirname(HERE), 'data')
LIST_URL = 'https://ods.railway.gov.tw/tra-ods-web/ods/download/dataResource/railway_schedule/JSON/list'
BASE = 'https://ods.railway.gov.tw'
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
    h, m, s = map(int, x.split(':'))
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
                            if P_[4] == x[3] and P_[2] and P_[1] > P_[0] and P_[0] - y[4] <= ty <= P_[1] + y[4]:
                                E.append(['待避', sn, x[3], hms(P_[0]), hms(P_[1]), y[3], hms(ty), 0, y[4], ts(ax, sn), '', int(round(t)), kk, ax])
                                done = True
                                break
                        if done:
                            break
                    if not done:
                        E.append(['追越', place, x[3], '', '', y[3], hms(t), 0, max(x[4], y[4]), T_, '', int(round(t)), round(km, 3), ax])
    E.sort(key=lambda e: (e[11], e[12]))
    return E

# ---------- 下載 ----------
def get(url, tries=4):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (tra-diagram updater)'})
            return urllib.request.urlopen(req, timeout=120).read()
        except Exception as e:
            print('下載失敗，重試', k + 1, url, e, file=sys.stderr)
            time.sleep(10 * (k + 1))
    raise RuntimeError('下載不到 ' + url)

def remote_files():
    h = get(LIST_URL).decode('utf-8', 'replace')
    found = {}
    for href, d in re.findall(r'href="([^"]*exceptionDataResource/[0-9a-fA-F]+)"[^>]*>\s*(\d{8})\.json', h):
        found[d] = href if href.startswith('http') else BASE + href
    if not found:
        raise RuntimeError('清單頁格式變了，找不到 YYYYMMDD.json')
    return found

def dump(obj, path):
    s = json.dumps(obj, ensure_ascii=False, separators=(',', ':'))
    old = open(path, encoding='utf-8').read() if os.path.exists(path) else None
    if old != s:
        open(path, 'w', encoding='utf-8').write(s)
        return True
    return False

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
    if '--raw' in args:
        src = args[args.index('--raw') + 1]
        avail = sorted(f[:8] for f in os.listdir(src) if re.fullmatch(r'\d{8}\.json', f))
        if '--dates' in args:
            want = args[args.index('--dates') + 1].split(',')
        else:
            want = [d for d in want if d in avail] or avail[:DAYS_AHEAD]
        has = lambda d: d in avail
        load = lambda d: open(os.path.join(src, d + '.json'), 'rb').read()
    else:
        files = remote_files()
        want = [d for d in want if d in files]
        if not want:
            raise RuntimeError('臺鐵網站上沒有今天以後的時刻檔')
        has = lambda d: d in files
        load = lambda d: get(files[d])
    # 各天自己的車（不含跨日接上的）
    own = {}
    for d in want:
        own[d] = convert(json.loads(load(d).decode('utf-8-sig')))
    nxt = day_after(want[-1])
    if has(nxt):
        own[nxt] = convert(json.loads(load(nxt).decode('utf-8-sig')))
    prv = day_after(want[0], -1)
    old = os.path.join(DATA, 't%s.json' % prv)
    if has(prv):
        own[prv] = convert(json.loads(load(prv).decode('utf-8-sig')))
    elif os.path.exists(old):  # 臺鐵網站只留今天以後，前一天用上次存的
        own[prv] = [q for q in json.load(open(old, encoding='utf-8')) if '@' not in q[0]]
    days = []
    for d in want:
        TT = list(own[d])
        n_own = len(TT)
        for q in own.get(day_after(d), []):
            if q[5][0][2] < NEXT_UNTIL:
                TT.append(shift(q, 86400, '@+1'))
        for q in own.get(day_after(d, -1), []):
            if q[5][-1][1] > 86400:
                TT.append(shift(q, -86400, '@-1'))
        E = [e for e in events(TT) if e[11] >= 0]
        dump(TT, os.path.join(DATA, 't%s.json' % d))
        dump(E, os.path.join(DATA, 'e%s.json' % d))
        days.append({'d': d, 'n': n_own, 'e': len(E)})
        print(d, '列車', n_own, '（含跨日接上的', len(TT), '）交會待避追越', len(E))
    keep = {'stations.json', 'track.json', 'days.json', 't%s.json' % prv} | {p + x['d'] + '.json' for x in days for p in 'te'}
    for f in os.listdir(DATA):
        if re.fullmatch(r'[te]\d{8}\.json', f) and f not in keep:
            os.remove(os.path.join(DATA, f))
    info = {'days': days, 'source': '臺鐵每日時刻表（政府資料開放平臺 data.gov.tw/dataset/6138）', 'v': 2}
    oldi = json.load(open(os.path.join(DATA, 'days.json'), encoding='utf-8')) if os.path.exists(os.path.join(DATA, 'days.json')) else {}
    if any(oldi.get(k) != v for k, v in info.items()) or 'updated' not in oldi:
        info['updated'] = datetime.datetime.now(TZ).strftime('%Y-%m-%d %H:%M')
    else:
        info['updated'] = oldi['updated']
    dump(info, os.path.join(DATA, 'days.json'))

if __name__ == '__main__':
    main()
