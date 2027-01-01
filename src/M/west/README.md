# 西部路線重建

一般開發只要在 repo 根目錄執行 `python3 src/setup.py`，可由已提交的圖磚復原輸入檔。這裡是要從原始圖資重建整批時的步驟。

## 原始資料

- 座標採 EPSG:3826。遊戲 x 為東距減 190000，z 為 2580000 減北距，單位公尺。車站初始參考點由交通部 TDX 臺鐵車站資料（2026-12-30）轉換，見 [stations.json](stations.json)。只取用座標作尋路及站名匹配。月台中心依圖面投影另算。
- 軌道、月台、道口、海岸和建物取自 [Geofabrik 台灣](https://download.geofabrik.de/asia/taiwan.html)，© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL 1.0。採 2026-12-31 21:24:20 UTC 資料，台灣 PBF 的 MD5 為 `e2ebb3cb724510e8be214756a3c65825`。圖資衍生的地理資料庫沿用 ODbL，更新日期會改變 way、node 和配線，需要重新查驗。
- [內政部 2026 年版全臺灣 20 公尺網格數值地形模型](https://data.gov.tw/dataset/178729)，政府資料開放授權條款第 1 版。使用基隆市、新北市、臺北市、桃園市、新竹縣市、苗栗縣、臺中市和彰化縣九份壓縮檔。資料年代依分幅不同，並非同期工程縱斷面。
- 在原有 Python 環境另外安裝 osmium 及 Shapely 2。將 PBF 存成「台灣.osm.pbf」，九個分幅 zip 保持原檔名，置於環境變數 WEST_DATA 指向的工作目錄。預設工作目錄在 src/素材/0101西幹，建議至少留 3 GB。
- 使用者照片、影片、通過時刻及未公開素材皆不需要放入程式目錄。

## 執行

先以 setup 復原原有軌心及環境，在 repo 根目錄依序執行。重算遮雨時需設定 CHROME 為可執行檔路徑。

~~~sh
python3 src/M/west/osm.py
python3 src/M/west/paths.py
python3 src/M/west/context.py
python3 src/M/west/elev.py
python3 src/M/west/spine.py
python3 src/M/west/model.py
python3 src/M/west/junction.py
python3 src/M/west/bake.py
python3 src/M/west/scenery.py
DBG=1 python3 -W ignore src/H/build.py
python3 src/M/west/cover.py
DBG=1 python3 -W ignore src/H/build.py
python3 src/test/west_clearance.py
python3 src/test/west_clearance.py --reverse
python3 src/test/west_trips.py
~~~

## 資料分工

K 由基隆到七堵前，S 672000 到 710400 公尺接既有圖磚 280～295。M 與 C 先共用到 789600 公尺，於竹南站外分別接山線和海線，再以原第 0 塊的軌心接入彰化。L 為成追線。四套資料的內部 S 值可以重複，須連同路線鍵使用。

主線採有向弧長與平滑後的座標，每股各自編碼。圖磚裁切邊界與同一斷面的另一股里程不同。前者用原圖磚邊界，後者用 nf 插值。線形與地形的壓縮資料為小端有號 16 位整數。線形平面座標先取公分差分，高程以公分編碼，地面近景採分米，遠山採公尺。

側線行車路徑與畫面共用轉入、平行和轉出區間。站場外其餘裝飾軌、建築高度、樹種、接坡、施工外觀、雨棚細節及未核定的設備距離為推定。更換原始資料後須一併檢查 [第 28 批驗收](../../verification/west/README.md)。
