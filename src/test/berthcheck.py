import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
"""每站兩方向：停車那股到最近月台邊的距離（正常 1.5～2.2 公尺）。列出月台離太遠或壓到車的站。
停車股＝正線；寫在 H/sg.js BERTH 的站走 side.json 的側線。單位公尺，取月台範圍內 7 個點的中位數。"""
import json,re,sys,numpy as np
from scipy.spatial import cKDTree
from shapely.geometry import Polygon,LineString
T=R3D+'/H/site/t/';L=json.load(open(T+'line.json'));A={}
for k in'SN':
    p=np.array(L[k],float).reshape(-1,2).cumsum(0)/50;A[k]=(p,np.r_[0,np.hypot(*np.diff(p,axis=0).T).cumsum()]+np.interp(np.arange(len(p))/250,np.arange(len(L['dc'][k])),L['dc'][k]))
K={k:cKDTree(A[k][0]) for k in'SN'};D=json.load(open(R3D+'/H/ref/side.json'))
B=re.findall(r"'(\w\w)\|([^']+)':1",re.search(r'const BERTH=\{(.*?)\}',open(R3D+'/H/sg.js').read()).group(1));J={};bad=0
def tile(k):
    if k not in J:
        try:j=json.load(open(f'{T}{k:02d}.json'));O=np.array(j['o'],float);J[k]=[Polygon(np.array(q['p'],float)[:,:2]+O).buffer(0) for q in j['plat']]
        except FileNotFoundError:J[k]=[]
    return J[k]
w=L['sw'];SW=lambda s:float(np.interp(s,w[0]+w[1]*np.arange(len(w[2])),np.array(w[2])/100)) if 417180<s<417835 else 0.
for st in L['st']:
    for d in'SN':
        if not st.get(d):continue
        a,b=st[d];p,c=A[d];G=[];key=next((x+'|'+n for x,n in B if n==st['n'] and (x[1]=='r')==(d=='N')),None);V=D.get(key) if key else None
        for s in np.linspace(a+12,b-12,7):
            i=int(np.clip(np.searchsorted(c,s),5,len(c)-6));t=p[i+4]-p[i-4];t/=np.hypot(*t);n=np.array([-t[1],t[0]]);o=0.
            if d=='S' and st['n']=='玉里':o=SW(s)
            if d=='N' and st['n']=='玉里':o=-SW(float(A['S'][1][K['S'].query(p[i])[1]]))
            if V:x=(c[-1]-s if d=='N' else s);u=float(np.interp(x,V[0]+4*np.arange(len(V[1])),np.array(V[1])/100));o+=-u if d=='N' else u
            q=p[i]+n*o;S=float(A['S'][1][K['S'].query(p[i])[1]]);g=9e9
            for k in(int((S-30)//2400),int((S+30)//2400)):
                for P in tile(k):
                    r=P.buffer(0).intersection(LineString([q-n*25,q+n*25]))
                    for h in getattr(r,'geoms',[r]):
                        if h.is_empty or h.length<1:continue
                        e=sorted(float((np.array(z)-q)@n) for z in (h.coords[0],h.coords[-1]));g=min(g,0 if e[0]<0<e[1] else min(abs(e[0]),abs(e[1])))
            G.append(g)
        m=float(np.median(G))
        if not 1.2<m<2.7:bad+=1;print(st['n'],'逆行' if d=='S' else '順行','S≈%d'%st['S'][0] if st.get('S') else '',('側線 ' if V else '')+'月台距',[round(x,1) if x<99 else '無' for x in G])
print('站',len(L['st']),'有問題',bad)
if bad:sys.exit(1)
