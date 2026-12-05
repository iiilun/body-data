# felt V6.3.0 — 手機平衡平台與數據地球

## HOLD

手機螢幕朝上，以DeviceOrientation beta／gamma取得相對傾角。iOS權限在原始點擊內要求；非同步權限晚到時仍檢查是否已取消。約1.1秒穩定且接近水平才完成校正，直橫向改變後重新校正。缺少事件逾8秒顯示錯誤；900ms無有效遞增封包即暫停，不保留舊角度。角度限幅±0.65rad並經85ms平滑。

桌面以120Hz固定步長計算平台局部重力、落體、支撐堆疊、同高碰撞和開放邊緣滑落。傾斜降低的邊即為資料滑動方向。至多90塊，落出視野即回收；無額外無界求解器。資料卡用離屏文字材質與透視細分平面繪製，保持文字及厚度。

桌面為唯一物理來源，每80ms傳遞當前方塊ID、位置、大小、數字及標題。手機驗證有限值、長度、數量與時間順序，再插值成俯視圖。手機不重算物理，避免兩個世界漂移。HOLD使用felt-tilt-v1配對協定；BREATHE維持felt-blow-v1，均需本輪128bit憑證。

## BREATHE

使用Natural Earth的1:110m陸地多邊形、排除南極，等面積球面採樣18500點，陸地留下4900個數字粒子。每顆有固定經緯度與原始資料ID，球體有陰影、地平線遮蔽和緩慢旋轉；沒有人體影像。

吹氣以有上限的發射預算揚起少部分表面數字，全球同時離地約14%封頂；持續吹會消耗可用能量，停吹才慢慢回復。隨機化巡訪起點，避免只吹起北半球。徑向彈簧與阻尼讓數字逐漸回到原經緯度，材料總量不變。吹氣將角速度由0.055提升至最多約0.255rad/s，停止後柔和恢復。地理形狀僅是藝術造型，不是分區空污資料；互動不代表消除死亡或污染。

投影點緩存重用，減少每幀數千物件建立；數字仍用圖集繪製。新主要數據出現後4秒內逐步更新貼地數字，離地舊數字不被立即替換。

## 驗證

347項自動測試通過（V6.3開發階段），包含30/60/120Hz結果比較、平衡累積、傾斜方向、斷線失效、感測權限拒絕、晚到取消、校正、手機鏡射驗證、粒子守恆及沉降。

1440×900實際瀏覽器看過黑球陸地／主要資料與立體平台。雙iframe測試使用真正PeerJS Cloud與資料通道：HOLD由合成傾角校正倒數進入活動，TILT RIGHT使平台傾斜且資料滑落，手機同步平面數據；BREATHE由合成寬頻音訊校正後，BLOW使地球數字揚起。雙向通道成功。沒有使用實體手機、實際麥克風或行動網路，因此仍標測試版。

測試替身與測試按鈕只存tests/fixtures；發布前移除dist的臨時QA頁。保留原始手勢備用入口。桌面手機活動不需要人體去背，活動中暫停不必要推論；選單及其他關卡維持原鏡頭流程。

## 來源

- [W3C Device Orientation and Motion](https://www.w3.org/TR/orientation-event/)：裝置座標、權限與角度定義。
- [Apple DeviceOrientationEvent](https://developer.apple.com/documentation/webkitjs/deviceorientationevent)：以相對初始值追蹤方向。
- [Natural Earth land GeoJSON](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson)。
- [Natural Earth授權](https://www.naturalearthdata.com/about/terms-of-use/)：公開領域。
- PeerJS／Open Relay依V6.2研究記錄，測試成功不代表共享服務具有展場可用性保證。
