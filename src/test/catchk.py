import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import json,numpy as np,glob
T=(R3D+'/H/site/t/');l=json.load(open(T+'line.json'));L={}
for k in'SN':
    a=np.array(l[k]).reshape(-1,2).cumsum(0)/50.;c=np.r_[0,np.hypot(*np.diff(a,axis=0).T).cumsum()];D=np.array(l['dc'][k]);c=c+np.interp(np.arange(len(a))/250,np.arange(len(D)),D);L[k]=(a,c)
A,C=L['S'];N=L['N'][0];st=l['st'];out=[];ls=-1e9;r0=None
from collections import defaultdict
def cut(X,P,d,r,um=60):
    u=(X-P)@d;v=(X-P)@r;j=np.nonzero((u[:-1]*u[1:]<=0)&(np.abs(u[:-1])<um)&(np.abs(v[:-1])<60))[0];return [float(v[i]+(v[i+1]-v[i])*(u[i]/(u[i]-u[i+1]+1e-12))) for i in j]
miss=[]
for i in range(l['NT']):
    t=json.load(open(T+f'{i:02d}.json'));o=np.array(t['o'][:2]);RR=[np.array(g['p'])+o for g in t['R']];m=(C>t['s'][0]-200)&(C<t['s'][1]+200);A_=A[m];C_=C[m]
    q=np.abs(N-A_.mean(0)).max(1)<2500;Nn=N[q]
    for r in t['cat']:
        P=np.array(r[:2])+o;d=np.array([r[3],-r[2]]);n=np.array(r[2:4]);s=C_[((A_-P)**2).sum(1).argmin()]
        have=[0.]+cut(Nn,P,d,n)+[x for X in RR for x in cut(X,P,d,n,1e3)]
        for g in r[5]:
            for x in g:
                if min(abs(x-h) for h in have)>.9:miss.append((round(float(s)),round(x,1),[round(h,1) for h in sorted(have)]))
nm=lambda s:min(st,key=lambda q:abs(q['s']-s))
g=defaultdict(list)
for m in miss:q=nm(m[0]);g[q['n'] if abs(q['s']-m[0])<1500 else 'mid%d'%(m[0]//1000)].append(m)
for k,v in g.items():print(k,len(v),v[:3])
