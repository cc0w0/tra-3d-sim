import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 高雄站喉部：正線改成平順直進，1A／2B 從正線分出去（兩邊股道、月台一起平移，彼此間距不變）
import json,numpy as np
B=(R3D+'/素材/r3d_backup_H23/');T=(R3D+'/H/site/t/')
l=json.load(open(T+'line.json'));l0=json.load(open(B+'site/t/line.json'))
def dec(v):a=np.array(v).reshape(-1,2).cumsum(0);return a
arc=lambda a:np.concatenate([[0],np.cumsum(np.hypot(*np.diff(a/50.,axis=0).T))])
S0=dec(l0['S']);c=arc(S0);f=lambda s:np.array([np.interp(s,c,S0[:,0]/50),np.interp(s,c,S0[:,1]/50)])
p0,p1=f(190000),f(190170);d=(p1-p0)/np.hypot(*(p1-p0));n=np.array([-d[1],d[0]])
m=(c>189900)&(c<191100);q=S0[m]/50-p0;u=q@d;v=q@n
U0,U1=160.,880.;V0,V1=np.interp([U0,U1],u,v);E=100.;k=(V1-V0)/(U1-U0-E)
def tg(x):
    x=np.asarray(x,float)-U0;L=U1-U0;y=np.where(x<=0,0,np.where(x<E,k*x*x/2/E,np.where(x<L-E,k*(x-E/2),(V1-V0)-k*np.maximum(L-x,0)**2/2/E)));return V0+np.where(x>=L,V1-V0,y)
D=lambda x:np.where((x>U0)&(x<U1),tg(x)-np.interp(x,u,v),0)
g=np.arange(U0-40,U1+41,2.);w=D(g);kk=np.hanning(23)[1:-1];kk/=kk.sum();w=np.convolve(np.pad(w,10),kk,'valid');w[0]=w[-1]=0
DL=lambda x:np.interp(x,g,w,left=0,right=0);print('最大平移',round(float(np.abs(w).max()),1))
def wp(P):   # 絕對座標
    P=np.asarray(P,float);r=P-p0;x=r@d;y=r@n;s=np.where(np.abs(y)<90,DL(x),0);return P+s[...,None]*n
def slope(x):return (DL(x+3)-DL(x-3))/6
for key in 'SN':
    A=dec(l[key]);a=A/50.;o=arc(A)[-1];r=a-p0;i=np.where((np.abs(r@n)<90)&(r@d>U0-45)&(r@d<U1+45))[0]
    if l.get('khw'):break
    A[i]=np.round(wp(a[i])*50).astype(int);e=arc(A)[-1]-o;l[key]=np.diff(A,axis=0,prepend=0).ravel().tolist();print(key,len(i),'長度差',round(float(e),2));l['_'+key]=e
l.pop('_S',0);l.pop('_N',0);l['khw']=1;json.dump(l,open(T+'line.json','w'),ensure_ascii=False,separators=(',',':'))
t=json.load(open(B+'site/t/79.json'));O=np.array(t['o'],float)
lp=lambda P,r=2:[[round(float(x),r),round(float(y),r)] for x,y in wp(np.array(P,float)+O)-O]
for r in t['R']:r['p']=lp(r['p'])
for K in('plat','tact','edge'):
    for r in t[K]:
        if r.get('h',0)<-5:r['p']=lp(r['p'])
def row(r):
    P=np.array(r[:2],float)+O;x=(P-p0)@d;s=float(slope(x));q=wp(P[None])[0]-O;X,Z=r[2],r[3];return round(float(q[0]),2),round(float(q[1]),2),s
for K in t['can']:
    if K.get('h',0)<-5:
        for r in K['c']:x,z,s=row(r);dx,dz=r[2]-r[3]*s,r[3]+r[2]*s;h=np.hypot(dx,dz);r[:4]=[x,z,round(float(dx/h),4),round(float(dz/h),4)]
for r in t['cat']:
    if r[4]<-5:x,z,s=row(r);dx,dz=r[2]-r[3]*s,r[3]+r[2]*s;h=np.hypot(dx,dz);r[:4]=[x,z,round(float(dx/h),4),round(float(dz/h),4)]
for r in t['sec']:
    if r and r[6]<-5:x,z,s=row(r);dx,dz=r[2]-r[3]*s,r[3]+r[2]*s;h=np.hypot(dx,dz);r[:4]=[x,z,round(float(dx/h),4),round(float(dz/h),4)]
json.dump(t,open(T+'79.json','w'),ensure_ascii=False,separators=(',',':'))
al=json.load(open(B+'ref/alt.json'))
for k_ in('kh1a','kh2b'):
    P=np.c_[np.cumsum(np.array(al[k_]['x'])),np.cumsum(np.array(al[k_]['z']))]/50.;Q=np.round(wp(P)*50).astype(int);al[k_]['x']=np.diff(Q[:,0],prepend=0).tolist();al[k_]['z']=np.diff(Q[:,1],prepend=0).tolist()
json.dump(al,open((R3D+'/H/ref/alt.json'),'w'),ensure_ascii=False,separators=(',',':'))
