import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 多良站前後：斷面與樹（只改 130 塊；重跑前先還原備份）
import json,sys,os,random
os.chdir((R3D+'/M'));sys.path.insert(0,'.');sys.argv=['x']
import numpy as np,mtn
f=(R3D+'/H/site/t/130.json');bk=(R3D+'/M/130_before_dl.json')
if not os.path.exists(bk):open(bk,'w').write(open(f).read())
t=json.load(open(bk));m=t['mt'];rnd=random.Random(7);ox,oz=t['o'][:2]
def left(s):
    if s<312480:return None
    if s<312546:u=(s-312480)/66;return[None,14.5,10.5,7.2+u,3.6+u,.2+u*2.6,-.5,-.65]
    if s<312586:return[None,15,11,7.6,4.6,3,-.6,-.65]
    if s<312650:return[None,15.5,11.5,8.4,5.2,2.95,2.95,2.95,2.95]
    if s<312681:return[None,15.8,12.2,10.6,9.8,8.4,5.6,3.4,2.4]
    return None
def ap(s,Y):
    L=left(s);
    if L is None:return Y
    Y=list(Y)
    for i,v in enumerate(L):
        if v is not None:Y[i]=round(max(v,0 if i>4 else v),2) if s>=312586 else round(v,2)
    return Y
st=[]
for q in m['st']:
    a,b=q[0],q[1]
    if b<=312479.9 or a>=312679.7:st.append(q);continue
    cuts=[a]+[c for c in(312546,312586,312650) if a+.5<c<b-.5]+[b]
    for c,d in zip(cuts,cuts[1:]):
        g=lambda s:[q[5][i]+(q[6][i]-q[5][i])*((s-a)/(b-a or 1)) for i in range(len(q[5]))]
        st.append([round(c,2),round(d,2),q[2],q[3],q[4],ap(c+.01,g(c)),ap(d-.01,g(d))])
m['st']=st
OF=[3.1,4.6,4.9,7,10,14,19,25,32,40,52]
def Yat(s,o):
    for q in st:
        if q[0]<=s<=q[1]:
            f_=(s-q[0])/(q[1]-q[0] or 1);n=q[3]+(q[4]-q[3])*f_;O=[-OF[10-i] if i<11 else n+OF[i-11] for i in range(22)]
            for i in range(21):
                if O[i]<=o<=O[i+1]:
                    y=lambda i:q[5][i]+(q[6][i]-q[5][i])*f_
                    return y(i)+(y(i+1)-y(i))*(o-O[i])/(O[i+1]-O[i] or 1)
# 樹：換算 (s,o)
S=np.arange(312300,312900,1.);P0=np.array([mtn.P(float(s),0) for s in S])
def so(x,z):
    x+=ox;z+=oz;d=(P0[:,0]-x)**2+(P0[:,1]-z)**2;i=int(d.argmin())
    if d[i]>62**2:return None
    xx,zz,dx,dz=mtn.fr(float(S[i]));return float(S[i]),(x-xx)*-dz+(z-zz)*dx
T=[];n0=len(m['T']);rm=0
for q in m['T']:
    r=so(q[0],q[1])
    if r and 312448<r[0]<312686 and -51<r[1]<30:
        s,o=r
        if o<0:rm+=1;continue
        if s<312650:
            if rnd.random()<.55:rm+=1;continue
            q=q[:3]+[round(q[3]*.55,2)]+q[4:]
    T.append(q)
def ok(s,o):
    if 312556<s<312583:return o<-18.5
    if 312586<=s<312650:return o<-15.6 and not(312606<s<312642 and o>-23)
    if 312533<s<312556:return o<-28
    if s>=312650:return o<-6.5
    return o<-18 if s>312488 else o<-10.5
def add(s,o,k,sc):
    y=Yat(s,o)
    if y is None:return
    x,z=mtn.P(s,o);T.append([round(x-ox,1),round(z-oz,1),k,round(sc,2),round(y+1.05,1)])
for _ in range(900):
    s=rnd.uniform(312482,312684);o=-rnd.uniform(6.5,51)
    if ok(s,o):add(s,o,rnd.choice([4,0,1,4,2]),rnd.uniform(.5,.95))
