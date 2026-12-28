import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 產生 H/c21.js（第 21 批：蘇澳新→頭城），小工具函式沿用 c20.js 開頭那段
s=open((R3D+'/H/c20.js'),encoding='utf8').read()
a=s.index(" const S_=[.62");b=s.index(" for(const g of[-3.4,1])spd(556554")
HP=s[a:b].replace("'sp20","'sp23").replace("'n20'","'n23'")
HEAD=r'''// ===== 第 21 批（蘇澳新→頭城，逆行）：照 2021-12-29 的 421 次影片；股道、月台、雨棚、建物位置照衛星圖（只量測）；站場照現況，查不到的標未確認 =====
const R23=x=>x-26.6;
CX14.push([587360,['Lb','Ra'],[]],[606508,['Ra'],['Lb']],[609555,['Ra'],['Lb']]);
for(const v of[601807,589607,589839,591810,593079,598521,599430,600890,602456,603112,603550,606119,607155,608622,608934,611178,611498,612023,612950,613359])CX14.push([v,[],['Lb','Ra']]);
for(const q of CX14)if(q[0]>580500)q[0]=R23(q[0]);
TR17.push([R23(582034),R23(582284)],[R23(583458),R23(583546)],[R23(585628),R23(585724)],[R23(585108),R23(585284)]);
NR16.push([R23(581800),R23(581830)],[R23(582020),R23(585735)],[R23(593920),R23(598175)],[R23(599915),R23(600210)],[R23(602190),R23(602215)],[R23(603550),R23(603585)],[R23(610270),R23(610340)],[R23(612205),R23(612260)],[R23(612865),R23(612940)]);
PT17.push([R23(580440),R23(581650)],[R23(582300),R23(582640)],[R23(589640),R23(590420)],[R23(591860),R23(592440)],[R23(593110),R23(593660)],[R23(598590),R23(599560)],[R23(602540),R23(603010)],[R23(607180),R23(607700)],[R23(613420),R23(613880)]);
Object.assign(NBX,{新馬:{l:[.2,.18,.16]},羅東:{l:[.24,.18,.14]}});
{const b=(a,b,o0,o1,ty,k)=>[R23(a),R23(b),o0,o1,ty,k],CR=[.8,.78,.68],CC=[.6,.6,.56],GY_=[.62,.63,.61],PK=[.55,.42,.37],PG=[.43,.4,.45];Object.assign(PH,{
 新馬:[b(580984,580996,2.6,8.6,'gable',{y:3.35,up:.75,th:.14,fc:[.44,.2,.16],un:[.62,.6,.55],tp:[.42,.17,.14],bm:[.6,.59,.55],pc:[.72,.72,.68],w:.26,yb:1,ev:1})],
 羅東:[b(590060,590126,-8.4,-1,'flat',{y:4.15,up:.03,th:.95,fc:PK,un:[.56,.55,.52],um:'conc',tp:[.27,.27,.28],pc:PG,round:.24,two:2,ev:2}),b(590183,590257,-8.4,-1,'flat',{y:4.15,up:.03,th:.95,fc:PK,un:[.56,.55,.52],um:'conc',tp:[.27,.27,.28],pc:PG,round:.24,two:2,ev:2}),b(590060,590128,5.4,11.5,'flat',{y:4.15,up:.03,th:.95,fc:PK,un:[.56,.55,.52],um:'conc',tp:[.27,.27,.28],pc:PG,round:.24,ev:2}),b(590178,590256,5.4,11.5,'flat',{y:4.15,up:.03,th:.95,fc:PK,un:[.56,.55,.52],um:'conc',tp:[.27,.27,.28],pc:PG,round:.24,ev:2})],
 中里:[b(591959,592004,1.7,6,'tilt',{y:3.85,up:.75,th:.12,fc:[.36,.38,.4],un:[.72,.73,.72],tp:[.62,.63,.64],bm:[.33,.36,.39],pc:[.33,.36,.39],w:.26,yb:1,ev:2})],
 二結:[b(593252,593281,1.4,6,'flat',{y:3.9,up:.03,th:.34,fc:[.78,.78,.76],un:[.74,.74,.71],um:'conc',tp:[.3,.31,.31],pc:[.24,.25,.26],w:.34,ev:1,nm:'二結'})],
 宜蘭:[b(598960,599099,-7.8,-1,'flat',{y:3.95,up:.03,th:.5,fc:CC,un:[.44,.43,.4],um:'conc',tp:[.36,.42,.3],pc:[.56,.55,.51],round:.28,ev:2}),b(599099,599249,-7.8,-1,'flat',{y:3.95,up:.03,th:.42,fc:[.74,.7,.58],un:[.8,.75,.6],um:'conc',tp:[.2,.21,.23],pc:[.6,.59,.55],round:.28,ev:2}),b(598956,599100,5.4,11,'flat',{y:3.95,up:.03,th:.5,fc:CC,un:[.62,.61,.57],um:'conc',tp:[.34,.35,.35],pc:[.72,.7,.6],w:.42,ev:2}),b(599136,599204,5.4,11,'flat',{y:3.95,up:.03,th:.42,fc:[.72,.7,.6],un:[.72,.7,.62],um:'conc',tp:[.2,.21,.23],pc:[.72,.7,.6],w:.42,ev:2})],
 四城:[b(602674,602709,-7.4,-1,'flat',{y:3.85,up:.03,th:.7,fc:CR,un:[.62,.6,.54],um:'conc',tp:[.36,.37,.37],pc:[.68,.67,.6],c2:[.6,.59,.53],w:.5,ev:1,nm:'四城'}),b(602674,602709,6.5,12.5,'flat',{y:3.85,up:.03,th:.7,fc:CR,un:[.62,.6,.54],um:'conc',tp:[.36,.37,.37],pc:[.68,.67,.6],c2:[.6,.59,.53],w:.5,ev:1,nm:'四城'})],
 礁溪:[b(607320,607396,-7.1,-1,'flat',{y:3.85,up:.03,th:.62,fc:GY_,un:[.46,.46,.44],um:'conc',tp:[.38,.39,.4],pc:[.34,.35,.36],round:.27,ev:2}),b(607402,607482,-7.1,-1,'flat',{y:3.85,up:.03,th:.62,fc:GY_,un:[.46,.46,.44],um:'conc',tp:[.38,.39,.4],pc:[.34,.35,.36],round:.27,ev:2}),b(607320,607396,5.4,11,'flat',{y:3.85,up:.03,th:.62,fc:GY_,un:[.46,.46,.44],um:'conc',tp:[.38,.39,.4],pc:[.34,.35,.36],round:.27,ev:2}),b(607402,607482,5.4,11,'flat',{y:3.85,up:.03,th:.62,fc:GY_,un:[.46,.46,.44],um:'conc',tp:[.38,.39,.4],pc:[.34,.35,.36],round:.27,ev:2})],
 頭城:[b(613604,613722,-6.1,-1,'flat',{y:3.85,up:.03,th:.5,fc:[.72,.73,.69],un:[.72,.72,.66],um:'conc',tp:[.36,.37,.37],pc:[.5,.72,.58],round:.24,ev:2}),b(613604,613722,6.4,10.5,'flat',{y:3.85,up:.03,th:.5,fc:[.72,.73,.69],un:[.72,.72,.66],um:'conc',tp:[.36,.37,.37],pc:[.84,.8,.62],w:.36,ev:2})]});
 const cut=(a,b,o0,o1)=>PCUT.push([R23(a),R23(b),o0,o1]);cut(580440,581260,-30,26);cut(584950,585560,-20,24);cut(589960,590330,-44,46);cut(590300,590420,-20,20);cut(591900,592180,-40,18);cut(593110,593660,-32,24);cut(598880,599300,-24,60);cut(602600,602840,-32,22);cut(607180,607640,-28,46);cut(611260,611500,-14,18);cut(613440,613860,-40,28);cut(582010,583600,-12,14);cut(585600,585740,-14,14);cut(593900,598400,-8,12)}
{const cx=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const T=new THREE.CanvasTexture(c);T.wrapS=T.wrapT=THREE.RepeatWrapping;T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=4;return T};
 // 隔音牆（鋁板橫紋，白柱）：gn 淺綠灰、bl 藍灰、mx 淺藍綠跟藍相間
 const sw=(A,B)=>L({map:cx(128,128,(c,w,h)=>{for(let i=0;i<5;i++){c.fillStyle=i%3==1?B:A;c.fillRect(0,i*h/5,w,h/5);c.fillStyle='rgba(255,255,255,.18)';for(let k=0;k<4;k++)c.fillRect(0,i*h/5+k*6.4,w,1.6);c.fillStyle='rgba(20,30,30,.35)';c.fillRect(0,i*h/5,w,2)}c.fillStyle='#d5dad8';c.fillRect(0,0,7,h)}),side:THREE.DoubleSide});
 M.sw23g=sw('#a9c2ae','#b9ccba');M.sw23b=sw('#7e98a2','#8ba6ae');M.sw23m=sw('#8fc0bd','#4f87ab');
 M.mem23=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true,side:THREE.DoubleSide,emissive:0xf6efdc,emissiveIntensity:0});
 M.gls23=L({map:cx(8,8,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h)}),transparent:true,opacity:.55,side:THREE.DoubleSide});}
const ATS23=[];{const f_=lampSet;lampSet=function(o){f_(o);for(let i=ATS23.length;i--;){const a=ATS23[i];if(!a.m.parent){ATS23.splice(i,1);continue}const h=SIG.S.find(q=>q.kind=='home'&&(q.n||(LI.st[q.st]||{}).n)=='礁溪');a.m.visible=!!(h&&h.a=='R')}}}
function*photo23(t,h){const{A0,B0,I,F,G,cl,win,seq,boxes,roof2,bush9,tree,palm,wrail,board,wfr,lamp2,near,D,post,sgn,kmb,dia,pent,cocon}=h;if(B0<580300)return;const R=R23;
'''
BODY=open((R3D+'/M/c21body.js'),encoding='utf8').read()
open((R3D+'/H/c21.js'),'w',encoding='utf8').write(HEAD+HP+BODY)
