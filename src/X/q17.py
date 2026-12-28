from rail import Q
q='[out:json][timeout:170];(way["railway"~"rail|construction|platform|abandoned|disused"](23.33,121.29,23.64,121.42);node["railway"](23.33,121.29,23.64,121.42);way["public_transport"="platform"](23.33,121.29,23.64,121.42););out geom;'
import urllib.request,urllib.parse,json,time
for u in['https://overpass.kumi.systems/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter','https://overpass-api.de/api/interpreter']*4:
    try:
        d=urllib.request.urlopen(urllib.request.Request(u,data=urllib.parse.urlencode({'data':q}).encode(),headers={'User-Agent':'tra-sim/1.0'}),timeout=180).read();j=json.loads(d);assert len(j['elements'])>20;open('r17.json','wb').write(d);print(u,len(j['elements']));break
    except Exception as e:print(u,str(e)[:90]);time.sleep(3)
