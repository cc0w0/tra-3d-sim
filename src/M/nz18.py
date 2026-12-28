import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 楠梓：順行正線由 2B（股4）改回 2A（股3）。股道位置照公開衛星圖量（176430–177110），原正線路徑變成股4側線
import json,numpy as np
B=(R3D+'/素材/r3d_backup_H26/site/t/');T=(R3D+'/H/site/t/')
l=json.load(open(B+'line.json'));t=json.load(open(B+'73.json'));O=np.array(t['o'][:2],float)
dec=lambda v:np.array(v).reshape(-1,2).cumsum(0)
arc=lambda a:np.r_[0,np.cumsum(np.hypot(*np.diff(a/50.,axis=0).T))]
S=dec(l['S'])/50.;C=arc(S*50)+np.interp(np.arange(len(S))/250,np.arange(len(l['dc']['S'])),l['dc']['S'])
m=(C>175000)&(C<178000);A=S[m];CA=C[m]
def smooth(v,k=15):
    w=np.hanning(k+2)[1:-1];w/=w.sum();return np.convolve(np.pad(v,k//2,mode='edge'),w,'valid')
gs=np.arange(175100,177900,2.);ax=np.stack([np.interp(gs,CA,A[:,i]) for i in(0,1)],1);tg=np.gradient(ax,axis=0);tg=np.stack([smooth(tg[:,i]) for i in(0,1)],1);tg/=np.hypot(*tg.T)[:,None];nn=np.stack([-tg[:,1],tg[:,0]],1)
def so(p):
    p=np.asarray(p,float);j=int(((ax-p)**2).sum(1).argmin());e=p-ax[j];return gs[j]+e@tg[j],e@nn[j]
def xy(s,o):
    return np.array([np.interp(s,gs,ax[:,i])+o*np.interp(s,gs,nn[:,i]) for i in(0,1)])
Ni=dec(l['N']);N=Ni/50.;q=np.array([so(p) if np.hypot(*(p-xy(176800,0)))<900 else (0,0) for p in N])
I=np.where((q[:,0]>176400)&(q[:,0]<177120))[0];s=q[I,0];o=q[I,1];k=np.argsort(s)
old=lambda x:np.interp(x,s[k],o[k])
K=[(176400,None),(176440,None),(176480,None),(176505,5.45),(176540,5.45),(176565,5.8),(176580,6.2),(176600,6.85),(176625,7.45),(176650,7.6),(176675,7.35),(176700,6.95),(176730,6.6),(176765,6.4),(176800,6.35),(176830,6.45),(176860,6.8),(176885,7.15),(176910,7.45),(176950,7.65),(177000,7.75),(177030,None),(177060,None),(177120,None)]
ks=np.array([x[0] for x in K],float);ko=np.array([x[1] if x[1] is not None else old(x[0]) for x in K])
fs=np.arange(176400,177121,2.);from scipy.interpolate import PchipInterpolator
fo=smooth(PchipInterpolator(ks,ko)(fs),21);w=np.clip(np.minimum((fs-176420)/40,(177100-fs)/40),0,1);fo=fo*w+old(fs)*(1-w)
new=lambda x:np.interp(x,fs,fo)
c0=arc(Ni);N2=Ni.copy()
for i,si in zip(I,s):N2[i]=np.round(xy(si,new(si))*50)
c1=arc(N2);dc=np.array(l['dc']['N'],float);j=np.minimum(np.arange(len(dc))*250,len(c0)-1);dc=dc+(c0-c1)[j]
l['N']=np.diff(N2,axis=0,prepend=0).ravel().astype(int).tolist();l['dc']['N']=[round(float(v),3) for v in dc];print('N 弧長差',round(float(c0[-1]-c1[-1]),2),'對 73 塊以後位置誤差已用 dc 補')
# 月台內側（2A 邊）：離股3中心 1.55
pl=min((g for g in t['plat']),key=lambda g:abs(np.mean([so(np.array(p)+O)[1] for p in g['p']])-11));P=np.array([so(np.array(p)+O) for p in pl['p']]);inn=P[P[:,1]<11];inn=inn[np.argsort(inn[:,0])]
_a,_b=xy(*inn[0]),xy(*inn[-1]);inn=np.array([so(_a+(_b-_a)*u) for u in np.linspace(0,1,60)]);eo=lambda x:np.interp(x,inn[:,0],inn[:,1]);en=lambda x:new(x)+1.55
print('月台內緣 舊',inn.round(1).tolist())
def remap(g,lo,hi):
    r=[];p=[np.array(v,float)+O for v in g['p']];n=len(p)
    for a,b in zip(p,p[1:]+p[:1]):
        sa,sb=so(a),so(b);r.append(sa)
        if max(sa[1]-eo(sa[0]),sb[1]-eo(sb[0]))<hi and abs(sa[0]-sb[0])>12:
            m_=int(abs(sa[0]-sb[0])//8);r+=[so(a+(b-a)*i/m_) for i in range(1,m_)]
    return[[round(float(v),2) for v in xy(x,y+(en(x)-eo(x) if y-eo(x)<hi else 0))-O] for x,y in r]
pl['p']=remap(pl,0,3)
for Kk in('edge','tact'):
    for g in t[Kk]:
        d=[so(np.array(p)+O) for p in g['p']];dd=np.array([y-eo(x) for x,y in d])
        if (dd>-1.).all() and (dd<2.5).all():g['p']=remap(g,0,3);print(Kk,'移')
for c in t['can']:
    if l['st'][c['st']]['n']=='楠梓' and c['c'][20][4]>0:
        for r in c['c']:x,_=so(np.array(r[:2])+O);r[4]=round(float(r[4]+en(x)-eo(x)),2)
# 側線
def ln(f,a,b,h=0.,st=4.):
    xs=np.arange(a,b+.1,st);return dict(p=[[round(float(v),2) for v in xy(x,f(x))-O] for x in xs],h=h,g=0,e=1)
sm=lambda u:u*u*(3-2*u)
def k4(x):  # 北端岔心照衛星圖約 176520、南端岔心 177020.7（OSM）
    if x>176968:return float(np.interp(x,[176968,177020.7],[old(176968),new(177020.7)]))
    u=np.clip((x-176508)/26,0,1);w=sm(u);return new(x)*(1-w)+old(x)*w
R=t['R'];i7=7;R[i7]=ln(k4,176506,177020.7,st=3.899);R[i7]['k4']=1
def k2n(x):  # 順行正線→股2（北端渡線）
    return float(np.interp(x,[176551,176567,176590,176606],[new(176551),3.75,3.8,4.1]))
R[6]=ln(k2n,176551,176606,st=2.75)
def k2s(x):return float(np.interp(x,[177044,177080],[new(177044),3.15]))
R[8]=ln(k2s,177044,177080)
# 電車線門型架位置
for r in t['cat']:
    x,_=so(np.array(r[:2])+O)
    if 176450<x<177100:
        g=sorted(v for u in r[5] for v in u);z=[0.];nw=float(new(x));ol=float(old(x))
        add=[nw]
        if 176515<x<177018:add.append(float(k4(x)))
        for v in g:
            if v<.5:continue
            if abs(v-ol)<.9 or 4.6<v<8.7 and 176600<x<177060:continue
            add.append(v)
        z=[0.]
        for v in sorted(add):
            if v-z[-1]>1.2:z.append(round(float(v),2))
        r[5]=[z] if 1 else r[5]
json.dump(l,open(T+'line.json','w'),ensure_ascii=False,separators=(',',':'));json.dump(t,open(T+'73.json','w'),ensure_ascii=False,separators=(',',':'))
print([(x,round(float(new(x)),2),round(float(old(x)),2)) for x in range(176440,177100,40)])
# 待避股：Wf 股2、Wr 股4（正＝行進方向右側）
sd=json.load(open((R3D+'/H/ref/side.json')));T0=176540;ts=np.arange(T0,177125,4.)
f2=lambda x:float(np.interp(x,[176553,176557,176580,176604,176640,176680,176740,176790,176830,176890,176950,177000,177060,177080,177104,177108],[0,.05,2.1,4.05,4.05,3.3,2.95,2.7,2.85,3.3,3.95,4.0,3.5,3.1,.1,0]))
v=smooth(np.array([f2(x) for x in ts]),5);v[0]=v[-1]=0;sd['Wf|楠梓']=[T0,[int(round(x*100)) for x in v],'I',1]
cn=arc(N2)+np.interp(np.arange(len(N2))/250,np.arange(len(dc)),dc);L=cn[-1]
an=np.array([(so(N2[i]/50.)[0],L-cn[i]) for i in I]);an=an[np.argsort(an[:,1])]
Ta=np.ceil(np.interp(-177030,-an[:,0],an[:,1])/4)*4;tt=np.arange(Ta,Ta+560,4.);vs=[]
for x in tt:
    s_=np.interp(x,an[:,1],an[:,0]);vs.append(-(k4(s_)-new(s_)) if 176500<s_<177036 else 0)
v=smooth(np.array(vs),5);v[0]=v[-1]=0;sd['Wr|楠梓']=[int(Ta),[int(round(x*100)) for x in v],'I',1];print('Wr T0',Ta,'最大',min(sd['Wr|楠梓'][1]),max(sd['Wr|楠梓'][1]))
json.dump(sd,open((R3D+'/H/ref/side.json'),'w'),ensure_ascii=False,separators=(',',':'))
