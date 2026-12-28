import json
from rail import Q
print(Q('[out:json][timeout:170];(way["railway"~"rail|construction"](24.59,121.70,24.90,121.90);node["railway"](24.59,121.70,24.90,121.90););out geom;','r21.json'))
D={}
for f in('rail_all10.json','r21.json'):
    for e in json.load(open(f))['elements']:D[(e['type'],e['id'])]=e
json.dump({'elements':list(D.values())},open('rail_all11.json','w'));print(len(D))
for e in json.load(open('r21.json'))['elements']:
    t=e.get('tags',{})
    if e['type']=='node' and t.get('railway') in('station','halt','level_crossing','signal','switch') and t.get('railway')!='switch':print(t.get('railway'),t.get('name'),e['lat'],e['lon'])
