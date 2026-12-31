// ===== 蘇澳新→樹林調車場：照 217 次影片（2026/10/29）擺的牌子、號誌、設備箱、欄杆擋牆。資料在 ref/north217.json =====
const N217=window.R3DATA.n217,N217A=580134;
// 貼近其他股道的東西往外移，月台上的放在月台面
function place217(t,s,o){const g=Math.sign(o)||1,on=q=>{const p=LF(t,s,q);return t.plat.some(r=>inside(r.p,p[0],p[2]))};let q=o;
  if(Math.abs(o)>2.55)for(let i=0;i<30;i++){const p=LF(t,s,q);if(t.TD(p[0],p[2])>=2.05)break;q=o+g*.35*(i+1)}
  return[+q.toFixed(2),on(q)]}
function*boards217n(t,h){let n=0;
  for(const[s,face,o,mount]of N217.boards)if(h.I(s)){
    // 46:23.5 兩批重疊的是同一面低牌。保留 route217 所量的矮座，不處理行車限速。
    if(!brOn&&s===579847&&face==='120/95')continue;
    const[q,on]=Math.abs(o)<2.6?[o,false]:place217(t,s,o),tun=mtT(s);observedBoard(t,h,[s,face,q,mount||(tun&&tun[4]!==31?'壁':on?'月台':undefined)]);if(++n%6===0)yield}
  // 直式牌：邊坡防護起終點、站名、距離預告。貼在電桿或矮柱上
  for(const[s,o,text,y0,bg]of N217.plates)if(h.I(s)){const[q,on]=place217(t,s,o),[w,km]=bg?[text]:text.split(' '),y=(on?PY-.4:0)+y0-.35,blue=!/^邊坡|^嚴禁|^注意/.test(w),H=Math.min(1.75,.3+.2*w.length+(km?.14:0));h.post(s,q,y+H/2-(on?PY:GY),[.6,.61,.6],on?PY:GY-.1);
    observedPanel(t,s-.06,q,y,.36,H,'直'+text,(c,W,Q)=>{c.fillStyle=bg?'#1b57a6':'#eceade';c.fillRect(0,0,W,Q);const m=km?Q*.1:0,k=(Q-m)/(w.length+.3);[...w].forEach((v,i)=>tx_(c,v,W/2,k*(i+.72),Math.min(W*.8,k*.9),bg?'#f2f4f4':blue?'#1c4f9c':'#1b1c1c',700));if(km)tx_(c,km,W/2,Q*.94,W*.19,'#1b1c1c',700)});if(++n%6===0)yield}}
const GX217={
  pole(t,s,o,h,c=[.6,.62,.61],b=GY-.2,r=.05){const p=LF(t,s,o);cylz('col',p[0],p[2],b,b+h+.2,r,r*.9,c,7);return p},
  // 背面牌：板子在桿子後面，兩面都是素面
  back(t,s,o,y,w,h,key,f){observedPanel(t,s+.16,o,y,w,h,'背'+key,f,true)},
  disc(c,w,h,k){c.fillStyle=k;c.beginPath();c.arc(w/2,h/2,w*.49,0,7);c.fill()},
  dia(c,w,h,k,e){c.save();c.translate(w/2,h/2);c.rotate(Math.PI/4);const a=w*.34;c.fillStyle=e||k;c.fillRect(-a,-a,2*a,2*a);if(e){c.fillStyle=k;c.fillRect(-a*.86,-a*.86,a*1.72,a*1.72)}c.restore()}};
