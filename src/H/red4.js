// ===== 花壇～大村：橘紅色鋼拱橋（跨水圳，雙線一起從拱裡穿過去）=====
// 位置、長度、六支橫梁：衛星圖量（S 10226～10288）；拱高、內傾、橫梁下的架線架、兩側欄杆：第 7 批影片 0:09:37／09:26:55；吊索、紅邊梁：景點＋ 2025-01 側面照片對照
const HT4=[10226,10288];
function*bowHT(t){const[a,b]=HT4;if((a+b)/2<t.s[0]||(a+b)/2>=t.s[1])return;
 const L=b-a,R=12,rise=11.4,Rr=(L*L/4+rise*rise)/2/rise,Y0=-.95,D=s=>nOff(s),OR=[.76,.21,.12],O2=[.6,.14,.08],O3=[.48,.1,.06],n=30,P=(s,o,y)=>LF(t,s,o,y).slice(0,3),yy=s=>Y0+Math.sqrt(Math.max(0,Rr*Rr-(s-(a+b)/2)**2))-(Rr-rise),lean=.085,ro=(s,g,y)=>(g<0?-3.35:D(s)+3.35)-g*(y-Y0)*lean;
 const w=.5,S_=[],mid=(a+b)/2,am=Math.asin(L/2/Rr);for(let i=0;i<=n;i++)S_.push(-am+2*am*i/n);
 for(const g of[-1,1]){const sec=S_.map((q,i)=>{const d=.6+.22*Math.abs(q/am)**3,c=[];for(const[x,r]of[[g*w,Rr+d],[g*w,Rr-d],[-g*w,Rr-d],[-g*w,Rr+d]]){const s=mid+r*Math.sin(q),y=Y0+r*Math.cos(q)-(Rr-rise),c0=ro(s,g,y);c.push(P(s,c0+x,y))}return c});
  for(let i=0;i<n;i++){const A=sec[i],B=sec[i+1],k=bl('col',A[0][0],A[0][2]);for(const[u,v,cl]of[[0,1,OR],[1,2,O3],[2,3,O2],[3,0,OR]])for(const f of[[A[u],B[u],B[v],A[v]],[A[v],B[v],B[u],A[u]]])quad(k,...f,[0,0,1,0,1,1,0,1],null,cl)}
  // 端板與水泥座
  for(const[i,e]of[[0,a],[n,b]]){const A=sec[i],k=bl('col',A[0][0],A[0][2]);quad(k,A[0],A[1],A[2],A[3],[0,0,1,0,1,1,0,1],null,[.86,.4,.17]);quad(k,A[3],A[2],A[1],A[0],[0,0,1,0,1,1,0,1],null,[.86,.4,.17]);const o=ro(e,g,Y0);lbox(t,'conc',e-1.5,e+1.5,o-.9,o+.9,-5,-1.2,[.52,.51,.48],3)}
  // 紅邊梁（橋面旁邊、低於鋼軌）
  for(let s=a+.6;s<b-.7;s+=6){const e=Math.min(b-.6,s+6),o=g<0?-3.5:D(s)+3.5;lbox(t,'col',s,e,o-.28,o+.28,-2.35,-.42,O2,4)}
  // 吊索：斜的，一上一下交錯
  for(let i=0;i<13;i++){const sb=a+7+(b-a-14)*i/12;for(const e of[-3.1,3.1]){const s=Math.max(a+5,Math.min(b-5,sb+e*(1+.25*Math.sin(i)))),y=yy(s)-.6;if(y<1.6)continue;const o=g<0?-3.5:D(sb)+3.5;bar('col',P(sb,o,-.45),P(s,ro(s,g,y),y),.036,[.4,.4,.39])}}yield;
  // 欄杆（拱肋內側，灰色）
  for(let s=a-9;s<b+9;s+=6){const e=s+6,o=S=>g<0?-2.68:D(S)+2.68;for(const y of[.05,.42,.82])bar('col',P(s,o(s),y),P(e,o(e),y),.045,[.5,.51,.5]);for(let v=s;v<e;v+=2){const p=LF(t,v,o(v));box('col',p[0],-.45,p[2],.05,1.28,.05,YAW(p[3]),[.5,.51,.5])}}yield}
 // 橋面底板、橋台
 for(let s=a-7;s<b+7;s+=7){const e=Math.min(b+7,s+7);lbox(t,'conc',s,e,-3.3,D(s)+3.3,-1.75,-.235,[.5,.49,.46],5)}for(const[s,e]of[[a-3,a+4],[b-4,b+3]])lbox(t,'conc',s,e,-4.6,D(s)+4.6,-6,-1.75,[.5,.49,.45],4);
 // 六支橫梁；第二、第五支底下有架線的吊架
 const X=[10241.2,10247,10252.8,10258.6,10264.6,10270.6];X.forEach((s,i)=>{const y=yy(s)+.02,o0=ro(s,-1,y)+.45,o1=ro(s,1,y)-.45;lbox(t,'col',s-.3,s+.3,o0,o1,y-.42,y+.42,O2,4);
  if(i==0||i==5)for(const g of[-1,1]){const c=g<0?0:D(s),yb=y-.42,o=ro(s,g,6.4)-g*.5,q=c+g*.35;const st=[.3,.31,.32];bar('col',P(s,o,6.35),P(s,q,6.35),.09,st);bar('col',P(s,c+g*1.1,yb),P(s,c+g*1.1,6.1),.08,st);bar('col',P(s,q,6.35),P(s,q,5.72),.06,st);bar('col',P(s,c+g*1.1,5.45),P(s,c-g*.15,5.45),.05,st)}});yield}
