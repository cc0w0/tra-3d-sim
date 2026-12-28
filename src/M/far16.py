import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys;sys.argv=['x']
exec(open('tile.py').read().split("WT=STRtree(WG)")[0])
import json
q=lambda a:[int(round(v*100)) for v in a]
def dl(arr):
    a=np.round(np.asarray(arr)*50).astype(int);d=np.diff(a,axis=0,prepend=0);return d.ravel().tolist()
# 路徑每 4m；座標 2cm
json.dump(dict(S=dl(S[::2]),N=dl(N[::2]),H=[round(float(v),2) for v in Hh],L=[SL,LN.length],TL=TL,NT=NT,
  st=[dict(n=a['n'],en=a['en'],s=round(a['s'],1),S=[round(v,1) for v in a['S']],N=[round(v,1) for v in a['N']],h=round(HS(a['s']),1)) for a in STN],
  nb=[round(LN.project(Point(off(min(SL,i*TL),Noff(min(SL,i*TL))))),1) for i in range(NT+1)],
  nf=dict(s0=189600,st=80,n=[round(LN.project(Point(LS.interpolate(s).x-0*1,LS.interpolate(s).y)),1) for s in np.arange(189600,SL,80.0)]),
  tun=[[round(float(s)) for s in st5[Hh<-6.3]][::1][0:0]]),open('t/line.json','w'),separators=(',',':'),ensure_ascii=False)
# 遠山
x0,x1=S[:,0].min()-16000,S[:,0].max()+17000;z0,z1=S[:,1].min()-9000,S[:,1].max()+9000;st=420
gx=np.arange(x0,x1,st);gz=np.arange(z0,z1,st);X,Z=np.meshgrid(gx,gz);E=DZ(X.ravel(),Z.ravel()).reshape(X.shape)
o=np.argsort(S[::100,1]);zz=S[::100,1][o];ss=np.arange(0,len(S),100)[o]*2.0
base=BE(np.minimum(np.interp(gz,zz,ss),258000));rel=E-base[:,None]-25;rel[rel<18]=0
from scipy.spatial import cKDTree
T_=cKDTree(S[::25]);d=T_.query(np.c_[X.ravel(),Z.ravel()])[0].reshape(X.shape);rel[d<1500]=0
print(rel.shape,(rel>0).sum(),rel.max())
json.dump(dict(x0=round(x0),z0=round(z0),st=st,nx=len(gx),nz=len(gz),h=np.round(rel).astype(int).ravel().tolist()),open('t/far.json','w'),separators=(',',':'))
e=lambda x,z:O2N(x,z);a,b,c=e(0,0),e(1000,0),e(0,1000);print('特區原點',a,b,c)
sp=json.load(open((R3D+'/geo.json')));u=dict(RW=sp['RW'],RP=sp['RP'],earth=sp['earth'],earth2=sp['earth2'],S=[q for q in sp['S'][900:2200:6]],o=[a[0],a[1]],rot=math.atan2(-(b[1]-a[1]),b[0]-a[0]))
json.dump(u,open('t/ref.json','w'),separators=(',',':'));print(u['rot'])
# nfix：接續舊分段里程對照
l=json.load(open('t/line.json'));f=l['nf'];d_=l['nb'][79]-f['n'][0];f['n']=[round(v+d_*max(0,1-i*80/2400),1) for i,v in enumerate(f['n'])];json.dump(l,open('t/line.json','w'),separators=(',',':'),ensure_ascii=False)

# 南迴山線資料
exec(open('mtn.py').read().split("if __name__")[0])
rr=lambda L:[[round(v,1) if isinstance(v,float) else v for v in r] for r in L]
def mg(L):   # 橋跟隧道不要重疊
    o=[]
    for a,b,*_ in L:
        for r in TUN0:
            if a<r[0]<b:b=r[0]
            if a<r[1]<b:a=r[1]
        if b-a>4:o.append([a,b])
    return o
