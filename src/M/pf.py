import json,numpy as np,importlib,el
from shapely.geometry import LineString
from n2 import ds
L=LineString(json.load(open('ns.json'))['p1']);I=ds()
def k(s):
    for a,b,x,y in I:
        if a<=s<b:return 'B' if x else 'T' if y else '.'
    return '?'
ss=np.arange(282500,316000,100);q=np.array([L.interpolate(s).coords[0] for s in ss]);e=el.smp(el.Z14,q[:,0],q[:,1])
print(' '.join(f'{s}{k(s)}{v:.0f}' for s,v in zip(ss,e)))
