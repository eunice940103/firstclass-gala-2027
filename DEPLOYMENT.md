# 部署指南（Google Workspace）

程式已完成，但以下授權及部署必須由 `marketing@firstclassrealty.ca` 帳戶執行。不要在聊天或 GitHub 貼密碼、OAuth token 或 QR 密鑰。

## 1. 建立 Apps Script

1. 以 **marketing@firstclassrealty.ca** 登入 Google。確認此帳戶有現有活動 Google Sheet 的編輯權限。
2. 在該 Sheet 選 **Extensions → Apps Script**，命名 `First Class Realty Gala 2027`。
3. 把本 repository `apps-script/` 中的檔案加入專案：
   - Script：`Code.gs`、`Core.gs`、`QrLibrary.gs`
   - HTML：`Index.html`、`Staff.html`、`Styles.html`、`ScannerLibrary.html`
4. 在 Project Settings 啟用顯示 `appsscript.json`，以本 repository 的同名檔案內容替換。保持 Toronto 時區。

也可以使用 Google clasp 上傳檔案，但要先以該 Google 帳戶完成 OAuth，並把 `.clasp.json` 留在本機，不可提交 GitHub。

## 2. 設定私密 Script Properties

Project Settings → Script Properties：

| 名稱 | 值 |
|---|---|
| `SPREADSHEET_ID` | 現有 Google Sheet 網址 `/d/` 與 `/edit` 之間的 ID |
| `STAFF_EMAILS` | `marketing@firstclassrealty.ca` |
| `ADMIN_EMAILS` | `marketing@firstclassrealty.ca` |
| `REGISTRATION_OPEN` | 先填 `false`，測試前改 `true` |
| `HERO_IMAGE_URL` | 可選：正式 Key Art 的 HTTPS 圖片地址（只放活動素材，不放私人檔案） |

從 editor 執行 `setup_`，按 Google 指示授權。它會驗證 `Guests` 欄位、自動產生 `TICKET_SECRET`，以及建立 `Audit` 分頁。**不要更改或刪除 TICKET_SECRET，否則已發出的 QR code 全部失效。**

不要把 `setup_` 改成沒有底線的公開函式。底線結尾的伺服器函式不允許由公開網頁呼叫。

## 3. 部署

1. **Deploy → New deployment → Web app**。
2. Execute as：**Me（marketing@firstclassrealty.ca）**。
3. Who has access：**Anyone**（公開登記需要此選項；如公司政策禁止，請 Workspace 管理員處理）。
4. 複製正式 `/exec` 網址。登記頁用這個網址；掃碼頁為同一網址加 `?page=staff`。
5. 更新程式後，使用 Manage deployments → Edit → New version，保留同一部署網址。

只有登記頁公開；掃碼、嘉賓查詢、寄信 API 均需工作人員驗證。不要把 Google Sheet 設成公開。

## 4. 必須先做的真實測試

使用你控制的 email、清楚標示為 TEST 的姓名：

- 提交兩名 TEST 嘉賓，確認有不同 Guest ID、相同 Group ID，狀態為 Pending/Hold，沒有自動寄信。
- 改為 Approved，但保持 Hold，寄信預覽應為零。
- 改為 Submitted，登入工作人員頁，預覽只列出兩名測試嘉賓。
- 確認發送兩封真實測試信；確認每封 QR 不同，email 沒有枱號，且顯示正確寄件帳戶。
- 手機掃碼：先設 Table 為 TEST-12，讀取後改為 TEST-35，再掃碼應顯示 TEST-35。
- 用兩部裝置掃同一人並確認入場，只有一次簽到；再次掃碼應提示已入場。
- 取消一位測試嘉賓後掃碼應拒絕；移除枱號後不應能確認入場。
- 測試 Safari/Chrome 鏡頭權限、手動輸入 Guest ID、登入失敗及登出。
- 在 600 人規模及預計同時掃碼裝置數下測試效能，記錄速度和 Google 配額。

完成後刪除 TEST 嘉賓行，保留審計紀錄；確認計數及正式名單才對外分享。測試前不要匯入真實嘉賓名單。

## 5. 正式素材

把之前提供的 Key Art 圖片放到你控制的公開素材位置，再設定 `HERO_IMAGE_URL`。原始活動圖片目前不在本 repository；現有金色 7 與軌道是暫用 CSS 視覺，不是已套用的官方 logo。若需要完全按三張素材排版，先補回原始檔。
