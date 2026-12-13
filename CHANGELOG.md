# LIFE GAME — CHANGELOG
Ghi mới nhất ở trên cùng, không xóa lịch sử cũ. Mỗi mục: Added · Changed · Fixed · Removed · Files Changed · Testing · Notes.

## [2.3.0] – 2026-12-13 — FINANCE: khung + Overview (Phase 2, bước 1)
**Added**
- Trang Finance riêng: sidebar nội bộ 12 module (Overview, Transactions, Accounts, Vaults, Analytics, Debts, Recurring, Budgets, Assets, Goals, Reports, Settings), điều hướng không tải lại trang, nhớ tab đang mở.
- Overview hoàn chỉnh: Tài sản ròng (Tiền + Tài sản + Cho vay − Nợ), Thu/Chi tháng này, Tỷ lệ tiết kiệm, biểu đồ dòng tiền 6 tháng, danh sách tài khoản, quỹ tiết kiệm, giao dịch gần đây; có trạng thái trống khi chưa có dữ liệu.
- Kho dữ liệu dùng chung `state.finance` (schema trong PROJECT_STATE.md), tiền tệ VND.
- Dark/Light mode (chỉ trong khu vực Finance, lưu lại sau khi tải trang).
- Mục "Quests & Notes" giữ lại Quest/Ghi chú/Link tài chính cũ (cộng EXP như trước).
**Not included (chờ xác nhận):** CRUD và giao diện của 11 module còn lại — hiện là màn hình giữ chỗ ghi rõ "Sẽ triển khai ở bước tiếp theo".
**Files Changed:** mới `js/finance/finData.js`, `js/finance/finView.js`; sửa `css/style.css`, `js/app.js`, `js/store.js`.
**Testing:** Chromium (Playwright): vào Finance, bấm đủ 12 mục, giữ chỗ hiển thị đúng, Quests & Notes cũ còn chạy, đổi theme và tải lại vẫn giữ, tính toán Overview đúng với dữ liệu thử nghiệm (nhập tạm trong trình duyệt test, KHÔNG nằm trong sản phẩm), chuyển qua Dashboard/Character/Health, mobile 390px không tràn ngang, không lỗi console. Chưa thử Vercel/điện thoại thật.

## [2.2.0] – 2026-12-13 — Command Dashboard
**Added**
- Dashboard kiểu "trung tâm chỉ huy": thẻ Hero (avatar tròn, Level, Rank, tiến trình level, Power/Streak/Kỷ luật/Thành tựu), thanh HP/MP/Tiến độ/Quest chờ, ô Ghi nhanh (Quest / Ghi chú / Nhật ký vào module chọn), Active Campaigns (tick hoàn thành ngay trên Dashboard), Hôm nay, Gần đây, lưới Life OS.
- Thanh trên cùng: LVL, điểm thành tựu, streak. Sidebar chia nhóm COMMAND / HERO / LIFE OS.
- Streak = số ngày liên tiếp có hoàn thành quest (tính từ lịch sử).
**Changed:** Dashboard cũ được thay bằng Dashboard mới (dữ liệu và module không đổi).
**Not included:** Net Worth, lịch giờ làm việc, Pomodoro, Marketplace — chưa có dữ liệu thật (Net Worth làm ở Phase 2 Finance).
**Files Changed:** `css/style.css`, `js/app.js`, `js/store.js`, `js/views.js`.
**Testing:** Chromium (Playwright): thêm quest/ghi chú/nhật ký từ Dashboard, tick quest cộng EXP, streak và EXP hôm nay đúng, chuyển qua 5 trang, tải lại vẫn còn dữ liệu, mobile 390px không tràn ngang, không lỗi console. Chưa thử Vercel/điện thoại thật.

## [2.1.0] – 2026-12-13 — RPG Hero Profile
**Added**
- Trang Character dạng 3 cột: Hero Profile + Status (trái), ảnh nhân vật lớn ở giữa, Attributes + Weapon & Gear + Skills (phải); panel kính mờ, bo 28px, ánh sáng vàng/tím, hiệu ứng hover.
- Rank/Title theo Level, Power score, HP, MP, Tiến độ tổng, Điểm thành tựu.
- Equipment theo 3 ô: Weapon, Armor, Accessory.
- Mục "Cách tính" tự sinh từ cấu hình; thêm 4 huy hiệu theo lĩnh vực (Health, Knowledge, Finance) kèm điểm thành tựu.
**Changed**
- Attributes đổi thành STR/INT/VIT/AGI/WIS (trước đây Strength/Intellect/Wealth/Charisma/Discipline); đây là chỉ số tính ra, không có dữ liệu lưu bị ảnh hưởng.
- Cấu hình ATTRS, RANKS, POWER, STATUS, BADGES nằm ở `js/data.js`.
**Files Changed:** `css/style.css`, `js/data.js`, `js/store.js`, `js/views.js`. `js/app.js` giữ nguyên.
**Testing:** đã chạy trong Chromium (Playwright): mở trang Character, thêm và hoàn thành quest Health, Power/EXP thay đổi đúng, tải lại trang vẫn còn dữ liệu (`LIFE_GAME_V2`), chuyển qua Finance/Goals/Achievement/Dashboard, không lỗi console, màn hình 390px không tràn ngang. Chưa thử trên Vercel và điện thoại thật.

