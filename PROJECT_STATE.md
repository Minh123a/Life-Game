# PROJECT_STATE — LIFE GAME

## 3.35.0 (2027-01-02): Sảnh game
- Xong: bước 1 của hướng "A. Sảnh game": sảnh ở đầu Dashboard.
- Chưa giải quyết: các trang bên trong vẫn kiểu cũ; chưa gộp mục; nền là ảnh Our City làm mờ, chờ ảnh riêng; chưa thử điện thoại thật.
- Bước tiếp theo: Minh xem ảnh, đồng ý thì gộp lên trang thật.

## 3.33.0 (2027-01-02): Video ở Achievement
- Xong: video nhân vật cũ ở trang Achievement. Chưa giải quyết: chưa thử điện thoại thật.
- Bước tiếp theo: Minh xem ảnh rồi gộp.

## 3.32.0 (2027-01-02): Hiếu, Vi làm hình đại diện
- Xong: `assets/duo/`, `js/ui/duo.js`, `css/duo.css`.
- Chưa giải quyết: chưa thử điện thoại thật; chuyển động chỉ 2D.
- Bước tiếp theo: Minh xem ảnh, đồng ý thì gộp lên trang thật.

## 3.31.0 (2027-01-02): Kế hoạch Career và Cài đặt
- Xong: 5 tab kế hoạch trong Career, trang Settings.
- Chưa giải quyết: chưa có tiếng Anh; việc xong và Pomodoro chưa cộng EXP; việc của Career tách riêng với Goals; chưa thử điện thoại thật.
- Bước tiếp theo: Minh đã duyệt đưa lên trang thật (2027-01-02); thử trên điện thoại thật.

## 3.30.0 (2027-01-02): Finance gọn thêm
- Xong: 6 chỗ gọn Minh đã chọn (soi bằng evon:ui-ux).
- Chưa giải quyết: chưa thử điện thoại thật, Safari, dữ liệu thật, trạng thái đã đăng nhập. HISTORY, OVERVIEW chưa đổi.
- Bước tiếp theo: Minh đồng ý thì gộp lên trang thật.

## 3.29.0 (2027-01-02): Finance gọn hơn
- Xong: gập bớt PRESENT và Tài sản & Quỹ, bỏ phần lặp.
- Chưa giải quyết: chưa thử điện thoại thật, Safari, dữ liệu thật. HISTORY, OVERVIEW chưa đổi.
- Bước tiếp theo: Minh đã duyệt đưa lên trang thật (2027-01-02); thử trên điện thoại thật và chỉnh theo phản hồi.

## 3.28.0 (2027-01-02): Finance nền đen
- Xong: `css/finance-night.css`, chỉ áp dụng cho giao diện tối.
- Đã duyệt đưa lên cùng 3.29.0.

## 3.27.0 (2027-01-02): Nhân vật 3D
- Xong: `js/game/hero3d.js`, `js/game/heroLobby.js`, `assets/hero/*.glb` (khoảng 6 MB, chỉ tải khi mở Character).
- Chưa giải quyết: cấp và EXP dùng chung cho hai người; giáp dựng bằng hình khối; chưa thử điện thoại thật.
- Bước tiếp theo: Minh xem ảnh rồi gộp.

## 3.26.0 (2027-01-02): Finance bố cục dashboard
- Xong: xếp lại 4 tab Finance (`css/finance-dash.css`), không đổi dữ liệu và công thức.
- Chưa xong: chờ Minh xem ảnh và đồng ý mới gộp; chưa thử Safari, điện thoại thật; chưa dùng Chart.js (thư viện do nhánh khác thêm).
- Bước tiếp theo: Minh xem PR, gộp, rồi chỉnh theo phản hồi.

**Ảnh, video dùng chung (2027-01-02):** xem `js/life/mediaCloud.js`. Chưa giải quyết: phải Publish Rules; video trên 15 MB chỉ ở một máy; chưa thử Gmail thật. Bước tiếp: gộp PR, Publish Rules, hai người thử.

## 3.24.0 (2027-01-02): Our City nâng cấp
- Xong: nhân vật chi tiết hơn, nhẹ hơn trên điện thoại, nền theo giao diện.
- Chưa giải quyết: chưa thử điện thoại thật; app vẫn có hai bản Three.js.
- Bước tiếp theo: Minh mở trên điện thoại thật, báo nếu giật.

## 3.23.0 (2027-01-02): Phần thưởng EXP và trang bị
- Xong: mở khóa trang bị tính từ Level (`js/game/rewards.js`), không lưu thêm dữ liệu; mỗi máy nhớ cấp đã xem ở `LIFE_GAME_UI_V1`.
- Chưa giải quyết: chưa thử điện thoại thật. Huy hiệu mới khi đạt sẽ cộng vào Power.
- Bước tiếp theo: Minh xem ảnh rồi gộp.

## 3.22.0: giao diện RPG và hoàn thiện các mục
- Chưa giải quyết: EXP chưa tính cho bài tập, cân nặng, khóa học (phần thưởng EXP làm riêng).
- Bước tiếp theo: Minh xem trên điện thoại thật.

