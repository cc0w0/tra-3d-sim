import urllib.request,urllib.parse,json,time
B='23.58,121.34,23.96,121.58'
q=f'[out:json][timeout:170];(way["railway"~"rail|construction|platform|abandoned|disused"]({B});node["railway"]({B});way["public_transport"="platform"]({B}););out geom;'
for u in['https://overpass.kumi.systems/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter','https://overpass-api.de/api/interpreter']*4:
    try:
        d=urllib.request.urlopen(urllib.request.Request(u,data=urllib.parse.urlencode({'data':q}).encode(),headers={'User-Agent':'tra-sim/1.0'}),timeout=180).read();j=json.loads(d);assert len(j['elements'])>20;open('r18.json','wb').write(d);print(u,len(j['elements']));break
    except Exception as e:print(u,str(e)[:90]);time.sleep(3)
