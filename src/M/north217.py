import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
"""頭城→樹林調車場：217 次影片的判讀（M/obsN217.txt）轉成遊戲資料 H/ref/north217.json。
S 用遊戲里程（約 ±5 m）。橫距：左側取 -3.3、右側取右股再往外 3.1，貼軌道的矮號誌另外量。看不清楚的一律不放。"""
import json,re
import numpy as np
L=json.load(open(R3D+'/H/site/t/line.json'))
def track(k):
    p=np.array(L[k],float).reshape(-1,2).cumsum(0)/50;d=np.r_[0,np.hypot(*np.diff(p,axis=0).T).cumsum()]
    return p,d+np.interp(np.arange(len(p))/250,np.arange(len(L['dc'][k])),L['dc'][k])
S,cS=track('S');N,cN=track('N');mN=cN>610000;N=N[mN]
def gap(s):
    """右股離左股多遠（往右為正）"""
    i=int(np.searchsorted(cS,s));p=S[i];t=S[min(i+3,len(S)-1)]-S[i-3];t/=np.hypot(*t);v=N-p;al=v@t;la=v@np.array([-t[1],t[0]]);m=np.abs(al)<3
    return float(la[m][np.argmin(np.abs(la[m]))]) if m.any() else 4.
R=lambda s,x=3.1:round(gap(s)+x,2)
rows=[l.rstrip('\n').split('｜') for l in open(R3D+'/M/obsN217.txt',encoding='utf8') if l.strip() and l[0]!='#']
P=[r for r in rows if r[0]!='段'];D=[r for r in rows if r[0]=='段']
at=lambda r,x=3.3,y=3.1:-x if r[2]=='左' else R(float(r[1]),y)
out=dict(boards=[],plates=[],fixtures=[],edges=[],blocks=[],signals=[],companions=[],greenTop=[],blockPairs=[],raise_=[])
# ---- 牌 ----
MAP={'紅橫':'橫','預':'預','切':'切','復':'復','鳴':'鳴','半':'半','黃框':'黃框','黑復':'黑復','黑':'黑'}
for r in P:
    if r[0]!='牌':continue
    s,h,w=round(float(r[1])),float(r[3]),r[5];o=at(r)
    if s<630000 and w=='預':w='紅預'
    if re.fullmatch(r'(黑|空|\d+)/(黑|空|\d+)|\d{2,3}',w) or w in MAP or w=='紅預' or re.fullmatch(r'公里\d+',w):
        out['boards'].append([s,MAP.get(w,w),o])
    elif w.startswith('直牌 '):out['plates'].append([s,o,w[3:],round(min(2.6,max(1.6,h)),1)])
    elif w in('菱背','圓背','圓背雙','方背','圓背大','客','黑方板','告示直白 禁止通行'):out['fixtures'].append([s,o,{'告示直白 禁止通行':'告示直','圓背大':'圓背','方背':'板背'}.get(w,w),''])
    elif w in('藍箭紅菱','ATS紅菱'):out['fixtures'].append([s,o,w,''])
    elif w=='銀管桿' or w=='攝影機桿':out['fixtures'].append([s,o,w,''])
