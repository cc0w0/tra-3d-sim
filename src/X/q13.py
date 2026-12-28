from rail import Q
import json,os
bx=[(22.27,120.75,22.32,120.90),(22.31,120.83,22.37,120.92),(22.36,120.87,22.43,120.96),(22.42,120.90,22.50,120.98),(22.49,120.94,22.58,121.0)]
for i,b in enumerate(bx):
    f=f'r13_{i}.json'
    if not os.path.exists(f):print(i,Q(f'[out:json][timeout:90];(way["railway"]({",".join(map(str,b))});node["railway"]({",".join(map(str,b))}););out geom;',f),flush=True)
    f=f'c13_{i}.json'
    if not os.path.exists(f):print('c',i,Q(f'[out:json][timeout:90];(way["natural"="coastline"]({",".join(map(str,b))});node["railway"]({",".join(map(str,b))}););out geom;',f),flush=True)
