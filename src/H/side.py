import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys;sys.path.insert(0,(R3D+'/H'))
from t import *
import base64,io
K=sys.argv[2].split(',')
with sync_playwright() as p:
    b,pg,er=launch(p,1000,520)
    r=pg.evaluate("""(L)=>{const{THREE,ren,trainOf}=W3._();const sc=new THREE.Scene;sc.background=new THREE.Color(0xa9b4b8);sc.add(new THREE.HemisphereLight(0xdde4ec,0x8a877e,1.9));const s=new THREE.DirectionalLight(0xfff3e2,2.8);s.position.set(-10,14,8);sc.add(s);ren.setPixelRatio(1);ren.setSize(1500,330,false);const out=[];for(const k of L){const t=trainOf(k,k=='freight'?{loco:'ge',kind:'cont'}:{}),g=new THREE.Group;for(const c of t.cars.slice(0,2)){c.position.z=-c.userData.d;c.rotation.y=0;g.add(c)}sc.add(g);const c=new THREE.OrthographicCamera(-12.5,12.5,5.2,-.3,.1,200);c.position.set(-60,0,-11.6);c.lookAt(0,0,-11.6);ren.render(sc,c);out.push(ren.domElement.toDataURL('image/jpeg',.92));sc.remove(g)}return out}""",K)
    print(er);o=Image.new('RGB',(1500*2,330*((len(r)+1)//2)))
    for i,u in enumerate(r):o.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))),(1500*(i%2),330*(i//2)))
    o.save(sys.argv[1],quality=88)
