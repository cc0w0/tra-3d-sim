import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import os
src=open((R3D+'/M/n12a.py')).read();exec(src.split("if __name__")[0])
d=json.load(open((R3D+'/M/ns.json')));l1=LineString(d['p1']);l2=LineString(d['p2']);p=json.load(open((R3D+'/M/p21.json')))
for i in dict.fromkeys(p['ri']):
    t=T(W[i])
    if t.get('bridge') or t.get('tunnel'):
        v=sorted((l1.project(Point(q)),round(l2.project(Point(q))),round(l1.distance(Point(q)),1)) for q in(G[i][0],G[i][-1]))
        print('B' if t.get('bridge') else 'T',t.get('tunnel:name') or t.get('name'),[(round(a),b,c) for a,b,c in v])
print(l2.length)
