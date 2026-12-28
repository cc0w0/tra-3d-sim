from base import *
import numpy as np
d=json.load(open('ns.json'));p1,i1=d['p1'],d['i1'];S0=LineString(p1);S2=LineString(d['p2'])
cum=[0]
for a,b in zip(p1,p1[1:]):cum.append(cum[-1]+math.dist(a,b))
def rng(f):
    r=[]
    for k,i in enumerate(i1):
        if f(T(W[i])):
            if r and cum[k]-r[-1][1]<40:r[-1][1]=cum[k+1]
            else:r.append([cum[k],cum[k+1]])
    return r
if __name__=='__main__':
    print('tun',[[round(x) for x in r] for r in rng(lambda t:t.get('tunnel')=='yes' or (t.get('tunnel') and t.get('tunnel')!='building_passage'))])
    print('via',[[round(x) for x in r] for r in rng(lambda t:t.get('bridge')=='viaduct')])
    print('br>60',[[round(x) for x in r] for r in rng(lambda t:t.get('bridge')=='yes') if r[1]-r[0]>60])
    st=[]
    for e in ALL:
        t=T(e)
        if e['type']=='node' and t.get('railway') in('station','halt','stop') and t.get('station') not in('subway','light_rail') and 'name' in t:
            q=Point(P(e['lon'],e['lat']));D=S0.distance(q)
            if D<70:st.append((round(S0.project(q)),t['name'],t['railway'],round(D),t.get('ref')))
    print(sorted(st))