// 三燈號誌：f=1 正面（沒亮），f=-1 背面（順行用的，只看得到灰箱）
function head217(t,s,o,f,y=3.05){const p=LF(t,s,o),q=p[3],b=GY-.1,yaw=f>0?Math.atan2(-q.dx,-q.dz):Math.atan2(q.dx,q.dz),X=(d,e=0)=>[p[0]+q.dx*d+q.nx*e,p[2]+q.dz*d+q.nz*e];
  cylz('col',...X(.13*f),b,y+.55,.075,.06,[.5,.51,.5],8);const a=X(0);const m=plane(FCE(3,1),.6,1.3,a[0],y,a[1],yaw);m.castShadow=false;const c=X(.09*f);box('col',c[0],y-.62,c[1],.42,1.24,.16,yaw,f>0?[.1,.105,.11]:[.55,.55,.52]);
  if(f<0){const e=X(-.18);for(const v of[-.4,0,.4])box('col',e[0],y+v-.03,e[1],.07,.06,.03,yaw,[.25,.25,.24])}
  for(const e of[-.28,.28])bar('steel',[...X(.42*f,e)].reduce((r,v,i)=>i?[r[0],b+.5,v]:[v],[]),(r=>[r[0],y+.2,r[1]])(X(.42*f,e)),.03,[.5,.51,.5]);for(let i=0;i<7;i++){const u=X(.42*f,-.28),v=X(.42*f,.28);bar('steel',[u[0],b+.7+i*.36,u[1]],[v[0],b+.7+i*.36,v[1]],.02,[.5,.51,.5])}}
// 燈列式（七孔圓盤）。lit＝影片裡亮著的直三顆
function rows217(t,s,o,f,lit,y=3.15){const p=LF(t,s,o),q=p[3],yaw=f>0?Math.atan2(-q.dx,-q.dz):Math.atan2(q.dx,q.dz),m=plane(PREF(),.84,.9,p[0],y,p[2],yaw);m.castShadow=false;box('col',p[0]+q.dx*.09*f,y-.36,p[2]+q.dz*.09*f,.58,.72,.14,yaw,f>0?[.1,.105,.11]:[.5,.5,.48]);
  if(lit)for(const v of[.29,0,-.29]){const g=glow(p[0]-q.dx*.1,y+v,p[2]-q.dz*.1,0xfff4d8,.3);g.visible=true}}
