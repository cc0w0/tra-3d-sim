from dp import *
build(179600,183000)
R=[]
for i in G:
    s=[so(q) for q in(G[i][0],G[i][-1])]
    if 179500<min(s)[0]<183200 and max(abs(s[0][1]),abs(s[1][1]))<90:R.append((round(min(s)[0]),round(max(s)[0]),[round(x[1],1) for x in sorted(s)],i,T(W[i]).get('service'),T(W[i]).get('usage'),T(W[i]).get('name'),T(W[i]).get('railway:track_ref')))
for r in sorted(R):print(r)
