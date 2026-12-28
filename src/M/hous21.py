import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 推估房屋跟影片逐張紀錄對照：那一側沒寫到房子的路段，靠鐵路 55 公尺內的推估房屋拿掉
import re,json,sys,glob,numpy as np
sys.path.insert(0,(R3D+'/M'))
from t15 import V15
from t16 import V16
from t17 import V17
from t19 import V19
from t20 import V20
from t21 import V21
L=[]
for F in glob.glob((R3D+'/素材/in19/p1/*/第18批_文字紀錄.txt'))+glob.glob((R3D+'/素材/in20/p1/*/第19批_文字紀錄.txt'))+glob.glob((R3D+'/素材/in21/p1/*/第20批_文字紀錄.txt')):L+=open(F,encoding='utf-8-sig').read().split('\n')
K=re.compile('房|樓|屋|廠|倉庫|棚|宅');E=[]
for l in L:
    m=re.match(r'^([012]):(\d\d):(\d\d)（',l)
    if not m or l.count('｜')<6:continue
    p=l.split('｜');lt,rt,ob=p[3],p[4],p[5];obL=' '.join(re.findall('左[^；;右]*',ob));obR=' '.join(re.findall('右[^；;左]*',ob));bo=' '.join(re.findall('兩[^；;]*',ob))
    try:t_=int(m[1])*3600+int(m[2])*60+int(m[3]);s=V21(t_) if t_>=6502 else V20(t_) if t_>=4940 else V19(t_)
    except Exception:continue
    E.append((s,bool(K.search(lt+obL+bo)),bool(K.search(rt+obR+bo)),l[:60]))
E.sort();S=np.array([e[0] for e in E]);print(len(E),[(round(e[0]),int(e[1]),int(e[2])) for e in E if e[0]>451000][:400:6])
l=json.load(open((R3D+'/H/site/t/line.json')));a=np.array(l['S'],float).reshape(-1,2).cumsum(0)/50;c=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(a,axis=0).T))])
tot=rm=0
for n in range(217,242):
    p=f'{R3D}/H/site/t/{n}.json';d=json.load(open(p));q=d['mt'];keep=[]
    for h in q['H']:
        x=(h[0]+h[4])/2+d['o'][0];z=(h[1]+h[5])/2+d['o'][1];i=int(np.argmin((a[:,0]-x)**2+(a[:,1]-z)**2));i=min(max(i,1),len(a)-2);t=a[i+1]-a[i-1];o=((x-a[i][0])*-t[1]+(z-a[i][1])*t[0])/np.hypot(*t);s=c[i];tot+=1
        ok=True
        if abs(o)<58 and s>522000:
            # 畫面看得到前方約 20～330 公尺
            w=[e for e in E if s-330<e[0]<s-10]
            if w and not any(e[1 if o<0 else 2] for e in w):ok=False
        if s>522500 and not any(p_<s<q_ for p_,q_ in((560450,561500),(577600,580380))):ok=False   # 推估的房子：只留南澳、蘇澳街上
        if s>522500 and abs(o)<58:ok=False
        if ok:keep.append(h)
        else:rm+=1
    q['H']=keep;json.dump(d,open(p,'w'),ensure_ascii=False,separators=(',',':'))
print(tot,rm)
