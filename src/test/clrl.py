import sys;sys.argv=['x','0','0'];exec(open('/tmp/clr15.py').read().split("if __name__")[0])
import json
R=[];T=[3,5,24,28,38,46,55,58,63,65,67,71,75,87,88,94,96,98,101,104,127,140,145,149,158,173,81]
with sync_playwright() as p:
    br,pg,er=launch(p,640,360);pg.set_default_timeout(300000);pg.evaluate(START,['taitung','f','local','臺東','池上','day','clear'])
    for i in T:
        q=pg.evaluate(JS,i);R+=q;print(i,[(r[0],r[2],r[3],r[4]) for r in q][:6],flush=True)
    print(er[:3])
