// ===== 貢寮→樹林調車場（第 23～25 批，地基） =====
// 臺北地下段：方形斷面，左右牆照股道與月台的實際寬度撐開（ref/ug25.json：[S, 左牆, 右牆, 是否車站]）。柱子、燈具位置為推估，還沒照影片核對
const UG25=window.R3UG||[],ug25=s=>{let l=0,h=UG25.length-1;if(h<1)return[-3.1,7,0];if(s<=UG25[0][0])return UG25[0].slice(1);if(s>=UG25[h][0])return UG25[h].slice(1);while(l<h-1){const m=l+h>>1;UG25[m][0]<=s?l=m:h=m}const a=UG25[l],b=UG25[h],f=(s-a[0])/(b[0]-a[0]);return[a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f,a[3]||b[3]]};
function*ug30(t,r,a,b){const T=6.1,P=(Q,o,y)=>[Q[0]+Q[3].nx*o,y,Q[2]+Q[3].nz*o];let n=0;
  for(let s=a;s<b-.01;s=Math.min(b,s+10)){const e=Math.min(b,s+10),A=LF(t,s-.1,0),B=LF(t,e+.1,0),[l0,r0,st]=ug25(s),[l1,r1]=ug25(e),v=.92+.1*Math.sin(s*.17),k=st?1.75:1,W=[.4*v*k,.39*v*k,.36*v*k],C=[.3*k,.295*k,.28*k];
    for(const[o0,o1,g]of[[l0,l1,1],[r0,r1,-1]])quad(bl('conc',A[0],A[2]),P(A,o0,-.75),P(B,o1,-.75),P(B,o1,T),P(A,o0,T),[s/6,0,e/6,0,e/6,1.1,s/6,1.1],[A[3].nx*g,0,A[3].nz*g],W);
    quad(bl('conc',A[0],A[2]),P(A,l0,T),P(B,l1,T),P(B,r1,T),P(A,r0,T),[s/6,l0/6,e/6,l1/6,e/6,r1/6,s/6,r0/6],[0,-1,0],C);
    quad(bl('conc',A[0],A[2]),P(A,l0,-.64),P(B,l1,-.64),P(B,r1,-.64),P(A,r0,-.64),[s/6,l0/6,e/6,l1/6,e/6,r1/6,s/6,r0/6],[0,1,0],[.22,.215,.2]);
    for(const y of[1.3,1.75,2.2])for(const[o0,o1,g]of[[l0,l1,1],[r0,r1,-1]])if(!st)bar('col',P(A,o0+.1*g,y),P(B,o1+.1*g,y),.07,[.06,.06,.06]);
    if(!st&&n%2==0)for(const[o,g]of[[l0,1],[r0,-1]]){const q=LF(t,s+5,o+.12*g,3.3);box('lamp',q[0],q[1],q[2],.07,.14,1.1,YAW(q[3]),[.95,.96,.9])}
    // 車站內左右股中間一排方柱（217 次 2:03:55、2:19:00、2:28:30）；間距太小或太大的地方不放
    if(st||[[685080,686060],[694330,695060],[701600,702170]].some(r=>s>r[0]&&s<r[1])){const w=nOff(s+5);if(w>4.3&&w<7)for(const u of[2.5,7.5]){const q=LF(t,s+u,w/2);box('conc',q[0],-.7,q[2],.62,T+.7,.9,YAW(q[3]),[.4,.36,.33],5)}}
    if(st)for(let o=l0+3;o<r0-1.5;o+=6.5){const q=LF(t,s+5,o,T-.12);box('lamp',q[0],q[1],q[2],.3,.1,6.2,YAW(q[3]),[.95,.96,.92])}
    if(++n%6==0)yield}}
// 地下站沒有露天雨棚
function ugFix25(t){if(t.ug25||t.s[1]<682000||t.s[0]>704400)return;t.ug25=1;t.can25=(t.can||[]).filter(c=>/^(南港|松山|臺北|萬華|板橋)$/.test(LI.st[c.st]?.n));t.can=(t.can||[]).filter(c=>!/^(南港|松山|臺北|萬華|板橋)$/.test(LI.st[c.st]?.n))}
// 地下段洞口：方形開口上面一道橫牆
function mtFace30(t,s,d){const[l,r]=ug25(s),u=d<0?s-.6:s,v=d<0?s:s+.6,c=[.5,.49,.46];lbox(t,'conc',u,v,l-1,r+1,6.1,7.6,c);lbox(t,'conc',u,v,l-1,l,-.8,6.1,c);lbox(t,'conc',u,v,r,r+1,-.8,6.1,c)}
