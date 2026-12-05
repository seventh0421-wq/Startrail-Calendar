# 星旅日誌 V2.4.0｜官方活動＋彩色月曆標籤（2026-12-05）

本版從 **V2.3.4** 完整專案接續開發。保留 Google 帳號切換、Firebase 好友邀請、原本的 +1／候補／職業排位，以及 Discord 機器人的公告與直接 +1 功能。

## 新增功能

- **📣 官方活動（由管理員手動整理）**：只有 `admin` 可以建立、編輯或移除；其他受邀好友可以查看。這是私人行事曆的分類，**不是官方資料來源或官方認證**。
- **官方活動不需報名**：全天日期範圍（單日或跨月／跨年），可附上 HTTPS 官方公告連結，不占名額、沒有 +1／候補／職業排位，也**不會發送 Discord 揪團公告**。
- **活動樣式自訂**：一般活動、記事、官方活動都能從六種調色盤顏色與 11 種圖示選擇。表單有即時預覽；資料保存在 Firestore `events.styleColor`／`events.styleIcon`。
- **手機／桌面月曆顏色真的生效**：月曆每個標籤有彩色背景、左側色條、圖示和精簡標題。顏色不只是下方圖例；同日過多日程時會顯示「還有 N 筆」。選擇日期後，側欄列出全部活動。
- **舊活動相容**：缺少 `styleColor`、`styleIcon` 的舊紀錄會依原分類自動給預設樣式，不需要遷移、修改既有報名紀錄或清空 Firestore。

## 安裝（目前從 V2.3.4 升級）

1. 下載 V2.4 更新 ZIP，解壓縮後以壓縮檔內的**同一路徑**替換 GitHub 專案 `startrail-calendar-v2/` 中的檔案。
2. 替換／新增：`api/domain.js`、`api/route.js`、`api/discord.js`、`public/index.html`、`package.json`、`test/official-visual.test.js`、`README.md`。
3. GitHub Commit 後，確認 Vercel Production 最新部署顯示 Ready；重新整理網站後，管理員的新增頁應出現「📣 官方活動 · 管理員」。
4. **不需新增 Firebase 欄位索引設定或環境變數**；保留既有 Firebase 和 Discord Token／Public Key／Channel ID。
5. 建立官方活動：選「📣 官方活動」→ 填標題、開始日期、結束日期（選填）、HTTPS 官方公告網址（選填）→ 自訂顏色／圖示 → 儲存。
6. 開啟月曆，確認活動期間每一天都有彩色標籤，點進詳情有公告網址但**沒有 +1**；在 Discord 揪團公告頻道不應多出公告。再測一場普通活動與既有 Discord +1，確定沒有被影響。

**既有活動類型不會自動轉為官方活動**。例如先前自己手打的「【官方】」普通活動仍會保留原分類與報名紀錄；避免破壞現有報名與 Discord 公告。若需要移入新分類，可在確認無須保留原活動報名資訊後，另建官方活動並處理舊活動。

## 開發／測試

```bash
npm install
npm run check
npm test
```

本地通過 **47 項 Node 測試**（包含原本 40 項與新增 7 項），也用模擬帳號和 API 在手機與桌面版瀏覽器操作測試：建立官方活動、保存視覺樣式、跨日顯示、公告連結及無報名按鈕。**尚未連接你正式的 Firebase／Discord 環境實測**，部署後請依上面的驗收流程確認。

隱私提醒：所有受邀好友都可以查看共用記事與官方活動，請避免在活動備註中填寫私人敏感資料。`FIREBASE_SERVICE_ACCOUNT_JSON` 與 `DISCORD_BOT_TOKEN` 必須繼續只保存在 Vercel 的伺服器環境變數，不能上傳 GitHub。

---

# V2.3.3 Google 多帳號登入修正（V2.3.2 後續）

本版修正「Google 自動選取上一次使用的帳號、未出現帳號清單」時無法使用 FF14 專用帳號的問題。

- 保留 Google 原生選擇帳號（`prompt: select_account`），每次建立新的 Provider。
- Google 的帳號選擇畫面由 Google 控制，不能保證一定顯示，因此新增 **指定 Google 電子郵件** 的備用入口；經 `login_hint` 引導至指定帳號，並在 OAuth 回傳後核對實際 email，不符合就拒絕進入私人行事曆。
- 重新登入時先顯示實際登入的 Google Email，要由使用者確認才進入行事曆。
- 換帳號先登出 Firebase，再由使用者另外點擊登入按鈕；避免非同步登出造成瀏覽器擋下彈窗。
- 不會要求在我們的網站輸入 Google 密碼，沒有新增後端 API 或動到活動／生日／DC 的資料。

## GitHub 部署方式

只需替換兩個檔案：`public/index.html`、`public/auth.js`（也可更新 `package.json` 版本和 README）。提交 GitHub，等 Vercel Production 顯示 Ready，最好強制重新整理或無痕測試。

## 使用者測試

