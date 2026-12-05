# felt · V6.3.1

用身體感受數據的互動作品。透過相機與 MediaPipe，將全球議題轉譯為熱、重量、空間、霧氣與氣流。

- [體驗網站](https://iiilun.github.io/felt/)
- [公開原始碼](https://github.com/iiilun/felt)
- [同學測試說明](TESTING.md)

## 視覺與入口

作者提供的 felt 標誌重建為向量：完整方形版用於入場及作品介紹，緊湊版放在左上角。四邊框線在角落保留空隙；不使用 f. 縮寫版。入場從置中的黑點延伸成直線，向右展開正方形，再帶有傾角與推進感的立體翻面露出 felt；字標揭露後短暫停留，整顆logo縮小移往英文語言方塊，其餘語言從中央散開。點與線是同一個連續變形，3D縮放使用三軸等比，交接共用位置、尺寸、角度與景深。完整入口約4.7秒，減少動態時直接呈現靜態標誌及語言選擇。

非關卡頁面統一白底。語言、主選單及工具方塊沿用斷角框線、厚字重與圖示，主選單只呈現icon、不顯示主題文字；指向時反白。SHELTER、SPACE、BREATHE維持黑底；HOLD、THIRST保留原白底。正式體驗中不顯示工具方塊，也不預留底部資訊條。

開場動畫完成、語言選擇出現後才要求相機權限；動畫期間不下載辨識模型、不啟動鏡頭。選語言後，其他語言方塊聚合後，先以四頁逐字播放作者故事，再進主選單，首次以felt介紹面朝前；原本五段文字完整保留，最後兩段合為一頁。五個議題加一個 felt 作品介紹構成六面。舊OFFLINE入口改為作品介紹，原本1→64數據開場不再自動播放。舊模型與測試保留作歷史參考。

## 操作與流程

建議電腦版Chrome，一次一人，上半身、手肘與雙手完整入鏡。七語共用全球資料，只改變翻譯及數字格式。

- 語言：張手停留3秒，或先張手指向後以同一手握拳／捏合抓取。
- 主選單：握拳拖曳改變旋轉角度，方塊位置固定；張手停留在表面3秒進入。優先維持同一隻控制手，短暫漏偵測不重設進度。
- 關卡：刀模展開→逐字敘事→一筆數值堆疊→6秒動作示範→3秒鏡頭對位→45秒互動→兩筆結尾數據→刀模收合。
- 作品介紹：和其他關卡相同的刀模開盒，內頁以felt完整標誌一次完整呈現兩段理念及製作資訊，沒有打字或進場文字效果，也不自動換頁。列出國立臺灣藝術大學、進階使用者介面設計課程、指導老師林昱萱及組員洪翊倫、蘇楨祐、鄭又寧、許鈞瑋。點返回、下方返回選單方塊或Escape時，文字先淡出，整張展開圖再退回收合，felt面朝前回主選單。入場四段故事仍保留逐字與Skip。
- DATA與返回：張手停留3秒；資料頁捏合上下拖動。返回統一位於左下角；工具方塊隨頁面底色切換黑面白線／白面黑線。全螢幕只接受點擊或F鍵。

## 五種互動

- **SHELTER**：熱成像色人物、紅光、柔邊手臂陰影與持續脫落的像素。受光資料有熱浪扭曲，遮蔽後恢復清晰。
- **HOLD**：手機螢幕朝上，平放校正後，以傾斜角控制立體承重平台。數字本身沿字形輪廓拉出立體厚度，依原始數值壓縮映射為尺寸與重量。自由落體加速、落點偏載與撞擊會讓平台自行傾斜，需要反向修正；手機同步顯示無底板的平面數字。重量是藝術轉譯，不將不同統計單位相加。
- **SPACE**：只以文字避讓形成身體留白。字級依實際人物輪廓的距離局部放大，外圍小字固定，不再把整個字場放大推出螢幕。大型文字保留彼此空間，切換以淡入淡出緩衝；留白從左右及上方縮小、底部固定。
- **THIRST**：白色霧面玻璃與模糊人影；雙手擦開霧氣與水珠，薄蒸氣散開，稍後重新凝結。擦拭不換算成實際供水量。
- **BREATHE**：手機吹氣控制器測試版。掃碼後手機允許麥克風，短暫安靜校準後倒數3秒開始；手機只傳20Hz的吹氣強度與狀態，音訊不離開手機，也不錄音。黑色立體地球緩慢旋轉，4,900顆數字粒子沿真實陸地輪廓分布；吹氣使有限粒子遠離球面，形成滿版帶有深淺與朦朧感的懸浮數字；先在空中漂散6至9秒，再以長阻尼回到球面，停吹不會立即落回。吹氣也加快旋轉，污染材料不會憑空消失。配對頁提供手勢備用體驗；手機斷線或切背景後歸零並暫停。

## 資料

活動畫面與DATA使用48筆全球觀測：SHELTER、HOLD、SPACE各8筆，THIRST、BREATHE各12筆；JSON另保留12筆舊OFFLINE觀測及歷史資料作來源檢查，不進入現行選單或DATA。來源包含UN、UN-Habitat、UNHCR、UN Women、UNSD、ILO、WMO、WHO／UNICEF JMP與World Bank。各筆保留來源、範圍、分母、年份或期間及定義，不將重疊指標相加。

主選單背景為UN DESA《World Population Prospects 2024》錨點及平均速率推算的人口、出生與死亡連續估算，不是逐秒官方事件回報。細節及來源在DATA，研究記錄見[全球資料依據](research/global-impact-refresh.md)。SHELTER的489,000為2000–2019期間平均每年熱相關死亡；BREATHE的670萬為2019年室外及家戶空氣污染共同影響死亡，不是肺癌死亡或現場濃度。

## 開發與驗證

Node.js 20以上，執行`npm start`後開啟http://localhost:5173；`npm test`執行互動、資料、物理與視覺狀態測試。GitHub Actions驗證後部署`dist/`至GitHub Pages。

`?demo=1`為不開鏡頭的預覽；`?demo=1&view=menu&lang=zh`直接主選單，`?demo=1&scene=about&lang=zh`直接作品介紹，`?demo=1&view=opening&lang=zh`直接四段入場故事。`scene=hold&step=align&frame=1`檢查對位，`scene=thirst&step=result&chapterTime=5&chapterStill=1`檢查固定結尾。這些參數只對模擬預覽生效，不能代表實際相機辨識驗證。

相機沿用V5.18.1下載與恢復管線，Pose Lite、Gesture Recognizer與Selfie Landscape在獨立Worker執行；HOLD與BREATHE手機模式的活動畫面不需要人體去背，活動中暫停不必要的視覺推論；選單依然使用鏡頭。MediaPipe為Apache 2.0、Matter.js為MIT；Noto Sans Arabic採SIL Open Font License。其餘文字優先使用Helvetica／系統無襯線字。標誌採向量輪廓，不依賴訪客的字型。授權見`dist/vendor`。

## 手機連線測試狀態

[手機配對測試入口](https://iiilun.github.io/felt/?demo=1&scene=breathe&step=phone&lang=zh)。[HOLD手機配對入口](https://iiilun.github.io/felt/?demo=1&scene=hold&step=phone&lang=zh)。正式流程從HOLD／BREATHE開場數據之後進入配對。使用PeerJS 1.5.5、PeerServer Cloud及ICE/TURN設定；配對憑證位於URL片段，每輪重建，且只接受一位控制者。

**尚未完成實體手機及跨行動網路驗證。** V6.3.0瀏覽器雙畫框測試已通過真正PeerJS資料通道：模擬陀螺儀可傾斜HOLD平台，平台資料同步至手機；模擬音訊強度可吹起BREATHE地球粒子。這次成功不等於iPhone／Android硬體授權或4G/5G測試通過。控制器仍標為測試版，保留手勢備用。

`dist/assets/phone-ice.json`可加入展場自己的短期TURN credentials；不要放伺服器API金鑰或私人TURN共用密鑰。未指定時包含PeerJS預設服務及Open Relay公開靜態驗證服務的TCP／TLS 443備援。這些共享服務不等同展場專用的可用性保證，實際跨網路連線仍需用展場Mac與手機行動網路驗證。

資料通道、校準及取消麥克風的測試在`tests/phone-controller.test.mjs`，平台物理、動作權限與地球沉降測試在`tests/phone-platform-earth.test.mjs`；瀏覽器測試頁與目前限制在`tests/fixtures/phone-browser/README.md`。PeerJS及QR Code函式庫的MIT授權附於`dist/vendor/`。

陸地輪廓使用Natural Earth 1:110m公開領域資料，排除南極，以等面積採樣構成數字地球。陸地圖形不是區域空污地圖，粒子數與高度不換算為死亡或濃度。詳見[手機平台與數據地球](research/v63-platform-and-earth.md)。