## 3.21.0 (2027-01-02): Nền tối và thành phần kiểu Arc UI (nhóm 1)
- Xong: `css/theme-dark.css` sinh bằng `python3 tools/gen_dark.py` (chạy lại sau khi sửa CSS các mục), `css/arc.css`, `js/ui/arc.js`.
- Xong cả nhóm Dashboard, Finance, Knowledge (`finSavingCalc.js` là máy tính thử, không ghi dữ liệu Finance). Chưa giải quyết: chưa thử điện thoại thật; PR 31 đổi bố cục Finance nên sẽ cần ghép tay.
- Bước tiếp theo: Minh xem ảnh rồi gộp.

## 3.20.0 (2027-01-02): Our City
- Xong: mục Our City (`js/city/`), 13 công trình, tiến độ đọc từ Finance, đồng bộ qua `life`.
- Chưa giải quyết: chưa thử điện thoại thật; app dùng hai bản Three.js (PRESENT r170, Our City 0.188); nhân vật còn đơn giản.
- Bước tiếp theo: Minh xem trên điện thoại thật rồi chỉnh.

## 3.17.0 (2027-01-02): EXP và Dashboard kiểu idle
- Xong: EXP từ hoạt động thật, rương tích dần, nhiệm vụ hôm nay. Luật điểm ở `js/game/expData.js`.
- Chưa xong: phần thưởng theo cấp, trang bị đổi theo level; chưa thử trên điện thoại thật.
- Bước tiếp theo: Minh dùng vài ngày rồi chỉnh điểm trong `RULES` và `IDLE`.
> Cập nhật: 2026-12-31 · Phiên bản code: **v3.16.0** (v3.15.0: khu phố 3D phóng gần, nhà cho thuê cao dần, nhân vật 3D dựng sẵn · v3.14.1: nói rõ khi kho chung chưa có dữ liệu · v3.14.0: dữ liệu Finance dùng chung, đăng nhập Google · v3.13.0: khu phố có nhà cho thuê, khách, Quỹ 1 và Quỹ 2, tiền công chia 26 ngày · v3.12.0: giao diện mới cho Tài sản & Quỹ · v3.11.0: bỏ tab FORECAST, dự kiến 3 tháng có Thu, Chi, Còn lại · v3.10.1: sửa ngày bị lùi khi đồng bộ · v3.10.0: một trang Tài sản & Quỹ, sửa lỗi mất dữ liệu · v3.9.0: trang tổng quát · v3.8.0: giá vàng bạc theo số chỉ · v3.7.0: dọn mục cũ, xóa nhiều và khôi phục · v3.6.0: hai quỹ chi tiêu tự trừ theo danh mục · v3.5.0: sao lưu Finance ra Google Sheet mới · v3.4.0: gộp ASSETS và FUNDS thành tab Tài sản & Quỹ · v3.3.0: khu phố 3D sang PRESENT, sửa loại vàng bạc · v3.2.0: khu phố 3D trên Dashboard · v3.1.0: Finance tối giản, ấn vào mới hiện chi tiết · v3.0.0: Finance nối 6 mục, giao diện mới · v2.22.0: gộp Quỹ và Mục tiêu, sổ Mừng cưới · v2.21.0: Finance PRESENT và FUNDS mới · v2.20.0: Bảo vệ dữ liệu + hai ô nhập Hiếu/Vi · v2.18.0: Experience Google Drive · v2.17.0: Experience v1.0 · v2.15–2.16.1: Goals Planner v3 + Weekly Table + 3-Month Calendar · v2.11–2.14.0: Premium UI GĐ1–GĐ4 · v2.10.0: Development Center · v2.9.0: Sky/Weather Hero · v2.3–2.8.0: Finance lõi + Accounts/Transactions + Plans/Debts · v2.7.0: Relationships · v2.1–2.2.0: Hero Profile + Command Dashboard)

**Bản 3.16.0 (2027-01-02):** `js/life/` (dùng chung mọi mục, bộ sưu tập `life`), `js/home/` (Hôm nay), `finClose.js` (Chốt tháng), `css/theme-light.css`, `sw.js`. Chưa giải quyết: phải Publish lại Rules; ảnh/video và Development Center chưa dùng chung; chưa thử điện thoại thật. Bước tiếp: gộp PR, Publish Rules, hai người đăng nhập thử.

**Knowledge (2026-12-31):** `js/knowledge/` + `css/knowledge.css`; dữ liệu `modules.knowledge.items` (link cũ vẫn ở `links`), ảnh trong IndexedDB `lifegame-experience-media`. Chưa giải quyết: chưa đồng bộ hai máy, chưa thử phát video thật. Bước tiếp: thử trên điện thoại.

**Finance dùng chung, Phase 7 (2027-01-01):** Firebase Auth và Firestore. `finCloud.js` (đăng nhập, gửi, nhận), `finCloudSync.js` (so ba bản), `finCloudPlan.js` (đối chiếu lần đầu), `finCloudUi.js`, cấu hình ở `js/cloud/fireConfig.js`, luật ở `firebase/firestore.rules`. Chưa giải quyết: chưa thử đăng nhập Google thật, 43 mục `plans` của bản cũ chưa nằm trong phần chuyển, các mục ngoài Finance chưa dùng chung. Bước tiếp: điền `members` trong Firebase, thử hai Gmail thật, rồi Phase 8.

