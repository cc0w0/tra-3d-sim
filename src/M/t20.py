import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 第 19 批（志學→崇德）影片秒數 → 里程（照 t17.py）
import re,numpy as np,glob,json as js,pickle as pk
T=glob.glob((R3D+'/素材/in20/p1/*/第19批_文字紀錄.txt'))[0]
hm=lambda t:sum(float(v)*k for v,k in zip(t.split(':')[::-1],(1,60,3600)))
sp=[]
for m in re.finditer(r'^(1:\d\d:\d\d(?:\.\d)?)（[\d:]+，([\d.]+)(＊)?',open(T,encoding='utf-8-sig').read(),re.M):
    if not m[3] :sp.append((hm(m[1]),float(m[2])))
sp=sorted(sp+[(hm('1:30:24'),0.),(hm('1:35:33'),0.)]);tt=np.arange(4920,6510,.25);v=np.interp(tt,[a for a,_ in sp],[b for _,b in sp])/3.6;d=np.concatenate([[0],np.cumsum((v[1:]+v[:-1])/2*.25)])
_r=np.array(js.load(open((R3D+'/M/ns.json')))['p1']);_c=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(_r,axis=0).T))])
_S=np.array(pk.load(open((R3D+'/M/state.pkl'),'rb'))['S']);_cs=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(_S,axis=0).T))])
def Ar(s):
    p=np.interp(s,_c,_r[:,0]),np.interp(s,_c,_r[:,1]);m=np.where(abs(_cs-s)<200)[0];return float(_cs[m[np.argmin(np.hypot(*(_S[m]-p).T))]])
AN=[('1:22:34.9',489210),('1:23:13.5',490545),('1:23:48',491392),('1:24:31',492258),('1:24:34.5',492330),('1:25:35.3',494158),('1:25:49.4',494645),('1:26:13.2',495440),('1:26:36.6',496226),('1:27:13.8',497443),('1:27:50.5',498258),('1:28:53',499516),('1:29:47',500340),('1:30:24',500640),('1:35:33',500640),('1:37:01.8',501665),('1:37:31.5',502318),('1:38:25.2',503758),('1:39:12.8',505300),('1:39:23.4',505640),('1:39:57.3',506735),('1:40:13.8',507265),('1:40:54.4',508577),('1:41:17',509306),('1:41:41',510085),('1:41:57.4',510620),('1:42:29.6',511659),('1:43:18',513255),('1:43:42.6',514020),('1:44:14.4',515060),('1:45:17',517047),('1:45:28',517400),('1:46:28',519258),('1:47:21',520575),('1:47:37',521020),('1:48:10.4',522028),('1:48:13.2',522116)]
at=[hm(a) for a,_ in AN];ad=np.interp(at,tt,d);As=[Ar(b) for _,b in AN]
def V20(t):
    t=hm(t) if isinstance(t,str) else t;x=float(np.interp(t,tt,d));k=int(np.clip(np.searchsorted(ad,x)-1,0,len(ad)-2))
    return As[k]+(x-ad[k])*(As[k+1]-As[k])/(ad[k+1]-ad[k]) if ad[0]<=x<=ad[-1] else (As[0]+(x-ad[0]) if x<ad[0] else As[-1]+(x-ad[-1]))
if __name__=='__main__':
    print([(a[0],a[1],round((As[i+1]-As[i])/(ad[i+1]-ad[i]),3)) for i,a in enumerate(AN[:-1])])
