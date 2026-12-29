// 北迴線站場。實體位置用共同斷面 S，方向與股道獨立保存，不鏡射車序和停車標。
const yard217=window.R3DATA.yard;
function yardSigns217(t,n,station){
  const inside=s=>s>=t.s[0]&&s<t.s[1];
  const steel=[.44,.46,.46],ink=[.045,.05,.055];
  // 共用橫架的牌面以同一根柱子支撐。高低牌共用支架。
  const supports=new Set();
  const anchor=(s,o,y,mount)=>{
    if(mount==='橫架')return;
    // 北埔既有的 8、7、4 車序已貼近雨棚圓柱，四輛停車標由柱側短臂支撐。
    if(n==='北埔'&&mount==='柱'){
      if(o<3)for(const h of [y-.287,y+.29])bar('col',PT_(t,s,o,h),PT_(t,s,3.55,h),.043,steel);
      return;
    }
    const key=s+'|'+o;
    if(supports.has(key))return;
    // 和仁同里程分屬兩座月台，不跨線共架。
    const group=station.stops?.filter(b=>b[4]===s&&b[3]==='桿'&&o*b[1]>0&&Math.abs(o-b[1])<4)||[];
    if(mount==='桿'&&group.length===2){
      const [a,b]=group.map(r=>r[1]),x=(a+b)/2;
      supports.add(s+'|'+a);supports.add(s+'|'+b);
      const pt=LF(t,s,x);
      cylz('col',pt[0],pt[2],PY-.2,y+.42,.064,.056,steel,8);
      for(const z of [y+.36,y-.32])bar('col',PT_(t,s,a,z),PT_(t,s,b,z),.034,steel);
      return;
    }
    supports.add(key);
    if(mount==='柱')lbox(t,'conc',s,s+.21,o-.115,o+.115,PY-.15,y+.36,steel);
    else if(mount==='桿'){
      const point=LF(t,s,o);
      cylz('col',point[0],point[2],PY-.2,y+.34,.047,.042,steel,6);
    }else bar('col',PT_(t,s,o,y+.26),PT_(t,s,o,4.8),.041,steel);
  };
  for(const [s,post,a,b] of station.arms||[]){
    if(!inside(s))continue;
    anchor(s,post,PY+2.55,'桿');
    for(const y of [PY+2.26,PY+2.8])bar('col',PT_(t,s,a,y),PT_(t,s,b,y),.035,steel);
  }
  for(const [,o,num,mount,ss] of station.boards||[]){
    // 南澳 36:52.3，「3」架在四輛停標後方的燈柱。只偏移裝飾牌，停標與停點不動。
    const s=n==='南澳'&&mount==='橫架'&&num==='3'&&ss===561121?561129.7:ss??station.first-(+num-1)*20.3;
    if(!inside(s))continue;
    const pillar=n==='東澳'&&mount==='柱',paired=n==='東澳'&&num==='9'&&mount==='橫架';
    const y=PY+(pillar?2.28:2.5),red=n==='和仁'||n==='漢本'||pillar&&num==='6'||paired&&o< -5.57;
    if(pillar){
      // 40:39.68～41.4，數字牌從月台實柱向靠軌側伸出，不再另外立一根矮柱。
      const {B}=linkArt.frame(t);
      B(s-.29,o,y-.287,.352,.574,.167,ink);
    }else anchor(s,o,y,mount);
    observedPanel(t,s-(pillar?.282:.12),o,y,pillar?.328:.51,pillar?.548:.66,'car217'+n+num+(paired&&red?'r':''),(c,w,h)=>{
      c.fillStyle='#eeeede';c.fillRect(0,0,w,h);
      if(red||n==='和平'||n==='東澳')tx_(c,n,w/2,h*.17,w*.22,'#232323',700);
      tx_(c,num,w/2,h*.61,w*(num.length>1?.69:.82),red?'#9d201d':paired?'#223b67':'#16191b',800);
    },false);
  }
  for(const [,o,num,mount,s] of station.stops||[]){
    if(!inside(s))continue;
    const stacked=station.stops.filter(a=>a[1]===o&&a[4]===s).length>1;
    const y=PY+(stacked?(num==='4'?1.96:2.8):2.55);
    anchor(s,o,stacked?PY+2.8:y,mount);
    if(n==='新城'&&o>0){
      const a=8;
      for(const z of [y-.26,y+.26])bar('col',PT_(t,s,a,z),PT_(t,s,o,z),.035,steel);
    }
    observedPanel(t,s-.12,o,y,.54,.78,'stop217'+num,(c,w,h)=>{
      c.fillStyle='#842e38';c.fillRect(0,0,w,h);
      c.fillStyle='#183568';c.fillRect(3,3,w-6,h-6);
      [num?num+'輛':'','電車','停車'].forEach((v,i)=>{
        if(v)tx_(c,v,w/2,h*(.18+i*.32),i===0&&v.length>3?w*.20:w*.34,'#f4f6f9',800);
      });
    },false);
  }
  for(const lamp of station.lamps||[])lampPost217(t,n,lamp);
}
function lampPost217(t,n,[,s,o,k,road,H,hung]){
    if(s<t.s[0]||s>=t.s[1])return;
    const ink=[.045,.05,.055];
    const f=k==='S'?1:-1,pt=LF(t,s,o),head=H||1.95,plat=t.plat.some(r=>inside(r.p,pt[0],pt[2]));
    const p=(u,y,z)=>PT_(t,s-z*f,o+u,y+head);
    // 雨棚下、地下站是從上面吊下來的，其他立在地上或月台上
    if(hung)cylz('col',pt[0],pt[2],head,head+.75,.03,.03,ink,6);
    else{
      cylz('col',pt[0],pt[2],plat?PY-.05:GY-.05,head,.062,.048,ink,8);
      if(!plat)lbox(t,'conc',s-.16,s+.16,o-.16,o+.16,GY-.3,GY+.22,[.44,.45,.43]);
    }
    // 單燈筒、斜遮簷及後蓋。未開放時不畫發光面。
    const hub=p(0,0,-.14);
    for(let i=0;i<14;i++){
      const rim=(j,z,hood=false)=>{
        const a=j*2*Math.PI/14;
        return p(.195*Math.cos(a),.195*Math.sin(a),z+(hood?.21*Math.max(0,Math.sin(a)):0));
      };
      const b=bl('col',pt[0],pt[2]),a=rim(i,-.14),c=rim(i+1,-.14);
      quad(b,a,c,rim(i+1,.17,true),rim(i,.17,true),[0,0,1,0,1,1,0,1],
        [pt[3].nx*Math.cos((i+.5)*Math.PI/7),Math.sin((i+.5)*Math.PI/7),pt[3].nz*Math.cos((i+.5)*Math.PI/7)],ink);
      quad(b,hub,c,a,a,[0,0,1,0,1,1,0,1],[f*pt[3].dx,0,f*pt[3].dz],ink);
    }
    const angle=Math.atan2(-f*pt[3].dx,-f*pt[3].dz);
    const face=color=>{const mat=pane('go217'+color,80,80,(c,w,h)=>{
      c.fillStyle=color;c.beginPath();c.arc(w/2,h/2,w*.48,0,Math.PI*2);c.fill();
    });mat.alphaTest=.48;mat.side=THREE.FrontSide;return mat;};
    plane(face('#171b1c'),.35,.35,...p(0,0,.128),angle);
    const green=plane(face('#23ff9a'),.27,.27,...p(0,0,.145),angle);
    const light=glow(...p(0,0,.18),0x14e482,.53);
    green.visible=light.visible=false;
    (CTX.departures??=[]).push({n,s,o,k,road,green,light});
  }
