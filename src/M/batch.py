import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 第 22 批起：每批一個 bNNcfg.py，這裡收集起來給 line／mtn／mt2／merge／… 用
import importlib,json,os
NEW=[importlib.import_module(m) for m in('b24cfg','b25cfg','b26cfg','b27cfg')]
cat=lambda k:[q for b in NEW for q in getattr(b,k,[])]
def rp():
    import numpy as np;o=[]
    for b in NEW:
        ss=np.arange(b.RP[0][0],b.RP[-1][0]+1,50.);r=np.interp(ss,*zip(*b.RP));k=np.hanning(13)[1:-1];k/=k.sum();r=np.convolve(np.pad(r,5,'edge'),k,'valid');o+=[[int(s),round(float(v),1)] for s,v in zip(ss,r) if (s-ss[0])%150==0];g=np.diff(r)/50*1000;print(b.ID,'最大坡度',round(float(abs(g).max()),1),'‰ 在',ss[int(abs(g).argmax())])
        json.dump([[int(s),round(float(v),1)] for s,v in zip(ss,r) if (s-ss[0])%150==0],open(f'{R3D}/M/rp{b.ID}.json','w'))
if __name__=='__main__':rp()
