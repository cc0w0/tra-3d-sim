import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
src=open((R3D+'/M/fetch4.py')).read().split("with ThreadPool")[0];src=src.replace(("def job(i):\n    f=f'"+R3D+"/M/osm/{i:02d}.json'"),("def job(z):\n    i,h=z;f=f'"+R3D+"/M/osm/{i:02d}{h}.json'")).replace("B0=230200+i*3000;","B0=230200+i*3000+h*1000;").replace("B0+3301","B0+1301").replace("400):","325):")
exec(src)
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(2) as x:
    for o in x.map(job,[(1,0),(4,0),(1,1),(4,1),(1,2),(4,2)]):print(o,flush=True)
