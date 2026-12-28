import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 新市：順行正線由 2A 改回中間的通過股（股2），2A＝順行停靠側線（股3），2B＝舊的待避股。
# 出處：維基百科 新市車站 月台配置（股2 順行通過無月台、股3 2A、股4 2B 不能辦理一般行車）；橫距照公開衛星圖量（132080–132835）
import sys,json,numpy as np
sys.path.insert(0,'/tmp');from scipy.interpolate import PchipInterpolator
B=(R3D+'/素材/r3d_backup_H34/site/t/');T=(R3D+'/H/site/t/')
l=json.load(open(B+'line.json'));t=json.load(open(B+'55.json'));O=np.array(t['o'][:2],float)
dec=lambda v:np.array(v).reshape(-1,2).cumsum(0)
arc=lambda a:np.r_[0,np.cumsum(np.hypot(*np.diff(a/50.,axis=0).T))]
S=dec(l['S'])/50.;C=arc(S*50)+np.interp(np.arange(len(S))/250,np.arange(len(l['dc']['S'])),l['dc']['S'])
C0=132450;m=(C>C0-1500)&(C<C0+1500);A=S[m];CA=C[m]
def smooth(v,k=15):
    w=np.hanning(k+2)[1:-1];w/=w.sum();return np.convolve(np.pad(v,k//2,mode='edge'),w,'valid')
gs=np.arange(C0-1400,C0+1400,2.);ax=np.stack([np.interp(gs,CA,A[:,i]) for i in(0,1)],1);tg=np.gradient(ax,axis=0);tg=np.stack([smooth(tg[:,i]) for i in(0,1)],1);tg/=np.hypot(*tg.T)[:,None];nn=np.stack([-tg[:,1],tg[:,0]],1)
def so(p):
    p=np.asarray(p,float);j=int(((ax-p)**2).sum(1).argmin());e=p-ax[j];return gs[j]+e@tg[j],e@nn[j]
def xy(s,o):return np.array([np.interp(s,gs,ax[:,i])+o*np.interp(s,gs,nn[:,i]) for i in(0,1)])
Ni=dec(l['N']);N=Ni/50.;cc=xy(C0,0);q=np.array([so(p) if np.hypot(*(p-cc))<1200 else (0,0) for p in N])
I=np.where((q[:,0]>132010)&(q[:,0]<132870))[0];s=q[I,0];o=q[I,1];k=np.argsort(s);old=lambda x:np.interp(x,s[k],o[k])
K=[(132020,None),(132060,None),(132100,4.1),(132140,3.95),(132200,3.85),(132250,3.5),(132300,3.5),(132340,3.55),(132440,3.65),(132540,3.7),(132610,3.7),(132660,3.55),(132740,3.4),(132780,None),(132820,None),(132860,None)]
ks=np.array([x[0] for x in K],float);ko=np.array([x[1] if x[1] is not None else old(x[0]) for x in K]);fs=np.arange(132020,132861,2.)
fo=smooth(PchipInterpolator(ks,ko)(fs),21);w=np.clip(np.minimum((fs-132050)/40,(132810-fs)/40),0,1);fo=fo*w+old(fs)*(1-w);new=lambda x:np.interp(x,fs,fo)
c0=arc(Ni);N2=Ni.copy()
for i,si in zip(I,s):
    if 132022<si<132858:N2[i]=np.round(xy(si,new(si))*50)
c1=arc(N2);dc=np.array(l['dc']['N'],float);j=np.minimum(np.arange(len(dc))*250,len(c0)-1);dc=dc+(c0-c1)[j]
l['N']=np.diff(N2,axis=0,prepend=0).ravel().astype(int).tolist();l['dc']['N']=[round(float(v),3) for v in dc];print('N 弧長差',round(float(c0[-1]-c1[-1]),2))
# 股3（2A）
A0,A1=132096.,132819.;K3=[(A0,new(A0)),(132106,new(132106)+.18),(132120,4.95),(132140,7.0),(132152,7.5),(132170,7.65),(132200,7.6),(132250,7.2),(132300,7.2),(132340,7.25),(132440,7.35),(132540,7.4),(132610,7.4),(132700,7.4),(132738,7.4),(132755,7.05),(132770,6.4),(132785,5.4),(132800,4.4),(132810,new(132810)+.2),(A1,new(A1))]
a3=np.array(K3,float);P3=PchipInterpolator(a3[:,0],a3[:,1]);xs=np.arange(A0,A1+.1,1.);v3=smooth(P3(xs),13);v3=np.maximum(v3,new(xs));v3[0]=new(A0);v3[-1]=new(A1);k3=lambda x:float(np.interp(x,xs,v3))
def ln(f,a,b,h=None,st=4.):
    n=int(round((b-a)/st));X=np.linspace(a,b,n+1);return dict(p=[[round(float(v),2) for v in xy(x,f(x))-O] for x in X],h=h,g=0,e=1)
R=t['R'];assert len(R)==6;old3=[so(np.array(p)+O) for p in R[3]['p']];r3=dict(R[3]);d0=k3(132274.2)-old3[-1][1];d1=k3(132687.4)-old3[0][1]
r3['p']=[[round(float(v),2) for v in xy(x,y+d0*max(0,1-(x-132274.2)/70)+d1*max(0,1-(132687.4-x)/50))-O] for x,y in old3];r3['wd']=1;R[3]=r3;R[4]=ln(k3,A0,A1)
# 月台邊：第二月台內側＝股3 中心＋1.55
en=lambda x:k3(x)+1.55
def fix(g,lo,hi):
    p=[so(np.array(v,float)+O) for v in g['p']];r=[];n=len(p)
    for a,b in zip(p,p[1:]+p[:1]):
        r.append(a)
        if max(a[1],b[1])<hi+(0) and abs(a[0]-b[0])>12:
            m_=int(abs(a[0]-b[0])//8);r+=[(a[0]+(b[0]-a[0])*i/m_,a[1]+(b[1]-a[1])*i/m_) for i in range(1,m_)]
    return r
pl=t['plat'][1];P=[so(np.array(v,float)+O) for v in pl['p']];xa,xb=min(p[0] for p in P),max(p[0] for p in P)
out=[p for p in P if p[1]>11];out=sorted(out,key=lambda p:p[0]);inn=np.linspace(xa,xb,40)
pl['p']=[[round(float(v),2) for v in xy(x,y)-O] for x,y in [(x,en(x)) for x in inn[::-1]]+out];print('月台寬',[(round(x),round(float(np.interp(x,[p[0] for p in out],[p[1] for p in out])-en(x)),1)) for x in(132335,132400,132500,132600,132630)])
strip=lambda a,b:[[round(float(v),2) for v in xy(x,en(x)+a)-O] for x in inn]+[[round(float(v),2) for v in xy(x,en(x)+b)-O] for x in inn[::-1]]
for Kk,ab in(('edge',(0,.22)),('tact',(.75,1.05))):
    c=[g for g in t[Kk] if 8<np.mean([so(np.array(p)+O)[1] for p in g['p']])<11.2];assert len(c)==1,(Kk,len(c));c[0]['p']=strip(*ab)
for c in t['can']:
    if l['st'][c['st']]['n']=='新市' and c['c'][20][4]>0:
        for r in c['c']:x,_=so(np.array(r[:2])+O);r[4]=round(en(x)+.65,2)
r3o=lambda x:np.interp(x,*zip(*sorted(so(np.array(p)+O) for p in r3['p'])))
for r in t['cat']:
    x,_=so(np.array(r[:2])+O)
    if 132085<x<132812:
        z=[0.,round(float(new(x)),2)]
        if A0<x<A1 and k3(x)-new(x)>1.2:z.append(round(k3(x),2))
        if 132290<x<132675:z.append(round(float(r3o(x)),2))
        r[5]=[[v for i,v in enumerate(z) if i==0 or v-z[i-1]>1.2]]
json.dump(l,open(T+'line.json','w'),ensure_ascii=False,separators=(',',':'));json.dump(t,open(T+'55.json','w'),ensure_ascii=False,separators=(',',':'))
print([(x,round(float(new(x)),2),round(k3(x),2),round(float(old(x)),2)) for x in range(132100,132821,40)])
sd=json.load(open((R3D+'/素材/r3d_backup_H34/ref/side.json')))
cn=arc(N2)+np.interp(np.arange(len(N2))/250,np.arange(len(dc)),dc);L=cn[-1];an=np.array([(so(N2[i]/50.)[0],L-cn[i]) for i in I]);an=an[np.argsort(an[:,1])]
Ta=np.ceil(np.interp(-(A1+8),-an[:,0],an[:,1])/4)*4;tt=np.arange(Ta,Ta+744,4.);vs=[]
for x in tt:
    s_=np.interp(x,an[:,1],an[:,0]);vs.append(-(k3(s_)-new(s_)) if A0<s_<A1 else 0)
v=smooth(np.array(vs),3);v[0]=v[-1]=0;print('舊',sd['Wr|新市'][0],len(sd['Wr|新市'][1]),'新',Ta,len(v),min(v),max(v),v[:4],v[-6:]);sd['Wr|新市']=[int(Ta),[int(round(x*100)) for x in v],'I',1]
json.dump(sd,open((R3D+'/H/ref/side.json'),'w'),ensure_ascii=False,separators=(',',':'))
# 道岔點：岔心照衛星圖
p=json.load(open((R3D+'/素材/r3d_backup_H34/ref/pts.json')));print([x for x in p['sw'] if 131900<x[0]<133000])
for x in p['sw']:
    if x[0]==132096.2:x[1]=round(float(new(A0)),2)
    if x[0]==132274.2:x[1]=round(k3(132274.2),2)
    if x[0]==132687.4:x[1]=round(k3(132687.4),2)
json.dump(p,open((R3D+'/H/ref/pts.json'),'w'),ensure_ascii=False,separators=(',',':'))
