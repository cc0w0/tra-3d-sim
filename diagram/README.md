# 臺鐵運行圖（每天自動更新）

網址：https://lonlion.github.io/tra-3d-sim/diagram/

橫軸是時間、縱軸是車站里程，每班車一條線。可以選路線和日期、拖曳縮放、搜尋車次或站名，點線看各站時刻，也會標出交會、待避、追越。

## 顏色
- 紅：新自強（EMU3000）
- 橘：自強（推拉式、柴聯、普悠瑪、太魯閣）
- 黃：莒光
- 綠：區間快
- 藍：區間車
- 紫：其他（專開、普快等）

## 資料怎麼更新
- 來源：[臺鐵每日時刻表](https://data.gov.tw/dataset/6138)（政府資料開放平臺，臺鐵開放資料，政府資料開放授權條款第 1 版）。
- `.github/workflows/diagram-update.yml` 每天臺灣時間 04:40 和 12:40 自動跑 `diagram/tools/build.py`，抓今天起 7 天的時刻，轉成 `diagram/data/` 的 JSON。資料有變才會提交。
- GitHub 的排程有時會晚幾分鐘到一小時。
- 想立刻更新：GitHub 上 Actions →「運行圖每日更新」→ Run workflow。
- 本機測試：`python3 diagram/tools/build.py --raw 放原始檔的資料夾`（檔名 `YYYYMMDD.json`）。

## 限制
- 資料檔只有停靠站的時刻，沒有通過時刻，也沒有寫在哪裡會車。通過站之間當成等速推算，所以會車位置是估的，不是行車依據。
- 貨車、迴送車、臨時調度不在資料裡。
- 單線／雙線表（`data/track.json`）是固定的；三民－瑞穗、潮州－枋寮、蘇澳新－蘇澳等段標「未確認」。
