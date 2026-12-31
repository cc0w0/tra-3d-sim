// ===== EMU3000 精細化（2026-12-30）=====
// 尺寸：車頭曲面、門窗位置是用五張照片（使用者 ED3272 左右各一、ED3432、ED3401，維基共享 45ED3011 正側面 CC BY-SA 4.0，只看樣子）連同相機一起反推的，
// 用門檻 1.15、車高 3.75、車長 21.35 公尺這幾個公開規格定比例；左右兩邊各自量，差 1 公分內。貼圖全部自己畫。
// 座標：x 左右（車頭朝 +z，x>0 是行進方向左側）、y 離軌面、z 以車頭跟車身的接縫為 0
const LN30=3.4,LE30=21.1,L30=19.8,X3={};
{// 車頭曲面表：41 個高度 × 25 欄（中央→側面），每格 x、z 公釐
 const B='AAChC20AkAvXAGgLPQEyC6AB7gr5AZQKRgImCoYCqAm7AiIJ6QKWCBIDCAg8A3oHaQPtBpsDZAbNA9sF/ANQBSQEwQRFBC0EXgSYA3IEAAN/BGgCiATOAYoENAGKBJoAigQAAAAA+gtyAOwL4gDJC08Bmgu4AVkLFwIBC2kCkQquAhEK5wKHCRoD+AhKA2UIdwPTB6cDQQfZA7AGCgQfBjcEjAVeBPUEfgRbBJYEvwOqBCEDtwSBAr8E4QHBBEEBwQSgAMEEAAAAAFsMdwBQDO0AMQxfAQUMzgHHCzQCcQuMAgAL1gJ+ChYD8QlPA14JhAPICLUDMAjnA5gHGAQAB0cEZgZyBMsFlwQsBbYEigTPBOcD4gRCA+8EnAL3BPUB+QROAfkEpwD5BAAAAACvDHsAowz0AIQMagFXDN0BGQxIAsMLpQJTC/UC0Ao6A0IKeAOuCbEDFQnlA3kIGATbB0gEPQd0BJwGnQT6BcEEVQXgBK4E+gQGBA4FXAMcBbECJQUFAiYFWAEmBawAJgUAAAAA9gx+AOkM+gDHDHIBlgznAVUMVgL/C7gCkQsNAxALWAOBCpoD7AnWA1AJDASxCD8EDwhuBGwHmgTGBsIEHwbmBHYFBgXLBCEFHgQ3BXEDRgXBAk8FEQJRBWEBUQWwAFEFAAAAACgNfwAaDf4A9gx4AcEM7wF9DF8CJgzGAroLIAM7C28DrQq1AxcK8wN6CSwE2AhfBDQIjgSNB7oE5AbiBDkGBwWNBSkF4ARGBTEEXgWAA3AFzgJ6BRsCfAVnAXwFtAB8BQAAAABCDYEANA0AAQ0NewHUDPIBjQxkAjYMzQLMCysDTwt9A8MKxgMtCgcEkAlBBO0IdgRHCKYEngfSBPQG+wRHBiEFmgVFBesEZAU7BH0FiQOQBdUCmwUhAp4FawGeBbYAngUAAAAASw2CADsNAQETDXwB2QzzAZAMZQI4DNACzwsxA1QLhgPKCtEDNQoTBJgJTwT2CIUEUAi2BKYH4gT7BgwFTgY0BaAFWAXxBHgFQASTBY0DpwXZArMFJAK2BW0BtgW3ALYFAAAAAEoNggA7DQIBEg19AdgM9QGQDGgCOAzUAtELNgNYC4wDzgrZAzoKHASdCVkE+wiPBFUIwQSrB+4EAAcYBVIGQAWkBWUF9ASGBUMEoQWQA7UF2wLBBSUCxQVuAcUFtwDFBQAAAAA+DYIALw0CAQgNfwHRDPkBjQxtAjoM2wLVCz0DXQuUA9QK4AM/CiMEoglfBP8IlgRYCMcErgf0BAMHHwVVBkcFpgVrBfYEjAVFBKcFkQO7BdwCyAUmAssFbwHLBbcAywUAAAAAFA2CAAcNAgHkDIABtQz8AXsMcwIwDOMC0QtGA1wLnQPTCukDPgorBKAJZQT8CJoEVQjKBKsH+AT/BiEFUgZJBaQFbQX0BI0FQgSoBZADvAXbAskFJQLMBW4BzAW3AMwFAAAAAMQMgQC5DAEBnQyAAXkM/gFLDHcCDgzpArcLTwNHC6YDwgrxAy4KMgSQCWoE7AidBEYIzQSdB/kE8gYiBUYGSQWZBW0F6gSNBToEqAWJA7wF1QLJBSECzQVrAc0FtgDNBQAAAABgDIAAVwz/AEMMfgEqDP0BCgx3AtkL7AKNC1QDJQutA6QK+AMTCjgEdwlvBNUIoAQvCM8EiAf6BN8GIwU1BkkFigVtBd0EjQUuBKcFfwO8Bc0CyQUbAs0FZwHNBbQAzQUAAAAA/At/APYL/QDoC3sB2Av5AcILdAKbC+oCWgtUA/oKrwN/CvsD8gk8BFkJcgS5CKQEFgjRBHAH/ATJBiUFIQZKBXgFbQXNBIwFIQSnBXMDuwXFAsgFFALMBWMBzAWxAMwFAAAAAJ0LfQCZC/kAkAt2AYUL8wF0C20CVAvjAhoLTwPDCqwDUAr7A8gJPAQ0CXQEmAimBPcH0wRUB/4EsAYnBQsGSwVkBW4FuwSMBRIEpgVnA7oFugLHBQwCzAVeAcwFrwDMBQAAAABEC3sAQAv1ADgLcAEuC+oBHgtjAgEL2ALOCkQDfgqkAxQK9QOTCTkEBQl0BG4IpwTSB9UEMwcABZIGKAXvBUwFSwVuBaYEjAUABKUFVwO6Ba4CxwUDAssFWAHLBawAywUAAAAA7Qp4AOgK8ADeCmgB0QrfAb8KVQKjCskCdAo2Ay0KlwPLCesDUwkzBM0IcAQ8CKUEpQfVBAsHAQVuBikF0AVNBS8FbwWOBIwF6wOkBUYDuAWgAsUF+QHKBVEBygWoAMoFAAAAAJQKdQCOCuoAfwpfAW4K0wFZCkcCPQq5AhIKJAPRCYcDeQneAwwJKgSOCGsEBQijBHUH1QThBgIFSAYqBa4FTgURBW4FcwSLBdQDowUzA7YFkQLDBe0ByAVJAcgFpADIBQAAAAA3CnMALwrkAB0KVgEHCsgB8Ak5AtQJqQKtCRMDdAl3AyYJ0QPDCCEETwhmBM8HogRHB9YEuAYEBSQGKwWNBU4F9ARtBVkEiQW+A6AFIAOzBYICwAXiAcYFQgHGBaEAxgUAAAAA0glwAMkJ3wC1CU4Bngm9AYYJLAJrCZoCSAkEAxYJaQPSCMUDewgZBBIIYwScB6IEGwfZBJIGBwUCBi0FbwVPBdkEbAVBBIYFqAOdBQ8DsAVzAr0F1wHDBToBwwWdAMMFAAAAAF8JbgBWCdoAQwlHASsJswEVCSAC/QiMAt8I9QK1CFoDewi5AzAIEQTTB14EZweiBO8G3ARsBgoF4QUwBVEFUAW+BGwFKQSEBZQDmgX9AqsFZQK5BcwBwAUzAcAFmgDABQAAAADaCGsA0gjVAMEIPwGsCKoBmQgUAoUIfQJtCOUCSwhKAxsIqwPbBwUEiwdXBCsHnwS9BtwEQgYNBb0FMwUxBVIFoQRrBRAEggV9A5YF6gKoBVYCtQXBAbwFLAG9BZYAvQUAAAAASAhoAEII0AA1CDgBJQifARYIBwIGCG4C8wfVAtkHOQOzB5oDfgf2AzkHSwTmBpcEgwbYBBIGDQWVBTUFDgVUBYMEbAX1A4EFZgOUBdcCpAVGArEFtQG4BSQBugWSALoFAAAAALIHZQCuB8oApAcvAZkHlAGPB/kBhAddAnYHwgJiByUDRAeFAxkH4QPgBjgEmAaIBEEGzgTbBQcFZwUzBegEVAViBG0F2AOBBU0DkwXCAqIFNgKuBakBtAUbAbYFjgC2BQAAAAAZB2IAFgfEABAHJgEKB4cBBAfpAfwGSwLzBq0C4wYNA8wGbAOqBsgDewYfBD4GcQTyBboEmQX5BDAFKwW7BFAFPARrBbgDgAUyA5EFqwKgBSQCqgWbAbAFEgGxBYkAsQUAAAAAeQZeAHgGvAB1BhsBcwZ5AW8G1wFrBjUCZAaTAlgG8QJGBk0DKwanAwUG/QPTBVAEkwWcBEYF3wTrBBcFggRDBQ0EYwWSA3sFEwOOBZECnAUPAqYFjAGrBQcBrAWEAK0FAAAAANYFWgDVBbQA1AUOAdMFaAHSBcIBzwUcAsoFdgLBBc8CswUoA54FfgOABdMDVwUlBCMFcgTiBLgElQT2BDoEKAXTA1AFYgNtBewChAVyApQF9gGeBXkBowX7AKUFfgCpBQAAAABDBVYAQgWrAEIFAQFCBVcBQgWsAT8FAgI7BVgCMwWtAicFAgMXBVUD/gSnA90E9wOyBEQEfQSMBDsEzQTuAwQFlAMzBS8DVwXDAnIFUgKGBd0BkgVmAZgF7wCbBXcApAUAAAAA3ARSANwEpQDcBPcA3ARKAdwEnAHZBO4B1QRAAs0EkgLCBOQCtAQ0A58EhAOCBNIDXQQeBC4EZQT0A6cEsAPhBGADFAUEAz0FoQJcBTcCdAXIAYMFVwGLBeQAkQVyAJ4FAAAAAJIEUACSBJ8AkgTvAJIEPgGQBI4BjQTeAYgELQKBBHwCdwTMAmkEGgNWBGcDPASzAxoE/QPvA0MEugOEBHsDwAQyA/UE3wIhBYICRAUeAl8FtgFyBUkBfQXbAIYFbACXBQAAAABOBE0ATgSaAE0E5wBMBDQBSgSAAUYEzgFBBBoCOQRnAi8EswIiBP8CEARKA/gDlAPZA9sDsQMgBIEDYARHA5wEAwPSBLYCAAVhAicFBAJFBaEBWwU6AWoF0QB3BWcAjQUAAAAABgRKAAUElAAEBN4AAgQoAf8DcgH7A7wB9QMFAu0DTwLjA5gC1gPhAsYDKgOvA3EDkwO2A28D+QNCAzgEDQNzBM8CqQSIAtkEOgIDBeQBJQWJAT8FKAFSBcQAYwVgAH4FAAAAALUDRwC1A40AswPUALADGgGtA2EBpwOoAaID7wGaAzUCkAN7AoMDwQJ0AwYDXwNKA0YDjAMlA80D/AILBMwCRQSTAnoEUwKrBAwC1wS+AfwEagEaBREBMgW0AEkFVwBpBQAAAABeA0MAXQOGAFsDygBYAwwBUwNPAU0DkgFHA9UBPwMYAjYDWgIqA50CGwPfAgkDHwPyAl8D1AKdA7AC2QOEAhEEUQJGBBcCdwTXAaQEkgHLBEYB7QT2AAoFoQAmBU0ATAUAAAAAAQM/AAADfgD+Ar4A+gL9APUCPAHvAnsB6AK6AeEC+QHXAjgCzAJ2Ar8CtAKuAvICmQIuA38CaQNfAqIDOALXAwkCCwTVATsEnQFpBF8BkgQdAbcE1QDYBIoA+gRBACQFAAAAAJ8COwCeAnYAnAKxAJgC6wCSAiYBjAJhAYUCmwF+AtUBdQIQAmsCSgJfAoQCUAK9Aj4C9gImAi0DCgJiA+YBlQO9AcYDjgH1A10BIQQoAUsE7gByBLAAlgRxAL0ENADqBAAAAAA5AjUAOAJrADUCoAAxAtYALAILASYCQAEfAnUBGAKqARAC3wEHAhQC/AFJAu8BfQLfAbECygHjArEBEwORAUEDbAFuA0QBmwMZAcUD7ADuA7wAFQSJADsEVgBkBCcAkQQAAAAAzAEvAMsBXQDIAYwAxAG7AMAB6gC6ARgBtAFHAa4BdQGnAaQBnwHSAZUBAAKKAS4CfAFbAmoBhwJUAbICOQHaAhkBAgP3ACoD1ABRA7AAdwOJAJwDYwDCAz0A6gMcABQEAAAAAFoBJwBZAU8AVwF2AFMBnQBOAcUASgHsAEUBEwFAAToBOgFiATMBiQErAa8BIwHWARcB/AEIASEC9gBFAt8AZwLEAIkCqQCsAo4AzwJ0APECWAATAz4ANwMlAFsDEgCBAwAAAADIAB0AxwA7AMYAWADEAHQAwQCSAL4ArwC7AMwAtwDqALQABwGwACQBqwBAAaUAXQGeAHoBlQCWAYgAsQF5AMsBaADmAVgAAQJIABwCOQA4AisAUwIeAG8CEgCMAgkAqAIAAAAAAAAPAAAAHgAAAC0AAAA8AAAASwAAAFsAAABqAAAAeQAAAIgAAACXAAAApgAAALUAAADEAAAA0wAAAOIAAADxAAAAAAEAABABAAAfAQAALgEAAD0BAABMAQAAWwEAAGoBAAA=',NY=41,NK=24,q=new Int16Array(Uint8Array.from(atob(B),c=>c.charCodeAt(0)).buffer),yr=j=>j<27?.3+j*.1:3+(j-27)/13*.7,y0=.3,H=3.7,
  row=y=>{y=Math.max(y0,Math.min(H,y));return y<3?(y-.3)/.1:27+(y-3)/.7*13},
  cr=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a))),
  C=(j,k,i)=>{j=Math.max(0,Math.min(NY-1,j));if(k<0)return(i?1:-1)*q[(j*25-k)*2+i];if(k>NK)return 2*q[(j*25+NK)*2+i]-q[(j*25+2*NK-k)*2+i];return q[(j*25+k)*2+i]},
  // k：0～24（可帶小數）
  at=(k,y)=>{const r=row(y),j=Math.min(NY-2,r|0),f=r-j,a=Math.min(NK-1,k|0),g=k-a,o=[0,0];for(const i of[0,1]){const v=[-1,0,1,2].map(m=>cr(C(j+m,a-1,i),C(j+m,a,i),C(j+m,a+1,i),C(j+m,a+2,i),g));o[i]=cr(...v,f)/1000}return o},
  // 下緣：離接縫多遠、多高（側面照和正面照三角定位）
  sk=zc([[-.2,.952],[.25,.952],[.7,.905],[1.08,.85],[1.345,.8],[1.59,.75],[1.83,.7],[2.01,.65],[2.16,.6],[2.3,.55],[2.45,.5],[2.58,.45],[2.7,.4],[2.86,.355],[3.0,.315],[3.4,.3]]),
  yb=k=>{let y=.5;for(let i=0;i<14;i++)y=(y+sk(at(k,y)[1]))/2;return y},
  bs=(i,v,y)=>{let l=0,h=NK;for(let n=0;n<22;n++){const m=(l+h)/2;(i?at(m,y)[1]>v:at(m,y)[0]<v)?l=m:h=m}return(l+h)/2},
  z=(x,y)=>at(bs(0,Math.abs(x),y),y)[1],
  pos=(u,y)=>{const k=Math.abs(u)*NK,b=yb(k),Y=y<1?b+(y-y0)*(1-b)/(1-y0):y,a=at(k,Y);return[Math.sign(u)*a[0],Y,a[1]]};
 X3.at=at;X3.pos=pos;X3.kx=(x,y)=>bs(0,Math.abs(x),y);X3.kz=(v,y)=>bs(1,v,y);X3.sk=sk;
 // ---- 輪廓（公尺，正面看的 x、y；側面看的 z、y），照片描點投影到曲面上 ----
 const FR={lin:[[.982,2.154],[.762,2.182],[.727,2.136],[.637,2.095],[.615,2.04],[.575,1.917],[.524,1.782],[.606,1.771],[.7,1.779],[.777,1.799],[.837,1.847],[.89,1.926],[.938,2.033]],
   lout:[[1.012,2.15],[.997,2.177],[.754,2.217],[.729,2.2],[.693,2.162],[.601,2.119],[.579,2.06],[.534,1.931],[.492,1.787],[.503,1.753],[.561,1.737],[.661,1.736],[.779,1.758],[.846,1.806],[.913,1.905],[.979,2.036]],
   tr:[[-.133,2.004],[-.11,2.009],[.122,2.0],[.147,1.995],[.153,1.982],[.145,1.967],[.118,1.943],[.095,1.928],[.073,1.926],[.115,1.888],[.061,1.889],[.013,1.926],[-.018,1.931],[.009,1.957],[.072,1.955],[.085,1.957],[.098,1.971],[.095,1.973],[-.106,1.976],[-.115,1.981]],
   tl:[[-.146,1.889],[-.079,1.957],[-.022,1.957],[-.043,1.936],[-.093,1.888]],
   box:[[-.342,3.258],[-.355,3.27],[-.35,3.56],[-.338,3.572],[.338,3.572],[.35,3.56],[.355,3.27],[.342,3.258]],boxo:[[-.41,3.19],[-.413,3.56],[-.39,3.592],[.39,3.592],[.413,3.56],[.41,3.19]],
   fo:[[-1.015,3.093],[-.84,3.137],[-.667,3.168],[-.342,3.2],[0,3.212],[.342,3.2],[.667,3.168],[.84,3.137],[1.015,3.093],[.87,2.68],[.727,2.309],[.69,2.236],[0,2.252],[-.69,2.236],[-.727,2.309],[-.87,2.68]],
   gl:[[-.935,3.063],[-.671,3.106],[-.346,3.136],[0,3.147],[.346,3.136],[.671,3.106],[.935,3.063],[.78,2.68],[.621,2.282],[0,2.296],[-.621,2.282],[-.78,2.68]],
   arc:[[-.69,2.236],[-.645,2.176],[-.537,2.14],[-.412,2.122],[-.2,2.109],[0,2.107],[.2,2.109],[.412,2.122],[.537,2.14],[.645,2.176],[.69,2.236]],
   hood:[[0,1.774],[.25,1.768],[.5,1.735],[.69,1.687],[.782,1.645],[.812,1.592],[.824,1.455],[.834,1.323],[.838,1.19],[.837,1.057],[.829,.926],[.795,.8],[.741,.682],[.679,.566],[.594,.468],[.506,.43],[.35,.393],[.18,.372],[0,.366]],
   smile:[[0,1.293],[.12,1.297],[.23,1.308],[.36,1.329],[.472,1.359],[.59,1.41],[.678,1.459],[.76,1.532],[.849,1.65],[.908,1.75],[.996,1.9],[1.073,2.05],[1.149,2.2],[1.226,2.35],[1.297,2.5]],
   win:[[1.547,2.436],[1.292,2.4],[.995,2.418],[.697,2.47],[.434,2.548],[.301,2.646],[.205,2.78],[.146,2.913],[.092,3.09],[.237,3.046],[.427,2.984],[.767,2.848],[1.066,2.7],[1.365,2.53]],
   wini:[[.994,2.557],[.72,2.585],[.52,2.635],[.42,2.73],[.4,2.83],[.45,2.88],[.62,2.82],[.8,2.735]],
   edge:[[1.3,2.592],[1.204,2.65],[.972,2.8],[.761,2.9],[.521,3.0],[.25,3.095],[0,3.158]],
   part:[[1.9,2.195],[1.84,2.182],[1.775,2.14],[1.735,2.07],[1.715,1.98],[1.713,1.8],[1.715,1.4],[1.718,1.08],[1.718,.88],[1.716,.72]]};
 X3.FR=FR;
 const paint=(c,W,Hh)=>{const V=y=>(y-y0)/(H-y0)*Hh,U=(k,s)=>W/2+s*k/NK*W/2,F=(x,y)=>[U(bs(0,Math.abs(x),y),Math.sign(x)||1),V(y)],S=(s,zz,y)=>[U(bs(1,zz,y),s),V(y)],m=Hh/(H-y0),
   den=(L,cl)=>{const o=[],n=L.length-(cl?0:1);for(let i=0;i<n;i++){const a=L[i],b=L[(i+1)%L.length],d=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.03));for(let j=0;j<d;j++)o.push([a[0]+(b[0]-a[0])*j/d,a[1]+(b[1]-a[1])*j/d])}if(!cl)o.push(L[L.length-1]);return o},
   // 圓滑過點（畫曲線用）
   sm=(L,n=5)=>{const o=[];for(let i=0;i<L.length-1;i++){const a=L[Math.max(0,i-1)],b=L[i],d=L[i+1],e=L[Math.min(L.length-1,i+2)];for(let j=0;j<n;j++)o.push([0,1].map(v=>cr(a[v],b[v],d[v],e[v],j/n)))}o.push(L[L.length-1]);return o},
   path=(P,cl)=>{c.beginPath();P.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));if(cl)c.closePath()},
   fill=(L,col)=>{path(den(L,1).map(p=>F(...p)),1);c.fillStyle=col;c.fill()},line=(L,col,w,cl)=>{path(den(L,cl).map(p=>F(...p)),cl);c.strokeStyle=col;c.lineWidth=w*m;c.lineJoin='round';c.stroke()},
   mir=L=>L.map(p=>[-p[0],p[1]]),both=f=>{f(L=>L);f(mir)},dot=(x,y,r,col)=>{const p=F(x,y);c.fillStyle=col;c.beginPath();c.ellipse(p[0],p[1],r*m*.9,r*m,0,0,7);c.fill()},
   circ=(x,y,rx,ry,col)=>{const P=[];for(let i=0;i<40;i++){const a=i/40*6.2832;P.push(F(x+Math.cos(a)*rx,y+Math.sin(a)*ry))}path(P,1);c.fillStyle=col;c.fill()},bar=(x,y,w,h,col)=>{path([[x-w,y-h],[x+w,y-h],[x+w,y+h],[x-w,y+h]].map(p=>F(...p)),1);c.fillStyle=col;c.fill()},rg=(x,y,r,L)=>{const p=F(x,y),g=c.createRadialGradient(...p,0,...p,r*m);L.forEach(([a,q])=>g.addColorStop(a,q));return g},
   bolts=(L,st,col='#9ba0a6',cl)=>{const P=den(L,cl);let d=st/2;for(let i=1;i<P.length;i++){d+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(d>st){d-=st;dot(P[i][0],P[i][1],.0052,'#15171b');dot(P[i][0],P[i][1],.0036,col)}}};
  // 白漆
  c.fillStyle='#e9ebea';c.fillRect(0,0,W,Hh);{const g=c.createLinearGradient(0,V(.3),0,V(1.1));g.addColorStop(0,'rgba(120,116,108,.34)');g.addColorStop(1,'rgba(160,156,148,0)');c.fillStyle=g;c.fillRect(0,0,W,V(1.1))}
  // 黑色面罩：正面的「微笑」弧接到兩側斜線，一路到車頂
  {const f=sm(FR.smile),e=sm(FR.edge),P=[...e.slice().reverse().map(p=>S(-1,...p)),...f.slice().reverse().map(p=>F(-p[0],p[1])),...f.slice(1).map(p=>F(...p)),...e.map(p=>S(1,...p)),[W,Hh],[0,Hh]];path(P,1);const g=c.createLinearGradient(0,V(1.3),0,V(3.7));g.addColorStop(0,'#3a3c41');g.addColorStop(.5,'#43454b');g.addColorStop(1,'#4a4c52');c.fillStyle=g;c.fill();c.strokeStyle='#1b1d22';c.lineWidth=.006*m;c.stroke()}
  // 面罩上的分割線（玻璃框轉角→兩側→車身分模線）
  both(M=>{line(M([[.708,2.267],[.86,2.248],[1.0,2.222],[1.105,2.194]]),'#15171b',.011);line(M([[.708,2.273],[.86,2.254],[1.0,2.228],[1.105,2.2]]),'#474b54',.004)});
  for(const s of[-1,1]){path(sm(FR.part).map(p=>S(s,...p)));c.strokeStyle='#c2c4c3';c.lineWidth=.007*m;c.stroke()}
  // 前窗：螺絲框、玻璃（裡面隱約看得到操作台）
  fill(FR.fo,'#34363b');line(FR.fo,'#121418',.011,1);line(FR.fo.slice(0,9).map(p=>[p[0],p[1]-.008]),'#4b4f58',.004);bolts(FR.fo.map(p=>[p[0]*.965,2.66+(p[1]-2.66)*.965]),.075,'#a4a9ae',1);
  fill(FR.gl,'#0c0e10');{const G=FR.gl.map(p=>[p[0]*.985,2.68+(p[1]-2.68)*.975]);path(den(G,1).map(p=>F(...p)),1);c.save();c.clip();const g=c.createLinearGradient(0,V(2.28),0,V(3.15));g.addColorStop(0,'#46525a');g.addColorStop(.3,'#34404a');g.addColorStop(.75,'#25303a');g.addColorStop(1,'#1b232b');c.fillStyle=g;c.fillRect(0,0,W,Hh);
    const poly=(L,col)=>{path(den(L,1).map(p=>F(...p)),1);c.fillStyle=col;c.fill()};poly([[-.62,2.27],[.62,2.27],[.6,2.36],[-.55,2.37]],'#5b676d');poly([[-.38,2.36],[.55,2.35],[.6,2.6],[.5,2.63],[-.35,2.62],[-.38,2.6]],'#48535b');poly([[-.35,2.585],[.52,2.595],[.5,2.63],[-.35,2.62]],'#59646b');c.restore()}
  // 玻璃下面的弧形板、上燈罩
  line(FR.arc,'#111317',.012);line(FR.arc.map(p=>[p[0],p[1]-.009]),'#50545d',.005);
  {const b=FR.boxo;line([b[0],b[1],b[2],b[3],b[4],b[5]],'#14161a',.01);line([b[0],b[1],b[2],b[3],b[4],b[5]].map(p=>[p[0]*.985,p[1]-.004]),'#494d56',.003);bolts([[-.385,3.21],[-.385,3.575],[.385,3.575],[.385,3.21]],.075);fill(FR.box,'#6d737a');line(FR.box,'#5d626b',.006,1);
   for(const e of[-1,1]){circ(e*.155,3.402,.09,.102,'#0e1013');circ(e*.155,3.402,.075,.086,rg(e*.155,3.402,.09,[[0,'#e8eaea'],[.6,'#b9bec1'],[1,'#747a80']]));bar(e*.155,3.401,.068,.004,'#5a5a52')}}
  // 兩側燈組：螺絲框、燈罩、大圓燈（外上）、小圓燈（內下）
  both(M=>{fill(M(FR.lout),'#393b41');line(M(FR.lout),'#101216',.009,1);line(M(FR.lout).map(p=>[p[0],p[1]-.006]),'#3e424b',.003,1);bolts(M(FR.lin.map((p,i)=>{const a=[.735,1.965],d=Math.hypot(p[0]-a[0],p[1]-a[1]);return[p[0]+(p[0]-a[0])/d*.014,p[1]+(p[1]-a[1])/d*.014]})),.055,'#9298a0',1);
   {const P=den(M(FR.lin),1).map(p=>F(...p));path(P,1);const a=F(M([[.6,1.77]])[0][0],1.77),g=c.createLinearGradient(0,V(1.77),0,V(2.18));g.addColorStop(0,'#7d858d');g.addColorStop(1,'#666e76');c.fillStyle=g;c.fill();c.strokeStyle='#6d737c';c.lineWidth=.005*m;c.stroke()}
   const[[bx]]=M([[.766,0]]),[[sx]]=M([[.647,0]]);circ(bx,2.0,.086,.086,'#878c90');circ(bx,2.0,.078,.078,rg(bx,2,.08,[[0,'#e6e8e8'],[.55,'#a9afb3'],[1,'#6c7278']]));bar(bx,2.0,.075,.011,'#7d8287');
   circ(sx,1.843,.057,.057,'#4c535d');circ(sx,1.843,.046,.046,rg(sx,1.835,.05,[[0,'#cdd0d3'],[1,'#8a9098']]));
   for(const[x,y]of[[.69,2.075],[.845,2.07],[.835,1.915],[.7,1.93],[.76,1.895],[.583,1.905],[.71,1.81]]){const[[a]]=M([[x,0]]);dot(a,y,.0035,'#aab0b6')}});
  // TR 標
  fill(FR.tr,'#686b71');fill(FR.tl,'#686b71');
  // 鼻罩縫、中央直縫、下緣罩條、偏右（面向車看偏左）的方孔
  for(const s of[-1,1]){/* 上緣照正面、直邊照側面（離鼻尖 0.515 公尺，幾乎垂直） */const P=[...sm(FR.hood.slice(0,5)).map(p=>F(s*p[0],p[1])),...sm([[2.888,1.598],[2.887,1.52],[2.887,1.3],[2.887,1.0],[2.888,.75],[2.89,.55],[2.89,.468],[2.885,.43]]).map(p=>S(s,...p))];path(P);c.strokeStyle='#0b0c0e';c.lineWidth=.011*m;c.lineJoin='round';c.stroke()}line([[-.506,.43],[-.35,.393],[-.18,.372],[0,.366],[.18,.372],[.35,.393],[.506,.43]],'#08090a',.02);
  line([[0,1.293],[0,.37]],'#8f9190',.005);line([[0,1.77],[0,1.293]],'#0f1114',.006);for(const e of[-1,1]){line([[e*.503,.425],[e*.505,.33]],'#101113',.008);dot(e*.485,.385,.006,'#2b2c2c');dot(e*.485,.4,.006,'#2b2c2c')}
  fill([[-.192,.375],[-.19,.488],[-.043,.482],[-.045,.375]],'#070809');
  // 駕駛室側窗
  for(const s of[-1,1]){path(sm([...FR.win,FR.win[0]],4).map(p=>S(s,...p)),1);c.fillStyle='#14171b';c.fill();path(sm([...FR.wini,FR.wini[0]],4).map(p=>S(s,...p)),1);c.fillStyle='#2b353c';c.fill();c.strokeStyle='#3b454c';c.lineWidth=.006*m;c.stroke()}
  // 使用痕跡：很淡的直向水痕
  {let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;for(let i=0;i<170;i++){const x=rnd()*W,y=V(.35+rnd()*1.0),h=(.1+rnd()*.5)*m;c.fillStyle=`rgba(96,90,78,${.035*rnd()})`;c.fillRect(x,y,1+rnd()*3*m/296,h)}}};
 const o={plan:{at,z,pos,NK},y0,H30:H,paint};
 NOSE.emu3000=Object.assign(N3('emu3000',LN30,y0,2.8,[[.3,3.0],[1,3.4],[3.7,0]],o),{id:'emu3000n',H});
 {const g0=noseGeo;noseGeo=function(d){if(!d.paint)return g0(d);if(d.cache)return d.cache;const W=mob?1024:2048,T_=ctex(W,W/2,(c,w,h)=>d.paint(c,w,h));T_.flipY=false;T_.anisotropy=an;T_.needsUpdate=true;
  const nu=48,ys=[];for(let y=y0;y<1;y+=.0875)ys.push(y);for(let y=1;y<3.05;y+=.105)ys.push(y);for(const y of[3.13,3.23,3.32,3.4,3.47,3.53,3.58,3.62,3.655,3.68,3.7])ys.push(y);
  const P=[],N=[],U=[],I=[],s3=(a,b)=>a.map((v,i)=>v-b[i]),R=(k,y,s)=>{const a=at(k,y);return[s*a[0],y,a[1]]};
  for(const y of ys)for(let i=0;i<=nu;i++){const u=i/nu*2-1,k=Math.abs(u)*NK,s=Math.sign(u)||1,p=pos(u,y),e=.25,Y=Math.max(y0+.01,Math.min(H-.011,p[1]));P.push(p[0],p[1],p[2]);
    const k1=Math.min(NK,k+e),k0=k-e,A=s3(R(k1,Y,s),k0<0?R(-k0,Y,-s):R(k0,Y,s)),D=s3(R(k,Y+.01,s),R(k,Y-.01,s));let n=[A[1]*D[2]-A[2]*D[1],A[2]*D[0]-A[0]*D[2],A[0]*D[1]-A[1]*D[0]];if(s<0)n=n.map(v=>-v);const l=Math.hypot(...n)||1;N.push(n[0]/l,n[1]/l,n[2]/l);U.push(i/nu,(p[1]-y0)/(H-y0))}
  for(let j=0;j<ys.length-1;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,e=a+nu+1,f=e+1;I.push(a,b,e,b,f,e)}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return d.cache=[g,T_]}}
}
// ---- 12 節車身 ----
// 位置：維基共享 45ED3011…45ED3012 十二節正側面照（CC BY-SA 4.0，只看樣子）用「窗距相等、車身長 19.8 公尺」做透視校正量出來的，左右兩側的差別對過 KASHIWA 側面圖（只看配置）。
// 前端：第 1～8 車朝第 1 車、第 9～12 車朝第 12 車（車體 +z）。L＝車體左側（x>0，站在外面看前端在左手邊），R＝右側。u＝站在外面看，離車體左端的公尺數
{const cab=n=>n==1||n==12,PN=n=>n==3||n==7||n==10,TY=n=>cab(n)?'ED':n==6?'EM':PN(n)?'EP':n==5?'ET':'EM',WP=1.027,WW=.765,rng=(s,p,n)=>Array.from({length:n},(_,i)=>[s+i*p+WW/2,WW]),
 PFX=n=>(n==7?'50':'45')+TY(n),SEQ={1:1,2:1,3:1,4:2,5:1,6:3,7:2,8:4,9:5,10:3,11:6,12:2};
 // 門中心、窗[中心,寬]、廁所小窗、顯示器、側燈（雙顆或單顆）、車號、路徽、車廂號、蓋板、紅點、紅條起訖
 const V30=(n,e)=>{const L=e>0;let v;
  if(cab(n))v=L?{dr:[5.36,18.07],w:rng(6.98,WP,10),wc:[[20.4,.48]],crew:3.69,em:19.39,lamp:11.72,lab:[6.02,18.87],cv:[6.43,19.2],dt:[7.07,19.72],tx:[7.35,20.1],st:[[14.58,21.1]]}
   :{dr:[3.03,15.74],w:rng(4.11,WP,10),wc:[[.7,.48]],crew:17.41,lamp:9.4,lab:[2.22,14.94],cv:[1.9,14.83],dt:[1.35,14.2],tx:[1.0,13.8],st:[[0,1.62]]};
  else{const P=n==3||n==7;v=L?{dr:[P?4.08:3.04,18.95],w:n==6?[...rng(4.19,1.1046,11),[16.9,.66]]:n==7?[[5.6,WW],...rng(7.27,WP,9),[16.95,.7]]:n==3?rng(5.215,WP,12):rng(4.19,WP,13),wc:[[P?1.95:.74,.48]],em:17.9,lamp:10.03,lab:[P?3.33:2.41,18.33],cv:[P?2.96:1.93,17.88],dt:[P?2.46:1.45,17.32],tx:[P?2.1:1.08,17.0]}
   :{dr:[.83,P?15.69:16.76],w:n==6?[[2.9,.66],...rng(3.8,1.1046,11)]:n==7?[[2.92,.7],...rng(3.56,WP,11)]:n==3?rng(2.55,WP,12):rng(2.55,WP,13),wc:P?[]:[[19.07,.45]],mw:P?[17.8,.74]:0,em:P?18.92:18.12,lamp:9.8,lab:[1.45,P?16.38:17.47],cv:[1.97,P?16.9:17.93],dt:[2.58,P?17.43:18.41],tx:[2.95,P?17.85:18.75]};v.st=[[0,1.62],[13.23,19.8]]}
  const c=i=>v.w[i][0],m=v.w.length;
  // 顯示器在頭尾窗正上方；第 6、7 車有一個往裡面移（照片）
  v.ds=n==6?(L?[c(0),c(9)]:[c(2),c(11)]):n==7?(L?[c(0),c(8)]:[c(2),c(m-1)]):[c(0),c(m-1)];
  v.two=cab(n)||PN(n)||n==5;return v};
 Object.assign(X3,{cab,PN,TY,PFX,SEQ,V30});
 HLEN.emu3000=LE30;LEN.emu3000=L30;SECT.emu3000=[[1.42,.95],[1.447,1.07],[1.455,1.18],[1.455,3.02],[1.447,3.12],[1.42,3.24],[1.375,3.33],[1.3,3.395],[1.15,3.45],[1.09,3.454],[.6,3.485],[0,3.495]];
 const K=mob?60:96,Lb_=n=>cab(n)?LE30-LN30:L30,edgeY=zc([[-20,3.385],[-3.25,3.384],[-2.07,3.348],[-.91,3.294],[-.14,3.181],[0,3.158]]);// 駕駛車黑色車頂線的下緣，往車頭彎下去接面罩
 const WT='#e7e9e8',side30=(n,e)=>{const v=V30(n,e),ED=cab(n),Lb=Lb_(n),h_=SY1-SY0,WL=[],rt=e<0,u0=ED&&!rt?LN30:0,tx=ctex(Math.round(Lb*K),Math.round(h_*K),(c,w,h)=>{const Xu=u=>rt?Lb-u:u-u0,X=x=>x*K,Y=y=>h-(y-SY0)*K,
   B=(u,y,ww,hh,col,r)=>{const x=Xu(u)-ww/2;c.fillStyle=col;c.beginPath();r?c.roundRect(X(x),Y(y+hh/2),X(ww),X(hh),r*K):c.rect(X(x),Y(y+hh/2),X(ww),X(hh));c.fill()},S=(u,y,ww,hh,col,lw,r=0)=>{const x=Xu(u)-ww/2;c.strokeStyle=col;c.lineWidth=lw*K;c.beginPath();c.roundRect(X(x),Y(y+hh/2),X(ww),X(hh),r*K);c.stroke()};
   let sd=31+n*13+(rt?7:0);const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
   {const g=c.createLinearGradient(0,Y(3.4),0,Y(.95));g.addColorStop(0,'#eceeed');g.addColorStop(.5,WT);g.addColorStop(.92,'#dedfdc');g.addColorStop(1,'#c9c8c3');c.fillStyle=g;c.fillRect(0,0,w,h)}
   // 很淡的髒污：下緣塵土、直向水痕
   for(let i=0;i<Lb*5;i++){const x=rnd()*w,a=rnd();c.fillStyle=`rgba(110,100,84,${.03*a})`;c.fillRect(x,Y(1+rnd()*2.3),(1+rnd()*3)*K/96,X(.2+rnd()*.7))}{const g=c.createLinearGradient(0,Y(1.35),0,Y(.95));g.addColorStop(0,'rgba(126,114,96,0)');g.addColorStop(1,'rgba(126,114,96,.22)');c.fillStyle=g;c.fillRect(0,Y(1.35),w,h)}
   // 黑色車頂線
   c.fillStyle='#474a51';if(ED){c.beginPath();c.moveTo(rt?0:w,0);c.lineTo(rt?w:0,0);for(let i=0;i<=60;i++){const z=-i/60*Lb,x=rt?w+z*K:-z*K;c.lineTo(x,Y(edgeY(z)))}c.closePath();c.fill();/* 靠車頭那段跟面罩同色 */const g=c.createLinearGradient(rt?w:0,0,rt?w-3*K:3*K,0);g.addColorStop(0,'#45474d');g.addColorStop(1,'rgba(69,71,77,0)');c.fillStyle=g;c.fill()}else c.fillRect(0,0,w,Y(3.385));
   const gls=(u,y,ww,hh,r,tr,col)=>{const x=Xu(u)-ww/2;if(tr){c.globalCompositeOperation='destination-out';B(u,y,ww,hh,'#000',r);c.globalCompositeOperation='source-over'}const q=c.createLinearGradient(0,Y(y+hh/2),0,Y(y-hh/2)),k=tr?.78:1;if(col){q.addColorStop(0,col[0]);q.addColorStop(1,col[1])}else{q.addColorStop(0,`rgba(16,21,27,${k})`);q.addColorStop(.6,`rgba(24,31,38,${k})`);q.addColorStop(1,`rgba(38,48,55,${k*.92})`)}B(u,y,ww,hh,q,r);B(u-(rt?-1:1)*ww*.27,y,ww*.16,hh*.8,'rgba(170,190,205,.05)',.03);WL.push([x,y-hh/2,ww,hh])},
    win=(u,ww,tr=1,col)=>{B(u,2.314,ww+.05,.68,'#f4f5f4',.105);S(u,2.314,ww+.05,.68,'rgba(150,152,150,.5)',.006,.105);B(u,2.314,ww,.63,'#0f1215',.085);gls(u,2.314,ww-.05,.58,.065,tr,col)};
   for(const[u,ww]of v.w)win(u,ww);
   // 廁所小窗（不透明、偏灰，上緣有一小段通氣縫）；多功能廁所那側的走道窗
   for(const[u,ww]of v.wc){B(u,2.53,ww+.035,.437,'#f2f3f2',.09);B(u,2.53,ww,.402,'#191c20',.075);gls(u,2.53,ww-.045,.357,.06,0,['#3d4751','#55616a']);B(u,2.69,ww*.4,.014,'#20252a')}
   if(v.mw)win(v.mw[0],v.mw[1],1);
   // 顯示器外框、側燈
   for(const u of v.ds){B(u,3.045,.84,.255,'#d4d6d5',.012);B(u,3.045,.82,.236,'#0c0d0f',.008)}for(const y of v.two?[3.015,2.935]:[2.975]){B(v.lamp,y,.048,.044,'#9a9c9b',.01);B(v.lamp,y,.034,.03,'#4d524f',.01)}
   // 車門開口、門楣水切、乘務員門
   for(const u of v.dr){S(u,2.1,.985,1.93,'rgba(148,150,150,.75)',.016,.075);S(u,2.1,1.03,1.975,'rgba(250,250,250,.8)',.012,.09);B(u,1.1,.96,.03,'#77787a')}
   if(v.crew){const u=v.crew;S(u,2.1,.6,1.9,'#8d9090',.014,.02);B(u,2.1,.575,1.875,'#e3e5e4',.015);B(u,2.525,.34,.65,'#c5c8c8',.045);B(u,2.525,.32,.63,'#101317',.035);gls(u,2.525,.285,.595,.025,0);const d=rt?-1:1;for(const y of[1.93,1.5]){B(u+d*.17,y,.09,.13,'#b9bcbc',.01);B(u+d*.18,y-.01,.05,.03,'#7c8082');B(u+d*.2,y-.05,.03,.07,'#54585a')}B(u,1.13,.56,.05,'#7b7d7f')}
   // 檢修蓋板、紅色小方牌；旁邊的小字照片讀不出來，只留很淡的線
   for(const u of v.cv){S(u,1.37,.46,.22,'rgba(120,122,122,.55)',.006);for(const a of[-.2,0,.2])for(const b of[-.085,.085])B(u+a,1.37+b,.016,.016,'#7f8282')}
   for(const u of v.dt){B(u,1.365,.085,.085,'#5a2026');B(u,1.365,.05,.05,'#8a2b30')}for(const u of v.tx)B(u,1.365,.24,.008,'rgba(110,112,112,.4)');
   // 路徽
   if(v.em){const x=Xu(v.em),y=2.295,r=.155,DK='#5b6066';c.strokeStyle=DK;c.lineWidth=.02*K;for(const[a,b]of[[-1.42,-.1],[Math.PI+.1,Math.PI+1.42],[.12,Math.PI-.12]]){c.beginPath();c.arc(X(x),Y(y),r*K,a,b);c.stroke()}const b=(dx,dy,ww,hh)=>{c.fillStyle=DK;c.fillRect(X(x+dx-ww/2),Y(y+dy+hh/2),X(ww),X(hh))};b(0,.096,.09,.045);b(0,0,.025,.18);b(0,-.082,.155,.022);b(0,-.07,.073,.022);for(const f of[-1,1])b(f*.082,.022,.15,.022);b(0,-.024,.31,.022)}
   // 下緣灰帶上的小標記：台車編號、EPC、紅三角（ED3101 轉向架近照、KASHIWA 側面圖的位置）
   {const tri=u=>{const x=X(Xu(u)),y=Y(1.03),r=.036*K;c.fillStyle='#c0272d';c.beginPath();c.moveTo(x-r,y);c.lineTo(x+r,y);c.lineTo(x,y+r*1.5);c.fill()},rd=(u,t,q)=>{const x=X(Xu(u)),y=Y(1.012);c.strokeStyle=c.fillStyle='#4a4d4f';c.lineWidth=.005*K;c.beginPath();if(q){const r=.058*K;c.moveTo(x-r,y);c.lineTo(x,y-r*.8);c.lineTo(x+r,y);c.lineTo(x,y+r*.8);c.closePath()}else c.arc(x,y,.034*K,0,7);c.stroke();c.font=`600 ${(q?.03:.045)*K}px Arial`;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y+.002*K)};
    const T=ED?(rt?[2.17,17.24]:[3.63,18.95]):n==5?(rt?[2.06,15.3,17.6]:[]):PN(n)?(rt?[2.06,4.93,15.03,17.6]:[2.5,17.8]):rt?[15.3]:[];T.forEach(tri);if(ED&&!rt){rd(3.06,'1');rd(3.49,'EPC',1)}else if(!rt){rd(1.35,'EPC',1);rd(1.85,'1')}}
   // 緊急擊破窗：上緣一個小紅點（KASHIWA 側面圖）
   {const i=ED?(rt?5:4):rt?6:n==3||n==6?5:n==7?4:6;B(v.w[i][0],2.585,.034,.024,'#b3262b',.006)}
   // 車體板接縫：靠車端一道
   if(!ED||1)B(rt?(ED?Lb-.02:0.015):(ED?LN30+.02:.015),2.2,.012,3,'rgba(120,120,118,.5)');
   // 門板另外做，這裡挖空；先把門板畫好存起來
   c.save();c.globalCompositeOperation='destination-out';c.fillStyle='#000';for(const u of v.dr){c.beginPath();c.roundRect(X(Xu(u)-.47),Y(3.045),X(.94),X(1.89),.065*K);c.fill()}c.restore()});tx.em=sideEm(WL,Lb);return tx};
 // 門板貼圖：白底、長圓窗、前緣黑膠條（開門那一側）
 const leafT=()=>car30.lt??=(()=>{const W=.96,t=ctex(Math.round(W*K*1.5),Math.round((SY1-SY0)*K*1.5),(c,w,h)=>{const k=K*1.5,Y=y=>h-(y-SY0)*k,g=c.createLinearGradient(0,Y(3.05),0,Y(1.1));g.addColorStop(0,'#e6e8e7');g.addColorStop(1,'#d9dad7');c.fillStyle=g;c.fillRect(0,0,w,h);const B=(x,y,a,b,col,r=0)=>{c.fillStyle=col;c.beginPath();c.roundRect((x-a/2)*k,Y(y+b/2),a*k,b*k,r*k);c.fill()};B(W/2,2.64,.535,.735,'#c3c6c6',.155);B(W/2,2.64,.505,.705,'#0e1013',.14);c.globalCompositeOperation='destination-out';B(W/2,2.64,.45,.65,'#000',.12);c.globalCompositeOperation='source-over';const q=c.createLinearGradient(0,Y(3),0,Y(2.3));q.addColorStop(0,'rgba(12,16,22,.9)');q.addColorStop(1,'rgba(26,33,40,.82)');B(W/2,2.64,.45,.65,q,.12);B(.017,2.1,.034,2.2,'#1d2023');B(.05,2.1,.012,2.2,'#b9bcbc');for(const y of[2.23,1.5])B(.1,y,.012,.03,'#8f9293');B(W/2,1.14,W,.03,'#a9abab')});t.em=sideEm([[.255,2.315,.45,.65]],W);return t})();
 // 每側一片：開門往前端那側的反方向收（照片黑膠條的位置）：中間車往前、駕駛車往後
 const leaf30=(n,e)=>{const v=V30(n,e),ED=cab(n),L=ED?LE30:L30,P=[],N=[],U=[],I=[],X=e*1.425,s=ED?-1:1,vv=y=>(y-SY0)/(SY1-SY0),zz=u=>e>0?L/2-u:-L/2+u;for(const u of v.dr){const z=zz(u),a=z-s*.48,b=z+s*.48,y0=1.13,y1=3.06,k=P.length/3;// a＝有黑膠條那緣（開門時先離開的那邊的反側）
   for(const[q,uu]of[[a,0],[b,1]])for(const y of[y0,y1]){P.push(X,y,q);N.push(e,0,0);U.push(uu,vv(y))}const fl=e*s>0;I.push(...(fl?[k,k+1,k+2,k+1,k+3,k+2]:[k,k+2,k+1,k+1,k+2,k+3]));
   const j=P.length/3;for(const q of[X,X-e*.04])for(const y of[y0,y1]){P.push(q,y,a);N.push(0,0,-s);U.push(.01,vv(y))}I.push(j,j+1,j+2,j+1,j+3,j+2,j,j+2,j+1,j+1,j+2,j+3)}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return{g,s}};
 // ---- 車頂 ----
 const rfc=li8(0x7f7c78),rf2=li8(0x6d6a67),dk=li8(0x2a2b2d),gy=li8(0xaaa59b),g2=li8(0x949088),cr=li8(0xb9af99),cr2=li8(0xa79e8b),tp=li8(0x8f887d),sil=li8(0xa9abad),blk=li8(0x1c1d1f),wi=li8(0xc6c8c5),bri=li8(0x5b4a42),mask=li8(0x31343c),
  roofY=x=>{const S=SECT.emu3000;x=Math.abs(x);for(let i=S.length-1;i>2;i--)if(x<=S[i-1][0])return S[i][1]+(S[i-1][1]-S[i][1])*(x-S[i][0])/((S[i-1][0]-S[i][0])||1);return 3};
 // 冷氣：兩端斜的米色大面、兩側灰板，百葉在靠後端那邊（1230_05 俯視照、1230_03 車端照）
 const ac30=(G,D,zf,zr)=>{const A=[.93,3.49],B=[.92,3.63],C=[.77,3.9],n=zf-zr,Z=t=>zf-t,P=(e,p,t)=>[e*p[0],p[1],Z(t)],Q=(g,v,c,f)=>g.q(f?v:v.slice().reverse(),c);
  for(const e of[-1,1]){const f=e>0;Q(G,[P(e,A,0),P(e,A,n),P(e,B,n-.05),P(e,B,.05)],g2,f);Q(G,[P(e,B,.05),P(e,B,n-.05),P(e,C,n-.34),P(e,C,.34)],gy,f);
   const S=(k,t,o)=>[e*(B[0]+(C[0]-B[0])*k+.87*o),B[1]+(C[1]-B[1])*k+.48*o,Z(t)],a=n*.6,b=n*.86;Q(D,[S(.14,a,.006),S(.14,b,.006),S(.86,b-.05,.006),S(.86,a,.006)],dk,f);for(let i=0;i<7;i++)Q(D,[S(.17+i*.1,a+.02,.014),S(.17+i*.1,b-.03,.014),S(.21+i*.1,b-.03,.014),S(.21+i*.1,a+.02,.014)],gy,f);for(const t of[.2,.47,.56])Q(D,[S(.02,n*t,.005),S(.02,n*t+.014,.005),S(.98,n*t+.014,.005),S(.98,n*t,.005)],rf2,f);
   for(const t of[.3,.42,.7])D.B(e*.93,e*.965,3.56,3.61,Z(n*t+.04),Z(n*t-.04),dk);for(const t of[.05,.35,.65,.95])G.B(e*.9,e*1.08,3.44,3.53,Z(n*t+.06),Z(n*t-.06),rf2)}
  for(const[t,o,k]of[[0,1,1],[n,-1,0]]){const f=!!k;Q(G,[P(-1,A,t),P(1,A,t),P(1,B,t+o*.05),P(-1,B,t+o*.05)],cr2,f);Q(G,[P(-1,B,t+o*.05),P(1,B,t+o*.05),P(1,C,t+o*.34),P(-1,C,t+o*.34)],cr,f);for(const x of[-.55,.05,.6])D.B(x-.05,x+.05,3.6,3.66,Z(t-o*.0)-.012,Z(t-o*.0)+.012,dk)}
  Q(G,[P(-1,C,.34),P(1,C,.34),P(1,C,n-.34),P(-1,C,n-.34)],tp,1);for(const t of[.3,.68]){D.cy(0,Z(n*t),.33,3.9,3.915,dk,16);for(let i=0;i<4;i++)D.B(-.3,.3,3.915,3.922,Z(n*t)-.24+i*.15,Z(n*t)-.2+i*.15,g2)}},
 // 車端的六角形通風罩
 hood=(G,D,z)=>{const L=[[-.5,3.48],[-.5,3.54],[-.3,3.7],[.3,3.7],[.5,3.54],[.5,3.48]],w=.27;for(let i=0;i<5;i++){const a=L[i],b=L[i+1];G.q([[a[0],a[1],z+w],[b[0],b[1],z+w],[b[0]*.94,b[1],z-w],[a[0]*.94,a[1],z-w]],i==2?sil:gy)}for(const s of[-1,1]){const v=[...L].map(p=>[p[0]*(s<0?.94:1),p[1],z+s*w]);for(let i=1;i<5;i++){const q=[v[0],v[i],v[i+1]];s>0?G.q([q[0],q[2],q[1],q[0]],sil):G.q([q[0],q[1],q[2],q[0]],sil)}D.B(-.27,.27,3.5,3.55,z+s*(w+.01)-.008,z+s*(w+.01)+.008,dk)}},
 // 集電弓在前端：灰箱、大礙子、避雷器、單臂弓（第 3、7 車在第 1 車側、第 10 車在第 12 車側）
 pan30=(G,D,zf)=>{const Z=u=>zf-u,mg=li8(0x5b5e60),T_=5.02,ins=(x,u,y0,h,r,c,m)=>{for(let i=0;i<m;i++)G.cy(x,Z(u),r,y0+h*i/m,y0+h*(i+.5)/m,c,10,r*.7);G.cy(x,Z(u),r*.42,y0,y0+h+.03,c,6)};
  G.B(-1.02,1.02,3.47,3.52,Z(5.2),Z(.25),rfc);G.B(-.35,.6,3.52,3.62,Z(.95),Z(.2),sil);ins(.15,.6,3.62,.62,.16,wi,8);G.cy(.15,Z(.6),.09,4.24,4.3,mg,9);
  for(const x of[-.6,.6])ins(x,1.2,3.52,.36,.1,wi,5);G.B(-.75,-.1,3.62,3.95,Z(2.05),Z(1.6),bri);for(let i=0;i<5;i++)D.B(-.76,-.09,3.66+i*.055,3.685+i*.055,Z(2.06),Z(1.59),dk);ins(.55,1.8,3.52,.5,.12,bri,7);
  for(const u of[2.4,3.55])for(const x of[-.52,.52])ins(x,u,3.52,.28,.1,wi,4);for(const x of[-.52,.52])G.rod([x,3.84,Z(2.25)],[x,3.84,Z(3.7)],.032,mg);for(const u of[2.4,3.55])G.rod([-.58,3.84,Z(u)],[.58,3.84,Z(u)],.04,mg);
  const start=[G.P.length,D.P.length];
  G.rod([0,3.9,Z(3.6)],[0,4.5,Z(2.1)],.055,mg);D.rod([.14,3.88,Z(3.45)],[.05,4.42,Z(2.15)],.014,wi);G.rod([0,4.5,Z(2.1)],[0,T_-.1,Z(3.45)],.032,mg);G.B(-.1,.1,4.44,4.56,Z(2.17),Z(2.03),mg);
  for(const e of[-1,1])D.rod([0,T_-.1,Z(3.45)],[e*.42,T_-.03,Z(3.45)],.016,mg);for(const f of[-.18,.18]){G.B(-.52,.52,T_-.03,T_,Z(3.45)+f-.025,Z(3.45)+f+.025,blk);for(const e of[-1,1]){D.rod([e*.5,T_-.015,Z(3.45)+f],[e*.76,T_-.06,Z(3.45)+f],.016,mg);D.rod([e*.76,T_-.06,Z(3.45)+f],[e*.88,T_-.24,Z(3.45)+f],.014,mg)}}
  // 緊急開關連動。弓頭維持水平，肘節往車端伸，降弓高度與秒數推定。
  for(const [i,b] of [G,D].entries())b.moving=[start[i],b.P.length,zf];
  D.rod([.15,4.28,Z(.6)],[-.3,4.0,Z(1.7)],.014,mg);D.rod([-.6,3.95,Z(1.2)],[-.42,3.95,Z(1.6)],.014,mg);D.rod([.55,4.05,Z(1.8)],[.52,3.88,Z(2.3)],.014,mg);
  G.B(-.55,.55,3.52,3.86,Z(5.1),Z(4.65),sil);for(let i=0;i<6;i++)D.B(-.56,.56,3.56+i*.048,3.58+i*.048,Z(5.11),Z(4.64),dk)},
 // 駕駛車車頂的鼓起：面罩從車頭一路順到車身，接回車頂線
 dome30=()=>{const n=26,q=[0,-.25,-.53,-.7,-.88,-1.05,-1.2,-1.38,-1.56,-1.75,-1.95],Tz=[1,1.13,1.24,1.18,.985,.76,.51,.33,.2,.08,.0],A=[],B=[],P=[],N=[],I=[],NN=[];// 每一排都從黑色邊線的高度開始算，車身白漆露在下面
  const lin=L=>{const a=[0];for(let i=1;i<L.length;i++)a.push(a[i-1]+Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));return t=>{t*=a[a.length-1];let i=0;while(i<L.length-2&&t>a[i+1])i++;const f=(t-a[i])/((a[i+1]-a[i])||1);return[0,1].map(k=>L[i][k]+(L[i+1][k]-L[i][k])*f)}},S=SECT.emu3000,sx=y=>{for(let i=1;i<S.length;i++)if(y<=S[i][1])return S[i-1][0]+(S[i][0]-S[i-1][0])*(y-S[i-1][1])/(S[i][1]-S[i-1][1]);return 0};
  for(const z of q){const zz=z?0:.045,y0=edgeY(z),sb=lin([[sx(y0),y0],...S.filter(p=>p[1]>y0+.004)]),na=[];{let yt=3.7;if(zz)while(X3.at(0,yt)[1]<zz)yt-=.002;for(let y=y0;y<yt;y+=.01)na.push([zz?X3.at(X3.kz(zz,y),y)[0]:X3.at(24,y)[0],y]);na.push([0,zz?yt:3.712])}const sn=lin(na),a=[],b=[];for(let i=0;i<=n;i++){a.push(sn(i/n));b.push(sb(i/n))}A.push(a);B.push(b)}const m=2*n+1,pt=(j,i)=>{const s=i<=n?1:-1,k=i<=n?i:2*n-i,t=Tz[j],a=A[j][k],b=B[j][k];return[s*(b[0]+(a[0]-b[0])*t+.003*(1-k/n)*(j?1:-1)),b[1]+(a[1]-b[1])*t+.004*k/n*(j?1:-1),q[j]+(j?0:.045)]};
  for(let j=0;j<q.length;j++)for(let i=0;i<m;i++){const a=pt(j,Math.max(0,i-1)),b=pt(j,Math.min(m-1,i+1)),c=pt(Math.max(0,j-1),i),d=pt(Math.min(q.length-1,j+1),i),u=b.map((v,k)=>v-a[k]),w=d.map((v,k)=>v-c[k]),x=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...x)||1;P.push(...pt(j,i));if(!j){/* 第一排的法線跟車頭曲面一樣，接縫才看不出來 */const p=pt(0,i),y=Math.min(3.69,p[1]),k=y>3.685?X3.kx(p[0],3.69):24,A0=X3.at(k-.5,y),A1=X3.at(Math.min(24,k+.01),y),A2=X3.at(k,y-.03),u=[A1[0]-A0[0],0,A1[1]-A0[1]],w=[A1[0]-A2[0],.03,A1[1]-A2[1]],v=[w[1]*u[2]-w[2]*u[1],w[2]*u[0]-w[0]*u[2],w[0]*u[1]-w[1]*u[0]],h=Math.hypot(...v)*(v[1]*1+v[0]*.3<0?-1:1)||1;NN.push([v[0]/h*(p[0]<0?-1:1),v[1]/h,v[2]/h])}N.push(...x.map(v=>v/l))}
  {const s=N[(n)*3+1]<0?-1:1;if(s<0)for(let i=0;i<N.length;i++)N[i]*=-1;NN.forEach((v,i)=>v.forEach((q,k)=>N[i*3+k]=q))}
  for(let j=0;j<q.length-1;j++)for(let i=0;i<m-1;i++){const a=j*m+i;I.push(a,a+1,a+m,a+1,a+m+1,a+m)}
  const p=k=>[P[k*3],P[k*3+1],P[k*3+2]],a=p(I[n*6]),b=p(I[n*6+1]),c=p(I[n*6+2]),ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);if(ny<0)for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);return g},
 roof30=(G,D,n,zF,La)=>{const ED=cab(n),L=ED?LE30:L30,F=L/2,Z=u=>F-u,A=ED?[[6.5,10.6],[14.5,18.6]]:PN(n)?[[6.85,11.0],[13.2,17.3]]:[[5.1,9.25],[13.2,17.3]];for(const[a,b]of A)ac30(G,D,Z(a),Z(b));
  // 車頂縱向筋、兩側水溝
  const zf=ED?F-5.1:F-.05,zr=-F+.05;for(let i=-5;i<6;i++){const x=i*.19,y=roofY(x);(i%2?D:G).B(x-.018,x+.018,y-.01,y+.014,zr,zf,rf2)}
  if(PN(n)){pan30(G,D,F);G.B(-.45,.45,3.48,3.78,Z(11.52),Z(11.07),sil)}else if(!ED)hood(G,D,Z(.72));else{hood(G,D,Z(5.15));G.B(-.2,.2,3.49,3.56,Z(6.3),Z(5.95),gy)}
  const r=ED?1.15:.58;hood(G,D,-F+r-.28);G.B(-.35,.35,3.48,3.55,-F+1.28,-F+1.62,gy);D.cy(.0,-F+1.45,.07,3.55,3.64,li8(0xc9cbca),10,.03);
  if(n==6||n==7){/* 後端多兩支無線電天線、GPS（KASHIWA 文字、側面圖） */G.cy(.5,-F+2.0,.05,3.48,3.6,li8(0xd4d6d4),10,.03);G.cy(-.5,-F+2.05,.06,3.48,3.55,li8(0xd4d6d4),10,.05)}},
 // ---- 門楣水切、門檻踏板、乘務員門扶手 ----
 door30=(G,D,n)=>{const w=li8(0xd2d5d4),w2=li8(0xa9acac),st=li8(0x8f9294),ED=cab(n),L=ED?LE30:L30;for(const e of[1,-1]){const v=V30(n,e),z=u=>e>0?L/2-u:-L/2+u;for(const u of v.dr){const c=z(u);G.B(e*1.435,e*1.478,3.195,3.215,c-.58,c+.58,w);G.B(e*1.33,e*1.5,1.1,1.145,c-.5,c+.5,st);D.B(e*1.5,e*1.512,1.105,1.14,c-.5,c+.5,w2);for(const s of[-1,1])G.B(e*1.38,e*1.452,1.14,3.05,c+s*.478-.008,c+s*.478+.008,w2);G.B(e*1.38,e*1.452,3.045,3.065,c-.48,c+.48,w2)}
   if(v.crew){const c=z(v.crew);G.B(e*1.42,e*1.49,1.11,1.15,c-.3,c+.3,st);G.B(e*1.43,e*1.465,3.06,3.075,c-.36,c+.36,w);for(const s of[-1,1]){const y=c+s*.385;G.rod([e*1.505,1.36,y],[e*1.505,2.54,y],.014,w);for(const h of[1.38,1.95,2.52])D.B(e*1.45,e*1.51,h-.018,h+.018,y-.014,y+.014,w2)}}}},
 // ---- 車端：排水管、風擋、擋板、踏階、警告牌（1230_03 第 10 車後端） ----
 end30=(G,D,z,d,sp)=>{const pl=li8(0xc9c8c3),p2=li8(0xaaa8a2),bl=li8(sp?0x33363a:0x59666d),b2=li8(sp?0x25282b:0x46525a),wh=li8(0xd9dad7),V=(g,x0,x1,y0,y1,a,b,c)=>g.B(Math.min(x0,x1),Math.max(x0,x1),y0,y1,Math.min(z+d*a,z+d*b),Math.max(z+d*a,z+d*b),c);
  for(const e of[-1,1]){V(G,e*.45,e*1.445,.97,3.12,0,.012,pl);V(G,e*.45,e*1.38,3.12,3.32,0,.012,pl);V(G,e*.45,e*1.15,3.32,3.45,0,.012,pl);V(G,e*.6,e*.84,.97,3.12,0,.235,bl);V(G,e*.62,e*.83,.96,3.14,.235,.25,blk);
   for(let i=0;i<4;i++)V(D,e*.83,e*.89,1.0,3.12,.02+i*.055,.052+i*.055,i%2?b2:bl);
   // 排水管：上面漏斗，往下再彎向中間
   D.rod([e*1.27,3.38,z+d*.06],[e*1.27,1.62,z+d*.06],.026,wh);D.rod([e*1.27,1.62,z+d*.06],[e*1.02,1.36,z+d*.06],.026,wh);D.rod([e*1.02,1.36,z+d*.06],[e*1.02,.98,z+d*.06],.026,wh);V(D,e*1.18,e*1.36,3.36,3.43,.01,.1,wh);for(const y of[3.2,2.55,1.95])V(D,e*1.19,e*1.38,y-.02,y+.02,.01,.075,pl);
   // 外側擋板、下角的踏階
   V(G,e*1.36,e*1.4,1.42,2.6,.0,.21,wh);V(G,e*1.2,e*1.4,.94,1.16,.0,.05,pl);for(let i=0;i<4;i++)V(D,e*1.21,e*1.41,.96+i*.052,.982+i*.052,.05,.085,wh);
   V(D,e*.98,e*1.08,2.0,2.08,.012,.02,p2)}
  V(G,-.45,.45,3.1,3.45,0,.012,pl);V(G,-.6,.6,3.1,3.14,0,.235,bl);V(G,-.6,.6,3.1,3.14,.235,.25,blk);V(G,-.84,.84,.95,1.0,0,.25,blk);V(G,-.45,.45,1.09,1.13,0,.25,li8(0x5f6163));for(let i=0;i<4;i++)V(D,-.84,.84,3.12,3.18,.02+i*.055,.052+i*.055,i%2?b2:bl);
  if(sp)for(const e of[-1,1])for(const y of[.98,3.02])V(D,e*.7,e*.84,y,y+.12,.25,.256,li8(0xb79a2c));
  // 高壓警告牌、HITACHI 銘牌：站在車端看都在右手邊
  {const r=d<0?-1:1;V(D,r*1.115,r*1.235,2.715,2.95,.012,.018,li8(0xd9a51d));V(D,r*1.16,r*1.19,2.8,2.92,.018,.02,li8(0xb23322));}},
 // 開門、隔著玻璃看得到的車內大樣（細節只有坐進去才做）
 shell30=n=>car30.sl?.[n]??((car30.sl??={})[n]=(()=>{const G=X8.mk(),F=1.15,ED=cab(n),a=-L30/2+.02,b=ED?5.55:L30/2-.02,off=ED?-.65:0,zr=ED?-LE30/2+.02:a,zf=ED?LE30/2-4.6:b,C=[0xd9dad6,0xc2c3bf,0x4c4e50,n==6?0x3d2f2a:0x7c7f84,0xf6f7f4,n==6?0x4a3a30:0xb9b2a6].map(li8),q=(v,c)=>{G.q(v,c);G.q(v.slice().reverse(),c)};
  q([[-1.33,F,zr],[1.33,F,zr],[1.33,F,zf],[-1.33,F,zf]],C[2]);q([[-1.0,3.25,zr],[1.0,3.25,zr],[1.0,3.25,zf],[-1.0,3.25,zf]],C[1]);
  for(const e of[-1,1]){const v=V30(n,e),z=u=>e>0?(ED?LE30:L30)/2-u:-(ED?LE30:L30)/2+u;q([[e*.62,3.2,zr],[e*.62,3.2,zf],[e*.5,3.21,zf],[e*.5,3.21,zr]],C[4]);q([[e*1.38,2.95,zr],[e*1.38,2.95,zf],[e*.95,3.02,zf],[e*.95,3.02,zr]],C[1]);const D=v.dr.map(z).sort((x,y)=>x-y);let p=zr;for(const d of[...D,99]){const t=Math.min(zf,d-.5);if(t>p){q([[e*1.38,F,p],[e*1.38,F,t],[e*1.38,1.98,t],[e*1.38,1.98,p]],C[0]);q([[e*1.38,2.64,p],[e*1.38,2.64,t],[e*1.38,3.2,t],[e*1.38,3.2,p]],C[0])}p=d+.5}
   for(const {z:y,counts} of X3.plan(n).rows){const x0=1.3-counts[e>0?0:1]*(n==6?.545:.484);G.B(e*x0,e*1.3,F+.32,F+.47,y-.22,y+.22,C[3]);G.B(e*x0,e*1.3,F+.47,F+1.12,y-.32,y-.2,C[3])}}
  for(const z of[zr,zf]){const o=z==zr||!ED;if(o){for(const e of[-1,1])q([[e*.4,F,z],[e*1.33,F,z],[e*1.33,3.25,z],[e*.4,3.25,z]],C[0]);q([[-.4,F+1.95,z],[.4,F+1.95,z],[.4,3.25,z],[-.4,3.25,z]],C[0])}else q([[-1.33,F,z],[1.33,F,z],[1.33,3.25,z],[-1.33,3.25,z]],C[0])}
  // 通道門隔牆
  {const v=V30(n,1),D=v.dr.map(u=>(ED?LE30:L30)/2-u);for(const[d,s]of[[D[0],-1],[D[1],1]]){const z=s<0?X3.plan(n).front:X3.plan(n).rear;for(const e of[-1,1])q([[e*.42,F,z],[e*1.33,F,z],[e*1.33,3.25,z],[e*.42,3.25,z]],C[5]);q([[-.42,F+2,z],[.42,F+2,z],[.42,3.25,z],[-.42,3.25,z]],C[5])}}
  return G.geo()})());
 X3.shell30=shell30;
 // ---- 飾條：三種顏色各一個材質，車身共用 ----
 const SC={r:0xc23b50,g:0x86b3b4,b:0x5a90ad},SM={},stripe=n=>car30.sg?.[n]??((car30.sg??={})[n]=(()=>{const P=[],N=[],I=[],L=cab(n)?LE30:L30,Y=[[1.408,3.27],[1.375,3.33],[1.318,3.38]];for(const e of[1,-1]){const v=V30(n,e),z=u=>e>0?L/2-u:-L/2+u;for(const[a,b]of v.st){const A=z(Math.max(.02,a)),B=z(Math.min(L-.02,b));const k=P.length/3,o=.004,nn=[[.94,.34],[.86,.51],[.72,.69]];for(let i=0;i<3;i++)for(const zz of[A,B]){P.push(e*(Y[i][0]+nn[i][0]*o),Y[i][1]+nn[i][1]*o,zz);N.push(e*nn[i][0],nn[i][1],0)}for(const i of[0,2]){const a=k+i;I.push(...(e>0==A>B?[a,a+1,a+3,a,a+3,a+2]:[a,a+3,a+1,a,a+2,a+3]))}}}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);return g})());
 const smat=c=>SM[c]??=LAMB({color:SC[c]||SC.b});
 // ---- 車下：轉向架、設備箱（位置照維基側面照，兩側各是什麼照 KASHIWA 側面圖和文字說明） ----
 const eq=li8(0x8d9092),eq2=li8(0x7b7e80),eq3=li8(0x9ea1a2),ud=li8(0x3b3a38),fr=li8(0x67645f),fr2=li8(0x7d7a74),tyre=li8(0x4c4742),whc=li8(0x393531),yel=li8(0xc9a227),tank=li8(0xa7a6a1),bat=li8(0x3a3c3e),cop=li8(0x8a6a4a),blu=li8(0x7c8b95),rsp=li8(0x8a3f34),
  disc=(g,x,y,z,r,w,c,c2,s)=>{const n=16;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,P=(t,q,o)=>[x+s*o,y+Math.sin(t)*r*q,z+Math.cos(t)*r*q],Q=v=>s<0?g.q(v,c):g.q(v.slice().reverse(),c),R=v=>s<0?g.q(v,c2):g.q(v.slice().reverse(),c2);Q([P(b,1,0),P(b,1,w),P(a,1,w),P(a,1,0)]);R([P(b,1,w),P(b,.55,w+r*.16),P(a,.55,w+r*.16),P(a,1,w)]);{const q=[P(b,.55,w+r*.16),P(a,.55,w+r*.16),P(a,0,w+r*.2),P(a,0,w+r*.2)];s>0?g.q(q,c2):g.q([q[1],q[0],q[2],q[2]],c2)}}},
  bog30=(G,D,z,mot)=>{G.B(-.86,.86,.52,.66,z-.32,z+.32,fr);for(const e of[-1,1]){for(const s of[-1,1]){const a=z+s*1.075;disc(G,e*.5,.41,a,.41,.135,tyre,whc,e);disc(G,e*.5,.41,a,.44,.03,tyre,tyre,-e);disc(D,e*.64,.41,a,.24,.02,fr,whc,e);
     // 軸箱、軸箱臂、彈簧、垂向減振器
     G.B(e*.8,e*1.06,.28,.54,a-.15,a+.15,fr2);disc(D,e*1.06,.41,a,.11,.05,eq2,fr,e);G.rod([e*.98,.42,a-s*.1],[e*.98,.5,a-s*.52],.07,fr);G.cy(e*.95,a,.095,.54,.74,fr2,9);D.cy(e*1.1,a+s*.12,.032,.42,.82,eq3,7);D.B(e*.84,e*1.0,.74,.79,a-.16,a+.2*s,fr);
     // 動車踏面軔機、拖車碟煞
     if(mot){G.B(e*.52,e*.74,.44,.66,a-s*.56,a-s*.44,fr2);D.B(e*.52,e*.66,.36,.56,a-s*.46,a-s*.42,bat)}}
    if(!mot)for(const s of[-1,1])for(const x of[.18,.36])disc(D,e*x,.41,z+s*1.075,.3,.03,fr2,fr2,e);
    // 構架側梁：兩端高、中間低
    G.B(e*.88,e*1.06,.6,.76,z-1.3,z-.62,fr);G.B(e*.88,e*1.06,.6,.76,z+.62,z+1.3,fr);G.B(e*.86,e*1.08,.48,.64,z-.7,z+.7,fr);
    G.cy(e*.97,z,.25,.66,.93,ud,14);D.cy(e*.97,z,.28,.76,.8,bat,14);
    // 抗蛇行減振器：淺色長筒，前端接轉向架、後端接車體吊座
    G.rod([e*1.2,.6,z-.62],[e*1.2,.6,z+.02],.062,eq3);D.rod([e*1.2,.6,z+.02],[e*1.2,.6,z+.62],.034,fr2);G.B(e*1.08,e*1.27,.52,.97,z+.56,z+.7,fr2);D.B(e*1.06,e*1.26,.52,.68,z-.72,z-.6,fr);
    for(const s of[-1,1])D.rod([e*1.12,.78,z+s*1.25],[e*1.12,.5,z+s*.75],.012,bat)}
   G.cy(0,z,.14,.6,.96,ud,10);if(mot)for(const s of[-1,1])G.B(-.4,.4,.3,.64,z+s*.42-.24,z+s*.42+.24,bat);for(const s of[-1,1])G.rod([-.5,.41,z+s*1.075],[.5,.41,z+s*1.075],.075,fr)},
  // 每種設備：u0～u1 是站在那一側看的位置
  UE={ED1:[['ant',5.95,6.4],['ele',7.62,9.98],['box',10.24,11.86],['brk',12.1,13.3],['cmp',13.75,14.42],['air',15.05],['wat',15.85]],
   ED0:[['wat',5.3],['air',6.15],['cmp',6.8,7.5],['bat',8.05,9.27],['chg',9.55,11.2],['chg',11.56,13.9],['ant',14.6,14.95]],
   EM1:[['box',5.2,6.92],['wat',7.45],['brk',8.47,9.9],['inv',10.24,14.5]],EM0:[['siv',5.1,9.55],['chg',10.05,11.3],['wat',12.39],['bat',12.95,14.66]],
   EP1:[['box',5.1,6.88],['wat',7.42],['sml',7.95,8.62],['brk',9.05,10.4],['dk',10.4,11.15],['mtr',11.6,15.16]],EP0:[['fan',4.95],['clr',5.45,8.25],['cab',8.7,9.7],['dk',9.72,10.75],['sml',11.15,11.8],['wat',12.39],['bat',12.98,14.74]],
   ET1:[['bat',4.75,6.5],['wat',6.95],['cmp',7.45,8.2],['air',8.75],['air',9.4],['chg',9.8,11.94],['ele',12.33,14.73]],ET0:[['ele',5.07,7.47],['chg',7.86,10.1],['air',10.45],['air',11.1],['cmp',11.6,12.4],['wat',12.95],['bat',13.3,15.05]]},
  under30=(G,D,n)=>{const ED=cab(n),ty=TY(n),L=ED?LE30:L30,F=L/2;// 底板、縱梁
   G.B(-1.36,1.36,.9,.97,-F+.05,ED?F-4.7:F-.05,ud);for(const e of[-1,1])G.B(e*1.2,e*1.37,.86,.95,-F+.1,ED?F-4.6:F-.1,ud);if(ED)G.B(-1.2,1.2,.86,.95,F-4.7,F-2.6,ud);
   for(const z of ED?[F-4.18,-F+2.7]:[F-2.75,-F+2.75])bog30(G,D,z,ty=='EM');
   for(const e of[1,-1]){const Z=u=>e>0?F-u:-F+u,X=1.3,bx=(g,a,b,y0,y1,x0,x1,c)=>g.B(e*x0,e*x1,y0,y1,Math.min(Z(a),Z(b)),Math.max(Z(a),Z(b)),c),seam=(u,y0,y1)=>bx(D,u-.006,u+.006,y0,y1,X,X+.006,bat),hk=(u,y)=>bx(D,u-.02,u+.02,y-.05,y+.05,X,X+.02,eq3),wr=(u,y)=>bx(D,u-.045,u+.045,y-.035,y+.035,X+.001,X+.006,yel);
    for(const[k,a,b]of UE[ty+(e>0?1:0)]){const m=(a+(b||a))/2,w=(b||a)-a;
     if(k=='box'||k=='ele'||k=='chg'||k=='cab'||k=='bat'||k=='siv'||k=='inv'||k=='dk'){const y0={box:.3,ele:.36,chg:.33,cab:.42,bat:.32,siv:.36,inv:.36,dk:.42}[k],c=k=='dk'||k=='bat'?bat:eq;bx(G,a,b,y0,.9,.5,k=='dk'?1.1:X-.02,c);if(k!='dk')bx(G,a+(k=='bat'?.02:0),k=='bat'?a+w*.68:b,y0+.02,.86,X-.03,X,eq);bx(D,a-.02,b+.02,.86,.9,.6,X,eq2);
      const N={box:2,ele:2,chg:2,cab:3,siv:4,inv:0,bat:0,dk:0}[k];for(let i=1;i<N;i++)seam(a+w*i/N,y0+.02,.86);for(let i=0;i<N;i++){const p=a+w*(i+.5)/N;hk(p-w/N*.33,.62);hk(p+w/N*.33,.62);if(k!='siv')wr(p,.55)}if(k=='bat'){wr(a+w*.2,.6);wr(a+w*.48,.6)}
      if(k=='siv'){bx(D,a+1.05,a+2.72,.42,.84,X,X+.03,eq3);seam(a+1.88,.42,.86)}
      // 變流器：往外凸的百葉箱三組
      if(k=='inv')for(const[p,q]of[[a+.7,a+1.42],[a+1.5,a+2.22],[a+3.2,a+3.8]]){bx(G,p,q,.42,.82,X-.02,X+.12,eq3);for(const[r,t]of[[.06,.46],[.54,.94]]){const h=q-p;bx(D,p+h*r,p+h*t,.47,.77,X+.12,X+.126,bat);for(let i=0;i<4;i++)bx(D,p+h*r,p+h*t,.5+i*.07,.525+i*.07,X+.126,X+.132,eq2)}}}
     else if(k=='brk'){bx(G,a,b,.46,.8,.7,X,eq3);bx(D,a+.05,b-.05,.8,.86,.75,X-.03,eq2);for(const f of[.12,.36,.64,.88])bx(D,a+w*f-.02,a+w*f+.02,.52,.76,X,X+.025,eq2);bx(D,m-.12,m+.12,.58,.68,X,X+.012,tank);for(const p of[a+.1,b-.1])G.rod([e*1.1,.8,Z(p)],[e*1.1,.92,Z(p)],.03,fr)}
     else if(k=='wat')disc(G,e*.72,.58,Z(a),.31,.42,tank,tank,e),D.rod([e*1.2,.82,Z(a-.1)],[e*1.2,.95,Z(a-.1)],.025,yel),D.rod([e*1.21,.62,Z(a+.02)],[e*1.21,.3,Z(a+.1)],.014,fr);
     else if(k=='air')disc(G,e*.6,.6,Z(a),.24,.5,fr2,fr2,e),D.rod([e*1.15,.45,Z(a)],[e*1.15,.32,Z(a)],.02,cop);
     else if(k=='cmp'){for(const p of[a,b]){G.rod([e*1.25,.3,Z(p)],[e*1.25,.92,Z(p)],.022,eq3)}for(const y of[.32,.62])D.rod([e*1.25,y,Z(a)],[e*1.25,y,Z(b)],.018,eq3);bx(G,a+.08,b-.08,.36,.7,.7,1.15,eq2);D.cy(e*1.0,Z(m),.13,.7,.86,fr2,10)}
     else if(k=='ant'){for(const p of[a,b])G.rod([e*1.22,.4,Z(p)],[e*1.22,.92,Z(p)],.022,fr2);for(const y of[.4,.64])D.rod([e*1.22,y,Z(a)],[e*1.22,y,Z(b)],.02,fr2)}
     else if(k=='sml'){bx(G,a,a+w*.5,.52,.88,.7,1.18,fr2);disc(G,e*.8,.68,Z(b-.17),.16,.32,eq2,eq2,e)}
     // 主變壓器：一側是油管和泵、另一側是冷油器和風扇
     else if(k=='mtr'){bx(G,a+.8,b,.3,.9,.4,1.0,ud);G.rod([e*1.1,.62,Z(a)],[e*1.1,.55,Z(a+.75)],.11,eq2);G.rod([e*1.15,.55,Z(a+.75)],[e*1.15,.55,Z(a+1.55)],.075,cop);disc(G,e*.95,.56,Z(a+1.75),.2,.24,eq2,eq2,e);G.rod([e*1.12,.6,Z(a+1.85)],[e*1.12,.6,Z(a+2.6)],.1,eq2);disc(D,e*.95,.52,Z(a+2.4),.17,.24,eq3,eq2,e);for(let i=0;i<4;i++)D.rod([e*1.02,.88,Z(a+.9+i*.35)],[e*1.08,.62,Z(a+1.1+i*.33)],.02,eq3);bx(G,b-.66,b,.34,.88,.7,1.2,bat);for(let i=0;i<3;i++)bx(D,b-.66+i*.32,b-.63+i*.32,.33,.89,1.2,1.22,eq3)}
     else if(k=='fan'){bx(G,a-.3,a+.3,.3,.9,.4,1.0,ud);disc(G,e*1.0,.6,Z(a),.27,.1,fr2,rsp,e);disc(D,e*1.1,.6,Z(a),.09,.05,rsp,rsp,e)}
     else if(k=='clr'){bx(G,a,a+1.55,.36,.84,.5,1.2,blu);for(let i=0;i<9;i++)bx(D,a+.1+i*.16,a+.13+i*.16,.38,.82,1.2,1.24,eq);bx(G,a+1.6,a+2.0,.4,.86,.6,1.24,blu);bx(G,a+2.2,a+2.62,.34,.84,.6,1.28,eq);for(let i=0;i<3;i++)bx(D,a+2.27,a+2.55,.6+i*.06,.62+i*.06,1.28,1.29,bat);G.rod([e*1.1,.72,Z(a-.3)],[e*1.1,.6,Z(a)],.05,eq3)}}
    // 廢水箱（廁所那一端）、車鉤旁的踏階
    const T=ED?[L-.45]:e>0?[.46]:[L-.46],uT=ED?(e>0?20.65:.45):T[0];disc(G,e*.55,.5,Z(uT),.3,.42,tank,tank,e);for(const s of[-1,1])D.rod([e*.92,.78,Z(uT+s*.24)],[e*.92,.93,Z(uT+s*.24)],.03,eq3);bx(D,uT-.3,uT+.3,.8,.86,.7,1.0,eq3);
    if(!ED){const u=e>0?L-.75:.75;for(const s of[-1,1])D.rod([e*1.2,.92,Z(u+s*.16)],[e*1.2,.42,Z(u+s*.16)],.018,eq3);for(const y of[.42,.66])D.rod([e*1.2,y,Z(u-.16)],[e*1.2,y,Z(u+.16)],.018,eq3)}
    else for(const u of[4.45]){for(const s of[-1,1])G.rod([e*1.24,.84,Z(u+s*.26)],[e*1.24,.42,Z(u+s*.26)],.02,fr2);for(const y of[.42,.64])G.rod([e*1.24,y,Z(u-.26)],[e*1.24,y,Z(u+.26)],.02,fr2)}}
   // 半永久連結桿、跨接電纜（每節畫自己那一半）
   for(const[z,d]of ED?[[-F,-1]]:[[-F,-1],[F,1]]){G.rod([0,.76,z-d*1.1],[0,.76,z+d*.25],.09,bat);G.B(-.24,.24,.62,.92,z-d*1.1,z-d*.85,fr);for(const e of[-1,1])for(const[x,dy]of[[.95,.5],[1.05,.44],[1.14,.38]]){let p=[e*x,.93,z-d*.12];for(let i=1;i<=5;i++){const t=i/5,q=[e*x,.93-dy*Math.sin(t*1.571),z-d*.12+d*.37*t];(i%2?G:D).rod(p,q,.017,ud);p=q}}}};
 X3.under=under30;
 // ---- 車頭立體件：雨刷、下面的裙板和橫板、車底踏階 ----
 X3.front=(G,D,zF)=>{const Z=z=>zF+z,F=(x,y,o)=>{const p=X3.fp(x,y,o);return[p[0],p[1],Z(p[2])]},F_=(x,y,o)=>{const k=X3.kx(x,y),a=X3.at(k,y),e=.02,b=X3.at(k,y+e),c=X3.at(Math.min(24,k+.4),y),u=[b[0]-a[0],e,b[1]-a[1]],w=[c[0]-a[0],0,c[1]-a[1]];let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)*(n[2]<0?-1:1)||1;n=n.map(v=>v/l);const s=x<0?-1:1;return[s*(a[0]+n[0]*o),y+n[1]*o,Z(a[1]+n[2]*o)]},K=li8(0x101214),K2=li8(0x24272b),sk=li8(0x474b51),s2=li8(0x3a3d42),
   ln=(g,P,o,r,c)=>{for(let i=0;i<P.length-1;i++)g.rod(F(P[i][0],P[i][1],o[i]),F(P[i+1][0],P[i+1][1],o[i+1]),r,c)};
  // 雨刷：兩支平行臂從中間下方往左上（面向車看是右上），刮片幾乎直立
  for(const[a,m,b]of[[[-.06,2.19],[.6,2.4],[.665,2.68]],[[.06,2.18],[.655,2.46],[.762,2.67]]]){const L=[];for(let i=0;i<=4;i++)L.push([a[0]+(m[0]-a[0])*i/4,a[1]+(m[1]-a[1])*i/4+.02*Math.sin(i*.785)]);ln(G,[...L,b],[.03,.07,.085,.085,.08,.055],.0095,K)}
  ln(D,[[.665,2.68],[.762,2.67]],[.055,.055],.01,K);ln(D,[[.6,2.4],[.655,2.46]],[.08,.08],.009,K);ln(D,[[.665,2.68],[.672,2.76]],[.055,.045],.009,K);
  ln(G,[[.705,2.925],[.66,2.72],[.62,2.5],[.578,2.315]],[.025,.05,.05,.022],.0095,K);ln(D,[[.735,2.9],[.69,2.71],[.64,2.5],[.6,2.33]],[.015,.018,.018,.015],.006,K2);
  for(const[x,y]of[[-.06,2.19],[.06,2.18]]){const p=F(x,y,0),q=F(x,y,.06);G.rod(p,q,.03,K);D.rod(F(x-.05,y-.01,.012),F(x+.05,y-.01,.012),.022,K)}
  // 裙板：貼著車頭下緣往後包，下面一條橫板（1230_01、1230_06）
  {const n=mob?10:18,T=[],m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];for(let i=-n;i<=n;i++){const u=i/n*.985,p=X3.pos(u,.3),s=Math.sign(u)||1,z=p[2],w=Math.min(1,Math.max(0,(z-1.25)/.3));if(z<1.2)continue;T.push([[p[0]*.985,p[1]+.03,Z(z-.012)],[p[0]*(.9-.08*(1-w)),.2,Z(Math.min(z-.05,2.9))]])}for(let i=0;i<T.length-1;i++){const a=T[i],b=T[i+1];for(const v of[[a[0],a[1],b[1],b[0]]]){G.q(v,sk);G.q(v.slice().reverse(),sk)}}
   G.B(-.96,.96,.14,.27,Z(1.62),Z(2.05),s2);G.B(-.62,.62,.27,.31,Z(1.55),Z(2.45),s2);for(const e of[-1,1]){D.B(e*.955,e*.97,.12,.3,Z(1.6),Z(2.07),sk);/* 三角凹孔 */const y=.33;const A=[e*.62,.25,Z(2.42)],B=[e*.94,.25,Z(1.95)],C=[e*.93,.42,Z(2.02)];}
   for(const e of[-1,1])G.rod([e*.85,.25,Z(1.62)],[e*1.0,.8,Z(.95)],.05,s2)}};
 X3.fp=(x,y,o)=>{const k=X3.kx(x,y),a=X3.at(k,y),e=.02,b=X3.at(k,y+e),c=X3.at(Math.min(24,k+.4),y),u=[b[0]-a[0],e,b[1]-a[1]],w=[c[0]-a[0],0,c[1]-a[1]];let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)*(n[2]<0?-1:1)||1;n=n.map(v=>v/l);const s=x<0?-1:1;return[s*(a[0]+n[0]*o),y+n[1]*o,a[1]+n[2]*o]};const LZ3=[];
 // 只有三節帶弓車需要第二組頂點。每列車用自己的權重，不修改共用幾何。
 const bodyGeo=b=>{
  const g=b.geo();if(!b.moving)return g;
  const [lo,hi,F]=b.moving,p=new Float32Array(b.P);
  for(let k=lo;k<hi;k+=3){
   const y=p[k+1],u=F-p[k+2];
   if(y>4.64){p[k+1]-=.72;continue}
   if(u<2.4){p[k+1]-=.36;p[k+2]+=.095}
  }
  g.morphAttributes.position=[new THREE.BufferAttribute(p,3)];
  return g;
 };
 // ---- 組一節車 ----
 const cache={},TXS={},SHM=new THREE.MeshBasicMaterial({vertexColors:true}),tkey=(n,e)=>JSON.stringify(V30(n,e))+cab(n);
 var car30=(n,col='b')=>{if(paintingTile)paintingTile.has3=1;else X3.keep=1;if(cache[n]){const c=cache[n].clone();c.children.find(m=>m.name=='st').material=smat(col);return c}UMAT??=LAMB({vertexColors:true});const ED=cab(n),L=ED?LE30:L30,Lb=Lb_(n),bz=ED?-LN30/2:0,zF=bz+Lb/2,La=-L/2,g=new THREE.Group,sh=m=>{m.castShadow=true;g.add(m);return m},M=e=>TXS[tkey(n,e)]??=(()=>{const m=SLAM(side30(n,e));m.alphaTest=.05;m.transparent=true;return m})();
  const tb=new THREE.Mesh((car30.t??={})[Lb]??=(()=>{const g=tubeGeo(Lb,'emu3000'),I=[...g.index.array],N=g.attributes.normal,G=g.groups.map(v=>({...v})),O=[];g.clearGroups();for(const v of G){const a=O.length;for(let i=v.start;i<v.start+v.count;i+=3)if(Math.abs(N.getZ(I[i]))<.9)O.push(I[i],I[i+1],I[i+2]);g.addGroup(a,O.length-a,v.materialIndex)}g.setIndex(O);return g})(),[M(1),car30.rf??=LAMB({color:0x8b8884}),M(-1)]);tb.position.z=bz;tb.renderOrder=-5;sh(tb);
  const G=X8.mk(),D=X8.mk();if(ED){const[ng,nt]=noseGeo(NOSE.emu3000),m=new THREE.Mesh(ng,car30.nm??=new THREE.MeshPhongMaterial({map:nt,specular:0x2c2e30,shininess:42}));m.position.z=zF;sh(m);const d=new THREE.Mesh(car30.dg??=dome30(),car30.dm??=new THREE.MeshPhongMaterial({color:0x4a4c52,specular:0x2c2e30,shininess:42}));d.position.z=zF;sh(d);X3.front?.(G,D,zF)}
  for(const e of[1,-1]){const k=e+'|'+ED+JSON.stringify(V30(n,e).dr),q=(car30.lg??={})[k]??=leaf30(n,e),m=new THREE.Mesh(q.g,car30.lm??=(()=>{const m=SLAM(leafT());m.transparent=true;m.alphaTest=.05;m.polygonOffset=true;m.polygonOffsetFactor=2;m.polygonOffsetUnits=2;return m})());m.name='dr';m.renderOrder=-6;m.userData={e,s:q.s};g.add(m)}
  {const m=new THREE.Mesh(shell30(n),SHM);m.name='sh';g.add(m)}{const m=new THREE.Mesh(stripe(n),smat(col));m.name='st';g.add(m)}
  X3.under?.(G,D,n);roof30(G,D,n,zF,La);door30(G,D,n);end30(G,D,La,-1,n==11);if(!ED)end30(G,D,L/2,1,n==7||n==10);
  sh(new THREE.Mesh(bodyGeo(G),UMAT));{const m=new THREE.Mesh(bodyGeo(D),UMAT);m.name='near';m.visible=false;g.add(m)}g.userData={L,key:'emu3000'+col,t3:n};cache[n]=g;return g.clone()};
 X3.car30=car30;X3.cache=cache;X3.free=()=>{for(const k in TXS){const i=WLM.indexOf(TXS[k]);if(i>=0)WLM.splice(i,1);TXS[k].map?.dispose();TXS[k].emissiveMap?.dispose();TXS[k].dispose();delete TXS[k]}for(const k in cache){cache[k].traverse(o=>{if(o.isMesh)o.geometry.dispose()});delete cache[k]}const d=NOSE.emu3000;if(d.cache){d.cache[1]?.dispose();d.cache[0]?.dispose();d.cache=null}if(car30.nm){car30.nm.dispose();car30.nm=null}};
 const is3=k=>/^emu3000/.test(k),cl=k=>k[7]||'b';
 {const c0=carOf;carOf=function(k,h,p,...r){if(!is3(k))return c0(k,h,p,...r);const c=car30(h?12:p?3:4,cl(k));c.userData={...c.userData,key:k};return c}}
 // 逆行（往南、往臺東方向的奇數車次）第 1 車在前，順行第 12 車在前
 let DR3='S';{const t0=trainOf;trainOf=function(type,opt={}){if(!is3(type))return t0(type,opt);const n=opt.n||12,L=[];let d=0;for(let i=0;i<n;i++){const S=DR3=='S',q=i<n-1?i:11,t=S?q+1:12-q,c=car30(t,cl(type)),l=cab(t)?LE30:L30;c.userData={key:type,t3:t,L:l,d:d+l/2,flip:S?t>8:t<9};d+=l+.5;L.push(c)}return{cars:L,len:d-.5,type}}}
 {const t0=train;train=function(slot,key,opt){if(!is3(key))return t0(slot,key,opt);const k=slot=='on'||slot=='on2'?(st.k=='S'?'N':'S'):st.k,o=TR_.get(slot);if(o&&o.key==key&&o.k9!=k){releaseTrain(o);TR_.delete(slot)}DR3=k;const r=t0(slot,key,opt);r.k9=k;if(!r.l3)l30init(r,slot);return r}}
 // ---- 側面顯示器、車號、車廂號、開關門、燈 ----
 // 顯示器 192×48 點，跟 EMU900 同規格；版面、字模照兩張試運轉近照（中、英文頁）和一張回送照逐點數的：
 // 上排 24 列：白底 71 點寬（一般車「對號座」、第 3、7 車「多功能」、第 6 車「商務艙」）＋紅底車種和車次；下排黑底白字「經 ○線 往 ○○」。
 // 字點照 4K 近照逐點抄，只有「自」「強」兩字是照筆畫推的。試運轉、專列也抄好了，給 l3.kd＝'test'／'vip' 就會顯示
 const PX=X9.PX,AW=768,AH=576,KD3={test:['試運轉','Test','Run'],vip:['專列','VIP','Only']},WC='#fff3ea',RD='#e0201d',G30={},gl3=(k,c)=>G30[k+c]??=(()=>{const D3=window.R3D30||{},q=k=='z'?(window.R3D9||{}).z24:D3[k],g=q&&q[c]||k=='z'&&(D3.z||{})[c];if(!g)return null;const[w,h,s]=g,d=atob(s),n=w+7>>3,P=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d.charCodeAt(y*n+(x>>3))>>(7-x%8)&1)P.push([x,y]);return P})(),
  pt3=(b,g,x,y,c)=>{if(g)for(const[i,j]of g)b(x+i,y+j,1,1,c)},et3=(b,k,s,x,y,c)=>{for(const h of ''+s){pt3(b,gl3(k,h),x,y,c);x+=8}},   // k＝n 小字 5×10、w 7×11；x、y 是第一個字母左上角的點
  pg30=(I,en,mul)=>X9.dots(192,48,(p,b)=>{b(0,0,71,24,WC);b(71,0,121,24,RD);const no=''+(I.no||'');const K='#14100e',kd=KD3[I.kd]||['新自強','Tze','Chiang'];if(!en)[...['對號座','多功能','商務艙'][mul]].forEach((c,i)=>pt3(b,gl3('q',c),12+16*i,4,K));else if(mul==1){et3(b,'n','MULTI',16,1,K);et3(b,'n','FUNCTION',4,13,K)}else et3(b,'w',mul?'BUSINESS':'RESERVED',4,6,K);
   if(no){if(en)for(const i of[1,2])et3(b,'n',kd[i],107-4*kd[i].length,i*12-11,WC);else if(gl3('q',kd[0]))pt3(b,gl3('q',kd[0]),105-8*kd[0].length,4,WC);else[...kd[0]].forEach((c,i)=>pt3(b,gl3('q',c),105-8*kd[0].length+16*i,4,WC))}
   if(no)no.length<5?[...no].forEach((c,i)=>pt3(b,gl3('b',c),165-6*no.length+12*i,1,WC)):et3(b,'w',no,166-4*no.length,6,WC);
   const via=I.via=='經山線'?['山','Mountain']:I.via=='經海線'?['海','Coast']:I.sl?['南迴','SouthLink']:0;
   if(en){if(I.en){const n=I.en;et3(b,'n','To',9,37,WC);if(n.length<=6)[...n].forEach((c,i)=>pt3(b,gl3('r',c),60-6*n.length+12*i,25,WC));else if(n.length<=9)et3(b,'w',n,60-4*n.length,29,WC);else{const j=n.lastIndexOf('-',8)>1?n.lastIndexOf('-',8)+1:8,h=n[j-1]=='-'||n[j]==' '?'':'-',A=n.slice(0,j)+h,B=n.slice(j).trim();et3(b,'n',A,25,25,WC);et3(b,'n',B,25,37,WC)}}if(via){et3(b,'n','via',97,37,WC);et3(b,'n',via[1],157-4*via[1].length,25,WC);et3(b,'n','Line',141,37,WC)}}
   else{if(via){pt3(b,gl3('q','經'),8,32,WC);[...via[0]+'線'].forEach((c,i,a)=>pt3(b,gl3('z',c),59-12*a.length+24*i,24,WC))}if(I.to){pt3(b,gl3('q','往'),104,32,WC);const t=[...I.to.replace(/臺/g,'台')],w=Math.min(24,72/t.length|0);t.forEach((c,i)=>{const g=gl3('z',c),x=Math.round(155-w*t.length/2+w*i);g?pt3(b,g,x,24,WC):p(c,x+w/2,36,22,WC,600,w)})}}});
 const lab30=(r,set)=>{if(r.b3===set)return;r.b3=set;const x=r.n3.image.getContext('2d'),T=(s,a,b,f,c,al='left',ls='0px')=>{x.font=f;x.fillStyle=c;x.textAlign=al;try{x.letterSpacing=ls}catch(e){}x.fillText(s,a,b)};x.clearRect(0,0,1024,1024);x.textBaseline='alphabetic';const F='"Noto Sans TC","Noto Sans CJK TC",Arial,sans-serif',xx=(''+set).slice(-2);
   for(let n=1;n<=12;n++){const X=(n-1)%4*256,Y=(n-1>>2)*64;T(PFX(n),X+22,Y+52,'600 29px '+F,'#4d5256','left','3px');T('3'+xx+SEQ[n],X+110,Y+52,'600 49px '+F,'#43484c','left','5px');
    // 車廂號、座號：52 人座前門 1-28、後門 29-52；1、12 車後門 21-40、3、6 車 1-20／21-40；7 車 1-12／13-28。每車都有照片或 4K 影片
    for(const f of[0,1]){const a=(n-1)*84+f*0,b=200+f*130;T(''+n,a+42,b+44,'400 58px '+F,'#171b1c','center');T('座號',a+43,b+80,'500 14px '+F,'#1f2426','center','2px');const no=[2,4,5,8,9,10,11].includes(n)?['1-28','29-52']:n===7?['1-12','13-28']:['1-20','21-40'];T(no[f],a+42,b+101,'500 19px '+F,'#1f2426','center')}}
   for(const [k,X] of [[0,0],[1,100]]){x.save();x.translate(X,660);x.fillStyle=x.strokeStyle='#171b1c';x.lineCap=x.lineJoin='round';
    const L=(w,...v)=>{x.lineWidth=w;x.beginPath();v.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.stroke()},O=(a,b,r)=>{x.beginPath();x.arc(a,b,r,0,7);x.fill()};
    if(!k){O(40,11,6.5);L(8,[40,20],[40,49],[63,49]);L(6.5,[40,40],[55,40]);L(7,[63,49],[73,76],[83,72]);x.lineWidth=6.5;x.beginPath();x.arc(39,65,23,.12,4.35);x.stroke()}
    else{O(46,16,11.5);x.beginPath();x.moveTo(36,35);x.lineTo(58,35);x.quadraticCurveTo(69,36,73,50);x.lineTo(79,71);x.quadraticCurveTo(80,79,71,83);x.lineTo(51,93);x.lineTo(43,93);x.lineTo(24,83);x.quadraticCurveTo(16,79,18,70);x.lineTo(22,48);x.quadraticCurveTo(26,36,36,35);x.fill();x.fillStyle='#d8dadb';O(62,64,9.5);x.beginPath();x.moveTo(40,50);x.lineTo(46,53);x.lineTo(49,67);x.lineTo(57,76);x.lineTo(50,82);x.lineTo(49,95);x.lineTo(46,95);x.lineTo(45,82);x.lineTo(31,71);x.lineTo(42,70);x.closePath();x.fill()}
    x.restore()}
   // 車頭車號：白字
   for(const i of[0,1])T('ED3'+xx+(i+1),i*300+8,520,'700 50px Arial','#eef0ef','left','3px');
   // HITACHI 橢圓銘牌（右下、年份小字看不清楚，只留淡線）
   {x.save();x.translate(700,505);x.fillStyle='#b9bcba';x.beginPath();x.ellipse(0,0,66,27,0,0,7);x.fill();x.strokeStyle='#54585a';x.lineWidth=3;x.beginPath();x.ellipse(0,0,61,23,0,0,7);x.stroke();T('HITACHI',0,5,'700 24px Arial','#3c4042','center','1px');x.fillStyle='rgba(60,64,66,.4)';x.fillRect(-18,12,36,2);x.restore()}
   // 騰雲座艙標記：第 6 車左側兩個門旁（形狀照公開標誌自己畫）
   {x.save();x.translate(800,470);x.scale(.2,.2);const P=(c,...v)=>{x.fillStyle=c;x.beginPath();v.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath();x.fill()};x.translate(-220,-40);P('#5a5d60',[264,48],[644,48],[601,262],[765,262],[721,476],[366,476],[410,262],[220,262]);P('#a9acac',[423,48],[581,48],[485,262],[328,262]);x.fillStyle='#a9acac';x.beginPath();x.moveTo(410,262);x.lineTo(623,262);x.quadraticCurveTo(668,370,623,476);x.lineTo(366,476);x.closePath();x.fill();x.fillStyle='#5a5d60';x.beginPath();x.ellipse(486,371,32,41,0,0,7);x.fill();x.restore();T('騰雲座艙',857,592,'900 24px '+F,'#5a5d60','center')}
   r.n3.needsUpdate=true};
 // 同一顯示位置換車時重用兩個材質，號碼和車次畫布仍各列獨立回收。
 const labelMaterials=new Map;
 let SLM3;const l30init=(r,slot)=>{r.l3=[];const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};r.a3=mk(AW,AH);r.n3=mk(1024,1024);if(!labelMaterials.has(slot))labelMaterials.set(slot,[
   new THREE.MeshBasicMaterial({toneMapped:false}),
   LAMB({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
  ]);
  const [LM,NM]=r.m30=labelMaterials.get(slot);
  LM.map=r.a3;NM.map=r.n3;
  r.cars.forEach(c=>{const n=c.userData.t3,ED=cab(n),L=ED?LE30:L30,g=(car30.dg3??={})[n]??=(()=>{const A=[],N=[];
     for(const e of[1,-1]){const v=V30(n,e),Z=u=>e>0?L/2-u:-L/2+u,Q=(u,y,w,h,o=.005)=>{const X=q=>{const S=SECT.emu3000;let x=1.455;for(let i=3;i<5;i++)if(q>S[i][1])x=S[i][0]+(S[i+1][0]-S[i][0])*(q-S[i][1])/(S[i+1][1]-S[i][1]);return e*(x+o)};return[[X(y-h/2),y-h/2,Z(u-w/2)],[X(y-h/2),y-h/2,Z(u+w/2)],[X(y+h/2),y+h/2,Z(u+w/2)],[X(y+h/2),y+h/2,Z(u-w/2)]]};
      for(const u of v.ds)A.push([Q(u,3.045,.757,.19),[0,(n==7||n==3?192:n==6?384:0)+1,768,189]]);
      N.push([Q(v.lamp,1.312,.69,.172),[(n-1)%4*256,(n-1>>2)*64,256,64]]);
      v.lab.forEach((u,i)=>{const fr=(i==0)==(e>0)?0:1;N.push([Q(u,2.895,.21,.3),[(n-1)*84,200+fr*130,84,120]]);if(!fr&&(n==3||n==7)){N.push([Q(u,2.694,.108,.108),[0,660,96,96]]);if(n==7)N.push([Q(u,2.545,.1,.1),[100,660,96,96]])}});
      if(n==6&&e>0)for(const u of[1.81,17.92])N.push([Q(u,2.87,.26,.29),[797,466,120,134]])}
     {const q=(z,d)=>{const r=d<0?-1:1,a=r*1.31,X=[a-.13*r*-1,a];const l=a+(d<0?.13:-.13),h=a-(d<0?.13:-.13),y=1.4,Zz=z+d*.02;N.push([[[l,y-.055,Zz],[h,y-.055,Zz],[h,y+.055,Zz],[l,y+.055,Zz]],[632,476,136,58]])};q(-L/2,-1);if(!ED)q(L/2,1)}
     if(ED){const zF=LE30/2-LN30,f=(x,y,o)=>{const p=X3.fp(x,y,o);return[p[0],p[1],p[2]+zF]},m=5,x0=-.745,w=.49;for(let j=0;j<m;j++){const a=x0+w*j/m,b=x0+w*(j+1)/m,y=[3.008,3.086];N.push([[f(a,y[0],.012),f(b,y[0],.012),f(b,y[1],.012),f(a,y[1],.012)],[(n==1?0:300)+220*j/m,476,220/m,52]])}}
     return[uv8(A,AW,AH),uv8(N,1024,1024)]})();
   const m=new THREE.Mesh(g[0],LM);c.add(m);r.l3.push(m);c.add(new THREE.Mesh(g[1],NM));
   // 側燈：開門那側亮紅（推：照 EMU900；實車看過亮綠燈的照片，意思未確認）
   SLM3??=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,90,60,1)');g.addColorStop(.16,'rgba(255,30,20,.65)');g.addColorStop(1,'rgba(255,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending})})();
   const o=c.sl3={};for(const e of[1,-1]){const v=V30(n,e),z=e>0?L/2-v.lamp:-L/2+v.lamp,X=e*1.462,y=v.two?3.015:2.975,h=.15;const q=o[e]=new THREE.Mesh((car30.sq??={})[n+','+e]??=quads8([[[X,y-h,z+e*h],[X,y-h,z-e*h],[X,y+h,z-e*h],[X,y+h,z+e*h]]]),SLM3);q.visible=false;c.add(q)}});
  lab30(r,{r:306,g:327,b:343}[cl(r.key)])};
 // 單扇拉門：本車由門聲事件同步，會車保留原動畫秒數（實車秒數未確認）。
 const door30t=(c,on,dt,sync)=>{const q0=performance.now(),jump=!(q0-(c.dAt??0)<700);c.dAt=q0;const d=c.d3??={1:0,[-1]:0},L=c.l3d??=c.children.filter(m=>m.name=='dr');for(const e of[1,-1]){const t=on(e)?1:0;if(sync!=null)d[e]=t*sync;else if(jump)d[e]=t;else if(d[e]!=t)d[e]=t?Math.min(1,d[e]+dt/2.4):Math.max(0,d[e]-dt/2.6)}for(const m of L){const t=d[m.userData.e];m.position.z=m.userData.s*.957*t*t*(3-2*t);
   if(c===X3.active?.parent)for(const d of X3.active.userData.doors)if(d.e===m.userData.e)d.p.position.z=m.position.z}};let lt3=0;
 X3.door30t=door30t;X3.lab30=lab30;X3.pg30=pg30;
 const PG3=new Map;X3.led30=o=>{const now=performance.now()/1000,pg=Math.floor(now/6)%2,dt=Math.max(0,Math.min(.2,now-lt3));lt3=now;for(const[slot,f]of[['me',o.self],['on',o.onc],['on2',o.onc2],['ov',o.ovt],['wt',o.wt]]){const r=TR_.get(slot);if(!r||!r.l3)continue;const I=f&&f.l3||{},tk=[I.no,I.via,I.to,I.kd,pg].join('/');if(I.set)lab30(r,I.set);
   for(const c of r.cars){const nr=c.nr8??=c.children.find(m=>m.name=='near');if(nr){const a=c.position,b=cam.position,R=mob?38:80;nr.visible=(a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2<R*R}const on=e=>!!I.dr&&(c.userData.flip?-e:e)==I.dr;for(const e of[1,-1])c.sl3[e].visible=on(e);door30t(c,on,dt,I.open);
    if(slot==='me'&&PN(c.userData.t3))for(const m of c.children)if(m.morphTargetInfluences?.length)m.morphTargetInfluences[0]=I.lower||0;
   }
   if(r.p3===tk)continue;r.p3=tk;const x=r.a3.image.getContext('2d');for(const m of[0,1,2]){const k=tk+'/'+m;let p=PG3.get(k);if(!p){if(PG3.size>40)PG3.clear();PG3.set(k,p=pg30(I,pg,m))}x.drawImage(p,0,m*192)}r.a3.needsUpdate=true}};
 {const g9=glowT;glowT=function(o){g9(o);X3.led30(o)}}
 // ---- 燈：上面兩顆黃光（近燈）、兩側大圓燈亮白（遠燈再加）、小圓燈是尾燈；各自獨立（1230_04 全亮、1230_10 和 _11 只亮上面） ----
 HB8.emu3000={lo:[.155,3.402],hi:[[.766,2.0]],w:1};HLP.emu3000=[.155,3.402];TL8.emu3000=[.647,1.843];
 {const l0=lamp9;lamp9=function(r,gl,f,b){l0(r,gl,f,b);if(!is3(f.userData.key||''))return;r.hl.forEach(yl8);const z0=f.userData.L/2-LN30;for(const m of[...r.hl,...r.hi]){const[x,y]=[m.position.x,m.position.y];m.userData.p0=[x,y,z0+X3.at(X3.kx(x,y),y)[1]+.03]}
   r.lz=[0,1].map(n=>{const P=[],U=[],I=[],R=n?[[1,.52,1.02,1.72,2.2],[-1,-.52,-1.02,1.72,2.2]]:[[1,-.365,.365,3.24,3.59]];for(const[s,xa,xb,ya,yb]of R){const b=P.length/3,nx=6,ny=5;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=xa+(xb-xa)*i/nx,y=ya+(yb-ya)*j/ny,p=X3.fp(x,y,.009);P.push(p[0],p[1],z0+p[2]);U.push(i/nx,j/ny)}for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=b+j*(nx+1)+i,q=[a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1];I.push(...(s>0?q:[q[0],q[2],q[1],q[3],q[5],q[4]]))}}
    const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
    const m=new THREE.Mesh(g,LZ3[n]??=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,map:ctex(256,n?246:123,(c,w,h)=>{const[,xa,xb,ya,yb]=R[0],F=(x,y)=>[(x-xa)/(xb-xa)*w,h-(y-ya)/(yb-ya)*h],poly=L=>{c.beginPath();L.forEach((p,i)=>i?c.lineTo(...F(...p)):c.moveTo(...F(...p)));c.closePath()};poly(n?X3.FR.lin:X3.FR.box);c.save();c.clip();const s=w/(xb-xa);
      if(n){c.fillStyle='rgba(226,236,246,.42)';c.fillRect(0,0,w,h);const[a,b]=F(.766,2),q=c.createRadialGradient(a,b,0,a,b,.24*s);for(const[p,k]of[[0,'#fff'],[.33,'#fff'],[.42,'rgba(244,250,255,.85)'],[1,'rgba(220,234,250,.0)']])q.addColorStop(p,k);c.fillStyle=q;c.fillRect(0,0,w,h)}
      else{c.fillStyle='rgba(214,152,60,.55)';c.fillRect(0,0,w,h);for(const e of[-1,1]){const[a,b]=F(e*.155,3.402),q=c.createRadialGradient(a,b,0,a,b,.2*s);for(const[p,k]of[[0,'#fffbe2'],[.36,'#ffeaa6'],[.47,'rgba(255,196,92,.9)'],[1,'rgba(230,150,50,0)']])q.addColorStop(p,k);c.fillStyle=q;c.fillRect(0,0,w,h)}}c.restore()})}));m.material.keep=1;m.visible=false;m.renderOrder=2;f.add(m);return m})}}
}
