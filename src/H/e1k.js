// ============= E1000：單邊駕駛室、長斜鼻（依側面、正面實拍）；各式車端、貫通道、車尾 =============
{const Fr=cvs([[0,.71],[.6,.82],[1.0,.92],[1.35,1.03],[1.46,1.06]]),ar=cvs([[0,1.755],[.5,1.71],[.85,1.6],[1.1,1.47],[1.2,1.4]]),hi=cvs([[0,3.02],[.35,2.99],[.7,2.84],[1.3,2.38],[2,1.9],[2.6,1.62],[3.1,1.47],[4,1.455]]),lz=cvs([[0,2.12],[.45,2.12],[1.1,1.52],[1.6,1.44],[2.4,1.2],[3,1.04],[4,.7]]);
 NOSE.e1000=N3('e1000',3.7,.12,2.6,[[.12,3.15],[.5,3.45],[.95,3.65],[1.25,3.7],[1.5,3.52],[1.755,3.05],[2.31,2.05],[2.93,1.0],[3.3,.5],[3.55,.2],[3.68,.06],[3.73,0]],{id:'e1000',lift:[.3,.3],taper:[1.0,.17,.35],f:(x,y,z)=>{const a=Math.abs(x),O='#dd6030',S='#a6abb9';if(y<.3&&z>2.2)return y<.23?CH(a,y,'#c99a1e','#17181a',.17,1):'#8f8b80';
  // 側窗：前緣斜切的梯形，中間一支立柱
  if(z<.95&&a>1.05&&y>2.38&&y<3.3){const t=(y-2.42)/.8,zf=.9-t*.62;if(z<zf&&y>2.42&&y<3.24)return Math.abs(y-2.86)<.025||Math.abs(z-.22)<.03&&y<2.86?'#3b4046':'#20282f';if(z<zf+.05)return'#14161a'}
  if(inR(x,y,0,3.16,.21,.11,.11))return inE(a,y,.09,3.16,.08,.08)?HL:'#15161a';if(z<2.4&&inR(a,y,.59,2.62,.555,.32,.08))return inR(a,y,.6,2.62,.5,.275,.06)?(x<0&&inR(x,y,-.89,2.8,.2,.065,.005)?(TXT(x,y,'E1034',-1.06,-.72,2.755,2.845)?'#b8242c':'#f0efe9'):y>2.74?'#7a6a50':y>2.6?'#4a4438':'#26313a'):'#0f1012';
  const b0=z>2.9?Fr(a):lz(z);if(y>hi(z)){if(z>2.4&&a<1.18&&Math.abs(y-ar(a))<.011)return'#dfe4ec';return S}
  if(y>b0+.05){if(z>2.6){if(inR(a,y,.7,1.25,.2,.105,.09))return Math.abs(a-.7)<.025?'#c8551f':inE(a,y,.6,1.25,.075,.075)?'#d9d8cc':inE(a,y,.8,1.25,.07,.07)?'#33211d':'#211d1b';if(a>.1&&a<.28&&Math.abs(y-1.25)<.06-Math.abs(a-.19)*.4&&((a-.1)/.06%1)<.5)return'#5a200e';if(a<1&&a>.988&&y>.95)return'#a8431c'}if(a>1.2&&inE(z,y,1.72,1.72,.13,.13))return inE(z,y,1.72,1.72,.115,.115)?'#cf5626':'#8d3412';return O}
  if(y>b0+.015)return'#ecefef';if(y>b0-.06)return'#b4222c';if(z<1.6&&y>1.45&&y<1.525&&z<1.15)return'#b4222c';return'#a9a69c'}})}
SIDE_.e1000=q=>{const{R,L,c}=q,S='#a9abb2',O='#dd6030';R(0,SY0,L,3,S);q.noise(60,.05);R(0,2.16,L,.86,O);R(0,2.12,L,.045,'#ecefef');R(0,2.03,L,.09,'#b4222c');R(0,1.45,L,.075,'#b4222c');
 // 駕駛室側窗後段、門、扶手
 R(0,2.42,.32,.82,'#20282f');R(0,2.84,.32,.05,'#3b4046');R(.3,2.38,.05,.9,'#14161a');q.door1(.92,.6,1.06,2.22,S);R(.62,2.16,.6,.86,O);R(.62,2.03,.6,.09,'#b4222c');R(.62,1.45,.6,.075,'#b4222c');R(.74,2.35,.36,.72,C_.gls,.1);for(const x of[.52,1.27])R(x,1.3,.06,1.75,'#1d1f22',.02);
 // 百葉窗、檢修蓋
 for(const x of[1.95,L*.52,L-2.6]){R(x-.05,2.58,.7,.5,'#7e3415');for(let i=0;i<6;i++)R(x,2.63+i*.07,.6,.035,'#2b1a12')}for(const[x,w]of[[1.85,.9],[L*.5,1.2],[L*.7,1.0]])R(x,2.24,w,.012,'#b84a1e'),R(x,2.5,w,.012,'#b84a1e');for(const x of[3.4,L*.45,L*.75])R(x,SY0,.02,2.2,'rgba(40,40,44,.35)');
 c.strokeStyle='#3a56a0';c.lineWidth=.03*SPX;c.beginPath();c.arc(q.X(L*.3),q.Y(1.75),.15*SPX,0,7);c.stroke();R(L*.3-.012,1.62,.024,.26,'#3a56a0');R(L*.3-.12,1.74,.24,.03,'#3a56a0')};
