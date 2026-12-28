import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 第 17 批影片秒數 → 里程
import re,numpy as np,glob
T=glob.glob((R3D+'/素材/in17/p1/*/第17批_文字紀錄.txt'))[0]
hm=lambda t:sum(float(v)*k for v,k in zip(t.split(':')[::-1],(1,60,3600)))
sp=[(2690,20),(2703,45)]
for m in re.finditer(r'^([01]:\d\d:\d\d(?:\.\d)?)（[\d:]+，([\d.]+)(＊)?',open(T,encoding='utf-8-sig').read(),re.M):
    if not m[3]:sp.append((hm(m[1]),float(m[2])))
sp=sorted(sp);tt=np.arange(2690,3760,.25);v=np.interp(tt,[a for a,_ in sp],[b for _,b in sp])/3.6;d=np.concatenate([[0],np.cumsum((v[1:]+v[:-1])/2*.25)])
AN=json=None
import json as js
_r=np.array(js.load(open((R3D+'/M/ns.json')))['p1']);_c=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(_r,axis=0).T))])
import pickle as pk
_S=np.array(pk.load(open((R3D+'/M/state.pkl'),'rb'))['S']);_cs=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(_S,axis=0).T))])
def Ar(s):
    p=np.interp(s,_c,_r[:,0]),np.interp(s,_c,_r[:,1]);m=np.where(abs(_cs-s)<200)[0];return float(_cs[m[np.argmin(np.hypot(*(_S[m]-p).T))]])
AN=[('45:47',419420,1),('47:01.8',421193,1),('47:57',422903,1),('48:20',423640,0),('49:35.3',426018,1),('49:37',426066,1),('50:15',427248,1),('50:47',428210,1),('51:57.1',430527,1),('53:19.4',433206,1),('53:49.5',434202,1),('53:59',434500,1),('54:05',434700,1),('54:09',434830,1),('55:37.8',437336,1),('55:49.5',437617,1),('56:44',439170,1),('60:36.5',446845,1),('60:53.5',447376,1),('61:04.5',447735,1),('61:28.6',448534,1),('62:02.7',449664,1),('62:11',449935,1)]
at=[hm(a) for a,_,u in AN if u];ad=np.interp(at,tt,d);As=[Ar(b) for _,b,u in AN if u]
def V17(t):
    t=hm(t) if isinstance(t,str) else t;x=float(np.interp(t,tt,d));k=int(np.clip(np.searchsorted(ad,x)-1,0,len(ad)-2))
    return As[k]+(x-ad[k])*(As[k+1]-As[k])/(ad[k+1]-ad[k]) if ad[0]<=x<=ad[-1] else (As[0]+(x-ad[0]) if x<ad[0] else As[-1]+(x-ad[-1]))
if __name__=='__main__':
    U=[a for a in AN if a[2]];print([(a[0],a[1],round((As[i+1]-As[i])/(ad[i+1]-ad[i]),3)) for i,a in enumerate(U[:-1])])
    for q in '45:03.2 45:10 45:14.2 45:15 45:16.6 45:20 45:25 45:30 45:31 45:40 45:50 46:00 46:10 46:20 46:30 46:40 46:50 47:10 47:20 47:30 47:40 47:50 47:56 48:00 48:10 48:20 48:30 48:40 48:50 49:00 49:10 49:20 49:30 49:50 50:00 50:10 50:20 50:30 50:36 50:45 50:49 50:51 50:55 51:04 51:14 51:24 51:34 51:44 51:52 53:22 53:32 53:42 54:02 54:12 54:22 54:32 54:42 54:52 55:02 55:06 55:12 55:18 55:21 55:28 55:42 55:49 55:53 56:00 56:05 56:07 56:16 56:18 56:24 56:30.3 56:31.7 56:36 56:46 56:56 57:00 57:10 57:20 57:30 57:40 57:50 58:00 58:10 58:20 58:30 58:40 58:50 59:00 59:05 59:10 59:20 59:30 59:40 59:50 60:00 60:01 60:10 60:20 60:30 60:37 60:40 60:43 60:48 60:51 61:03 61:12 61:16 61:22 61:28 61:38 61:48 61:57 62:10 62:14 62:22'.split():print(q,round(V17(q)),end=' | ')