function updateDepartures217(o){
  for(const t of TILES.values())if(t.departures)for(const a of t.departures){
    const active=!brOn&&a.k===st.k&&a.road!=='外股'&&st.s<T_of(a.k,a.s)
      &&o.departure217?.n===a.n&&o.departure217.road===a.road;
    a.green.visible=a.light.visible=!!active;
  }
}

function* stationEquipment217(t){
  if(brOn)return;
  for(const [n,station] of Object.entries(yard217))yardSigns217(t,n,station);
  // 11:47 的兩面圓板是限速牌背面，與開車燈無關。
  if(t.s[0]<=520746&&t.s[1]>520746)for(const o of [-3.3,7.4]){
    const s=520746;
    bar('col',PT_(t,s,o+.14,GY),PT_(t,s,o,2.34),.072,[.85,.84,.79]);
    for(const y of [1.43,2.08])observedPanel(t,s,o,y,.56,.56,'back217',(c,w,h)=>{
      c.fillStyle='#30302e';c.beginPath();c.arc(w/2,h/2,w*.49,0,Math.PI*2);c.fill();
    },false);
    if(o>0)signTag217(t,s-.06,o,.65,'59/2');
  }
  yield;
}

// 只處理有近景可對的站端，圖資裡其他站場外線不自動加入營運進路。
function turnoutTrack217(t){
  if(brOn)return;
  const point=(s,o)=>{const [x,,z]=LF(t,s,o);return [x,z]};
  if(t.s[0]===556800){
    // 武塔北端：原側線直伸到隧道裡。34:48 右側向正線合併，OSM 北端兩個節點。
    const track=t.R.find(r=>r.p.length>2&&Math.abs(ptN(t,...r.p[r.p.length-1])-557631)<3);
    if(track){
      const keep=track.p.findIndex(p=>ptN(t,...p)>557435);
      if(keep>0){
        const tail=[557442,557452,557462,557472,557482,557492,557498];
        const p=track.p[keep-1],s=ptN(t,...p),gap=offS(t,p)[1]-nOff(s);
        track.p=track.p.slice(0,keep).concat(tail.map(u=>point(u,nOff(u)+gap*(557498-u)/(557498-s))));
        track.h=track.p.map(()=>0);
        // 匯入後只剩正線。舊門架上的外側支點不能繼續沿用到隧道口。
        for(const c of t.cat){
          const v=ptN(t,c[0],c[1]);
          if(v>557460&&v<557635)c[5]=c[5].map(row=>row.filter(x=>x<nOff(v)+3));
        }
      }
    }
  }
  if(t.s[0]===573600){
    // 永樂 43:48 兩股間橫渡線。只接可見的正線之間，位置為近似值。
    const p=[];
    for(let i=0;i<=12;i++){
      const s=575362+i*4.5;
      p.push(point(s,nOff(s)*i/12));
    }
    t.R.push({p,h:p.map(()=>0),g:false,e:true});
  }
}

