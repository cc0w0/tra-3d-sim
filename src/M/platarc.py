import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 鼓山、民族、科工館、正義、鳳山月台：照軌道曲線重切月台面、導盲磚、邊線（原本是一段直線弦）
import json,sys
for a_ in sys.argv[1:]:
  f,N_=a_.split(':')
  for NM in N_.split(','):
    t=json.load(open(f));L=json.load(open((R3D+'/H/site/t/line.json')));cs=[c for c in t['can'] if L['st'][c['st']]['n']==NM];h=cs[0]['h']
    zs=[p[1] for c in cs for p in c['c']];lo,hi=min(zs)-15,max(zs)+15
    C_=[(p[0]+p[2]*(p[4]+p[5])/2,p[1]+p[3]*(p[4]+p[5])/2) for c in cs for p in c['c']];near=lambda x,z:min((x-u)**2+(z-v)**2 for u,v in C_)<14**2;kill=lambda e:abs(e['h']-h)<.6 and near(sum(p[0] for p in e['p'])/len(e['p']),sum(p[1] for p in e['p'])/len(e['p']))
    for k in('plat','tact','edge'):
        o=[e for e in t[k] if kill(e)];print(k,len(o));T=o[0] if o else {'h':h};t[k]=[e for e in t[k] if not kill(e)]
        for c in cs:
            a=[p for p in c['c'] if p[5]-p[4]>1.2];l=(a[len(a)//2][4]+a[len(a)//2][5])/2<0;s=1 if l else -1
            d0,d1={'plat':(-.04,None),'tact':(.92,1.24),'edge':(-.03,.09)}[k]
            E=lambda p:p[5] if l else p[4]
            Bk=lambda p:p[4] if l else p[5]
            q=lambda p,o:[round(p[0]+p[2]*o,2),round(p[1]+p[3]*o,2)]
            A=[q(p,E(p)-s*d0) for p in a];B=[q(p,Bk(p) if d1 is None else E(p)-s*d1) for p in a]
            t[k].append({**T,'h':h,'p':A+B[::-1]})
    json.dump(t,open(f,'w'),separators=(',',':'),ensure_ascii=False)
