import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.dirname(_o.path.abspath(__file__))))
import re,os,base64,glob,json,subprocess
os.chdir((R3D+'/L/app'))
L=open((R3D+'/app/app.js')).read().split('\n');g=lambda a,b:'\n'.join(L[a-1:b])
def find(p,s=0):return next(i for i in range(s,len(L)) if L[i].startswith(p))+1
A=g(1,find('// ============= 建場景')-1)
def r(t,x,y,n=None):
    assert x in t,x[:70];return t.replace(x,y)
A=r(A,"G=JSON.parse($('geo').textContent),TX=window.TEX","TX=window.TEX");A=r(A,"(58,1,.4,7000)","(58,1,.4,26000)")
A=r(A,"new THREE.HemisphereLight(","hemi=new THREE.HemisphereLight(");A=r(A,"scene.add(sun,sun.target,hemi=","let hemi;scene.add(sun,sun.target,hemi=")
A=A.replace("const L=(o)=>new THREE.MeshLambertMaterial({vertexColors:true,...o})","const L=(o)=>new THREE.MeshLambertMaterial({vertexColors:true,color:0xffffff,...o})")
A=r(A,"earth:anti(","rice:anti(L({map:T.rice,...po(1.2)}),.3),crop:anti(L({map:T.crop,...po(1.2)}),.3),paddy:new THREE.MeshStandardMaterial({color:0x4b5648,metalness:0,roughness:.18,...po(1.2)}),earth:anti(")
A=r(A,"const eraObj={now:[],old:[]};","");A=r(A,"for(const k in eraObj)eraObj[k].forEach(o=>o.visible=k==e);","for(const t of TILES.values())if(t.state=='on')for(const k in t.era)t.era[k].forEach(o=>o.visible=k==e);")
A=r(A,"['earth','ground',","['rice','crop','paddy','earth','ground',")
A=re.sub(r"const c=m=='ground'\?m:.*?;let b=","const c=m+'|'+Math.floor((z+9000)/(m=='ground'?1800:820))+'|'+Math.floor((x+9000)/(m=='ground'?1800:820))+'|'+ERA;let b=",A)
fn=lambda n,e=None:g(find(n),(find(e)-1) if e else find(n))
tr=g(find('function track('),find("step('鋪鐵軌'")-1);tr=r(tr,"-.172+idx*.0004,-1.5,1.5,[1,4.8])","-.172+idx*.0004,-1.5,1.5,[1,4.8])")
h1=g(find('const apron='),find('function distS')-1)
h1=r(h1,"const h=e[4],st=e[5],sh=e[6],q=[e[0],e[1],e[2],e[3]],","const h=e[8],st=e[9],sh=e[10],q=[[e[0],e[1]],[e[2],e[3]],[e[4],e[5]],[e[6],e[7]]],");h1=r(h1,"nr=nearRail(cx,cz),dS=distS(cx,cz)","dS=e[11]")
pb=g(find('function polyB('),find("step('蓋房子（真實輪廓）'")-1)
pb=r(pb,"if(k=='tank')","if(k=='green'){wall('white',y0,y1,6,6,[1.5,1.52,1.5]);polyTop('col',[r],y1,4,[1.6,1.63,1.62],true);return}\n if(k=='tank')");pb=pb.replace("'white'","'col'")
rf=g(find('const farR='),find("step('蓋煉油廠'")-1)
rf="function distS(x,z){let m=1e9;for(const p of G.S){const d=(p[0]-x)**2+(p[1]-z)**2;if(d<m)m=d}return Math.sqrt(m)}\n"+rf
b=g(find("step('蓋煉油廠'"),find('// ============= 平交道')-1)
b=r(b,"step('蓋煉油廠',()=>{","function*buildRef(G){");b=b.rstrip();assert b.endswith('});');b=b[:-3]+" yield*flush()}"
b=r(b,"wallRed(w);rack(","wallRed(w);yield;rack(");b=r(b," lattice(470,-742"," yield;lattice(470,-742");b=r(b,"f);\n const Y=","f);yield;\n const Y=")
b=r(b,"const d=distS(x,z),k=rnd();","yield;const d=distS(x,z),k=rnd();");b=r(b,"FL.push([470,","CTX.fl.push([470,");b=r(b,"FL.push([x,GY","CTX.fl.push([x,GY");b=r(b,"FL.forEach(","CTX.fl.forEach(");b=r(b,"scene.add(sp);eraObj.old.push(sp)","add(sp);CTX.era.old.push(sp)")
b=b.replace("plane(m,2.6","plane(m,2.6")
xg=g(find('const XS=[]'),find('let belT=0'))
xg=r(xg,"step('裝平交道',()=>{for(const g of G.XG){const y=","function crossing(q0,t){const g={n:q0.n,x:q0.p[0],z:q0.p[1],dx:q0.d[0],dz:q0.d[1],w:q0.w,t:q0.t,o:[q0.t[0],q0.t[q0.t.length-1]],s:q0.s,sn:PA.N.L-q0.sn,ox:t.o[0],oz:t.o[1]};const y=")
xg=r(xg,"XS.push(X)}});","XS.push(X);CTX.xs.push(X)}");xg=xg.replace("scene.add(sp)","add(sp)").replace("scene.add(gr)","add(gr)").replace("G.car.push","t.car.push")
cr=g(find('function crossings('),find("step('立電桿")-1).rstrip()
cr=r(cr,"cam.position.x-g.x,cam.position.z-g.z","cam.position.x-g.x-g.ox+OO[0],cam.position.z-g.z-g.oz+OO[1]");cr=r(cr,"for(const f of FL)if(f.sp)","for(const t of TILES.values())for(const f of t.fl)if(f.sp)");cr=cr.replace("if(!st.run)X.a=1","if(!trip)X.a=1").replace("if(st.run)for","if(trip)for")
et=g(find('function bs('),find('function plane('));et=r(et,"scene.add(g);return g","g.updateMatrix();add(g);return g")
cg=g(find('function carGeo('),find('// ---------- 路徑')-1)+"\nconst CARG=carGeo(),CARM=new THREE.MeshLambertMaterial({vertexColors:true});CARG.keep=1;"
cm=g(find('const cars={}'),find("step('擺列車'")-1);cm=r(cm,"const opp=[],PK={};","const opp=[];let PK={};");cm=r(cm,"im.computeBoundingSphere();scene.add(im)","im.computeBoundingSphere();m.geometry.keep=1;add(im)")
pp=g(find('function people('),find('// ------------- 天空')-1);pp=r(pp,"function people(){const ps=[];for(const c of G.can){const n=c.i==323965660||c.i==323965661?34:26;","function people(t){const ps=[];for(const c of t.can){const n=BIG.has(LI.st[c.st].n)?22:7;")
pp=r(pp,"+rnd()-.5])}}","+rnd()-.5,c.h])}}if(!ps.length)return;");pp=r(pp,"o.position.set(p[0],PY,p[1])","o.position.set(p[0],PY+p[3],p[1])");pp=pp.replace("add=(g,cols)","padd=(g,cols)").replace(" add(tor"," padd(tor").replace(";add(cyl",";padd(cyl").replace(";add(hd",";padd(hd").replace(";add(hr",";padd(hr");pp=r(pp,"im.frustumCulled=false;scene.add(im)","im.frustumCulled=false;add(im)")
sk=g(find('// ------------- 天空'),find('const ARR=')-1);sk=r(sk,"M.water.envMapIntensity=.55","M.water.envMapIntensity=.55;M.paddy.envMap=e;M.paddy.envMapIntensity=.42")
ar=g(find('const ARR='),find('function flush(')-1)
fl=g(find('function flush('),find('// ------------- 駕駛')-1)
m=re.search(r"\{const at_=arrTex\(\).*?\n",fl).group(0)
i=fl.index("M.bld=L(");j=fl.index("\n",i)
ini="function initBld(){const at_=arrTex(),wt=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);wt.needsUpdate=true;"+fl[i:j].rstrip()+"for(const k in M)if(M[k].vertexColors){M[k].color.multiplyScalar(2)}}"
flush='''function*flush(){const B=[...BK];BK.clear();const D=new Map();for(const[k,b]of B){if(!b.k)continue;const[m,...r]=k.split('|');let l=ARR.indexOf(m);if(m=='col'||m=='steel')l=ARR.length-1;const K=l<0?k:'bld|'+r.join('|');let e=D.get(K);if(!e)D.set(K,e=[]);e.push([b,l])}
 for(const[K,L_]of D){const m=K.split('|')[0],er=K.split('|')[3];let n=0,ni=0;for(const[b]of L_){n+=b.k;ni+=b.i.length}const P=new Float32Array(n*3),N=new Int8Array(n*4),U=M[m].map?new Float32Array(n*2):null,C=M[m].vertexColors?new Uint8Array(n*4):null,Y=m=='bld'?new Float32Array(n):null,I=n>65535?new Uint32Array(ni):new Uint16Array(ni);let o=0,oi=0;
  for(const[b,l]of L_){P.set(b.p,o*3);if(U)U.set(b.u,o*2);for(let i=0;i<b.k;i++){if(i%40000==39999)yield;const j=(o+i)*4,q=i*3;N[j]=b.n[q]*127;N[j+1]=b.n[q+1]*127;N[j+2]=b.n[q+2]*127;if(C){C[j]=Math.min(255,b.c[q]*127.5);C[j+1]=Math.min(255,b.c[q+1]*127.5);C[j+2]=Math.min(255,b.c[q+2]*127.5);C[j+3]=255}if(Y)Y[o+i]=l}for(let i=0;i<b.i.length;i++)I[oi+i]=b.i[i]+o;o+=b.k;oi+=b.i.length;b.p=b.n=b.u=b.c=b.i=null;yield}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));if(U)g.setAttribute('uv',new THREE.BufferAttribute(U,2));if(C)g.setAttribute('color',new THREE.BufferAttribute(C,4,true));if(Y)g.setAttribute('ly',new THREE.BufferAttribute(Y,1));g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();for(const a of[...Object.values(g.attributes),g.index])a.onUpload(function(){this.array=null});
  const s=new THREE.Mesh(g,M[m]);s.receiveShadow=true;s.castShadow=!NOCAST.has(m);const oi_=['ground','grass','rice','crop','paddy','earth','urban','asph','road1','road2'].indexOf(m);if(oi_>=0)s.renderOrder=oi_-12;if(er)CTX.era[er].push(s);add(s);yield}}'''