function pointBoards217(t){
  if(brOn)return;
  for(const [s,o,green] of [[531685,-3.13,false],[531756,-3.36,true],[543842,-3.06,false]]){
    if(s<t.s[0]||s>=t.s[1])continue;
    const p=LF(t,s,o);
    cylz('col',p[0],p[2],GY,.91,.036,.036,[.16,.13,.10],6);
    if(green)lbox(t,'col',s-.04,s+.04,o-.11,o+.11,.35,.58,[.037,.039,.04]);
    observedPanel(t,s,o,.89,.48,.48,green?'swGreen':'swBlue',(c,w,h)=>{
      c.fillStyle=green?'#edf1eb':'#0c49a6';
      c.beginPath();c.arc(w*.5,h*.5,w*.49,0,2*Math.PI);c.fill();
      if(green){
        c.fillStyle='#197456';c.beginPath();c.arc(w*.5,h*.5,w*.433,0,2*Math.PI);c.fill();
      }else{
        c.fillStyle='#fcfbef';c.fillRect(w*.06,h*.432,w*.88,h*.136);
      }
    },false);
  }
}

// 轉轍機和纜線箱。S 來自影片附近已驗過的幾何尖軌，不把箱子當新的分支。
function pointCase217(s){
  if(brOn)return null;
  const wood=[531606.7,531704.1,531779.9,531863.3].some(a=>Math.abs(a-s.s)<2);
  if(wood)return [.29,.185,.106];
  if([516519,516607,539483,543788,575339,579455].some(a=>Math.abs(a-s.s)<3))return [.115,.107,.093];
  return null;
}

