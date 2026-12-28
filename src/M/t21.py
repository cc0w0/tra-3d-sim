import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 第 20 批（崇德→蘇澳新）影片秒數 → 里程（照 t20.py）
import re,numpy as np,glob,json as js,pickle as pk
T=glob.glob((R3D+'/素材/in21/p1/*/第20批_文字紀錄.txt'))[0]
hm=lambda t:sum(float(v)*k for v,k in zip(t.split(':')[::-1],(1,60,3600)))
sp=[]
for m in re.finditer(r'^([12]:\d\d:\d\d(?:\.\d)?)（[\d:]+，([\d.]+)(＊)?',open(T,encoding='utf-8-sig').read(),re.M):
    if not m[3] :sp.append((hm(m[1]),float(m[2])))
sp=sorted(sp);tt=np.arange(6480,8470,.25);v=np.interp(tt,[a for a,_ in sp],[b for _,b in sp])/3.6;d=np.concatenate([[0],np.cumsum((v[1:]+v[:-1])/2*.25)])
_r=np.array(js.load(open((R3D+'/M/ns.json')))['p1']);_c=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(_r,axis=0).T))])
_S=np.array(pk.load(open((R3D+'/M/state.pkl'),'rb'))['S']);_cs=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(_S,axis=0).T))])
def Ar(s):
    p=np.interp(s,_c,_r[:,0]),np.interp(s,_c,_r[:,1]);m=np.where(abs(_cs-s)<200)[0];return float(_cs[m[np.argmin(np.hypot(*(_S[m]-p).T))]])
AN=[('1:48:57.4', 523537), ('1:50:22.4', 526223), ('1:50:28', 526346), ('1:52:10', 528678), ('1:52:15.7', 528802), ('1:54:05.3', 531337), ('1:55:05.5', 533015), ('1:56:35.6', 536106), ('1:58:50', 540728), ('1:58:56', 540938), ('1:59:14.5', 541590), ('2:00:09', 543435), ('2:01:11.5', 545572), ('2:06:20', 555892), ('2:07:09.4', 557178), ('2:07:16', 557343), ('2:07:24.2', 557553), ('2:08:20', 559176), ('2:08:49', 560140), ('2:09:09.4', 560704), ('2:09:48', 561795), ('2:10:05.3', 562370), ('2:10:17.5', 562730), ('2:13:02', 568016), ('2:13:50', 569327), ('2:13:56.7', 569505), ('2:14:11.4', 569900), ('2:14:17', 570043), ('2:16:43.6', 574480), ('2:16:58.6', 574885), ('2:17:47', 576175), ('2:17:56', 576422), ('2:17:58', 576457), ('2:18:10', 576785), ('2:18:12.9', 576864), ('2:18:41', 577578), ('2:18:49.5', 577820), ('2:18:56', 577941), ('2:19:05', 578156), ('2:19:46.4', 578996), ('2:20:06', 579390), ('2:20:38', 580045)]
at=[hm(a) for a,_ in AN];ad=np.interp(at,tt,d);As=[Ar(b) for _,b in AN]
def V21(t):
    t=hm(t) if isinstance(t,str) else t;x=float(np.interp(t,tt,d));k=int(np.clip(np.searchsorted(ad,x)-1,0,len(ad)-2))
    return As[k]+(x-ad[k])*(As[k+1]-As[k])/(ad[k+1]-ad[k]) if ad[0]<=x<=ad[-1] else (As[0]+(x-ad[0]) if x<ad[0] else As[-1]+(x-ad[-1]))
if __name__=='__main__':
    print([(a[0],a[1],round((As[i+1]-As[i])/(ad[i+1]-ad[i]),3)) for i,a in enumerate(AN[:-1])])
