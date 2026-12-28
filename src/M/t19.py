import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 第 18 批（大富→志學）影片秒數 → 里程（照 t17.py）
import re,numpy as np,glob,json as js,pickle as pk
T=glob.glob((R3D+'/素材/in19/p1/*/第18批_文字紀錄.txt'))[0]
hm=lambda t:sum(float(v)*k for v,k in zip(t.split(':')[::-1],(1,60,3600)))
sp=[]
for m in re.finditer(r'^(1:\d\d:\d\d(?:\.\d)?)（[\d:]+，([\d.]+)(＊)?',open(T,encoding='utf-8-sig').read(),re.M):
    if not m[3] and float(m[2])>50 and m[1]!='1:11:00':sp.append((hm(m[1]),float(m[2])))
sp=sorted(sp);tt=np.arange(3740,4940,.25);v=np.interp(tt,[a for a,_ in sp],[b for _,b in sp])/3.6;d=np.concatenate([[0],np.cumsum((v[1:]+v[:-1])/2*.25)])
_r=np.array(js.load(open((R3D+'/M/ns.json')))['p1']);_c=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(_r,axis=0).T))])
_S=np.array(pk.load(open((R3D+'/M/state.pkl'),'rb'))['S']);_cs=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(_S,axis=0).T))])
def Ar(s):
    p=np.interp(s,_c,_r[:,0]),np.interp(s,_c,_r[:,1]);m=np.where(abs(_cs-s)<200)[0];return float(_cs[m[np.argmin(np.hypot(*(_S[m]-p).T))]])
AN=[('1:04:51.5',455225),('1:05:10.5',455844),('1:05:22.5',456241),('1:05:41.3',456841),('1:06:49.5',458654),('1:07:12.2',459238),('1:08:33',461541),('1:09:09.5',462731),('1:09:28.6',463350),('1:10:23.4',465105),('1:10:50',465962),('1:11:14.4',466765),('1:11:27.4',467189),('1:11:37.5',467519),('1:12:20',468900),('1:13:36',471409),('1:14:18.4',472795),('1:14:38.9',473460),('1:14:47.5',473740),('1:15:05.2',474325),('1:15:13',474585),('1:16:25.6',477010),('1:17:09.6',478477),('1:17:53.9',479975),('1:18:12',480575),('1:19:34.6',483232),('1:20:38.3',485362),('1:21:59.4',488041)]
at=[hm(a) for a,_ in AN];ad=np.interp(at,tt,d);As=[Ar(b) for _,b in AN]
def V19(t):
    t=hm(t) if isinstance(t,str) else t;x=float(np.interp(t,tt,d));k=int(np.clip(np.searchsorted(ad,x)-1,0,len(ad)-2))
    return As[k]+(x-ad[k])*(As[k+1]-As[k])/(ad[k+1]-ad[k]) if ad[0]<=x<=ad[-1] else (As[0]+(x-ad[0]) if x<ad[0] else As[-1]+(x-ad[-1]))
if __name__=='__main__':
    print([(a[0],a[1],round((As[i+1]-As[i])/(ad[i+1]-ad[i]),3)) for i,a in enumerate(AN[:-1])])
