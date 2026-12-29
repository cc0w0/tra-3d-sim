// ===== 第 16 批（池上→玉里，逆行）：照 2021-12-29 的 421 次影片；東里、東竹、新秀姑巒溪橋、樂樂溪橋、玉里以 2023／2026「改線更新」為準 =====
// 東里～玉里雙線：圖面基準 S＝左股、N＝右股（往玉里看）。2021 年 421 次（震前）逆行走 N 股；2022/12/28 的 408 次、2023/1/7 影片順行也走 N 股（司機左手邊）
// 現在：順行走 N 股（照影片）、逆行走 S 股（推論：對向那一股）。玉里站內照影片：順行停 S 側、逆行停 N 側，靠南端兩組渡線換股
const sw0=S=>{const w=LI&&LI.sw;if(!w||!(S>w[0]))return 0;const u=(S-w[0])/w[1],i=Math.floor(u);return i>=w[2].length-1?0:(w[2][i]+(w[2][i+1]-w[2][i])*(u-i))/100},sm16=(S,a,b)=>{const h=8.7,F=x=>x<-h?0:x<h?(x+h)*(x+h)/4/h:x;return(F(S-a)-F(S-b))/(b-a)};
const SW=(S,k)=>k=='N'?sw0(S)*sm16(S,417112,417168):sw0(S)*sm16(S,416847,416903);
function swp(q,k,t){const S=S_of(k,t),d=SW(S,k);if(!d)return q;const g=(SW(S+3,k)-SW(S-3,k))/6*(k=='S'?1:-1),X=q.dx+q.nx*g,Z=q.dz+q.nz*g,l=Math.hypot(X,Z);q.gx+=q.nx*d;q.gz+=q.nz*d;q.dx=X/l;q.dz=Z/l;q.nx=-q.dz;q.nz=q.dx;return q}
{const GR=[.33,.34,.35],DG=[.07,.17,.14],CR=[.86,.84,.72],BR=[.2,.16,.13];Object.assign(PH,{
 富里:[[398476,398623,-9.5,-1,'flat',{y:3.75,up:.04,th:.42,fc:[.76,.77,.75],un:[.66,.66,.63],um:'conc',tp:[.52,.53,.52],pc:GR,round:.27,ev:2}],[398550,398600,4,14,'flat',{y:3.6,up:.04,th:.4,fc:[.6,.61,.6],un:[.4,.4,.38],um:'conc',tp:[.5,.51,.5],pc:[.1,.11,.12],round:.13,ev:1}]],
 東竹:[[404733,404805,-9.5,-1,'gable',{y:3.75,up:.55,th:.2,fc:[.1,.15,.13],un:[.14,.16,.15],tp:[.16,.17,.18],bm:DG,pc:DG,w:.34,ev:3,yb:1}]],
 東里:[[410690,410757,-9.5,-1,'gable',{y:3.9,up:.42,th:.2,fc:CR,un:[.7,.69,.62],tp:[.88,.85,.66],bm:[.7,.72,.72],pc:[.74,.76,.76],w:.28,ev:2}],[410690,410757,5,11.5,'gable',{y:3.9,up:.42,th:.2,fc:CR,un:[.7,.69,.62],tp:[.88,.85,.66],bm:[.7,.72,.72],pc:[.74,.76,.76],w:.28,ev:2}]],
 玉里:[[417347,417527,1,8,'gable',{y:3.85,up:.6,th:.22,fc:BR,un:[.24,.19,.16],tp:[.5,.5,.48],bm:[.17,.15,.14],pc:[.42,.36,.31],w:.52,ev:3,foot:1}],[417333,417526,17,24,'tilt',{y:3.75,up:.5,th:.2,fc:BR,un:[.24,.19,.16],tp:[.46,.46,.45],bm:[.17,.15,.14],pc:[.42,.36,.31],w:.5,ev:3,foot:1}]]});
 PCUT.push([398300,398740,-20,-10],[398500,398640,6,24],[404400,404860,5,24],[404400,404900,-24,-12],[410560,410960,-16,-7],[410560,410960,13,34],[417150,417660,17,42],[417150,417660,-30,-1]);}
CX14.push([397918.3,['La','Ra'],[]],[399294.3,['La'],['Rb']],[400953.4,['Lb'],['Ra']],[403579.8,['Lb'],['Rb']],[417094.1,['Ra'],['Lb']],[418189.1,[],['La','Rb']],[418269.1,['Ra'],['Rb']],[418771,[],['La','Rb']]);
// 檳榔（影片確定的）：[截圖那一刻的里程,橫距,棵數,間距]
const BET16=[[405035,-15,3,5],[405279,80,16,7],[405527,20,3,6]];
const NR16=[[397705,397865],[401766,401858],[402730,402846],[405764,405794],[410900,411520],[413530,416360]],VIA16=[413543,416344],ARC16=[[416018,416098,'客城二號橋'],[416180,416260,'客城一號橋']];
M.sl16=L({...po(4),map:(x=>{x.wrapS=x.wrapT=THREE.RepeatWrapping;return x})(ctex(128,128,(c,w,h)=>{c.fillStyle='#6d6c67';c.fillRect(0,0,w,h);let q=5;const R=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<500;i++){const k=70+R()*60|0;c.fillStyle=`rgba(${k},${k-1},${k-6},.3)`;c.fillRect(R()*w,R()*h,1+R()*5,1+R()*4)}for(const x of[.313,.687]){c.fillStyle='#8a8880';c.fillRect((x-.095)*w,0,.19*w,h);for(let i=0;i<4;i++){c.fillStyle='#3a352f';c.fillRect((x-.07)*w,(i+.32)*h/4,.14*w,h*.075);c.fillStyle='#1d1b19';c.fillRect((x-.02)*w,(i+.34)*h/4,.04*w,h*.06)}}}))});
// 拱橋裡的電桿改由橋上另做
function cat16(t){if(t.s[1]<415900||t.s[0]>416400)return;t.cat=t.cat.filter(c=>{const s=ptN(t,c[0],c[1]);return!ARC16.some(a=>s>a[0]-3&&s<a[1]+3)})}
function*arch16(t,a,b,nm){const L_=b-a,D=s=>nOff(s),rise=13.4,OR=[.86,.42,.14],RD=[.42,.06,.055],P=(s,o,y)=>LF(t,s,o,y).slice(0,3),h=u=>4*rise*u*(1-u),lean=.155,ro=(s,g,y)=>(g<0?-3.95:D(s)+3.95)-g*(y+1)*lean,n=26,A0=t.s[0],B0=t.s[1];if(b<A0||a>=B0)return;if((a+b)/2<A0||(a+b)/2>=B0)return;
 for(const g of[-1,1]){for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,s=a+L_*u,e=a+L_*v,y=h(u)-1,z=h(v)-1,o=ro(s,g,y),p=ro(e,g,z);// 箱形拱肋：外側、上緣橘黃，內側深紅
   const w=.42,d=.72,Q=(S,O,Y,x,k)=>P(S,O+x,Y+k),c=(f,cl)=>quad(bl('col',P(s,o,y)[0],P(s,o,y)[2]),...f,[0,0,1,0,1,1,0,1],null,cl);
   for(const[x,cl]of[[g*w,OR],[-g*w,[.62,.13,.07]]])for(const r of[0,1]){const f=[Q(s,o,y,x,-d),Q(e,p,z,x,-d),Q(e,p,z,x,d),Q(s,o,y,x,d)];c(r?f:f.reverse(),cl)}
   for(const[k,cl]of[[d,OR],[-d,[.5,.1,.06]]])for(const r of[0,1]){const f=[Q(s,o,y,-w,k),Q(e,p,z,-w,k),Q(e,p,z,w,k),Q(s,o,y,w,k)];c(r?f:f.reverse(),cl)}}
  // 吊桿
  for(let i=2;i<n-1;i+=1){const u=i/n,s=a+L_*u,y=h(u)-1.6;if(y>1.4)bar('col',P(s,ro(s,g,0),.2),P(s,ro(s,g,y),y),.09,[.5,.09,.06])}
  // 紅欄杆、紅邊梁
  for(let s=a;s<b-.1;s+=8){const e=Math.min(b,s+8),o=S=>g<0?-3.35:D(S)+3.35;lbox(t,'col',s,e,o(s)-.12,o(s)+.12,-.7,-.1,RD);for(const y of[.35,.72,1.05])bar('col',P(s,o(s),y),P(e,o(e),y),.07,[.6,.13,.08]);for(let v=s;v<e;v+=2){const p=LF(t,v,o(v));box('col',p[0],-.1,p[2],.07,1.15,.07,YAW(p[3]),[.6,.13,.08])}}yield}
 // 橫梁：第一支掛橋名牌
 const B=[];for(const u of[.155,.235,.345,.5,.655,.765,.845])B.push(u);for(const u of B){const s=a+L_*u,y=h(u)-1.3;bar('col',P(s,ro(s,-1,y),y),P(s,ro(s,1,y),y),.62,RD)}
 for(const[u,d]of[[.155,-1],[.845,1]]){const s=a+L_*u+d*.42,p=LF(t,s,D(s)/2,h(.155)-1.35),q=p[3];plane(pane('kc16'+nm,360,88,(c,w,H)=>{c.fillStyle='#17395a';c.fillRect(0,0,w,H);c.strokeStyle='#dfe5e8';c.lineWidth=3;c.strokeRect(4,4,w-8,H-8);[...nm].forEach((x,i)=>txt(c,x,w*(i+.75)/(nm.length+.5),H*.53,H*.58,'#eef2f4','"DFKai-SB","BiauKai","Noto Serif TC9",serif',800))}),3.7,.92,p[0],p[1],p[2],Math.atan2(q.dx*d,q.dz*d))}
 // 橋裡紅褐色電桿（吊著架空線）
 for(const s of[a-9,b+9])for(const g of[-1,1]){const o=g<0?-3.4:D(s)+3.4,p=LF(t,s,o);box('col',p[0],-.5,p[2],.34,8,.34,YAW(p[3]),[.36,.13,.08])}yield}