**Hai quỹ chi tiêu, Phase 4 (2027-01-01):** quỹ chọn theo danh mục ở `fundFor`, `autoFund` (`finCalc.js`), phần tự chỉnh ở `finance.catFund`. Số dư quỹ luôn tính lại từ giao dịch nên không trừ hai lần. Chưa giải quyết: khoản chi cũ chưa trừ quỹ chờ xác nhận trên trang; cấu hình chỉ sang máy kia khi đã bật đồng bộ. Bước tiếp: Phase 5, vàng bạc và giá thị trường.

**Mục cũ, Phase 6 (2027-01-01):** `oldItems`, `binItems` (`finCalc.js`), cửa sổ `V.old`. Chưa giải quyết: mỗi máy chưa bật đồng bộ phải tự dọn. Bước tiếp: Phase 5, vàng bạc và giá thị trường.

**Vàng bạc, Phase 5 (2027-01-01):** `finGold.js` (tính), `finPrice.js` (lấy giá). Chưa giải quyết: bạc nhập tay, chưa có giá Phú Quý và PNJ. Bước tiếp: Phase 7, đăng nhập Gmail và Firebase, cần dự án Firebase của Minh.

**Dữ liệu an toàn (v3.10.0):** mười quỹ gốc không bao giờ bị đồng bộ gỡ; `store.js` gộp ba bản khi tab khác đã lưu. Chưa giải quyết: xóa dòng khác trực tiếp trên Sheet vẫn làm dòng đó bị gỡ khỏi app (có cảnh báo và khôi phục được); tài khoản, tài sản, nợ chỉ nằm trên một máy khi chưa bật đồng bộ.

**Dự kiến (v3.11.0):** `forecast` (`finCalc.js`), `finPlanPaste.js`, `monthPlan` (`finDrill.js`). Chưa giải quyết: máy còn chạy bản cũ hiểu dòng "Đóng quỹ" là khoản chi, cần tải lại trang. Bước tiếp: Phase 7.

**Trang tổng quát (2027-01-01):** `css/finance-board.css`, `finBoard.js`, `finBoardData.js`. Chưa giải quyết: chưa chọn được khoản nợ nào nhận tiền Quỹ 3 trước. Bước tiếp: Phase 7.

**Khu phố 3D (v3.15.0):** `people3d.js` (nhân vật), `makeRent().progress` (nhà), `focus()` trong `street3d.js`. Chưa giải quyết: ngày khởi công 1/12/2026 là giả định, chưa thử điện thoại thật. Bước tiếp: Minh xem và chỉnh.

## 1. Kiến trúc hiện tại
Web tĩnh, JS ES modules, thư viện ngoài ở `js/vendor/`: Three.js (chỉ Finance PRESENT) và Firebase 12.19.0 (chỉ tải khi đã có cấu hình), không có bước build (chạy qua static HTTP server hoặc Vercel). Dữ liệu ở localStorage khóa `LIFE_GAME_V2` (và các khóa phụ `LIFE_GAME_UI_V1`, `LIFE_GAME_WEATHER_V1`, `LIFE_GAME_CLOUD_V1`, `LIFE_GAME_GOALS_BACKUP_V1`; ảnh/video Experience ở IndexedDB `lifegame-experience-media`).
```
index.html         nạp css/style.css, css/ui-system.css, js/app.js
css/style.css      style nền tảng + các module cũ
css/ui-system.css  design tokens (--ds-*), components (.ds-*), khối GĐ4
js/data.js         cấu hình 11 module, ATTRS, BADGES, hằng số EXP, defaultState()
js/backup.js       sao lưu đầy đủ, nhập file JSON
js/store.js        state, commit(), gain(), level/attributes/badges, migrate v1, JSON I/O
js/views.js        Character, Achievement, khung module chung (Quests/Notes/Links)
js/app.js          điều hướng, sidebar/header, sự kiện click/change/keydown
js/version.js      VERSION, RELEASE_DATE, RELEASES
js/ui/             home.js, ambient.js, components.js, nav.js, prefs.js, widgets.js
js/finance/        engine.js, finData/Seed/Overview/Pages/AccTx/Plans/PlanActions/Actions/Charts/Insights/View
js/goals/          goalsData.js, goalsActions.js, goalsView.js, goalsStyle.js
js/experience/     expData.js, expMedia.js, expCloud.js, expActions.js, expView.js, expStyle.js
js/relationships/  relData.js, relActions.js, relView.js
js/dev/            devData.js, devSeed.js, devActions.js, devView.js
js/street/         streetData.js (số liệu), skyLight.js (ánh sáng), street3d.js (cảnh), streetLife.js (người qua lại, nhà đang xây, thời tiết), streetHero.js (nhãn, thẻ)
js/weather/        clock.js, sky.js, skyHero.js, weatherService.js
js/cloud/          driveApi.js (OAuth Google Drive độc lập app)
```
Công thức: Level nhân vật = totalExp ÷ 80 · Level module = EXP module ÷ 100 · Attribute = tổng Level các module liên quan (`ATTRS`).

