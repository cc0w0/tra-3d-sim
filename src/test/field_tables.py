"""從 3D DBG 執行結果重建速限、彎道和中性區比較。重跑方式見 verification/limits。"""
import argparse
import bisect
import csv
import io
import json
from pathlib import Path
from loopmeet import launch, sync_playwright

ROOT = Path(__file__).resolve().parents[1] / 'verification/limits'
LINES = ('taitung', 'suao', 'north', 'sea', 'cheng', 'south', 'southlink')
DIRECTIONS = ('逆行', '順行')
CLASSES = ['機車', '電柴聯', '普悠瑪', '太魯閣', '推拉', '貨運']
# 與 2afa53f2 相同的公開車輛設定。貨車長度另依各機車及貨種組合建立。
READ = """id=>{
 __ll(id);
 return __ev(`(()=>{
  const m=R3.map,round=x=>+x.toFixed(3),S=p=>round(W3.sOf(m.p2t(p)));
  const cars=Object.entries(TRAINS).filter(([k])=>k!=='freight');
  for(const loco of Object.keys(FLOCO))for(const kind of Object.keys(FKIND))
    cars.push([loco+'-'+kind,makeFreight(loco,kind)]);
  const motor=cars.filter(([,t])=>!(t.diesel||t.de)&&t.pantos.length>0);
  const positions=t=>[t.len*Math.min(...t.pantos),t.len*Math.max(...t.pantos)];
  const st=STOPS.map(q=>[q.n,q.i,S(q.pos),round(q.pos)]);
  const ls=[],pos=[],v=[LIMO,LIM,LIMP,LIMT,LIMPP,LIMF];
  for(let i=0;i<NS;i++){
    pos.push(S(i*SEG));
    if(!i||v.some(a=>a[i]!==a[i-1]))ls.push([i,pos[i],...v.map(a=>a[i])]);
  }
  const curves=(CUR.curves||[]).map(([a,l,r,d])=>{
    const p=OFF+a*1000,q=OFF+(a+l+.14)*1000;
    return [S(p),S(q),r,d,segOfZ(p),segOfZ(q)];
  });
  let checks=0,excluded=0;
  for(const [id,t] of cars)for(const z of XINGS){
    checks++;
    const [front,rear]=positions(t);
    const risk=!(t.de||t.diesel)&&t.pantos.length&&NEUTRAL.some(n=>{
      // 不只查停在道口前 50 m。從首次發出警報到停車，整段任一點都可能停下。
      const p=Math.max(z-1300,n.a+front);
      return p<=z && p-rear<n.b;
    });
    if(risk)excluded++;
    if(!!risk===crossingCanRestart(t,z))throw Error(id+' 道口防護 '+z);
  }
  const neutral=NEUTRAL.map(n=>{
    const p=(n.a+n.b)/2;
    if(Math.abs(n.b-n.a-5.162)>.0001)throw Error(n.name+' 絕緣器長度');
    let min=Infinity,who='',station='';
    for(const [id,t]of motor){
      const [a,b]=positions(t);
      for(const stop of STOPS){
        const q=stop.pos-soOf(t,stop);
        const gap=Math.max(n.a+a-q,q-n.b-b);
        if(gap<min){min=gap;who=id;station=stop.n}
        if(gap<=0)throw Error([CUR.id,n.name,id,stop.n,'對標時跨區']);
      }
    }
    return {n:n.name,p:round(p),s:S(p),min:round(min),who,station};
  });
  const xr=XINGS.filter(x=>x>st[0][3]-500&&x<st.at(-1)[3]+250).map(x=>[S(x),round(x)]);
  const motorDims=motor.map(([name,t])=>[name,...positions(t)]);
  return {st,ls,pos,curves,neutral,xr,checks,excluded,motorDims,count:cars.length,seg:SEG};
 })()`)
}"""


def take():
    with sync_playwright() as pw:
        b, p, errors = launch(pw, 660, 360)
        try:
            data = {k+suffix:p.evaluate(READ, k+suffix) for k in LINES for suffix in ('', '~r')}
            assert not errors, errors[:2]
            return data
        finally:
            b.close()


def columns():
    return [label+k for label in ('原', '新') for k in CLASSES]


def name(k):
    return [k.split('~')[0], DIRECTIONS['~r' in k]]


def section(v, s):
    points = sorted((p, n) for n, _, p, *_ in v['st'])
    j = bisect.bisect_right([p for p, _ in points], s)
    return '–'.join(n for _, n in points[max(j-1,0):j+1])


def footprint(q, p):
    if q is None:
        return ['','']
    return [q[0], round(abs(q[1]-p), 1)]


def values(v):
    result = [None]*len(v['pos'])
    for (start, _, *speeds), end in zip(v['ls'], [q[0] for q in v['ls'][1:]]+[len(result)]):
        result[start:end] = [speeds]*(end-start)
    return result


def blocked(v, p, x):
    return [k for k, front, back in v['motorDims']
            if x >= p-2.581+front and x-1300 < p+2.581+back]


