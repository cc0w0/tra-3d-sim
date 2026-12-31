// 用替身檢查繪製呼叫、正反面與號誌資料接線。實際畫面由 drive217.py 檢查。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(__dirname+'/../H/'+name,'utf8');
const observed=JSON.parse(read('ref/route217.json')),pieces=[];
class Mesh {
  constructor(geometry,material){
    this.geometry=geometry;this.material=material;this.rotation={};
    this.position={set:(...p)=>{assert.ok(p.every(Number.isFinite));this.p=p}};
  }
  updateMatrix(){assert.ok(Number.isFinite(this.rotation.y))}
}
const posts=[];
const h={G:()=>-.65,post(s){posts.push(s)},F:(s,o,y)=>[o,y,s]};
const sandbox={
  sdOff:()=>()=>0,linkXincheng:{masts(){}},linkQing:{fixMasts(){},deck(){}},
  window:{R3DATA:{observed}},GY:-.65,PY:1.08,brOn:false,THREE:{Mesh,FrontSide:0,PlaneGeometry:class{}},
  LF:(t,s,o)=>[o,0,s,{dx:0,dz:1}],bar(){},lbox(){},add:m=>pieces.push(m),nOff:()=>4,mtT:()=>null,
  tx_:(c,v)=>c.text.push(v),txt:(c,v)=>c.text.push(v),
  pane:(key,w,height,f)=>{
    const c={text:[],fillRect(){},strokeRect(){},save(){},restore(){},beginPath(){},moveTo(){},
      lineTo(){},closePath(){},arc(){},translate(){},scale(){},rotate(){},fill(){}};
    f(c,w,height);
    return {key,text:c.globalCompositeOperation==='source-in'?[]:c.text};
  }
};
const glue=read('glue.js');
const definition=prefix=>glue.split('\n').find(s=>s.startsWith(prefix));
Object.assign(sandbox,{R3:{DA:{observed},D:{NL:614292}},STOPS:[],SIGP:[],
  isTt:()=>true,isSu:id=>id.startsWith('suao'),r3Map:()=>({t2p:s=>s}),CUR:{id:'taitung'}});
vm.createContext(sandbox);
vm.runInContext([read('observed.js'),read('linkline.js'),read('sig.js'),definition('const SG15='),
  definition('for(const [n,kind,S]'),definition('function r3Blk15('),
  'this.entries=OBS;this.positions=SG15'].join('\n'),sandbox);
for(let ti=208;ti<=241;ti++){
  const A0=ti*2400,B0=A0+2400,I=s=>s>=A0&&s<B0;
  for(const _ of sandbox.observedScenery({}, {...h,A0,B0,I})){}
}
const textAt=s=>pieces.filter(p=>Math.round(p.p[2])===s).flatMap(p=>p.material.text);
for(const [s,face,o] of observed.boards){
  // 蘇澳新兩側的警語移至共用門架，左右各一面。
  if(s===579339||s===579344){
    const x=o<0?-3:7;
    assert.ok(pieces.some(p=>Math.round(p.p[2])===579349&&p.p[0]===x&&p.material.text.join('')===face));
  }else assert.ok(pieces.some(p=>Math.round(p.p[2])===s),s+' '+face);
}
const numbersAt=s=>pieces.filter(p=>Math.round(p.p[2])===s&&p.material.text.length)
  .map(p=>p.material.text.join(''));
