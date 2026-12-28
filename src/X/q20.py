import urllib.request,urllib.parse,json,time
from concurrent.futures import ThreadPoolExecutor
def go(a):
    q,f,n=a
    for u in['https://overpass.kumi.systems/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter','https://overpass-api.de/api/interpreter']*5:
        try:
            d=urllib.request.urlopen(urllib.request.Request(u,data=urllib.parse.urlencode({'data':q}).encode(),headers={'User-Agent':'tra-sim/1.0'}),timeout=180).read();j=json.loads(d);assert len(j['elements'])>n;open(f,'wb').write(d);print(f,u,len(j['elements']),flush=True);return
        except Exception as e:print(f,u,str(e)[:90],flush=True);time.sleep(3)
B='24.15,121.60,24.66,121.92'
go((f'[out:json][timeout:170];(way["railway"~"rail|construction|platform|abandoned|disused"]({B});node["railway"]({B});way["public_transport"="platform"]({B}););out geom;','r20.json',20))
go((f'[out:json][timeout:170];way["natural"="coastline"](24.10,121.55,24.80,122.05);out geom;','c20_0.json',5))
