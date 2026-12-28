import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 高雄站北端渡線 11A/11B、13A/13B（運安會報告第 43 頁；里程圖上沒寫，夾在進站號誌機與 17 號之間，推估）
import json,numpy as np
T=(R3D+'/H/site/t/');l=json.load(open(T+'line.json'));t=json.load(open(T+'79.json'));O=np.array(t['o'][:2],float)
t['R']=[r for r in t['R'] if not r.get('x18')]
def P(k):
    a=np.array(l[k]).reshape(-1,2).cumsum(0)/50.;c=np.r_[0,np.hypot(*np.diff(a,axis=0).T).cumsum()];D=np.array(l['dc'][k]);return a,c+np.interp(np.arange(len(a))/250,np.arange(len(D)),D)
(S,cs),(N,cn)=P('S'),P('N')
def s_at(s):return np.array([np.interp(s,cs,S[:,i]) for i in(0,1)])
def n_at(s):
    p=s_at(s);j=((N-p)**2).sum(1).argmin();return N[j]
def xo(a,b,k0,k1):
    f={'S':s_at,'N':n_at};A,B=f[k0](a),f[k1](b);n=int(np.hypot(*(B-A))//4);q=[A+(B-A)*i/n for i in range(n+1)];h=-12.5
    return dict(p=[[round(float(v),2) for v in p-O] for p in q],h=[h]*(n+1),g=0,e=1,x18=1)
print(np.hypot(*(s_at(190068)-n_at(190068))),np.hypot(*(s_at(190206)-n_at(190206))))
t['R']+=[xo(190066,190130,'S','N'),xo(190146,190208,'N','S')]
json.dump(t,open(T+'79.json','w'),ensure_ascii=False,separators=(',',':'))
