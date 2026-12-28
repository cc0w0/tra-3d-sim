import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 東港路兩條路離 15.6 公尺，xgfix 會吸到同一個節點 → 第二座往北挪回去
import json,numpy as np
T=(R3D+'/H/site/t/');l=json.load(open(T+'line.json'));t=json.load(open(T+'249.json'));a=np.array(l['S']).reshape(-1,2).cumsum(0)/50.;c=np.r_[0,np.hypot(*np.diff(a,axis=0).T).cumsum()];X=t['XG']
for g,h in zip(X,X[1:]):
    if abs(g['s']-h['s'])<3:
        q=[np.array([np.interp(g['s']+u,c,a[:,k]) for k in(0,1)]) for u in(0,15.6)];d=q[1]-q[0];h['p']=[round(h['p'][0]+float(d[0]),2),round(h['p'][1]+float(d[1]),2)];h['s']=round(h['s']+15.6,1);h['sn']=round(h['sn']+15.6,1);print('挪',h['n'],h['s'])
json.dump(t,open(T+'249.json','w'),ensure_ascii=False,separators=(',',':'))
