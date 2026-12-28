import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 貢寮→樹林調車場的沿線圖資併進 all.json（osm25/*.json＝沿線、X/r25_*.json＝鐵道）
import json,glob
D={(e['type'],e['id']):e for e in json.load(open(R3D+'/M/all.json'))};n0=len(D)
for f in sorted(glob.glob(R3D+'/素材/in25/osm/*.json'))+sorted(glob.glob(R3D+'/X/r25_*.json')):
    for e in json.load(open(f))['elements']:
        k=(e['type'],e['id'])
        if k not in D or (e.get('geometry') and not D[k].get('geometry')):D[k]=e
print(n0,len(D));json.dump(list(D.values()),open(R3D+'/M/all.json','w'))
