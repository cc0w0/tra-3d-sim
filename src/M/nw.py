import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import json,math,numpy as np
from shapely.geometry import LineString
p=np.array(json.load(open((R3D+'/M/ns.json')))['p1']);c=np.r_[0,np.hypot(*np.diff(p,axis=0).T).cumsum()];R=LineString(json.load(open((R3D+'/M/p21.json')))['R'])
T=np.arange(523000,c[-1]-5,20.);X=np.stack([np.interp(T,c,p[:,j]) for j in(0,1)],1);k=np.ones(5)/5
d=np.stack([np.interp(T+6,c,p[:,j])-np.interp(T-6,c,p[:,j]) for j in(0,1)],1);d/=np.hypot(*d.T)[:,None];o=[]
last=18
for s,x,(dx,dz) in zip(T,X,d):
    g=R.intersection(LineString([(x[0]+dz*12,x[1]-dx*12),(x[0]-dz*700,x[1]+dx*700)]));v=[(q.x-x[0])*-dz+(q.y-x[1])*dx for q in(g.geoms if hasattr(g,'geoms') else [g]) if q.geom_type=='Point']
    if v:last=min(v,key=lambda z:abs(z-last));o.append([float(s),round(last,2)])
    else:print('缺',s)
json.dump(o,open((R3D+'/M/nw21.json'),'w'));print([(int(a),b) for a,b in o[::25]])