1. 用多 Google 帳號的瀏覽器打開網站，點「選擇 Google 帳號登入」。若 Google 沒有讓選帳號，網站先顯示「Google 已驗證此帳號／目前登入：xxx」，不直接開私人行事曆。
2. 點「登出並更換 Google 帳號」，然後點「Google 沒有顯示帳號清單？指定電子郵件」，輸入**受邀 FF14 專用 Google Email** 再按驗證。
3. 完成 Google 驗證後，應進入專用帳號；若 Google 返回其他 email，網站會拒絕切換並提供重試。
4. 從個人資料頁也可「切換 Google 帳號」使用相同流程。
5. 確認原本建立的活動、+1 名額和 Discord 綁定仍維持在各自的會員身份下，沒有合併帳號。

如果 Google 帳號在裝置上尚未登入，Google 可能會要求在 Google 自己的網域上登入；請勿在星旅日誌輸入密碼。私人 Chrome 視窗和非 App 內建瀏覽器較適合排查。

## 驗證限制

已測試前端 UI 與 Firebase SDK 參數處理的本地模擬，以及既有 Node.js 測試；未使用真正的 Google 帳號登入正式網站，因此 OAuth 畫面仍須上線實測。

---

# V2.3.1 Discord 互動端點緊急修正

修正 `api/discord-handler-core.js` 內 `process` 參數遮蔽 Node.js `process.env` 導致 `ReferenceError: Cannot access 'process' before initialization`、Discord 端點驗證失敗的問題。

**從已部署 V2.3.0 升級：** 只需取出更新包裡的 `startrail-calendar-v2/api/discord-handler-core.js`，覆蓋 GitHub 同路徑並 Commit，等待 Vercel Ready，再回 Discord Developer Portal 儲存互動端點 URL。**不用更換任何金鑰、Firebase 設定，也不用動活動資料。**

新增一項回歸測試，直接模擬線上呼叫時由 `process.env` 載入公鑰的 PING，避免再次漏測。

---

# 星旅日誌 Startrail Calendar — V2.3.0｜記事與生日紀念日

專為 10 人以內 FF14 好友設計的共用行事曆：星空冒險風、手機優先、Google 登入與受邀會員權限、自由開團、+1／候補／坦補打職業志願／主揪排位，與 Discord 莫古力自動公告、綁定帳號、直接 +1。

**這份檔案尚未部署到你的 GitHub／Vercel；程式測試通過不代表已實測真實 Firebase／Discord。**

## V2.3.0 新功能：📌 記事

建立日程時選 **📌 記事**，可選：

- **🎂 生日**、**💗 紀念日**、**📌 一般記事**。
- 記事只需 **標題、日期**，可填備註；沒有開始／結束時間、集合地點、人數、+1、候補、職業分配。
- 支援 **只記錄一次**、**每年重複**。生日／紀念日預設每年重複，一般記事預設單次；都能自行修改。
- 例如「小花生日」2026/11/07，若每年重複，2027/11/07、2028/11/07 會自動出現在月曆。**不需要輸入朋友真實出生年份**；日期中的年份只是第一次顯示的年份。
- 閏年 2/29 的記事僅在閏年顯示，沒有偷偷改成 2/28。
- 首頁新增「近期記事與紀念日」，月曆新增粉色📌分類篩選；一般活動不受影響。
- **記事不會傳到 Discord 揪團公告頻道**，也不會出現報名按鈕。要加入提醒通知，後續需另外設計並取得好友同意。
- 建立者或管理員可以編輯或移除記事。「移除」是將狀態標記已取消（不直接刪除 Firestore 資料）。
- 已發布的普通活動與記事不能互相轉換，避免破壞既有報名；需要時另建一筆。

**隱私提醒**：這是共享行事曆，所有受邀成員都看得到記事。替朋友新增生日或其他私人紀念日之前，請先徵得當事人同意；不要在備註記錄敏感個資。

## V2.3 更新部署步驟（從 V2.2 升級）

1. 使用 `startrail_calendar_v2_3_notes_patch.zip` 的檔案，按照相同相對路徑覆蓋 GitHub 現有 `startrail-calendar-v2` 目錄。
2. GitHub Commit 後，等 Vercel 自動重新部署，確認 Deployments 狀態為 **Ready**。
3. **不必**重新設定 Firebase、Discord Bot Token、公開金鑰或 Vercel 環境變數，也不需要清空資料庫。
4. 登入網站 → **新增** → 選 **📌 記事** → 標題例如「小花生日」 → 選日期 → 選「🎂 生日」＋「每年重複」 → 新增日程。
5. 在月曆選「📌 記事」篩選，切換到下一年的相同月份，確認生日會再出現；點進去不應有 +1。Discord 公告頻道也不應新增一則揪團公告。
6. 再新增一場普通活動測試開團與 +1；確認原本的 Discord 公告、職業志願和排位功能仍正常。

## 本次更動檔案

