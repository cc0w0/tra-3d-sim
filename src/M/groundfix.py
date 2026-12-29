import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
"""地形蓋過側線的壓平（直接改 H/site/t 的 mt）：路旁斷面和 25 公尺網格，軌道兩側 2.8 公尺內降到路基高。
隧道、橋、高架側線和離正線 200 公尺外的不動。排在 merge25.py 後面跑，重跑不會再改。用法：groundfix.py [只看]"""
import json,sys,numpy as np
from scipy.spatial import cKDTree
T=R3D+'/H/site/t/';DRY='只看' in sys.argv;L=json.load(open(T+'line.json'));p=np.array(L['S'],float).reshape(-1,2).cumsum(0)/50;c=np.r_[0,np.hypot(*np.diff(p,axis=0).T).cumsum()]+np.interp(np.arange(len(p))/250,np.arange(len(L['dc']['S'])),L['dc']['S']);K=cKDTree(p)
d=np.empty_like(p);d[4:-4]=p[8:]-p[:-8];d[:4]=d[4];d[-4:]=d[-5];d/=np.hypot(*d.T)[:,None]
X=[(r[0]-12,r[1]+12) for k in('mt','tn','br','brn') for r in L[k]];OF=np.array([3.1,4.6,4.9,7,10,14,19,25,32,40,52]);LOW=-.65;C=25.
def sl(w):   # 世界座標 → S、橫距
    _,i=K.query(w);v=w-p[i];return c[i]+(v*d[i]).sum(1),v[:,0]*-d[i][:,1]+v[:,1]*d[i][:,0]
def cols(r,f):
    if len(r)>7 and r[7]:a,b=np.array(r[7][2],float),np.array(r[7][3],float);return a+(b-a)*f
    return np.r_[-OF[::-1],r[3]+(r[4]-r[3])*f+OF]
N_=[int(v) for v in sys.argv[1:] if v.isdigit()];Z0,Z1=(N_+[0,400])[:2] if len(N_)>1 else (0,400)
J={i:json.load(open(f'{T}{i:02d}.json')) for i in range(Z0-1,Z1+1) if _o.path.exists(f'{T}{i:02d}.json')};PT={}
# 全部側線取樣，依里程分到各塊（側線會伸到隔壁塊）
for i,j in J.items():
    O=np.array(j['o'],float)
    for r in j['R']:
        if len(r['p'])<2 or r.get('g') or r.get('old') or(r.get('h') and max(map(abs,r['h']))>.15):continue
        q=np.array([x[:2] for x in r['p']],float);s=np.r_[0,np.hypot(*np.diff(q,axis=0).T).cumsum()];u=np.r_[np.arange(0,s[-1],2.5),s[-1]];w=np.c_[np.interp(u,s,q[:,0]),np.interp(u,s,q[:,1])]+O;S,o=sl(w)
        for a,b,v in zip(S,o,w):
            if abs(b)<200 and not any(e<a<f for e,f in X):PT.setdefault(int(a//2400),[]).append((a,b,v))
tot=0;rep=[];high={}
for i in range(Z0,Z1):
    j=J.get(i)
    if not j or i not in PT:continue
    m=j.get('mt')
    if not m or not m.get('st'):continue
    O=np.array(j['o'],float);st=m['st'];s0=np.array([r[0] for r in st]);x0,z0,nx,nz=m['g'];h=m['h'];ty=m['t'];bur=0;wh=[];low={}
    for a,b,v in PT[i]:
        k=int(np.searchsorted(s0,a,side='right'))-1
        if k<0 or a>st[k][1]+.5:continue
        a=min(a,st[k][1]);t=st[k];f=(a-t[0])/((t[1]-t[0]) or 1);cc=cols(t,f);n=len(cc)
        if cc[0]<b<cc[-1]:
            y=np.array(t[5][:n],float)*(1-f)+np.array(t[6][:n],float)*f;hi=max(np.interp(b+e,cc,y) for e in(-1.6,0,1.6))
            if hi>3 and abs(b)>60:high.setdefault((i,round(a/100)*100),[]).append((round(float(b)),round(float(hi),1)))
            elif hi>-.3:
             A=max(0,int(np.searchsorted(cc,b-2.8))-1);B=min(n-1,int(np.searchsorted(cc,b+2.8)));bur+=1;wh.append((a,abs(b),hi))
             for kk,gs in((k,(5,6)),(k-1,(6,)),(k+1,(5,))):   # 前後斷面共用邊界，一起降才不會有落差
                 if 0<=kk<len(st) and len(st[kk][5])==len(t[5]):
                     for g in gs:
                         for e in range(A,B+1):
                             if st[kk][g][e]>LOW:st[kk][g][e]=LOW
                     lo=low.setdefault(kk,[99,-99]);lo[0]=min(lo[0],cc[max(0,A-1)]);lo[1]=max(lo[1],cc[min(n-1,B+1)])
        x,z=v-O;a_,b_=(x-x0)/C,(z-z0)/C;I,Jj=int(np.floor(a_)),int(np.floor(b_))
        if 0<=I<nx-1 and 0<=Jj<nz-1 and ty[Jj*(nx-1)+I]!='.':   # 只看真的有畫的格子
            fx,fz=a_-I,b_-Jj;V=[h[(Jj+q_)*nx+I+p_]/10 for q_ in(0,1) for p_ in(0,1)];y=(V[0]*(1-fx)+V[1]*fx)*(1-fz)+(V[2]*(1-fx)+V[3]*fx)*fz
            if y<=-.3:continue
            if y>3 and abs(b)>60:high.setdefault((i,round(a/100)*100),[]).append((round(float(b)),round(float(y),1)));continue
            bur+=1;wh.append((a,abs(b),y))
            for q_ in(0,1):
                for p_ in(0,1):h[(Jj+q_)*nx+I+p_]=min(h[(Jj+q_)*nx+I+p_],-7)
    if not bur:continue
    # 斷面上的樹跟著降
    tr=m.get('T') or []
    if tr and low:
        S,o=sl(np.array([q[:2] for q in tr],float)+O);kk=np.searchsorted(s0,S,side='right')-1
        for q,a,b,k in zip(tr,S,o,kk):
            if k in low and low[k][0]<=b<=low[k][1] and len(q)>4:
                t=st[k];f=(a-t[0])/((t[1]-t[0]) or 1);cc=cols(t,f);y=float(np.interp(b,cc,np.array(t[5][:len(cc)],float)*(1-f)+np.array(t[6][:len(cc)],float)*f))
                if y<q[4]-.05:q[4]=round(y,1)
    tot+=bur;rep.append((i,round(bur*2.5),'公尺 S',round(min(w[0] for w in wh)),'~',round(max(w[0] for w in wh)),'最近橫距',round(float(min(w[1] for w in wh)),1),'最高',round(float(max(w[2] for w in wh)),2)))
    if not DRY:json.dump(j,open(f'{T}{i:02d}.json','w'),ensure_ascii=False,separators=(',',':'))
print('地形蓋過側線',round(tot*2.5),'公尺，圖磚',len(rep))
for r in rep:print(*r)
for k,v in high.items():print('太高不動',k,len(v),'點',v[len(v)//2])
