import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 第 16 批：待避股橫移量（相對於各方向實際行駛的那一股）
import json,math,pickle,numpy as np
from shapely.geometry import LineString,Point
D=pickle.load(open((R3D+'/M/state.pkl'),'rb'));RL={r['i']:r['p'] for r in D['RL']};L=json.load(open((R3D+'/M/t/line.json')));P={}
for k in 'SN':
    a=np.array(L[k],float).reshape(-1,2).cumsum(0)/50;P[k]=(a,np.concatenate([[0],np.cumsum(np.hypot(*np.diff(a,axis=0).T))]))
NL=P['N'][1][-1];w=[0,4,[0,0]];SWf=lambda s:float(np.interp(s,[w[0]+i*w[1] for i in range(len(w[2]))],w[2],left=0,right=0))/100
a,c=P['S']
NOF=lambda s:np.interp(s,D['st5'],D['No'])
def fr(s):
    x,z=np.interp(s,c,a[:,0]),np.interp(s,c,a[:,1]);dx=np.interp(s+2,c,a[:,0])-np.interp(s-2,c,a[:,0]);dz=np.interp(s+2,c,a[:,1])-np.interp(s-2,c,a[:,1]);l=math.hypot(dx,dz);return x,z,dx/l,dz/l
LN=LineString(P['N'][0][-20000:]);n0=P['N'][1][-20000]
def track(ids,s0,s1):
    o=[]
    Ls=[LineString(RL[i]) for i in ids]
    for s in np.arange(s0,s1+.1,4.):
        x,z,dx,dz=fr(s);l=LineString([(x+dz*25,z-dx*25),(x-dz*25,z+dx*25)]);v=[]
        for g in Ls:
            q=g.intersection(l)
            for p in(q.geoms if hasattr(q,'geoms') else [q]):
                if p.geom_type=='Point':v.append((p.x-x)*-dz+(p.y-z)*dx)
        o.append(max(v,key=abs) if v else np.nan)
    return np.arange(s0,s1+.1,4.),np.array(o)
OUT={}
def mk(n,ids,s0,s1,pS,pN,pre=None,post=None):
    s,o=track(ids,s0,s1)
    if pre:o[s<pre[0]]=np.interp(s[s<pre[0]],[q[0] for q in pre[1]],[q[1] for q in pre[1]])
    if post:o[s>post[0]]=np.interp(s[s>post[0]],[q[0] for q in post[1]],[q[1] for q in post[1]])
    m=np.isnan(o);
    if m.any():
        i=np.where(~m)[0];print(n,'缺',s[m][:3],s[m][-3:],'有',s[i[0]],o[i[0]],s[i[-1]],o[i[-1]])
        o[m]=np.interp(s[m],s[~m],o[~m],left=np.nan,right=np.nan)
    D_=np.array([SWf(v) for v in s])
    if pS:
        v=np.where(np.isnan(o),0,o-D_);v[0]=v[-1]=0;kk=np.hanning(9)[1:-1];kk/=kk.sum();v=np.convolve(np.pad(v,3,'edge'),kk,'valid');OUT['Tf|'+n]=[int(round(s[0]/4)*4),[int(round(x*100)) for x in v],pS,1];print('Tf',n,round(np.abs(v).max(),2),round(float(np.abs(np.diff(v)).max()/4),3))
    if pN:
        # N 的 T：NL − N 弧長
        T=[];
        for q in s:x,z,_,_=fr(q);T.append(NL-(n0+LN.project(Point(x-0,z))))
        T=np.array(T)[::-1];v=-np.where(np.isnan(o),0,o-NOF(s))[::-1]   # 往南開：右側＝西
        # N 實際走左股（圖面 S 線）＝0
        T0=math.floor(T[0]/4)*4;t=np.arange(T0,T[-1]+4,4.);u=np.interp(t,T,v,left=0,right=0);u[0]=u[-1]=0;kk=np.hanning(9)[1:-1];kk/=kk.sum();u=np.convolve(np.pad(u,3,'edge'),kk,'valid');OUT['Tr|'+n]=[int(T0),[int(round(x*100)) for x in u],pN,1];print('Tr',n,T0,round(np.abs(u).max(),2),round(float(np.abs(np.diff(u)).max()/4),3))
Q=lambda a,b:(a//4*4,b//4*4)
mk('和仁',[-2303],*Q(531850,532650),'I',None)
mk('和仁',[-2308],*Q(531850,532620),None,'I')
mk('和平',[-2316],*Q(539480,540680),'I',None,pre=(539600,[(539503,0),(539533,-1.4),(539563,-3.4),(539593,-4.9)]),post=(540600,[(540603,-4.2),(540628,-2.4),(540658,0)]))
mk('和平',[-2324],*Q(539720,540590),None,'I')
mk('武塔',[-2337],*Q(556940,557500),'I',None)
mk('南澳',[-2339],*Q(560720,561380),'I',None,post=(561300,[(561278,-5.8),(561308,-3.4),(561329,-1.9),(561345,-.9),(561358,0)]))
mk('南澳',[-2342],*Q(560716,561330),None,'I')
mk('東澳',[-2346],*Q(568530,569310),'I',None)
mk('東澳',[-2350],*Q(568560,569290),None,'I')
mk('永樂',[-2351],*Q(574660,575340),'I',None)
mk('永樂',[-2355],*Q(574716,575336),None,'L')
S=json.load(open((R3D+'/H/ref/side.json')));S.update(OUT);json.dump(S,open((R3D+'/H/ref/side.json'),'w'),ensure_ascii=False,separators=(',',':'))
for k in OUT:print(k,OUT[k][0],OUT[k][1][::12])
