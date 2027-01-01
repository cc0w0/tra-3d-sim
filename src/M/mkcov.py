"""合併立體場景的遮雨取樣。輸出每半公尺的左、中、右三格遮罩。"""
import json
import os
from pathlib import Path
R3D=Path(os.environ.get('R3D',Path(__file__).resolve().parents[1]))

def compress(rows):
    D={0:{},1:{}}
    for s,c,w,k in rows:
        left,right=c&1,c>>4&1
        m=left|((c>>2&1)|(left&right))<<1|right<<2
        if m:D[k][round(s*2)]=m
    out={}
    for k,n in ((0,'S'),(1,'N')):
        g=[]
        for s in sorted(D[k]):
            m=D[k][s]
            if g and s-g[-1][1]<=3 and g[-1][2]==m:g[-1][1]=s
            else:g.append([s,s,m])
        g=[q for q in g if q[1]-q[0]>=5]
        out[n]=[v for q in g for v in q]
        print(n,len(g),'段',sum(q[1]-q[0] for q in g)/2,'m；部分遮',sum(q[1]-q[0] for q in g if q[2]!=7)/2)
    return out

if __name__=='__main__':
    rows=[]
    for f in 'abcd':
        path=Path(f'/tmp/cv_{f}.json')
        if path.exists():rows.extend(json.loads(path.read_text()))
        else:print('缺',f)
    (R3D/'H/cov.json').write_text(json.dumps(compress(rows),separators=(',',':')))
