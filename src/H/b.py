import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys;sys.path.insert(0,(R3D+'/H'))
from t import *
import base64
with sync_playwright() as p:
    b,pg,er=launch(p,1000,520)
    r=pg.evaluate("""()=>{const{THREE,ren,trainOf}=W3._();const sc=new THREE.Scene;sc.background=new THREE.Color(0xaebfcc);sc.add(new THREE.HemisphereLight(0xdde4ec,0xa8a59c,2.1));const s=new THREE.DirectionalLight(0xfff3e2,3.2);s.position.set(8,14,12);sc.add(s);const c=new THREE.PerspectiveCamera(30,640/330,.1,400);ren.setPixelRatio(1);ren.setSize(640,330,false);const out=[];
     for(const[k,o]of[['emu500'],['emu700'],['emu800'],['emu800b'],['emu900'],['emu3000b'],['emu3000r'],['taroko'],['puyuma'],['dr3100'],['pp'],['pp500'],['chukuang'],['chukuangge'],['freight',{loco:'r180',kind:'cont'}],['freight',{loco:'e500',kind:'frt'}],['freight',{loco:'r200',kind:'mil'}],['emu600']]){const t=trainOf(k,o),g=new THREE.Group;for(const c of t.cars.slice(0,4)){c.position.z=-c.userData.d;c.rotation.y=0;g.add(c)}sc.add(g);c.position.set(7.2,3,8.5);c.lookAt(-.2,2.05,-4.2);ren.render(sc,c);out.push(ren.domElement.toDataURL('image/jpeg',.9));sc.remove(g)}return out}""")
    from PIL import Image;import io
    o=Image.new("RGB",(1280*1+640*1,330*6))
    for i,u in enumerate(r):o.paste(Image.open(io.BytesIO(base64.b64decode(u.split(",")[1]))),(640*(i%3),330*(i//3)))
    o.save("/tmp/tr.jpg",quality=88);print(er)