# 前方畫面另外量到的牌（貼在股道中間）
out['boards']+=[[630301,'120/95',-2.75,'矮桿'],[661403,'90/70',-1.95,'低'],[666515,'85/65',-2.2,'矮桿'],[678824,'橫',-3.9,'低'],[678824,'橫',2.75,'低'],[707512,'90/70',-3.0]]
out['fixtures'].append([668477,-4.3,'菱背',''])
out['boards'].sort(key=lambda r:r[0])
# ---- 本車號誌：[站, 種類, S, 橫距, 型式] ----
out['signals']=[['頭城','home',613235,-3.3,'mid'],['龜山','home',620421,-3.3,'mid'],['龜山','dep',621063,-1.95,'dw'],['大里','home',629632,R(629632,2.3),'mid'],['大里','dep',630301,-2.35,'dw'],
 ['福隆','home',637750,R(637750,3.0),'mid'],['福隆','dep',638539,-1.95,'dw'],['貢寮','home',641470,-3.3,'mid'],['貢寮','dep',642177,-1.95,'dw'],['雙溪','home',646846,-2.1,'mid'],['雙溪','dep',647561,-1.95,'dw'],
 ['三貂嶺','home',653895,R(653895,2.9),'mid'],['猴硐','home',656218,-4.3,'mid'],['猴硐','dep',656942,-2.6,'dw'],['瑞芳','home',660737,-4.4,'mid'],['瑞芳','dep',661394,-1.95,'dw'],
 ['四腳亭','home',665825,-3.6,'mid'],['四腳亭','dep',666551,-1.95,'dw'],['八堵','home',669531,-3.0,'dw'],['八堵','dep',670391,-2.9,'dw'],['七堵','home',670494,-4.3,'mid'],['七堵','dep',672757,-2.9,'dw'],
 ['汐止','home',678938,-3.3,'mid'],['汐止','dep',679782,-3.3,'dw'],['樹林','home',706744,-2.9,'mid']]
# 閉塞：[S, 橫距, 上排, 下排]（讀不到就空著）
out['blocks']=[[615449,-3.0,'054','3WU'],[616947,-3.0,'053','2WU'],[622285,-3.5,'',''],[627051,-3.0,'',''],[627930,-3.8,'',''],[636050,-2.6,'',''],[640475,1.95,'',''],[643793,R(643793,2.4),'026',''],[645040,-4.4,'025','1WU'],
 [648497,-3.3,'',''],[649257,-3.3,'',''],[650296,-3.0,'',''],[651291,-3.0,'',''],[655272,-3.3,'014',''],[658506,-3.0,'011','2WU'],[662760,-3.3,'',''],[663912,-4.2,'',''],[668093,-3.0,'',''],[675415,-3.0,'',''],[676900,-2.4,'',''],[677981,-2.9,'',''],[681766,-2.9,'',''],[705409,-3.6,'038','1ED']]
out['low']=[615449,616947,622285,627051,636050,640475,650296,651291,655272,658506,668093,675415,676900,677981,681766]
# 旁邊同方向的反向運轉號誌：[S, 橫距, 型式, 紅燈第幾顆（null＝沒看到亮）, 編號]
out['companions']=[[613235,R(613235),'mid',2],[620421,R(620421),'mid',2],[622285,R(622285,2.9),'dw',2,'047/5EU'],[627051,R(627051),'mid',2,'043/2EU'],[627930,R(627930),'mid',None,'042/1EU'],[629632,R(629632,3.6),'mid',0],[636050,R(636050,2.5),'dw',2],[637750,R(637750,4.3),'mid',0],
 [638539,2.15,'dw',2],[640475,R(640475,2.6),'dw',2,'029/1EU'],[641470,R(641470),'mid',2],[642177,2.2,'dw',2],[643793,R(643793,3.6),'mid',2,'026/2EU'],[645040,-3.15,'mid',2,'025/1EU'],[646846,4.5,'mid',2],[649257,R(649251),'mid',None],[650296,R(650295,2.7),'dw',2,'019/2EU'],
 [655272,R(655269,2.7),'dw',None,'014/1EU'],[656218,-3.1,'mid',0],[658506,R(658506,2.7),'dw',2,'011/2EU'],[660737,-3.2,'mid',0],[661394,1.95,'dw',2],[663912,-3.0,'mid',2],[665825,R(665829),'mid',2],[666551,1.95,'dw',2],[668093,R(668092,2.8),'dw',2,'002/2EU'],
 [670494,-3.1,'mid',None],[672757,2.2,'dw',2],[676900,R(676901,2.4),'dw',2],[678938,R(678938,2.6),'mid',2],[681766,R(681764,2.7),'dw',2],[706744,R(706744,2.6),'mid',None]]
