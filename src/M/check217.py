"""依人工核讀的選用表比對既有 3D 資料。預設只寫本機報告，--write 才產生遊戲資料。"""
import json
import re
from collections import Counter, defaultdict

from t217 import SRC, WORK, arguments, delta, interp, seconds, stamp, table
from tracks217 import settle

SAME, CHANGE, NEW, OLD, UNCERTAIN = STATUS = (
    '一致', '要改', '217 有遊戲沒有', '遊戲有 217 沒看到', '不確定')
OUTPUT = SRC / 'H/ref/route217.json'


def position(s, old):
    if old is None:
        return NEW
    return CHANGE if abs(s-old) > 12 else SAME


def side(offset):
    return '左' if offset < 0 else '右'


def validate_face(face, word, note, shape):
    if '背面' in word+shape or '正反面' in note:
        raise ValueError('背面不可立牌')
    numbers = re.findall(r'\d+', face)
    if numbers and (numbers != re.findall(r'\d+', word) or re.search('不確定|看不清楚|像|□', word+note)):
        raise ValueError(f'數字未確認 {face} {word}')
    if face == '注意前方速限' and word != face:
        raise ValueError(word)


class Review:
    def __init__(self, axis, data):
        self.axis = axis
        self.data = data
        self.groups = defaultdict(list)
        self.numeric = []
        self.game = dict(boards=[], blocks=[], signals=[], rails=[], greenTop=[], companions=[], plaques=data['plaques'])

    def add(self, group, name, time, new, old, status, action):
        if status not in STATUS:
            raise ValueError(status)
        self.groups[group].append((name,time,new,old or '—',status,action))

    def board(self, s, desc):
        self.game['boards'].append([round(s), *desc])

    def speed(self):
        for batch in self.axis.cfg['batches']:
            chosen = self.data['speed'][batch]
            previous = self.data['previousSpeed'].get(batch,{})
            seen = set()
            for line in self.axis.lines(batch, '限速牌表'):
                if not re.match('^乙?\\d+｜',line):
                    continue
                no,t,d,mount,shape,word,_,_,note,_ = line.split('｜')
                if no in seen:
                    raise ValueError('重複編號 '+no)
                seen.add(no)
                s = self.axis.at(t)
                group = '限速表乙' if no.startswith('乙') else '限速表甲'
                label = batch+'-'+no+' '+d
                old = None
                action = '未確認，不放' if '背面' not in shape+word else '背面或疑似背面，不放'
                status = UNCERTAIN
                if (batch,no)==('01','32'):
                    action = '僅選里程表的半公里牌，遮住的小牌未確認'
                if no in chosen:
                    spec = chosen[no]
                    face, offset = spec[:2]
                    if side(offset) != d:
                        raise ValueError('側別不同 '+line)
                    validate_face(face,word,note,shape)
                    status = NEW
                    action = face
                    if no in previous:
                        x,w = previous[no]
                        old = f'{x} {d} {w}（差 {delta(s-x)}）'
                        status = position(s,x) if face == w else CHANGE
                    if no in self.data['blank'][batch]:
                        if re.search(r'\d',face):
                            raise ValueError('未確認的牌面必須留白')
                        status = UNCERTAIN
                        action += '，數字未確認，留白'
                    if re.search(r'\d',face):
                        self.numeric.append((batch+'-'+no,t,d,round(s),face,old or '—',status))
                    self.board(s,spec)
                    action += f'，橫距 {offset:+g}，'+(spec[2] if len(spec)>2 else '立桿')
                if batch=='01' and no in ('22','23'):
                    action='只畫上下兩面圓牌的背面，非開車燈'
                self.add(group,label,t,f'約 {s:.0f} {mount}。{shape}。{word}（{note}）',old,status,action)
            if (set(chosen)|set(previous))-seen:
                raise ValueError('缺少選用的牌號')
        for s,d,desc in self.data['obsoleteBoards']:
            self.add('舊牌待查',d,'36:06','近照為樹叢，兩側各有共桿三角 100',f'{s} 灰方牌',CHANGE,desc)
        for s,d,desc in self.data['retainedBoards']:
            self.add('舊牌待查',d,'—','未確認',f'{s} {desc}',OLD,'保留，與新表背面無法一一對應')

    def other_boards(self):
        for group,key in [('中性區','neutral'),('鳴笛標','whistles')]:
            for n,t,face,o,x in self.data[key]:
                s = self.axis.at(t) if t else x
                old = None if x is None else f'{x} '+('預' if face=='黃框' else face)
                status = position(s,x) if t else OLD
                action = '按表定位' if t else '421 右切保留，217 未確認'
                if face in ('剝落','黃框','紅框','綠框'):
                    status, action = UNCERTAIN, '未確認，只畫外框，不填字'
                if group=='鳴笛標':
                    action = '改白底黑框黑字'
                    if x:
                        status = CHANGE
                    if t=='41:07.6':
                        action += '，移至兩股之間'
                self.board(s,[face,o])
                self.add(group,n+' '+side(o),t or '—',f'約 {s:.0f} {face}' if t else '—',old,status,action)
        for t,k,kind,d in self.axis.marks:
            s = self.axis.estimate(t)
            if d!='右':
                raise ValueError('確認橫距 '+kind)
            num = str(k//1000)
            if kind=='百公尺樁':
                face = f'樁{num}.{k%1000//100}'
                offset = self.data['postOffsets'].get(str(k),6.6)
            else:
                face = '公里'+num
                offset = self.data['kmOffsets'].get(num,7.4)
            mount = ['壁'] if '隧道' in kind else []
            self.board(s,[face,offset,*mount])
            self.add('里程標',kind+' '+d,stamp(t),f'約 {s:.0f} K{k/1000:g}',None,NEW,f'橫距 {offset:+g}')
        for t,uncertain in self.axis.half:
            time = stamp(t)
            offset = self.data['halfOffsets'].get(time)
            status,note = UNCERTAIN,'未確認，不放' if uncertain else '兩筆相隔 0.8 秒，是否重複未確認，不放'
            if offset is not None and not uncertain:
                status,note = NEW,f'只畫藍色 1/2，橫距 +{offset:g}'
                self.board(self.axis.at(time),['半',offset])
            self.add('里程標','半公里牌 右',time,self.axis.label(time),None,status,note)
        self.add('里程標','左','—','未見相符公里牌','578537 藍 6',OLD,
                 '421 記為黃底黑字 6，是否桿號未確認，保留舊資料')

    def structures(self):
        for n,(a,b) in self.axis.cfg['portals'].items():
            x,y = self.axis.mt[n]
            status,note = self.data['portals'][n]
            if n==self.axis.cfg['gallery'][0]:
                b=self.axis.cfg['gallery'][1]
            t,u = seconds(a),seconds(b)
            p,q = interp(self.axis.raw,t),interp(self.axis.raw,u)
            dist = '牌不足' if None in (p,q) else f'僅牌道口約 {q-p:.0f} m，差 {delta(q-p-y+x)}'
            self.add('隧道與棚洞',n,a+'～'+b,f'{u-t:.1f} 秒，{dist}',f'{x}～{y}，{y-x:.1f} m',status,note)
        g,t=self.axis.cfg['gallery']
        start,end=self.axis.gallery
        self.add('隧道與棚洞',g+'明隧道',t+'～'+self.axis.cfg['portals'][g][1],
                 '方形透光段，單列',f'{start}～{end}，{end-start:.1f} m',SAME,'與本體分開統計')
        self.add('隧道與棚洞','方形棚洞','13:54.6～13:56.3','單線無名牌','523120.5～523133.5，13 m',SAME,'保留')
        used = set()
        for a,b,key,status,note in self.data['bridges']:
            x,y = self.axis.at(a),self.axis.at(b) if b else None
            old = None
            interval = [round(x),round(y)] if y else None
            if key:
                pair, = [p for p in self.axis.br if abs(p[0]-key)<=0.5]
                interval = pair
                used.add(pair[0])
                old = f'{pair[0]}～{pair[1]}（頭差 {delta(x-pair[0])}，尾差 {delta(y-pair[1])}）'
            if a in self.data['bridgeStyle']:
                self.game['rails'].append([*interval,self.data['bridgeStyle'][a]])
            if a in self.data['railLimits']:
                lo,hi=self.data['railLimits'][a]
                self.game.setdefault('railLimits',[]).append([interval[0],lo,hi])
                note+=f'。可見欄杆約 {lo}～{hi}'
            self.add('橋','鐵路橋',a+('～'+b if b else ''),f'約 {x:.0f}'+(f'～{y:.0f}' if b else ''),old,status,note)
        for x,y in self.axis.br:
            if x not in used:
                self.add('橋','BR','—','未確認',f'{x}～{y}',OLD,'保留，可能含短涵洞或地下道')
        js = (SRC/'H/glue.js').read_text()
        layout = re.search(r'const LY15=\{S:\{([^}]+)',js)[1]
        for n,(a,b) in self.axis.cfg['stations'].items():
            status,note = self.data['stations'][n]
            x,y = self.axis.st[n]
            ly = re.search(n+r":'([^']+)'",layout)[1]
            ly = self.data['previousLayout'].get(n,ly)
            self.add('月台股道',n,(a or '起動')+'～'+b,note,f'{ly}，S {x}～{y}',status,
                     '左側補 1 股符號' if status==CHANGE else '保留')

    def signals(self):
        for t,x,o,n in self.data['blocks']:
            s = round(self.axis.at(t))
            if '未見亮燈' in n:
                status, use = UNCERTAIN,x
            else:
                status, use = position(s,x),s
            name = self.data['blockNames'].get(t,[])
            self.game['blocks'].append([use,o,*name])
            if t in self.data['otherBlockNames']:
                self.game.setdefault('otherBlockNames',[]).append([use,self.data['otherBlockNames'][t]])
            if t in self.data['greenTop']:
                self.game['greenTop'].append(use)
            if t in self.data['companions']:
                self.game['companions'].append([use,*self.data['companions'][t]])
            if name:
                n += '，牌 ' + '／'.join(name)
            self.add('號誌','閉塞 左',t,f'約 {s} {n}',x,status,f'採 {use}，燈色隨遊戲')
        # 原 421 次閉塞已有運轉功能，依可辨識的成對號誌校正，不複製第二套主機。
        self.corrections = {}
        for t,old,ds,o,ty,km,main,other,sub in self.data['blockCorrections']:
            s=round(self.axis.at(t))+ds
            self.corrections[old]=s
            self.game['blocks'].append([s,o,km,main])
            self.game['companions'].append([s,other,ty,None])
            self.game.setdefault('blockPairs',[]).append([s,ty,km,main,sub])
            if t=='09:02.8':
                self.game['greenTop'].append(s)
            self.add('號誌','閉塞成對',t,f'約 {s}，{km}／{main}、{sub}',old,CHANGE,
                     '校正兩側與外形，主機保留行車控制，副機未見亮燈')
        self.game['blocks'].sort()
        for n,k,t,x,spec,note in self.data['signals']:
            s = round(self.axis.at(t))
            status = UNCERTAIN if spec is None else position(s,x)
            use = self.data['signalPositions'].get(t,s) if spec else x
            if spec:
                self.game['signals'].append([n,k,use,*spec])
            if t in self.data['greenTop']:
                self.game['greenTop'].append(use)
            if t in self.data['companions']:
                self.game['companions'].append([use,*self.data['companions'][t]])
                status = CHANGE
            self.add('號誌',n+('進站' if k=='home' else '出發'),t,f'約 {s} {note}',x or '通用位置',
                     CHANGE if status==NEW else status,'保留' if not spec else f'採 {use}，橫距 {spec[0]:+g}')
        for n,k,x in self.data['retainedSignals']:
            self.add('號誌',n+k,'—','正面或位置未確認',x,OLD,'保留，蘇澳新出發在批界外' if n=='蘇澳新' else '保留')

    def signal_inventory(self):
        # 每筆按影像時刻、來源行號與實體逐支記錄。主、副機只引用，不再立桿。
        groups=json.loads((SRC/'M/signals217.json').read_text())
        fixtures=self.game['fixtures']=[]
        motors={s:o for _,_,s,o,_ in self.game['signals']}
        motors.update((s,o) for s,o,*_ in self.game['blocks'])
        motors[500694]=-3.1  # 花蓮既有逆行出發
        paired={s:o for s,o,*_ in self.game['companions']}
        paired[500694]=6.71  # 原主機旁由 sig.js 自動產生
        rows=[]
        for batch in self.axis.cfg['batches']:
            for t,refs,objects in groups[batch]:
                cam=self.axis.at(t)
                for side,kind,value,*args in objects:
                    label,advance,absolute=(args+['',0,None][len(args):])
                    s=o=None
                    if kind=='未確認':
                        status,desc,old='未確認',value,'未配對'
                    elif kind in ('主機','副機'):
                        s=self.corrections.get(value,value)
                        o=(motors if kind=='主機' else paired)[s]
                        old=f'S{value} '+kind
                        status='位置不對' if value in self.corrections else '有'
                        if value in self.corrections and kind=='副機':
                            old='原通用副機，無對應號誌牌'
                        desc=label+'。'+('校正，' if value in self.corrections else '')+'主機按行車狀態顯示'
                        if cam is not None and abs(cam-s)>12:
                            desc+='，過鏡與柱位差距較大，精確位置未確認'
                    else:
                        s=absolute if absolute is not None else round(cam)+advance
                        o=value
                        if not 500600<=s<580134 or not -50<o<50:
                            raise ValueError((batch,t,s,o))
                        if refs=='再掃' or kind=='方板':
                            fit=settle(s,o,kind)
                            if fit is None:
                                rows.append([batch,t,side,kind,'未配對','未確認',None,None,
                                             '影片有，遊戲股道間沒有足夠空間，未放',refs])
                                continue
                            o=fit
                        fixtures.append([s,o,kind,label])
                        status='沒有'
                        old='未見同一物件'
                        if t=='36:02.3':
                            status='被誤當成別的東西'
                            old='先前比圖當作電車線桿，舊模型缺號誌'
                        desc='補外觀，'+('小牌留白' if label=='空' else label or '無可辨牌字')+'。用途、所屬方向未確認'
                    rows.append([batch,t,side,kind,old,status,s,o,desc,refs])
        fixtures.sort()
        return rows

    def scenery(self):
        cfg=json.loads((SRC/'M/scene217.json').read_text())
        self.game['edges'] = [[round(self.axis.at(a)),round(self.axis.at(b)),*v]
                              for a,b,*v in cfg['edges']]
        # 每個鏡頭只採前方可見近景。非連續的鏡頭不把中間整段填滿。
        cover = list(cfg['verges'])
        dense = set(cfg['dense'])
        i=0
        for batch in self.axis.cfg['batches']:
            for line in self.axis.lines(batch,'文字紀錄'):
                if '（無，無）｜' not in line:
                    continue
                i+=1
                t,loc,_,left,right,*_=line.split('｜')
                s=self.axis.at(t.split('（')[0])
                if not s or '隧道內' in loc:
                    continue
                def strength(txt):
                    if re.search('月台|被.*擋住|洞壁|沒有草',txt):
                        return 0
                    if re.search('林|灌木|樹|藤蔓|竹叢',txt):
                        return 3 if i in dense else 2
                    return 1 if re.search('草|芒',txt) else 0
                l,r=strength(left),strength(right)
                if l or r:
                    cover.append([round(s)-4,min(580133,round(s)+70),l,r])
        self.game['verges']=sorted(cover)

    def run(self):
        self.speed()
        self.other_boards()
        self.structures()
        self.signals()
        inventory=self.signal_inventory()
        self.scenery()
        self.game['boards'].sort()
        counts = Counter()
        rows = []
        sections = []
        for group,items in self.groups.items():
            c = Counter(row[4] for row in items)
            counts.update(c)
            rows.append([group,*(c[k] for k in STATUS),len(items)])
            sections.extend(['## '+group,table(['項目','影片','217 次／約 S','改前遊戲','結果','處理或備註'],items)])
        rows.append(['合計',*(counts[k] for k in STATUS),counts.total()])
        intro = ['# 217 次逆行花蓮到蘇澳新比對',self.axis.cfg['source']+'。本機資料，01 與 02 共用同一影片時鐘。',
                 table(['項目',*STATUS,'總數'],rows),
                 '以修改前為準。限速表一列一項，上下同桿合計一項，左右分列，甲類含非數字牌，乙類僅供排疑。'
                 '遊戲有而未見者都是未確認，獨立分類且保留。號誌統計限能配對的主線進出站、閉塞及舊固定位置，'
                 '相鄰股、背板、平交道防護燈不當成新增閉塞。橋以跨越水道或道路的鐵路橋為主。'
                 '位置差為 217 估算減遊戲，單位公尺。同型牌、號誌差 12 m 內視作同處，仍用新估值定位，'
                 '此門檻僅供整理。橫距為對應現有股道的估值，向右為正。'
                 '月台符號由左到右，S 逆行、N 順行、P 月台、c 待避、x 其他股。'
                 '隧道結果比對洞口與名牌。按本股比對 2011 清冊，保留現有幾何，洞名與匾額分開。'
                 '橋的欄杆與結構端點可能不同，未據此改橋長。',
                 '檔案對照見 src/SOURCES.md。重跑用 python3 -B src/M/check217.py，另加 --write 產生遊戲資料。']
        digits = sum(len(re.findall(r'\d+',r[4])) for r in self.numeric)
        intro.extend([f'## 帶數字的限速表牌面（{len(self.numeric)} 處、{digits} 個數字面，已計入甲類）',
                      '斜線表示上／下。三角、橘、紅的數字在下掛方牌，黑表示上圓牌沒有字。'
                      '只記牌面，不解釋適用車種。蘇澳新尾端 02-45、46 在下一批可能重複，勿重放。',
                      table(['編號','影片','側','約 S','採用','原牌及位置','結果'],self.numeric)])
        totals=Counter(r[5] for r in inventory)
        sections.extend(['## 號誌逐支複核（獨立統計，不重複加進總表）',
                         '本表對照第五輪 DBG。主機與同組另一座、背面及側面各算一支，重複過鏡只列一次。'
                         '行號沿用原始文字紀錄，里程表補列只用清楚字樣。S 與橫距為約值。主機與副機指遊戲繪製關係，不推定實際聯鎖。'
                         '「被誤當成別的東西」指舊比圖誤判，遊戲也漏放。其餘無法辨識的候選列未確認。'
                         '號誌附近另有電桿、平交道遮斷設備、轉轍牌等，不拿它們代替號誌。',
                         '、'.join(f'{k} {totals[k]}' for k in ('有','沒有','位置不對','被誤當成別的東西','未確認')),
                         table(['批','時間','側別','外觀或角色','原物件','結果','採用約 S','橫距','處理','來源行'],
                               [['—' if item is None else item for item in row] for row in inventory])])
        self.inventory=inventory
        yard=json.loads((SRC/'M/yard217.json').read_text())
        sections.extend(['## 開車燈（從號誌景物獨立）',
            '依月台端部及所在股推定顯示方向。外股不明不點燈。11:47.4 的兩支上下圓牌只畫背面。',
            table(['站','時刻','S','橫距','方向','股道'],[(n,t,s,o,'逆行' if k=='S' else '順行',lane)
                  for n,st in yard.items() for t,s,o,k,lane in st.get('lamps',[])])])
        if (WORK/'第七輪/站場比對.md').is_file():
            sections.append('[逐站停車標、車序、開車燈與道岔比對](第七輪/站場比對.md)　[本機並排圖](第七輪/索引.html)')
        frames = []
        for batch in self.axis.cfg['batches']:
            for line in self.axis.lines(batch,'文字紀錄'):
                if '（無，無）｜' in line:
                    t,loc,*_ = line.split('｜')
                    time = t.split('（')[0]
                    frames.append((batch,time,self.axis.label(time),loc))
        sections.extend(['## 文字紀錄逐格位置（不重複計入比對）',
                         table(['批','影片時間','S','畫面位置'],frames)])
        return '\n\n'.join([*intro,self.axis.report(),*sections])+'\n'


def encoded(game):
    return '{\n'+',\n'.join(f'  "{name}": [\n    '+',\n    '.join(
        json.dumps(row,ensure_ascii=False,separators=(',',':')) for row in rows)+'\n  ]'
        for name,rows in game.items())+'\n}\n'


if __name__=='__main__':
    args, axis = arguments()
    review = Review(axis, json.loads(args.config.with_name(axis.cfg['observations']).read_text()))
    report = review.run()
    WORK.mkdir(parents=True,exist_ok=True)
    (WORK/'比對.md').write_text(report)
    (WORK/'換算.md').write_text(axis.report()+'\n')
    if args.write:
        OUTPUT.write_text(encoded(review.game))
    print(report.split('以修改前為準')[0])
