import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import json,numpy as np,math,route
from shapely.geometry import LineString
INV=route.pyproj.Transformer.from_crs(3826,4326,always_xy=True)
_ld=lambda f:(lambda z:{k:z[k] for k in z.files})(np.load(f));Z14=_ld('dem14.npz');Z12=_ld('dem12b.npz')
Z14C=_ld('dem14d.npz');Z14C['a']=np.clip(Z14C['a'],-5,4000);Z12C=_ld('dem12c.npz')
Z14E=_ld('dem14e.npz');Z14E['a']=np.clip(Z14E['a'],-5,4000);Z12D=_ld('dem12d.npz')   # 第 17 批
Z14F=_ld('dem14f.npz');Z14F['a']=np.clip(Z14F['a'],-5,4000);Z12E=_ld('dem12e.npz')   # 第 18 批（大富→志學）
Z14G=_ld('dem14g.npz');Z14G['a']=np.clip(Z14G['a'],-5,4000);Z12F=_ld('dem12f.npz')   # 第 19 批（志學→崇德）
Z14H=_ld('dem14h.npz');Z14H['a']=np.clip(Z14H['a'],-5,4000);Z12G=_ld('dem12g.npz')   # 第 20 批（崇德→蘇澳新）
Z14I=_ld('dem14i.npz');Z14I['a']=np.clip(Z14I['a'],-5,4000);Z12H=_ld('dem12h.npz')   # 第 21 批（蘇澳新→頭城）
Z14J=_ld('dem14j.npz');Z14J['a']=np.clip(Z14J['a'],-5,4000);Z12I=_ld('dem12i.npz')   # 第 22 批（頭城→貢寮）
Z14K=_ld('dem14k.npz');Z14K['a']=np.clip(Z14K['a'],-5,4000)   # 第 23～25 批（臺北、板橋、樹林）
def smp(Z,x,z):
    x=np.atleast_1d(np.asarray(x,float));z=np.atleast_1d(np.asarray(z,float))
    if Z is Z14 or Z is Z12:
        o=smp0(Z,x,z);C=Z14C if Z is Z14 else Z12C;m=(z<54500)&(x>57000 if Z is Z14 else x>30000)
        if m.any():o[m]=smp0(C,x[m],z[m])
        m=(z<1500)&(x>57000)
        if m.any():o[m]=smp0(Z14E if Z is Z14 else Z12D,x[m],z[m])
        m=(z<-31500)&(x>57000)
        if m.any():o[m]=smp0(Z14F if Z is Z14 else Z12E,x[m],z[m])
        m=(z<-67000)&(x>57000)
        if m.any():o[m]=smp0(Z14G if Z is Z14 else Z12F,x[m],z[m])
        m=(z<-103000)&(x>57000)
        if m.any():o[m]=smp0(Z14H if Z is Z14 else Z12G,x[m],z[m])
        m=(z<-139000)&(x>57000)
        if m.any():o[m]=smp0(Z14I if Z is Z14 else Z12H,x[m],z[m])
        m=(z<-171000)&(x>57000)
        if m.any():o[m]=smp0(Z14J if Z is Z14 else Z12I,x[m],z[m])
        m=(z<-171000)&(x>57000)&(x<122500)
        if Z is Z14 and m.any():o[m]=smp0(Z14K,x[m],z[m])
        return o
    return smp0(Z,x,z)