def produce(old, data):
    bands, turns, phase, trials = [], [], [], []
    changed = set()
    for k,v in data.items():
        prev = old[k]
        assert prev['pos'] == v['pos'] and v['seg'] == 10
        assert [q[:6] for q in prev['curves']] == v['curves']
        old_v, new_v = values(prev), values(v)
        lo = max(0, int(v['st'][0][3]//10))
        hi = min(len(new_v), int(v['st'][-1][3]//10)+1)
        assert all(0 < min(row) <= max(row) <= 130 for row in new_v[lo:hi])
        breaks = {i for a in [prev,v] for i,*_ in a['ls'] if lo<i<hi}
        start = lo
        for end in sorted(breaks|{hi}):
            a,b = old_v[start], new_v[start]
            s,t = v['pos'][start],v['pos'][end-1]
            mid = (s+t)/2
            desc = '四級皆130' if min(b[:4])==130 else '共同限制' if len(set(b[:4]))==1 else '分級'
            bands.append(name(k)+[section(v,mid),start,end-1,s,t,*a,*b,desc,int(a!=b)])
            if a!=b:
                if k.startswith('south') or k.startswith('cheng'):
                    raise ValueError((k, '本批未更動此線限速',s,a,b))
                if k.startswith(('taitung','suao')) and 599000<=mid<=613800:
                    assert a[1]==b[1], (k,s,'宜蘭到頭城電聯')
            start=end
        for s,t,r,_,i,j in v['curves']:
            a,b = old_v[(i+j)//2],new_v[(i+j)//2]
            delta = sum(x!=y for x,y in zip(old_v[i:j+1],new_v[i:j+1]))
            turns.append(name(k)+[section(v,(s+t)/2),s,t,r,i,j,*a,*b,delta])
        prev_n={q['n']:q for q in prev['neutral']}
        assert len(prev_n)==len(v['neutral'])
        for n in v['neutral']:
            prior=prev_n[n['n']]
            if abs(prior['s']-n['s'])>1:
                changed.add(n['n'])
            p=n['p']
            left=max((x for x in v['xr'] if x[1]<p),key=lambda e:e[1],default=None)
            right=min((x for x in v['xr'] if x[1]>=p),key=lambda e:e[1],default=None)
            before=min((x for x in v['xr'] if x[1]>=prior['p']),key=lambda e:e[1],default=None)
            risk=blocked(v,p,right[1]) if right else []
            phase.append(name(k)+[n['n'],prior['s'],n['s'],round(n['s']-prior['s'],1),
                          *footprint(before,prior['p']),*footprint(left,p),*footprint(right,p),
                          len(risk),n['station'],n['who'],round(n['min'],1)])
            for sx, x in v['xr']:
                for code in blocked(v,p,x):
                    trials.append(name(k)+[n['n'],n['s'],sx,round(x-p,1),code])
    print('比較區段',len(bands),'變更段',sum(row[-1] for row in bands),
          '曲線',len(turns),'有格子變更',sum(row[-1]>0 for row in turns))
    print('中性區',len(phase),'不同名稱',len({q[2] for q in phase}),'校正',len(changed),
          '前方300m內有道口',sum(q[11]!='' and q[11]<300 for q in phase))
    print('車輛組合',data['north']['count'],'有弓',len(data['north']['motorDims']),
          '道口核對',sum(v['checks'] for v in data.values()),
          '排除',sum(v['excluded'] for v in data.values()),'站間排除明細',len(trials))
    common = ['路線','方向','站間']
    return {
        'bands.csv':(common+['首格','末格','首格S','末格S']+columns()+['分類','變更'],bands),
        'curves.csv':(common+['起S','迄S','半徑','首格','末格']+columns()+['變更格數'],turns),
        'phase.csv':(['路線','方向','中性區','原S','新S','位移S','原前方道口S','原前方距離m',
            '新後方道口S','新後方距離m','新前方道口S','新前方距離m','前方道口排除數',
            '最近對標車站','其車種','弓跨區邊界最小間距m'],phase),
        'blocked.csv':(['路線','方向','中性區','中性區S','道口S','中心距m','排除車種'],trials),
    }


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--save', type=Path, help='只擷取當前 DBG 的 JSON')
    p.add_argument('--before', type=Path, help='基準版本 --save 的 JSON')
    p.add_argument('--out', type=Path, help='指定寫入資料夾，省略時只驗證')
    args=p.parse_args()
    if not (args.save or args.before):
        p.error('請指定 --save 或 --before')
    data=take()
    if args.save:
        args.save.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
    if args.before:
        for key, (fields,rows) in produce(json.loads(args.before.read_text()),data).items():
            txt=io.StringIO()
            writer=csv.writer(txt,lineterminator='\n')
            writer.writerow(fields)
            writer.writerows(rows)
            if args.out:
                args.out.mkdir(parents=True,exist_ok=True)
                (args.out/key).write_text(txt.getvalue())
            else:
                assert (ROOT/key).read_text()==txt.getvalue(), '比較表過期 '+key


if __name__=='__main__':
    main()