### Bản đồ Module → File chính → State key (tiết kiệm token)
| Trang (`state.nav`) | File chính | State key / Ghi chú |
|---|---|---|
| `dashboard` | `js/ui/home.js`, `js/weather/skyHero.js`, `js/street/` | Đọc `state` + `LIFE_GAME_UI_V1` + `LIFE_GAME_WEATHER_V1` |
| `character`, `achievement` | `js/views.js`, `js/store.js` | `state.character`, `state.modules`, `state.history` |
| `finance` | `js/finance/finView.js`, `finActions.js`, `finEntry.js` (hai ô nhập), `finSheets.js` (đồng bộ gộp), `finCalc.js` (mọi công thức), `finPresent.js`, `finWealth.js` (tab Tài sản & Quỹ, dùng khung của `finAssets.js`, `finFunds.js`), `finMoney.js` (cửa sổ + hành động `hvm*`), `hvModulesA/B.js` | `state.finance` (action: `finAction`) |
| `goals` | `js/goals/goalsView.js`, `goalsActions.js`, `goalsData.js` | `state.goalsPlanner` (action: `goalsAction`) |
| `family` (Relationships) | `js/relationships/relView.js`, `relActions.js` | `state.relationships` (action: `relAction`) |
| `experience` | `js/experience/expView.js`, `expActions.js`, `expMedia.js`, `expCloud.js` | `state.experience` + IndexedDB + `LIFE_GAME_CLOUD_V1` (`expAction`) |
| `development` | `js/dev/devView.js`, `devActions.js`, `devData.js` | `state.dev` (action: `devAction`) |
| `health`, `career`, `knowledge`, `assets`, `journal` | `js/views.js` (`renderModule`) | `state.modules[id]` (Quests / Notes / Links chung) |

## 2. Trạng thái từng hạng mục
| Hạng mục | Trạng thái |
|---|---|
| Khung 11 module + Dashboard (`renderHome`) + Sidebar/Mobile Nav | Đã làm (`v2.13.0`–`v2.14.0`), đã test Chromium |
| Quests / Notes / Links dùng chung (Health, Career, Knowledge, Assets, Journal) | Đã làm, chạy ổn trên `views.js` |
| Character + Achievement (6 huy hiệu) + Migration v1 → v2 | Đã làm, đã test script & Chromium |
| Finance (`v2.19.0`: Tái cấu trúc 4 mục OVERVIEW / PLAN / TRANSACTIONS / HISTORY) | Đã hoàn thành 4 mục chính; giữ nguyên dữ liệu cũ `state.finance` |
| Goals (`v2.16.1`: 3 bảng tuần/hoàn thành + lịch 3 tháng + bảng chi phí tuần) | Đã làm lõi v3.1.1, đã test Chromium |
| Relationships (`v2.7.0`, id `family`) | Đã làm lõi (chưa có Relationship Score, nhắc sinh nhật, lọc, liên kết Finance) |
| Experience + Google Drive (`v2.18.0`) | Đã làm v1.1.0 (chưa test Google thật, chưa đồng bộ metadata đa thiết bị) |
| Development Center (`v2.10.0`) | Đã làm, đã test Chromium |
| Premium UI Overhaul GĐ1–GĐ4 (`v2.14.0`) | Đã làm GĐ1–GĐ4; còn GĐ5 (keyboard nav, rà Light mode, FPS) |
| Health, Career, Knowledge, Assets, Journal giao diện riêng | **Chưa làm** |
| Ảnh nhân vật RPG (`./assets/characters/girl.*`) | Chủ dự án lưu ngoài gói ZIP để nhẹ file (máy/repo thật vẫn trỏ `./assets/characters/`) |

Career (roadmap): đã làm, file `js/career/careerView.js`, dữ liệu `modules.career.roadmap`; chưa đồng bộ giữa hai máy. Bước tiếp: điền các bước thật.

## 3. Kiểm thử
- Đã chạy: kiểm tra cú pháp JS; script Node giả lập localStorage để thử migration, cộng/trừ EXP, lưu, và render các view.
- Đã chạy thêm (v2.1.0): Chromium headless (Playwright) cho trang Character, điều hướng, lưu/tải lại, mobile 390px, console.
- **Chưa chạy:** Vercel sau deploy, điện thoại thật, các tab Notes/Links trong từng module.

## 4. Vấn đề đã biết
- Dữ liệu chỉ nằm trong trình duyệt: đổi máy/xóa cache sẽ mất nếu không "Xuất JSON".
- Quest cũ được chuyển sang module mới theo bảng ánh xạ (wealth→finance, strength→health, housing→assets, entertainment→experience); các quest ở Stat cũ như dexterity/vitality/energy chưa được chuyển.
- `finance-module.js` (v1.x, key `LIFE_GAME_FINANCE_ERP_V1`) và link Google Sheet chi tiêu chưa được tích hợp vào v2.
- Bản Library cũ có KPI tài chính tháng 11 ghi cứng (5.204.000 đ...) — cần xác nhận có phải số thật trước khi đưa sang Finance.

## 4a. RELATIONSHIPS (Phase 4, đã làm phần cốt lõi)
- Module id nội bộ `family` (hiển thị "Relationships / Mối quan hệ"). Dữ liệu: `state.relationships` {people[], events[], helps[], scores[] (dự phòng), ui}. Chưa làm: công thức Relationship Score, nhắc sinh nhật, tìm kiếm/lọc người, liên kết khoản cho vay ↔ Finance.