## [2.0.1] – 2026-12-13 — Ảnh nhân vật
**Added:** khung ảnh nhân vật trên trang Character (kiểu màn hình RPG: ảnh bên trái, Profile + Attributes bên phải, vòng Level, tên); ô "Đường dẫn ảnh" trong Hồ sơ; emoji tự hiện nếu ảnh lỗi.
**Changed:** bố cục đầu trang Character; Achievements chuyển xuống hàng dưới.
**Files Changed:** `img/character.jpg` (mới), `css/style.css`, `js/data.js`, `js/views.js`, `js/app.js`.
**Testing:** đã kiểm tra cú pháp và render bằng script; chưa xem trên trình duyệt thật.

## [2.0.0] – 2026-12-13 — Viết lại khung (Phase 1)
**Added**
- Khung 11 module, Dashboard, sidebar điều hướng.
- Character: profile (sửa được), Level/EXP, 5 Attributes tính từ Level các module, Skills, Equipment, Achievements, lịch sử phát triển.
- Module chung: Quests (cộng EXP), Notes, Links.
- Achievement: 6 huy hiệu tự mở khóa theo dữ liệu.
- Xuất/Nhập JSON, Reset.
- Bộ tài liệu: PROJECT_MASTER, PROJECT_STATE, CHANGELOG, AI_INSTRUCTIONS.

**Changed**
- Giao diện đổi từ kiểu Steam sang Dark Fantasy (navy/đen + vàng amber).
- Mô hình EXP chuyển sang `totalExp` (Level tính từ tổng EXP); bỏ tick quest sẽ trừ EXP đúng, Level có thể giảm.
- Khóa lưu trữ mới `LIFE_GAME_V2`. Khóa cũ `LIFE_GAME_MINH_STATE_V1_2` chỉ được đọc một lần để chuyển dữ liệu (tên, level, EXP, yearbook, quest), không bị xóa.

**Fixed**
- Lỗi trang đen do repo lẫn file bản cũ và mới (`library.js` import `DEFAULT_EXPENSE_SHEET_URL` không tồn tại trong `data.js`) — xử lý bằng cách dựng lại khung sạch, chuyển code cũ vào `legacy/`.
- Lỗi Level không giảm khi bỏ tick quest.

**Removed**
- Không xóa tính năng nào khỏi repo; code v1.x được chuyển vào `legacy/`. Các tính năng v1.x chưa có ở v2: Library 11 tab, Tài liệu, Yearbook, Roadmap, Lịch sử Update, Sheet Chi Tiêu nhúng, Finance ERP.

**Files Changed**
- Mới: `index.html`, `css/style.css`, `js/data.js`, `js/store.js`, `js/views.js`, `js/app.js`, 4 file tài liệu.
- Chuyển vào `legacy/`: toàn bộ file v1.x.

**Testing**
- Đã chạy: kiểm tra cú pháp; script Node (giả lập localStorage) thử migration (Level 27 giữ nguyên), cộng/trừ EXP, lưu, render 3 view + 3 tab module, chống chèn HTML.
- Chưa chạy: trình duyệt thật, mobile, Vercel.

**Notes**
- Công thức EXP (80/level nhân vật, 100/level module) là giá trị tạm, sửa ở `js/data.js`.
- Tiếp theo: Phase 2 — Finance.

## [1.4.0] – 2026-12-13 — Bản vá v1 (đã thay thế bởi 2.0.0)
- Thêm theme navy/vàng, trang Character và Achievement, 5 module mới vào app v1. Chép lẫn với bản repo mới hơn nên gây lỗi trang đen. Không dùng nữa.

## [1.0.0–1.3.0] – 2026-11-25 → 2026-11-30 — App v1 (nay nằm trong `legacy/`)
- v1.0 Khởi tạo, deploy Vercel · v1.1 Khung 11 tab, EXP 27/80, Stats + Life Modules, Yearbook · v1.2 Kho link tài liệu, Lịch sử Update · v1.3 Tách code nhiều file. Sau đó repo bổ sung Sheet Chi Tiêu nhúng, dashboard overview, Finance ERP (chưa có ghi chép chính thức).

## [0.1.0] – Khởi tạo bộ tài liệu
- Xác định tầm nhìn, 11 module, Character System, lộ trình.