```text
public/index.html          新增記事表單、月曆分類、首頁記事、記事詳情；背景輪詢由30秒改成2分鐘
api/domain.js             記事資料驗證、重複日期與禁止報名
api/route.js              只有受邀成員可儲存記事；不觸發 Discord 公告；額外抓取記事以保留多年紀錄
api/discord.js            防止記事誤觸 Discord 自動公告
package.json              版本 2.3.0
test/notes.test.js        新增記事核心測試
README.md                 本檔
```

## 技術備註

- 記事繼續儲存在 `events` Firestore collection，`category: 'note'`，無須變更 Firestore Rules。`allDay:true`；年度重複由前端產生虛擬顯示，不會每年複製一份資料。
- API 查詢最近 250 筆活動，另外依單欄位 `category=='note'` 讀取最多 100 筆記事，避免很久前建立的生日在多年後消失。這是小型好友群的設計；若將來記超過 100 筆，須增加分頁或獨立記事集合。
- 非編輯中、頁面可見時，每 2 分鐘自動更新；手動開團／+1 等操作仍會立即同步，切回視窗也會更新。這樣可降低免費 Firestore 讀取量。
- 目前不會在生日到來時發自動 Discord 提醒；未來可以增加明確的開關，並考慮朋友的隱私意願。
- 此版本延續 V2.2 的 Google／Discord 一次性綁定碼與互動端點，原本設定保持不變。

## 本地測試

Node.js 22 以上：

```bash
npm install
npm run check
npm test
# 如果你有完整的 Firebase .env.local，才需要下面的本機伺服器：
node --env-file=.env.local server.mjs
```

**安全**：`FIREBASE_SERVICE_ACCOUNT_JSON` 與 `DISCORD_BOT_TOKEN` 永遠不可放入 public 目錄、Commit 到 GitHub 或貼到聊天室。保留現有 Vercel Production 的環境變數即可。

本次共 **35 項自動化測試通過**，包含原有 Discord +1、候補、跨日與副本排位邏輯，及新記事／每年重複規則；並以 JavaScript 執行環境驗證記事月曆與卡片 HTML。尚未進行真實帳號跨裝置／實際 Discord 測試；上線後請依上方驗收步驟確認。


## V2.3.2：Google 帳號確認與切換

- **每次重新開啟／重新整理網站**：如果 Firebase 已記住上一個 Google 帳號，先顯示目前帳號（電子郵件），由使用者選「繼續使用目前帳號」或「選擇其他 Google 帳號」；不會直接載入私人行事曆。
- **未登入時**：顯示「選擇 Google 帳號登入」。
- **已進入網站時**：個人資料頁可以點「切換 Google 帳號」；「登出 Google 帳號」仍保留。
- **帳號切換**：利用現有 `public/auth.js` 的 `GoogleAuthProvider` / `prompt: 'select_account'`；不需要新增 OAuth 憑證、修改 Firebase、Vercel 環境變數或資料庫。
- Google 帳號如果尚未受邀，仍會被伺服器拒絕存取；透過切換帳號可以重試。
- 帳號切換不會合併不同 Google UID 的個人資料，也不會修改既有活動與報名。

### 手動測試流程

1. 已登入的朋友重新整理頁面，應先看到自己的 Google Email 與「繼續／切換」選項。
2. 點「繼續」應回到活動列表，不需要重新授權 Google。
3. 在「個人資料」點「切換 Google 帳號」，應開啟 Google 帳號選擇視窗。選另一個**已受邀**帳號後，個人頁應顯示新 Email。
4. 若不小心選了未受邀帳號，應顯示無權存取的訊息且仍可再次「選擇其他 Google 帳號」。
5. 使用手機瀏覽器時，若彈出視窗遭攔截，請允許此站點的 Google 登入彈出視窗，或使用正常瀏覽器而非 App 內建瀏覽器。

注意：本次僅修改前端登入畫面及選擇流程；前述 36 項自動化測試與 2 個模擬瀏覽器登入流程均通過，尚未使用實際 Google 帳號在你的正式網址測試。


## V2.3.4 登入按鈕修正（2026-11-16）
- 修正指定 Google 電子郵件後，若 Firebase 還記得先前帳號，第一次送出只登出、未立即打開登入視窗的體驗問題。
- `login_hint` 現在與 `prompt: 'select_account'` 同時使用：前者提示希望登入的信箱，後者要求 Google 顯示選擇帳號的畫面。Google 仍保留最終介面決定權，不能保證在每種瀏覽器下都顯示清單。
- Google 登入視窗被阻擋／無法開啟時，頁面顯示具體的錯誤說明和複製網址的操作。對於 Discord、LINE 等內建瀏覽器，請在 Chrome、Safari 或 Edge 開啟。
- 僅更新 `public/index.html` 和 `public/auth.js`，不需更改 Firebase/Discord 金鑰、Firestore 或 Vercel 環境變數。
- 若更新 GitHub 後仍見舊畫面，先檢查 Vercel 最新 Production Deployment 為 Ready，並用新分頁或無痕視窗測試。
- 注意：已有私人 Google 帳號登入瀏覽器並不代表 FF14 專用帳號會自動獲得行事曆權限，該 Google 電子郵件仍須先受邀。
