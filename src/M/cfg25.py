# 第 23～25 批共用：從 gen25.py 產生的 b25cfg.json 切出其中一批。人工核對過的修正寫在各批的 bNNcfg.py，不要改產生檔
import json,os
J=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'b25cfg.json')))
def part(k):
    a,b=J['CUT'][k:k+2];m=lambda q:a<=(q[0]+q[1])/2<b;o={n:[tuple(q) for q in J[n] if m(q)] for n in('TUN','TUNN','BR','BRN','PF','X','RC')}
    o.update(START=a,RV=[tuple(q) for q in J['RIV'] if m(q)],L=[r for r in J['L'] if a<=r[0][0]<b],Y=[],W=[],BW=[],SIDE=[],AN=[],PX={k_:v for k_,v in J['PX'].items() if a<=J['ST'][k_]<b},STN=[n for n,s in sorted(J['ST'].items(),key=lambda r:r[1]) if a<=s<b],E1=b)
    return o