## 4b. FINANCE (Phase 2) — trạng thái
- Xong: khung + sidebar 12 module + Overview, **Recurring** (thu nhập định kỳ + chi phí cố định, CRUD), **Settings** (lịch làm việc, tiền tệ), Live Earnings. Chưa làm: Transactions, Accounts, Vaults, Analytics, Debts, Budgets, Assets, Goals, Reports (đang là màn hình giữ chỗ).
- v2.6.0: Plans (kế hoạch chi, `finance.plans`), Debts (công nợ + lịch sử trả, `finance.debts[].history`), seed 1 lần từ bảng cũ (`finance.seeded`, `seedKey`), xuất/nhập JSON + CSV. Giao dịch `borrow`/`debt_pay` không tính vào thu/chi. Việc còn chờ người dùng: xác nhận 2 chênh lệch số tổng hợp (xem CHANGELOG 2.6.0 Notes). Chưa có: tab Transactions đầy đủ, Accounts đầy đủ, nợ kiểu cho vay, nhóm tuỳ chỉnh.
- **v2.8.0:** Accounts (CRUD, số dư, xem giao dịch theo tài khoản) và Transactions (CRUD thu/chi/chuyển, lọc, tìm kiếm) đã dùng được, trong `js/finance/finAccTx.js`. Giao dịch có `planId`/`debtId`/loại `borrow`/`debt_pay` bị khóa sửa/xóa ở Transactions. Còn là giữ chỗ: Vaults, Analytics, Budgets, Assets, Goals, Reports.
- Overview (v2.5.0) đã có: Health Score, Net Worth Trend, Cash Flow, Asset Allocation, Monthly Forecast, Goals, Upcoming, Quick Actions. Nhập nhanh tạo được tài khoản đầu tiên và giao dịch thu/chi/chuyển; quản lý đầy đủ sẽ ở Accounts/Transactions. Công thức điểm sức khỏe nằm trong `js/finance/finInsights.js`.
- Lộ trình đặc tả Wealth Command: lát 1 xong (engine + Live Earnings + Fixed expenses). Lát 2: Accounts + Transactions (xác nhận đã trả, tránh tính trùng lịch với giao dịch thật). Lát 3: Purchase Planner (Goals/Vaults: ưu tiên, phụ thuộc, giờ làm cần thiết, xác nhận mua). Lát 4: Cash Allocation + Timeline. Lát 5: Claude Financial Context (xuất/nhập JSON, CSV, copy context) trong Settings.
- Quy ước tiền: số lưu dạng số thập phân 2 chữ số, cộng bằng số nguyên ×100; thu nhập định kỳ = `recurring` với `kind: income`, chi cố định = `kind: expense`.
- Schema `state.finance` (mọi module dùng chung): `accounts[{id,name,type:cash|bank|ewallet,balance}]`, `transactions[{id,date,type:income|expense|transfer,amount,accountId,toAccountId?,category,note}]`, `vaults[{id,name,target,saved,deadline?}]`, `debts[{id,kind:borrow|lend,party,principal,paid,due?}]`, `assets[{id,type,name,value}]`, `goals[{id,name,target,current,deadline?}]`, `recurring[]`, `budgets[]`, `settings{theme}`, `tab`.
- Quy ước: số dư tài khoản = số dư đầu kỳ + giao dịch; Vaults là phần tiền trích từ Accounts nên không cộng thêm vào tài sản ròng.
- Dữ liệu `legacy/finance-module.js` (khóa `LIFE_GAME_FINANCE_ERP_V1`) chưa được di chuyển; cần xem file đó trước khi viết migration.
- Đề xuất thứ tự tiếp: Accounts → Transactions → Vaults/Goals → Debts → Budgets → Recurring → Assets → Analytics → Reports → Settings.

