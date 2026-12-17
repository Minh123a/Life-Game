# PROJECT_STATE — LIFE GAME
> Cập nhật: 2026-12-15 · Phiên bản code: **v2.14.0** (Premium UI GĐ1–GĐ4: design system + nền động, sidebar/header/nav, HOME, áp dụng toàn bộ module; xem mục 6d) · trước đó **v2.10.0** · Giai đoạn: **Phase 1 hoàn thành (v2.10.0: Development Center; v2.9.0: Dashboard có nền động + đồng hồ + thời tiết thực; v2.8.0: Accounts + Transactions dùng được, hiển thị version + Lịch sử cập nhật; v2.7.0: module Mối quan hệ thay Gia đình; v2.6.0: Kế hoạch chi + Công nợ + dữ liệu bảng cũ; v2.5.0: nâng cấp Overview; v2.4.0: Income engine + Live Earnings + Recurring; v2.3.0: khung FINANCE + Overview; v2.2.0: Command Dashboard; v2.1.0: Hero Profile RPG, ảnh nhân vật `img/character.jpg`), sắp bắt đầu Phase 2 (Finance)**

## 1. Kiến trúc hiện tại
Web tĩnh, JS ES modules, không dùng thư viện ngoài. Dữ liệu ở localStorage khóa `LIFE_GAME_V2`.
```
index.html
css/style.css
js/data.js    cấu hình 11 module, ATTRS (attributes), BADGES (huy hiệu), hằng số EXP, defaultState()
js/store.js   state, commit(), gain() (cộng/trừ EXP), tính level/attributes/badges, migrate v1, xuất/nhập JSON
js/views.js   giao diện: Dashboard, Character, module chung, Achievement
js/app.js     điều hướng + xử lý sự kiện (data-a)
legacy/       toàn bộ code v1.x (khuyến nghị giữ nguyên để tham khảo, gồm finance-module.js)
```
Công thức: Level nhân vật = totalExp ÷ 80 · Level module = EXP module ÷ 100 · Attribute = tổng Level các module liên quan (`ATTRS`).

## 2. Trạng thái từng hạng mục
| Hạng mục | Trạng thái |
|---|---|
| Khung 11 module + Dashboard + sidebar | Đã làm, đã kiểm tra bằng script |
| Quests / Notes / Links dùng chung cho 9 module | Đã làm, đã kiểm tra bằng script |
| Character (profile, level/EXP, 5 attributes, skills, equipment, achievements, lịch sử) | Đã làm, đã kiểm tra bằng script |
| Achievement (6 huy hiệu tự mở khóa) | Đã làm, đã kiểm tra bằng script |
| Migration dữ liệu v1.x → v2 | Đã làm, kiểm tra bằng dữ liệu giả lập |
| Giao diện dark fantasy, Hero Profile, responsive | Đã làm, đã xem trên Chromium (desktop + mobile) |
| Finance / Health chi tiết | **Chưa làm** (Phase 2) |
| Career, Knowledge, Goals chi tiết | Chưa làm (Phase 3) |
| Family, Experience, Assets, Journal chi tiết | Chưa làm (Phase 4) |
| Huy hiệu theo từng lĩnh vực, liên kết liên module | Chưa làm (Phase 5) |
| Ảnh nhân vật RPG | Chưa làm (đang dùng emoji) |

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

## 5. Việc tiếp theo (Phase 2 — Finance)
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

## 7. Ghi chú kiểm tra ZIP (2026-12-14)
- File chạy thật: `index.html` → `js/app.js` (+ `views.js`, `store.js`, `data.js`, `finance/`, `relationships/`, `version.js`, `css/style.css`).
- File thừa KHÔNG được nạp ở đâu (tàn dư v1, chưa xóa, chờ chủ dự án quyết định chuyển vào `legacy/`): `js/life-game_js_app.js`, `js/life-game_js_views_sheet_embed.js`, `js/views/*`, `js/utils/dashboard.js`, `css/dashboard-overview.css`, `finance-module.js` (gốc), `img/character.jpg.png` (3 MB, trùng ảnh nhân vật). Thư mục `legacy/` chưa tồn tại dù tài liệu cũ nhắc tới.
- Việc kế tiếp đề xuất: v3.0.0 giao diện theo mẫu Dribbble (giữ navy/đen/amber; Finance hiện dùng tông tím indigo, cần đồng bộ về amber); sau đó Vaults/Goals, Budgets, Analytics, Assets, Reports.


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
