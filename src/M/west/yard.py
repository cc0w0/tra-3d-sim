"""以主線和鄰接軌道的分岔點、月台外緣產生可行車側線。"""
from model import *

# 正線間是月台時，不把外側的非月台股當成另一個乘降面。
# 竹南等中間多股站的外側月台和兩股接法要分開判讀。
EXTRA_FACE={'竹南':'LR','八堵':'L','北新竹':'L','追分':'L','新埔':'L','通霄':'R','沙鹿':'R','成功':'R'}
EDGE=1.76

def platforms_limits(a):
    spans=[]
    for n,d in a.stations.items():
        l,r=d['S'];z=a.gap(d['s'])
        u,v=np.interp(d['N'],a.n,a.s)
        if d['side'][0]=='I':spans.append((l,r,EDGE,z-EDGE))
        else:
            spans.append((l,r,-EDGE-d['width'][0],-EDGE))
            spans.append((u,v,z+EDGE,z+EDGE+d['width'][1]))
    return spans

def arrange(a,raw):
    # 從同一軌道上接著不同 way 的端點找兩端候選岔心，位置不足時不縮短月台來塞側線。
    ways={i:(t,p)for i,t,p in raw['ways']if t.get('railway')=='rail' and t.get('gauge')in (None,'1067')}
    ids=Counter(v[0]for t,p in ways.values() for v in p)
    node={i:(x,z)for t,p in ways.values()for i,x,z in p if ids[i]>=2}
    for i,t,p in raw['nodes']:
        if t['railway']=='switch':node[i]=p
    s,o=a.so(list(node.values()));i=np.array(list(node))
    by=[]
    for n,d in a.stations.items():
        l,r=d['S']
        if a.k=='L':d['pass']=''
        runs=[]
        for j,side in enumerate('LR'):
            if side not in d['pass']:continue
            l0,r0=d['S'] if not j else np.interp(d['N'],a.n,a.s)
            if j and d['N'][0]<a.n[0]:l0+=d['N'][0]-a.n[0]
            outer=d['side'][j]=='L'
            passenger=outer or side in EXTRA_FACE.get(n,'')
            width=d['width'][j]+EDGE*2 if outer else 4.5
            # 終點側靠車擋，基隆站不能在月台範圍內開岔。
            limits=[a.min,a.max]
            for k,x in enumerate(a.stations.values()):
                if x['s']==d['s']:continue
                if x['s']<d['s']:limits[0]=max(limits[0],(x['S'][1]+l0)/2)
                else:limits[1]=min(limits[1],(x['S'][0]+r0)/2)
            for x,y in a.meta['single']:
                if y<l0:limits[0]=max(limits[0],y+52)
                elif x>r0:limits[1]=min(limits[1],x-52)
            candidates=abs(o-(a.gap(s) if j else 0))<1.45
            pts=[];src=[]
            for sign,edge,bound in zip([-1,1],[l0,r0],limits):
                length=max(0,(bound-edge)*sign-3)
                shift=128 if outer else 74
                near=(s-edge)*sign
                ok=np.flatnonzero(candidates&(near>=shift+17)&(near<=min(length,410)))
                if len(ok):
                    q=ok[np.argmin(abs(near[ok]-shift-68))]
                    ext=near[q];src.append(int(i[q]))
                else:
                    ext=min(length,shift+54);src.append(0)
                if n=='基隆' and sign<0:
                    pts.extend([edge-12,edge-12]);continue
                if ext<56 and n!='基隆':passenger=False
                pts.extend([edge+sign*ext,edge+sign*max(7,min(ext*.45,ext-shift))])
            l1,l2,r1,r2=pts
            if n!='基隆' and min(l2-l1,r1-r2)<36:continue
            frame=[round(float(x),2) for x in [l1,l2,r2,r1]]
            face='I' if outer else 'L'
            runs.append([side,frame,round(width,2),face if passenger else ''])
            by.append([a.k,n,side,*frame,*src,face if passenger else '非客運'])
        d['aux']=runs
    return by
