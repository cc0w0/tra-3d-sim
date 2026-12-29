import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 12/29 改點後時刻表：臺鐵開放資料 2027/1/6（平日）、1/9（週六）、1/10（週日）→ TT 列
import json,re,collections
B=(R3D+'/素材/in17/tt/原始檔/')
st={s.get('stationCode') or s.get('StationCode'):(s.get('stationName') or s.get('StationName')) for s in json.load(open(B+'車站基本資料.json',encoding='utf-8-sig'))}
t=open((R3D+'/tra_sim.html')).read();i=t.index('const TT=[[');OLD=json.loads(t[i+9:t.index('\n',i)].rstrip().rstrip(';'));old={r[0]:r for r in OLD}
if __name__=='__main__':
    print(len(st),list(st.items())[:5])
    x=collections.Counter();D={}
    for d in('20270106','20270109','20270110'):
        for T in json.load(open(B+d+'.json',encoding='utf-8-sig'))['TrainInfos']:D.setdefault(T['Train'],{})[d]=T
    df=[n for n,v in D.items() if len({json.dumps([(q['Station'],q['ARRTime'],q['DEPTime']) for q in T['TimeInfos']]) for T in v.values()})>1];print('三天時刻不同',len(df),df[:40])
    for n,v in D.items():
        T=list(v.values())[0];x[(T['CarClass'],old.get(n,[0,0,'無','無'])[3])]+=1
    for k,c in sorted(x.items()):print(k,c)
    lost=[n for n in old if n not in D];new=[n for n in D if n not in old];print('舊有新無',len(lost),lost[:80]);print('新有舊無',len(new),new[:120])
    fm=lambda s:s[:2]+s[3:5]+('' if s[6:]=='00' else s[6:])
    DAY={'20270106':1,'20270109':2,'20270110':4};EX={'20270109':'6085 6687 6629 6630 6676 6677','20270110':'6087 6555 6557 6616 6629 6630 6676 6677'}
    KT={'1101':'自強 太魯閣','1107':'普悠瑪'}
    out=[];chg=[];seg=[];same=0
    for n,v in D.items():
        m=sum(DAY[d] for d in v if n not in EX.get(d,'').split())
        if not m:continue
        T=list(v.values())[0];Q=sorted(T['TimeInfos'],key=lambda q:int(q['Order']));S=','.join(f"{st[q['Station']].replace('台','臺') if st[q['Station']] not in ('台',) else st[q['Station']]} {fm(q['ARRTime'])} {fm(q['DEPTime'])}" for q in Q);o=old.get(n)
        if o:
            nm=lambda s:[x.split(' ')[0] for x in s.split(',')]
            if o[6]!=S:chg.append((n,'站不同' if nm(o[6])!=nm(S) else '時刻不同',o[6][:160],S[:160]))
            else:same+=1
        out.append([n,m,T,S])
    print('列',len(out),'與舊表完全相同',same,'有變',len(chg));print(collections.Counter(c[1] for c in chg))
    for c in chg[:6]:print(c)
    print([ (n,T['CarClass'],T['Line'],T['LineDir'],S) for n,m,T,S in out if n not in old])
    print('只在週六日',[n for n,m,T,S in out if m&1==0],'只在平日',[n for n,m,T,S in out if m==1])
    L3=('south','southlink','taitung');miss=[];nm=lambda s:[x.split(' ')[0] for x in s.split(',')];R=0;ts=[]
    for n,m,T,S in out:
        o=old.get(n)
        if not o or not any(p.split(':')[0].replace('~r','') in L3 for p in o[5].split(';')):continue
        R+=1;A=set(nm(S))
        for p in o[5].split(';'):
            a=p.split(':')
            if a[0].replace('~r','') in L3:
                for e in a[1:]:
                    if e not in A:miss.append((n,p,e,[x for x in o[6].split(',') if x.split(' ')[0]==e]))
        if nm(S)!=nm(o[6]):
            d=[x for x in nm(o[6]) if x not in A],[x for x in A if x not in nm(o[6])]
            ts.append((n,)+d)
    print('3D 車次',R,'端點缺',len(miss),miss[:12]);print('停站差',len(ts),ts[:60])
    s2=lambda x:int(x[:2])*3600+int(x[2:4])*60+int((x[4:6] or 0));f2=lambda t:(lambda t:'%02d%02d'%(t//3600,t//60%60)+('' if t%60==0 else '%02d'%(t%60)))(int(round(t))%86400)
    NEW=[];M1={'1002':('普通','區間快 EMU700（逢週六、日及例假日停駛）','emu700','樹林→七堵','north~r:樹林:七堵'),'2011':('普通','區間車 EMU800','local','三義→彰化','north:三義:彰化'),'2012':('普通','區間車 EMU800','local','彰化→三義','north~r:彰化:三義')}
    idx={r[0]:i for i,r in enumerate(OLD)}
    for n,m,T,S in sorted(out,key=lambda q:idx.get(q[0],9999)):
        S=S.replace('臺北-環島','臺北');o=old.get(n);X=[x.split(' ') for x in S.split(',')]
        if not o:
            if n in M1:
                a=M1[n];NEW.append([n,a[0] if a[0]!='普通' else ('區間快' if n=='1002' else '區間'),a[1],a[2],a[3],a[4],S,0,m])
            continue
        O=[x.split(' ') for x in o[6].split(',')];need={e for p in o[5].split(';') for e in p.split(':')[1:]};have={x[0] for x in X}
        for i,x in enumerate(O):
            if x[0] in need and x[0] not in have:
                a=next((O[j] for j in range(i-1,-1,-1) if O[j][0] in have),None);b=next((O[j] for j in range(i+1,len(O)) if O[j][0] in have),None)
                if not a or not b:print('補不到',n,x);continue
                A=next(q for q in X if q[0]==a[0]);B_=next(q for q in X if q[0]==b[0]);u0,u1,ut=s2(a[2]),s2(b[1]),s2(x[1]);u1+=86400*(u1<u0);ut+=86400*(ut<u0);v0,v1=s2(A[2]),s2(B_[1]);v1+=86400*(v1<v0);t_=f2(v0+(v1-v0)*(ut-u0)/max(1,u1-u0));X.insert(X.index(A)+1,[x[0],t_,t_]);have.add(x[0])
        od=X[0][0]+'→'+X[-1][0];lab=o[2]
        lab=re.sub(r'（民國[^）]*）','',lab)
        if m==7:lab=re.sub(r'（逢[^）]*）','',lab)
        elif '逢' not in lab:lab+='（%s）'%'、'.join(w for b,w in((1,'平日'),(2,'週六'),(4,'週日')) if m&b)
        NEW.append([n,o[1],lab,o[3],od,o[5],','.join(' '.join(x) for x in X),0,m])
        e=[p for p in o[5].split(';') for q in p.split(':')[1:] if q not in have]
        if e:print('段端點不在停站',n,e,od)
    json.dump(NEW,open((R3D+'/H/ref/tt.json'),'w'),ensure_ascii=False,separators=(',',':'));print('輸出',len(NEW),[r for r in NEW if r[0] in('5898','161','421','1')])
