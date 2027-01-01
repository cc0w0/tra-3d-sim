// 網頁與離線包共用的路線讀取。逾時的舊 script 即使稍後執行，也不能完成新請求。
const pendingFiles=new Map(),tileFailures=new Map();
window.W3T=(name,data)=>{
  const req=pendingFiles.get(String(name));
  if(req&&req.tag===document.currentScript)req.receive(data);
};
function localTile(path,key){
  if(pendingFiles.has(key))return pendingFiles.get(key).promise;
  const req={tag:document.createElement('script')};
  pendingFiles.set(key,req);
  req.promise=new Promise((resolve,reject)=>{
    const tag=req.tag;
    const timer=setTimeout(()=>finish(null,'讀取逾時'),20000);
    function finish(data,reason){
      if(pendingFiles.get(key)!==req)return;
      clearTimeout(timer);
      tag.remove();
      pendingFiles.delete(key);
      if(reason)reject(Error(reason));
      else resolve(data);
    }
    req.receive=data=>finish(data);
    tag.onerror=()=>finish(null,'找不到檔案');
    tag.onload=()=>finish(null,'格式錯誤');
    tag.src=path;document.head.appendChild(tag);
  });
  return req.promise;
}
async function fetchTile(path,key,tile,retry){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
  // 換線時只取消這一代圖磚的請求，保留初始化資料與離線包的共用讀取。
  if(tile)tile.controller=controller;
  try{
    const r=await fetch(path,{signal:controller.signal,cache:retry?'reload':'default'});
    if(!r.ok)throw Error('HTTP '+r.status);
    const text=await r.text(),head=/^\s*W3T\s*\(\s*["']([^"']+)["']\s*,/.exec(text),end=text.lastIndexOf(')');
    if(!head||head[1]!==key||end<=head[0].length)throw Error('格式錯誤');
    return JSON.parse(text.slice(head[0].length,end));
  }finally{clearTimeout(timer);if(tile)tile.controller=null}
}
// 建模器會跨幀執行。進入建模前先攔下錯檔、缺欄，避免中途例外後仍把半塊圖磚當成完成。
const tileArrays=['R','bal','sec','road','pier','B','H','SB','scol','ground','water','bridge','bank','bed',
  'green','urban','fields','fence','T','BU','car','plat','tact','edge','can','cat','XG','tw','pw'];
function lineMatchesBuild(data){
  const expected=window.R3DATA;
  // 順行以路線總長減去行車位置。頭城舊版短了約 96.65 km，仍是合法的 JSON，
  // 必須在解碼、啟動繪圖器之前核對雙股全長、取樣數及月台對照。
  return ['K','M','C','L'].every(code=>['S','N'].every(k=>{
    const a=data?.west?.[code]?.[k];
    return a?.[1]===expected.west[code][k+'L']&&typeof a[4]==='string'&&a[4].length>50;
  }))&&['S','N'].every((k,i)=>Array.isArray(data?.[k])&&data[k].length===expected.trackSize[i]&&
    Number.isFinite(data.L?.[i])&&Math.abs(data.L[i]-(i?expected.NL:expected.SL))<.02)&&
    Array.isArray(data.st)&&data.st.length===expected.st.length&&data.st.every((st,i)=>{
      const station=expected.st[i];
      return st?.n===station.n&&['S','N'].every(k=>JSON.stringify(st[k])===JSON.stringify(station[k]));
    });
}
function matchesTile(d,n,key){
  if(![d?.o,d?.s,d?.n].every(v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite))||
    d.s[0]!==n*LI.TL||!Number.isFinite(d.an))return false;
  if(!/^[kwmcj]/.test(key))return !d.west&&tileArrays.every(k=>Array.isArray(d[k]));
  const code={k:'K',w:'W',m:'M',c:'C',j:'L'}[key[0]];
  return d.west===code&&['land','roads','H','XG','extra','metro'].every(k=>Array.isArray(d[k]))&&
    d.land.length===4&&d.land[0]>0&&Array.isArray(d.land[1])&&typeof d.trees==='string'&&typeof d.farLand==='string';
}
async function jget(url,tile,retry=false){
  const path=url.replace(/\.json$/,'.js'),key=path.split('/').pop().slice(0,-3);
  const index=/^[skwmcj]?(\d+)$/.exec(key),n=index&&Number(index[1]);
  const version=window.R3DATA.tileVersions[key],reload=retry||tileFailures.has(n);
  const net=version?path+'?v='+version+(reload?'&retry=1':''):path;
  const d=location.protocol==='file:'?await localTile(path,key):await fetchTile(net,key,tile,reload);
  if(key==='line'&&!lineMatchesBuild(d))throw Error('路線檔與遊戲版本不符，請重新載入最新版本');
  if(index&&!matchesTile(d,n,key))throw Error('格式錯誤');
  return d;
}
// 啟動時沒有行車畫面的 want() 可重試。短暫斷線時只補抓失敗的檔案一次。
async function initialData(url){
  try{return await jget(url)}
  catch(e){
    if(location.protocol==='file:'||e?.name==='AbortError')throw e;
    await new Promise(resolve=>setTimeout(resolve,500));
    return jget(url,null,true);
  }
}
function tileFailed(k,e){
  const count=(tileFailures.get(k)?.count||0)+1;
  const detail=e?.name==='AbortError'?'連線逾時':e instanceof SyntaxError?'格式錯誤':
    /^(HTTP \d+|找不到檔案|讀取逾時|格式錯誤|建模失敗)$/.test(e?.message)?e.message:'請檢查網路或圖磚檔案';
  const retryAt=performance.now()+Math.min(10000,500*2**Math.min(5,count-1));
  tileFailures.set(k,{count,retryAt,message:'圖磚 '+(typeof k==='number'?brF(k):k)+' 載入失敗（'+detail+'），自動重試中。'});
}
function tileMessage(T){
  const requested=needKey(S_of(st.k,T));
  for(const k of tileFailures.keys())if(!requested.includes(k))tileFailures.delete(k);
  for(const k of requested)if(tileFailures.has(k))return tileFailures.get(k).message;
  return '';
}