function*photoExtra16(t){if(t.s[1]<=391200&&!(t.s[0]<382300&&t.s[1]>382000)||!t.mt)return;const A0=t.s[0],B0=t.s[1],I=s=>s>=A0&&s<B0,F=(s,o,y)=>LF(t,s,o,y).slice(0,3),G=(s,o)=>{const y=mtY(t,s,o);return y==null?GY:y},cl=(a,b)=>[Math.max(a,A0),Math.min(b,B0)];
 const win=(s0,s1,o,y0,y1,n,c=[.1,.13,.15])=>{for(let i=0;i<n;i++)lbox(t,'col',s0+(s1-s0)*(i+.2)/n,s0+(s1-s0)*(i+.8)/n,o-.04,o+.04,y0,y1,c)};
 const seq=(a,b,st,f)=>{const[u,v]=cl(a,b);for(let s=u;s<v-.1;s+=st)f(s,Math.min(v,s+st))};
 const boxes=(s,o,n,k=[.5,.48,.44])=>{for(let i=0;i<n;i++)if(I(s+i*1.6)){const p=LF(t,s+i*1.6,o),y=G(s,o);box('conc',p[0],y-.3,p[2],.95,.5,1.35,YAW(p[3]),[.5,.49,.46]);box('col',p[0],y+.2,p[2],.8,1.35,1.2,YAW(p[3]),k)}};
 const roof2=(s0,s1,o0,o1,h,up,c)=>{const m=(o0+o1)/2,A=F(s0,o0,h),B=F(s1,o0,h),C=F(s1,o1,h),D=F(s0,o1,h),E=F(s0,m,h+up),K=F(s1,m,h+up);for(const[a,b,x,y]of[[A,B,K,E],[D,C,K,E]])for(const g of[1,-1])quad(bl('corr',a[0],a[2]),a,b,x,y,[0,0,(s1-s0)/4,0,(s1-s0)/4,1,0,1],[0,g,0],c);for(const[a,b,e]of[[A,D,E],[B,C,K]])for(const f of[1,-1])quad(bl('col',a[0],a[2]),a,b,e,e,[0,0,1,0,.5,1,.5,1],null,[.6,.59,.55])};
 const bush9=(s,o,h,w,c=[.86,1.05,.6])=>{const p=LF(t,s,o),y=G(s,o);bush(p[0],y-.1,p[2],h,w,c)};
 const tree=(s,o,h,k=0,c=[.92,1.02,.82])=>{o=sideClear.outer(t,s,o,1.84+h*.46);const p=LF(t,s,o),y=G(s,o),a=rnd()*3;for(let u=0;u<2;u++)card(p[0],y-.2,p[2],Math.cos(a+u*1.57),Math.sin(a+u*1.57),h*.9,h,VK[k],...(rnd()<.5?[0,1]:[1,0]),c)};
 const palm=(s,o,h)=>{o=sideClear.outer(t,s,o,1.84+h*.38);const p=LF(t,s,o),y=G(s,o);for(const a of[vAx()+(rnd()-.5)*.5,vAx()+1.57])card(p[0],y-.1,p[2],Math.cos(a),Math.sin(a),h*.73,h,'P',0,1,[1,1.05,.95])};
 const wrail=(a,b,o,y,c=[.62,.63,.6])=>seq(a,b,12,(s,e)=>{const f=typeof o=='function'?o:()=>o;for(const h of[.35,.7,1.05])bar('col',F(s,f(s),y+h),F(e,f(e),y+h),.05,c);for(let u=s;u<e;u+=2){const p=LF(t,u,f(u));box('col',p[0],y,p[2],.07,1.05,.07,YAW(p[3]),c)}});
 const board=(s,o)=>{if(!I(s))return;const p=LF(t,s,o);const n=LI.st.find(q=>s>q.S[0]-60&&s<q.S[1]+60);if(n)nbPut(n.n,p[0],p[2],0,p[3].nx,p[3].nz)};
 // 停車位置（車廂）牌：影片讀得到數字的才放
 const carp=(s,o,nm,n,y=2.35,red)=>{if(!I(s))return;const p=LF(t,s,o);for(const f of[1,-1])plane(pane('cp16'+nm+n,84,128,(c,w,h)=>{c.fillStyle=red?'#1b4fa0':'#f2f3ef';c.fillRect(0,0,w,h);tx_(c,nm,w/2,h*.2,24,red?'#fff':'#17191b',800);if(red){c.fillStyle='#f4f4f0';c.fillRect(8,h*.36,w-16,h*.56)}tx_(c,n,w/2,h*.66,62,red?'#c02a22':'#17191b',800)}),.4,.6,p[0]+p[3].dx*.05*f,PY+y,p[2]+p[3].dz*.05*f,Math.atan2(p[3].dx*f,p[3].dz*f));box('col',p[0],PY+y-.31,p[2],.42,.62,.07,YAW(p[3]),[.5,.52,.53]);bar('col',[p[0],PY+y+.3,p[2]],[p[0],PY+y+.75,p[2]],.03,[.6,.62,.63])};
 // 白色框形柵欄（月台端）
 const wfr=(s,o,txt)=>{if(!I(s))return;const p=LF(t,s,o),c=[.88,.89,.87],P=(e,y)=>[p[0]+p[3].nx*e,PY+y,p[2]+p[3].nz*e];for(const e of[-.95,.95])bar('col',P(e,0),P(e,1.2),.07,c);bar('col',P(-.95,1.2),P(.95,1.2),.07,c);bar('col',P(-.95,.45),P(.95,.45),.05,c);if(txt)for(const f of[1,-1])plane(pane('noen',220,64,(c,w,h)=>{c.fillStyle='#f1f0ec';c.fillRect(0,0,w,h);tx_(c,'禁止通行',w/2,h*.52,30,'#a33a34');for(const x of[24,w-24]){c.fillStyle='#c22d2a';c.beginPath();c.arc(x,h/2,15,0,7);c.fill();c.fillStyle='#fff';c.fillRect(x-10,h/2-3,20,6)}}),1.7,.5,p[0]+p[3].dx*.05*f,PY+.82,p[2]+p[3].dz*.05*f,Math.atan2(p[3].dx*f,p[3].dz*f))};
 // 路燈：柱＋雙圓燈罩
 const lamp2=(s,o,c=[.84,.85,.83],n=2)=>{if(!I(s))return;const p=LF(t,s,o),U=p[3];cylz('col',p[0],p[2],PY,PY+3.7,.07,.055,c,8);bar('col',[p[0]-U.nx*.42*(n>1),PY+3.6,p[2]-U.nz*.42*(n>1)],[p[0]+U.nx*.42,PY+3.6,p[2]+U.nz*.42],.045,c);for(const e of n>1?[-.42,.42]:[.42]){cylz('col',p[0]+U.nx*e,p[2]+U.nz*e,PY+3.55,PY+3.8,.24,.05,[.3,.32,.32],10);cylz('lamp',p[0]+U.nx*e,p[2]+U.nz*e,PY+3.4,PY+3.55,.13,.13,[.8,.81,.76],8)}};

 const near=(a,b)=>A0<b&&B0>a,D=s=>nOff(s);
 const post=(s,o,h,c=[.62,.64,.63],y=G(s,o))=>{const p=LF(t,s,o);cylz('col',p[0],p[2],y,y+h,.045,.04,c,7);return[p,y+h]};
 // 朝南（逆行看得到）的牌；f=-1 朝北
 const sgn=(s,o,w,h,y,key,pw,ph,f,dir=1,at=.4)=>{if(!I(s))return;const p=LF(t,s,o),q=p[3],m=plane(pane(key,pw,ph,f),w,h,p[0]-q.dx*.07*dir,y,p[2]-q.dz*.07*dir,Math.atan2(-q.dx*dir,-q.dz*dir));m.material.alphaTest=at;return m};
 const pre=(s,o,x,bg,fg,on)=>{if(!I(s))return;const y=on?2.6:G(s,o)+2.05;if(!on)post(s,o,2.7,[.2,.21,.22]);sgn(s,o,.62,1.32,y,'pre16'+x+bg,80,170,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);[...x].forEach((q,i)=>tx_(c,q,w/2,h*(.3+i*.42),60,fg,800))},1,0)};
 const kmb=(s,x,o=3.4)=>{if(!I(s))return;const y=G(s,o);post(s,o,1.5);sgn(s,o,.52,.46,y+1.5,'km16'+x,96,84,(c,w,h)=>{c.fillStyle='#1c6fb8';c.fillRect(0,0,w,h);c.strokeStyle='#eef3f6';c.lineWidth=4;c.strokeRect(4,4,w-8,h-8);tx_(c,x,w/2,h*.55,50,'#fff',800)},1,0)};
 const dia=(s,o,x,bd,fg,h=2.1)=>{if(!I(s))return;const y=G(s,o);post(s,o,h);sgn(s,o,.95,.95,y+h+.2,'dia16'+x+bd,128,128,(c,w,H)=>{c.clearRect(0,0,w,H);c.save();c.translate(w/2,H/2);c.rotate(Math.PI/4);const a=w*.68;c.fillStyle=bd;c.fillRect(-a/2,-a/2,a,a);c.fillStyle='#f3f4f1';c.fillRect(-a/2+8,-a/2+8,a-16,a-16);c.restore();tx_(c,x,w/2,H*.53,x.length>1?31:48,fg,800)})};
 const disc=(s,o,x,ring,y)=>sgn(s,o,.62,.62,y,'rd16'+x+ring,96,96,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#f3f4f1';c.beginPath();c.arc(w/2,h/2,w/2-1,0,7);c.fill();c.strokeStyle=ring;c.lineWidth=9;c.beginPath();c.arc(w/2,h/2,w/2-6,0,7);c.stroke();tx_(c,x,w/2,h*.55,x.length>2?36:46,'#16181a',800)});
 const pent=(s,o,d)=>{if(!I(s))return;const y=Math.max(GY,G(s,o)>-1.5?G(s,o):-.1),p=LF(t,s,o);cylz('col',p[0],p[2],y,y+2.2,.05,.05,[.3,.32,.33],6);sgn(s,o,.6,.62,y+2.4,'pent16',96,100,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#121416';c.beginPath();c.moveTo(w/2,2);c.lineTo(w-3,h*.38);c.lineTo(w*.82,h-3);c.lineTo(w*.18,h-3);c.lineTo(3,h*.38);c.fill()},d);sgn(s,o,.6,.62,y+2.4,'pent16',96,100,()=>{},-d);if(d>0)xs5(t,s,o,y+2.4,.17)};
 const cocon=(s,o,h)=>{if(!I(s))return;const p=LF(t,s,o);if(TDG&&TDG(p[0],p[2])<4.5)return;palm(s,o,h)};
 // ---- 沿線零星 ----
 kmb(395682,'109');kmb(408592,'96');kmb(409572,'95');kmb(410430,'91',4.75);kmb(418466,'83');
 pre(397110,3.05,'富里','#f3f5f3','#1c1e20',1);pre(403390,-4.6,'東竹','#f3f5f3','#1d5fa8');pre(415876,D(415876)+3.4,'玉里','#f3f5f3','#1c1e20',1);

 for(const[s,o,l]of[[416676,-3.4,1],[416676,D(416676)+3.4,0]]){dia(s,o,'ATS','#b8262a','#22262a',1.5);if(I(s)){const p=LF(t,s,o),y=G(s,o)+2.55;box('col',p[0],y,p[2],.3,.34,.26,YAW(p[3]),[.12,.13,.14]);if(l)glow(p[0]-p[3].dx*.2,y+.17,p[2]-p[3].dz*.2,0xff2a1e,.42)}}
 for(const o of[-3.5,D(416838)+3.3]){disc(416838,o,'110','#c22d2a',2.75);disc(416838,o,'85','#17191b',2.05);if(I(416838))post(416838,o,3.6)}
 pent(416276,-3.6,1);pent(416276,D(416276)+3.6,1);pent(398720,-6.2,1);pent(417318,-9,1);
 boxes(395366,4.4,3,[.42,.36,.3]);boxes(394786,4.6,2,[.7,.67,.55]);boxes(396540,4.4,1);boxes(400926,4.6,5);boxes(403200,4.6,2);boxes(403215,-4.8,1);boxes(406662,-4.8,2);boxes(404870,8.6,3);boxes(410884,D(410884)+3.6,2,[.6,.55,.5]);boxes(416846,-6.4,2);
 // 26:20 左邊黑瓦白牆平房、磚紅矮欄杆
 if(I(393390)){lbox(t,'conc',393378,393402,-32,-20,G(393390,-26),3.6+G(393390,-26),[.86,.86,.83]);roof2(393376,393404,-33,-19,3.6+G(393390,-26),1.7,[.13,.135,.14]);wrail(393350,393405,-9,G(393380,-9),[.45,.18,.14])}
 // 26:30 右邊紅褐色施工圍籬
 seq(393640,393720,8,(s,e)=>lbox(t,'corr',s,e,19,19.15,G(s,19)-.2,G(s,19)+2.4,[.45,.12,.1]));
 // 26:40 紅屋頂、掛燈籠的房子
 if(I(393950)){const y=G(393950,-27);lbox(t,'conc',393942,393958,-32,-23,y,y+3,[.8,.77,.7]);roof2(393940,393960,-33,-21.6,y+3,2,[.56,.1,.07]);for(let i=0;i<6;i++){const p=LF(t,393942+i*3,-21.8);cylz('col',p[0],p[2],y+2.2,y+2.7,.18,.18,[.75,.08,.05],8)}}
 // 27:00 右邊整地、灰色擋土牆
 seq(394500,394560,8,(s,e)=>lbox(t,'conc',s,e,24,24.6,G(s,24)-.5,G(s,24)+4.4,[.5,.5,.48]));
 // 28:40 左邊白色大廠房、綠色鐵皮廠房
 if(I(397560)){const y=G(397560,-70);lbox(t,'corr',397540,397590,-96,-66,y,y+11,[.86,.87,.86]);lbox(t,'corr',397500,397534,-96,-70,y,y+8,[.42,.62,.5]);roof2(397498,397536,-97,-69,y+8,1.6,[.4,.58,.48]);yield}
 // 30:30 右邊三層樓房；30:50 左邊石塊外牆房子、水塔、綠圍籬
 if(I(400880)){const y=G(400880,16);lbox(t,'conc',400862,400884,12.5,24,y,y+9.6,[.84,.83,.8]);for(const h of[1,4.2,7.4])win(400864,400882,12.45,y+h,y+h+1.4,4);roof2(400861,400885,11.8,24.6,y+9.6,1.6,[.36,.34,.32])}
 if(I(401526)){const y=G(401526,-11);lbox(t,'conc',401516,401530,-20,-9.4,y,y+4.6,[.5,.5,.5]);win(401518,401528,-9.35,y+1.4,y+2.9,2);const p=LF(t,401520,-12);cylz('col',p[0],p[2],y+4.6,y+6.6,.75,.75,[.72,.73,.74],14);seq(401490,401560,8,(s,e)=>lbox(t,'corr',s,e,-7.2,-7.1,y,y+2,[.1,.34,.24]))}
 // 31:20 右邊大型建築（黃色鋼架、圓塔）
 if(I(402620)){const y=G(402620,95);lbox(t,'conc',402590,402660,80,120,y,y+11,[.72,.74,.76]);for(let i=0;i<8;i++)bar('col',F(402592+i*9.6,79,y+4),F(402592+i*9.6,79,y+14),.4,[.78,.6,.12]);bar('col',F(402592,79,y+14),F(402660,79,y+14),.5,[.78,.6,.12]);const p=LF(t,402672,88);cylz('conc',p[0],p[2],y,y+13,4.6,4.6,[.84,.84,.82],18);yield}
 // 33:20～33:30 右邊綠白欄杆、自行車道
 {const[a,b]=cl(405764,406200);if(b-a>4){const c=[.6,.8,.75];seq(a,b,12,(s,e)=>{const y=Math.max(G(s,4.3),-1);for(const h of[.5,1.1])bar('col',F(s,4.3,y+h),F(e,4.3,y+h),.07,c);for(let u=s;u<e;u+=1){const p=LF(t,u,4.3);box('col',p[0],y,p[2],.05,1.1,.05,YAW(p[3]),c)}});yield}}
 if(I(405796)){const p=LF(t,405796,4.7),y=G(405796,4.7);sgn(405796,4.7,.8,1,y+2,'wr16',64,80,(c,w,h)=>{c.fillStyle='#f2f3f0';c.fillRect(0,0,w,h);c.fillStyle='#b8352c';for(let i=0;i<4;i++)c.fillRect(8,10+i*17,w-16,8)},1,0);post(405796,4.7,2.2)}
 // 綠色鐵絲網
 for(const[a,b,o]of[[397330,397700,-5.2],[397330,397700,5.2],[402380,402720,-5.4],[402380,402720,5.4],[402880,403120,5.2],[406900,407080,-5]]){const[u,v]=cl(a,b);if(v-u>2)rail9(t,u,v,o,GY,'fen',1.3,[.2,.42,.36])}
 // ---- 橋的欄杆 ----
 const zig=(a,b,o)=>seq(a,b,1.6,(s,e)=>{const y=-.15,g=[.5,.49,.45];for(const[u,h0,h1]of[[s,.55,1.15]]){bar('col',F(u,o,y+h1),F(Math.min(e,u+1.5),o,y+h0+.25),.1,g);const p=LF(t,u,o);box('col',p[0],y,p[2],.09,h1,.09,YAW(p[3]),g);const q=LF(t,u+.75,o);box('col',q[0],y,q[2],.05,.8,.05,YAW(q[3]),g)}});
 zig(397711,397858,-2.95);zig(401773,401851,-2.95);seq(397711,397760,6,(s,e)=>{for(const y of[.4,.9])bar('col',F(s,2.95,y),F(e,2.95,y),.09,[.45,.45,.42])});
 seq(401773,401851,8,(s,e)=>lbox(t,'conc',s,e,2.8,3,-.2,.45,[.5,.49,.46]));
 // 九岸溪橋：右邊鐵欄杆和走道
 seq(402737,402839,6,(s,e)=>{lbox(t,'conc',s,e,2.7,3.9,-.4,-.25,[.6,.59,.55]);const g=[.55,.57,.57];for(const y of[.25,1])bar('col',F(s,3.85,y),F(e,3.85,y),.07,g);for(let u=s;u<e;u+=.5){const p=LF(t,u,3.85);box('col',p[0],-.25,p[2],.03,1.25,.03,YAW(p[3]),g)}});yield;
 // 33:20 跨小路短橋：左邊水泥格欄杆
 seq(405764,405794,2,(s,e)=>{const c=[.45,.44,.4];for(const y of[.2,.7])bar('conc',F(s,-2.95,y),F(e,-2.95,y),.16,c);const p=LF(t,s,-2.95);box('conc',p[0],-.3,p[2],.22,1.3,.22,YAW(p[3]),c)});
 // 新秀姑巒溪橋、樂樂溪橋：水泥矮柱＋橫桿；電桿下白色鐵架平台；橋墩下半截磚紅色
 for(const[a,b]of[[410920,411502],VIA16]){let n=0;for(let s=Math.max(a,A0);s<Math.min(b,B0)-.1;s+=6){const e=Math.min(b,B0,s+6),c=[.47,.46,.42];if(ARC16.some(q=>s>q[0]-4&&s<q[1]-2))continue;for(const g of[-1,1]){const o=S=>sideClear.outer(t,S,g<0?-2.95:D(S)+2.95);for(const y of[.28,.72])bar('conc',F(s,o(s),y),F(e,o(e),y),.14,c);for(let u=s;u<e;u+=2){const p=LF(t,u,o(u));box('conc',p[0],-.3,p[2],.26,1.35,.26,YAW(p[3]),c)}}if(++n%8==0)yield}}
 if(near(410920,411502)){for(let s=410950;s<411494;s+=30)if(I(s)){const q=LF(t,s,D(s)/2);cylz('conc',q[0],q[2],-34,-5.6,1.95,1.95,[.5,.24,.17],16)}yield}
 for(let s=410965;s<416300;s+=90){if(s>411490&&s<413560||!I(s)||ARC16.some(q=>s>q[0]-12&&s<q[1]+12))continue;for(const g of[-1,1]){const o=g<0?-3.1:D(s)+3.1,w=[.84,.86,.85];for(const e of[-1.5,1.5]){bar('col',F(s+e,o,.1),F(s+e,o+g*1.5,.1),.06,w);bar('col',F(s+e,o+g*1.5,-.9),F(s+e,o+g*1.5,1),.06,w)}for(const y of[.1,.55,1])bar('col',F(s-1.5,o+g*1.5,y),F(s+1.5,o+g*1.5,y),.06,w)}}
 // 無碴道床（鐵軌直接鎖在水泥板上）＋右側走道邊的白灰矮牆
 {const[a,b]=cl(VIA16[0],416016);if(b-a>2){let n=0;for(let s=a;s<b-.05;s+=12){const e=Math.min(b,s+12),k=bl('conc',...(p=>[p[0],p[2]])(LF(t,s,0)));quad(k,F(s,-2.75,-.186),F(e,-2.75,-.186),F(e,D(e)+2.75,-.186),F(s,D(s)+2.75,-.186),[0,s/5,0,e/5,2,e/5,2,s/5],[0,1,0],[.4,.395,.37]);
   for(const o of[()=>0,D]){const j=bl('sl16',...(p=>[p[0],p[2]])(LF(t,s,o(s))));quad(j,F(s,o(s)-1.52,-.16),F(e,o(e)-1.52,-.16),F(e,o(e)+1.52,-.16),F(s,o(s)+1.52,-.16),[0,s/2.5,0,e/2.5,1,e/2.5,1,s/2.5],[0,1,0],[.95,.94,.9]);for(const g of[-1,1])quad(bl('conc',...(p=>[p[0],p[2]])(LF(t,s,o(s)))),F(s,o(s)+g*1.62,-.17),F(e,o(e)+g*1.62,-.17),F(e,o(e)+g*1.62,.02),F(s,o(s)+g*1.62,.02),[0,0,3,0,3,.2,0,.2],null,[.36,.355,.33])}
   if(++n%10==0)yield}yield}}
 // 有碴的橋：兩股中間補石碴
 for(const[a0,b0]of[[410920,411504],[416016,416346]]){const[a,b]=cl(a0,b0);for(let s=a;s<b-.05;s+=12){const e=Math.min(b,s+12);quad(bl('ballast',...(p=>[p[0],p[2]])(LF(t,s,0))),F(s,.9,-.192),F(e,.9,-.192),F(e,D(e)-.9,-.192),F(s,D(s)-.9,-.192),[.3,s/2.6,.3,e/2.6,1.3,e/2.6,1.3,s/2.6],[0,1,0],[.98,.87,.77])}yield}
 for(const[a,b,n]of ARC16)yield*arch16(t,a,b,n);
 // 高架旁的小路與散落石塊（2026 年影片：兩股中間有碎石）
 for(let s=414700;s<415700;s+=9)if(I(s)&&rnd()<.6){const p=LF(t,s+rnd()*6,D(s)/2+(rnd()-.5)*.9);box('conc',p[0],-.18,p[2],.12+rnd()*.2,.08+rnd()*.1,.12+rnd()*.25,rnd()*3,[.52,.51,.48])}
 // ---- 富里站 ----
 if(near(398300,398760)){for(const s of[398420,398446,398640,398664,398686])lamp2(s,-5.4,[.82,.83,.81],1);seq(398396,398692,8,(s,e)=>{for(const o of[-2.6,sdOff('Tf|富里')(s)+2.05])lbox(t,'col',s,e,o,o+.24,PY+.012,PY+.018,[.62,.4,.2])});board(398418,-6.2);board(398672,-6.2);
  if(I(398463)){carp(398463,-4.6,'車廂','13',2.35)}wfr(398690,-5.4);
  if(I(398548)){const p=LF(t,398548,-5.4,2.75);for(const f of[1,-1])plane(pane('2A16',180,72,(c,w,h)=>{c.fillStyle='#23272b';c.fillRect(0,0,w,h);tx_(c,'2A',w/2,h*.55,50,'#f0f2f1',800)}),1.5,.6,p[0]+p[3].dx*.06*f,p[1]+.2,p[2]+p[3].dz*.06*f,Math.atan2(p[3].dx*f,p[3].dz*f));for(const e of[-.6,.6])bar('col',[p[0]+p[3].nx*e,p[1]+.5,p[2]+p[3].nz*e],[p[0]+p[3].nx*e,3.75,p[2]+p[3].nz*e],.035,[.2,.21,.22])}
  for(let s=398484;s<398618;s+=14)if(I(s)){lbox(t,'col',s,s+2.2,-5.8,-5.1,PY+.38,PY+.46,[.42,.26,.16]);for(const u of[.2,1.9])lbox(t,'col',s+u,s+u+.1,-5.75,-5.15,PY,PY+.38,[.06,.065,.07])}
  if(I(398570)){// 站房：平屋頂、黑色細柱；旁邊小屋
   lbox(t,'conc',398553,398600,9,19,GY,5.4,[.62,.61,.58]);lbox(t,'conc',398550,398601,7,20,5.4,5.8,[.5,.5,.48]);win(398556,398598,8.95,1.2,3.4,9,[.16,.19,.2]);for(let s=398553;s<398600;s+=3)lbox(t,'col',s,s+.12,7.4,7.52,PY,5.4,[.07,.075,.08]);lbox(t,'conc',398500,398514,11,20,GY,3.8,[.74,.73,.69]);lbox(t,'corr',398516,398532,11,21,GY,4.6,[.78,.78,.75]);yield}
  seq(398601,398714,8,(s,e)=>lbox(t,'conc',s,e,D(s)+5.6,D(s)+7.4,GY,PY-.35,[.5,.49,.46]));
  if(I(398450)){const p=LF(t,398470,9.4);box('col',p[0],.35,p[2],2.2,1.1,5.4,YAW(p[3]),[.6,.24,.08]);box('col',p[0],1.45,p[2],2.1,1.2,2.2,YAW(p[3]),[.66,.42,.1])}
  seq(398722,398960,8,(s,e)=>lbox(t,'conc',s,e,5.2,5.5,GY-.2,.75,[.52,.51,.48]));yield}
 // ---- 東竹站（2026 年：淺灰月台、玻璃電梯、停車標） ----
 if(near(404420,404900)){seq(404567,404817,8,(s,e)=>{lbox(t,'conc',s,e,-6.2,-1.95,PY-.01,PY+.012,[.68,.67,.63]);lbox(t,'col',s,e,-2.45,-2.2,PY+.012,PY+.018,[.76,.62,.16])});
  for(let i=0;i<10;i++)if(I(404752+i*5))for(const o of[-3.2,-3.8])lbox(t,'col',404752+i*5,404752.5+i*5,o,o+.35,PY+.012,PY+.019,[.2,.55,.6]);
  for(const s of[404580,404606,404632,404658,404684,404710])lamp2(s,-4.4,[.6,.62,.61]);board(404590,-4.4);carp(404664,-3.4,'車廂','9');carp(404720,-3.4,'車廂','5');
  if(I(404810)){lbox(t,'col',404806,404813,-6.2,-2.9,PY,4.7,[.24,.36,.33]);for(const s of[404806,404809.5,404813])for(const o of[-6.2,-2.9])bar('col',F(s,o,PY),F(s,o,4.8),.12,[.1,.2,.17]);lbox(t,'conc',404805.5,404813.5,-6.6,-2.6,4.7,5,[.3,.32,.31]);lbox(t,'conc',404796,404806,-6.4,-5.2,PY,PY+1,[.46,.2,.15]);
   sgn(404803,-3.1,.72,1.05,3.1,'st16a',130,190,(c,w,h)=>{c.fillStyle='#b9322a';c.fillRect(0,0,w,h);c.fillStyle='#1c3f86';c.fillRect(8,8,w-16,h-16);tx_(c,'4/8 輛',w/2,h*.2,32,'#f4f5f3',800);tx_(c,'電車',w/2,h*.5,46,'#f4f5f3',800);tx_(c,'停車',w/2,h*.8,46,'#f4f5f3',800)},1,0);yield}
  if(I(404790)){// 站房：兩層水平白屋簷、灰白方形建築
   lbox(t,'conc',404781,404806,8.6,17,GY,3.6,[.42,.43,.43]);lbox(t,'conc',404779,404808,7.4,18,3.6,4,[.88,.88,.86]);lbox(t,'conc',404785,404802,9,17,4,5.1,[.5,.5,.49]);lbox(t,'conc',404782,404805,8,18,5.1,5.45,[.9,.9,.88]);win(404783,404804,8.55,1.1,2.8,5);yield}
  if(I(404755)){lbox(t,'conc',404745,404764,10,19,GY,6.2,[.86,.87,.85]);lbox(t,'conc',404764,404772,10.6,17,GY,3.8,[.44,.45,.45]);win(404747,404762,9.95,3.4,4.3,3);for(let i=0;i<6;i++)lbox(t,'conc',404738+i,404739+i,8.4,10.4,GY,GY+.35*(i+1),[.84,.85,.83]);const p=LF(t,404758,14);cylz('conc',p[0],p[2],6.2,8.6,1.5,1.5,[.72,.72,.68],14)}
  for(let i=0;i<8;i++)if(I(404770+i*4))bush9(404770+i*4,D(404770)+6.45+rnd(),.9+rnd()*.7,1.4,i%3?[.9,1.05,.6]:[1.5,.5,.45]);
  if(I(404874)){const p=LF(t,404878,12);cylz('col',p[0],p[2],GY,2.4,.6,.6,[.32,.33,.33],8);cylz('col',p[0],p[2],2.4,4.8,1.2,1.2,[.4,.16,.1],14)}yield}
 // ---- 東里站（震後重建：米黃浪板雨棚、中間電梯間、灰白月台） ----
 if(near(410560,410960)){seq(410576,410876,8,(s,e)=>{for(const[a,b,ed]of[[-7.4,-1.75,-2.5],[D(s)+1.78,D(s)+5.8,D(s)+2.35]]){lbox(t,'conc',s,e,a,b,PY-.01,PY+.012,[.72,.72,.69]);lbox(t,'col',s,e,ed,ed+.22,PY+.012,PY+.018,[.82,.5,.12]);for(let u=s;u<e;u+=4)lbox(t,'col',u,u+1.6,ed-.35,ed-.12,PY+.012,PY+.018,[.78,.42,.12])}});
  for(const s of[410590,410618,410646,410674,410776,410804,410832,410860])if(I(s))for(const o of[-4.6,D(s)+4]){const p=LF(t,s,o),U=p[3],c=[.7,.72,.71];box('conc',p[0],PY,p[2],.55,.4,.55,YAW(U),[.66,.66,.63]);cylz('col',p[0],p[2],PY+.4,PY+3.7,.07,.06,c,8);for(const g of[-1,1]){bar('col',[p[0],PY+3.4,p[2]],[p[0]+U.nx*g*.8,PY+3.95,p[2]+U.nz*g*.8],.06,c);box('lamp',p[0]+U.nx*g*1.05,PY+3.92,p[2]+U.nz*g*1.05,.6,.09,.2,YAW(U),[.72,.73,.7])}}
  // 兩根深灰柱的站名牌、禁止通行欄架、車廂牌 1
  board(410862,D(410862)+4);board(410866,-4.6);board(410592,-4.6);board(410592,D(410592)+4);wfr(410873,D(410873)+4,1);wfr(410873,-4.6,1);wfr(410579,-4.6);wfr(410579,D(410579)+4);carp(410852,D(410852)+3,'車廂','1');
  if(I(410730))for(const[a,b]of[[-7.2,-2.2],[D(410730)+2.2,D(410730)+6]]){lbox(t,'conc',410726.6,410732.6,a,b,PY,5.4,[.84,.82,.7]);lbox(t,'corr',410726,410733.2,a-.4,b+.4,5.4,5.7,[.86,.83,.64]);yield}
  // 右邊低處的站房：平頂、白色水泥框、藍字
  if(I(410734)){const y=G(410734,24)-.3;lbox(t,'conc',410715,410752,18.5,31,y,y+7.6,[.76,.76,.73]);lbox(t,'conc',410713,410754,17.6,32,y+7.6,y+8.1,[.68,.68,.65]);win(410718,410744,18.45,y+3.8,y+6,8);for(let i=0;i<5;i++)lbox(t,'col',410718+i*5.4,410722.6+i*5.4,20,29,y+8.15,y+8.35,[.07,.1,.16]);lbox(t,'conc',410746,410753,19,28,y+7.6,y+10.6,[.72,.72,.69]);lbox(t,'conc',410723,410728,14.1,18.5,PY-2.2,PY+1.6,[.6,.6,.57]);
   const p=LF(t,410732,31.1,y+6.6);plane(pane('dl16',420,80,(c,w,h)=>{c.clearRect(0,0,w,h);tx_(c,'東里車站',w/2,h*.54,60,'#2456b4',800)}),6,1.1,p[0],p[1],p[2],Math.atan2(p[3].nx,p[3].nz)).material.alphaTest=.3}
  seq(410576,410920,8,(s,e)=>{lbox(t,'conc',s,e,D(s)+12.4,D(s)+12.65,GY-1,.45,[.44,.43,.4]);lbox(t,'conc',s,e,-8.2,-7.9,GY-1,PY-.1,[.5,.49,.46])});yield}
 // ---- 玉里站 ----
 if(near(416960,417110)){// 更生路前：右邊米白色圈圈花紋欄杆、紅燈籠、綠旗
  seq(416944,417061,1.55,(s,e)=>{const o=D(s)+4.6,c=[.84,.81,.72],p=LF(t,s+.75,o),y=G(s,o);for(let i=0;i<10;i++){const a=i*.6283,b=(i+1)*.6283;for(const r of[.5,.26])bar('col',[p[0]+p[3].dx*Math.cos(a)*r,y+.62+Math.sin(a)*r,p[2]+p[3].dz*Math.cos(a)*r],[p[0]+p[3].dx*Math.cos(b)*r,y+.62+Math.sin(b)*r,p[2]+p[3].dz*Math.cos(b)*r],.09,c)}});
  if(I(417055)){for(const s of[417041,417049]){const o=D(s)+6,p=post(s,o,3,[.7,.71,.7]);lbox(t,'col',s-.02,s+.02,o+.05,o+.75,p[1]-2,p[1]-.1,[.1,.42,.2])}const o=D(417059)+6.6,p=post(417059,o,5.2,[.6,.6,.58]);for(let i=0;i<6;i++){const q=LF(t,417059,o);cylz('col',q[0]+.3,q[2],p[1]-4.6+i*.75,p[1]-4.1+i*.75,.24,.24,[.78,.09,.06],8)}}yield}
 if(near(417100,417700)){
  if(I(417134)){lbox(t,'corr',417112,417140,-10.6,-10.3,GY,2.2,[.4,.6,.5]);lbox(t,'conc',417116,417136,-26,-12,GY,4,[.86,.86,.83])}
  for(const[s,o]of[[417244,4.6],[417252,4.7],[417262,4.5]])if(I(s)){const p=LF(t,s,o);cylz('col',p[0],p[2],GY,GY+.8,.12,.12,[.3,.2,.12],7);cylz('col',p[0],p[2],GY+.7,GY+2.4,.95,1.1,[.12,.24,.1],12);cylz('col',p[0],p[2],GY+2.4,GY+3.1,1.1,.4,[.14,.27,.12],12)}
  // 月台：前後露天段燈柱（黑色圓球燈）、車廂牌
  for(const s of[417300,417322,417340,417545,417570,417593,417618])if(I(s)){const p=LF(t,s,4.4);cylz('col',p[0],p[2],PY,PY+3.1,.07,.05,[.07,.08,.085],8);cylz('lamp',p[0],p[2],PY+3.1,PY+3.55,.2,.2,[.8,.8,.74],10)}
  carp(417593,3.8,'車廂','11');carp(417593,5,'車廂','11');carp(417455,6.2,'車廂','7');wfr(417640,4.4,1);wfr(417295,4.4);board(417330,4.4);board(417560,4.4);
  seq(417294,417640,8,(s,e)=>{lbox(t,'conc',s,e,1.95,6.95,PY-.01,PY+.012,[.56,.55,.52])});seq(417334,417590,8,(s,e)=>lbox(t,'conc',s,e,18.6,22.4,PY-.01,PY+.012,[.6,.59,.56]));for(const s of[417440,417500])if(I(s)){const p=LF(t,s,4.4,2.7);for(const f of[1,-1])plane(pane('ex16',200,72,(c,w,h)=>{c.fillStyle='#e3c21d';c.fillRect(0,0,w,h);tx_(c,'↑ 出口',w/2,h*.55,42,'#17191b',800)}),1.9,.62,p[0]+p[3].dx*.06*f,p[1]+.2,p[2]+p[3].dz*.06*f,Math.atan2(p[3].dx*f,p[3].dz*f));for(const e of[-.8,.8])bar('col',[p[0]+p[3].nx*e,p[1]+.5,p[2]+p[3].nz*e],[p[0]+p[3].nx*e,4,p[2]+p[3].nz*e],.035,[.2,.2,.21])}
  // 雨棚上的太陽能板（衛星照）
  for(const[a,b]of[[417365,417405],[417458,417498]])seq(a,b,2,(s,e)=>{lbox(t,'col',s+.1,e-.1,1.8,4.1,4.75,4.86,[.05,.08,.15]);lbox(t,'col',s+.1,e-.1,4.7,7,4.75,4.86,[.05,.08,.15])});
  if(I(417441)){lbox(t,'col',417438,417443,3.1,5.7,PY,4.2,[.26,.34,.36]);for(const s of[417438,417443])for(const o of[3.1,5.7])bar('col',F(s,o,PY),F(s,o,4.2),.12,[.3,.31,.32])}
  for(let s=417372;s<417520;s+=16)if(I(s))for(let i=0;i<4;i++){const p=LF(t,s+i*.58,5.2);box('col',p[0],PY+.38,p[2],.46,.06,.46,YAW(p[3]),[.62,.64,.65])}
  if(I(417400)){// 站房：兩層、大片斜屋頂、紅褐色圓柱、屋簷開圓洞
   lbox(t,'conc',417334,417460,25,37,GY,8,[.55,.53,.5]);win(417338,417456,24.95,4.7,7.2,22,[.2,.26,.28]);const T=(s,o,y)=>F(s,o,y),A=T(417330,18.6,10.6),B1=T(417462,18.6,10.6),C=T(417462,39,7.6),E=T(417330,39,7.6);for(const f of[1,-1])quad(bl(f>0?'corr':'col',A[0],A[2]),A.map((v,i)=>i==1?v+(f>0?.5:0):v),B1.map((v,i)=>i==1?v+(f>0?.5:0):v),C.map((v,i)=>i==1?v+(f>0?.5:0):v),E.map((v,i)=>i==1?v+(f>0?.5:0):v),[0,0,30,0,30,5,0,5],[0,f,0],f>0?[.68,.7,.71]:[.62,.4,.2]);quad(bl('col',A[0],A[2]),A,B1,[B1[0],B1[1]+.5,B1[2]],[A[0],A[1]+.5,A[2]],[0,0,1,0,1,1,0,1],null,[.6,.61,.6]);
   for(let s=417340;s<417460;s+=12){const p=LF(t,s,24.4);cylz('col',p[0],p[2],3.9,9.6,.32,.32,[.46,.2,.13],12)}for(let i=0;i<5;i++){const p=LF(t,417346+i*24,21.4);cylz('col',p[0],p[2],10.05-.45,10.12-.42,1.2,1.2,[.88,.9,.9],18)}
   const p=LF(t,417396,24.9,3.9);plane(pane('yl16',560,86,(c,w,h)=>{c.clearRect(0,0,w,h);tx_(c,'玉里車站 Yuli Station',w/2,h*.54,48,'#2a56a4',800)}),9,1.4,p[0],p[1]+.35,p[2],Math.atan2(-p[3].nx,-p[3].nz)).material.alphaTest=.3;yield}
  // 第一月台上的機車、腳踏車（影片看得到一整排）
  for(let s=417350;s<417440;s+=1.5)if(I(s)&&rnd()<.75){const p=LF(t,s,22.6+rnd()*.3),c=[[.1,.1,.11],[.55,.1,.08],[.3,.32,.35],[.75,.76,.75]][rnd()*4|0];box('col',p[0],PY+.3,p[2],1.5,.45,.36,YAW(p[3]),c);box('col',p[0],PY+.72,p[2],.6,.16,.3,YAW(p[3]),[.06,.06,.065])}
  // 左邊側線的紅色機車、橘黃色舊客車、黃色工程車；左側倉庫
  if(I(417480)){const p=LF(t,417482,-15);box('col',p[0],.5,p[2],2.6,2.7,13,YAW(p[3]),[.62,.13,.08]);box('col',p[0],1.9,p[2],2.64,.7,11.5,YAW(p[3]),[.12,.13,.14]);const q=LF(t,417462,-15);box('col',q[0],.5,q[2],2.6,2.8,19,YAW(q[3]),[.72,.36,.1]);box('col',q[0],1.7,q[2],2.64,.7,17.5,YAW(q[3]),[.12,.14,.15]);lbox(t,'conc',417411,417515,-40,-24.5,GY,8.4,[.56,.53,.49]);for(const y of[1,4.8])win(417413,417513,-24.45,y,y+1.6,22)}
  if(I(417198)){const p=LF(t,417196,-17);box('col',p[0],.4,p[2],2.4,1.8,6,YAW(p[3]),[.8,.6,.1]);box('col',p[0],2.2,p[2],2.2,1,2.4,YAW(p[3]),[.82,.64,.14])}yield}
 // 出站端：左邊水泥矮柱圍欄、白色大樓；右邊沿馬路矮牆
 seq(417740,417860,4,(s,e)=>{const p=LF(t,s,-7.4);box('conc',p[0],GY-.3,p[2],.16,1.3,.16,YAW(p[3]),[.5,.49,.46]);for(const y of[.1,.5])bar('conc',F(s,-7.4,y),F(e,-7.4,y),.07,[.5,.49,.46])});
 seq(417850,418154,8,(s,e)=>{const o=S=>S<417900?16:16-(S-417900)*.038;lbox(t,'conc',s,e,o(s)-.1,o(s)+.1,GY,.35,[.6,.6,.57]);const c=[.5,.52,.52];for(const y of[.6,1.1])bar('col',F(s,o(s),y),F(e,o(e),y),.05,c)});
 if(I(417905)){lbox(t,'conc',417892,417950,-34,-17,GY,7.4,[.86,.86,.84]);roof2(417890,417952,-35,-16,7.4,2.2,[.68,.27,.14]);win(417894,417948,-16.95,1,2.6,10);win(417894,417948,-16.95,4.4,6,10);yield}
 if(I(418210)){const y=G(418205,-28);lbox(t,'conc',418204,418238,-40,-24,y,y+13,[.88,.88,.86]);for(let i=0;i<4;i++)win(418206,418236,-23.95,y+1+i*3.2,y+2.6+i*3.2,8);yield}
 // ---- 樹 ----
 for(const[s0,o0,n,st]of BET16)for(let i=0;i<n;i++){const s=s0+20+(i-(n-1)/2)*st+rnd()*2,o=o0+(rnd()-.5)*Math.min(18,Math.abs(o0)*.35);if(!I(s))continue;const p=LF(t,s,o),y=G(s,o);if(TDG&&TDG(p[0],p[2])<4.5)continue;btl9(p[0],y-.1,p[2],7.5+rnd()*3,Math.abs(o)<30)}
 for(const[s,o,h]of[[393925,-15,8],[400978,10,9],[405310,-60,9],[406362,40,8],[416995,-55,9],[417150,-25,10],[418214,-16,13],[418222,-20,14],[418232,-25,13],[418240,-17,12]])cocon(s,o,h);
 for(const[s,o,n]of[[393345,9,3],[404262,8,5],[417150,9.6,7],[409000,9,5]])for(let i=0;i<n;i++)if(I(s+i*4))bush9(s+i*4,(o>0?D(s):0)+o+rnd()*2,2.8+rnd()*1.2,3,[1.02,1.2,.48]);
 // 樹靠很近的路段（影片逐張）：左／右、里程、離軌、高
 for(const[a,b,sd,o,h,st]of[[394205,394330,1,9,7,11],[394830,395340,1,9,9,8],[395360,395560,1,9.5,10,8],[396480,396700,1,10,8,9],[397990,398180,-1,7.6,9,7],[401950,402210,-1,8,8,8],[402460,402560,-1,8,9,8],[403700,403900,-1,8,8,8],[403780,403960,1,9,8,9],[404000,404130,-1,8,7,9],[405540,405740,1,8.5,8,8],[406350,406560,-1,7.5,4.6,6],[409260,409420,1,9,7,8],[409580,409760,1,9,8,8],[410130,410420,-1,8,7,8],[410200,410420,1,8.5,7,8],[411540,412350,-1,8.5,7,9],[411540,412350,1,8.5,7,9],[412400,413250,-1,9.5,5.5,12],[412500,413300,1,10,4.6,12],[416860,417060,1,9,7,10],[418330,418600,-1,9,8,10],[418330,418600,1,9,8,11]])for(let s=Math.max(a,A0);s<Math.min(b,B0);s+=st){const S=s+rnd()*st*.6,O=sd<0?-(o+rnd()*3):D(S)+o+rnd()*3;tree(S,O,h*(.8+rnd()*.4),(s/st|0)%3)}
 yield;if(brOn&&B0<=579840){yield*photo24(t,{A0,B0,I,F,G,cl,win,seq,boxes,roof2,bush9,tree,palm,wrail,board,wfr,lamp2,near,D,post,sgn,kmb,dia,pent,cocon});return}yield*photo17(t,{A0,B0,I,F,G,cl,win,seq,boxes,roof2,bush9,tree,palm,wrail,board,wfr,lamp2,near,D,post,sgn,kmb,dia,pent,cocon});yield*photo18(t,{A0,B0,I,F,G,cl,win,seq,boxes,roof2,bush9,tree,palm,wrail,board,wfr,lamp2,near,D,post,sgn,kmb,dia,pent,cocon});yield*observedScenery(t,{A0,B0,I,F,G,post});
 yield*photo19(t,{A0,B0,I,F,G,cl,win,seq,boxes,roof2,bush9,tree,palm,wrail,board,wfr,lamp2,near,D,post,sgn,kmb,dia,pent,cocon});yield*photo20(t,{A0,B0,I,F,G,cl,win,seq,boxes,roof2,bush9,tree,palm,wrail,board,wfr,lamp2,near,D,post,sgn,kmb,dia,pent,cocon});yield*photo23(t,{A0,B0,I,F,G,cl,win,seq,boxes,roof2,bush9,tree,palm,wrail,board,wfr,lamp2,near,D,post,sgn,kmb,dia,pent,cocon})}