assert.deepEqual(numbersAt(501506),['105','80']);
assert.deepEqual(textAt(557631),[]);
assert.deepEqual(textAt(567489),[]);
assert.deepEqual(numbersAt(569478),['115']);
assert.deepEqual(textAt(580121),['60']);
assert.deepEqual(textAt(580126),['60']);
for(const s of [559799,559802]){
  assert.deepEqual(textAt(s),['南','澳','100']);
  assert.ok(!posts.includes(s),'南澳牌不另立桿');
}
assert.ok(pieces.some(p=>Math.round(p.p[2])===575884&&Math.abs(p.rotation.z)>.1));
vm.runInContext(read('scene217.js'),sandbox);
sandbox.ptN=(t,x,z)=>z;
const tile={s:[559200,561600],cat:[[0,559820],[0,559890]]};
sandbox.masts217(tile);
assert.deepEqual(tile.cat.map(c=>c[1]),[559799,559802,559890]);
assert.deepEqual(tile.cat.slice(0,2).map(c=>c[5][0][0]),[4,0]);
const railsAt=s=>observed.edges.filter(([a,b])=>s>=a&&s<b);
// 南澳北的分線橋，右欄也在本車股道旁，橋間不能連起來。
for(const s of [561812,561937,562367]){
  assert.deepEqual(railsAt(s).map(row=>row[3]),['橋欄','橋欄']);
  assert.equal(railsAt(s)[1][5],'S');
}
assert.equal(railsAt(561886).length,0);
assert.deepEqual(railsAt(559799).map(row=>row[3]),['緣石','緣石']);
assert.deepEqual(railsAt(575824).map(row=>row[3]),['橋欄','橋欄']);
assert.equal(railsAt(575884).length,0);
assert.ok(observed.edges.every(([a,b])=>a>=500607&&a<b&&b<=580134));
assert.ok(pieces.every(p=>p.material.side===0));
assert.ok(pieces.filter(p=>p.material.key.endsWith(':back')).every(p=>!p.material.text.length));
for(const [name,title,style,small] of observed.plaques){
  const pre=pieces.length;
  sandbox.observedPlaque({},[0,0,'bore',name,style.endsWith('拱')?23:20],0);
  const drawn=pieces.slice(pre).flatMap(p=>p.material.text).join('');
  assert.equal(drawn,style==='框'?'':title+(small||''));
}
const pre=pieces.length;
sandbox.brOn=true;
for(const _ of sandbox.observedScenery({}, {...h,I:()=>true})){}
assert.equal(pieces.length,pre);
for(const [name,kind,s] of observed.signals){
  const found=sandbox.entries.filter(r=>r[0]===name&&r[1]===kind);
  assert.equal(found.length,1);
  assert.equal(found[0][2],s);
  assert.equal(sandbox.positions.S[kind][name],s);
}
const collect=id=>{
  sandbox.CUR.id=id;
  const items=[];
  sandbox.r3Blk15((s,q)=>{if(s>=500600&&s<=580134)items.push([s,q.so,q.idA,q.idB])});
  return items;
};
assert.deepEqual(collect('taitung'),observed.blocks.map(([s,o,a='',b=''])=>[s,o,a,b]));
assert.deepEqual(collect('suao'),[]);
// 對照本車開逆行、順行看對向時 own() 實際載入的 S 股號誌，兩份須相同。
const stations=observed.signals.map(([n])=>({n}));
const marks=observed.signals.map(([n,k,pos],st)=>({t:'sig',pos,k,st}));
const signals={S:[],N:[]};
Object.assign(sandbox,{
  brOn:false,SIG:signals,LI:{st:stations},SIDX:new Map(),PA:{S:{L:614420}},
  S_of:(_,v)=>v,T_of:(_,v)=>v,
  mkSig(){
    signals.N=[];
    signals.S=marks.map(({k,st})=>({s:0,st,t:k==='home'?'進站':'出發'}));
  }
});
for(const k of ['S','N']){
  sandbox.st={k};
  sandbox.H={items:k==='N'?[]:[...marks,...observed.blocks.map(([pos,so])=>({t:'sig',pos,so,k:'blk'}))],
    p2t:s=>s,name:i=>stations[i]?.n,plat:()=>null};
  sandbox.own();
  const view=signals.S.filter(r=>r.s>=500600&&r.s<580134);
  assert.equal(view.length,observed.signals.length+observed.blocks.length);
  for(const [,kind,s,o,ty] of observed.signals)
    assert.ok(view.some(r=>r.kind===kind&&r.s===s&&r.o===o&&r.ty===ty));
  for(const [s,o] of observed.blocks)
    assert.ok(view.some(r=>r.kind==='blk'&&r.s===s&&r.o===o));
}
console.log('通過單面牌、洞口文字、雙向載入逆行號誌與支線排除檢查');

// 線段的內插位置包含實際高度，不根據左、右支柱重新猜線偏移。
const wire=read('signs.js');
vm.runInContext(wire.slice(wire.indexOf('function wirePoint217'),wire.indexOf('function*catenary')),sandbox);
const spans=[[[0,5,0],[.4,5.2,10],[0,6,0],[.4,6.1,10]],
  [[4,5,0],[4,5.2,10],[4,6,0],[4,6.1,10]]];
assert.deepEqual(sandbox.wirePoint217([4.18,5,5],spans).flatMap(v=>Array.from(v)).join(), '4,5.1,5,4,6.05,5');
assert.equal(sandbox.wirePoint217([20,5,5],spans),null);
const underground=spans.map(row=>row.slice(0,2));
assert.equal(sandbox.wirePoint217([4,5,5],underground),null);
const [contact,messenger]=sandbox.wirePoint217([4,5,5],underground,1.2,true);
assert.deepEqual(Array.from(contact),[4,5.1,5]);
assert.equal(messenger,null);
// 南澳 18/36 門架，兩條接觸線、承力線各自取實際線段。沒有線段時不可只剩吊桿。
const bars=[];
Object.assign(sandbox,{bar:(m,a,b,w)=>bars.push({m,a,b,w}),box(){},mob:false});
const local=(x,y,e=0)=>[x,y,5+e];
for(const mobile of [false,true]){
  sandbox.mob=mobile;
  for(const [x,to,mate] of [[1.17,0,2.43],[2.43,4,1.17]]){
    bars.length=0;
    const args=[local,x,to,false,{mate},5,560971.37,false,0];
    sandbox.cantilever217({},args,[]);
    assert.equal(bars.length,0);
    sandbox.cantilever217({},args,spans);
    const wires=sandbox.wirePoint217(local(to,5),spans);
    for(const pt of wires)
      assert.ok(bars.some(({b})=>b.every((n,i)=>n===pt[i])),'腕臂未接到本股電線');
    assert.ok(bars.every(({a,b})=>a[1]>=5&&b[1]>=5),'吊桿或腕臂低於接觸線');
    assert.ok(bars.some(({a,b})=>a[0]===x&&b[0]===x&&a[2]<4.79&&b[2]>5.21),'缺少下弦連接板');
  }
}
console.log('通過南澳雙吊桿與兩股接觸線、承力線檢查');
vm.runInContext(read('fixtures217.js'),sandbox);
sandbox.brOn=true;
assert.equal([...sandbox.fixtures217({s:[559200,561600]})].length,0);
const calls=[];
sandbox.fixture217=(t,r)=>calls.push(r);
sandbox.brOn=false;
for(const _ of sandbox.fixtures217({s:[559680,559716]})){}
assert.deepEqual(calls.map(r=>r.slice(2)),[['圓背','空'],['圓側','空']]);
console.log('通過接觸線、承力線、南澳兩側號誌與支線排除檢查');
