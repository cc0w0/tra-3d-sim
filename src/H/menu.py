import os as _o;R3D=_o.environ.get('R3D') or _o.path.dirname(_o.path.dirname(_o.path.abspath(__file__)))
# 主選單：一步一步選（模式 → 路線 → 列車 → 出發）。原本的選單元件都還在，由大卡片去帶動，id 不變
import re
CSS=open((R3D+'/H/menu.css'),encoding='utf8').read()
JS=open((R3D+'/H/menu.js'),encoding='utf8').read()
# 畫質：設定頁和暫停畫面各一份，glue.js 讓兩邊同步
QUAL='<div class="vol"><label>畫質</label><select class="vQual" aria-label="畫質"><option value="auto">自動（跑不動會降，順了會升）</option><option value="low">省電（比較糊、沒有影子）</option><option value="mid">標準</option><option value="high">清晰</option><option value="max">最高（比較耗電、會燙）</option></select></div>'
QUAL+='''
    <div class="vol"><label>光線追蹤 RT</label>
      <select class="vRT" aria-label="光線追蹤 RT">
        <option value="off">關閉</option>
        <option value="balanced">標準（陰影、反射）</option>
        <option value="high">極高（柔和陰影、環境遮蔽）</option>
        <option value="ultra">極致（間接光、精細倒影）</option>
        <option value="cinema">電影級（進階光影、耗電）</option>
      </select>
      <small hidden role="status">繪圖資源不足或不支援，已關閉光追。</small>
    </div>'''

