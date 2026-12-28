import urllib.request,urllib.parse,json,time,sys
def Q(q,f):
    for u in('https://overpass.kumi.systems/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter')*8:
        try:
            d=urllib.request.urlopen(urllib.request.Request(u,data=urllib.parse.urlencode({'data':q}).encode(),headers={'User-Agent':'tra-sim/1.0'}),timeout=200).read();j=json.loads(d)
            if len(j['elements'])<3:raise ValueError(j.get('remark'))
            open(f,'wb').write(d);return len(j['elements'])
        except Exception as e:print(u,str(e)[:100]);time.sleep(4)
if __name__=='__main__':
    print(Q('[out:json][timeout:170];(way["railway"~"rail|construction"](22.42,120.27,22.68,120.60);node["railway"](22.42,120.27,22.68,120.60););out geom;','rail.json'))
