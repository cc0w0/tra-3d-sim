import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
"""宜蘭站兩座月台往南補齊：開放街圖少畫南端（左 39 m、右 34 m），217 次影片（2026/10/29）量到左月台起點約 S598889、右月台約 S598880。
直接改 249 圖磚的月台、黃線、邊緣、雨棚取樣點；重跑不會再延長。"""
import json,numpy as np
T=R3D+'/H/site/t/';L=json.load(open(T+'line.json'))
p=np.array(L['S'],float).reshape(-1,2).cumsum(0)/50;c=np.r_[0,np.hypot(*np.diff(p,axis=0).T).cumsum()]+np.interp(np.arange(len(p))/250,np.arange(len(L['dc']['S'])),L['dc']['S'])
j=json.load(open(T+'249.json'));O=np.array(j['o'],float);S0=598935.
i=int(np.searchsorted(c,S0));P=p[i]-O;t=p[i+8]-p[i-8];t/=np.hypot(*t);n=np.array([-t[1],t[0]])
loc=lambda q:((np.array(q[:2],float)-P)@t+S0,(np.array(q[:2],float)-P)@n);xy=lambda s,o:P+t*(s-S0)+n*o
END={-1:598889.,1:598880.};m=0
for k in('plat','tact','edge'):
    for e in j[k]:
        a=[loc(q) for q in e['p']];s0=min(u[0] for u in a)
        if not 598905<s0<598935:continue
        g=1 if np.mean([u[1] for u in a])>0 else -1;d=s0-END[g]
        for q,(s,o) in zip(e['p'],a):
            if s<s0+3:
                if g>0 and o>9.4:o=9.4       # 右月台南端旁邊的側線靠過來，外緣收窄
                v=xy(s-d,o);q[0],q[1]=round(float(v[0]),2),round(float(v[1]),2);m+=1
for e in j['can']:
    r=e['c'];a=[loc(q) for q in r];rev=a[0][0]>a[-1][0];
    if rev:r.reverse();a.reverse()
    if 598905<a[0][0]<598940:
        g=1 if (r[0][4]+r[0][5])>0 else -1;s=a[0][0]-4
        while s>END[g]:
            v=xy(s,a[0][1]);r.insert(0,[round(float(v[0]),2),round(float(v[1]),2)]+r[0][2:]);
            if g>0:r[0][5]=min(r[0][5],9.4)
            s-=4;m+=1
    if rev:r.reverse()
json.dump(j,open(T+'249.json','w'),ensure_ascii=False,separators=(',',':'));print('249 改',m,'點')
