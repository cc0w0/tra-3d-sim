import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 鳳山 1A／2B 側線：OSM 股道＋月台邊，加軌道、放寬隧道斷面
import json,sys
exec(open((R3D+'/M/dp.py')).read() if __import__('os').path.exists((R3D+'/M/dp.py')) else open((R3D+'/Y/dp.py')).read())
from scipy.ndimage import maximum_filter1d
t=json.load(open((R3D+'/M/fs81.json')));o=t['o'];print([(so((p['p'][0][0]+o[0],p['p'][0][1]+o[1])),len(p['p'])) for p in t['plat']],[(k,(v if k!='p' and k!='h' else len(v))) for r in t['R'] for k,v in r.items()],[so((r['p'][i][0]+o[0],r['p'][i][1]+o[1])) for r in t['R'] for i in(0,-1)])
sg=np.arange(195700,196560,2.0);NOs=np.interp(sg,np.arange(len(No))*2.0 if len(No)==len(S) else st5,No)
E1=[];E2=[]
for c in t['can']:
    for a in c['c']:
        s,_=so((a[0]+o[0],a[1]+o[1]))
        if 195990<s<196300 and a[5]-a[4]>0:
            (E1 if a[5]<0 else E2).append((s,-a[4] if a[5]<0 else a[5]))
E1.sort();E2.sort()
def sm(v,w):
    k=np.hanning(2*w+3)[1:-1];k/=k.sum();return np.convolve(np.pad(v,w,mode='edge'),k,'valid')
def track(E,osm,base):
    es=np.array([e[0] for e in E]);eo=np.array([e[1] for e in E]);os_=np.array([q[0] for q in osm]);oo=np.array([q[1] for q in osm])
    v=np.where((sg>=es[0])&(sg<=es[-1]),np.interp(sg,es,eo)+1.7,np.interp(sg,os_,oo));v=np.where((sg<os_[0])|(sg>os_[-1]),base,np.maximum(v,base));v=sm(v,14)
    m=(sg>=es[0]-6)&(sg<=es[-1]+6);ex=maximum_filter1d(np.interp(sg,es,eo)+1.7,5)
    for _ in range(40):v=np.where(m,np.maximum(v,ex),v);v=sm(v,5)
    print('離月台邊',round(float((v-np.interp(sg,es,eo))[m].min()),2));return v
o1=track(E1,[(195764,0),(195880,7.9),(195999,16.0),(196113,15.5),(196179,16.5),(196244,16.6),(196266,15.2),(196340,10.3),(196502,-.1)],np.zeros(len(sg)))
o2=track(E2,[(195762,6),(195880,14.3),(195996,22.4),(196133,24),(196239,25.5),(196340,18.6),(196502,4.8)],NOs)
rl=lambda ov,base,sgn:{'p':[[round(q[0]-o[0],2),round(q[1]-o[1],2)] for q,d in zip([off(s,sgn*v) for s,v in zip(sg,ov)][::3],(ov-base)[::3]) if d>1.0],'g':False,'e':1}
R=[rl(o1,0*o1,-1),rl(o2,NOs,1)]
for r in R:r['h']=[-12.5]*len(r['p'])
# 保留原本不在站內的軌道
def keep(r):
    a=[so((p[0]+o[0],p[1]+o[1])) for p in r['p']];return not any(195750<s<196520 for s,_ in a)
print('留',[keep(r) for r in t['R']]);t['R']=[r for r in t['R'] if keep(r)]+R
for i,c in enumerate(t['sec']):
    s=t['s'][0]+i*8
    if c and 195716<=s<=196544:
        c[4]=round(min(-2.7,-max(float(np.interp(s+k,sg,o1)) for k in(-8,-4,0,4,8))-2.45),2);c[5]=round(max(float(np.interp(s+k,sg,o2)) for k in(-8,-4,0,4,8))+2.45,2)
for c in t['cat']:
    s=so((c[0]+o[0],c[1]+o[1]))[0]
    if 195830<s<196440:
        c[5]=[[q for q in g if abs(q)<.7 or abs(q-float(np.interp(s,sg,NOs)))<.9] for g in c[5]]+[[round(-float(np.interp(s,sg,o1))-1.8,2)],[round(float(np.interp(s,sg,o2)),2)]]
t['k2']=[[int(s),round(-float(a),2),round(float(b),2)] for s,a,b in list(zip(sg,o1,o2))[140:310:5]]
json.dump(t,open((R3D+'/H/site/t/81.json'),'w'),separators=(',',':'),ensure_ascii=False);print(t['k2'])
