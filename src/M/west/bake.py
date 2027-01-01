"""第 28 批線路。遊戲里程、靜態景物與行車圖統一以各股弧長為準。"""
import base64,csv,re
from model import *
from yard import arrange

FORK=329*TL
KEYS='KMCL'
def write(path,obj):
    path.write_text(json.dumps(obj,ensure_ascii=False,allow_nan=False,separators=(',',':')))
def road_width(t):
    def number(s):
        m=re.match(r'(\d+(?:\.\d+)?)',s or '')
        return float(m[1]) if m else None
    return round(min(23,max(2.5,number(t.get('width')) or 3.3*(number(t.get('lanes')) or
            {'footway':.8,'cycleway':1,'track':1,'service':1.1,'residential':1.7,
             'unclassified':1.65,'trunk':3,'primary':3,'motorway':3.5}.get(t['highway'],2)))),1)

def crossings(a,raw,roads,tree):
    # 每個道口只計一次。多車道平行方向若共用道口，保留兩者合併的路幅。
    candidates=[]
    for i,t,p in raw['nodes']:
        if t['railway']!='level_crossing' or t.get('access') in ('no','private') or t.get('disused')=='yes':continue
        s,o=a.so(p)
        if not a.min<s<a.max or not -5.5<o<a.gap(s)+5.5:continue
        if any(l<s<r for l,r in a.ts+a.bs):continue
        if a.k=='C' and s<FORK:continue
        pt=Point(p)
        js=tree.query(pt.buffer(2.5))
        if not len(js):continue
        j=min(js,key=lambda j:tree.geometries[j].distance(pt))
        line=tree.geometries[j];u=line.project(pt)
        v=unit(np.array(line.interpolate(min(u+8,line.length)).coords[0])-np.array(line.interpolate(max(0,u-8)).coords[0]))
        norm=a.xy(s,1)-a.xy(s)
        if v@norm<0:v=-v
        if v@norm<.32:continue
        ds=(v@np.array([norm[1],-norm[0]]))/(v@norm)
        sk=s-o*ds
        candidates.append((float(sk),i,v,t.get('name',''),road_width(roads[j]),s,o))
    groups=[]
    for row in sorted(candidates):
        if not groups or row[0]-groups[-1][0][0]>18:groups.append([])
        groups[-1].append(row)
    out=[]
    for rows in groups:
        l,r=rows[0][0],rows[-1][0];s=(l+r)/2
        v=unit(np.mean([p[2]for p in rows],0));n=a.xy(s,1)-a.xy(s)
        sn=max(.32,float(v@n))
        w=min(22,max(q[4]for q in rows)+(r-l)*sn)
        g=float(a.gap(s))
        # 使用跨越軌道的道路中心線，分別求該線與順、逆行正線的交點。
        b=s
        for _ in range(4):
            p=a.xy(b,a.gap(b))-a.xy(s)
            b+=(v[0]*p[1]-v[1]*p[0])/sn
        if abs(b-s)>50:raise ValueError((s,b))
        d=math.dist(a.xy(s),a.xy(b,a.gap(b)))
        out.append(dict(s=round(s,2),sn=round(float(a.sn(b)),2),d=np.round(v,5).tolist(),w=round(w,1),
                        t=[0,round(d,2)] if g>2.2 else [0],ids=[p[1]for p in rows],
                        label=next((p[3]for p in rows if p[3]),'')))
    return out

def curves(a):
    # 正線約每 5 m 一個方向，濾除道岔側移及座標量化噪音。
    s=np.arange(a.min,a.max,5)
    p=smooth(a.xy(s),4,axis=0)
    hdg=np.unwrap(np.arctan2(*np.gradient(p,axis=0)[:,::-1].T))
    rate=smooth(np.gradient(hdg,s),3.2)
    sign=np.where(abs(rate)>1/2300,np.sign(rate),0)
    changes=np.flatnonzero(np.diff(np.r_[0,sign,0]))
    spans=[]
    for i,j in zip(changes,changes[1:]):
        if not sign[i] or j-i<13:continue
        v=abs(rate[i:j])
        # 以轉角與弧段代表半徑拒絕兩端各自抖動的短彎，保留連續反向曲線。
        if v.sum()*5<.064:continue
        r=round(1/np.percentile(v,67))
        if r>2200:continue
        if a.k=='C' and s[j-1]<FORK:continue
        spans.append([round(s[i]),round(s[j-1]),r,int(sign[i])])
    return spans