out['raise_']=[[646846,6.3]]
out['greenTop']=[613235,615449,616947,620421,621063,622285,627051,627930,629632,630301,636050,637750,638539,640475,641470,642177,643793,645040,646846,647561,648497,649257,650296,651291,653895,658506,661394,662760,663912,665825,668093,669531,675415,676900,677981,681766]
own=[s for q in(out['signals'],) for s in[r[2] for r in q]]+[r[0] for r in out['blocks']];pair=[r[0] for r in out['companions']]
# ---- 其他號誌與設備（景物，不接本車）----
KIND={'五燈':'五燈','五角背':'五角背','八角背':'八角背','八角背雙':'八角背','S板':'S板','黑板':'黑板','黑板白字客':'客黑','圓背':'圓背','圓背雙':'圓背雙','燈列':'燈列','雙燈列':'雙燈列','雙燈列背':'雙燈列背','燈列側':'燈列','燈列 白':'燈列白','燈列 白直三顆＋背':'燈列白',
 '三燈背':'號背','三燈背（兩支）':'號背雙','座單':'座單','細單':'細單','方背':'方背','地背':'地背','地三':'地三','方單 R':'方單','方單背':'方單背','方單ATS':'方單','方單ATS R':'方單','攝影機':'攝影機桿','三燈':'號燈','三燈雙':'號燈雙'}
seen=[]
for r in P:
    if r[0]!='號' or r[5]=='看不清楚':continue
    s,w,g=round(float(r[1])),r[5],r[2]
    if re.match('低?三燈|低二燈|隧道|開車燈',w) and '背' not in w:
        if any(abs(s-v)<16 for v in own+pair):continue
        if '燈雙' in w:w='三燈雙'
        elif w.startswith('三燈'):w='三燈'
        else:continue
    if w in('速限90/70','桿（S板那根）','菱背','桿'):
        if w=='菱背':out['fixtures'].append([s,at(r),'菱背',''])
        elif w=='速限90/70':out['boards'].append([s,'90/70',at(r)])
        continue
    tag=''
    m=re.match('五燈 (.+)',w)
    if m:tag=m[1];w='五燈'
    if w.startswith('方單ATS'):tag='ATS'
    k=KIND.get(w)
    if not k:print('沒有對應',s,w);continue
    if any(abs(s-a)<5 and g==b and k==c for a,b,c in seen):continue
    seen.append((s,g,k));o=at(r,3.9,3.7) if k in('五燈','五角背','八角背','雙燈列','雙燈列背') else at(r)
    if k in('座單','方單','方單背','地三','地背','方背','細單'):o=at(r,2.9,2.7)
    out['fixtures'].append([s,o,k,tag])
for r in P:
    if r[0]!='箱' or r[5]=='看不清楚':continue
    s,w=round(float(r[1])),r[5]
    if w.startswith('公里'):out['boards'].append([s,w,at(r)]);continue
    m=re.match(r'(褐|銀)(\d?)',w);k={'褐':'箱','銀':'銀箱'}[m[1]]+(m[2] or '1') if m else w
    out['fixtures'].append([s,at(r,4.1,3.9),k,''])
# ---- 路旁設施：[起, 迄, 側, 樣式, 高, 顏色, 上面加的] ----
C=dict(mconc=[.27,.275,.225],conc=[.44,.43,.4],stone=[.4,.385,.34],moss=[.27,.3,.2],shot=[.42,.41,.375],brown=[.33,.19,.14],grey=[.45,.45,.44],gbrick=[.38,.37,.35],red=[.42,.2,.14],pink=[.57,.4,.36],rust=[.34,.19,.11],lgreen=[.48,.6,.47],bgreen=[.28,.55,.27],ygreen=[.45,.5,.27],rgreen=[.52,.55,.43],
 white=[.72,.73,.7],bluew=[.46,.54,.62],wrust=[.52,.55,.47],beige=[.57,.52,.43],tin=[.5,.51,.5],blue=[.18,.32,.52],orange=[.48,.27,.14],green=[.13,.37,.24],black=[.07,.075,.075],silver=[.62,.63,.62],wood=[.4,.33,.25])
