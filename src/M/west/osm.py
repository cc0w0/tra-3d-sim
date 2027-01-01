"""Extract the corridor from Geofabrik's Taiwan OSM PBF. Raw inputs stay outside git."""
from pathlib import Path
import json,os,sys
import osmium
import pyproj

SRC=Path(__file__).resolve().parents[2]
WORK=Path(os.getenv('WEST_DATA',SRC/'素材/0101西幹'))
TF=pyproj.Transformer.from_crs(4326,3826,always_xy=True)
def project(x,y):
    e,n=TF.transform(x,y)
    return [round(e-190000,3),round(2580000-n,3)]

def rails():
    p=osmium.FileProcessor(str(WORK/'台灣.osm.pbf')).with_locations().with_filter(osmium.filter.KeyFilter('railway','public_transport','railway:position'))
    d=dict(stamp=p.header.get('osmosis_replication_timestamp'),ways=[],nodes=[])
    def ok(pt):
        return pt.valid() and 24.014<pt.lat<25.20 and 120.4<pt.lon<121.81
    for o in p:
        if o.is_node() and ok(o.location) and ('railway' in o.tags or 'railway:position' in o.tags):
            d['nodes'].append([o.id,dict(o.tags),project(o.location.lon,o.location.lat)])
        if not o.is_way() or len(o.nodes)<2 or not any(ok(n.location) for n in (o.nodes[0],o.nodes[-1])):continue
        if not o.tags.get('railway') and not(o.tags.get('public_transport')=='platform' and o.tags.get('train')):continue
        d['ways'].append([o.id,dict(o.tags),[[n.ref,*project(n.lon,n.lat)] for n in o.nodes if n.location.valid()]])
    (WORK/'rail.json').write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
    print(d['stamp'],len(d['ways']),len(d['nodes']))

if __name__=='__main__':rails()
