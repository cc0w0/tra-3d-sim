import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.dirname(_o.path.abspath(__file__))))
import sys;sys.path.insert(0,(R3D+'/H'));sys.path.insert(0,'/tmp')
from shots0 import *
ims=[]
with sync_playwright() as p:
  for w,h in ((750,312),(390,700),(1280,720)):
    b,pg,er=launch(p,w,h)
    for no,fr,st,d,L in [["3178","屏東","岡山",305,[[41010,"1",0],[None,"1",2]]],["3178","屏東","岡山",0.1,[[-1,"G.ovt&&G.ovt.z+G.ovt.len>G.pos+150",0],[None,"G.itl&&G.itl.ph==3",4]]],["7802","臺東","大武",20,[[24700,"1",0]]]][:3 if w==750 else 2]:
        pg.evaluate(SVS,[no,fr]);pg.evaluate(PREP,[st,d])
        for clk,cond,ext in L:
            print(w,pg.evaluate(RUN,[clk,cond,ext])[:3]);c=f'/tmp/_hd{len(ims)}.png';grab(pg,c);ims.append(c)
        pg.reload();pg.wait_for_function('window.__raf&&window.W3&&W3.ok&&document.getElementById("selTo").options.length>0',timeout=60000,polling=150)
    print(er[:3]);b.close()
I=[Image.open(c).convert('RGB') for c in ims];o=Image.new('RGB',(1560,312*3+720+720))
for i,m in enumerate(I[:5]):o.paste(m,(755*(i%2),316*(i//2)))
for i,m in enumerate(I[5:9]):o.paste(m,(392*i,316*3))
o.save('/tmp/hd.jpg',quality=88)
o=Image.new('RGB',(2560,1440))
for i,m in enumerate(I[9:]):o.paste(m,(1280*(i%2),720*(i//2)))
o.save('/tmp/hd2.jpg',quality=85)
