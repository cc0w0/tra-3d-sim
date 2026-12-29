// 逆行實測資料。S、橫距均為公尺，原點為 S 股中心。只畫牌面，不改列車限速。
const observedLine=window.R3DATA.observed;
const diamondInk={
  預:['#dda52b','預'],切:['#bc1826','切'],復:['#157047','復'],藍復:['#1b384e','復'],
  黃框:['#dda52b',''],紅框:['#bc1826',''],綠框:['#157047',''],剝落:['#b5b1a2',''],鳴:['#181a1c','鳴'],紅預:['#cf4f2c','預'],黑復:['#20231f','復']
};

// signs.js 的共用 plane 兩面都會印字。此處正面朝 S 減少方向，背面只畫灰板。
function observedPanel(t,s,o,y,w,h,key,draw,back=true,tilt=0){
  const p=LF(t,s,o),q=p[3],yaw=Math.atan2(-q.dx,-q.dz);
  for(const rear of back?[false,true]:[false]){
    const mat=pane('obs:'+key+(rear?':back':''),Math.round(192*w),Math.round(192*h),(c,W,H)=>{
      draw(c,W,H);
      if(rear){
        c.globalCompositeOperation='source-in';
        c.fillStyle='#777771';
        c.fillRect(0,0,W,H);
      }
    });
    mat.side=THREE.FrontSide;
    mat.alphaTest=.4;
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat),z=rear?.095:.11;
    mesh.position.set(p[0]-q.dx*z,y,p[2]-q.dz*z);
    mesh.rotation.y=yaw+(rear?Math.PI:0);
    if(tilt)mesh.rotation.z=rear?-tilt:tilt;
    mesh.updateMatrix();
    add(mesh);
  }
}

// 限速數字：實牌是高瘦的模板字，高約牌面六成，0 的上下各斷一小截。
function speedDigits(c,num,W,H,fill,ink,ring){
  const tall=H*(ring?.52:.6),wide=W*(num.length===3?(ring?.62:.74):(ring?.54:.62)),step=wide/num.length;
  for(const [i,ch] of [...num].entries()){
    const x=W/2+(i-(num.length-1)/2)*step;
    c.save();c.translate(x,H*.515);c.scale(step*.94/(tall*1.39*.556),1);
    tx_(c,ch,0,0,tall*1.39,ink,900);
    c.restore();
    if(ch==='0'){c.fillStyle=fill;for(const y of[-.52,.33])c.fillRect(x-W*.013,H*.515+y*tall,W*.026,tall*.19);}
  }
}