def smp0(Z,x,z):
    lo,la=INV.transform(np.asarray(x,float)+190000.0,2580000.0-np.asarray(z,float));n=int(Z['n']);A=Z['a'];u=((lo+180)/360*n-int(Z['x0']))*256-.5;v=((1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n-int(Z['y0']))*256-.5
    u=np.clip(u,0,A.shape[1]-2.01);v=np.clip(v,0,A.shape[0]-2.01);a=u.astype(int);b=v.astype(int);f=u-a;g=v-b
    # 南迴沿海有極低的無效像元。海面與海床另由 mt2.py 產生。
    if Z is Z14:
        from coast29 import land_sample
        return land_sample(A,u,v)
    return (A[b,a]*(1-f)+A[b,a+1]*f)*(1-g)+(A[b+1,a]*(1-f)+A[b+1,a+1]*f)*g

def sea():
    import contourpy
    from shapely.geometry import Polygon
    from shapely.ops import unary_union
    xs=np.arange(12000,26001,30.);zs=np.arange(100000,121001,30.);X,Z=np.meshgrid(xs,zs);E=smp(Z14,X.ravel(),Z.ravel()).reshape(X.shape)
    E=np.clip(E,-3,50);f,o=contourpy.contour_generator(xs,zs,E,fill_type='OuterOffset').filled(-9,.35);P=[]
    for p,q in zip(f,o):
        r=[p[a:b] for a,b in zip(q,q[1:])];g=Polygon(r[0],[h for h in r[1:] if Polygon(h).area>9000]).buffer(0).simplify(4)
        if g.area>2e6:P.append(g)
    print('海',[round(p.area/1e6,2) for p in P]);return P
RP=[(245000,None),(253400,13),(255000,13.2),(257000,11.6),(258500,11.5),(259700,14.3),(261300,15.2),(265050,64),(265460,65),(272000,132.5),(272480,133),(275060,169),(275420,170.5),(277200,175),(283500,149),(284300,145),(289850,92),(290800,85),(291745,74),(292060,68),(292310,66.5),(293200,60),(294200,50),(295150,30.5),(295650,29.5),(296900,27),(297600,24),(298000,24),(301457,28),(302393,36),(302900,38.5),(303400,41),(304500,40.5),(305173,37),(306597,21),(306750,19.5),(307400,19.5),(308643,33),(309400,37),(309900,33),(310050,32),(311885,34),(312500,38),(312900,38),(314413,20.5),(315050,18.5),(315650,18.5)]+[(316100, 21.5),(318000, 28),(320036, 30),(320400, 28.5),(321100, 21.5),(321260, 20.6),(321900, 21),(322500, 31),(322720, 35),(323330, 33.5),(323900, 34),(324800, 41),(325200, 45),(325700, 48.5),(326000, 54),(326146, 56),(326450, 57),(326650, 57.5),(326886, 57),(327240, 58.5),(327600, 60.5),(328000, 65),(328300, 66),(328700, 66),(329110, 62),(329550, 57),(329950, 51),(330133, 49),(330700, 41),(331300, 37),(331471, 35),(331700, 33),(332100, 32),(332600, 31.5),(333000, 26),(333230, 22.5),(333600, 18.5),(333900, 15.4),(334200, 14.5),(334500, 14.2),(334800, 15.4),(335100, 17.5),(335400, 19.7),(335700, 21.2),(336000, 22.2),(336300, 22.7),(336600, 23.2),(336900, 24.3),(337200, 25.7),(337500, 26.8),(337800, 27.3),(338100, 27.9),(338400, 29.2),(338700, 31.3),(339000, 33.8),(339300, 36.8),(339600, 40.3),(339900, 43.8),(340200, 46.8),(340500, 49.7),(340800, 52.7),(341100, 55.5),(341400, 57.9),(341700, 60.1),(342000, 62.1),(342300, 63.5),(342600, 64.4),(342900, 64.8),(343200, 65.0),(343500, 65.0),(343800, 64.3),(344100, 62.8),(344400, 60.8),(344700, 58.6),(345000, 56.4),(345300, 54.6),(345600, 52.4),(345900, 49.6),(346200, 47.1),(346500, 45.3),(346800, 43.8),(347100, 42.4),(347400, 41.5),(347700, 41.2),(348000, 41.6),(348300, 42.5),(348600, 43.4),(348900, 44.4),(349200, 45.7),(349500, 47.1),(349800, 48.2),(350100, 49.3),(350400,50.3),(350700,51.3),(351000,52.3)]
RP=RP[:-2]+[tuple(q) for q in json.load(open((R3D+'/M/rp15.json'))) if q[0]<=393600]+[tuple(q) for q in (json.load(open((R3D+'/M/rp16.json'))) if __import__('os').path.exists((R3D+'/M/rp16.json')) else [])]
RP=[q for q in RP if q[0]<419000] +[tuple(q) for q in json.load(open((R3D+'/M/rp17.json')))] if __import__('os').path.exists((R3D+'/M/rp17.json')) else RP
if __import__('os').path.exists((R3D+'/M/rp19.json')):RP=[q for q in RP if q[0]<451000]+[tuple(q) for q in json.load(open((R3D+'/M/rp19.json')))]
if __import__('os').path.exists((R3D+'/M/rp20.json')):RP=[q for q in RP if q[0]<489000]+[tuple(q) for q in json.load(open((R3D+'/M/rp20.json')))]
if __import__('os').path.exists((R3D+'/M/rp21.json')):RP=[q for q in RP if q[0]<523000]+[tuple(q) for q in json.load(open((R3D+'/M/rp21.json')))]
if __import__('os').path.exists((R3D+'/M/rp22.json')):RP=[q for q in RP if q[0]<580000]+[tuple(q) for q in json.load(open((R3D+'/M/rp22.json')))]
if __import__('os').path.exists((R3D+'/M/rp24.json')):RP=[q for q in RP if q[0]<613900]+[tuple(q) for q in json.load(open((R3D+'/M/rp24.json')))]
for _b in(25,26,27):
    if __import__('os').path.exists(f'{R3D}/M/rp{_b}.json'):_q=[tuple(q) for q in json.load(open(f'{R3D}/M/rp{_b}.json'))];RP=[q for q in RP if q[0]<_q[0][0]]+_q
_s=np.arange(245000,711001,50.)
RP[0]=(245000,9)
_r=np.interp(_s,[a for a,_ in RP],[b for _,b in RP]);_k=np.hanning(13)[1:-1];_k/=_k.sum();_r=np.convolve(np.pad(_r,5,'edge'),_k,'valid')
R=lambda s:np.interp(s,_s,_r)
if __name__=='__main__':
    sea()
    p=json.load(open('ns.json'))['p1'];L=LineString(p);ss=np.arange(259000,275500,100);q=np.array([L.interpolate(s).coords[0] for s in ss]);e=smp(Z14,q[:,0],q[:,1])-R(ss)
    print('  '.join(f'{s}:{v:.0f}' for s,v in zip(ss,e)))
