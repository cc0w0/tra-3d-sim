"""把原圖漏掉的側線、渡線補回 H/site/t，再把舊的待避表投影到實際繪出的鋼軌。

先以 side29.py 重算新營等站。第一個參數為先前的 side.json（預設目前的表）。
只在已有進路的站補線，不動正線、停車點或編組。細節及推算範圍見 SOURCES.md。
"""
from functools import lru_cache
import json
import sys
from pathlib import Path

import numpy as np
from scipy.interpolate import PchipInterpolator
from side29 import L, N, S, SIDE, T, axis, intersect, project


@lru_cache(None)
def read(i):
    return json.loads((T/f'{i:02d}.json').read_text())


def main_n(s):
    p,d,n=axis(S,s)
    i=int(N[2].query(p)[1])
    return intersect(N[0][i-25:i+26],p,d,n)


def bridge(a,b,source='S'):
    # 只有舊待避路徑跨到另一股、而圖磚沒有渡線的地方才用。岔尖切線接回正線。
    x=np.linspace(a,b,1+int(np.ceil((b-a)/4)))
    f=(x-a)/(b-a)
    v=f*f*(3-2*f)
    if source=='N':v=1-v
    return list(zip(x,v*np.array([main_n(s) for s in x])))


def curve(profile):
    s,o=np.array(profile).T
    x=np.unique(np.r_[s,np.arange(s[0]+4,s[-1]-2,4)])
    x=x[np.r_[True,np.diff(x)>.54]]
    if s[-1]-x[-1]<.54:x[-1]=s[-1]
    y=PchipInterpolator(s,o)(x)
    points=[]
    for u,v in zip(x,y):
        p,_,n=axis(S,u)
        points.append(p+n*v)
    return x,np.array(points)


