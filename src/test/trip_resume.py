"""在單線中間用畫面上的接續按鈕恢復。重用會車測試的駕駛和幾何檢查。"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'H'))
from t import launch, sync_playwright
from loopmeet import START, DRIVE

# 原車、連續的遊戲鐘和恢復後的車頭、車尾都要落在同一個單線區間。
# 以 60 km/h 接近佳冬，讀檔時仍在枋寮與佳冬間。直接開到線速會在存檔前就交會。
def main():
    with sync_playwright() as p:
        b,g,er=launch(p,640,360)
        g.set_default_timeout(120000)
        g.evaluate(START,['164','south','r','枋寮','潮州','w'])
        before=g.evaluate(DRIVE,dict(speed=60,saveAt=8*3600+58*60+6,station='佳冬'))
        print('存檔',before,flush=True)
        g.evaluate("document.getElementById('bToMenu').click()")
        g.reload()
        g.wait_for_function('window.W3?.ok&&!!window.__raf',polling=100)
        g.evaluate("W3.draw=()=>{};document.getElementById('nCon').click()")
        after=g.evaluate("""()=>{const g=__g(),F=__fn;
          const s=F.sgSec().find(s=>g.pos>s.hp+2&&g.pos-g.T.len<s.cz);
          const other=F.RTL().L.find(r=>r.no==='3053');
          if(!s||!other||!__sg().use(other,s))throw Error('讀檔後缺少原有進路');
          const q=F.rtAt(other,g.clock);
          if(!q||q[0]<s.hz-3&&q[0]+other.len>s.ze)throw Error('3053 在已佔用區間內');
          return [g.clock,g.pos,s.z0,s.z1,other.dl]}""")
        print('接續',after,flush=True)
        assert abs(after[0]-before[0])<1 and abs(after[1]-before[1])<1 and before[2:]==after[2:4]
        assert after[4]>0,after
        result=g.evaluate(DRIVE)
        print('到站',result)
        assert '3053' in result['trains'] and not er,(result,er[:2])
        b.close()


if __name__=='__main__':main()
