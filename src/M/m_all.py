import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import json,glob
O=json.load(open('/tmp/M_bak14/all.json'));D={(e['type'],e['id']):e for e in O};n0=len(D)
fs=sorted(glob.glob('osm/1[5-9].json')+glob.glob('osm/2*.json')+glob.glob('osm/3*.json')+glob.glob('osm/4*.json'))+[(R3D+'/X/rail_all4.json')]
for f in fs:
    for e in json.load(open(f))['elements']:
        k=(e['type'],e['id'])
        if k not in D or (e.get('geometry') and not D[k].get('geometry')):D[k]=e
print(n0,len(D));json.dump(list(D.values()),open('all.json','w'))