function observedBoard(t,h,[s,face,o,mount]){
  const nan=mount==='南澳桿',lean=mount==='斜矮桿';
  const wall=mount==='壁',low=mount==='低'||mount==='矮桿',platform=mount==='月台';
  const base=platform?PY:wall?0:Math.max(GY,Math.min(-.18,h.G(s,o)));
  const top=base+(nan?2.18:lean?1.42:mount==='矮桿'?1.78:low?1.46:platform?1.95:wall?2.05:2.8);
  const white='#f5f5ed',black='#15171a',red='#c82821',metal=[.68,.69,.66];
  function support(y){
    if(nan){
      observedPanel(t,s-.16,o,y+.91,.39,1.08,'南澳桿',(c,w,H)=>{
        c.fillStyle='#efefe9';c.fillRect(0,0,w,H);
        for(const [i,ch] of [...'南澳'].entries())tx_(c,ch,w/2,H*(.25+.48*i),w*.9,'#195698',800);
      },false);
      return;
    }
    if(lean){
      bar('col',h.F(s,o+.13,base-.24),h.F(s,o,y),.086,[.25,.13,.055]);
    }else if(wall){
      const kind=mtT(s)?.[4],edge=kind===18?(o>0?nOff(s)+3.6:-3.6):kind===30?o+Math.sign(o)*.55:Math.sign(o)*2.95;
      bar('col',h.F(s,o,y),h.F(s,edge,y),.045,metal);
    }else if(platform){
      lbox(t,'col',s-.08,s+.08,o-.08,o+.08,base,y,[.87,.67,.14]);
    }else{
      h.post(s,o,y-base,metal,base);
      if(low)lbox(t,'conc',s-.2,s+.2,o-.2,o+.2,base-.06,base+.1,metal);
    }
  }
  const panel=(y,w,H,key,draw)=>observedPanel(t,nan?s-.18:s,nan?o+Math.sign(o)*.11:o,y,w,H,key,draw,true,lean?-.23:0);
  function rect(y,w,H,text,bg=white,ink=black){
    panel(y,w,H,'r'+text+bg,(c,W,H)=>{
      c.fillStyle=bg;c.fillRect(0,0,W,H);
      if(text)tx_(c,text,W/2,H*.52,Math.min(H*.88,W*1.46/text.length),ink,800);
    });
  }
  function circle(y,num,fill=white,border=fill,line=false){
    const size=lean?.5:low?.48:.59;
    panel(y,size*(lean?1.15:1),size,'c'+num+fill+border+line,(c,W,H)=>{
      for(const [r,color] of [[.49,border],[.392,fill]]){
        c.fillStyle=color;c.beginPath();c.arc(W/2,H/2,r*W,0,2*Math.PI);c.fill();
      }
      if(line){c.fillStyle=border;c.fillRect(W*.12,H*.445,W*.76,H*.11)}
      if(num)speedDigits(c,num,W,H,fill,black,border!==fill);
    });
  }
  if(face.startsWith('公里')){
    if(!brOn&&s===522947){
      // 13:31 里程牌在右側柱腳前，與「56／28」共桿。
      o=3;s-=.22;
      linkLine.number(t,s,o,1.795,'56/28');
      rect(base+1.82,.53,.4,face.slice(2),'#125194',white);
      return;
    }
    const y=wall?top:base+1.82;
    support(y);rect(y,.53,.4,face.slice(2),'#125194',white);
  }else if(face==='半'){
    const y=base+1.38,cd=!brOn&&s===523444;
    if(cd){
      // 14:33.12～.48 半公里圓牌下方白板可辨 60，上方綠圓有白邊與直條。
      support(y+.28);
      panel(y+.202,.623,.623,'cdGreen',(c,w,h)=>{
        for(const [k,f] of [[.489,white],[.44,'#247348']]){
          c.fillStyle=f;c.beginPath();c.arc(w/2,h/2,w*k,0,Math.PI*2);c.fill();
        }
        c.fillStyle='#afb3a7';c.fillRect(w*.413,h*.054,w*.174,h*.89);
      });
      rect(y-.357,.292,.244,'60');s-=.034;
    }else support(y);
    const w=cd?.301:.44;
    panel(y,w,w,cd?'halfCd':'half',(c,W,H)=>{
      c.fillStyle='#164789';c.beginPath();c.arc(W/2,H/2,W*.49,0,2*Math.PI);c.fill();
      c.fillStyle=white;c.fillRect(W*.22,H*.48,W*.56,H*.04);
      tx_(c,'1',W/2,H*.285,H*.38,white);tx_(c,'2',W/2,H*.755,H*.38,white);
    });
  }else if(face.startsWith('樁')){
    const [km,d]=face.slice(1).split('.');
    lbox(t,'conc',s-.1,s+.1,o-.12,o+.12,base-.1,base+1.23,[.89,.89,.85]);
    for(const [v,dy] of [[km,1.05],[d,.78]])
      observedPanel(t,s-.05,o,base+dy,.24,.25,'hm'+v,(c,W,H)=>{
        c.fillStyle=white;c.fillRect(0,0,W,H);tx_(c,v,W/2,H*.52,H*.7,black);
      },false);
  }else if(diamondInk[face]){
    const [edge,text]=diamondInk[face],y=base+1.91;
    support(y);
    panel(y,.92,.92,'d'+face,(c,W,H)=>{
      c.save();c.translate(W/2,H/2);c.rotate(Math.PI/4);
      for(const [a,color] of [[.34,edge],[.285,face==='藍復'?'#d6e3ec':white]]){
        c.fillStyle=color;c.fillRect(-a*W,-a*H,2*a*W,2*a*H);
      }
      c.restore();
      if(text)tx_(c,text,W/2,H*.52,H*.38,edge,800);
    });
  }else if(face==='注意前方速限'){
    if(!brOn&&(s===579339||s===579344)){
      linkLine.vertical(t,579349.5,o<0?-3:nOff(579349.5)+3,2.62,face,'','#231f1d');
      return;
    }
    support(top+.3);
    panel(top-.5,.4,1.9,face,(c,W,H)=>{
      c.fillStyle=white;c.fillRect(0,0,W,H);
      [...face].forEach((v,i)=>tx_(c,v,W/2,H*(i+.55)/6,W*.68,black,800));
    });
  }else{
    support(top);
    if(face.includes('/')){
      const [up,down]=face.split('/');
      if(up==='黑')circle(top,'','#393a3c');
      else circle(top,up==='空'?'':up,white,red);
      if(down==='黑')circle(top-(low?.52:.66),'','#393a3c');else circle(top-(low?.52:.66),down==='空'?'':down);
    }else if(face.endsWith('橫')){
      circle(top,'',lean?'#e3d5b6':face==='橫'?white:'#ec9f38',lean?'#902a1d':red,true);
    }else if(face.includes('三角')){
      if(!brOn&&(s===580121||s===580126)){
        // 46:35.75、46:36.0 三塊分開的白菱形，保留 60 下牌。
        for(const [d,y] of [[0,.196],[-.189,-.132],[.189,-.132]])
          observedPanel(t,s-.021,o+d,top+y,.381,.385,'saDiamond',(c,W,H)=>{
            c.beginPath();c.moveTo(W*.5,0);c.lineTo(W,H*.5);c.lineTo(W*.5,H);c.lineTo(0,H*.5);
            c.closePath();c.fillStyle=white;c.fill();
          });
        rect(top-.58,.528,.345,'60');
        return;
      }
      panel(top,nan?.58:.72,nan?.51:.63,'triangle'+face.startsWith('白'),(c,W,H)=>{
        const triangle=(x,y,r,color)=>{
          c.fillStyle=color;c.beginPath();c.moveTo(W*x,H*y);
          c.lineTo(W*(x+r/2),H*(y+r));c.lineTo(W*(x-r/2),H*(y+r));c.fill();
        };
        triangle(.5,0,1,white);
        if(!face.startsWith('白')){
          triangle(1/3,1/3,1/3,black);triangle(2/3,1/3,1/3,black);triangle(.5,2/3,1/3,black);
        }
      });
      rect(top-(platform?.94:nan?.42:.55),nan?.41:.5,nan?.29:.34,face.replace(/^白?三角/,''));
    }else if(/^[紅橘綠]/.test(face)){
      circle(top,'',({紅:red,橘:'#e15e23',綠:'#127348'})[face[0]],white);
      if(face.length>1)rect(top-.53,.46,.32,face.slice(1).replace('空',''),face==='紅空'?'#454541':white);
    }else if(face==='黑')circle(top,'','#393a3c');else circle(top,face==='白'?'':face);
  }
}