const FX217={
  菱背(t,s,o,b){GX217.pole(t,s,o,2.75,[.72,.73,.7],b);GX217.back(t,s,o,b+2.1,.92,.92,'菱',(c,w,h)=>GX217.dia(c,w,h,'#a9a69a'))},
  圓背(t,s,o,b){GX217.pole(t,s,o,2.3,[.6,.61,.6],b);GX217.back(t,s,o,b+2.05,.58,.58,'圓',(c,w,h)=>GX217.disc(c,w,h,'#3a3b3a'))},
  圓背雙(t,s,o,b){GX217.pole(t,s,o,2.6,[.72,.73,.7],b);for(const y of[2.35,1.7])GX217.back(t,s,o,b+y,.58,.58,'圓灰',(c,w,h)=>GX217.disc(c,w,h,'#8b8a83'))},
  板背(t,s,o,b){GX217.pole(t,s,o,1.9,[.5,.48,.42],b);GX217.back(t,s,o,b+1.6,.7,.8,'板',(c,w,h)=>{c.fillStyle='#a39e8c';c.fillRect(0,0,w,h)})},
  告示直(t,s,o,b){GX217.pole(t,s,o,1.9,[.5,.5,.48],b);observedPanel(t,s-.05,o,b+1.45,.62,1.05,'告示直',(c,w,h)=>{c.fillStyle='#eceae0';c.fillRect(0,0,w,h);[...'禁止通行'].forEach((v,i)=>tx_(c,v,w*.3,h*(.18+.21*i),w*.24,'#b3282a',800))})},
  客(t,s,o,b){GX217.pole(t,s,o,2.9,[.5,.5,.48],b);observedPanel(t,s-.05,o,b+2.6,.62,.62,'客白',(c,w,h)=>{c.fillStyle='#f1f0e8';c.fillRect(0,0,w,h);tx_(c,'客',w/2,h*.53,w*.8,'#17181a',800)})},
  客黑(t,s,o,b){GX217.pole(t,s,o,3,[.5,.5,.48],b);observedPanel(t,s-.05,o,b+2.7,.7,.7,'客黑',(c,w,h)=>{c.fillStyle='#17191a';c.fillRect(0,0,w,h);tx_(c,'客',w/2,h*.53,w*.8,'#eef0ec',800)})},
  藍箭紅菱(t,s,o,b){GX217.pole(t,s,o,2.6,[.62,.63,.61],b);observedPanel(t,s-.05,o,b+2.45,.3,.42,'藍箭',(c,w,h)=>{c.fillStyle='#1c62a8';c.fillRect(0,0,w,h);c.fillStyle='#eef2f4';c.fillRect(w*.42,h*.3,w*.16,h*.58);c.beginPath();c.moveTo(w*.5,h*.08);c.lineTo(w*.78,h*.38);c.lineTo(w*.22,h*.38);c.fill()});
    observedPanel(t,s-.05,o,b+1.85,.7,.7,'紅菱',(c,w,h)=>{for(const[k,v]of[[.68,'#efe9dc'],[.6,'#c2352a'],[.36,'#efe9dc'],[.24,'#c2352a']]){c.save();c.translate(w/2,h/2);c.rotate(Math.PI/4);c.fillStyle=v;c.fillRect(-w*k/2,-w*k/2,w*k,w*k);c.restore()}})},
  ATS紅菱(t,s,o,b){low217(t,s,o,'方單','ATS')},
  銀管桿(t,s,o,b){GX217.pole(t,s,o,2.7,[.72,.74,.74],b,.08)},
  攝影機桿(t,s,o,b){const p=GX217.pole(t,s,o,3,[.62,.64,.64],b,.07),q=p[3];bar('col',[p[0],b+2.85,p[2]],[p[0]-q.nx*.45,b+2.85,p[2]-q.nz*.45],.05,[.8,.81,.8]);cylz('col',p[0]-q.nx*.45,p[2]-q.nz*.45,b+2.6,b+2.85,.13,.13,[.86,.87,.86],9);cylz('col',p[0]-q.nx*.45,p[2]-q.nz*.45,b+2.5,b+2.6,.05,.11,[.08,.09,.1],9)},
  黑板(t,s,o,b,tag){const p=GX217.pole(t,s,o,2.5,[.62,.64,.63],b,.06),q=p[3],yaw=YAW(q),x=p[0]-q.dx*.16,z=p[2]-q.dz*.16;box('col',x,b+1.95,z,.56,.46,.2,yaw,[.045,.05,.052]);box('col',x-q.dx*.08,b+2.39,z-q.dz*.08,.6,.05,.34,yaw,[.045,.05,.052]);
    if(tag==='S')observedPanel(t,s-.17,o,b+2.17,.42,.42,'S板',(c,w,h)=>{c.fillStyle='#15181a';c.fillRect(0,0,w,h);tx_(c,'S',w/2,h*.54,w*.95,'#8d918f',900)},false)},
  S板(t,s,o,b){FX217.黑板(t,s,o,b,'S')},黑方板(t,s,o,b){FX217.黑板(t,s,o,b)},
  號背(t,s,o){head217(t,s,o,-1)},號背雙(t,s,o){head217(t,s,o,-1);head217(t,s,o+Math.sign(o)*1.25,-1)},號燈(t,s,o){head217(t,s,o,1)},號燈雙(t,s,o){head217(t,s,o,1);head217(t,s,o+Math.sign(o)*1.25,1)},
  燈列(t,s,o,b,lit){GX217.pole(t,s,o,3.75,[.55,.56,.55],GY-.1,.075);rows217(t,s-.1,o,1,lit)},燈列白(t,s,o,b){FX217.燈列(t,s,o,b,1)},
  雙燈列(t,s,o){GX217.pole(t,s,o,3.75,[.55,.56,.55],GY-.1,.075);for(const e of[-.52,.52])rows217(t,s-.1,o+e,1);bar('col',PT_(t,s,o-.55,3.68),PT_(t,s,o+.55,3.68),.06,[.4,.41,.4])},
  雙燈列背(t,s,o){GX217.pole(t,s,o,3.75,[.55,.56,.55],GY-.1,.075);for(const e of[-.52,.52])rows217(t,s+.1,o+e,-1);bar('col',PT_(t,s,o-.55,3.68),PT_(t,s,o+.55,3.68),.06,[.4,.41,.4])},
  銀箱(t,s,o,b,n){for(let i=0;i<n;i++){const p=LF(t,s+i*1.5,o),w=YAW(p[3]);box('conc',p[0],b-.3,p[2],.85,.42,.95,w,[.46,.45,.42]);box('col',p[0],b+.12,p[2],.72,1.3,.8,w,[.6,.62,.64]);box('col',p[0],b+1.42,p[2],.82,.07,.92,w,[.66,.68,.69])}},
  灰箱(t,s,o,b,n){for(let i=0;i<n;i++){const p=LF(t,s+i*1.5,o),w=YAW(p[3]);box('conc',p[0],b-.3,p[2],.95,.42,1.05,w,[.46,.45,.42]);box('col',p[0],b+.12,p[2],.82,1.25,1,w,[.44,.43,.4]);box('col',p[0],b+1.37,p[2],.92,.07,1.12,w,[.36,.35,.33])}},
  桿箱(t,s,o,b){const p=GX217.pole(t,s,o,5.4,[.68,.69,.67],b,.1),q=p[3],w=YAW(q);for(const[e,y,h]of[[-.38,3.5,1.1],[.4,3.8,.75],[-.35,2.6,.5]])box('col',p[0]+q.nx*e,b+y,p[2]+q.nz*e,.42,h,.32,w,[.74,.75,.7]);bar('col',[p[0]-q.nx*.6,b+3.4,p[2]-q.nz*.6],[p[0]+q.nx*.6,b+3.4,p[2]+q.nz*.6],.05,[.6,.61,.6])},
  屋(t,s,o,b){const g=Math.sign(o);lbox(t,'conc',s,s+2.6,Math.min(o,o+g*2.2),Math.max(o,o+g*2.2),b-.4,b+2.3,[.4,.385,.35]);lbox(t,'conc',s-.25,s+2.85,Math.min(o-g*.25,o+g*2.45),Math.max(o-g*.25,o+g*2.45),b+2.3,b+2.45,[.33,.32,.29]);lbox(t,'col',s+.8,s+1.7,o-g*.02-.02,o-g*.02+.02,b+.95,b+1.75,[.08,.09,.09])}};