for s in range(312662,312757,2):  # 右邊灌木比較高的一段
    for _ in range(2):add(s+rnd.random()*2,rnd.uniform(6,9),4,rnd.uniform(.5,.95))
m['T']=T
# 電桿：照影片位置，三支桁架
MP={312417:312436,312462:312481,312507:312510,312552:312550,312597:312593};sh=0
for c in t['cat']:
    r=so(c[0],c[1])
    if not r or abs(r[1])>1:continue
    for a,b in MP.items():
        if abs(r[0]-a)<3:
            x,z=mtn.P(float(b),0);_,_,dx,dz=mtn.fr(float(b));print(a,r[0],c[:5],'->',b,[round(x-ox,2),round(z-oz,2),round(-dz,4),round(dx,4)]);c[0],c[1]=round(x-ox,2),round(z-oz,2);c[2],c[3]=(round(-dz,4),round(dx,4));sh+=1
json.dump(t,open(f,'w'),ensure_ascii=False,separators=(',',':'));print('trees',n0,'->',len(T),'removed',rm,'masts',sh)
if not sh:
    for c in t['cat']:
        r=so(c[0],c[1])
        if r and 312380<r[0]<312680:print(r,c[2:])
# 沙灘加寬：影片量到海離軌道約 80～100 公尺，原本約 65～80
sm=lambda a,b,v:(lambda u:u*u*(3-2*u))(min(1,max(0,(v-a)/(b-a))))
S=np.arange(311990,313300,2.);P0=np.array([mtn.P(float(s),0) for s in S])
def so2(x,z,L):
    d=(P0[:,0]-x-ox)**2+(P0[:,1]-z-oz)**2;i=int(d.argmin())
    if d[i]>L*L or i in(0,len(S)-1):return None
    xx,zz,dx,dz=mtn.fr(float(S[i]));return float(S[i]),(x+ox-xx)*-dz+(z+oz-zz)*dx,dx,dz
D=lambda s,o:20*sm(312040,312220,s)*(1-sm(312780,313150,s))*sm(38,60,o)
x0,z0,nx,nz=m['g'];h0=list(m['h']);t0=m['t'];C=25;h1=list(h0);t1=list(t0);cn=0
import math
def H0(x,z):
    a=max(0,min(nx-1.001,(x-x0)/C));b=max(0,min(nz-1.001,(z-z0)/C));i,j=int(a),int(b);u,v=a-i,b-j
    return (h0[j*nx+i]*(1-u)+h0[j*nx+i+1]*u)*(1-v)+(h0[(j+1)*nx+i]*(1-u)+h0[(j+1)*nx+i+1]*u)*v
for j in range(nz):
    for i in range(nx):
        x,z=x0+i*C,z0+j*C;r=so2(x,z,260)
        if r and r[1]>38:
            d=D(r[0],r[1])
            if d>.5:h1[j*nx+i]=round(H0(x+r[3]*d,z-r[2]*d));cn+=1
        if i<nx-1 and j<nz-1 and t0[j*(nx-1)+i]!='.':
            x+=C/2;z+=C/2;r=so2(x,z,260)
            if r and r[1]>45:
                d=D(r[0],r[1])
                if d>.5:
                    a,b=int((x+r[3]*d-x0)/C),int((z-r[2]*d-z0)/C)
                    if 0<=a<nx-1 and 0<=b<nz-1:
                        c=t0[b*(nx-1)+a]
                        if c in 'spwv' and t0[j*(nx-1)+i] in 'spwv':t1[j*(nx-1)+i]=c
m['h']=h1;m['t']=''.join(t1) if isinstance(t0,str) else t1;q_=0
for f_ in m.get('sf',[]):
    for p in f_:
        r=so2(p[0],p[1],260)
        if r and r[1]>45:
            d=D(r[0],r[1]);p[0]=round(p[0]-r[3]*d,1);p[1]=round(p[1]+r[2]*d,1);q_+=1
json.dump(t,open(f,'w'),ensure_ascii=False,separators=(',',':'));print('beach nodes',cn,'foam pts',q_)