// 一般軌枕貼面有 polygonOffset，僅在上方疊水泥板仍會透出石碴。
function observedTrackBed(t){
  if(brOn)return false;
  const [start,end]=t.s;
  let a=start;
  function ballast(b){
    if(b<=a)return;
    const part=slice('S',a,b,t.o);
    ribbon('track',part.p,part.flat?null:part.h,-.1716,-1.5,1.5,[1,4.8]);
  }
  for(const [lo,hi,type] of observedLine.rails){
    if(type==='橫桿'||lo>=end||hi<=start)continue;
    ballast(lo);
    a=hi;
  }
  if(a===start)return false;
  ballast(end);
  return true;
}

function* observedScenery(t,h){
  if(brOn)return;
  let count=0;
  for(const row of observedLine.boards){
    if(!h.I(row[0]))continue;
    observedBoard(t,h,row);
    if(++count%6===0)yield;
  }
  for(const [a,b,type] of observedLine.rails){
    const start=Math.max(h.A0,a),end=Math.min(h.B0,b);
    if(start>=end)continue;
    if(type!=='橫桿'){
      // 只覆蓋 S 股的石碴貼面，保留原鋼軌和橋身。
      linkQing.deck(t,start,end,type==='桁架');
      yield;
    }
    if(type==='桁架')continue;
    const [,lo,hi]=observedLine.railLimits.find(r=>r[0]===a)||[a,a,b];
    const from=Math.max(h.A0,lo),to=Math.min(h.B0,hi);
    const vertical=type==='直條',c=a===522693?[.098,.084,.078]:vertical?[.295,.259,.187]:[.62,.63,.61];
    for(const o of [-3,3]){
      for(const y of vertical?[.087,.762]:[.38,.9])bar('col',h.F(from,o,y),h.F(to,o,y),vertical?.044:.065,c);
      for(let u=from;u<to;u+=vertical?.32:2.4)
        bar('col',h.F(u,o,-.42),h.F(u,o,vertical?.784:.92),vertical?.032:.1,c);
      yield;
    }
  }
}

