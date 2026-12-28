import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import json,shutil,os
B=(R3D+'/素材/r3d_backup_H23/')
a=json.load(open((R3D+'/M/t/line.json')));b=json.load(open(B+'site/t/line.json'));new=json.loads(json.dumps(b))
for k in('S','N','H','L','NT','st','nb','nf'):new[k]=a[k]
for k in('mt','br','rib','rl','bw','sb','rv','lat','cb','pf'):new[k]=b[k]+[r[:4] if k=='br' else r for r in a[k] if r[0]>395000]
for q,p in zip(new['st'],b['st']):
    assert q['n']==p['n'],(q,p);q.update(p)
new['rv']+=[[397712,397858],[402738,402838],[410922,411500],[413546,414352]]
import numpy as np
P={}
for k in 'SN':
    q=np.array(a[k],float).reshape(-1,2).cumsum(0)/50;P[k]=(q,np.concatenate([[0],np.cumsum(np.hypot(*np.diff(q,axis=0).T))]))
# sw：左右股橫距表（弧長、每 4 公尺、公分）；逆行走右股、順行走左股
from shapely.geometry import LineString,Point
q,c=P['S'];n,cn=P['N'];m=(cn>410300)&(cn<418100);LN=LineString(n[m]);o=[]
for s in range(410380,417800,4):
    x,z=np.interp(s,c,q[:,0]),np.interp(s,c,q[:,1]);dx=np.interp(s+2,c,q[:,0])-np.interp(s-2,c,q[:,0]);dz=np.interp(s+2,c,q[:,1])-np.interp(s-2,c,q[:,1]);l=np.hypot(dx,dz);u=LN.interpolate(LN.project(Point(x,z)));o.append(round(((u.x-x)*-dz+(u.y-z)*dx)/l*100))
o[0]=o[-1]=0;new['sw']=[410380,4,o];print('sw',o[:36],max(o),o[-40:])
json.dump(new,open((R3D+'/H/site/t/line.json'),'w'),ensure_ascii=False,separators=(',',':'))
for i in range(163,175):shutil.copy(f'{R3D}/M/t/{i}.json',(R3D+'/H/site/t/'))
print(new['L'],new['NT'],[(s['n'],s['S'],s['N']) for s in new['st'][-6:]])
shutil.copy((R3D+'/M/t/far3.json'),(R3D+'/H/site/t/far3.json'))
s=json.load(open(B+'ref/side.json'));d=new['L'][1]-b['L'][1]
for k in s:
    if k.split('|')[0].endswith('r'):s[k][0]=int(round(s[k][0]+d))
json.dump(s,open((R3D+'/H/ref/side.json'),'w'),ensure_ascii=False,separators=(',',':'));print('side 平移',d)