def supplement():
    tags={}
    # 有些側線在過濾靠正線的重疊部分時，連最後一公尺也裁掉了。
    # 由原端點順著最後一節的方向接到同側正線，沿用所在高架或隧道的高程。
    def toe(i,j,end,k,length):
        r=read(i)
        q=r['R'][j]
        a=np.asarray(q['p'][end])+r['o']
        p=S if k=='S' else N
        t,v=project(p,a)
        if abs(v)<.2:return
        s=project(S,a)[0]
        b=np.asarray(q['p'][1 if end==0 else -2])+r['o']
        sign=1 if project(S,b)[0]<s else -1
        n=max(2,int(length/5))
        u=t+sign*length
        for l in range(1,n+1):
            f=l/n
            z,w,normal=axis(p,(1-f)*t+f*u)
            pt=z+v*(1-f)**1.35*normal
            q['p'].insert(0 if end==0 else len(q['p']),np.round(pt-r['o'],2).tolist())
            if q.get('h'):q['h'].insert(0 if end==0 else len(q['h']),q['h'][end])
        tags[f'尖{i}.{j}']=f'{i}.{j}'
    for i,j,end,k,length in [
        (51,6,0,'S',13),(40,0,-1,'S',9),(140,6,0,'S',7),(140,6,-1,'S',15),
        (140,7,0,'N',16),(140,7,-1,'N',18),(190,6,-1,'N',12),
        (292,1,-1,'N',12),(294,3,0,'S',9),(294,3,-1,'S',10),
        (249,0,-1,'N',6),(94,0,-1,'N',6),
    ]:toe(i,j,end,k,length)
    for i in (79,81):
        for j,k in ((0,'N'),(1,'S')) if i==79 else ((0,'S'),(1,'N')):
            for end in (0,-1):toe(i,j,end,k,20)
    # 調整圖磚接頭處的鋸齒及過岔折角。切回既有鋼軌，不更改兩股正線。
    def splice(i,j,profile,before,after):
        t=read(i)
        r=t['R'][j]
        x,q=curve(profile)
        p=np.round(q-t['o'],2).tolist()
        o=np.array(t['o'])
        s=np.array([project(S,o+a[:2])[0] for a in r['p']])
        a=[i for i in range(len(s)) if s[i]<before]
        b=[i for i in range(len(s)) if s[i]>after]
        if r.get('h'):
            h=r['h']
            v=np.interp(x,np.arange(len(L['H']))*10,L['H'])
            r['h']=[h[i] for i in a]+np.round(v,2).tolist()+[h[i] for i in b]
        r['p']=[r['p'][i] for i in a]+p+[r['p'][i] for i in b]
        tags[f'岔{i}.{j}']=f'{i}.{j}'

    r=read(94)['R'][3]
    for v in ('p','h'):
        r[v].reverse()
    splice(94,3,[(226245,main_n(226245)),(226253,4.86),(226258,5.67),
                 (226265.3,7.25)],226244,226268)
    for v in ('p','h'):
        r[v].reverse()
    splice(24,10,[(59035.21,3.75),(59043,4.3),(59051,5.65),(59065,8.65),
                  (59077,9.98),(59084,10.05),(59093,main_n(59093))],59034,59094)
    read(24)['R'][10]['p'][0]=read(24)['R'][8]['p'][-1][:]
    splice(292,1,[(701724,main_n(701724)),(701732,8.26),(701740,9.05),(701749,10.32),
                  (701755,11.47)],701722,701758)
    splice(0,33,[(1863,27.52),(1868.07,27.75)],1861,1869)
    read(0)['R'][65]['p'][0]=read(0)['R'][33]['p'][-1][:]
    # 原本由 sig.js 在畫面載入時補的美術館待避軌，與台階、尖軌共用同一組座標。
    a,u,*_=json.loads(SIDE.read_text())['Wf|美術館']

    def add(ref,profile,first=None,last=None):
        x,q=curve(profile)
        i=int(np.mean(x)//2400)
        r=read(i)
        if first is not None:q[0]=r['o']+np.asarray(r['R'][first[0]]['p'][first[1]][:2])
        if last is not None:q[-1]=r['o']+np.asarray(r['R'][last[0]]['p'][last[1]][:2])
        h=np.interp(x,np.arange(len(L['H']))*10,L['H'])
        item={'p':np.round(q-r['o'],2).tolist(),'h':np.round(h,2).tolist() if max(abs(h))>.01 else None,
              'g':0,'e':1,'join29':ref}
        a=r['R']
        j=next((j for j,t in enumerate(a) if t.get('join29')==ref),len(a))
        if j==len(a):a.append(item)
        else:a[j]=item
        tags[ref]=f'{i}.{j}'
    add('美術館',[(a+j*4,o/100) for j,o in enumerate(u)])
    # 彰化 307426285、枋寮 798047355（S252218 是 1228353013 的端點）、
    # 臺東 133059611 與 598599927。控制點投影到 S，接頭用既有圖磚座標。
    add('彰化外股',[(1868.07,27.75),(1875,27.65),(1882,27.1),(1895,25.7),(1917,23.5),(1961,17.3),
                   (2007,15.7),(2030,main_n(2030))],first=(33,-1))
    add('枋寮',[(252039.1,-6.57),(252069,-6.1),(252093,-6),(252118,-6),
               (252207,-5.9),(252217.9,-5.15),(252243,-5.6),(252264,-3.9),(252315,0)],first=(3,-1))
    add('臺東西',[(349605.39,-3.08),(349644,-2.53),(349680,-2.51),(349730,-2.65),
                 (349773,-2.83),(349886.25,-3.91),(350228,0)],first=(44,0))
    add('臺東東',[(349291,main_n(349291)),(349309,3.35),(349331,8.5),(349347,11.4),
                 (349360,14.3),(349377,19.2),(349410,25.4),(349463,30.1),
                 (349606,30.3),(349736,30.4),(349766,28.9),(349809,22.5),
                 (349846,14.6),(349869,10.3),(349896,main_n(349896))])
    # 岡山 1061049208 的端點沒有回正線的圖資。沿用行車表原有的接入方向。
    add('岡山',[(168192,0),(168207,-.11),(168245,-2.8),(168282,-7.05),
               (168305.5,-8.89)],last=(6,-1))
    for name,a,b,rev in [
        ('彰化',2572,2652,True),('花壇北',7584,7692,False),('花壇南',8356,8456,True),
        ('田中北',27216,27392,False),('田中南',28084,28224,True),
        ('嘉義',81888,81974,False),('南靖北',91152,91249,False),('南靖南',92026,92135,True),
        ('後壁',97312,97413,False),('林鳳營北',111958,112046,True),('林鳳營南',112798,112887,False),
        ('善化',125225,125319,False),('永康北',136758,136854,False),('永康南',137702,137797,True)
    ]:
        end=(0,-1) if name=='嘉義' else None
        add(name,bridge(a,b,'N' if rev else 'S'),last=end)
    return tags


def section(key,x):
    """與遊戲 ptF 一樣，先插值法向，再求和候選軌道的交點。"""
    rev=key[1]!='f'
    p,c,tree=N if rev else S
    t=c[-1]-x if rev else x
    b=c.searchsorted(t)
    a=b-1
    f=((t-c[a])/(c[b]-c[a]))[:,None]
    z=p[a]+(p[b]-p[a])*f
    d=(p[b]-p[a-1])*(1-f)+(p[b+1]-p[a])*f
    d/=np.linalg.norm(d,axis=1)[:,None]*(-1 if rev else 1)
    n=np.c_[-d[:,1],d[:,0]]
    p,_,tree=S if rev else N
    k=tree.query(z)[1]
    s=np.array([project(S,q)[0] for q in z]) if rev else x
    rails=[('S' if rev else 'N',p[max(k.min()-24,0):k.max()+24])]
    for i in range(max(0,int((min(s)-120)//2400)),int((max(s)+120)//2400)+1):
        t=read(i)
        for j,r in enumerate(t['R']):
            if r.get('g') or r.get('old') or len(r['p'])<2:continue
            rails.append((f'{i}.{j}',np.asarray(r['p'])[:,:2]+t['o']))
    tracks={'N' if rev else 'S':np.zeros(len(x))}
    for name,p in rails:
        if np.any(p.min(axis=0)>z.max(axis=0)+36) or np.any(p.max(axis=0)<z.min(axis=0)-36):continue
        X=p[None,:,0]-z[:,0,None]
        Y=p[None,:,1]-z[:,1,None]
        U=X*d[:,0,None]+Y*d[:,1,None]
        V=X*n[:,0,None]+Y*n[:,1,None]
        k,l=np.where((U[:,1:]*U[:,:-1]<=0)&(U[:,1:]!=U[:,:-1])&(np.abs(V[:,1:])<39))
        if not len(k):continue
        o=np.full(len(x),np.nan)
        o[k]=V[k,l]+(V[k,l+1]-V[k,l])*U[k,l]/(U[k,l]-U[k,l+1])
        tracks[name]=o
    return s,tracks


# 依 S 里程遞增列出圖磚.股道，順行也在同一個斷面上找交點。
# 每一段由上個端點到該數字。S、N 分別是兩股正線。
CHA=[(1300,'0.64'),(1333,'0.62'),(1818,'0.60'),(1868,'0.33'),(2030,'彰化外股')]
FANG=[(251513,'104.11'),(252014,'104.0'),(252039,'105.3'),(252315,'枋寮')]
LIN=[(240449,'N'),(240971,'100.0')]
SHAN=[(124567,'51.6'),(124816,'51.0'),(125194,'52.0')]
CHAO=[(226276,'94.3'),(226878,'94.0')]
CHAIN={
    'Wf|彰化':[(1179,'S'),(1248,'0.63'),*CHA,(2572,'N'),(2652,'彰化')],
    'Wr|彰化':[(1264,'N'),*CHA],
    'Wf|花壇':[(7584,'S'),(7692,'花壇北'),(7697,'N'),(8335,'3.2'),(8356,'N'),(8456,'花壇南')],
    'Wf|田中':[(27216,'S'),(27392,'田中北'),(27434,'N'),(28076,'11.0'),(28084,'N'),(28224,'田中南')],
    'Wr|田中':[(27434,'N'),(28076,'11.0')],
    'Wf|南靖':[(91152,'S'),(91249,'南靖北'),(91271,'N'),(92016,'38.1'),(92026,'N'),(92135,'南靖南')],
    'Wf|嘉義':[(81888,'S'),(81974,'嘉義'),(82914,'N'),(82987,'34.3')],
    'Wf|後壁':[(97312,'S'),(97413,'後壁'),(97430,'N'),(97589,'40.2'),(98074,'40.0')],
    'Wr|林鳳營':[(111958,'N'),(112046,'林鳳營北'),(112068,'S'),(112776,'46.0'),(112798,'S'),(112887,'林鳳營南')],
    'Wf|善化':[(124536,'S'),*SHAN],
    'Wr|善化':[(124464,'N'),(124526,'51.2'),(124536,'S'),*SHAN,(125225,'S'),(125319,'善化')],
    'Wf|永康':[(136758,'S'),(136854,'永康北'),(136876,'N'),(136960,'57.7'),
             (137679,'57.1'),(137702,'N'),(137797,'永康南')],
    'Wr|斗南':[(58462,'N'),(58557,'24.0'),(59035,'24.8'),(59093,'24.10')],
    'Wf|岡山':[(168192,'S'),(168305.5,'岡山'),(168663,'70.6'),(169317,'70.1')],
    'Wf|潮州':[(226128,'S'),(226161,'94.5'),(226245,'N'),*CHAO,(226987,'N')],
    'Wr|潮州':[(226245,'N'),*CHAO],
    'Wf|林邊':[(239729,'S'),(239815,'99.0'),(241128,'N')],
    'Wr|林邊':LIN,
    'Wp|林邊':[(239596,'N'),(239712,'99.1'),(241128,'S')],
    'Lf|臺東':[(349177,'S'),(349605,'145.44'),(350228,'臺東西')],
    'Lr|臺東':[(349291,'N'),(349896,'臺東東')],
    'Lf|知本':[(337798,'S'),(338430,'140.6')],
    'Lr|知本':[(337764,'N'),(338296,'140.7')],
    'Lf|金崙':[(315056,'S'),(315084,'131.2'),(315618,'131.3')],
    'Lr|金崙':[(315054,'N'),(315586,'131.4')],
    'Tr|光復':[(457124,'N'),(457726,'190.6')],
    'Tr|景美':[(511243,'N'),(511836,'213.1')],
    'Tf|南澳':[(560738,'S'),(561331,'233.0'),(561355,'233.1')],
    'Tf|樹林':[(707019,'S'),(707550,'294.3')],
    'Tr|宜蘭':[(598583,'N'),(599507,'249.0')],
    'Xf|瑞源':[(369082,'S'),(369127,'153.3'),(369609,'153.2'),(369656,'154.2')],
    'Wr|大湖':[(157966,'N'),(158402,'65.1')],
    'Wf|高雄':[(190221,'S'),(190873,'79.1')],
    'Wr|高雄':[(190221,'N'),(190873,'79.0')],
    'Wf|鳳山':[(195745,'S'),(196505,'81.0')],
    'Wr|鳳山':[(195745,'N'),(196511,'81.1')],
    'Tr|板橋':[(701724,'N'),(702080,'292.1')],
}
for prefix in ('Wf','Wr','Lf','Lr'):
    CHAIN[prefix+'|枋寮']=[(251448,'S' if prefix[1]=='f' else 'N'),*FANG]

# 只在兩端補零，避免跨表時 2 m 之內偏移幾十公分。
ENDS={'Tf|萬榮','Tf|鳳林','Tf|志學','Tf|冬山','Tr|冬山','Tr|羅東','Tr|宜蘭',
      'Tf|四城','Tr|四城','Tf|礁溪','Tr|礁溪','Tf|頭城'}
TRIM={'Wf|高雄','Wr|高雄','Wf|鳳山','Wr|鳳山','Wr|大湖','Wr|隆田','Wr|社頭',
      'Lr|大武','Lr|瀧溪','Tr|山里','Xf|瑞源','Xf|關山'}
BORDERS={'Wf|花壇':(7556,8480),'Wf|彰化':(1152,2680),'Wr|彰化':(1230,2050),
         'Tr|板橋':(701704,702092),'Wf|林邊':(239704,241144),'Wr|林邊':(240416,241010),'Wp|林邊':(239552,241144),
         'Lf|臺東':(349140,350256),'Lr|臺東':(349250,349942)}


def align(key,v,tags):
    own='S' if key[1]=='f' else 'N'
    a,vals,side,kind=v
    if key in BORDERS:
        u,w=BORDERS[key]
        if own=='N':u,w=(N[1][-1]-project(N,axis(S,s)[0])[0] for s in (w,u))
        a=int(u//4)*4
        x=np.arange(a,w+1,4)
    else:
        x=a+np.arange(len(vals))*4
        if key in ENDS or key in ('Tf|樹林','Lr|知本','Tr|光復','Wf|鳳山','Wr|鳳山','Tr|板橋'):
            a-=16
            x=a+np.arange(len(vals)+8)*4
            vals=[0]*4+vals+[0]*4
    s,tracks=section(key,x)
    if key in CHAIN:
        target=np.zeros_like(s,dtype=float)
        prev=-1e10
        for end,name in CHAIN[key]:
            mask=(s>prev)&(s<=end)
            target[mask]=tracks[tags.get(name,name)][mask]
            prev=end
        # 圖磚及軌道的邊界容許幾公尺空白，兩端以相鄰實際點補間。
        ok=np.isfinite(target)
        assert np.diff(np.where(ok)[0]).max()<=7,key
        target=np.interp(x,x[ok],target[ok])
        for j in np.where(~ok)[0]:
            # 在兩段候選鋼軌的交界，順行的法線可能落在前一段。
            candidates=[v[j] for v in tracks.values() if np.isfinite(v[j])]
            nearest=min(candidates,key=lambda v:abs(v-target[j]))
            if abs(nearest-target[j])<.9:target[j]=nearest
    else:
        target=np.array(vals)/100
        if key in TRIM:
            o=np.vstack(list(tracks.values())).T
            j=np.nanargmin(np.abs(o-target[:,None]),axis=1)
            nearest=o[np.arange(len(j)),j]
            target=np.where(abs(nearest-target)>.28,nearest,target)
            if key=='Wr|隆田':
                target=np.where((s>117558)&(s<117746),tracks['S'],target)
    target[0]=target[-1]=0
    # 圓順岔尖，邊界不能再次發生跳動，月台內保持原有的軌距。
    smooth=target.copy()
    for _ in range(5):
        smooth[1:-1]=.25*smooth[:-2]+.5*smooth[1:-1]+.25*smooth[2:]
        smooth=np.clip(smooth,target-.47,target+.47)
    out=np.rint(smooth*100).astype(int).tolist()
    return [a,out,side,kind]


def main():
    source=Path(sys.argv[1]) if len(sys.argv)>1 else SIDE
    data=json.loads(source.read_text())
    if source==SIDE and any(r.get('join29')=='彰化外股' for r in read(0)['R']):
        print('圖磚已補軌。重建時請先還原同版原始圖磚和側線表。')
        return
    tags=supplement()
    for key in sorted(set(CHAIN)|ENDS|TRIM):
        data[key]=align(key,data[key],tags)
    for name in CHAIN:
        v=data[name][1]
        assert v[0]==v[-1]==0 and max(abs(np.diff(v)))<=122,name
    for i in sorted({int(tag.split('.')[0]) for tag in tags.values()}):
        (T/f'{i:02d}.json').write_text(json.dumps(read(i),ensure_ascii=False,separators=(',',':')))
    SIDE.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))


if __name__=='__main__':main()