// 僅改逆行入口的名牌。線形名稱與順行洞口不共用這份顯示文字。
function observedPlaque(t,r,s){
  const row=observedLine.plaques.find(([name])=>name===r[3]);
  if(!row||brOn)return;
  const [name,text,style,small]=row,arch=style.endsWith('拱'),dbl=r[4]===18;
  const center=dbl?Math.max(nOff(s),3.8)/2:0;
  const font='"Noto Serif TC9","Songti TC9","DFKai-SB",serif';
  const width=arch?5.5:style==='棚'?2.7:style==='方'?5.1:(text.length||5)*.86;
  const frame=style==='框';
  const y=arch?6.7:frame?8.44:style==='棚'?7.29:dbl?9.3:7.88;
  observedPanel(t,s-(frame?.36:.195),center,y,width,arch?1.75:style==='棚'?.45:.81,'portal'+name,(c,w,h)=>{
    if(arch){
      // 拱圈外緣半徑 3.75，內緣 3.05。沿兩者中線逐字排，數字看不清的格子空著。
      for(let i=0;i<text.length;i++){
        const a=(i-3)*.234;
        c.save();
        c.translate(w*(.5+3.4*Math.sin(a)/width),h*(.5+(3.3-3.85*Math.cos(a))/1.75));
        c.rotate(Math.atan2(3.85*Math.sin(a),3.4*Math.cos(a)));
        c.fillStyle='#69645e';c.fillRect(-w*.071,-h*.18,w*.142,h*.36);
        txt(c,text[i],0,0,h*.26,style==='淡拱'?'#b5aa8f':'#e0c893',font,800);
        c.restore();
      }
      return;
    }
    const n=text.length||5;
    if(style==='框'){
      c.strokeStyle='#bdb6a7';c.lineWidth=4;
      for(let i=0;i<n;i++)c.strokeRect(w*(i+.27)/n,h*.26,w*.46/n,h*.48);
      return;
    }
    const bg=({黑:'#232529',褐:'#43332a',灰:'#605b53',棚:'#181918',方:'#463e37'})[style];
    if(style==='方'){c.fillStyle='#d8d0bc';c.fillRect(0,0,w,h)}
    for(let i=0;i<n;i++){
      const margin=style==='方'?w/n*.21:style==='褐'?3:0;
      c.fillStyle=bg;c.fillRect(i*w/n+margin,0,w/n-2*margin,h);
      txt(c,text[i],w*(i+.5)/n,h*.52,h*.63,style==='方'&&i===2?'#7e715e':'#e2c885',font,800);
    }
  },false);
  if(small)observedPanel(t,s-.13,3.38,2.65,.69,.4,'portalSmall'+name,(c,w,h)=>{
    c.fillStyle='#eeeae0';c.fillRect(0,0,w,h);
    tx_(c,small,w*.5,h*.48,w*.125,'#363633',700);
  },false);
}
