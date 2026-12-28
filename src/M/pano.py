import json,urllib.request,collections
pts=[('彰化',24.0817,120.5385),('員林',23.9593,120.5699),('斗六',23.7118,120.5411),('嘉義',23.4791,120.4411),('新營',23.3067,120.3231),('善化',23.1333,120.3067),('臺南',22.9972,120.2125),('岡山',22.7923,120.3000),('楠梓',22.7271,120.3245),('高雄',22.6394,120.3022)]
for n,la,lo in pts:
    u=f'https://api.panoramax.xyz/api/search?bbox={lo-.012},{la-.012},{lo+.012},{la+.012}&limit=1000'
    try:
        d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'tra-sim'}),timeout=40))['features']
        c=collections.Counter((f['properties'].get('license'),f['properties'].get('datetime','')[:7],f['properties'].get('pers:interior_orientation',{}).get('field_of_view')) for f in d)
        print(n,len(d),c.most_common(3),collections.Counter(p['name'] for f in d for p in f.get('providers',[])).most_common(2))
    except Exception as e:print(n,e)