## 4c. FINANCE v2.21.0 (đọc mục này trước, mục 4b là bản cũ)
- **Quy tắc tiền:** tiền thật nằm ở `accounts[]` và `assets[]`. Quỹ là phần tiền dành riêng, KHÔNG cộng vào tài sản. Đóng quỹ không phải chi. Sổ tiết kiệm có `fundId` là nơi giữ tiền của quỹ đó. Mọi tab lấy số từ `finCalc.js`.
- Số dư = số lúc khai báo (`openingDate`, `openingTs`) + các khoản ghi sau đó. `funds[].saved` chỉ là bản sao của số dư tính được, để Sheet đọc.
- **Chưa giải quyết:** tài khoản, tài sản, nợ, ngân sách và định mức quỹ cố định chưa đồng bộ giữa hai máy (`Code.gs` chưa có bảng); tài khoản và khoản nợ gắn với giao dịch cũng vậy. Mã quỹ của HISTORY được gửi kèm trong ghi chú `[Quỹ: …]`. Lãi tiết kiệm chỉ là dự kiến, khi nhận phải ghi Thu. Chưa thử Google Sheet thật.
- **Đồng bộ (v2.21.1):** quỹ ở tab `APP_FUNDS`; tab `FUNDS` là bảng tự kẻ, không dùng. `Code.gs` version 2 phải được dán lại vào Apps Script. Còn thiếu: tài khoản, tài sản, nợ, ngân sách chưa có tab.
- **v2.22.0:** FUNDS gộp WISHLIST, mục tiêu là một phần tử của `funds[]`; `wishlist[]` chỉ còn là dữ liệu cũ (`migrateWishlist`). Tiền mừng cưới nhận ra bằng danh mục (`isGift`, `isGiftBack` trong `finCalc.js`), luôn thuộc quỹ `fund_muncuoi`. Cột `note` của tab HISTORY phải có thì khoản chi từ quỹ mới khớp giữa hai máy.
- **v2.23.0, 10 quỹ:** thứ tự ở `FUND_ORDER` (`finCalc.js`); mã quỹ không theo số (`fund_tietkiem` là Quỹ 5, `fund_trano` là Quỹ 3). `setupFunds` xếp lại mỗi quỹ một lần. Món nằm trong Quỹ 6 đến 9 theo `parentOf` (đã chọn, hoặc đoán theo tên) và dùng tiền của quỹ đó. Khoản gửi tiết kiệm là dòng `fundLogs` có `[Gửi TK {…}]`, được cộng vào tài sản; đừng khai báo lại cùng khoản đó trong Tài sản. Quỹ mặc định theo danh mục: `CAT_FUND`.
- **v2.24.0:** FUNDS có bảng đóng theo tháng và bảng mức đóng (`monthCard`, `quotaCard` trong `finFunds.js`). Số liệu lấy từ `fundLogs`; khoản "Quỹ chung" ghi tay trong HISTORY không được tính. Google Sheet thật chưa có tab `APP_FUNDS`, `FUND_LOGS` (31/12/2026), nên quỹ chưa đồng bộ giữa hai máy cho tới khi dán `Code.gs` bản 2.
- **v2.25.0:** vàng, bạc có `cost`, `buyDate`, `shareHieu`; `unrealised` tính lỗ tạm tính, không ghi vào chi. "Dán từ bảng" (`parseAssets`) chỉ thêm. FUND_LOGS không có `fundId` là lịch sử đóng quỹ cũ, không thuộc quỹ nào. Thứ tự quỹ: `order`. Chưa có thao tác bán vàng, bạc. Repo công khai: không đưa số liệu thật vào code, kiểm thử, tài liệu.
- **Chưa giải quyết (v2.23.0):** khoản chi cũ chưa trừ quỹ (FUNDS, nút Xem trước); một số khoản tháng 1 trên Sheet có thể ghi trùng.
- **v3.0.0:** 6 mục (`FIN_MODULES`), khung ở `finView.js`. Mảnh giao diện chung ở `finUi.js` (`num` tạo con số bấm được, mở `finDrill.js`). Ô ghi thu chi ở `finEntry.js` dùng cho cả HISTORY và cửa sổ. OVERVIEW ở `hvModulesA.js`; HISTORY, FORECAST, Cài đặt ở `hvModulesB.js`; ASSETS ở `finAssets.js`. CSS mới ở `css/finance-app.css`, nạp sau cùng.
- **Đồng bộ v3.0.0:** tài khoản, tài sản, nợ, ngân sách là dòng JSON trong tab CONFIG, chỉ khi `sync.share` bật. Hai ghi chú "chưa đồng bộ" ở trên không còn đúng.
- **v3.1.0:** `css/finance-soft.css` nạp sau `finance-app.css` và đè màu, bo góc, khoảng cách. `fold(..., peek)` ở `finUi.js`: thẻ gấp có thanh nhìn nhanh. Cảnh báo tiền phải nằm ngoài phần gấp.
- **Chưa giải quyết (v3.1.0):** `Code.gs` bản mới chưa được dán vào Apps Script thật nên quỹ chưa sang máy kia; Google Sheet đang mở cho ai có link; chưa thử trên Safari và điện thoại thật.
- **Bước tiếp theo:** Hiếu và Vi dùng thử một đến hai tuần, gom góp ý rồi sửa một lần; sau đó mới làm phố 3D trong OVERVIEW.

## 5. Việc tiếp theo (Phase 2 — Finance, bản cũ)
1. Chủ dự án gửi ZIP mới nhất của repo + xác nhận đã chuyển code cũ vào `legacy/`.
2. Đọc `legacy/finance-module.js`, xác định phần tái sử dụng.
3. Thiết kế dữ liệu Finance (giao dịch thu/chi, tài khoản, tài sản, nợ, mục tiêu, Net Worth) kèm migration.
4. Làm Finance → kiểm thử → bàn giao → cập nhật tài liệu. Sau đó mới tới Health.

## 6. Cách bắt đầu phiên mới
Gửi: ZIP repo mới nhất + 4 file tài liệu, và nói: *"Đọc AI_INSTRUCTIONS.md rồi tiếp tục Phase 2."*

## 6c. Development Center (v2.10.0)
- Trang `development` (sidebar nhóm SYSTEM, không thuộc MODULES nên không ảnh hưởng EXP/Quests). Dữ liệu `state.dev = {meta, versions[], roadmap[], tasks[], seeded[]}`.
- Mỗi nâng cấp: (1) đổi VERSION/RELEASE_DATE, (2) thêm bản mới vào `RELEASES` trong `js/version.js`, (3) nếu có hạng mục roadmap/nhiệm vụ mẫu mới thì thêm vào `devSeed.js` với key MỚI, (4) cập nhật CHANGELOG.md và file này. Người dùng sửa trong app không bị ghi đè.
- Hạng mục Completed chỉ được đặt khi đã triển khai thật (xác nhận thủ công). Chưa kiểm thử trên Vercel/điện thoại thật.