function*fix217n(t){let n=0;for(const[s,o,kind,tag]of N217.fixtures){
    if(!brOn&&kind==='告示直'&&(s===579896||s===580173))continue;
    if(s<t.s[0]||s>=t.s[1])continue;const[q,on]=place217(t,s,o),b=on?PY:GY,m=kind.match(/^(銀箱|灰箱|箱)(\d)$/),big=/^(箱|屋|桿箱|銀箱|灰箱)/.test(kind);if(on&&big)continue;if(mtT(s)&&![30,31].includes(mtT(s)[4])&&!/^(菱背|圓背)/.test(kind))continue;
  if(m&&m[1]!=='箱')FX217[m[1]](t,s,q,b,+m[2]);else if(FX217[kind])FX217[kind](t,s,q,b);else fixture217(t,[s,q,kind,tag||'']);if(++n%5===0)yield}}
// 路旁欄杆、擋牆、隔音牆。[起,迄,側,樣式,高,迄高,顏色,上面加的,再往外多少]
// 樹林站內影片走最左股，左邊的柵欄從那股往外算
const SD217=s=>{const q=(window.R3SIDE||{})['Tf|樹林'],k=q?(s-q[0])/4:-1;if(k<0||k>=q[1].length-1)return 0;const i=Math.floor(k);return(q[1][i]+(q[1][i+1]-q[1][i])*(k-i))/100};
const ED217={牆:3.7,板:3.6,板座:3.5,板座高:3.7,板高:3.65,罩:3.7,斜:4.1,柵:3.9,網:3.9,橫:3.5,護:3.9,樁:3.8,座欄:3.7,花欄:3.6,引道:3.6};
function*edge217n(t){for(const[a,b,sd,ty,h0,h1,c,up,far]of N217.edges){const A=Math.max(a,t.s[0]),B=Math.min(b,t.s[1]);if(A>=B)continue;const g=sd==='L'?-1:1,b0=ED217[ty]+far,base=s=>onBr217(s)&&ty!=='斜'?2.8:b0,O=s=>g<0?SD217(s)-base(s):sideClear.bridgeSide(t,s,nOff(s)+base(s)),n=Math.max(1,Math.round((B-A)/8)),st=(B-A)/n,lat=[],skip=[];
  for(let i=0;i<=n;i++){const s=A+st*i;let o=O(s);for(let k=0;k<26;k++){const p=LF(t,s,o);if(t.TD(p[0],p[2])>=2.35)break;o+=g*.45}lat.push(o)}
  // 相鄰格取靠外的，再放緩，牆才不會鋸齒
  for(let k=0;k<3;k++){const w=lat.slice();for(let i=0;i<=n;i++){const m=Math.max(Math.abs(w[i]),Math.abs(w[i-1]??0)-.8,Math.abs(w[i+1]??0)-.8);lat[i]=g*m}}
  for(let i=0;i<n;i++){const s=A+st*i,e=s+st,m=(s+e)/2,om=(lat[i]+lat[i+1])/2,p=LF(t,m,om);if(t.XG.some(x=>Math.abs(x.s-m)<11)||t.plat.some(r=>inside(r.p,p[0],p[2]))||mtT(m)&&mtT(m)[4]!==30&&ty!=='引道')continue;if(Math.abs(om)>Math.abs(O(m))+8)continue;
    // 兩端各自避開軌道仍可能分處外側線兩邊。逐米檢查整段，不能斜切西正線。
    if(t.westBores&&g>0){
      let crossing=false;
      for(let u=0;u<=Math.ceil(st);u++){
        const f=u/Math.ceil(st),v=LF(t,s+st*f,lat[i]*(1-f)+lat[i+1]*f);
        if(t.TD(v[0],v[2])<2.05){crossing=true;break}
      }
      if(crossing)continue;
    }
    const f=(m-a)/(b-a),H=h0+(h1-h0)*f,o0=lat[i],o1=lat[i+1],P=(k,d,y)=>PT_(t,k?e:s,(k?o1:o0)+g*d,y),q=p[3],N_=[-q.nx*g,0,-q.nz*g],v=.9+.2*rand217(Math.floor(m*.37)*g),K=c.map(x=>x*v),y0=ty==='斜'||ty==='牆'?Math.min(GY,mtY(t,m,om+g*.3)??GY)-.4:GY-.45;
    const face=(mt,d0,u,d1,w,col,us=2.4)=>{quad(bl(mt,p[0],p[2]),P(0,d0,u),P(1,d0,u),P(1,d1,w),P(0,d1,w),[s/us,0,e/us,0,e/us,(w-u)/us,s/us,(w-u)/us],N_,col)},wall=(mt,d,w,u,y,col)=>{face(mt,d,u,d,y,col);quad(bl(mt,p[0],p[2]),P(1,d+w,u),P(0,d+w,u),P(0,d+w,y),P(1,d+w,y),[e/2.4,0,s/2.4,0,s/2.4,(y-u)/2.4,e/2.4,(y-u)/2.4],N_.map(x=>-x),col);quad(bl(mt,p[0],p[2]),P(0,d,y),P(1,d,y),P(1,d+w,y),P(0,d+w,y),[0,0,1,0,1,.1,0,.1],[0,1,0],col.map(x=>x*1.12))},
     rail=(ys,w,col)=>{for(const y of ys)bar('col',P(0,0,y),P(1,0,y),w,col)},posts=(d,y,w,col,mt='col')=>{const k=Math.max(1,Math.round(st/d));for(let j=0;j<k;j++){const x=s+st*j/k,z=LF(t,x,o0+(o1-o0)*j/k);box(mt,z[0],y0+.2,z[2],w,y-y0-.2,w,YAW(z[3]),col)}};
    if(ty==='牆'){wall('conc',0,.28,y0,H,K);if(up==='欄'){rail([H+.45,H+.95],.05,[.6,.61,.6]);posts(2.4,H+1,.06,[.6,.61,.6])}if(up==='網')rail9(t,s,e,x=>o0+(o1-o0)*(x-s)/st,H,'fen3',1.2,[.5,.52,.5]);if(H>=2.2)for(let j=0;j<3;j++){const u=rand217(m+j*7.3),z=P((j+u)/3,.55+u,H-.25);card(z[0],z[1],z[2],q.dx,q.dz,3.4,1.3+1.7*u,'b1',u<.5?0:1,u<.5?1:0,[.78,.88,.62]);if(u>.45){const k=P((j+.5)/3,-.06,H-1.25);card(k[0],k[1],k[2],q.dx,q.dz,2.3,1.5,'ivy',0,1,[.62,.72,.5])}}}
    else if(ty==='斜'){const T=H*(.86+.24*rand217(Math.floor(m*.21))),k=.33*T;for(const[d0,u,d1,w,z]of[[0,y0,k*.55,T*.55,1],[k*.55,T*.55,k,T,1.07]])face('conc',d0,u,d1,w,K.map(x=>x*z),3.2);quad(bl('conc',p[0],p[2]),P(0,k,T),P(1,k,T),P(1,k+1.4,T+.15),P(0,k+1.4,T+.15),[0,0,2,0,2,.5,0,.5],[0,1,0],K)}
    else if(ty==='板'){wall('corr',0,.08,y0,H,K);posts(2.9,H+.05,.11,K.map(x=>x*.8))}
    else if(ty==='板座'||ty==='板座高'){const z=ty==='板座'?.7:H*.5;wall('conc',0,.25,y0,z,[.43*v,.42*v,.39*v]);wall('corr',.05,.08,z,H,K);posts(3,H+.05,.13,[.4,.42,.4])}
    else if(ty==='板高'){wall('corr',.05,.08,1.25,1.25+H,K);posts(3,1.3+H,.12,[.42,.44,.42])}
    else if(ty==='罩'){wall('conc',0,.25,y0,.75,[.44,.43,.4]);for(let j=0;j<4;j++){const F=u=>[-1.05*(1-Math.cos(u*1.25))/.685,.75+(H-.75)*Math.sin(u*1.25)/.949],[d0,u0]=F(j/4),[d1,u1]=F((j+1)/4);for(const r of[1,-1])quad(bl('corr',p[0],p[2]),P(0,d0,u0),P(1,d0,u0),P(1,d1,u1),P(0,d1,u1),[s/2,u0/2,e/2,u0/2,e/2,u1/2,s/2,u1/2],[N_[0]*r,-.2*r,N_[2]*r],K);for(const x of[0,1])bar('col',P(x,d0-.03,u0),P(x,d1-.03,u1),.12,[.56,.58,.58])}}
    else if(ty==='柵')rail9(t,s,e,x=>o0+(o1-o0)*(x-s)/st,GY-.1,'fen',H+.1,K);
    else if(ty==='網'){rail9(t,s,e,x=>o0+(o1-o0)*(x-s)/st,GY-.1,'fen3',H+.1,K);posts(2.6,H,.06,K)}
    else if(ty==='橫'){rail([.35,.7,H],.055,K);posts(2.4,H+.04,.08,K)}
    else if(ty==='護'){bar('col',P(0,0,.55),P(1,0,.55),.28,K);posts(3.6,.75,.13,K.map(x=>x*.8))}
    else if(ty==='樁'){rail([.35,.75],.06,K.map(x=>x*.9));posts(2,H,.16,K,'conc')}
    else if(ty==='座欄'){wall('conc',0,.24,y0,.38,[.46,.45,.42]);rail([.55,1.15],.06,K);posts(1.25,1.18,.06,K)}
    else if(ty==='花欄'){wall('conc',0,.2,y0,.35,K);bar('conc',P(0,.1,.95),P(1,.1,.95),.18,K);posts(1.1,.95,.16,K,'conc')}
    else if(ty==='引道'){wall('conc',0,.4,y0,H,K);rail([H+.5,H+1],.05,[.6,.61,.6])}
    if(i%6===5)yield}
  yield}}
