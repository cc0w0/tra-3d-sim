from m2 import *
p,ids=P_[0];q=p0[:-1]+[list(x) for x in p];L=LineString(q)
SEG=[(k,LineString(G[k])) for k in tra if len(G[k])>1 and G[k][0][1]>end[1]-7000]
def xs(s,w=60):
    a=L.interpolate(s);b=L.interpolate(s+2);dx,dz=(b.x-a.x)/2,(b.y-a.y)/2;l=LineString([(a.x+dz*w,a.y-dx*w),(a.x-dz*w,a.y+dx*w)]);o=[]
    for k,g_ in SEG:
        x=g_.intersection(l)
        for p in(x.geoms if hasattr(x,'geoms') else [x]):
            if p.geom_type=='Point':o.append((round((p.x-a.x)*-dz+(p.y-a.y)*dx,1),k,T(W[k]).get('service','')))
    return sorted(o)
if __name__=='__main__':
    pr=0
    for s in range(251500,276500,60):
        x=xs(s)
        if len(x)!=pr:print(s,[(a,k,c) for a,k,c in x])
        pr=len(x)
    for s in(257000,257100,257200,265300,265340,272300,272400,275380,275600,276200):print('*',s,[(a,k,c) for a,k,c in xs(s)])
