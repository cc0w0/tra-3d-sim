from rail import Q
import json
print(Q('[out:json][timeout:170];(way["railway"~"rail|construction|disused|abandoned"](24.84,121.80,25.045,122.01);node["railway"](24.84,121.80,25.045,122.01););out geom;','r24.json'))
D={}
for f in('rail_all11.json','r24.json'):
    for e in json.load(open(f))['elements']:D[(e['type'],e['id'])]=e
json.dump({'elements':list(D.values())},open('rail_all12.json','w'));print(len(D))
for e in json.load(open('r24.json'))['elements']:
    t=e.get('tags') or {}
    if e['type']=='way':
        g=e['geometry'];print(e['id'],round(g[len(g)//2]['lat'],4),round(g[len(g)//2]['lon'],4),len(g),{k:v for k,v in t.items() if k in('railway','name','service','usage','tunnel','bridge','tunnel:name','bridge:name','start_date','layer','maxspeed','railway:track_ref')})
    else:print('N',round(e['lat'],5),round(e['lon'],5),{k:v for k,v in t.items() if k in('railway','name','ref')})