MIR.add('e1000');SINGLE.add('e1000');HLP.e1000=[.7,1.25];
// 鼻端下緣上收的起點可以逐款指定：在網格裡用 d.lift
// ---------- 車端 ----------
function endGeo(key,tail){const P=[],N=[],C=[],I=[],B=(...a)=>vbox(P,N,C,I,...a),lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]},k=lin(0x17181a),K2=lin(0x24262a);
 const S=SECT[key],H=S?S[S.length-1][1]:3.65;
 if(!tail){for(const e of[-1,1])B(e*.56-.07,e*.56+.07,1.05,3.1,0,.29,k);B(-.63,.63,3.0,3.14,0,.29,k);B(-.5,.5,1.0,1.08,0,.29,lin(0x55585b));B(-.5,.5,1.08,3.0,-.02,.012,K2);for(let i=0;i<3;i++)for(const e of[-1,1])B(e*.6-.05,e*.6+.05,1.05,3.1,.04+i*.09,.07+i*.09,lin(0x2c2e31))}
 else{ // 莒光號客車車尾：橘色端板、貫通門框、兩側尾燈、扶手、踏階
  const o=lin(0xd9552a),d=lin(0xb9441f);const ow=1.42;const n=10,Y=outline(1,3.95,30,key);const b=P.length/3;P.push(0,2.2,.012);N.push(0,0,1);C.push(...o);for(const p of Y){P.push(p[0]*.995,p[1]*.998,.012);N.push(0,0,1);C.push(...o)}for(let i=0;i<Y.length-1;i++)I.push(b,b+2+i,b+1+i);I.push(b,b+1,b+Y.length);
  B(-ow,ow,2.0,2.09,.01,.022,lin(0xe9e4d6));for(const e of[-1,1]){B(e*.5-.07,e*.5+.07,1.05,3.12,0,.2,k);B(e*1.12-.16,e*1.12+.16,2.3,2.95,.01,.03,k);B(e*1.12-.13,e*1.12+.13,2.33,2.92,.03,.036,lin(0x28323a));B(e*1.12-.1,e*1.12+.1,1.45,1.65,.01,.09,k);B(e*1.12-.075,e*1.12+.075,1.475,1.625,.09,.1,lin(0xd4231a));B(e*.78-.015,e*.78+.015,1.2,2.1,.05,.08,lin(0xc9ccce));B(e*1.2-.2,e*1.2+.2,.42,.46,-.1,.12,K2)}
  B(-.57,.57,3.05,3.2,0,.2,k);B(-.43,.43,1.08,3.05,.0,.035,d);B(-.19,.19,2.1,2.85,.035,.045,lin(0x28323a));B(-.5,.5,1.0,1.08,0,.24,lin(0x55585b))}
 const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);return g}
// E1000 車體中段裙箱、車頂電阻箱（拍得到的那兩座黑色格柵箱）
const under3=underGeo;underGeo=function(key,L,panto,loco,fc=0){const g=under3(key,L,panto,loco,fc);if(key!='e1000')return g;const p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,P=[...p.array],N=[...n.array],C=[...c.array],I=[...g.index.array],B=(...a)=>vbox(P,N,C,I,...a),lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]},s=lin(0xa6a49c),k=lin(0x1d1b19),k2=lin(0x2c2926);
 for(const e of[-1,1])B(e*1.36-.05,e*1.36+.06,.36,1.0,-3.1,2.2,s);
 /* 集電弓移到靠車廂那端（使用者 2026-12-26），電阻箱往前挪，位置推估 */for(const[z,w]of[[-L/2+5.7,1.5],[-L/2+8.9,1.1]]){B(-.98,.98,3.55,4.12,z-w,z+w,k);for(let i=0;i<6;i++)for(const e of[-1,1])B(e*.985-.006,e*.985+.006,3.62+i*.08,3.65+i*.08,z-w+.06,z+w-.06,k2)}
 const o=new THREE.BufferGeometry;o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));o.setAttribute('color',new THREE.Float32BufferAttribute(C,3));o.setIndex(I);return o};
