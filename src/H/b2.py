import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys;sys.path.insert(0,(R3D+'/H'))
from t import *
import base64,io,glob
UP=(R3D+'/素材/uploads/')
# 車型, 選項, 你的照片, 裁切(比例)
L=[('emu3000b',{},'af99e0c7',(.42,.16,.97,.9)),('emu700',{},'d025bcde',(.42,.12,.97,.9)),('emu900',{},'f1ac9485',(.4,.18,.97,.93)),('pp500',{},'f6ca03f1',(.42,.12,.99,.95)),('freight',{'loco':'ge','kind':'cont'},'a599ff43',(.35,.08,.95,.95)),('dr3100',{},'ef0be588',(.03,.08,.62,.92)),('emu800b',{},'5f61eeff',(.38,.08,.97,.98)),('puyuma',{},'b63b11ae',(.4,.12,.97,.9)),('freight',{'loco':'r200','kind':'mil'},'0d9ddcfd',(.5,.2,.97,.82)),('pp',{},'f6ae62f7',(.42,.1,.99,.92)),('emu500',{},'af8f51a1',(.38,.08,.97,.94)),('emu800',{},'1cabadde',(.38,.1,.97,.94)),('chukuang',{},'0e87c220',(.3,.08,.95,.95))]
if __name__=='__main__':
    sel=[int(a) for a in sys.argv[2:]] or range(len(L));w,h=640,520
    with sync_playwright() as p:
        b,pg,er=launch(p,1000,520)
        r=pg.evaluate("""(L)=>{const{THREE,ren,trainOf}=W3._();const sc=new THREE.Scene;sc.background=new THREE.Color(0x93a09a);sc.add(new THREE.HemisphereLight(0xdde4ec,0x8a877e,1.7));const s=new THREE.DirectionalLight(0xfff3e2,3.1);s.position.set(6,14,16);sc.add(s);const c=new THREE.PerspectiveCamera(9.2,640/520,.1,400);ren.setPixelRatio(1);ren.setSize(1280,1040,false);const out=[];
         for(const[k,o]of L){const t=trainOf(k,o),g=new THREE.Group;for(const c of t.cars.slice(0,5)){c.position.z=-c.userData.d;c.rotation.y=0;g.add(c)}sc.add(g);c.position.set(-10,2.6,31);c.lookAt(-.7,2.2,-1);ren.render(sc,c);out.push(ren.domElement.toDataURL('image/jpeg',.92));sc.remove(g)}return out}""",[[L[i][0],L[i][1]] for i in sel])
        print(er)
        n=len(r);o=Image.new('RGB',(w*4,h*((n+1)//2)))
        for j,(i,u) in enumerate(zip(sel,r)):
            im=Image.open(glob.glob(UP+L[i][2]+'*')[0]).convert('RGB');W,H=im.size;c=L[i][3];im=im.crop((int(W*c[0]),int(H*c[1]),int(W*c[2]),int(H*c[3])));im.thumbnail((w,h));x=w*2*(j%2);y=h*(j//2);o.paste(im,(x,y));o.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).resize((w,h),Image.LANCZOS),(x+w,y))
        o.save(sys.argv[1],quality=88)
