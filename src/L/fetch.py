import json,math,urllib.request,urllib.parse,time,os,sys
from concurrent.futures import ThreadPoolExecutor
import route
inv=route.pyproj.Transformer.from_crs(3826,4326,always_xy=True)
r=json.load(open('route.json'))['p1']
from shapely.geometry import LineString
L=LineString(r)
def job(i):
    f=f'osm/{i:02d}.json'
    if os.path.exists(f) and os.path.getsize(f)>2000:return i,'have'
    a=[]
    for s in range(i*8000-300,(i+1)*8000+301,400):
        p=L.interpolate(max(0,min(L.length,s)));lo,la=inv.transform(p.x+190000,2580000-p.y);a.append(f'{la:.5f},{lo:.5f}')
    c=','.join(a);A=f'(around:{{}},{c})'
    q='[out:json][timeout:170];('+''.join(f'{t}{A.format(d)};' for t,d in [('way["building"]',750),('way["highway"]',750),('way["railway"]',900),('way["landuse"]',750),('way["natural"]',750),('way["waterway"~"river|canal|stream|ditch"]',700),('way["leisure"]',600),('way["barrier"~"wall|fence"]',250),('way["man_made"]',750),('way["power"="line"]',800),('node["natural"="tree"]',400),('node["railway"]',300),('node["power"="tower"]',800),('relation["natural"="water"]',700),('relation["building"]',600)])+');out geom;'
    for k in range(5):
        try:
            d=urllib.request.urlopen(urllib.request.Request('https://maps.mail.ru/osm/tools/overpass/api/interpreter',data=urllib.parse.urlencode({'data':q}).encode(),headers={'User-Agent':'tra-sim/1.0'}),timeout=200).read()
            j=json.loads(d)
            if len(j['elements'])<50:raise ValueError(str(j.get('remark')))
            open(f,'wb').write(d);return i,len(d)//1000,len(j['elements'])
        except Exception as e:err=str(e)[:120];time.sleep(6*(k+1))
    return i,'FAIL',err
with ThreadPoolExecutor(3) as x:
    for o in x.map(job,range(25)):print(o,flush=True)
