import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 縱貫線、屏東線彎道：地圖節點之間是折線，彎道曲率忽大忽小 → 求一個橫移量，讓曲率變化平順，兩股與旁邊的東西一起平移
import json,numpy as np,glob,sys
from scipy.sparse import diags,csc_matrix
from scipy.sparse.linalg import spsolve
from scipy.spatial import cKDTree
T=(R3D+'/H/site/t/');B=(R3D+'/素材/r3d_backup_H23/')
l=json.load(open(T+'line.json'))
assert not l.get('fair'),'已做過'
dec=lambda v:np.array(v).reshape(-1,2).cumsum(0);arc=lambda a:np.concatenate([[0],np.cumsum(np.hypot(*np.diff(a/50.,axis=0).T))])
S0=dec(l['S']);c=arc(S0);n1=int(np.searchsorted(c,250500));P=S0[:n1]/50.;s=c[:n1];n=n1
d=np.gradient(P,axis=0);d/=np.hypot(*d.T)[:,None];nn=np.c_[-d[:,1],d[:,0]]
x_,z_=P.T;h=np.unwrap(np.arctan2(np.diff(z_),np.diff(x_)));k0=np.diff(h)/4.   # 曲率（每 4 公尺）
D2=diags([1,-2,1],[0,1,2],shape=(n-2,n))/16.;D1=diags([-1,1],[0,1],shape=(n-3,n-2))/4.
A=(D1@D2).tocsc();b=-(np.diff(k0)/4.)
w=np.ones(n);
for q in l['st']:
    a_,b_=q['S'];w[(s>a_-20)&(s<b_+20)]=40
w[(s>175200)&(s<181500)]=1e5;w[(s>189850)&(s<191150)]=1e5;w[s<300]=1e5;w[s>249800]=1e5
Lk=float(sys.argv[1]) if len(sys.argv)>1 else 45.
W=diags(w);M=(W+Lk**6*(A.T@A)).tocsc();v=spsolve(M,Lk**6*(A.T@b))
k1=k0+D2@v
print('橫移 最大',round(np.abs(v).max(),2),'在',round(s[np.abs(v).argmax()]),'95%',round(np.percentile(np.abs(v),95),2),'曲率峰 前',[round(1/np.abs(k0[(s[1:-1]>a)&(s[1:-1]<b)]).max()) for a,b in((42300,42900),(48500,49300),(50400,51100),(51800,52100),(52900,53400))],'後',[round(1/np.abs(k1[(s[1:-1]>a)&(s[1:-1]<b)]).max()) for a,b in((42300,42900),(48500,49300),(50400,51100),(51800,52100),(52900,53400))])
if len(sys.argv)<3:sys.exit()
tr=cKDTree(P)
def wp(Q):
    Q=np.asarray(Q,float).reshape(-1,2);D,i=tr.query(Q);f=np.clip((140-D)/100,0,1);return Q+nn[i]*(v[i]*f)[:,None]
for k in 'SN':
    A_=dec(l[k]);e0=arc(A_)[-1];m=n1 if k=='S' else int(np.searchsorted(arc(A_),250400));A_[:m]=np.round(wp(A_[:m]/50.)*50).astype(int);print(k,'長度差',round(arc(A_)[-1]-e0,2));l[k]=np.diff(A_,axis=0,prepend=0).ravel().tolist()
l['fair']=1
b_=json.load(open((R3D+'/M/line_base.json')));l['dc']={}
for k in 'SN':   # 里程不變：每 1 公里存一次「原里程－新里程」，畫面程式照這個補回去
    e_=arc(dec(b_[k]))-arc(dec(l[k]));l['dc'][k]=[round(float(e_[min(j,len(e_)-1)]),3) for j in range(0,len(e_)+249,250)]
json.dump(l,open(T+'line.json','w'),ensure_ascii=False,separators=(',',':'))
al=json.load(open((R3D+'/H/ref/alt.json')))
for q in al.values():
    X=np.c_[np.cumsum(q['x']),np.cumsum(q['z'])]/50.;Y=np.round(wp(X)*50).astype(int);q['x']=np.diff(Y[:,0],prepend=0).tolist();q['z']=np.diff(Y[:,1],prepend=0).tolist()
json.dump(al,open((R3D+'/H/ref/alt.json'),'w'),ensure_ascii=False,separators=(',',':'))
ns=0
for i in range(0,105):
    f=T+f'{i:02d}.json' if __import__('os').path.exists(T+f'{i:02d}.json') else T+f'{i}.json';t=json.load(open(f));O=np.array(t['o'],float);bag=[];sp=[]
    def pts(L):   # [[x,z],…]
        for q in L:bag.append((q,0,1))
    def rows(L,o=0,m=1):
        for r in L:
            if r:
                for j in range(m):bag.append((r,o+2*j,o+2*j+1))
    for r in t.get('R',[]):pts(r['p'])
    for K in('road','B','SB','bridge','plat','tact','edge'):
        for r in t.get(K,[]):
            p=r['p']
            if p and isinstance(p[0][0],list):[pts(g) for g in p]
            else:pts(p)
    for K in('bal','ground','water','bed','urban'):
        for g in t.get(K,[]):[pts(r) for r in g]
    for K in('green','fence','bank'):
        for g in t.get(K,[]):
            if g and isinstance(g[0],list) and isinstance(g[0][0],list):[pts(r) for r in g]
            else:pts(g)
    rows(t.get('sec',[]));rows(t.get('pier',[]));rows(t.get('T',[]));rows(t.get('BU',[]));rows(t.get('car',[]));rows(t.get('cat',[]));rows(t.get('tw',[]));rows(t.get('scol',[]));rows(t.get('H',[]),0,4);rows(t.get('fields',[]),1)
    for q in t.get('can',[]):rows(q['c'])
    for q in t.get('XG',[]):bag.append((q['p'],0,1))
    if not bag:continue
    X=np.array([[r[a],r[b]] for r,a,b in bag],float);Y=wp(X+O)-O;m=np.abs(Y-X).max(1)>.004
    for j in np.where(m)[0]:r,a,b=bag[j];r[a],r[b]=round(float(Y[j,0]),2),round(float(Y[j,1]),2)
    ns+=int(m.sum());json.dump(t,open(f,'w'),ensure_ascii=False,separators=(',',':'))
print('移動點數',ns)