def remenu(h):
    a=h.index('<div id="menu" class="ov">');b=h.index('<div id="pause"',a);C=h[a:b]
    def g(p):
        m=re.search(p,C,re.S);assert m,p;return m.group(0)
    sel=lambda i:g(r'<select id="%s">.*?</select>'%i)
    def div(i):
        s=C.index('<div id="%s"'%i);d=0
        for m in re.finditer(r'<div\b|</div>',C[s:]):
            d+=1 if m.group(0)!='</div>' else -1
            if d==0:return C[s:s+m.end()]
    det=re.search(r'<details>\s*<summary>操作說明</summary>(.*?)</details>',C,re.S).group(1);note=re.search(r'<p class="note">(.*?)</p>',C,re.S).group(1)
    det=det.replace('電笛（新型電聯車／E500）','電笛（沒有按鈕時沿用汽笛）')
    det+='''<h3>鳴笛與 ATP</h3>
    <p>H 鳴本車主音，J 鳴電笛，每按一次響一聲。觸控按住空笛可持續鳴笛，向上滑選高音、向下選低音，中間選兩音。
    只有單管資料時，中間用主音，帶＊的一側暫用原音。未確認的電笛保留通用聲。</p>
    <p>EMU500 和 GE 在出發準備可選笛音，牽引與制動不變。
    ATP 短提示代表新降速目標，超過容許值時有常用制動告警，緊急介入時持續警示。
    音色及提示時機為模擬。</p>'''
    q=re.search(r'<input id="svcQ".*?>',C).group(0);q=re.sub(r' style="[^"]*"','',q).replace('輸入車次，例：111、304、3006、3178','輸入車次，例如 421')
    vol=''.join(re.findall(r'<div class="vol">.*?</div>',C,re.S))
    chk=lambda i,on,t,s='':'<label class="chk"><input type="checkbox" id="%s"%s><span>%s%s</span></label>'%(i,' checked' if on else '',t,'<small>%s</small>'%s if s else '')
    n='''<div id="menu" class="ov" data-p="home">
  <div id="nBg" aria-hidden="true"></div>
  <header id="nTop"><button type="button" id="nBack" aria-label="上一步">‹</button><b id="nTtl"></b><ol id="nStp"><li data-g="line">路線</li><li data-g="train">列車</li><li data-g="go">出發</li></ol><button type="button" id="nSet">設定</button></header>
  <main id="nMain">
    <section data-s="home">
      <h1>龍來X六月份鐵道模擬器<small>3D 版　環島幹線・山海線・成追線・蘇澳支線</small></h1>
      <button type="button" id="nUpd" style="display:none" aria-live="polite"></button>
      <button type="button" id="nCon" data-r="" style="display:none"></button>
      <div class="nBig"><button type="button" data-m="svc"><b>照車次開</b><span>從時刻表挑一班真的有在跑的車</span></button><button type="button" data-m="free"><b>自由開車</b><span>自己選車、選起站和迄站</span></button></div>
      <form id="nQ"><label for="svcQ">知道車次就直接打</label><div>'''+q+'''<button type="submit" class="btn" id="svcGo">找車</button></div><datalist id="svcDL"></datalist><div id="svcMsg" role="status"></div></form>
      <script>
      // 首頁會先於貼圖和主程式出現。先攔下原生送出，避免瀏覽器重新導向 index.html?。
      (()=>{
        const form=document.getElementById('nQ'),input=document.getElementById('svcQ'),msg=document.getElementById('svcMsg');
        form.onsubmit=e=>{
          e.preventDefault();
          form.dataset.pending=input.value;
          msg.textContent='正在載入時刻表，稍後自動找車';
        };
        input.oninput=()=>{delete form.dataset.pending;msg.textContent=''};
      })();
      </script>
      <div class="nSm"><button type="button" data-g="log">運轉紀錄</button><button type="button" data-g="set">設定</button><button type="button" data-g="help">操作說明</button><button type="button" data-g="src">資料來源</button></div>
    </section>
    <section data-s="line"><div id="nLines"></div></section>
    <section data-s="train"><div id="nFil" role="group" aria-label="車種"></div><div id="nCars"></div></section>
    <section data-s="go"><div id="nHero"><div><b id="nHn"></b><span id="nHs"></span></div></div><div class="nGo">
      <div id="mRng"><div><label for="selFrom">起站</label>'''+sel('selFrom')+'''</div><i aria-hidden="true">▶</i><div><label for="selTo">迄站</label>'''+sel('selTo')+'''</div></div>
      <div id="nTr"><label for="selTrain">換一台車開</label>'''+sel('selTrain')+'''</div>
      '''+div('frtRow')+div('locoRow')+'''
      <div id="hornRowGE" hidden>
        <label for="selHornGE">GE 笛音（只改聲音）</label>
        <select id="selHornGE"><option value="e400">E400（預設）</option><option value="e200">E200</option><option value="e300">E300</option></select>
      </div>
      <div id="hornRow500" hidden>
        <label for="selHorn500">EMU500 笛音（只改聲音）</label>
        <select id="selHorn500"><option value="emu500_unmod">未改（預設）</option><option value="emu500_retrofit">機電改</option></select>
      </div>
      <div class="nSeg"><label>天氣</label><div data-f="selWx"></div></div><div class="nSeg" id="nTod"><label>時段</label><div data-f="selTod"></div></div><div class="nSeg" id="dayRow"><label>行車日</label><div data-f="selDay"></div></div>
      <div id="mMore"></div></div></section>
    <section data-s="set" class="nTxt"><h2>行車</h2>'''+chk('chkThru',1,'跨線車一路開到底','到交界站自動接下一條路線')+chk('chkObs',1,'隨機平交道障礙','梅花燈告警，要緊急停車')+chk('chkDepot',0,'出庫模式','從機務段冷車啟動，整備後調車到起站')+chk('chkGear',1,'柴聯車／柴客手動換檔','油門收回中立後按「液聯／直聯」鈕或 X 鍵，再重新投入')+chk('chkShk',1,'駕駛室晃動','軌道震動、過轉轍器、走拐股會晃；會暈可以關')+div('e8Row')+div('depRow')+div('blkRow')+'''<h2>聲音</h2>'''+chk('chkSound',1,'音效','馬達聲、軌道聲、汽笛')+chk('chkAnn',1,'車內廣播','用裝置的語音合成')+vol+'''<h2>畫面</h2>'''+QUAL+'''</section>
    <section data-s="help" class="nTxt">'''+det+'''</section>
    <section data-s="log" class="nTxt"><div id="nLog"></div></section>
    <section data-s="src" class="nTxt"><p>'''+note+'''</p></section>
  </main>
  <footer id="nFt"><div class="info" id="routeInfo"></div>'''+g(r'<button class="btn pri" id="btnStart".*?</button>').replace(' style="width:100%;height:46px;font-size:16px"','')+'''</footer>
  <div hidden>'''+sel('selLine')+sel('selDir')+sel('selSvc')+sel('selWx')+sel('selTod')+sel('selDay')+'''</div>
</div>

'''
    miss=[i for i in set(re.findall(r'id="([^"]+)"',C)) if 'id="%s"'%i not in n];assert not miss,miss
    h=h[:a]+n+h[b:]
    # 3D 的搜尋表單只由 menu.js 處理。保留 datalist，移除原版的 click、change 和 Enter 三條路徑。
    a=h.index('function svcSearch(){')
    b=h.index('function svcFillTo()',a)
    assert "$('svcGo').addEventListener('click',svcSearch)" in h[a:b]
    h=h[:a]+h[b:]
    i=h.index('</style>');h=h[:i]+CSS+h[i:]
    k='fillSvc();fillFrom();syncVol();';assert h.count(k)==1;h=h.replace(k,k+'\n'+open((R3D+'/H/runlog.js'),encoding='utf8').read()+'\n'+open(R3D+'/H/lifecycle.js',encoding='utf8').read()+'\n'+JS+'\n'+open((R3D+'/H/rot.js'),encoding='utf8').read())
    def r(p,q):
        nonlocal h
        assert h.count(p)==1,(p[:60],h.count(p));h=h.replace(p,q)
    r("+' 站（檢查通過時刻）'","+' 站'")
    # 跨線車從選的那條路線開始，不會一律跳回最前面
    r("svc:selSvc.value||null,svRng:","svc:selSvc.value||null,ln:CUR.id,svRng:")
    r("if(ks.length>1){cfg=Object.assign({},cfg,{thruI:0,segs:ks,cfg0:cfg});if(CUR.id!==ks[0])loadLine(ks[0]);}","if(ks.length>1){const i0=Math.max(0,ks.indexOf(cfg.ln));cfg=Object.assign({},cfg,{thruI:i0,segs:ks,cfg0:cfg});if(CUR.id!==ks[i0])loadLine(ks[i0]);}")
    r("+ks.map(k=>LINES[k].name.split('｜')[0]).join(' → ')+'（從 '+sv.st.split(' ')[0]+' 開始）</span>'","+ks.slice(Math.max(0,ks.indexOf(CUR.id))).map(k=>LINES[k].name.split('｜')[0]).join(' → ')+'</span>'")
    # 運轉紀錄（H/runlog.js）
    r("{thruI:i,carry,depot:false}","{thruI:i,carry,depot:false,svRng:null,serviceDay:G.serviceDay}")
    r("  else sched=buildSched(T,cfg.from,cfg.to,tod.t0+40);","  else sched=buildSched(T,cfg.from,cfg.to,cfg.t1||tod.t0+40);")
    r("msg('跨線接續　'+CUR.name","msg((C.res?'接著上次開　':'跨線接續　')+CUR.name")
    r("  document.getElementById('ctrl').style.display='flex';\n}\n// ---- 26L","  document.getElementById('ctrl').style.display='flex';\n  rlStart(cfg);\n}\n// ---- 26L")
    r("  render();audioUpdate();","  render();audioUpdate();rlTick();")
    r("""  const stops=G.sched.length-1,max=(stops+(G.carryStops||0))*150,r=G.score/max;
  const rank=r>=0.9?'S':r>=0.75?'A':r>=0.55?'B':r>=0.35?'C':'D';""",
      "  const {stops,max,r,rank}=rlGrade();rlSave(true);")
    r("$('bToMenu').addEventListener('click',toMenu);$('bMenu2').addEventListener('click',toMenu);","$('bToMenu').addEventListener('click',()=>toMenu());$('bMenu2').addEventListener('click',()=>toMenu());")
    h=h.replace('<script','<script defer src="t/ui.js"></script>\n<script',1)
    return h
