import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys;sys.path=[q for q in sys.path if q!="/tmp"];sys.path.insert(0,(R3D+'/H'))
from t import *
C=[a.split(',') for a in sys.argv[2:]];ims=[]
with sync_playwright() as p:
    b,pg,er=launch(p,844,390)
    for line,d,tr,a,z,tod in C:
        pg.evaluate(START,[line,d,tr,a,z,tod,'clear'])
        pg.evaluate("""async()=>{const D=W3._();for(let i=0;i<3000;i++){__step(1,16);if(i>30&&document.getElementById('w3l').style.display=='none'&&[...D.TILES.values()].every(t=>t.state=='on'))break;if(i%2)await new Promise(r=>setTimeout(r,2))}__g().paused=true;__ext(4);for(let j=0;j<6;j++)__step(1,16);}""")
        print(tr,tod,'');grab(pg,'/tmp/_lt.png');pg.screenshot(path='/tmp/_lt.png');ims.append(Image.open('/tmp/_lt.png').convert('RGB'))
    o=Image.new('RGB',(1688,390*(-(-len(ims)//2))));[o.paste(m,(844*(i%2),390*(i//2))) for i,m in enumerate(ims)];o.save(sys.argv[1],quality=88);print(er[:5]);b.close()
