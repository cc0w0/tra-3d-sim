from dp import *
exec(open('d2.py').read().split("def show")[1].join(["def show",""]).split("yN=")[0]) if 0 else None
def show(nm,r):
    if not r:print(nm,None);return
    c,p,ids=r;u=[]
    for i in ids:
        if not u or u[-1]!=i:u.append(i)
    print(nm,round(c),[(i,*[round(float(x)) for x in so(G[i][len(G[i])//2])]) for i in u])
build(225000,231000)
def ends(i):return sorted((key(G[i][0]),key(G[i][-1])),key=lambda q:so(q)[0])
sh={}
for i in G:
    r=T(W[i]).get('railway:track_ref')
    if r:
        e=ends(i);sh[r]=i;print(r,i,[tuple(round(float(x)) for x in so(q)) for q in e],T(W[i]).get('tunnel'))
print(len(g))
a=near(off(225500,0));n=near(off(225500,4.2));s1=near(off(226500,-12.4))
print('shed 9',[tuple(round(float(x)) for x in so(q)) for q in G[710709301]] if 710709301 in G else None)
for r in('9','8','5','3','2'):
    if r in sh:
        for e in ends(sh[r]):show(r+' '+str([round(float(x)) for x in so(e)]),path(a,e,{227649755:4,520359978:6}))
