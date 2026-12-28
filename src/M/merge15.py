import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import json,shutil,os
a=json.load(open((R3D+'/M/t/line.json')));b=json.load(open((R3D+'/素材/r3d_backup_H21/site/t/line.json')));new=json.loads(json.dumps(b))
for k in('S','N','H','L','NT','st','nb','nf'):new[k]=a[k]
for k in('mt','br','rib','rl','bw','sb','rv','lat','cb','pf'):new[k]=b[k]+[r[:4] if k=='br' else r for r in a[k] if r[0]>351000 or (k=='br' and r[1]>351000)]
for q,p in zip(new['st'],b['st']):assert q['n']==p['n'];q.update(p)
new['rv']+=[[360600,361200],[366300,366820],[373940,374090],[374415,374520],[387400,388110]]
json.dump(new,open((R3D+'/H/site/t/line.json'),'w'),ensure_ascii=False,separators=(',',':'))
for i in range(145,165):shutil.copy(f'{R3D}/M/t/{i}.json',(R3D+'/H/site/t/'))
print(new['L'],new['NT'],[(s['n'],s['S'],s['N']) for s in new['st'][-9:]])

f=(R3D+'/H/site/t/153.json');t=json.load(open(f));t['mt']['ov']=[o for o in t['mt']['ov'] if abs(o['s']-369413)>30];json.dump(t,open(f,'w'),ensure_ascii=False,separators=(',',':'))
shutil.copy((R3D+'/M/t/far3.json'),(R3D+'/H/site/t/far3.json'))
# side.json：順行（r）的座標從線路北端量起，線變長要平移
s=json.load(open((R3D+'/素材/r3d_backup_H21/ref/side.json')));d=new['L'][1]-b['L'][1]
for k in s:
    if k.split('|')[0].endswith('r'):s[k][0]=int(round((s[k][0]+d)/1))
json.dump(s,open((R3D+'/H/ref/side.json'),'w'),ensure_ascii=False,separators=(',',':'));print('side 平移',d)
# 大同農場平交道：斜交約 17 度，tile.py 會略過，手動補
p=(R3D+'/H/site/t/162.json');d=json.load(open(p))
if not any(abs(g['s']-388808)<5 for g in d['XG']):
    d['XG'].insert(0,dict(n='大同農場平交道',p=[-1128.78,268.63],d=[.9988,-.0497],w=8,t=[0.0],s=388808.0,sn=388803.4));json.dump(d,open(p,'w'),ensure_ascii=False,separators=(',',':'))
