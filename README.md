# felt · V6.0.1

用身體感受數據的互動作品。透過相機與 MediaPipe，將全球議題轉譯為熱、重量、空間、霧氣與氣流。

- [體驗網站](https://iiilun.github.io/felt/)
- [公開原始碼](https://github.com/iiilun/felt)
- [同學測試說明](TESTING.md)

## 視覺與入口

作者提供的 felt 標誌重建為向量：完整方形版用於入場及作品介紹，緊湊版放在左上角。四邊框線在角落保留空隙；不使用 f. 縮寫版。入場從置中的黑點延伸成直線，向右展開正方形，再立體翻面露出 felt。

非關卡頁面統一白底。語言、主選單及工具方塊沿用斷角框線、厚字重與圖示，主選單只呈現icon、不顯示主題文字；指向時反白。SHELTER、SPACE、BREATHE維持黑底；HOLD、THIRST保留原白底。正式體驗中不顯示工具方塊，也不預留底部資訊條。

進入即要求相機權限。選語言後，其他語言方塊聚合後，先以四頁逐字播放作者故事，再進主選單；原本五段文字完整保留，最後兩段合為一頁。五個議題加一個 felt 作品介紹構成六面。舊OFFLINE入口改為作品介紹，原本1→64數據開場不再自動播放。舊模型與測試保留作歷史參考。

## 操作與流程

建議電腦版Chrome，一次一人，上半身、手肘與雙手完整入鏡。七語共用全球資料，只改變翻譯及數字格式。

- 語言：張手停留3秒，或先張手指向後以同一手握拳／捏合抓取。
- 主選單：握拳拖曳改變旋轉角度，方塊位置固定；張手停留在表面3秒進入。優先維持同一隻控制手，短暫漏偵測不重設進度。
- 關卡：刀模展開→逐字敘事→一筆數值堆疊→6秒動作示範→3秒鏡頭對位→45秒互動→兩筆結尾數據→刀模收合。
- 作品介紹：和其他關卡相同的刀模開盒，內頁以felt完整標誌呈現兩段理念，最後列出國立臺灣藝術大學、進階使用者介面設計課程、指導老師林昱萱及組員洪翊倫、蘇楨祐、鄭又寧、許鈞瑋。返回或Skip回主選單並保留旋轉角度。
- DATA與返回：張手停留3秒；資料頁捏合上下拖動。返回統一位於左下角；工具方塊隨頁面底色切換黑面白線／白面黑線。全螢幕只接受點擊或F鍵。

## 五種互動

- **SHELTER**：熱成像色人物、紅光、柔邊手臂陰影與持續脫落的像素。受光資料有熱浪扭曲，遮蔽後恢復清晰。
- **HOLD**：持續掉落的照顧責任資料，具有旋轉、碰撞與堆疊；虛擬手臂隨負重逐漸下沉。重量是藝術轉譯，不將不同統計單位相加。
- **SPACE**：只以文字避讓形成身體留白，沒有額外人像圖層。文字逐漸放大，留白從左右及上方縮小，底部固定。
- **THIRST**：白色霧面玻璃與模糊人影；雙手擦開霧氣與水珠，薄蒸氣散開，稍後重新凝結。擦拭不換算成實際供水量。
- **BREATHE**：不顯示人形；揮手攪動密集的數字流場，污染材料不會憑空消失。數字依中央指標換批，已在場材料自然離屏。

## 資料

活動畫面與DATA使用48筆全球觀測：SHELTER、HOLD、SPACE各8筆，THIRST、BREATHE各12筆；JSON另保留12筆舊OFFLINE觀測及歷史資料作來源檢查，不進入現行選單或DATA。來源包含UN、UN-Habitat、UNHCR、UN Women、UNSD、ILO、WMO、WHO／UNICEF JMP與World Bank。各筆保留來源、範圍、分母、年份或期間及定義，不將重疊指標相加。

主選單背景為UN DESA《World Population Prospects 2024》錨點及平均速率推算的人口、出生與死亡連續估算，不是逐秒官方事件回報。細節及來源在DATA，研究記錄見[全球資料依據](research/global-impact-refresh.md)。SHELTER的489,000為2000–2019期間平均每年熱相關死亡；BREATHE的670萬為2019年室外及家戶空氣污染共同影響死亡，不是肺癌死亡或現場濃度。

## 開發與驗證

Node.js 20以上，執行`npm start`後開啟http://localhost:5173；`npm test`執行互動、資料、物理與視覺狀態測試。GitHub Actions驗證後部署`dist/`至GitHub Pages。

`?demo=1`為不開鏡頭的預覽；`?demo=1&view=menu&lang=zh`直接主選單，`?demo=1&scene=about&lang=zh`直接作品介紹，`?demo=1&view=opening&lang=zh`直接四段入場故事。`scene=hold&step=align&frame=1`檢查對位，`scene=thirst&step=result&chapterTime=5&chapterStill=1`檢查固定結尾。這些參數只對模擬預覽生效，不能代表實際相機辨識驗證。

相機沿用V5.18.1下載與恢復管線，Pose Lite、Gesture Recognizer與Selfie Landscape在獨立Worker執行；BREATHE只辨識手。MediaPipe為Apache 2.0、Matter.js為MIT；Noto Sans Arabic採SIL Open Font License。其餘文字優先使用Helvetica／系統無襯線字。標誌採向量輪廓，不依賴訪客的字型。授權見`dist/vendor`。
