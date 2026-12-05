# felt · V6.1.0 標誌動畫

## 編排依據

- [IBM Design Language: Tips and techniques](https://www.ibm.com/design/language/animation/tips-and-techniques/)：簡單構圖可承載更有表現力的動作，動與靜交替形成節奏。
- [Material: Duration and easing](https://m1.material.io/motion/duration-easing.html)：依移動與面積變化調整速度，使用連續、非對稱的加減速。
- [Material: Choreography](https://m1.material.io/motion/choreography.html)：用共享物件保持轉場的視覺焦點與連續性。
- [Google Design: Evolving the Google Identity](https://design.google/library/evolving-google-identity)：以既有標誌的幾何元素發展動態識別，而非額外加裝飾。

## felt實作

沿用作者黑點→直線→向右展框→轉面露出logo的原概念。將圓點與直線合為同一個膠囊形，取消兩圖互換造成的斷點。三條其餘框線錯開起筆；展開尚未完全停住便開始轉面，配合單次弧線傾角、輕微推進及字標裁切揭露，最後保留閱讀停頓。Bezier同時反解時間軸，沒有循環回彈。

主段3.65秒，交接1.05秒。logo沿同一軌跡縮至英文語言方塊；出入物件共用世界位置、尺寸、旋轉及景深，調整透視中心，防止3D物體用2D縮放造成非等比變形。其他語言從中央錯開散向既有配置。方塊尺寸固定，縮放與移動由3D transform執行；框線與字標維持向量。相機啟動、權限與手勢管線未更動。

## 驗證

323項測試通過；包含動態連續、有界、無跳變、減少動態與三種視窗的交接落點。實際瀏覽器檢查造形、旋轉、字標、交接中間畫面與完整播放。一次本機預覽播放記錄280個暖機後影格，p95 16.8ms，無超過33ms間隔；這不是實體鏡頭或所有裝置的效能保證。固定畫面與播放檢查頁保留在`tests/fixtures/brand-browser/`，不部署至正式網站。