def pack(values):
    v=np.rint(values)
    assert np.max(abs(v))<32768
    return base64.b64encode(v.astype('<i2').tobytes()).decode()
def geometry(a,begin):
    def rail(d,p,first):
        u=np.linspace(first,d[-1],1+math.ceil((d[-1]-first)/4))
        q=np.rint(interp(np.c_[d,p],u)*100)
        return [round(float(first),4),round(float(d[-1]),4),*q[0].astype(int).tolist(),pack(np.diff(q,axis=0))]
    b=math.floor(begin/10)*10
    return dict(S=rail(a.s,a.p,begin),N=rail(a.n,a.q,a.sn(begin)),
                height=[b//10,pack(a.h(a.step[a.step>=b])*100)])

def metadata(a,xr,begin):
    # 標高是地形約束估計的軌頂。25 m 以下的地形起伏不拿來推牽引坡度。
    s0=math.floor(begin/TL)*TL
    ss=np.arange(s0,math.ceil(a.max/40)*40+1,40)
    sn=a.sn(ss)
    grade=[]
    u=np.unique(np.r_[begin,np.arange(s0+200,a.max,200),a.max])
    if a.k=='K':u=np.unique(np.r_[u,a.ts[1]])
    u=u[u>=begin];h=np.interp(u,a.step,a.track)
    for l,r,g in zip(u,u[1:],np.diff(h)/np.diff(u)):
        if r-l<1:continue
        grade.append([round(l,1),round(r,1),round(float(g)*1000,1)])
    st=[v for n,v in a.stations.items() if v['s']>=begin]
    return dict(start=round(begin,4),SL=round(a.max,4),NL=round(a.n[-1],4),
        st=st,mt=[[l,r,'bore',n]for (l,r),n in zip(a.ts,TUBE[a.k],strict=True)if l>=begin-.01],
        br=[[l,r]for l,r in a.bs if r>=begin],
        xr=[[p['s'],p['sn']]for p in xr],single=a.meta['single'],cv=curves(a),grades=grade,
        nf=dict(s0=s0,st=40,n=np.round(sn,3).tolist()))

def build():
    raw=json.loads((WORK/'rail.json').read_text())
    roads=[];lines=[]
    with (WORK/'context.ndjson').open()as f:
        for line in f:
            i,t,p=json.loads(line)
            if 'highway' in t and not (t.get('bridge') or t.get('tunnel')):
                lines.append(LineString(p));roads.append(t)
    tree=STRtree(lines)
    ref={};geo={};summary=[];yards=[]
    for k in KEYS:
        a=Axis(k).read();begin=FORK if k=='C' else a.min
        yards.extend(arrange(a,raw))
        xr=crossings(a,raw,roads,tree)
        write(WORK/f'{k}-stations.json',a.stations)
        write(WORK/f'{k}-crossings.json',xr)
        for x in xr:
            summary.append((k,x['label'],x['s'],x['sn'],x['w'],'/'.join(str(i)for i in x['ids'])))
        d=ref[k]=metadata(a,xr,begin);geo[k]=geometry(a,begin)
        print(k,'站',len(d['st']),'道口',len(xr),'曲線',len(d['cv']),'最小半徑',min(x[2]for x in d['cv']))
    with (WORK/'yards.csv').open('w')as f:
        w=csv.writer(f);w.writerow('線 站 相對S側 入口估計 平行起 平行迄 出口估計 候選節點1 候選節點2 乘降面推定'.split());w.writerows(yards)
    write(SRC/'H/ref/west.json',ref)
    ln=OUT/'line.json'
    obj=json.loads(ln.read_text());obj['west']=geo
    write(ln,obj)
    with (WORK/'crossings.csv').open('w')as f:
        writer=csv.writer(f);writer.writerow(['線','圖資名','S 交點','N 交點','路幅推定','OSM node']);writer.writerows(summary)

if __name__=='__main__':build()