// 橋上已經照影片放了欄杆或隔音牆的地方，不再畫通用護欄
const near217=(s,g)=>g<0&&s>703880&&s<705440||g>0&&s>705490&&s<705545||N217.edges.some(e=>e[2]===(g<0?'L':'R')&&s>=e[0]-3&&s<=e[1]+3);
function rail217n(t,a,b,p,g){for(let u=a;u<b-.05;u+=8){const e=Math.min(b,u+8);if(!near217((u+e)/2,g)){const c=[.5,.51,.5];for(const y of[.35,.75,1.1])bar('col',PT_(t,u,p,y),PT_(t,e,p,y),.05,c);for(let v=u;v<e;v+=2){const z=LF(t,v,p);box('col',z[0],-.2,z[2],.07,1.34,.07,YAW(z[3]),c)}}}}
const onBr217=s=>(LI.br||[]).some(r=>s>=r[0]&&s<=r[1]);
// 道碴與軌枕：影片裡是深褐帶鏽色（跟花蓮—蘇澳新同一套調色）
function*bed217n(t){const end=null;ballast217();for(const[key,b]of BK){const mat=key.split('|')[0];if(mat!=='track'&&mat!=='ballast')continue;if(mat==='track'){BK.set(key.replace('track|','track217|'),b);BK.delete(key)}
  for(let j=0;j<b.p.length;j+=3){const x=b.p[j]+t.o[0],z=b.p[j+2]+t.o[1];if(end&&(x-end.gx)*end.dx+(z-end.gz)*end.dz<0)continue;const v=.8+.06*Math.sin(x*.24+z*.13)+.05*Math.sin(x*.029-z*.061)+.1*rand217(Math.floor(x*.5)+Math.floor(z*.5)*31);
    if(mat==='track'){const r=.5+.5*Math.sin(x*.037+z*.048);b.c[j]*=v*(1.04+.08*r);b.c[j+1]*=v*(.92-.08*r);b.c[j+2]*=v*(.82-.08*r)}else{b.c[j]*=v*.98;b.c[j+1]*=v*1.0;b.c[j+2]*=v*1.04}}yield}}
function*north217(t){if(!N217||t.s[1]<=N217A||brOn&&t.s[0]<580300||t.s[0]>711100)return;if(!t.TD)trackDist(t);const I=s=>s>=t.s[0]&&s<t.s[1],G=(s,o)=>{const y=mtY(t,s,o);return y==null?GY:y};
  const h={A0:t.s[0],B0:t.s[1],I,G,F:(s,o,y)=>PT_(t,s,o,y),post:(s,o,H,c=[.62,.64,.63],y=G(s,o))=>{const p=LF(t,s,o);cylz('col',p[0],p[2],y,y+H,.045,.04,c,7);return[p,y+H]}};
  yield*boards217n(t,h);yield*fix217n(t);yield*edge217n(t);yield*places217n(t,h);yield*verges217(t,N217)}
