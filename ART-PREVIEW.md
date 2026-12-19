# 我的小小世界 V0.2 Beta.2 美術預覽

線上預覽在 https://meko-kuo.github.io/world-in-progress-play/art-preview/ 。開發分支的 index.html 和 assets 必須一起使用。發行時只同步到 main 的 art-preview/，保留根目錄。核對正式首頁 Git blob 與原版相同，並檢查變更清單。

## 素材

採用正交投影，模型及地形分開算圖。相機仰角約 32°，相鄰格水平差 34、垂直差 18，地圖中心 (286,216)。在空目錄備妥 models.py、meadow.py，使用 Blender 4.3 和 ImageMagick 重新輸出。

```sh
mkdir -p assets
blender -b -t 6 -P models.py
blender -b -t 6 -P meadow.py
for file in assets/*.png; do
  convert "$file" -quality 89 "${file%.png}.webp"
done
convert assets/meadow.png -quality 88 assets/meadow.webp
```

## 回歸檢查

```sh
git show 68ada2a6b52944c896a07316b760f593cc163802:index.html > /tmp/world-beta1.html
node regression.cjs /tmp/world-beta1.html
```

Node 24 測試以記憶體模擬持久化和下載，判分、資料拆分與合併、備份校驗和還原使用原始程式。測試自建兩位玩家的 Beta.1 備份。不可將私人備份放到公開庫。

瀏覽器開啟同目錄 check.html，保持前景直到 DONE。它會為每次執行產生獨立的測試資料庫，測試尺寸、格心、操作及 IndexedDB 重載。測試頁在最後暫時顯示多件模型，僅用於檢查動畫。它不會把測試成果放進試玩者的存檔。

實機另驗 iOS Safari、iPadOS Safari 與 Android Chrome，包含手指點選、橫直轉向及連玩後重開。系統減少動態設定須另測。瀏覽器視窗測試無法代替這些項目。
