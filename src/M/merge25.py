import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 頭城→樹林調車場（第 22～25 批地基）併進 H/site/t。舊路段的 line.json 與圖磚不動；M/line_頭城.json＝併之前的備份（第一次跑時存）
import json,shutil,glob,math,numpy as np,os
T=R3D+'/H/site/t/';BK=R3D+'/M/line_toucheng.json';SK=R3D+'/M/side_toucheng.json'
if not os.path.exists(BK):shutil.copy(T+'line.json',BK);shutil.copy(R3D+'/H/ref/side.json',SK)
a=json.load(open(R3D+'/M/t/line.json'));b=json.load(open(BK));new=json.loads(json.dumps(b));CUT=614150.
dec=lambda v:np.array(v,float).reshape(-1,2).cumsum(0)
arc=lambda q:np.r_[0,np.hypot(*np.diff(q/50,axis=0).T).cumsum()]
dc={}
for k in 'SN':
    A,B=dec(a[k]),dec(b[k]);cb=arc(B)+np.interp(np.arange(len(B))/250,np.arange(len(b['dc'][k])),b['dc'][k]);i=int(np.searchsorted(cb,CUT if k=='S' else CUT-120));w=A[i-4000:i+4000];d=np.hypot(*(w-B[i]).T);j=i-4000+int(d.argmin());print(k,'接點差（公尺）',round(float(d.min())/50,2),'序號',i,j)
    C=np.vstack([B[:i],A[j+1:]]) if d.min()<250 else 1/0;new[k]=np.diff(C,axis=0,prepend=0).astype(int).ravel().tolist();q=b['dc'][k];n=(len(C)+249)//250+1;new['dc'][k]=q[:n]+[q[-1]]*(n-len(q));dc[k]=(C,arc(C)+np.interp(np.arange(len(C))/250,np.arange(len(new['dc'][k])),new['dc'][k]))
for k in('H','L','NT','nb','nf'):new[k]=a[k]
new['L']=[float(dc['S'][1][-1]),float(dc['N'][1][-1])];print('線長 圖資',a['L'],'合併',new['L'])
nm={s['n']:s for s in b['st']};new['st']=[{**s,**nm.get(s['n'],{})} for s in a['st']]
for s in new['st']:
    if s['n'] in nm and abs(s['s']-nm[s['n']]['s'])>30:print('站位差',s['n'])
new['br']=b['br']+[r[:4] for r in a['br'] if r[0]>CUT];new['mt']=b['mt']+[r for r in a['mt'] if r[0]>CUT];new['tn']=b['tn']+[r for r in a['tn'] if r[0]>CUT];new['brn']=b['brn']+[r for r in a['brn'] if r[0]>CUT]
# 山岳隧道：左右股靠得近＝雙線共洞（18），拉開才各一洞（20）；地下段＝方形斷面（30），只有分得很開的地方右股另開一洞
from scipy.spatial import cKDTree
PS,cS=dc['S'][0]/50,dc['S'][1];PN,cN=dc['N'][0]/50,dc['N'][1];mS,mN=cS>CUT-500,cN>CUT-1500;kN=cKDTree(PN[mN]);kS=cKDTree(PS[mS]);cSn,cNn=cS[mS],cN[mN]
def gap(s):q=[np.interp(s,cS,PS[:,j]) for j in(0,1)];d,i=kN.query(q);return float(d),float(cNn[i])
# 影片量到的月台起迄（逆行股、順行股，都用逆行里程寫）：圖資原本太短的四站
for n_,(a0,b0),(a1,b1) in(('暖暖',(668301,668530),(668369,668590)),('三貂嶺',(654046,654276),(654143,654340)),('八堵',(670041,670340),(669997,670341)),('牡丹',(650504,650720),(650508,650770))):
    s_=next(q for q in new['st'] if q['n']==n_);s_['S']=[float(a0),float(b0)];s_['N']=[round(gap(a1)[1],1),round(gap(b1)[1],1)]
next(q for q in new['st'] if q['n']=='宜蘭').update(S=[598889.,598928.1+310.],N=[598780.,599074.1])  # 南端照影片補齊，圖磚另由 plat249.py 改
def runs(a,b,w):
    g=np.arange(a,b,5.);f=[gap(s)[0]>w for s in g];o=[]
    for s,k in zip(g,f):
        if k and o and s-o[-1][1]<8:o[-1][1]=float(s)
        elif k:o.append([float(s),float(s)])
    return [r for r in o if r[1]-r[0]>20]
SH=[]
for r in new['mt']:
    if r[0]<CUT or r[2]!='bore':continue
    if r[3]=='臺北地下段':r[4]=30;continue
    G=[gap(s)[0] for s in np.linspace(r[0],r[1],15)];r[4]=20 if np.median(G)>8.5 and r[3]!='山佳隧道' else 18
    if r[4]==18:SH.append(r[:2])
tn=[]
for r in new['tn']:
    if r[0]<CUT:tn.append(r);continue
    if r[3]=='臺北地下段':
        continue
    elif not any(u<(r[0]+r[1])/2<v for u,v in SH):tn.append(r)
new['tn']=tn;new['brn']=[r for r in new['brn'] if r[0]<CUT or gap((r[0]+r[1])/2)[0]>12]
print('共洞',len(SH),[(r[3],r[4]) for r in new['mt'] if r[0]>CUT]);print('右股另開',[(r[0],r[1],r[3]) for r in tn if r[0]>CUT])
    # （上面 continue：地下段左右股同一個大廳）
if os.path.exists(R3D+'/M/bw25.json'):
    import b24cfg;P0=np.array(json.load(open(R3D+'/M/ns.json'))['p1']);c0=np.r_[0,np.hypot(*np.diff(P0,axis=0).T).cumsum()];ar=lambda s:round(float(cSn[kS.query([np.interp(s,c0,P0[:,j]) for j in(0,1)])[1]]),1)
    new['bw']=b['bw']+[[ar(u),ar(v),l,r] for u,v,l,r in b24cfg.BW]+json.load(open(R3D+'/M/bw25.json'))
print('橋',len(new['br']),'隧道',len(new['mt']),'分洞',len(new['tn']))
json.dump(new,open(T+'line.json','w'),ensure_ascii=False,separators=(',',':'))
for i in range(256,a['NT']):shutil.copy(f'{R3D}/M/t/{i}.json',T)
shutil.copy(R3D+'/M/t/far3.json',T+'far3.json')
s=json.load(open(SK));d=new['L'][1]-b['L'][1]
for k in s:
    if k.split('|')[0].endswith('r'):s[k][0]=int(round(s[k][0]+d))
    # 林邊順行通過股也從順行端起算，side_toucheng 仍保留 side22.py 的線長。
    if k=='Wp|林邊':s[k][0]=int(round(s[k][0]+new['L'][1]-580257.6572642921))
s.update(json.load(open(R3D+'/M/side217.json')))  # 樹林最左股（217 次停的 1A）
json.dump(s,open(R3D+'/H/ref/side.json','w'),ensure_ascii=False,separators=(',',':'));print('順行側線平移',round(d,1))
print([(q['n'],q['S'],q['N']) for q in new['st'][-30:]][::6])
