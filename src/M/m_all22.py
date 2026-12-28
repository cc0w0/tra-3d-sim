import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import json,glob
O=json.load(open((R3D+'/素材/M_bak22/all.json')));D={(e['type'],e['id']):e for e in O};n0=len(D)
for f in sorted(glob.glob('osm/11[6-9].json')+glob.glob('osm/12[0-9].json'))+[(R3D+'/X/rail_all11.json'),(R3D+'/X/r21.json')]:
    for e in json.load(open(f))['elements']:
        k=(e['type'],e['id'])
        if k not in D or (e.get('geometry') and not D[k].get('geometry')):D[k]=e
print(n0,len(D));json.dump(list(D.values()),open('all.json','w'))