## 6b0. Khu phố 3D (v3.2.0; từ v3.3.0 nằm ở đầu Finance PRESENT)
- Dashboard dùng nền trời cũ (`sky.js`, mục 6b); khu phố cũng dùng nền đó khi máy không có WebGL. Chỉnh nhân vật, nhà cửa ở `street3d.js`; không tính tiền ở đó.
- v3.13.0: số ngày công `WORKDAYS` và tháng dự kiến cho thuê `RENT` nằm trong `streetData.js`. Có tiền thuê thật thì sửa gian Cho thuê để đọc từ thu chi.
- Chưa giải quyết: chưa thử Safari và điện thoại thật; chưa có lịch sử giá nên vàng bạc không có số lời lỗ theo ngày.
- Bước tiếp theo: Minh dùng thử, góp ý hình dáng nhân vật và độ mượt trên điện thoại.

## 6b. Dashboard Hero — nền động (v2.9.0)
- `renderDashboard` (views.js) có 2 ô giữ chỗ `#sky-bg-slot`, `#sky-info-slot`; `app.js` gọi `mountSky()` sau mỗi lần vẽ. Nền/đồng hồ/thời tiết là node bền vững (không tạo lại khi vẽ lại). Thêm cảnh mới: sửa `scene()` trong `sky.js` + CSS cuối `style.css`. Đổi địa điểm mặc định: `DEFAULT_LOC` trong `weatherService.js`.
- Chưa có trang Settings chung; địa điểm đổi bằng nút ⚙ trên thẻ thời tiết.
- Chưa kiểm thử với Open-Meteo thật (sandbox không có mạng) và Safari/Firefox/điện thoại thật.

## 6d. Premium UI/UX Overhaul (v2.11.0 → GĐ1 xong)
- Lớp bổ sung, không đổi logic/dữ liệu: `css/ui-system.css` (token `--ds-*`, component `.ds-*`, nạp sau `style.css`), `js/ui/ambient.js` (nền `#ds-ambient`, nút `#ds-fx-btn`, `#ds-toasts`, chuyển trang, `animateNumbers`, `toast`), `js/ui/components.js` (hàm tạo HTML component). `app.js` chỉ gọi `initAmbient()` một lần và `uiAfterRender(nav)` cuối `render()`.
- Hiệu ứng chuyển trang/đếm số phải gắn theo **đổi trang** hoặc **giá trị đổi** vì app vẽ lại bằng innerHTML sau mỗi thao tác; đừng animation vô điều kiện lên phần tử vẽ lại. Hiệu ứng tuỳ chọn lưu `LIFE_GAME_UI_V1`.
- **GĐ2 (v2.12.0) xong:** `js/ui/nav.js` (thu gọn sidebar ở desktop, ngăn kéo + thanh dưới ở mobile; node `#ds-scrim`, `#ds-bnav`; thuộc tính `data-ds` thay cho `data-a`; bộ xử lý click dùng pha capture vì app vẽ lại `#side` ngay khi click), `js/ui/prefs.js` (đọc-gộp-ghi `LIFE_GAME_UI_V1`: `fx`, `nav`). Mẫu HTML sidebar/header nằm trong `app.js` (`navItem`, `pageTitle`, `.top`).
- **GĐ3 (v2.13.0) xong:** HOME nằm ở `js/ui/home.js` (`renderHome()`; `app.js` gọi hàm này cho `dashboard`; `renderDashboard()` cũ trong `views.js` còn để quay lại). Widget thu gọn ở `js/ui/widgets.js` (hàm `widget(id,title,body)`, trạng thái `LIFE_GAME_UI_V1.dash.closed`). Hero phải giữ `#sky-bg-slot`/`#sky-info-slot` (mountSky phụ thuộc). Số liệu mới lấy từ `state.history` (tối đa 100 mục).
- **GĐ4 (v2.14.0) xong:** chỉ CSS (khối "GĐ4" cuối `ui-system.css`). Đổi tông bằng biến gốc `--gold/--gold2/--purple…` rồi ghi đè chỗ vàng đặt cứng. **Finance/Development (Dark) trong suốt**; KHÔNG được thêm `backdrop-filter`/`transform`/`filter` lên `.fin`, `.dv`, `.rel` hay panel chứa modal vì làm modal `position:fixed` lệch khỏi màn hình. Quay lại tông vàng = xoá khối GĐ4. `uiAfterRender(nav, sub)` nhận tab con của Finance.
- Lộ trình còn lại: (GĐ3, GĐ4 đã xong) HOME → GĐ4 các module (Finance `.fin`, Development `.dv` đang nền đặc) → GĐ5 animation/responsive/performance. **Chờ chủ dự án chốt màu nhấn: tím-xanh theo đặc tả mới hay giữ vàng amber** (token đã có sẵn, chưa áp lên module).
- Chưa kiểm thử: Vercel, điện thoại thật, Safari/Firefox, FPS trên laptop trung bình.