sd=g(find('let ac,ng'),find('function horn('))
core=open('core.js').read();game=open('game.js').read()
sd=sd.replace("const n=NT[st.n]","const n=NT[st.n]")
out='\n'.join([A,core,tr,h1,"function inside0(){}" if 0 else "",pb,rf,b,'// 平交道',xg,cr,et,cg,cm,pp,sk,ar,ini,flush,game.replace('//SOUND//',sd)])
open('app.js','w').write(out)
s=open((R3D+'/app/shell.html')).read()
s=re.sub(r'<title>.*?</title>','<title>縱貫線南段 3D 路程模擬</title><meta name="claude:search" content="瀏覽器 3D 台鐵駕駛模擬。從彰化開到高雄的縱貫線南段，46 個車站、平交道、高架與地下段照開放地圖資料重建，可選起訖站、拉電門與軔機停車。Taiwan railway train driving simulator, cab view, like BVE or Densha de GO.">',s)
i=s.index('<div id="menu">');j=s.index('<script type="application/json"')
s=s[:i]+'''<div id="wait" hidden><div><b id="waitT">鋪軌中</b><div class="tr"><div id="waitB"></div></div></div></div>
<div id="menu"><div><h1>縱貫線南段</h1><p>彰化到高雄，189 公里、46 站，想從哪開就從哪開</p>
<div id="load"><div class="tr"><div id="bar"></div></div><span id="lb">讀取路線</span></div>
<div id="pick" hidden><div class="sel"><label>起站<select id="fr"></select></label><button id="swap" aria-label="起訖對調">⇄</button><label>終站<select id="to"></select></label></div>
<div class="ql"><span>停靠</span><button data-x="0">站站停</button><button data-x="1">只停大站</button></div><div class="ql"><span>楠梓煉油廠</span><button data-e="old">2014 還在</button><button data-e="now">現在的工地</button></div><div class="ql"><span>畫質</span><button data-q="0">省電</button><button data-q="1">普通</button><button data-q="2">高</button></div><div id="err" role="alert"></div><button id="go">出發</button></div>
<small>軌道、月台、道路、建物、平交道 © OpenStreetMap contributors（ODbL）。地形 Terrain Tiles。材質 Poly Haven、ambientCG（CC0）。部分房屋、農田、樹、號誌與煉油廠設備為推估。</small></div></div>
'''+s[j:]
s=re.sub(r'<script type="application/json".*?</script>','',s)
s=s.replace('<button id="look">回正</button>','<button id="look">回正</button><button id="bK">跳站</button>').replace('<div class="r"><span id="km"></span></div>','<div class="r"><span id="km"></span><b id="lim"></b></div>').replace('<button id="same">再一次</button>','<button id="home">選站</button>')
s=s.replace('</style>','''.sel{display:grid;grid-template-columns:1fr 44px 1fr;gap:8px;align-items:end;margin-bottom:11px}.sel label{font-size:13px;color:#d4dade}.sel select{display:block;width:100%;font:700 17px/1.2 inherit;font-family:inherit;font-size:17px;padding:11px 10px;border-radius:8px;border:1px solid #59636a;background:#14181b;color:#fff;margin-top:3px}#swap{height:44px;font-size:20px;background:rgba(255,255,255,.14);border-radius:8px}
#menu .ql{margin-bottom:8px;flex-wrap:wrap}#go{width:100%;background:var(--o);color:#1a0d04;font-weight:800;font-size:18px;padding:13px;border-radius:8px;margin-top:4px}#err{color:#ffb199;font-size:14px}#lim{font-weight:700}#lim.over{color:#ff6a50}
#wait{position:fixed;inset:0;display:grid;place-items:center;background:rgba(12,16,19,.72);z-index:5}#wait>div{width:min(300px,76vw)}.tr{height:6px;background:rgba(255,255,255,.2);border-radius:3px;overflow:hidden;margin:9px 0 4px}#waitB{height:100%;width:0;background:var(--o)}#top button{padding:7px 9px}
</style>''')
t={os.path.basename(f).split('.')[0]:'data:image/%s;base64,'%('webp' if f.endswith('webp') else 'jpeg')+base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob((R3D+'/tex/*')))}
open((R3D+'/app/line.js'),'w').write(out)
subprocess.run(('cd '+R3D+'/app && npx esbuild line.js --bundle ')+('' if os.environ.get('DBG') else '--minify')+' --format=iife --outfile=line.min.js --log-level=error',shell=True,check=True)
h=s.replace('__TEX__',json.dumps(t)).replace('__APP__',open((R3D+'/app/line.min.js')).read().replace('</script','<\\/script'))
os.makedirs((R3D+'/L/site'),exist_ok=True);open((R3D+'/L/site/index.html'),'w').write(h);subprocess.run(('rm -rf '+R3D+'/L/site/t;cp -r '+R3D+'/L/t '+R3D+'/L/site/t'),shell=True);print(len(h)/1e6)
