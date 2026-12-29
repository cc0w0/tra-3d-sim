import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 平交道里程改用實際線形上的投影（原本是圖資原始長度，往北累積差到 24 m，路面跟柵欄、感測器桿、警鐘位置對不起來）
import json,numpy as np,glob
T=(R3D+'/H/site/t/');l=json.load(open(T+'line.json'));L={}
for k in'SN':
    a=np.array(l[k]).reshape(-1,2).cumsum(0)/50.;c=np.r_[0,np.hypot(*np.diff(a,axis=0).T).cumsum()]
    if 'dc' in l:D=np.array(l['dc'][k]);c=c+np.interp(np.arange(len(a))/250,np.arange(len(D)),D)
    L[k]=(a,c)
# 平交道位置本身：原本用「弧長」當「點序」，越往北偏越多（枋寮約 10 m、大富約 24 m），路面和兩邊的路接不起來 → 改用圖資平交道節點投影到正線
import sys;sys.path.insert(0,(R3D+'/M'));import route
ND=np.array([route.P(e['lon'],e['lat']) for e in json.load(open((R3D+'/M/all.json'))) if e['type']=='node' and (e.get('tags') or {}).get('railway')=='level_crossing'])
A_,C_=L['S'];TT={};mv=0;mmx=0
for f in glob.glob(T+'[0-9]*.json'):TT[int(f.split('/')[-1][:-5])]=json.load(open(f))
MVD=[]
for i,t in TT.items():
    # 217 次 06:18.5～06:20.1、臺鐵北迴線平交道表。這筆圖資只見路旁田地及號誌。
    if i==212:
        t['XG']=[g for g in t['XG'] if g['n']!='無名' or abs(g['s']-509282.3)>2]
    o=np.array(t['o'][:2])
    for g in list(t.get('XG',[])):
        p=np.array(g['p'])+o;d=np.hypot(*(ND-p).T);k=int(d.argmin())
        if not 3.<d[k]<32:continue
        e=np.hypot(*(A_-ND[k]).T);w=np.abs(C_-g['s'])<200;e[~w]=1e9;j=int(e.argmin());u=A_[j+1]-A_[j-1];u=u/np.hypot(*u);q=A_[j]+u*float((ND[k]-A_[j])@u);r=np.hypot(*(q-p))
        if r<2.5 or e[j]>16:continue
        g['p']=q;g.setdefault('s0',g['s']);g['s']=round(float(C_[j]+(ND[k]-A_[j])@u),1);t['XG'].remove(g);MVD.append((i,g));mv+=1;mmx=max(mmx,r)
for i,g in MVD:
    i2=min(max(int(g['s']//2400),0),max(TT)) if not TT[i]['s'][0]<=g['s']<TT[i]['s'][1] else i;t=TT[i2];g['p']=[round(float(v),2) for v in np.array(g['p'])-t['o'][:2]];t['XG'].append(g);t['XG'].sort(key=lambda z:z['s'])
    if i2!=i:print('換磚',i,i2,g['n'])
for i,t in TT.items():json.dump(t,open(T+f'{i:02d}.json','w'),ensure_ascii=False,separators=(',',':'))
print('平交道移位',mv,round(mmx,1))
n=0;mx=0
for f in glob.glob(T+'[0-9]*.json'):
    t=json.load(open(f));ch=0
    for g in t.get('XG',[]):
        p=np.array(g['p'])+np.array(t['o'][:2])
        for k,q in(('S','s'),('N','sn')):
            a,c=L[k];w=np.abs(c-g[q])<120;ii=np.where(w)[0]
            if not len(ii):continue
            e=np.hypot(*(a[ii]-p).T);j=int(ii[e.argmin()])
            if e.min()>25:print('?',f[-9:],g['n'],e.min());continue
            u=(a[j+1]-a[j-1]);v=c[j]+float((p-a[j])@u/np.hypot(*u))
            if q=='s':g.setdefault('s0',g['s'])
            if abs(v-g[q])>.3:mx=max(mx,abs(v-g[q]));g[q]=round(v,1);ch=1
    if ch:json.dump(t,open(f,'w'),ensure_ascii=False,separators=(',',':'));n+=1
print('改',n,'塊，最大',round(mx,1))
