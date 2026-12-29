// 平交道外的道路。山區圖磚為免一般馬路蓋住鋼軌，在 mt2 會切除近軌路點。
// 以留下的街道端點、路幅和坡度續接道口，無需另存一份路網。索引只用於建模。
const linkRoads=(()=>{
  const clamp=x=>Math.min(1,Math.max(0,x));
  const delta=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const deck=-.19;

  // 從離開鐵路的一端接續同一條街。豐村、北埔及佳林的路口由數段折線組成。
  function chain(roads,first,reversed,used){
    const points=[],items=[];
    let r=first,rev=reversed,length=0;
    while(r){
      items.push(r);
      for(let j=points.length?1:0;j<r.p.length;j++){
        const i=rev?r.p.length-j-1:j,p=[...r.p[i],r.y[i]+.1];
        if(points.length){
          const l=delta(p,points[points.length-1]);
          if(l<.01)continue;
          length+=l;
        }
        points.push(p);
      }
      if(points.length<2||length>62||items.length>=4)break;
      const u=points[points.length-2],v=points[points.length-1],len=delta(u,v);
      let best=.54,next=null;
      for(const other of roads){
        if(items.includes(other)||used.has(other)||other.f||other.p.length<2||Math.abs(other.w-r.w)>1)continue;
        for(const dir of [false,true]){
          const end=other.p[dir?other.p.length-1:0];
          if(delta(end,v)>.31)continue;
          const w=other.p[dir?other.p.length-2:1];
          const score=((v[0]-u[0])*(w[0]-v[0])+(v[1]-u[1])*(w[1]-v[1]))/(len*delta(w,v));
          if(score>best){next=other;rev=dir;best=score}
        }
      }
      r=next;
    }
    return {points,items};
  }

  // 1:43:48～1:43:54.7 龍鎮出洞至龍潭前，公路在左側高架上。
  // 原道路高程取到了河岸，先沉到橋下、再以超過兩成的坡度爬上洞頂。
  function longtan(t){
    const road=t.mt.rd.find(r=>r.w===4.3&&Math.abs(ptN(t,...r.p[0])-660516)<2);
    if(!road)return;
    const levels=[[660216,6.67],[660290,.33],[660394,.17],[660438,.39],[660516,road.y[0]]];
    function height(s){
      let i=1;while(i<levels.length-1&&s>levels[i][0])i++;
      const [a,h]=levels[i-1],[b,k]=levels[i];
      return h+(k-h)*clamp((s-a)/(b-a));
    }
    const p=[],y=[];
    for(let i=0;i<road.p.length;i++){
      const s=ptN(t,...road.p[i]);
      if(s<660216)continue;
      road.y[i]=height(s);
      if(s<660270||s>660476)continue;
      p.push(road.p[i]);y.push(road.y[i]);
    }
    if(p.length<2)return;
    for(const c of t.car){
      const [s,x]=offS(t,c);
      if(s<660216||s>660516||x> -4||x< -32)continue;
      if(road.p.some(q=>delta(c,q)<6.7))c[3]=height(s)+.087-GY;
    }
    // 末端繞過洞門左側，讓近軌山坡落至橋底，保留洞頂和右側原地形。
    for(const [a,b,k,,,A,B,split] of t.mt.st){
      if(split||k!=='t'||b<660440||a>660530)continue;
      for(const [s,h] of [[a,A],[b,B]])for(let i=0;i<=5;i++){
        const x=OF9[10-i],center=17.62+(s-660441)*.1;
        if(x>=center-5.4)h[i]=Math.min(h[i],height(s)-1.39);
      }
    }
    // 植栽標高沿用改過的斷面，原本位於洞頂的樹不可留在半空中。
    t.mt.T=t.mt.T.filter(tree=>{
      const [s,x]=offS(t,tree);
      if(s<660430||s>660552||x> -10||x< -52)return true;
      if(road.p.some(q=>delta(tree,q)<5.85))return false;
      const ground=mtY(t,s,x);
      if(ground!=null)tree[4]=Math.min(tree[4],ground+1);
      return true;
    });
    const w=road.w/2+.22,shade=[.389,.393,.371];
    ribbon('conc',p,y,-.74,-w,w,[1,6],shade,[0,-1,0]);
    for(const d of [-1,1]){
      const n=([x,z])=>[x*d,0,z*d];
      ribbon('conc',p,y,-.76,w*d,w*d,[1,5],shade,n,.29);
      ribbon('conc',p,y,.29,w*d,(w-.29)*d,[1,5],[.61,.597,.548]);
    }
    for(let i=1;i<p.length;i+=3){
      const [x,z]=p[i];
      cylz('conc',x,z,y[i]-14,y[i]-.73,.81,.81,shade,9);
    }
    const row=t.cat.find(v=>Math.abs(ptN(t,v[0],v[1])-660435)<.5);
    if(row){
      const [x,,z,q]=LF(t,660443.45,0);
      row.splice(0,4,x,z,q.nx,q.nz);
    }
  }

  // 瑞芳兩處的接近平面道路曾被當成獨立的高架橋。明燈路沿線接回左側
  // 街口，逢甲路右邊則由平交道起坡，至站前跨線橋才接上原橋面。
  function streetLevels(t){
    if(!t.mt)return;
    if(t.s[0]===660000)longtan(t);
    // 臺鐵 2026/12/29 公開表，瑞芳街路寬 12 m、暖暖街 8 m。
    // 圖資中留下的是接入支路的寬度，保留該值以辨認對應折線。
    for(const g of t.XG){
      const width={661563:12,668743:8}[Math.round(g.s)];
      if(width){g.mapWidth=g.w;g.w=width}
    }
    if(t.s[0]===501600){
      // 佳林村是三股斜交。右側支柱距主股 11 m，不能按雙股的 3 m 估算。
      const row=t.cat.find(p=>Math.abs(ptN(t,p[0],p[1])-503750.63)<1);
      if(row){
        const [x,,z,q]=LF(t,503765,0);
        row.splice(0,4,x,z,q.nx,q.nz);
      }
    }
    if(t.s[0]===600000||t.s[0]===602400){
      // 宜蘭至四城。保留田埂和實測建物，撤掉與水田重疊的推估房屋和樹片。
      const outside=p=>{
        const [s,o]=offS(t,p);
        return !(s>601687&&s<602180&&o< -11&&o> -114||
          s>601648&&s<602161&&o>15&&o<109||s>603056&&s<603319&&o< -11&&o> -86);
      };
      t.mt.H=t.mt.H.filter(p=>outside(p)&&outside(p.slice(4,6)));
      t.mt.T=t.mt.T.filter(outside);
    }
    // 逢甲路店面和俊英街紅頂店面前有平坦的街角，粗高程會把騎樓埋住。
    if(t.s[0]===660000||t.s[0]===705600){
      const feng=t.s[0]===660000,lo=feng?660770:706144,hi=feng?660868:706221;
      for(const [a,b,k,,,A,B,split] of t.mt.st){
        if(k!=='o'||split||b<lo||a>hi)continue;
        for(const [s,Y] of [[a,A],[b,B]]){
          const f=clamp(Math.min(s-lo,hi-s)/16);
          for(let j=4;j<11;j++){
            const o=OF9[10-j],target=-.57+Math.max(0,o-15)*.165;
            Y[j]+=Math.min(0,target-Y[j])*f;
          }
        }
      }
      t.mt.T=t.mt.T.filter(p=>{
        const [s,o]=offS(t,p);
        return !(s>lo+9&&s<hi-8&&o< -4&&o> -25);
      });
      t.mt.H=t.mt.H.filter(p=>{
        const [s,o]=offS(t,p);
        return !(s>lo+6&&s<hi-4&&o< -7&&o> -25);
      });
    }
    if(t.s[0]===705600){
      // 俊英街斜穿兩股，舊推估的腕臂柱正好立在道路上。
      const row=t.cat.find(p=>Math.abs(ptN(t,p[0],p[1])-706151.8)<.5);
      if(row){
        const [x,,z,q]=LF(t,706174.1,0);
        row.splice(0,4,x,z,q.nx,q.nz);
      }
    }
    if(t.s[0]!==657600&&t.s[0]!==660000)return;
    const m=t.mt;
    m.ov=m.ov.filter(r=>{
      const start=Math.round(r.s),n=r.p.length;
      if(start===659659){
        for(let j=0;j<n;j++){
          const [s]=offS(t,r.p[j]),w=clamp((s-659716)/135);
          r.y[j]=r.y[j]*(1-w)+deck*w;
        }
        return true;
      }
      if(start!==659899&&start!==659851&&start!==660813)return true;
      const hill=start===660813;
      const y=r.p.map((p,i)=>{
        const w=clamp((offS(t,p)[0]-660814)/82);
        return (hill?deck+(r.y[n-1]-deck)*w:deck)-.1;
      });
      m.rd.push({p:r.p,y,w:hill?10.8:r.w,k:hill?1:0,f:0});
      return false;
    });
  }

  // 一出柵欄即是丁字路口，街道的方向與鐵路相同，不能把引道穿過街口再向前延伸。
  function junction(g,dir,edge,skew){
    const s=Math.round(g.s);
    if(!(s===611997&&dir<0||s===659867&&dir>0||s===660812&&dir<0||
        s===661563||s===668743&&dir<0))return;
    const start=edge+7+skew+.36;
    const path=[[g.p[0]+g.d[0]*dir*start,g.p[1]+g.d[1]*dir*start,deck]];
    return {dir,path,start,edge,skew,terminal:true};
  }

  function join(t,g,dir,side,used){
    const [x,z]=g.p,[dx,dz]=g.d,roads=t.mt.rd,q=gat('S',g.s);
    const u=dir*dx,v=dir*dz,along=p=>(p[0]-x)*u+(p[1]-z)*v;
    const sn=Math.max(.31,Math.abs(q.nx*dx+q.nz*dz)),cs=q.dx*dx+q.dz*dz;
    const skew=Math.abs(cs)*g.w/(2*sn),edge=side*dir+1.75/sn;
    const endAt=junction(g,dir,edge,skew);
    if(endAt)return endAt;
    // 第一個正交斷面要在斜向鋪面的最遠頂點之外，避免南澳和三棧橋北的路肩折返。
    const start=edge+7+skew+2.5;
    const a=[x+u*start,z+v*start,deck];
    let score=Infinity,first,rev;
    for(const r of roads){
      const narrow=Math.round(g.s)===659867&&dir<0;
      if(used.has(r)||r.f||r.p.length<2||Math.abs((g.mapWidth??g.w)-r.w)>(narrow?2.1:.59))continue;
      for(const d of [false,true]){
        const p=r.p[d?r.p.length-1:0],n=r.p[d?r.p.length-2:1];
        const s=along(p),o=Math.abs((p[0]-x)*v-(p[1]-z)*u);
        if(s<2.1||s>edge+29||o>g.w+1)continue;
        const dot=(along(n)-s)/Math.max(.01,delta(n,p));
        if(dot<.31)continue;
        const dist=s+1.5*o+3*Math.abs(g.w-r.w)-3*dot;
        if(dist<score){score=dist;first=r;rev=d}
      }
    }
    if(!first)return;
    const {points,items}=chain(roads,first,rev,used);
    // 斜交處若立即轉到第一個殘留路點，內側路緣會自交。至少留三個路幅過渡。
    let at=points.findIndex(p=>along(p)>start+Math.max(15,g.w*3.45)&&delta(p,a)>22);
    if(at<0)at=points.length-1;
    const end=points[at],n=points[Math.min(points.length-1,at+1)],prev=points[Math.max(0,at-1)];
    if(!end||at<1||along(end)<start+1||delta(a,end)<6)return;
    const len=delta(a,end),l=delta(prev,n)||1;
    const h=Math.min(len*.36,19),b=[a[0]+h*u,a[1]+h*v];
    const c=[end[0]-(n[0]-prev[0])*h/l,end[1]-(n[1]-prev[1])*h/l];
    const path=[a],steps=Math.ceil(len/1.91);
    for(let i=1;i<steps;i++){
      const f=i/steps,w=1-f;
      const coord=j=>w**3*a[j]+3*w*w*f*b[j]+3*w*f*f*c[j]+f**3*end[j];
      path.push([coord(0),coord(1),deck+f*(end[2]-deck)]);
    }
    path.push(...points.slice(at));
    // 保持第一段垂直路幅，梁下接縫和一般道路共用完全相同的端點。
    const d1=delta(path[1],a);
    path[1][0]=a[0]+d1*u;path[1][1]=a[1]+d1*v;
    let length=0;
    for(let j=1;j<path.length;j++){
      const p=path[j],last=path[j-1],d=delta(p,last);
      length+=d;
      if(length>126)break;
      const [s,o]=offS(t,p),y=mtY(t,s,o);
      const target=y==null?p[2]:Math.max(p[2],y+.13);
      const newY=Math.max(last[2]-d*.08,Math.min(last[2]+d*.08,target));
      p[2]+=(newY-p[2])*clamp((126-length)/27);
    }
    for(const r of items)used.add(r);
    const rd={...first,p:path.map(p=>[p[0],p[1]]),y:path.map(p=>p[2]-.1),w:g.w};
    return {rd,path,dir,start,edge,skew};
  }

  // 同一條折線也用於整平路基、排除樹叢和放置停等車輛。
  function segment(list,a,b,half){
    const x=a[0],z=a[1],u=b[0]-x,v=b[1]-z,k=u*u+v*v;
    if(k<.0001)return;
    list.push({x,z,u,v,k,h:a[2],s:b[2]-a[2],half,
      x0:Math.min(x,b[0])-half,x1:Math.max(x,b[0])+half,
      z0:Math.min(z,b[1])-half,z1:Math.max(z,b[1])+half});
  }
  const cell=(x,z)=>Math.floor(x/16)*8192+Math.floor(z/16);
  function index(list){
    const cells=new Map;
    for(const r of list){
      for(let i=Math.floor((r.x0-10)/16);i<=Math.floor((r.x1+10)/16);i++)
        for(let j=Math.floor((r.z0-10)/16);j<=Math.floor((r.z1+10)/16);j++){
          const k=i*8192+j;
          if(!cells.has(k))cells.set(k,[]);
          cells.get(k).push(r);
        }
    }
    return cells;
  }
  function surface(cells,x,z,pad,full=false){
    const list=cells?.get(cell(x,z));
    if(!list)return null;
    let best=Infinity,y=null;
    for(const r of list){
      if(x<r.x0-pad||x>r.x1+pad||z<r.z0-pad||z>r.z1+pad)continue;
      const a=x-r.x,b=z-r.z,f=clamp((a*r.u+b*r.v)/r.k);
      const d=(a-f*r.u)**2+(b-f*r.v)**2;
      if(d>=(r.half+pad)**2||d>=best)continue;
      best=d;y=full?{r,f,y:r.h+r.s*f,d:Math.sqrt(d)}:r.h+r.s*f;
    }
    return y;
  }
  function prepare(t){
    if(!t.mt||!t.XG?.length||brOn&&t.s[0]<580800)return;
    const used=new Set(),add=[],list=[];
    for(const g of t.XG){
      if(g.s<500608||g.s>707446)continue;
      const rails=g.t,places={};
      for(const dir of [-1,1]){
        const route=join(t,g,dir,dir<0?rails[0]:rails[rails.length-1],used);
        if(!route)continue;
        places[dir]=route;
        if(route.rd)add.push(route.rd);
        const half=g.w/2,path=route.path;
        segment(list,[...g.p,-.02],path[0],half);
        for(let i=1;i<path.length;i++){
          segment(list,path[i-1],path[i],half);
          if(delta(path[i],g.p)>132)break;
        }
      }
      g.approaches=places;
    }
    if(!list.length)return;
    t.mt.rd=t.mt.rd.filter(r=>!used.has(r)).concat(add);
    // 羅莊路與新生路二的岔口在長折線中段，瑞芳街轉彎後還要接下一段路。
    // 每輪先記下原有路面，避免結果取決於圖磚內道路排列順序。
    const tied=new Set(add);
    for(const range of [38,48]){
      const entrances=index(list);
      for(const r of t.mt.rd){
        if(tied.has(r)||r.f||r.p.length<2)continue;
        const distance=[],ties=[],last=r.p.length-1;
        for(let k=0;k<=last;k++){
          const p=r.p[k],end=k===0||k===last;
          if(!t.XG.some(g=>g.approaches&&delta(p,g.p)<range))continue;
          const y=surface(entrances,p[0],p[1],end?2.2:.21);
          if(y===null||Math.abs(y-r.y[k])>5)continue;
          if(r.k>1&&end)r[k===0?'openFirst':'openLast']=true;
          ties.push({k,y});
        }
        if(!ties.length)continue;
        tied.add(r);
        // 從每個交點往兩端沿路長調坡。多個路口共用時選最近的一個。
        for(const {k,y} of ties){
          distance[k]={d:0,y};
          for(const direction of [-1,1]){
            let d=0;
            for(let i=k+direction;i>=0&&i<=last&&d<46;i+=direction){
              d+=delta(r.p[i],r.p[i-direction]);
              if(distance[i]&&distance[i].d<=d)break;
              distance[i]={d,y};
            }
          }
        }
        for(let i=0;i<=last;i++){
          if(!distance[i])continue;
          const {d,y}=distance[i],p=r.p[i];
          const height=surface(entrances,p[0],p[1],.21)??y;
          r.y[i]+=(height-.132-r.y[i])*clamp((42-d)/31);
          if(i&&distance[i-1])segment(list,[...r.p[i-1],r.y[i-1]+.1],[...p,r.y[i]+.1],r.w/2);
        }
      }
    }
    t.roadCuts=index(list);
    homes(t);
    const old=[];
    for(const r of used)for(let j=1;j<r.p.length;j++)
      segment(old,[...r.p[j-1],r.y[j-1]+.1],[...r.p[j],r.y[j]+.1],r.w*.5);
    const oldLanes=index(old);
    t.car=t.car.filter(p=>{
      const prior=surface(oldLanes,p[0],p[1],1,true);
      if(!t.XG.some(g=>delta(p,g.p)<117))return true;
      if(!prior&&!t.XG.some(g=>delta(p,g.p)<25))return true;
      const current=surface(t.roadCuts,p[0],p[1],.05,true);
      if(!current)return false;
      const {r,f,y}=current,dir=r.u*Math.sin(p[2])+r.v*Math.cos(p[2])>0?1:-1;
      const heading=Math.abs(r.u*Math.sin(p[2])+r.v*Math.cos(p[2]))/Math.sqrt(r.k);
      if(heading<.67)return false;
      if(TDG&&TDG(p[0],p[1])<4.4)return false;
      const off=(r.half>2.55?r.half*.47:0)*dir/Math.sqrt(r.k);
      p[0]=r.x+r.u*f-r.v*off;p[1]=r.z+r.v*f+r.u*off;
      p[2]=Math.atan2(r.u*dir,r.v*dir);p[3]=y-GY;
      return !TDG||TDG(p[0],p[1])>4.65;
    });
  }
  // 馬路位置重接後，圖磚的推估房屋不能還在原來的空地上。
  // 檢查整個外牆底邊。坡腳被削低但仍落在路外的房子要補到地面的基座。
  function homes(t){
    function keep(points,base){
      let bottom=base;
      for(let i=0;i<points.length;i++){
        const a=points[i],b=points[(i+1)%points.length],n=Math.max(1,Math.ceil(delta(a,b)/2));
        for(let j=0;j<n;j++){
          const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n;
          const road=surface(t.roadCuts,x,z,6,true);
          if(!road)continue;
          if(road.d<road.r.half+.29)return false;
          bottom=Math.min(bottom,road.y-.78);
        }
      }
      if(base-bottom>.81)for(let i=0;i<points.length;i++){
        const [x,z]=points[i],[u,v]=points[(i+1)%points.length];
        quad(bl('conc',x,z),[x,bottom,z],[u,bottom,v],[u,base+.061,v],[x,base+.061,z],
          UV(0,Math.hypot(u-x,v-z)/5,0,(base-bottom)/5),null,[.313,.301,.279]);
      }
      return true;
    }
    t.mt.B=t.mt.B.filter(r=>keep(r.p,r.y));
    t.mt.H=t.mt.H.filter(r=>keep([[r[0],r[1]],[r[2],r[3]],[r[4],r[5]],[r[6],r[7]]],r[r.length-1]));
  }
  // 1:43:28.8、1:44:11.45、2:34:22.7。只補道路接回後可見的臨街面。
  // 量體、分層與深度按司機視角估計，店名、站外指標內容不清，均不填字。
  function frontage(t){
    const q=t.s[0];
    if(![657600,660000,664800,667200,705600].includes(q))return;
    linkArt.street();
    const {B,rod}=linkArt.frame(t);
    const glass=[.108,.135,.129],grey=[.428,.419,.385],white=[.782,.772,.706];
    const red=[.492,.086,.085],slate=[.189,.195,.197],green=[.126,.309,.242];
    function building(a,b,o,w,floors,tint,trim,base=-.37){
      const d=-Math.sign(o),x=o-d*w*.5,hi=base+floors*3.087;
      lbox(t,'nlCast',a,b,x-w/2,x+w/2,base-6,base,grey);
      lbox(t,'nlCast',a,b,x-w/2,x+w/2,base,hi,tint,7);
      lbox(t,'col',a-.187,b+.187,x-w/2-.24,x+w/2+.24,hi,hi+.316,trim);
      const count=Math.max(2,Math.floor((b-a)/3.74)),spacing=(b-a)/count;
      for(let i=0;i<floors;i++){
        const y=base+i*3.087;
        B(a-.08,x,y,w+.23,.154,.294,trim);
        for(let j=0;j<Math.floor(w/1.85);j++){
          const z=x-w*.5+1.08+1.83*j;
          B(a-.083,z,y+.953,1.034,1.366,.186,glass);
          B(a-.196,z,y+.896,1.19,.087,.396,trim);
          B(a-.187,z,y+.953,.048,1.368,.064,white);
        }
        for(let j=0;j<count;j++){
          const s=a+(j+.5)*spacing;
          B(s,o+d*.037,y+.94,.119,1.466,1.953,glass);
          B(s,o+d*.127,y+.924,.082,1.497,.082,grey);
          B(s,o+d*.184,y+.89,.419,.095,2.12,white);
          if(i>0&&j%2===0){
            B(s,o+d*.316,y+2.424,.693,.087,2.382,trim);
            B(s+1.32,o+d*.169,y+.856,.428,.531,.653,grey);
            B(s+1.32,o+d*.392,y+.923,.037,.372,.51,slate);
          }
        }
      }
    }
    if(q===657600){
      building(659876.8,659901.6,-6.636,4.12,3,[.481,.471,.449],grey,-.056);
      B(659883.43,-6.143,3.217,1.286,.182,12.96,red);
      for(const s of [659877.47,659883.67,659889.284])B(s,-5.704,-1.85,.124,5.095,.142,slate);
      lbox(t,'nlCast',659875.5,659932.3,8.47,8.8,-4.79,1.11,grey);
      for(let s=659876;s<659932;s+=3.706)B(s,8.482,-1.082,.438,2.372,.359,white);
    }else if(q===660000){
      // 1:43:54.7 洞肩延伸至公路邊的坡腳，下緣在軌面以下。右側兩個機箱
      // 及白桿在洞外，左側為綠色隔板和鐵網。匾額另用 observedPlaque。
      const right=nOff(660440.9),left=right*.5-10.65;
      lbox(t,'nlCast',660440.48,660443.46,left,-3.53,-8.16,-.58,[.196,.181,.169]);
      lbox(t,'nlCast',660440.56,660442.25,left-1.52,left,-3.8,.56,green);
      for(const d of [-1,1]){
        const x=d<0?-3.99:right+3.99;
        B(660440.32,x,.28,.143,.245,.122,[.89,.49,.077]);
        for(const v of [-.14,.14])rod([660440.35,x+v,.19],[660440.35,x+v,2.24],.028,grey);
      }
      B(660440.43,right+5.14,.07,.89,.87,.918,white);
      B(660439.9,right+5.14,.373,.059,.116,.086,slate);
      B(660436.43,right+5.613,-.74,.807,1.23,.631,[.281,.24,.179]);
      rod([660436.5,right+5.637,-.41],[660436.5,right+5.637,4.38],.091,white);
      rod([660436.5,right+5.637,4.18],[660436.5,right+6.13,4.18],.056,white);
      for(const side of [-1,1]){
        const x=side<0?left-.9:right+6.369;
        for(let i=0;i<6;i++){
          const u=660438.73-i*2.32;
          rod([u,x,Math.min(-1.18,(mtY(t,u,x)??-1)-.18)],[u,x,.87],.064,grey);
          if(i)rod([u,x,.87],[u+2.32,x,.87],.057,grey);
        }
      }
      building(660827,660854,8.713,5.886,6,[1.42,.881,.76],grey,.268);
      // 逢甲路左側支路及瑞芳街後方的彎道都需留足原圖資路幅。
      building(660833,660846,-11.24,8.33,5,[1.18,.981,.84],grey,.183);
      building(660780,660804,-12.397,9.71,4,[.448,.428,.385],slate);
      for(const h of [4.036,7.126,10.214]){
        B(660826.76,11.59,h+.08,5.711,.21,.632,grey);
        for(let j=0;j<15;j++)
          B(660826.469,9.236+j*.331,h+.265,.037,.734,.039,slate);
        B(660826.452,11.536,h+.97,4.799,.069,.068,slate);
        if(h>6)B(660826.59,11.46,h+2.384,5.27,.173,.957,green);
      }
      for(const s of [660827.54,660834.7,660842.14]){
        B(s,8.49,9.6,.831,.281,4.535,green);
        B(s,8.631,9.252,.56,.409,4.484,green);
      }
      lbox(t,'nlCast',660820.2,660823.72,-8.34,-5.35,-1.347,2.36,[.506,.471,.37]);
      B(660821.94,-6.845,2.357,3.659,.232,4.138,grey);
      B(660820.103,-6.806,.618,1.926,1.084,.23,glass);
      for(const x of [-7.532,-6.806,-6.08])B(660819.93,x,.585,.067,1.166,.101,white);
      for(const y of [3.11,4.12,4.69])rod([660781,-7.53,y],[660827,-7.55,y+.97],.036,slate);
      // 1:44:42.95 瑞芳街。灰屋在道口後方，橘色山牆面向路口，
      // 深灰陽台朝向軌道，右側矮牆緊貼坡腳。
      building(661578.5,661598,-10.56,9.78,7,[.387,.384,.367],slate,-.906);
      const orange=[.934,.297,.151];
      B(661578.218,-15.51,4.337,8.973,14.186,.364,orange,'nlCast');
      for(let j=0;j<4;j++)for(let k=0;k<5;k++){
        const x=-18.64+j*2.137,y=4.921+k*2.758;
        B(661578.007,x,y,1.071,1.653,.168,glass);
        B(661577.879,x,y,1.23,.088,.316,grey);
      }
      for(const s of [661582,661592.7])for(let k=0;k<6;k++){
        const y=2.2+3.072*k;
        B(s,-9.934,y,1.482,.219,4.466,slate);
        B(s,-9.295,y+.21,.137,.928,4.465,white);
        for(const d of [-1,1])B(s+d*2.17,-9.934,y+.22,1.482,.917,.145,grey);
      }
      lbox(t,'nlCast',661572,661576.82,-8.12,-4.94,-2.583,2.633,grey);
      B(661574.45,-6.57,2.61,3.74,.19,5.117,slate);
      B(661571.94,-6.36,.668,1.14,1.012,.17,glass);
      lbox(t,'nlCast',661572.4,661619,12.46,12.818,-1.66,1.18,grey);
    }else if(q===664800){
      templeGate(t);
    }else if(q===667200){
      // 1:50:18.95 暖暖街。近側鐵皮的淺色上層、右側矮屋和粉米色公寓。
      building(668717.6,668736.2,-5.45,7.18,2,[.769,.74,.663],grey,.28);
      building(668750.5,668763,-7.71,8.71,2,[.536,.505,.448],slate);
      building(668750.3,668764,15.885,8.52,2,[.477,.38,.354],grey);
      building(668766.71,668795.2,16.694,11.25,6,[1.132,.789,.695],grey);
      for(const s of [668720,668725.52,668731.04]){
        B(s,-5.02,3.011,1.37,.168,5.543,grey);
        for(let j=-3;j<=3;j++)B(s+j*.219,-5.259,4.327,.054,1.49,.039,slate);
      }
    }else{
      // 俊英街左側紅頂店面，對面沿路是樹牆。
      building(706184,706211,-7.64,12.41,2,[.926,.723,.483],red,.148);
      B(706183.377,-13.78,6.194,13.79,.574,1.584,red);
      for(const x of [-17.1,-13.95,-10.8]){
        B(706183.68,x,.084,2.77,2.949,.68,glass);
        B(706183.28,x,.18,.101,2.73,.136,white);
      }
      for(let s=706161;s<706198;s+=2.34){
        const o=14.197+rand217(s)*.85,q=gat('S',s);
        card(...PT_(t,s,o,-1.024),q.dx,q.dz,6.52,6.816+rand217(s+1)*2.31,'B',0,1,[.721,.804,.531]);
      }
    }
  }
  // 1:47:32.95 四腳亭站前，路口右後角的紅柱與兩層翹脊，匾額不填字。
  function templeGate(t){
    const {B,pole,rod,face}=linkArt.frame(t),s=666108.7,x=21.47;
    const red=[.674,.056,.037],roof=[.553,.277,.123],jade=[.202,.326,.262],gold=[.967,.62,.162];
    B(s,x,-3.46,13.66,3.066,5.735,[.446,.432,.406],'nlCast');
    for(const z of [-4.12,-2.394,2.394,4.12]){
      const a=x+z;
      B(s,a,-.425,.849,.534,.869,[.19,.174,.161]);
      pole(s,a,.077,5.854,.248,red,'col',10);
      for(const y of [.199,4.71,5.278])pole(s,a,y,y+.126,.301,gold,'col',10);
    }
    B(s,x,4.692,9.614,.229,.822,red);
    B(s,x,5.13,10.323,.271,1.058,jade);
    B(s,x,5.4,9.581,.439,.923,red);
    B(s-.526,x,4.848,3.489,.744,.154,[.237,.125,.05]);
    for(const [width,base,rise] of [[5.769,5.741,.852],[3.748,6.596,1.015]]){
      const h=u=>base+.934*Math.abs(u/width)**4;
      for(const d of [-1,1]){
        const p=(u,f)=>[s+d*(1.696-.424*Math.abs(u/width))*f,x+u,h(u)+rise*(1-f)**2];
        for(let j=0;j<24;j++){
          const l=width*(j/12-1),r=width*((j+1)/12-1);
          for(let i=0;i<4;i++)
            face('col',p(l,i/4),p(r,i/4),p(r,(i+1)/4),p(l,(i+1)/4),[0,1,0],roof);
          rod(p(l,1),p(r,1),.184,red);
          rod(p(l,0),p(r,0),.127,gold);
          rod(p(l,.23),p(l,.96),.048,roof);
        }
        rod(p(width*d,0),[s,x+d*(width+.29),h(width)+rise+.68],.139,jade);
      }
    }
  }
  function apron(g,r,P,sg){
    linkCross.init();
    const [x,z]=r.path[0],p=g.dx,q=g.dz,s=r.dir;
    const hw=g.w*.5,base=s*(r.edge+7),k=sg;
    const end=w=>[x+q*w*k,deck,z-p*w*k];
    const strip=(a,b,c,lift=0)=>{
      const u=P(base,a,deck+lift),v=P(base,b,deck+lift),w=end(b),z=end(a);
      w[1]+=lift;z[1]+=lift;
      quad(bl(lift?'nlCrossPaint':'asph',x,z[2]),u,v,w,z,UV(0,(b-a)/4,0,(r.skew+2.5)/4),[0,1,0],c);
    };
    strip(-hw,hw,W1);
    for(const d of [-1,1]){
      const a=d*(hw-.05),b=d*(hw-.153);
      strip(a,b,[.73,.716,.654],.014);
      const start=P(base,d*hw,deck),tail=end(d*hw),lower=p=>[p[0],p[1]-1.27,p[2]];
      quad(bl('conc',x,tail[2]),start,tail,lower(tail),lower(start),UV(0,1,0,1),[q*d*k,0,-p*d*k],[.363,.359,.346]);
    }
  }
  // 只改道口附近原本就有的停等車與路上車。把窗框、輪圈與燈殼併入
  // 既有的幾何批次，不為每台小車各建材質、貼圖或額外繪圖呼叫。
  function traffic(t){
    if(!t.roadCuts)return;
    const occupied=[];
    t.car=t.car.filter(p=>{
      if(!t.XG.some(g=>delta(g.p,p)<53))return true;
      const [x,z,angle]=p,q=surface(t.roadCuts,x,z,.21,true);
      if(!q)return !t.XG.some(g=>delta(g.p,p)<26);
      const u=Math.sin(angle),v=Math.cos(angle);
      if(Math.abs(q.r.u*u+q.r.v*v)<.64*Math.sqrt(q.r.k))return false;
      if(occupied.some(([a,b])=>Math.abs((a-x)*u+(b-z)*v)<4.86&&Math.abs((a-x)*v-(b-z)*u)<1.92))return false;
      occupied.push(p);
      const grade=q.r.s*(q.r.u*u+q.r.v*v)/q.r.k;
      const P=(o,s,y)=>[x+v*o+u*s,q.y+y+grade*s,z-u*o+v*s];
      const color=CARC[Math.floor(rand217(x+z)*CARC.length)];
      const body=[color.r,color.g,color.b],black=[.033,.031,.03],glass=[.066,.102,.122],alloy=[.456,.479,.492];
      const paint=p[4]==='truck'?[.042,.187,.534]:body;
      const panel=(a,b,c,d,n,col)=>{
        quad(bl('col',x,z),P(...a),P(...b),P(...c),P(...d),UV(0,1,0,1),
          [v*n[0]+u*n[1],n[2],v*n[1]-u*n[0]],col);
      };
      const block=(o,s,y,w,h,l,col)=>{
        const a=P(o,s,y);
        box('col',a[0],a[1],a[2],w,h,l,angle,col);
      };
      const shell=(a,b,c)=>{
        const [w,s,e,h]=a,[W,S,E,H]=b;
        for(const d of [-1,1])panel([d*w,s,h],[d*w,e,h],[d*W,E,H],[d*W,S,H],[d,0,.11],c);
        for(const [i,j,d] of [[s,S,-1],[e,E,1]])
          panel([-w,i,h],[w,i,h],[W,j,H],[-W,j,H],[0,d,.24],c);
      };
      shell([.806,-2.05,2.07,.214],[.888,-2.174,2.188,.54],paint);
      shell([.888,-2.174,2.188,.54],[.831,-2.092,2.092,.852],paint);
      block(0,0,.819,1.674,.036,4.16,paint);
      block(0,0,.169,1.555,.159,3.97,black);
      if(p[4]==='truck'){
        shell([.838,.455,2.05,.853],[.81,.455,1.936,1.838],glass);
        block(0,1.206,1.836,1.715,.133,1.595,paint);
        block(0,-.862,.85,1.908,1.312,2.578,[.775,.786,.756]);
      }else{
        shell([.81,-1.629,1.221,.854],[.651,-.976,.528,1.423],glass);
        block(0,-.216,1.416,1.326,.064,1.556,body);
        for(const d of [-1,1]){
          for(const [a,b] of [[-1.612,-.981],[-.302,-.302],[1.203,.536]])
            bar('col',P(d*.801,a,.834),P(d*.657,b,1.439),.091,body);
          block(d*.929,.96,.923,.215,.133,.246,paint);
        }
      }
      for(const d of [-1,1]){
        block(d*.596,2.169,.599,.387,.163,.054,[.88,.823,.617]);
        block(d*.615,-2.143,.615,.35,.193,.072,[.493,.03,.019]);
        block(0,d*2.17,.387,.41,.187,.036,[.768,.776,.713]);
        for(const s of [-1.432,1.397]){
          const count=mob?7:10;
          for(let j=0;j<count;j++){
            const pt=(i,w,r)=>[d*w,s+Math.cos(i*2*Math.PI/count)*r,.326+Math.sin(i*2*Math.PI/count)*r];
            panel(pt(j,.898,.318),pt(j+1,.898,.318),pt(j+1,.898,.194),pt(j,.898,.194),[d,0,0],black);
            panel(pt(j,.898,.194),pt(j+1,.898,.194),pt(j,.898,0),pt(j,.898,0),[d,0,0],alloy);
            panel(pt(j,.898,.318),pt(j+1,.898,.318),pt(j+1,.687,.318),pt(j,.687,.318),
              [0,Math.cos((j+.5)*2*Math.PI/count),Math.sin((j+.5)*2*Math.PI/count)],black);
          }
        }
      }
      return false;
    });
  }
  // 遠處高程網格邊長 25 m，近處斷面也可能比車道寬。沿道路細分過大的三角形，
  // 以相同中心線調整草地高度。路肩向外漸變，避免整塊田被削低或露出垂直破面。
  function grade(cells,b,relief,ground){
    const p=b.p,edges=new Map,indices=[];
    let changed=false;
    const mid=(a,c)=>{
      const key=Math.min(a,c)*16777216+Math.max(a,c);
      if(edges.has(key))return edges.get(key);
      for(const arr of [p,b.n,b.c,b.u]){
        const w=arr===b.u?2:3;
        for(let i=0;i<w;i++)arr.push((arr[a*w+i]+arr[c*w+i])/2);
      }
      edges.set(key,b.k);
      return b.k++;
    };
    const length=(a,c)=>(p[3*a]-p[3*c])**2+(p[3*a+2]-p[3*c+2])**2;
    function split(a,c,d,depth){
      const x=(p[a*3]+p[c*3]+p[d*3])/3,z=(p[a*3+2]+p[c*3+2]+p[d*3+2])/3;
      const ac=length(a,c),cd=length(c,d),da=length(d,a),h=Math.max(ac,cd,da);
      if(h<14||depth>10||h<64&&!cells.has(cell(x,z))){indices.push(a,c,d);return}
      if(h<100){
        const road=surface(cells,x,z,4+Math.sqrt(h)*.57);
        if(road===null||!ground&&Math.max(p[3*a+1],p[3*c+1],p[3*d+1])<road-.65){
          indices.push(a,c,d);return;
        }
      }
      if(h===cd){const k=a;a=c;c=d;d=k}
      else if(h===da){const k=a;a=d;d=c;c=k}
      const k=mid(a,c);split(a,k,d,depth+1);split(k,c,d,depth+1);
    }
    for(let j=0;j<b.i.length;j+=3){
      const a=b.i[j],c=b.i[j+1],d=b.i[j+2];
      const minX=Math.floor((Math.min(p[3*a],p[3*c],p[3*d])-1)/16);
      const maxX=Math.floor((Math.max(p[3*a],p[3*c],p[3*d])+1)/16);
      const minZ=Math.floor((Math.min(p[3*a+2],p[3*c+2],p[3*d+2])-1)/16);
      const maxZ=Math.floor((Math.max(p[3*a+2],p[3*c+2],p[3*d+2])+1)/16);
      let near=false;
      for(let x=minX;x<=maxX&&!near;x++)for(let z=minZ;z<=maxZ;z++)
        if(cells.has(x*8192+z)){near=true;break}
      if(near){split(a,c,d,0);changed=true}
      else indices.push(a,c,d);
    }
    if(!changed)return;
    b.i=indices;
    for(let j=0;j<p.length;j+=3){
      const h=surface(cells,p[j],p[j+2],5.4,true);
      if(!h||Math.abs(h.y-p[j+1])>relief)continue;
      const weight=clamp((h.r.half+5.4-h.d)/3.4);
      const y=ground?h.y-.22:Math.min(p[j+1],h.y-.18);
      p[j+1]+=(y-p[j+1])*weight;
    }
  }
  // 同時處理地形林、田地及最後補的近景草叢。以完整樹片為單位剔除，
  // 不切斷同一張圖的兩個三角形，不改動本區以外的亂數序列。
  function clear(t){
    if(!t.roadCuts)return;
    for(const [key,b] of BK){
      const m=key.split('|')[0];
      const land=m==='grass'||m==='earth'||m==='ground'||m==='cnp'||m==='nlForest';
      if(land||['rice','crop','paddy','urban','pond'].includes(m)){
        // 逢甲路右側山坡的粗網格高出路口約十米。
        grade(t.roadCuts,b,t.s[0]===660000?13.5:6.4,land);continue;
      }
      if(m!=='veg'&&m!=='nlLeaf')continue;
      const p=b.p,idx=b.i;
      if(idx.length%6)continue;
      let k=0;
      for(let j=0;j<idx.length;j+=6){
        const i=idx[j]*3;
        const x=(p[i]+p[i+3])*.5,z=(p[i+2]+p[i+5])*.5;
        const pad=Math.min(5.7,Math.hypot(p[i]-x,p[i+2]-z))+.29;
        const y=surface(t.roadCuts,x,z,pad);
        if(y!=null&&p[i+1]<y+4.8&&p[i+7]>y-.34)continue;
        for(let h=0;h<6;h++)idx[k++]=idx[j+h];
      }
      idx.length=k;
    }
  }
  const blocked=(t,x,z,r)=>surface(t.roadCuts,x,z,r)!==null;
  return {prepare,clear,apron,deck,blocked,traffic,streetLevels,frontage};
})();
