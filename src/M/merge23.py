import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import json,shutil,numpy as np
from b23cfg import BW23
B=(R3D+'/素材/r3d_backup_H30/')
a=json.load(open((R3D+'/M/t/line.json')));b=json.load(open(B+'site/t/line.json'));new=json.loads(json.dumps(b))
dec=lambda v:np.array(v).reshape(-1,2).cumsum(0)
for k in 'SN':
    A,B_=dec(a[k]),dec(b[k]);i=144800;print(k,'接點差',A[i]-B_[i],A[144000]-B_[144000]);C=np.vstack([B_[:i],A[i:]]);new[k]=np.diff(C,axis=0,prepend=0).ravel().tolist()
    n=(len(C)+249)//250+1;q=new['dc'][k];new['dc'][k]=q+[q[-1]]*(n-len(q))
for k in('H','L','NT','nb','nf','st'):new[k]=a[k]
for q,p in zip(new['st'],b['st']):assert q['n']==p['n'],(q,p);q.update(p)
new['br']=b['br']+[r[:4] for r in a['br'] if r[0]>580500]
new['mt']=b['mt']+[r for r in a['mt'] if r[0]>580500]
from t23 import Ar
new['tn']=a['tn'];new['brn']=a['brn']
new['rv']+=[[round(Ar(x),1),round(Ar(y),1)] for x,y in((582060,582260),(585625,585726),(593955,594690),(599925,600128))]
new['bw']+=[[round(Ar(a_),1),round(Ar(b_),1),l_,r_] for a_,b_,l_,r_ in BW23]
print(new['mt'][-6:],new['L'],b['L'],new['NT'])
json.dump(new,open((R3D+'/H/site/t/line.json'),'w'),ensure_ascii=False,separators=(',',':'))
for i in range(241):n=f'{i:02d}';shutil.copy(B+f'site/t/{n}.json',(R3D+'/H/site/t/'))
for i in range(241,257):shutil.copy(f'{R3D}/M/t/{i}.json',(R3D+'/H/site/t/'))
print([(s['n'],s['S'],s['N'],s['h']) for s in new['st'][-10:]])
shutil.copy((R3D+'/M/t/far3.json'),(R3D+'/H/site/t/far3.json'))
s=json.load(open(B+'ref/side.json'));d=new['L'][1]-b['L'][1]
for k in s:
    if k.split('|')[0].endswith('r'):s[k][0]=int(round(s[k][0]+d))
json.dump(s,open((R3D+'/H/ref/side.json'),'w'),ensure_ascii=False,separators=(',',':'));print('side 平移',d)
