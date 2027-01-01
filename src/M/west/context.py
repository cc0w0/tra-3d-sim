"""取出 OSM 台灣檔的站區、建築、道路與土地利用。輸出留在本機。"""
import json,sys,os,math
from pathlib import Path
import osmium
from osm import WORK,project,TF
import numpy as np
def extract():
    raw=json.loads((WORK/'rail.json').read_text())
    paths=json.loads((WORK/'paths.json').read_text())
    keep={i for line in paths.values()for i in line['S']['ids']}
    a=[(x,y) for i,t,p in raw['ways'] if i in keep for _,x,y in p]
    cells=set()
    for (x,y),q in zip(a,a[1:]):
        steps=max(1,int(math.dist((x,y),q)//90)+1)
        if steps>100:continue
        for u in range(steps):
            i,j=math.floor((x+u*(q[0]-x)/steps)/250),math.floor((y+u*(q[1]-y)/steps)/250)
            for di in range(-5,6):
                for dj in range(-5,6):cells.add((i+di,j+dj))
    p=osmium.FileProcessor(str(WORK/'台灣.osm.pbf')).with_locations().with_filter(osmium.filter.EntityFilter(osmium.osm.WAY)).with_filter(osmium.filter.KeyFilter('natural','waterway','building','landuse','leisure','power','highway','barrier','aeroway','man_made','railway'))
    keys=set('natural waterway building building:levels building:colour height levels landuse leisure power highway barrier aeroway man_made railway roof:shape bridge tunnel layer lanes width access name surface covered area cutting embankment'.split())
    skipped={'steps','path','corridor','elevator','proposed','platform','raceway'}
    seen=n=0
    with (WORK/'context.ndjson').open('w') as out:
        for w in p:
            if len(w.nodes)<2:continue
            a,b=w.nodes[0],w.nodes[-1]
            if not a.location.valid() or not(24.01<a.lat<25.24 and 120.39<a.lon<121.83):continue
            seen+=1
            if w.tags.get('highway')in skipped:continue
            if 'railway'in w.tags and w.tags.get('railway') not in ['station','platform','train_station'] and not 'building'in w.tags:continue
            x,y=TF.transform(a.lon,a.lat)
            if (math.floor((x-190000)/250),math.floor((2580000-y)/250)) not in cells:
                if len(w.nodes)<65 or not ('natural'in w.tags or 'landuse'in w.tags or 'waterway'in w.tags or 'power'in w.tags):continue
            tags={k:v for k,v in w.tags if k in keys}
            pts=[project(i.lon,i.lat)for i in w.nodes if i.location.valid()]
            if len(pts)<2:continue
            if len(pts)>64 and not any((math.floor(x/250),math.floor(y/250))in cells for x,y in pts):continue
            out.write(json.dumps([w.id,tags,pts],ensure_ascii=False,separators=(',',':'))+'\n')
            n+=1
            if n%50000==0:print(seen,n,flush=True)
    print('context',seen,n)
if __name__=='__main__':extract()
