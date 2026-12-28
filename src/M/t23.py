import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 第 21 批（蘇澳新→頭城）
import re,numpy as np,glob,json as js,pickle as pk
T=(R3D+'/素材/up/dl21/all/第21批_文字紀錄.txt')
hm=lambda t:sum(float(v)*k for v,k in zip(t.split(':')[::-1],(1,60,3600)))
sp=[]
for m in re.finditer(r'^([12]:\d\d:\d\d(?:\.\d)?)（[\d:]+，([\d.]+)(＊)?',open(T,encoding='utf-8-sig').read(),re.M):
    if not m[3] :sp.append((hm(m[1]),float(m[2])))
sp=sorted(sp);tt=np.arange(8440,9760,.25);v=np.interp(tt,[a for a,_ in sp],[b for _,b in sp])/3.6;d=np.concatenate([[0],np.cumsum((v[1:]+v[:-1])/2*.25)])
_r=np.array(js.load(open((R3D+'/M/ns.json')))['p1']);_c=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(_r,axis=0).T))])
_S=np.array(pk.load(open((R3D+'/M/state.pkl'),'rb'))['S']);_cs=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(_S,axis=0).T))])
def Ar(s):
    p=np.interp(s,_c,_r[:,0]),np.interp(s,_c,_r[:,1]);m=np.where(abs(_cs-s)<200)[0];return float(_cs[m[np.argmin(np.hypot(*(_S[m]-p).T))]])
AN=[('2:22:22.6', 582032), ('2:23:09.3', 583458), ('2:24:10.8', 585628), ('2:25:00.2', 587360), ('2:26:13.4', 589607), ('2:26:22.8', 589839), ('2:27:50.6', 591810), ('2:28:47.2', 593079), ('2:29:21.5', 593927), ('2:31:47.5', 598521), ('2:32:26.3', 599430), ('2:32:42.5', 599922), ('2:33:20.8', 600890), ('2:34:14.8', 602456), ('2:34:32.8', 603112), ('2:34:45.8', 603550), ('2:37:08.7', 606119), ('2:37:23.1', 606508), ('2:37:48.0', 607155), ('2:38:43.7', 608622), ('2:38:55.6', 608934), ('2:39:19.2', 609555), ('2:39:46.5', 610290), ('2:40:19.8', 611178), ('2:40:31.9', 611498), ('2:40:51.8', 612023), ('2:41:00.2', 612230), ('2:41:26.4', 612950), ('2:41:41.7', 613359), ('2:42:08.9', 614075)]
at=[hm(a) for a,_ in AN];ad=np.interp(at,tt,d);As=[Ar(b) for _,b in AN]
def V23(t):
    t=hm(t) if isinstance(t,str) else t;x=float(np.interp(t,tt,d));k=int(np.clip(np.searchsorted(ad,x)-1,0,len(ad)-2))
    return As[k]+(x-ad[k])*(As[k+1]-As[k])/(ad[k+1]-ad[k]) if ad[0]<=x<=ad[-1] else (As[0]+(x-ad[0]) if x<ad[0] else As[-1]+(x-ad[-1]))
if __name__=='__main__':
    print([(a[0],a[1],round((As[i+1]-As[i])/(ad[i+1]-ad[i]),3)) for i,a in enumerate(AN[:-1])])
