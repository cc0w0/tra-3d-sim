import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 地下站月台邊離軌道中心一律 1.58 m（原本有幾站差到 3 m 多）。用 /tmp/noff.json 的兩股間距
import json
R=json.load(open('/tmp/noff.json'));L=json.load(open((R3D+'/H/site/t/line.json')))
for k in(77,78,79,80,81):
    f=f'{R3D}/H/site/t/{k}.json';t=json.load(open(f))
    for c,q in zip(t['can'],R[str(k)]):
        if L['st'][c['st']]['n']=='內惟':continue
        for p,(S,d,n) in zip(c['c'],q):
            if d>5:continue
            best=min(((abs(p[j]-x),j,x) for j in(4,5) for x in(0,n)))
            e,j,x=best;sg=1 if j==4 else -1   # j==4：月台在右、邊在左
            if 1.66<e<4.3:p[j]=round(x+sg*1.63,2)
    json.dump(t,open(f,'w'),separators=(',',':'),ensure_ascii=False)