// 用列車所在的實際軌跡判斷岔後選線。每支尖軌獨立保存佔用、進度和密貼狀態。
function blade217(s,position){
  const u=Math.min(1,Math.max(0,position));
  if(s.throw217===u)return;
  s.throw217=u;
  s.rv=u===1;
  s.locked217=u===0||u===1;
  s.mN.visible=u!==1;
  s.mR.visible=u===1;
  if(u===1)return;
  const a=s.mN.geometry.attributes.position,b=s.mR.geometry.attributes.position;
  s.normal217??=a.array.slice();
  for(let i=0;i<a.array.length;i++)a.array[i]=s.normal217[i]*(1-u)+b.array[i]*u;
  a.needsUpdate=true;
}
function route217(s,t,k,offset){
  const station=T_of(k,s.sf+s.f*3),p=gat(k,station);
  const d=offset(station),x=p.gx+p.nx*d-t.o[0],z=p.gz+p.nz*d-t.o[1];
  const a=s.P(s.uf+3,0),b=s.P(s.uf+3,s.off(s.uf+3));
  const straight=(a[0]-x)**2+(a[2]-z)**2,curve=(b[0]-x)**2+(b[2]-z)**2;
  if(Math.min(curve,straight)>1.69)return null;
  return curve<straight;
}
function switches217(k,T,len,wait,state){
  const origin=S_of(k,T),opposite=k==='S'?'N':'S',other=state.other;
  const direct=()=>0;
  let blocked=false;
  for(const t of TILES.values()){
    if(t.state!=='on'||!t.SW)continue;
    for(const s of t.SW){
      if(!s.mN||s.s<499200||s.s>=580800||Math.abs(s.s-origin)>1450)continue;
      const a=T_of(k,s.s),b=T_of(k,s.sf),lo=Math.min(a,b)-3,hi=Math.max(a,b)+3;
      // 對向主線用自己的方向與里程，不能取本車側線偏移。
      const own=s.Q.k===k||!s.Q.k,main=route217(s,t,k,direct);
      const path=own?route217(s,t,k,sideAt):null;
      const occupied=path!==null&&T>=lo&&T-len<=hi;
      const pass=main!==null&&state.pass&&state.pass[0]>=lo&&state.pass[1]<=hi;
      const oncoming=other&&other[0]<=hi&&other[1]>=lo&&route217(s,t,opposite,direct)!==null;
      const following=state.held;
      const stopped=following&&following[0]>=lo&&following[1]<=hi&&
        route217(s,t,k,sdOff(following[2])||direct);
      const exit=lo>T&&lo<T+800;
      const route=path===true&&hi>=T-len;
      let request=0;
      if(occupied)request=+path;
      else if(stopped)request=1;
      else if(pass||oncoming)request=0;
      else if(route)request=(exit&&wait||state.holdExit!=null&&lo>state.holdExit&&lo-state.holdExit<800)?0:1;
      // 通過列車先清空後才解鎖。轉換期 3～7 秒內尖軌連續移動，9.5 秒後才准開放。
      if(s.busy217&&(occupied||pass||oncoming||stopped))request=s.throw217;
      else if(exit&&route&&!pass&&!oncoming&&state.progress!=null)request=state.progress;
      blade217(s,request);
      s.busy217=!!(occupied||pass||oncoming||stopped);
      if(exit&&route&&!wait&&(!s.locked217||!s.rv))blocked=true;
    }
  }
  return blocked;
}
