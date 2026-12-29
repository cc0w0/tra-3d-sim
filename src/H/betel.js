// ===== 檳榔園、椰子樹：位置照第 10～12 批路程影片紀錄 =====
{const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');let q=11;const R=()=>(q=(q*16807)%2147483647)/2147483647;
 for(let v=0;v<4;v++){g.save();g.beginPath();g.rect(v*256+1,0,254,512);g.clip();g.translate(v*256+128,0);const ty=[92,120,84,106][v],lean=[4,-5,2,-3][v];
  // 樹幹：細長、灰白環紋
  for(let y=ty+52;y<512;y++){const u=(y-ty)/(512-ty),w=5.2+u*2.4,x=lean*(1-u)*(1-u),gr=g.createLinearGradient(x-w/2,0,x+w/2,0),k=(Math.floor(y/11)%2?1:.86)*(.9+.1*Math.sin(y*.05+v));gr.addColorStop(0,`rgb(${98*k|0},${96*k|0},${84*k|0})`);gr.addColorStop(.45,`rgb(${168*k|0},${164*k|0},${146*k|0})`);gr.addColorStop(1,`rgb(${82*k|0},${80*k|0},${70*k|0})`);g.fillStyle=gr;g.fillRect(x-w/2,y,w,1.2)}
  // 綠色葉鞘
  g.fillStyle='#5f7d3e';g.beginPath();g.ellipse(lean,ty+34,6.4,26,0,0,7);g.fill();g.fillStyle='rgba(190,205,120,.5)';g.fillRect(lean-3,ty+14,2,40);
  // 羽狀葉：弧形往外垂
  const F=10;for(let i=0;i<F;i++){const s=i%2?1:-1,a=(i/F),el=1.5-a*1.5+(R()-.5)*.2,L=86+R()*30,dr=.78+a*.42,shade=.62+.5*(1-a)+R()*.12,P=[];let x=lean,y=ty+10,an=el;for(let k=0;k<=18;k++){P.push([x,y,an]);x+=s*Math.cos(an)*L/18;y-=Math.sin(an)*L/18;an-=dr/18*(1+k*.09)}
   const col=(m)=>`rgb(${(54+26*R())*shade*m|0},${(86+20*R())*shade*m|0},${(34+12*R())*shade*m|0})`;for(let k=1;k<18;k++){const[px,py,pa]=P[k],l=(k<4?16+k*4:30-(k-4)*1.25);for(const e of[-1,1]){const d=pa*s*-1+(s<0?Math.PI:0),b=d+e*(.72-k*.018)*s*-1;g.strokeStyle=col(e<0?1.12:.8);g.lineWidth=1.9;g.beginPath();g.moveTo(px,py);const hx=px+Math.cos(b)*l*.75,hy=py+Math.sin(b)*l*.75;g.quadraticCurveTo(hx,hy,px+Math.cos(b)*l,py+Math.sin(b)*l+l*.2);g.stroke()}}
   g.strokeStyle=`rgb(${104*shade|0},${122*shade|0},${58*shade|0})`;g.lineWidth=2.4;g.beginPath();P.forEach((p,k)=>k?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}
  g.fillStyle='rgba(196,150,60,.9)';for(let i=0;i<14;i++)g.fillRect(lean-9+R()*18,ty+58+R()*14,3,3);g.restore()}
 // 邊緣補色避免白邊
 const D=g.getImageData(0,0,1024,512),d=D.data;for(let i=0;i<d.length;i+=4)if(d[i+3]<8){d[i]=74;d[i+1]=100;d[i+2]=44;d[i+3]=0}g.putImageData(D,0,0);
 const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=4;T.premultiplyAlpha=false;M.btl=L({map:T,alphaTest:.32,side:THREE.DoubleSide});NOCAST.add('btl')}
function btl9(x,y,z,h,two){const w=h*.5,v=rnd()*4|0,f=rnd()<.5,u0=(v+(f?.996:.004))/4,u1=(v+(f?.004:.996))/4,k=.7+rnd()*.34,c=[k*(.95+rnd()*.12),k,k*.9],a0=vAx()+(rnd()-.5)*.9;if(sideClear.plant(x,y,z,w,h))return;for(let t=0;t<(two?2:1);t++){const a=a0+t*1.57,X=Math.cos(a)*w/2,Z=Math.sin(a)*w/2;quad(bl('btl',x,z),[x-X,y-.1,z-Z],[x+X,y-.1,z+Z],[x+X,y+h,z+Z],[x-X,y+h,z-Z],[u0,0,u1,0,u1,1,u0,1],null,c,VN)}}
const BTL=window.R3BTL||[[],[]],BTD=62;
const btIn=(s,o)=>{const n=nOff(s),d=o<0?-o:o-n;if(d<4||d>BTD+6)return false;for(const g of BTL[0])if(s>g[0]-6&&s<g[1]+6&&(o<0)==(g[2]<0))return true;return false};
function btFix(t){if(t.bt9||t.s[1]<213000||t.s[0]>261000)return;t.bt9=1;if(!t.fields||!t.fields.length)return;for(const f of t.fields){const[s,o]=offS(t,[f[1],f[2]]);if(btIn(s,o))f[0]='soil'}}
function*betel9(t){if(t.s[1]<213000||t.s[0]>261000)return;const O=t.O||(()=>false);let n=0;
 for(const g of BTL[0]){const a=Math.max(g[0],t.s[0]),b=Math.min(g[1],t.s[1]);if(b<=a)continue;const sd=g[2],k0=mob?1.35:1;
  for(let d=6.5;d<BTD;){const st=(d<22?3:d<40?3.6:4.8)*k0;for(let s=a+rnd()*st;s<b;s+=st){const q=gat('S',s),o=sd<0?-d:nOff(s)+d,x=q.gx-t.o[0]+q.nx*o+(rnd()-.5)*.8,z=q.gz-t.o[1]+q.nz*o+(rnd()-.5)*.8;if(rnd()<.06||O(x,z,1.3)||TDG&&TDG(x,z)<5.2)continue;btl9(x,GY,z,(rnd()<.12?10.5:6)+rnd()*3,d<16);if(d<30&&rnd()<.2)bush(x+1,GY-.05,z,.7+rnd()*.9,1.8,[.8,.95,.7])}d+=st;if(++n%3==0)yield}}
 // 椰子樹：高一點、樹冠大
 for(const[s0,l,sd,m]of BTL[1])for(let i=0;i<m;i++){const s=s0+l*(m>40?rnd():(i+.5)/m),o=sd<0?-(9+rnd()*(m>20?40:9)):nOff(s)+9+rnd()*(m>20?40:9);if(s<t.s[0]||s>=t.s[1])continue;const p=LF(t,s,o),y=t.mt?mtY(t,s,o):GY;if(y==null||O(p[0],p[2],1)&&!t.mt)continue;const h=9+rnd()*3.5;card(p[0],y-.1,p[2],Math.cos(vAx()+(rnd()-.5)),Math.sin(vAx()+(rnd()-.5)),h*.73,h,'P',0,1,[1,1.05,.95])}yield}
