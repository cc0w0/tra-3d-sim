import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
"""單線交會站的第三股（緊鄰正線另一側那股）路徑 → M/side217.json 的「Xf|站」。橫距公分、每 4 公尺一點，從圖磚側線取，兩端接回正線。
三列車同時在站時用（例：關山 10:35，4516、406、4521）。"""
import json,numpy as np
from scipy.spatial import cKDTree
T=R3D+'/H/site/t/';L=json.load(open(T+'line.json'));p=np.array(L['S'],float).reshape(-1,2).cumsum(0)/50;c=np.r_[0,np.hypot(*np.diff(p,axis=0).T).cumsum()]+np.interp(np.arange(len(p))/250,np.arange(len(L['dc']['S'])),L['dc']['S'])
LP={'鹿野':(363700,364270,-4),'瑞源':(369110,369700,-4.2),'關山':(379230,379940,-4.1),'池上':(391470,392140,-4.2),'富里':(398060,398850,4),'東竹':(404370,404890,4.3),'富源':(446480,447230,-3.4),'志學':(487880,488495,4.1),'吉安':(496530,497210,-4.2)}
def rows(s):
    i=int(np.searchsorted(c,s));Q=p[i];t=p[i+4]-p[i-4];t/=np.hypot(*t);n=np.array([-t[1],t[0]]);o=[]
    for k in(int(s//2400),):
        j=json.load(open(f'{T}{k}.json')) if k not in J else J[k];J[k]=j;O=np.array(j['o'],float)
        for r in j['R']:
            q=np.array(r['p'],float)[:,:2]+O-Q;a,b=q@t,q@n
            for m in np.flatnonzero(a[:-1]*a[1:]<=0):
                if a[m]!=a[m+1] and abs(b[m])<9:o.append(float(b[m]+(b[m+1]-b[m])*(-a[m]/(a[m+1]-a[m]))))
    return o
J={};out={}
for n,(a,b,w) in LP.items():
    g=np.sign(w);m=(a+b)//2;V={}
    for d in(1,-1):
        v=w;s=m;gap=0
        while a-60<s<b+60:
            C=[x for x in rows(s) if x*g>-.15 and abs(x-v)<.55]
            if not C:
                gap+=1;s+=4*d
                if gap>4:break
                continue
            gap=0;v=min(C,key=lambda x:abs(x));V[s]=v;s+=4*d
            if abs(v)<.12:break
    k=sorted(V);e0,e1=V[k[0]],V[k[-1]]
    # 圖磚的側線在尖端前就收掉，差幾十公分時順接回正線
    N0,N1=[max(5,int(np.ceil(abs(e)/.1/4))) for e in(e0,e1)];ss=lambda u:u*u*(3-2*u)
    pre=[(k[0]-4*(i+1),e0*(1-ss((i+1)/(N0+1)))) for i in range(N0)][::-1] if abs(e0)>.05 else [];suf=[(k[-1]+4*(i+1),e1*(1-ss((i+1)/(N1+1)))) for i in range(N1)] if abs(e1)>.05 else []
    k=list(range(k[0],k[-1]+1,4));V={x:float(np.interp(x,sorted(V),[V[y] for y in sorted(V)])) for x in k}
    q=pre+[(s,V[s]) for s in k]+suf;f=[s for s,v in q if abs(v)>=3.2];print(n,'範圍',q[0][0],q[-1][0],'端點',round(e0,2),round(e1,2),'全寬',(f[0],f[-1]) if f else None)
    # 富里 S398291～398591 恰好 300 m。合併區前必須等車尾出清。
    if q[0][0]>a-60 and q[-1][0]<b+60 and f and f[-1]-f[0]>=300:out['Xf|'+n]=[q[0][0],[int(round(v*100)) for _,v in q],'',1]
    else:print('  不用（沒接回正線或太短）')
# 停車一律走側線的站（H/sg.js 的 BERTH）裡，還沒有路徑表的：板橋順行，月台在 +12.7 那股右邊。橫距以順行股為準，行車方向右邊為正
pn=np.array(L['N'],float).reshape(-1,2).cumsum(0)/50;cn=np.r_[0,np.hypot(*np.diff(pn,axis=0).T).cumsum()]+np.interp(np.arange(len(pn))/250,np.arange(len(L['dc']['N'])),L['dc']['N'])
def rowsN(i):
    Q=pn[i];t=pn[i+4]-pn[i-4];t/=np.hypot(*t);n=np.array([-t[1],t[0]]);o=[];k=int(c[KS.query(Q)[1]]//2400);j=J.setdefault(k,json.load(open(f'{T}{k}.json')) if k not in J else J[k]);O=np.array(j['o'],float)
    for r in j['R']:
        q=np.array(r['p'],float)[:,:2]+O-Q;a,b=q@t,q@n
        for m in np.flatnonzero(a[:-1]*a[1:]<=0):
            if a[m]!=a[m+1] and abs(b[m])<25:o.append(float(b[m]+(b[m+1]-b[m])*(-a[m]/(a[m+1]-a[m]))))
    return o
KS=cKDTree(p)
for key,(m,w,sd) in {'Tr|板橋':(701900,6.4,'L')}.items():
    i0=int(cKDTree(pn).query(p[int(np.searchsorted(c,m))])[1]);V={}
    for d in(1,-1):
        v,k_,gap,i=w,0.,0,i0
        while abs(i-i0)<150:
            C=[x for x in rowsN(i) if abs(x-v-k_)<.8]
            if not C:
                gap+=1;v+=k_
                if gap>4 or v*np.sign(w)<.1:break
            else:x=min(C,key=lambda x:abs(x-v-k_));k_=.5*k_+.5*(x-v) if V else 0.;v=x;V[i]=v;gap=0
            if abs(v)<.12:break
            i+=d
    k=sorted(V);e0,e1=V[k[0]],V[k[-1]];assert abs(e0)<2.6 and abs(e1)<2.6,(e0,e1);S_=cn[k];y=np.array([V[x] for x in k]);ss=lambda u:u*u*(3-2*u)
    n0,n1=[max(12.,abs(e)*14) for e in(e0,e1)];E=cn[-1];g=np.arange(np.ceil((E-S_[-1]-n1)/4)*4,E-S_[0]+n0,4.);f=E-g
    val=np.where(f<S_[0],e0*(1-ss(np.clip((S_[0]-f)/n0,0,1))),np.where(f>S_[-1],e1*(1-ss(np.clip((f-S_[-1])/n1,0,1))),np.interp(f,S_,y)))
    out[key]=[int(g[0]),[int(round(-v*100)) for v in val],sd,1];print(key,'端點',round(e0,2),round(e1,2),'起點',int(g[0]),'長',len(g)*4,[round(-v,1) for v in val[::8]])
F=R3D+'/M/side217.json';s=json.load(open(F));s={k:v for k,v in s.items() if not k.startswith('Xf|')};s.update(out);json.dump(s,open(F,'w'),ensure_ascii=False,separators=(',',':'))
F=R3D+'/H/ref/side.json';s=json.load(open(F));s={k:v for k,v in s.items() if not k.startswith('Xf|')};s.update(out);json.dump(s,open(F,'w'),ensure_ascii=False,separators=(',',':'));print(list(out))
