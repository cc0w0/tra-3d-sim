import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import json,math
src=open((R3D+'/X/ext.py')).read().replace((R3D+'/X/rail.json'),(R3D+'/X/rail_all10.json'));exec(src)
d=json.load(open((R3D+'/素材/M_bak21/ns.json')));p1,p2=d['p1'],d['p2'];L1=LineString(p1);L2=LineString(p2)
SEG=[(k,LineString(G[k])) for k in W if k in G and len(G[k])>1 and G[k][0][0]>55000 and T(W[k]).get('railway')=='rail' and G[k][0][1]<-60000]
END=P(121.8263,24.6125)
def A0(s):q=L1.interpolate(s);return near([q.x,q.y])
if __name__=='__main__':
    print(L1.length,L2.length)
    for nm,L in(('S',L1),('N',L2)):
        q=L.interpolate(L.length-1100);a=near([q.x,q.y]);p,ids=path(a,near(END));l=LineString(p);print(nm,math.dist(a,[q.x,q.y]),round(l.length),len(p),[(i,T(W[i]).get('tunnel:name') or T(W[i]).get('name'),T(W[i]).get('tunnel')) for i in dict.fromkeys(ids)])