l=json.load(open('t/line.json'));l['mt']=rr(TUN0);l['br']=rr(mg(BR));l['rib']=rr([[TUN[1][1]+1,TUN[1][1]+36],g('22:37.3','22:42.2')]);l['net']=rr([[*g('29:56.5','30:06.5'),V('30:00.6'),V('30:03.8'),V('29:57.5')]])[0]
l['rl']=rr([[A(261540),V('22:24'),3.4,'fen3'],[A(261560),V('22:24'),-3.6,'fen3'],[V('22:35'),V('22:47'),3.5,'fen3'],[V('22:55.8'),V('22:57.6'),3.5,'fen3'],[V('22:55.8'),V('22:57.6'),-3.5,'fen3'],[V('23:10.5'),V('23:31.5'),3.6,'fen3'],[V('23:36'),V('23:40.3'),-7,'wdf',1.7],[V('23:44'),V('23:49.3'),-5.6,'wdf',1.7],[V('26:56'),V('27:00.8'),3.5,'fen3'],[V('26:56'),V('27:00'),-6.6,'wdf',1.3],[V('27:03.2'),V('27:06.3'),5.2,'wdf'],[V('30:07'),V('30:09'),-4.2,'wdf'],[V('30:07'),V('30:09'),4.4,'wdf'],[V('31:01.8'),V('31:05.4'),-4.2,'wdf'],[V('31:01.8'),V('31:05.4'),4.2,'wdf'],[A(259738),A(259920),-3.6,'fen3']])
V2=lambda a,b:(V(a),V(b))
l['rl']+=rr([[*V2('35:25','35:26.6'),3.6,'wdf'],[*V2('35:39.5','35:44'),4.2,'wdf'],[*V2('38:47','38:52.5'),4.6,'fen3'],[*V2('39:04.5','39:07.5'),4.4,'fen3'],[*V2('40:19.4','40:21.4'),-3.4,'fen'],[*V2('40:19.4','40:21.4'),3.4,'wdf'],[*V2('40:40','40:50'),2.9,'wdf'],[*V2('40:40','40:50'),-3.4,'wdf'],[*V2('41:11.6','41:15.4'),-3.8,'wdf'],[*V2('42:53','43:04.8'),3.4,'wdf'],[*V2('43:15.7','43:21.6'),3.,'wdf'],[*V2('43:15.7','43:21.6'),-4.2,'wdf'],[*V2('49:51.3','49:55.5'),2.9,'fen3',.9],[*V2('50:08','50:12.7'),2.9,'fen3',.9],[*V2('48:52.6','48:55.4'),-7.2,'fen3'],[*V2('48:52.6','48:55.4'),6.4,'fen3']])
_nA=lambda v:LN.project(Point(P(v,NO(v))))
l['tn']=rr([[*r[:5],r[5] if len(r)>5 else {},_nA(r[0]),_nA(r[1])] for r in TUNN]);l['brn']=rr([[a_,b_,_nA(a_),_nA(b_)] for a_,b_,_ in BRN])   # 分線段右股的隧道、橋（後兩個是右股里程）
l['bw']=rr([[A(322722),A(323321),-3,8.6],[A(306705),A(306969.5),-10.4,7.9],[A(307299),A(307328),-8.3,5.6],[A(295085),A(295121.7),-7,5.4],[A(315010),A(315028),-3,4]]);l['sb']=rr(SEAB);l['rv']=rr([[A(322722),A(323321)],[A(326886),A(327239)],[A(336106),A(336517)],[A(341743),A(342190)],[A(294600),A(295095)],[A(306700),A(306960)],[A(314465),A(315000)]]);l['lat']=rr([[a,b,-4.86,h] for a,b,sd,h,k in W if k==2])
l['cb']=rr([[*V2(a,b),2.6,.5] for a,b in(('46:18.2','46:33'),('46:44.8','46:58.8'),('47:20.1','47:22.9'),('47:35.1','47:39.6'),('51:55.8','52:05.3'))])
l['pf']=rr([[A(309797.5),A(309965),1],[V('51:47.2'),A(312441),1]])
json.dump(l,open('t/line.json','w'),separators=(',',':'),ensure_ascii=False)
# 金崙大橋
import el
r_=next(r for r in D['RDS'] if r['i']==339541992);p_=LineString(r_['p']);p_=p_ if fr(1) and p_.coords[0][1]>p_.coords[-1][1] else LineString(list(p_.coords)[::-1])
m_=int(p_.length//8);P2=[p_.interpolate(8*k) for k in range(m_+1)]
s2=[];o2=[]
for q in P2:
    d,i=tr.query([q.x,q.y]);x,z,dx,dz=fr(float(sc[i]));s2.append(float(sc[i]));o2.append((q.x-x)*-dz+(q.y-z)*dx)
print('金崙大橋',m_*8,[(round(a),round(b)) for a,b in zip(s2,o2)][::12])
l=json.load(open('t/line.json'));l['jb']=dict(k=10,p=[[round(q.x,1),round(q.y,1)] for q in P2],y=[round(float(np.interp(a,[314400,314800,315150,315500,315720],[9,15,21,24,24.5])),2) for a in s2]);json.dump(l,open('t/line.json','w'),separators=(',',':'),ensure_ascii=False)
