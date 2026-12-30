import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys;sys.path.insert(0,(R3D+'/H'))
from t import *
import base64,io,os
os.makedirs((R3D+'/nose'),exist_ok=True)
with sync_playwright() as p:
    b,pg,er=launch(p,600,400)
    r=pg.evaluate("""S=>{window.NOBAKE=1;const{NOSE,noseGeo}=W3._();const o={};for(const k in NOSE){if(S.length&&!S.includes(k))continue;const d=NOSE[k];if(!d.zf)continue;d.cache=null;const t=performance.now(),[g,T]=noseGeo(d);o[k]=[T.image.toDataURL('image/png'),performance.now()-t];d.cache=null}return o}""",sys.argv[1:])  # 後面接車型名稱就只烘那幾種
    tot=0
    for k,(u,ms) in r.items():
        f=f'{R3D}/nose/{k}.webp';Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').save(f,quality=90,method=6);tot+=os.path.getsize(f);print(k,int(ms),'ms',os.path.getsize(f)//1024,'KB')
    print(er,tot//1024)
