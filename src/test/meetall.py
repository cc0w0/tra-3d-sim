import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
import sys,json;sys.path.insert(0,(R3D+'/H'))
from t import *
h=open((R3D+'/H/site/index.html')).read();i=h.index('const TT=[[');j=h.index(']];',i)+2;TT={r[0]:r for r in json.loads(h[i+9:j])}
S1='潮州,崁頂,南州,鎮安,林邊,佳冬,東海,枋寮'.split(',')
L=[]
for r in TT.values():
    st=[x.split(' ')[0] for x in r[6].split(',')]
    if any(s in st for s in S1[1:]) or 'southlink' in r[5] or 'taitung' in r[5]:L.append(r[0])
print(len(L));bad=[];n=0;ok=0
def tm(x):
    x=x.ljust(6,'0');return int(x[:2])*3600+int(x[2:4])*60+int(x[4:6])
with sync_playwright() as p:
    b,pg,er=launch(p,320,240)
    for no in L:
        try:r=pg.evaluate("""async no=>{const $=i=>document.getElementById(i),ch=(e,v)=>{e.value=v;e.dispatchEvent(new Event('change'))};if(__g())$('bToMenu').click();$('svcQ').value=no;$('svcGo').click();$('chkObs').checked=false;$('chkThru').checked=false;const O=[];for(const d of [...new Set((__TT().find(r=>r[0]===no)[5]).split(';').map(x=>x.split(':')[0]).filter(x=>/^south(link)?(~r)?$|^taitung/.test(x)))]){if(__g())$('bToMenu').click();ch($('selLine'),d.replace('~r',''));ch($('selDir'),d.endsWith('~r')?'r':'f');if(![...$('selSvc').options].some(o=>o.value===no)){const o=document.createElement('option');o.value=no;$('selSvc').append(o)}ch($('selSvc'),no);$('btnStart').click();const G=__g();if(!G){O.push('no G '+d);continue}O.push(...G.sched.filter(e=>e.meet).map(e=>[e.st.n,Math.round(e.dep),String(e.meet.k)]))}return O}""",no)
        except Exception as e:print(no,str(e)[:200]);break
        for q in r:
            if isinstance(q,str):bad.append((no,q));continue
            n+=1;st,dep,m=q;t=TT.get(m)
            if not t:bad.append((no,st,m,'無此車'));continue
            names=[x.split(' ')[0] for x in t[6].split(',')]
            ok+=1
            if not ('taitung' in t[5] or 'southlink' in t[5] or any(s in names for s in S1)):bad.append((no,st,m,t[4]))
    b.close()
print(n,ok,len(bad),bad[:20])