RULE=[('明隧道|平行高架橋|紅鋼梁引道橋|鐵橋側|傾斜',None),('防落石柵','柵 灰 2.4 silver'),('錨釘噴漿|噴漿高壁|噴漿壁|水泥斜壁','斜 - 4.6 shot'),('弧形白隔音罩','罩 - 3.6 white'),('灰直板隔音牆','板 - 5 grey'),('綠黃隔音板','板座 - 3.2 ygreen'),('亮綠隔音板','板座 - 2 bgreen'),('藍綠白隔音板','板高 - 1.6 lgreen'),('淺綠隔音板','板高 - 1.4 lgreen'),
 ('綠白隔音牆|淺綠隔音牆','板 - 2.2 lgreen'),('米綠隔音牆','板 - 1.6 rgreen'),('鏽板牆|鏽板柵|水泥擋牆鏽板','板 - 1.3 rust'),('藍白牆','板 - 1.3 bluew'),('白綠鏽鐵牆','板座 - 2 wrust'),('米色鏽鐵牆','板 - 1.6 beige'),('鐵皮圍籬','板 - 1.8 tin'),('藍色圍籬','板 - 1.2 blue'),('橘褐鐵板','板 - 1 orange'),('綠板圍籬','板 - 1.6 green'),
 ('灰磚牆|灰磚柱牆','牆 - 1.4 gbrick'),('褐磚矮牆','牆 - .9 brown'),('紅磚拱擋牆|紅磚色','牆 - 1.5 red'),('粉紅磚','牆 - 1.2 pink'),('灰面磚|灰花紋','牆 - 1.3 grey'),('青苔','牆 - 2 moss'),('塊石|石砌','牆 - 1.5 stone'),('地下引道','引道 - 5 conc'),
 ('灰方框欄杆水泥座|米色欄杆水泥座','座欄 - 1 silver'),('水泥高擋牆','牆 - 3 mconc'),('水泥花欄','花欄 - 1 conc'),('公路護欄|銀色護欄|銀色公路護欄','護 - .8 silver'),('公路白欄杆|白橫欄|白灰橋欄杆','橫 - 1 white'),('灰鋼管欄杆|灰橫欄','橫 - 1 silver'),('木樁矮欄|灰木樁','樁 - 1 wood'),
 ('白木柵欄|白灰柵欄','柵 - 1.1 white'),('黑網|黑鐵|黑柵','柵 - 1.3 black'),('綠網','網 - 1.3 green'),('灰網','網 - 1.3 silver'),('綠柵欄','柵 - 1.2 green'),('灰水泥柱柵欄','樁 - 1.1 grey'),('灰柵欄','柵 - 1.2 silver'),('水泥|護牆|彩色矮牆|波浪矮牆|路邊','牆 - 1 conc')]
for r in D:
    if r[1]!='線':continue
    a,b,g,w=float(r[2]),float(r[3]),r[4],r[5];rule=next(v for k,v in RULE if re.search(k,w))
    if not rule or '遠側' in w or (round(a)==632768 and g=='左'):continue  # 石城那段高牆在山坡上，不是貼著軌道
    t,_,h,c=rule.split();m=re.search(r'(\d+\.\d|(?<=牆)\d+)到?(\d+\.\d|\d+)?',w);h0=float(m[1]) if m else float(h);h1=float(m[2]) if m and m[2] else h0
    up='欄' if re.search('上有(欄杆|路和網|鋼架)',w) else '網' if '上有網' in w else ''
    if t=='板座' and '高牆' in w:t='板座高'
    far=1.6 if re.search('路邊|公路|月台後|防落石',w) else -.5 if t in('座欄','罩') or '橋護欄' in w else 0
    out['edges'].append([round(a),round(b),'L' if g=='左' else 'R',t,h0,h1,C[c],up,far])
out['edges'].sort(key=lambda r:r[0]);out['fixtures'].sort(key=lambda r:r[0])
out['verges']=json.load(open(R3D+'/M/vergeN217.json'))  # 兩側草木高低：影片路旁長圖每 12 公尺判一次（0 沒有、1 草、2 灌木、3 樹）
out['C']=C
json.dump(out,open(R3D+'/H/ref/north217.json','w'),ensure_ascii=False,separators=(',',':'))
print({k:len(v) for k,v in out.items()})