## 7. Ghi chú dọn dẹp & lưu trữ (2026-12-18)
- File chạy thật: `index.html` → `css/style.css`, `css/ui-system.css`, `js/app.js` (+ `data.js`, `store.js`, `views.js`, `version.js`, `ui/`, `finance/`, `goals/`, `experience/`, `relationships/`, `dev/`, `weather/`, `cloud/`).
- Đã xóa sạch 16 file thừa/trùng lặp (`js/goals/*.js.js`, `finance-module.js`, `js/life-game_js_*.js`, `js/views/*`, `js/utils/dashboard.js`, `css/dashboard-overview.css`, `DEVELOPMENT_LOG.md`, `ROADMAP.md`) cùng 2 thư mục rỗng `js/views/`, `js/utils/`.
- Thư mục ảnh `./assets/characters/` (`girl.png`, `girl.webm`, `girl.jpg`) được chủ dự án tách riêng bên ngoài gói ZIP để giảm dung lượng — giữ nguyên đường dẫn trong `js/data.js`, không sửa thành fallback trống.
- Việc kế tiếp ưu tiên theo nhu cầu chủ dự án: hoàn thiện các tab Finance còn giữ chỗ (Vaults/Budgets/Analytics/Assets/Goals/Reports), GĐ5 UI (Apple Minimal & keyboard/responsive), hoặc phát triển Health / Knowledge Vault.


## 6e. Goals Planner v3.0.0 (app v2.15.0)
- `state.goalsPlanner = {tasks[], events[], eventCats[], taskCats[], log[], goals[], days (legacy, chỉ đọc), ui, ver:3}`. Bảng Tuần này/Tuần sau/Đã hoàn thành và Lịch chỉ là góc nhìn lọc từ `tasks`/`events` (không nhân đôi dữ liệu). Tuần phân loại theo ngày thực tế mỗi lần vẽ.
- Task: id,title,date,deadline,priority,status(todo|doing),done,doneAt,createdAt,progress,minutes,catId,goalId,repeat,seriesId,note,result. Lặp lại: khi hoàn thành sinh đúng 1 bản kế tiếp; khôi phục sẽ xóa bản sinh chưa đụng tới.
- Quy ước popup: hộp popup KHÔNG được `stopPropagation`/`data-a="noop"` (bộ xử lý click chung ở app.js và lệnh `commit()` cuối chuỗi sẽ vẽ lại). Đóng popup bằng backdrop/Escape trong `goalsActions.js`.
- Migration `ensurePlanner` chạy 1 lần, sao lưu `LIFE_GAME_GOALS_BACKUP_V1`.


## 6f. Experience v1.0.0 (app v2.17.0)
- `state.experience = {albums[], entries[], media[], ba[], ui}`; entries.type = positive|negative|milestone; facts[] = thông tin thêm (k,v). Blob ảnh/video ở IndexedDB `lifegame-experience-media` (store `media`, key = media id, có `blob` + `thumb`).
- Nối vào app: `expAction` (tiền tố `xp*`), `renderExperience`, change/input/keydown riêng trong `expActions.js`. Popup/lightbox không có `data-a` trên backdrop (đóng bằng listener riêng).
- Sao lưu: `buildBackup/restoreBackup` (JSON kèm ảnh base64, gộp theo id, không ghi đè).

## 6g. Google Drive cho Experience (app v2.18.0)
- Kiến trúc LOCAL-FIRST: ghi IndexedDB trước, `expCloud.enqueue` sao chép lên Drive. `driveApi.js` không phụ thuộc app. Scope `drive.file`; Client ID lưu ở `LIFE_GAME_CLOUD_V1`; token ở sessionStorage (1 giờ, hết hạn → banner "Kết nối lại", hàng đợi giữ nguyên).
- Thư mục: `Life Game/albums/<năm>/<ngày tên>/` và `Life Game/experiences/<năm>/<ngày tên>/`, thumbnail ở `_thumbs/`.
- Chưa làm (giai đoạn sau): đồng bộ metadata (albums/entries) giữa thiết bị — nên lưu `Life Game/_sync/experience.json` hoặc dùng Drive appProperties, quy tắc updatedAt mới thắng + tombstone khi xóa; chia sẻ cho người khác.


## 2.19.0 (2026-12-31)
- FUNDS: dashboard mới, bảng đóng tiền theo tháng, thêm/sửa/xóa giao dịch, đồng bộ giao dịch qua tab FUND_LOGS; kéo dữ liệu không còn mất tỷ lệ riêng Hiếu/Vi.
- Cần dán lại Code.gs và deploy phiên bản mới. Còn tồn tại: hàng chờ đồng bộ của mục khác chưa tự gửi lại; xóa ở máy này chưa xóa ở máy khác.

## 7. HEALTH: chỗ đau (2026-12-31)
- Đã có: bản đồ cơ thể trong Health (`js/health/`, `css/health.css`), dữ liệu ở `modules.health.pains` (`id, who, zone, side, level, date, note, end`).
- Chưa giải quyết: chỗ đau chỉ lưu trên từng máy (chưa đồng bộ); Bài tập và Ăn uống mới là khung; chưa thử điện thoại thật, Safari.
- Bước tiếp theo: Minh quyết định nội dung bài tập, ăn uống và có đồng bộ giữa hai máy không.
