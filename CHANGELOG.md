# LIFE GAME — CHANGELOG
Ghi mới nhất ở trên cùng, không xóa lịch sử cũ. Mỗi mục: Added · Changed · Fixed · Removed · Files Changed · Testing · Notes.

## [3.34.0] — 2027-01-02 · Finance theo ảnh mẫu dashboard
**Added:** `js/finance/finDash.js`, `css/finance-ref.css`, font Inter và JetBrains Mono (OFL) ở `assets/fonts/`.
**Changed:** đầu trang Finance có tiêu đề lớn; PRESENT có 4 ô số, biểu đồ 6 tháng, giao dịch gần đây.
**Changed:** màu nền, chữ, viền, nút và tiêu đề theo bảng thiết kế LensP (giao diện tối).
**Notes:** chỉ đọc dữ liệu, không đổi công thức, tab, đường dẫn.
**Testing:** `node --test tests/*.mjs`, Chromium 1440px và 390px bằng dữ liệu mẫu. Chưa thử điện thoại thật.

## 3.33.0 (2027-01-02)
- Added: video nhân vật cũ ở đầu trang Achievement.

## 3.32.0 (2027-01-02)
- Ảnh Hiếu, Vi làm hình đại diện ở menu, Dashboard, cạnh tên và ô nhập; nhân vật thở nhẹ, nảy lên khi được cộng EXP.

## [3.31.0] — 2027-01-02 · Kế hoạch trong Career và trang Cài đặt
**Added:** `js/career/planCalc.js`, `js/career/planView.js`, `js/settings/settingsView.js`, `tests/plan.test.mjs`; dữ liệu `modules.career.{tasks,blocks,focus,weeks}` (đồng bộ qua `life`).
**Changed:** Career có 6 tab (lộ trình giữ nguyên); menu có thêm Settings.
**Notes:** tính năng tham khảo TimeFlow, tự viết lại vì repo đó không có license. Cỡ chữ, hình nền chỉ lưu trên từng máy. Nhắc giờ chỉ chạy khi app đang mở.
**Testing:** `node --test tests/*.mjs` (105 đạt); Chromium 1360px và 390px. Chưa thử điện thoại thật.

## [3.30.0] — 2027-01-02 · Finance gọn thêm
**Changed:** dải số một khung; phần thu gọn thành danh sách; Quỹ 1, Quỹ 2 bấm "Chi tiết" mới thấy Đã chi, Tổng, Hiếu, Vi; nút xanh Finance đậm hơn (#2563eb); nút Đóng quỹ ở PRESENT chuyển vào mục Đóng quỹ; bỏ nút Đăng nhập lặp khi chưa đăng nhập.
**Files Changed:** `finPresent.js`, `finBoard.js`, `finWealth.js`, `finView.js`, `finCloudUi.js`, `finance-night.css`, `version.js`.
**Notes:** không đổi dữ liệu, công thức, tab, đường dẫn.

## [3.29.0] — 2027-01-02 · Finance gọn hơn
**Changed:** PRESENT gập Ngân sách, Đóng quỹ; Tài sản & Quỹ gập Đầu tư, Dự kiến 3 tháng, Mục tiêu, Nợ (dòng tiêu đề giữ một con số); bỏ dòng "Khai báo số dư" và ô Thu/Chi/Còn lại bị lặp; ẩn biểu đồ tài sản khi chưa có số liệu.
**Files Changed:** `finPresent.js`, `finBoard.js`, `finWealth.js`, `finance-night.css`, `version.js`.
**Notes:** không đổi dữ liệu, công thức, tab, đường dẫn. Ghép trên nền 3.28.0.

## [3.28.0] — 2027-01-02 · Finance nền đen
**Added:** `css/finance-night.css`.
**Changed:** giao diện tối của Finance: nền gần đen, thẻ viền mảnh, số chính trắng đậm cỡ lớn, dòng phụ xanh lá, đường biểu đồ xanh dương. Giao diện sáng giữ nguyên.
**Testing:** `node --test tests/*.mjs`; Chromium 1440px và 390px bằng dữ liệu mẫu. Chưa thử điện thoại thật.

## 3.27.0 (2027-01-02)
- Added: nhân vật 3D chiến giáp cho Hiếu và Vi ở trang Character (xoay được), mẫu Microsoft Rocketbox (MIT) trong assets/hero/.
- Removed: video/ảnh nhân vật cũ ở trang Character (Dashboard vẫn dùng ảnh).
- Testing: `node --test tests/*.mjs`, Chromium cỡ máy tính và điện thoại. Chưa thử điện thoại thật.

## [3.26.0] — 2027-01-02 · Finance theo bố cục dashboard
**Added:** `css/finance-dash.css` (bố cục mới, lớp `dx-`), vòng cơ cấu `pie()` trong `finUi.js`.
**Changed:** PRESENT, HISTORY, OVERVIEW, Tài sản & Quỹ xếp lại thành dải chỉ số, biểu đồ, bảng; bỏ tiêu đề lớn lặp tên tab; "Dự án đã xong" thu gọn.
**Removed:** ô tài sản ròng nền chuyển màu (đường biến động vẫn còn ở biểu đồ Biến động tài sản).
**Notes:** không đổi công thức, dữ liệu, tab, đường dẫn. Không thêm thư viện. Ghép trên nền 3.21.0: giữ đường nhỏ, biểu đồ tròn, mục tiêu lướt ngang, so sánh lãi tiết kiệm; có nền tối.
**Testing:** `node --test tests/*.mjs`; Chromium 1280, 1440, 1920, 390px bằng dữ liệu mẫu; so số tiền, nút bấm và dữ liệu lưu trước/sau; thêm, sửa, xóa một khoản thu chi. Chưa thử Safari, điện thoại thật, dữ liệu thật.

## 3.25.0 (2027-01-02) · Ảnh, video dùng chung hai máy
**Added:** `js/life/mediaCloud.js`, `js/life/mediaPlan.js`, `tests/mediaPlan.test.mjs`; kho `families/nha/media` (tệp cắt thành phần 700 KB).
**Changed:** `firestore.rules` thêm `media`; `js/vendor/firebase.js` gộp lại (vẫn 12.19.0) để có `Bytes`.
**Cần làm tay:** dán lại Rules vào Firebase rồi Publish.
**Notes:** ảnh lớn hơn 600 KB gửi bản 1600px, bản gốc ở lại máy đã thêm. Video trên 15 MB và GIF trên 8 MB không gửi. Kho miễn phí 1 GB dùng chung với Finance. Xóa ảnh thì xóa cả trên kho.
**Testing:** `node --test tests/*.mjs` (98 đạt); Firebase giả lập, hai trình duyệt: ảnh, video 2 MB sang máy kia, xóa thì kho trống. Chưa thử Gmail thật và điện thoại.

## 3.23.0 (2027-01-02)
- Added: trang bị tự đổi theo Level (18 món), lộ trình phần thưởng, thông báo lên cấp, 6 huy hiệu mới, thanh tiến độ cho từng huy hiệu.
- Changed: lịch sử trên Dashboard và Character gồm cả EXP từ hoạt động; mục đồ tự nhập đổi tên thành "Đồ tự thêm".
- Fixed: khung nhân vật ở Character bị hẹp và hình quá nhỏ.
- Files Changed: js/game/rewards.js, js/game/rewardsView.js, js/game/idleView.js, js/views.js, js/ui/home.js, js/store.js, js/data.js, css/game.css.
- Testing: `node --test tests/*.mjs`, ảnh chụp Chromium ở cỡ máy tính và điện thoại. Chưa thử trên điện thoại thật.

## 3.22.0 (2027-01-02)
- Thẻ đầu trang kiểu RPG và khung tím vàng cho Health, Career, Knowledge, Goals, Relationships, Experience.
- Health: kế hoạch tập/ăn tự nhập, cân nặng và giấc ngủ, lịch khám. Career: hạn, tiến độ, chứng chỉ. Knowledge: sách/khóa học. Relationships: sinh nhật sắp tới.
- Dữ liệu mới đồng bộ qua `life`, không cần đổi Rules.

## 3.21.0 (2027-01-02)
- Nền tối đồng bộ cho mọi trang, mặc định là nền tối.
- Thành phần dùng chung: thanh tiến độ, nhãn, chữ lấp lánh, nút đổi sáng/tối.
- Dashboard: đếm ngược Tết, vòng việc hôm nay, chấm trạng thái.
- Finance: số liệu kèm đường nhỏ, biểu đồ tròn, % đã dùng quỹ, mục tiêu lướt ngang, so sánh lãi tiết kiệm.
- Knowledge: kéo thả ảnh, phân trang, ghi chú dài thu gọn.

## [3.24.0] — 2027-01-02 · Our City: nhân vật, tốc độ, nền tối
**Changed:** dựng lại nhân vật (Hiếu, Vi có khớp gối, khuỷu tay, đuôi ngựa đung đưa); trên điện thoại người và xe dùng bóng tròn, bóng công trình tính một lần, tối đa khoảng 30 khung/giây, máy chậm tự bỏ AO rồi giảm độ nét; Our City theo `data-theme`.
**Testing:** `node --test tests/*.mjs`; Chromium 1440px và 390px, WebGL bằng phần mềm. Cảnh trên điện thoại: 902 → 517 lệnh vẽ, 1,43 → 0,74 triệu tam giác. Chưa thử điện thoại thật.

## [3.20.0] — 2027-01-02 · Our City
**Added:** mục menu Our City; `js/city/` (`cityDefs.js`, `cityData.js`, `cityScene.js`, `cityView.js`), `css/city.css`, `tests/city.test.mjs`; `js/vendor/city/` (Three.js 0.188.0, N8AO 2.1.2, postprocessing 6.39.7 gộp một file, khoảng 300 KB nén, chỉ tải khi mở Our City).
**Changed:** thêm `state.city.items` (chỉ lưu % tự nhập, kích hoạt, xác nhận xong) và đồng bộ cùng kho `life`.
**Notes:** khu phố ở Finance PRESENT giữ nguyên và vẫn dùng Three.js r170, nên app có hai bản Three.js. Công trình khu 1 ghi sẵn ngày hoàn thành. Tiến độ chung là trung bình các công trình đã kích hoạt hoặc xong và có số.
**Testing:** `node --test tests/*.mjs`; Chromium (WebGL bằng phần mềm) 1440px và 390px, dữ liệu trống. Chưa thử điện thoại thật, Safari, đồng bộ Firebase thật.

## [3.17.0] — 2027-01-02 · EXP từ hoạt động thật, Dashboard kiểu game idle
**Added:** thẻ hồ sơ anh hùng kiểu RPG trên Dashboard, `js/game/expData.js` (luật EXP, rương), `js/game/idleView.js` (thẻ, sân khấu, nhiệm vụ hôm nay), `css/game.css`, `tests/exp.test.mjs`.
**Changed:** level nhân vật và module = EXP quest đã lưu + EXP tính lại từ dữ liệu (kể cả dữ liệu đã có từ trước). Dashboard cũ gom vào "Chi tiết".
**Fixed:** ngày trong lịch sử EXP theo giờ máy thay vì UTC.
**Notes:** chỉ lần mở rương được lưu (một dòng trong `history`). Hai máy cùng mở rương lúc mất mạng có thể được cộng hai lần. Bước sự nghiệp không có ngày nên không tính vào "hôm nay". `history` giữ 100 dòng, dòng cũ hơn bị bỏ nhưng tổng EXP quest vẫn còn.
**Testing:** `node --test tests/*.mjs`; Chromium 1360px và 390px bằng dữ liệu thử. Chưa thử Safari và điện thoại thật.

## [3.16.0] — 2027-01-02 · Dùng chung cả trang, Hôm nay, giao diện sáng, Chốt tháng
**Added:** đồng bộ mọi mục ngoài Finance ở `families/nha/life` (`js/life/`), khung "Hôm nay" ở Dashboard (`js/home/`), "Chốt tháng" (`finClose.js`, thưởng 30 EXP Finance mỗi tháng), cài lên điện thoại (`manifest.webmanifest`, `sw.js`, ưu tiên mạng).
**Changed:** mặc định giao diện sáng (`css/theme-light.css`), nút "Giao diện tối" ở chân menu; Assets và Journal ẩn khi trống, dữ liệu giữ nguyên.
**Cần làm tay:** dán lại `firebase/firestore.rules` vào Firebase rồi Publish. Chưa làm thì Finance vẫn chạy, các mục khác báo lỗi đồng bộ.
**Notes:** ảnh, video vẫn nằm từng máy. Hai máy sửa cùng một ô thì giữ bản trên kho, bản còn lại được cất và tải về được. Development Center không đồng bộ.
**Testing:** `node --test tests/*.mjs`; Firestore và Auth giả lập, hai trình duyệt; Chromium 1360px và 390px. Chưa thử Gmail thật, Safari, điện thoại thật.

## [3.15.0] — 2027-01-01 · Khu phố 3D sinh động hơn
**Added:** bấm cửa hàng hoặc nhà cho thuê thì máy quay tiến lại gần, nhãn khác tạm ẩn (giảm chuyển động thì nhảy thẳng, không trượt). Nhà cho thuê cao dần theo ngày (`rentOf`), đủ ngày thì hoàn thiện, bỏ giàn giáo và cần cẩu.
**Changed:** nhân vật dùng Kenney Mini Characters (CC0) ở `assets/characters-3d/`, khoảng 640 KB, chỉ tải khi mở khu phố (`js/street/people3d.js`). Thêm `GLTFLoader` của Three.js r170 ở `js/vendor/three/`.
**Cách tính:** tiến độ xây tính từ 1/12/2026 đến 1/3/2027. Ngày khởi công là giả định, sửa ở `RENT` trong `streetData.js`.
**Testing:** `node --test tests/*.mjs`; Chromium 1360px và 390px bằng dữ liệu thử. Chưa thử Safari và điện thoại thật.

## [3.14.1] — 2027-01-01 · Nói rõ khi kho chung chưa có dữ liệu
**Fixed:** đăng nhập trên máy trống khi kho chung cũng trống chỉ thấy nút "Đưa lên kho chung", không nói vì sao chưa có dữ liệu, và có thể đưa bản trống lên. Nay app nói cần mở máy đang có dữ liệu, không cho đưa bản trống.
**Added:** cửa sổ Dữ liệu chung tự mở sau khi đăng nhập, dải nhắc trên mọi tab Finance (`cloudBanner`), số dòng trên kho.
**Changed:** kho chỉ có mức mặc định thì coi như trống (`hollow`); quỹ còn mức mặc định tự nhường bản đã khai báo.
**Testing:** `node --test tests/*.mjs`; Firebase giả lập: kho trống, kho chỉ có mặc định, máy trống tự nhận.

## [3.14.0] — 2027-01-01 · Dữ liệu Finance dùng chung
**Added:** đăng nhập Google, đồng bộ hai chiều qua Firestore (`finCloud.js`, `finCloudSync.js`, `finCloudUi.js`, `finCloudState.js`, `js/vendor/firebase.js`). Lần đầu đối chiếu máy này với kho chung, cất bản trước khi nối ở `LIFE_GAME_FIN_BEFORE_CLOUD`. Hai bên sửa khác ô thì gộp, cùng ô thì hỏi. Xóa hoặc sửa hàng loạt thì dừng chờ xác nhận.
**Changed:** khi đã dùng kho chung, Google Sheet chỉ nhận bản sao, không ghi ngược vào app. Cửa sổ Google Drive ở Experience ghi rõ chỉ chép ảnh, video.
**Notes:** `js/cloud/fireConfig.js` đã có cấu hình dự án `life-game-35389`. Chỉ Finance dùng chung, các mục khác vẫn theo từng máy. Lịch sử biến động tài sản và mục cũ chưa xác nhận nằm lại trên máy.
**Testing:** `node --test tests/*.mjs`; Firebase giả lập với rules thật: Hiếu, Vi, Gmail lạ, mất mạng, hai tab, xóa hàng loạt. Với dự án thật: tên miền đã cấp phép, người chưa đăng nhập không đọc được. Chưa thử đăng nhập Google thật.

## [3.13.0] — 2027-01-01 · Khu phố đông vui hơn
**Added:** gian Cho thuê đang xây (dự kiến 3/2027, không có số tiền); tổng lãi tiết kiệm đến hôm nay; hàng Thu, Chi, Còn lại của tháng đang xem; khách mua hàng, Quỹ 1 và Quỹ 2 đến thu tiền; mưa nhiều mức, sương mù, tia nắng, lá bay theo gió, sét (`js/street/streetLife.js`).
**Changed:** tiền công mỗi ngày chia 26 ngày công (`WORKDAYS`) thay cho số ngày của tháng.
**Cách tính:** tổng lãi cộng từ ngày gửi từng khoản đến hôm nay, dừng ở ngày đáo hạn, bỏ khoản đã rút. Đây là lãi dự kiến. Nhân vật chỉ là hình ảnh, không ghi giao dịch.
**Testing:** `node --test tests/*.mjs`; Chromium 1360px và 390px: nắng, mưa, sương mù, tối, mở thẻ, dữ liệu không đổi. Chưa thử Safari và điện thoại thật.

## [3.12.0] — 2027-01-01 · Giao diện mới cho Tài sản & Quỹ
**Changed:** trang tổng quát (`finBoard.js`, `finWealth.js`) từ bảng sang ô có biểu tượng, số lớn, thanh và vòng tiến độ. Đầu trang là ô tài sản ròng có đường biến động và biểu đồ "Tài sản đang ở đâu". Kiểu dáng ở `css/finance-board.css`. Số nào bằng 0 thì ẩn bớt dòng phụ. Cách tính, dữ liệu, sáu phần và thứ tự giữ nguyên.

## [3.11.0] — 2027-01-01 · Dự kiến 3 tháng có Thu, Chi, Còn lại
**Removed:** tab FORECAST khỏi menu. Dữ liệu `forecasts` giữ nguyên, link cũ mở Tài sản & Quỹ.
**Added:** mỗi tháng hiện Thu, Chi, Còn lại; bấm vào xem từng khoản (`monthPlan` trong `finDrill.js`). Dán bảng nhiều tháng cạnh nhau (`finPlanPaste.js`), xem trước, chọn giữ hoặc thay khoản đang có; khoản bị thay chuyển sang Hủy, không xóa.
**Changed:** nút "đã nhận", "đã trả", so sánh với thực tế, khoản tạm hoãn chuyển vào cửa sổ của khoản và của tháng. Bỏ bảng xem 6 tháng, thay bằng nút chuyển tháng.
**Cách tính:** Chi = đóng quỹ + chi tiêu − phần chi lấy từ quỹ đóng cùng tháng. Tháng có bảng riêng thì dùng đúng các khoản trong bảng thay cho mức góp và ngân sách chung. Loại "Đóng quỹ" và dấu `[quỹ:mã]`, `[ngoài quỹ]` nằm trong cột note, không thêm cột Sheet.

## [3.10.1] — 2027-01-01 · Sửa ngày bị lùi một ngày
**Fixed:** Apps Script trả ô ngày dạng ISO theo UTC (`2026-12-31T17:00:00.000Z` là 01/01 ở Việt Nam), app lấy 10 ký tự đầu nên lùi một ngày, ngày 01 rơi về tháng trước. `dayOf` đổi về ngày Việt Nam khi đồng bộ (thu chi, đóng quỹ, dự kiến, wishlist, kế hoạch) và sửa dòng đang sai trên máy. `Code.gs` nhận ra ô ngày chắc chắn hơn, không bắt buộc dán lại.

## [3.10.0] — 2027-01-01 · Một trang Tài sản & Quỹ, sửa lỗi mất dữ liệu
**Fixed (mất dữ liệu):**
- Tab APP_FUNDS thiếu dòng của một trong mười quỹ gốc thì app gỡ quỹ đó khỏi máy, nên Quỹ 2 và Quỹ 4 không còn chỗ nhập. Nay quỹ gốc luôn được giữ, quỹ đã bị gỡ tự trở lại với mức đóng cũ và được gửi lại lên Sheet (`setupFunds`, `mergeTable`).
- Hai tab cùng mở: tab nằm nền không nhận được tin, khi lưu thì ghi đè dữ liệu tab kia vừa nhập. Nay gộp ba bản trước khi lưu (`js/utils/merge.js`, `catchUp` trong `store.js`).
- Ô Đóng quỹ luôn có đủ quỹ hằng tháng, kể cả quỹ chưa đặt mức góp.

**Added:** cảnh báo và cửa sổ "Dòng bị gỡ khi đồng bộ", khôi phục từng dòng.
**Changed:** Tài sản & Quỹ chỉ còn trang tổng quát. Các khung cũ chuyển vào cửa sổ chi tiết: `fundDetail`, `fundSetup`, `fundHistory` (finFunds.js), `ownBtns`, `ownMore` (finAssets.js). Link cũ vẫn mở đúng trang. Dữ liệu không đổi.

## [3.9.0] — 2027-01-01 · Trang tổng quát Finance
**Added:** phần "Tổng quan" của tab Tài sản & Quỹ thành trang tổng quát (`js/finance/finBoard.js`, số liệu ở `finBoardData.js`): Hằng tháng, Đầu tư và phát triển, Nợ, Dự kiến chi tiêu 3 tháng, Mục tiêu, Dự án đã xong. Bấm từng dòng mở chi tiết trong `finDrill.js`. Dán bảng tổng quát từ Google Sheets, có xem trước, dòng đã có bị khóa, dòng có thể trùng bỏ chọn sẵn. Ngày trả cho tiền mừng cưới (`deadline` của Quỹ 10).
**Changed:** biểu đồ tài sản chuyển xuống cuối trang, bấm mới mở.
**Fixed:** FORECAST tính phần "Đã có trong quỹ" theo đúng cấu hình loại chi của 3.6.0.
**Cách tính:** "Còn lại" là của riêng tháng. Lãi đơn, 1 tháng bằng một phần mười hai của lãi năm. Tiền Quỹ 3 tính lần lượt cho từng khoản nợ theo thứ tự danh sách.
**Testing:** `node --test tests/*.mjs` (67 đạt); Chromium 1360px và 390px bằng dữ liệu thử: dán, dán lại không ghi trùng, mở mọi dòng.

## [3.8.0] — 2027-01-01 · Giá vàng, bạc theo số chỉ (Phase 5)
**Added:** số chỉ, giá mua lại mỗi chỉ, loại vàng cho từng món; giá trị = số chỉ × giá mua lại. Giá mua vào của vàng lấy từ vang.today (`js/finance/finPrice.js`, `finGold.js`), kèm giờ của nguồn, nút "Cập nhật giá", tự cập nhật khi mở trang, cách nhau ít nhất 6 giờ.
**An toàn:** chỉ món đã chọn loại vàng mới tự đổi giá. Không lấy được giá, sai đơn vị hoặc lệch quá một nửa thì giữ giá cũ. Giá trị cũ lưu trong `valueHistory`.
**Data:** thêm `chi`, `unitPrice`, `priceSrc`, `priceAt` cho tài sản. Món cũ giữ nguyên giá trị đến khi được sửa.
**Testing:** `node --test tests/*.mjs` (64 đạt); đọc thử giá thật của nguồn; Chromium 1360px và 390px với nguồn giả: lấy giá, lỗi mạng, nhập tay, tự cập nhật.
**Chưa có:** giá bạc tự động (chưa có nguồn mở), giá Phú Quý và PNJ (nguồn đặt tên và mã không khớp nhau).

## [3.7.0] — 2027-01-01 · Dọn mục cũ của Finance (Phase 6)
**Added:** cửa sổ "Mục cũ chưa cộng vào tổng" (`V.old` trong `finMoney.js`): xác nhận từng mục, chọn nhiều, chọn tất cả, xóa có hỏi lại, hoàn tác, danh sách "Đã xóa" để khôi phục.
**Changed:** nút "Ẩn" của tài khoản, tài sản, nợ đổi thành "Xóa", khôi phục được. Quỹ và dự án vẫn là "Ẩn".
**Data:** xóa chỉ đánh dấu `archived` và `deletedAt`, không bỏ dòng nào khỏi máy. Không tự xóa, không tự cộng mục nào.
**Testing:** `node --test tests/*.mjs` (60 đạt); Chromium 1360px và 390px với 16 mục thử, tổng tài sản và nợ không đổi khi xóa, hoàn tác, khôi phục. Chưa thử đồng bộ hai máy cho phần này.

## [3.6.0] — 2027-01-01 · Hai quỹ chi tiêu tự trừ (Phase 4)
**Added:** cửa sổ "Loại chi nào trừ quỹ nào" (Tài sản & Quỹ, Quỹ, nút ⋯), lưu ở `finance.catFund`, đồng bộ trong dòng `app.share` của tab CONFIG khi đã bật đồng bộ. Danh mục "Du lịch" (Quỹ 2).
**Changed:** Di chuyển, Sức khỏe mặc định trừ Quỹ 1; "Khác" để người ghi tự chọn. Sửa danh mục thì quỹ đổi theo, trừ khi quỹ đã được chọn tay. Tên mặc định đổi thành "Quỹ 1 – Sinh hoạt", "Quỹ 2 – Cá nhân"; tên tự đặt giữ nguyên. Bảng trước và sau của khoản chi cũ tính lại ngay khi chọn.
**Data:** không đổi quỹ của giao dịch đã lưu. Khoản cũ chưa trừ quỹ chỉ bị trừ khi bấm xác nhận trong "Khoản chi cũ chưa trừ quỹ".
**Testing:** `node --test tests/*.mjs` (59 đạt); Chromium 1360px và 390px: ghi, sửa, đổi quỹ, xóa, hai máy qua Apps Script giả, số dư khớp. Chưa thử với Sheet thật.
**Notes:** quay lại bản trước: commit `b111bed`.

## [3.5.0] — 2027-01-01 · Sao lưu Finance ra Google Sheet mới
**Added:** nút "Sao lưu ra Google Sheet" và "Tải file Excel" trong Cài đặt Finance (`js/finance/finBackup.js`, `finXlsx.js`, `saveSheet` trong `driveApi.js`). Dùng kết nối Google Drive của Experience, quyền `drive.file`. Sheet nằm trong Drive của người bấm, mỗi máy một Sheet, mỗi ngày tự cập nhật một lần khi phiên Google còn hạn.
**An toàn:** ghi xong đọc lại mã kiểm tra; dữ liệu hụt quá nửa thì hỏi trước khi ghi đè. Sheet cũ và cách đồng bộ cũ giữ nguyên.
**Testing:** `node --test tests/*.mjs`; file Excel mở bằng openpyxl; luồng Google chạy với máy chủ giả. **Chưa thử với Google thật.**
**Chưa có:** nhập lại dữ liệu từ Sheet (tab DATA giữ nguyên dữ liệu gốc để làm sau).

## [3.4.0] — 2027-01-01 · Gộp ASSETS và FUNDS (Phase 3)
**Changed:** hai tab thành một tab "Tài sản & Quỹ" (`js/finance/finWealth.js`) có sáu phần: Tổng quan, Tài sản, Quỹ, Nợ, Mục tiêu, Lịch sử. `finAssets.js`, `finFunds.js` chỉ còn trả về các khung, cửa sổ và công thức giữ nguyên. Link `#finance/assets`, `#finance/funds` mở đúng phần.
**Added:** biểu đồ phân bổ tài sản và quỹ, biến động tài sản theo ngày, lịch sử chung của mọi quỹ.
**Data:** thêm `finance.netLog` (mỗi ngày một dòng tổng tài sản và nợ, chỉ trên máy). Không đổi, không xóa dữ liệu cũ.
**Testing:** `node --test tests/*.mjs`; Chromium 1360px và 390px bằng dữ liệu thử. Chưa thử điện thoại thật.
**Notes:** quay lại bản trước: commit `9ddc74f`.

## [Chưa đánh số] — 2027-01-01 · Finance lên cloud, Phase 2: thiết kế dữ liệu
**Added:** quy tắc truy cập Firestore chỉ cho hai Gmail (`firebase/firestore.rules`), hướng dẫn tạo dự án, phần so sánh và gộp dữ liệu máy với cloud (`js/finance/finCloudPlan.js`).
**Changed:** không có gì thay đổi trong app, file mới chưa được nối vào.
**Testing:** `node --test tests/*.mjs`; quy tắc chạy trên Firestore emulator: người ngoài bị chặn, bản cũ bị từ chối, không xóa hẳn được, chuyển 300 dòng lên và đọc về khớp tổng. Chưa thử với Firebase thật và dữ liệu thật.

## [3.3.0] — 2027-01-01 · Khu phố 3D sang PRESENT, bạc không cộng vào vàng
**Changed:** khu phố 3D nằm ở đầu Finance PRESENT (`#street-slot` trong `finPresent.js`); Dashboard trở lại nền trời, đồng hồ, thời tiết như trước 3.2.0.
**Fixed:** nút "+ Tài sản" chọn sẵn loại Vàng, gõ tên "Bạc…" mà không đổi loại thì món đó bị lưu là Vàng và không sửa được loại. Giờ `kindOf()` trong `finCalc.js` nhận loại theo tên khi tên chỉ nhắc một thứ; cửa sổ sửa có ô Loại.
**Data:** không tự sửa dữ liệu đã lưu, chỉ đọc đúng loại. Tổng tài sản không đổi. Món chỉ đổi loại khi người dùng bấm Lưu.
**Testing:** `node --test tests/*.mjs`; Chromium 1100px, 1360px và 390px: lặp lại lỗi, sửa loại, mở thẻ, thời tiết, chuyển trang. **Chưa thử Safari, điện thoại thật.**
**Notes:** quay lại bản trước: commit `f70179d`.

## [Chưa đánh số] — 2026-12-31 · Career: roadmap công việc
**Added:** roadmap ở trang Career: việc chính Shopdrawing (bộ ISO chuẩn, DCE, Lisp, Base) và ba việc thêm; ấn trạng thái để đổi Chưa làm → Đang làm → Xong; ấn tên việc để sửa, thêm bước, ghi chú (`js/career/`, `css/career.css`).
**Changed:** Quest, Ghi chú, Link của Career nằm trong phần thu gọn (dữ liệu giữ nguyên).
**Data:** trường mới `modules.career.roadmap`.
**Testing:** `node --test tests/*.mjs`; Chromium 1360px và 390px. Chưa thử điện thoại thật.
**Notes:** roadmap chưa đồng bộ giữa hai máy, chưa cộng EXP. Hai việc AI mới là mục tiêu trên roadmap. Bước tiếp: điền các bước thật.

## [3.2.0] — 2026-12-31 · Dashboard: khu phố sống
**Added:** khu phố 3D ở đầu Dashboard (`js/street/`): trời, nắng, trăng, đèn, mây, mưa theo giờ và thời tiết thật; Vàng, Bạc, Tiết kiệm là nhân vật đang làm việc; Hiếu và Vi làm việc ban ngày, đi dạo buổi tối, ngồi nghỉ khi khuya. Nhãn chỉ có tên và một con số, ấn vào mới hiện chi tiết. Nút "Dùng vị trí của tôi" cho thời tiết.
**Changed:** đồng hồ và thời tiết gọn thành một nút (`skyHero.js`); phần nhân vật và 4 chỉ số nằm dưới khu phố.
**Cách tính:** tiền công = Lương và Thưởng đã ghi của tháng gần nhất có lương (trong 3 tháng), chia đều số ngày của tháng; chưa ghi thì dùng thu nhập tham chiếu. Lãi tiết kiệm là dự kiến, bỏ khoản đã đáo hạn. Lời lỗ vàng bạc là tạm tính, không cộng vào tiền kiếm được. Mọi số lấy từ `finCalc.js`.
**Data:** chỉ đọc Finance, không thêm khóa lưu.
**Thư viện:** Three.js r170 (giấy phép MIT) nằm trong `js/vendor/`, chỉ tải khi mở Dashboard. Máy không có WebGL dùng nền trời cũ.
**Testing:** `node --test tests/*.mjs`; Chromium 1360px và 390px: ngày, chiều, tối, khuya, mưa dông, chưa có dữ liệu, giảm hiệu ứng, không có WebGL, mất WebGL giữa chừng. **Chưa thử Safari, điện thoại thật.**
**Notes:** quay lại bản trước: commit `4cfcb80`.

## [Chưa đánh số] — 2026-12-31 · Knowledge: kho lưu để xem sau
**Added:** lưu link, ảnh, quote, video YouTube/Facebook ở trang Knowledge; lọc theo loại, tìm, ghi chú, đánh dấu đã xem (`js/knowledge/`, `css/knowledge.css`).
**Changed:** quest và ghi chú Knowledge nằm trong phần thu gọn; link cũ hiện chung trong kho (dữ liệu giữ nguyên chỗ); "Sao lưu đầy đủ" gồm cả ảnh Knowledge.
**Data:** mục mới ở `modules.knowledge.items`, ảnh ở IndexedDB.
**Testing:** `node --test tests/*.mjs`; Chromium máy tính và iPhone giả lập. Chưa thử phát video thật (môi trường thử chặn YouTube/Facebook).
**Notes:** chưa đồng bộ giữa hai máy. Bước tiếp: thử trên điện thoại thật.

## [3.1.0] — 2026-12-31 · Finance: giao diện tối giản
**Changed:** 6 mục và Cài đặt theo kiểu thẻ trắng bo lớn trên nền xám; mỗi thẻ chỉ có tên và số chính, ấn vào mới mở chi tiết (`fold` có thêm `peek`). Ô nhập của Hiếu và Vi gấp Ngày, Trả từ, Lấy từ quỹ vào một dòng tóm tắt; HISTORY gấp bộ lọc; FUNDS xếp hai cột, việc ít dùng nằm trong nút ⋯.
**Added:** PRESENT báo quỹ đã chi quá số đang có. Việc gấp (vượt ngân sách, quỹ âm, quá hạn) luôn hiện, không gấp lại.
**Removed:** các dòng giải thích dưới con số; dòng nhắc đóng quỹ trong Việc cần làm vì trùng thẻ Đóng quỹ. Không xóa dữ liệu hay tính năng.
**Data:** không đổi dữ liệu, công thức, đồng bộ, `Code.gs`.
**Files Changed:** `css/finance-soft.css` (mới), `index.html`, `js/finance/` finPresent, finView, finUi, finEntry, finAssets, finFunds, hvModulesA, hvModulesB.
**Testing:** 32 kiểm thử công thức; Chromium 1360px và 390px: ghi, sửa, tìm, dự kiến, bán vàng, mở mọi thẻ và bấm mọi con số ở 5 mục. **Chưa thử Safari, điện thoại thật.**
**Notes:** quay lại bản trước: commit `e30eb85`.

## [Health: chỗ đau] — 2026-12-31
**Added:** bản đồ cơ thể (trước, sau) trong Health để Hiếu và Vi ghi chỗ đau, mức độ, ngày, ghi chú; đánh dấu đã khỏi, vẫn hiện "đã từng đau"; khung Bài tập và Ăn uống (chưa có nội dung).
**Data:** thêm `modules.health.pains`; không đổi dữ liệu cũ. Chưa đồng bộ giữa hai máy.
**Files Changed:** `js/health/`, `css/health.css`, `tests/health.test.mjs`, `js/views.js`, `js/app.js`, `index.html`.
**Testing:** `node --test`; Chromium 1360px và 390px. Chưa thử điện thoại thật, Safari.
**Notes:** bước tiếp theo là điền nội dung bài tập, ăn uống và đồng bộ chỗ đau giữa hai máy.

## [3.0.0] — 2026-12-31 · Finance: các mục nối với nhau
**Added:** nút "Ghi thu chi" ở mọi mục với dòng xem trước (`effects`); cửa sổ "từ đâu ra" cho mọi con số (`finDrill.js`); Việc cần làm ở PRESENT; OVERVIEW 3/6/12 tháng (`overview`); FORECAST theo tháng và so với thực tế (`forecast`); mục ASSETS (`finAssets.js`), bán vàng, rút tiết kiệm, hồ sơ dự án đã xong; đồng bộ tài khoản, tài sản, nợ, ngân sách (tự chọn bật); 4 kiểm thử mới.
**Changed:** 6 mục nằm ngang, PLAN thành phần thu gọn cuối OVERVIEW; bảng mức đóng gộp vào danh sách quỹ; mọi mục dùng chung một tháng; giao diện mới ở `css/finance-app.css`, phông Be Vietnam Pro (giấy phép OFL) nằm trong `css/fonts/`; tự đồng bộ khi mở trang, khi quay lại và mỗi 5 phút.
**Fixed:** liên kết tài khoản, khoản nợ của giao dịch không còn mất ở máy kia; khoản chi từ Quỹ 1 mặc định là của cả hai; bán hoặc rút không còn phải sửa tay hai nơi.
**Removed:** không xóa dữ liệu. Bản Finance trước nâng cấp nằm ở khóa `LIFE_GAME_FIN_BEFORE_3.0.0`, tải về ở Cài đặt.
**Data:** không đổi `Code.gs`. HISTORY thêm dấu `[TK: …]` trong ghi chú; tài khoản, tài sản, nợ, ngân sách là các dòng `app.<BẢNG>.<mã>` trong tab CONFIG, chỉ gửi khi bật đồng bộ.
**Testing:** 32 kiểm thử công thức; Chromium 1360px và 390px: ghi, sửa, tìm, dự kiến, bán vàng, bấm thử mọi con số ở 5 mục; hai máy với Google Sheets giả lập (script mới, script cũ, mất mạng); nâng cấp từ 2.25. **Chưa thử Google Sheet thật, Safari, điện thoại thật.**
**Notes:** quay lại bản trước: commit `3d5e019`.

## [2.25.0] — 2026-12-31 · Finance: tài sản cũ và thứ tự quỹ
**Changed:** FUNDS có nút Sắp xếp để đổi thứ tự ưu tiên của quỹ (`order`, đồng bộ trong `#app {…}`); bảng đóng theo tháng nằm trong phần thu gọn "Ai đã góp bao nhiêu"; "Tiền gửi tiết kiệm" đổi tên thành "Tài sản", gồm cả vàng, bạc.
**Added:** tài sản có giá mua, ngày mua, % Hiếu chịu lỗ (`cost`, `buyDate`, `shareHieu`); "Dán từ bảng" trong Tài khoản, tài sản và nợ (chỉ thêm, dán lại không trùng; tiết kiệm có kỳ hạn, tự tính đáo hạn và lãi; bảng đóng quỹ cũ thành lịch sử, là FUND_LOGS không có `fundId`); PRESENT hiện lời lỗ tạm tính, không tính là chi.
**Notes:** chưa có thao tác bán; tài sản vẫn chưa đồng bộ giữa hai máy. Số liệu thật chỉ nhập trên trang, không đưa vào repo.
**Testing:** 28 kiểm thử công thức; Chromium 1360px và 390px, đồng bộ hai máy với Google Sheets giả lập. **Chưa thử Safari, điện thoại thật.**

## [2.24.0] — 2026-12-31 · Finance: bảng đóng quỹ theo tháng, ghi đủ số tiền
**Added:** hai bảng ở FUNDS: tiền đóng theo tháng (Hiếu, Vi, Tổng, kèm tổng đã đóng và mục tiêu) và mức đóng mỗi tháng theo quỹ; mục "Đã ẩn" có nút Hiện lại.
**Changed:** mọi số tiền trong Finance ghi đủ (15.000.000đ), không viết tắt tr, k, tỷ; dòng thông tin dưới mỗi quỹ to hơn, tách Hiếu và Vi; "Dự phòng ốm đau" nằm trong Quỹ 5; "Mua nhà" (1 tỷ) được ẩn và trừ khỏi mục tiêu của Quỹ 5, không ẩn nếu đang có tiền. Bảng tháng thay cho phần thu gọn "Ai đã góp bao nhiêu".
**Removed:** không xóa dữ liệu.
**Data:** thêm trường quỹ `keep` (đã bấm Hiện lại) trong `#app {…}`. Không đổi `Code.gs`.
**Testing:** 26 kiểm thử công thức; Chromium 1360px và 390px, đồng bộ hai máy với Google Sheets giả lập. **Chưa thử Safari, điện thoại thật.**

## [2.23.0] — 2026-12-31 · Finance: xếp lại 10 quỹ
**Added:** Quỹ 6 đến 9 (`fund_sinhcon`, `fund_nhacua`, `fund_giadinh`, `fund_nangcap`) gom các món cùng loại; danh sách khoản gửi tiết kiệm cho Quỹ 3, 5, 10; cửa sổ đóng tiền cả tháng; xem trước khoản chi cũ chưa trừ quỹ; 5 kiểm thử mới.
**Changed:** đổi tên Quỹ 2, 3, 5, 10 (mã quỹ giữ nguyên, tên đã tự sửa thì không đổi). Khoản chi mới tự chọn quỹ theo danh mục, đổi được trong ô nhập. Quỹ hằng tháng không ghi hạn riêng thì hạn đóng là ngày 5 (trước là cuối tháng). Quỹ 5 chưa tính mức góp khi Quỹ 3 chưa đủ.
**Fixed:** món WISHLIST bị bỏ sót khi mã WL trên Sheet được xếp lại: nhận ra món bằng tên gốc.
**Removed:** không có.
**Data:** không đổi `Code.gs`. Trường quỹ mới `afterId`, `parent`, `src`, `v` nằm trong `#app {…}` của APP_FUNDS. Khoản gửi là một dòng FUND_LOGS, thông tin gửi ở đầu ghi chú `[Gửi TK {…}]`; `amount` = 0 nếu gửi tiền đã có trong quỹ.
**Testing:** 25 kiểm thử công thức; Chromium 1360px và 390px, nâng cấp dữ liệu 2.22, đồng bộ hai máy với Google Sheets giả lập. **Chưa thử với Google Sheet thật, Safari, điện thoại thật.**
**Notes:** khoản chi đã ghi từ trước chưa bị trừ quỹ, chờ người dùng xác nhận. Quay lại bản trước: commit `62c71d0`.

## [2.22.0] — 2026-12-31 · Finance: gộp FUNDS và WISHLIST, sổ Mừng cưới
**Added:** mục tiêu nằm chung trong `funds[]` (`kind`, `deadline`, `priority`, `hold`, `done`, `historyId`, `note`); sổ mừng cưới (nhận, mừng lại, khép khoản); rút và chuyển tiền giữa các quỹ; tách quỹ gom chung thành từng mục tiêu; 5 kiểm thử mới.
**Changed:** `finFunds.js`: hai nhóm Mục tiêu và Quỹ hằng tháng, mỗi việc một dòng, chi tiết thu gọn. Link `#finance/wishlist` mở FUNDS. PRESENT chỉ hiện quỹ có mức góp.
**Fixed:** tiền mừng cưới (danh mục "Mừng cưới", loại Thu hoặc Vay) được tính là nợ, không phải thu nhập.
**Removed:** tab WISHLIST. Dữ liệu `wishlist[]` và tab WISHLIST trên Sheet được giữ nguyên; mỗi món được chép một lần thành mục tiêu `GOAL_<mã>`.
**Data:** không đổi `Code.gs`. Trường của mục tiêu được gói cuối cột `details` của APP_FUNDS (`#app {…}`); liên kết mừng lại nằm trong ghi chú HISTORY (`[Mừng: mã]`, `[Đã khép]`), thiếu cột `note` thì khớp theo tên.
**Testing:** 20 kiểm thử công thức; Chromium 1360px và 390px; đồng bộ hai máy với Google Sheets giả lập đúng cột của Code.gs bản 2. **Chưa thử với Google Sheet thật, Safari, điện thoại thật.**

## [2.21.1] — 2026-12-31 · Sửa đồng bộ Google Sheet
**Changed:** `Code.gs` (version 2, **cần dán lại và deploy bản mới**): quỹ của app nằm ở tab `APP_FUNDS` tự tạo, không đọc hay ghi tab `FUNDS` tự kẻ; sửa dòng chỉ ghi vào cột app biết, giữ nguyên cột viết tay. `finSheets.js` gửi thêm `opening`, `fixHieu`, `fixVi`, `dueDay`, `archived` của quỹ.
**Fixed:** đồng bộ luôn báo "Không tìm thấy cột id"; mất `note` và `fundId` khi HISTORY thiếu cột `note`; quỹ bị đưa về mặc định khi tab FUNDS không phải bảng của app. Ô URL từ chối link Sheet.
**Data:** thêm `sync.noteOk`. Không đổi khóa lưu trữ.
**Testing:** chạy `Code.gs` trong bộ nhớ trên bản sao cấu trúc Sheet thật, hai máy, script cũ và mới. **Chưa thử trên Apps Script thật.**
**Notes:** Trên Sheet cần gõ `note` vào ô J1 của HISTORY. Dòng HISTORY không có `id` thì app không đọc.

## [2.21.0] — 2026-12-31 · Finance giai đoạn 1: PRESENT và FUNDS mới
**Added:** `js/finance/finCalc.js` (bộ tính toán dùng chung, hàm thuần), `finPresent.js` (PRESENT mới), `finMoney.js` (cửa sổ khai báo tài khoản, tài sản, nợ, ngân sách, quỹ; xử lý vượt ngân sách), `tests/finCalc.test.mjs`. Giao dịch loại Chuyển, Trả nợ, Vay; chọn tài khoản và quỹ khi nhập. Bản sao dữ liệu trước nâng cấp: khóa `LIFE_GAME_V2_BEFORE_2.21.0`, tải về ở Cài đặt của Finance.
**Changed:** `finFunds.js` viết lại; thứ tự tab: PRESENT đứng đầu; `#finance/<tab>` mở đúng tab; Finance mở ở tháng hiện tại; cài mới không còn thu nhập và nợ ghi sẵn.
**Fixed:** Chuyển tiền bị tính là chi; khoản chung không theo người thanh toán; số dư quỹ có hai nguồn; danh mục Khác trừ thu với chi; xóa giao dịch không mở lại khoản dự kiến, món mua đã gắn.
**Data (cộng thêm, không xóa trường cũ):** `historyTx[].{accountId,toAccountId,fundId,debtId,createdAt}`; `accounts/assets/debts[].{owner,openingDate,openingTs,archived}`; `funds[].{opening,fixHieu,fixVi,dueDay,archived}`; `budgets[].{person,month,kind,toMonth,fundLogId}`; `debtNone`; `sync.openingOk`. Lần rút bù từ quỹ là `fundLogs` có số tiền âm. Mục cũ chưa có `owner` chỉ được cộng sau khi xác nhận.
**Testing:** 15 kiểm thử công thức (`node --test tests/*.mjs`); Chromium: dữ liệu kiểu v2.19, luồng nhập đầy đủ, 1360px và 390px; Google Sheets giả lập với ba máy; trình duyệt gần đầy bộ nhớ. **Chưa thử với Google Sheet thật, Safari, điện thoại thật.**
**Notes:** `Code.gs` không đổi. Quay lại bản trước: commit `5af1389` (v2.19.0).

## [2.20.0] — 2026-12-31 · Bảo vệ dữ liệu + hai ô nhập Hiếu/Vi
**Added:** `js/finance/finEntry.js` (hai ô nhập thu chi, giữ nội dung đang gõ dở); `js/backup.js` (sao lưu đầy đủ gồm ảnh/video Experience, nhập file có kiểm tra và hỏi lại); cảnh báo an toàn dữ liệu trong `app.js`.
**Changed:** `finSheets.js` viết lại: thay đổi vào hàng chờ trước rồi mới gửi, tự gửi lại khi mở app / có mạng / mỗi 60 giây; kéo về thì gộp theo id. Forecast, Wishlist, Funds chọn thẳng Hiếu hoặc Vi trên nút bấm. `store.js`: `save()` báo lỗi thay vì ném lỗi, `refresh()` cho việc chạy nền, nhận thay đổi từ tab khác.
**Fixed:** kéo dữ liệu ghi đè History/Forecast/Wishlist; hàng chờ không bao giờ được gửi lại; dữ liệu hỏng bị ghi đè; ngày mặc định trong Finance theo UTC.
**Removed:** phần "Đăng nhập tài khoản". Mật khẩu Google Sheet vẫn còn (Cài đặt), vì `Code.gs` dùng nó để chặn người lạ.
**Data (cộng thêm, tương thích ngược):** `finance.sync.{v,known,removed}`; `sync.pending[]` chỉ còn `{op,sheet,id,at}`, hàng chờ cũ được chuyển đổi một lần. Khóa mới: `LIFE_GAME_V2_CORRUPT_<thời điểm>`, `LIFE_GAME_FIN_BEFORE_SYNC`. Không xóa khóa hay mảng cũ nào.
**Testing:** Chromium headless với Google Sheets giả lập (hai máy, mất mạng, xóa ở máy kia, Sheet bị xóa trắng, có mật khẩu). **Chưa kiểm thử với Google Sheet thật**, Vercel, Safari.
**Notes:** `Code.gs` không đổi, không cần deploy lại.

## [2.19.0] — 2026-12-18 · Finance Module Redesign (4 mục tối giản)
**Added:** `js/finance/finBudgets.js` (ngân sách tháng theo danh mục), `js/finance/finHistory.js` (thu chi theo tháng/năm mở chi tiết, kế hoạch đã hoàn thành kèm danh sách từng món đã mua, nợ đã thanh toán).
**Changed:** `finData.js` & `finView.js` (thu gọn menu còn 4 mục `OVERVIEW`, `PLAN`, `TRANSACTIONS`, `HISTORY` + nút Cài đặt/Theme trên header, ánh xạ an toàn tab cũ); `finOverview.js` (3 khu vực Hiện tại / Tương lai / Quá khứ, tách rõ thực tế vs dự kiến); `finPlans.js` & `finPlanActions.js` (3 bảng Nợ / Tài khoản / Đồ cần mua + nhập số tiền thực tế khi hoàn thành); `finAccTx.js`, `finPages.js`, `finActions.js` (bảng nhập thu chi, nhắc định kỳ chống trùng 2 lớp).
**Testing:** Đã kiểm tra toàn bộ import/export giữa các file JS (0 lỗi thiếu import). Chưa kiểm thử tự động trên trình duyệt — chờ người dùng nghiệm thu trên `http://localhost:4173/`.

## [2.18.0] — 2026-12-17 · Experience v1.1.0 — Google Drive
**Added:** `js/cloud/driveApi.js` (OAuth token flow qua Google Identity Services, thư mục, upload resumable + XHR progress, tải về, thùng rác, hạn mức) và `js/experience/expCloud.js` (hàng đợi 3 luồng, panel tiến trình, huy hiệu, hàng đợi xóa); hộp thoại "☁ Drive"; `HUONG_DAN_GOOGLE_DRIVE.md`.
**Changed:** `expMedia.js` (giới hạn/định dạng, đọc dự phòng từ Drive + cache IndexedDB), `expActions.js`, `expView.js`, `expStyle.js`, `expData.js` (thêm `pendingDeletes`, media có thể có `remote`/`sync`).
**Data (cộng thêm, tương thích ngược):** `media[].remote{p,id,thumbId,path,size,at}`, `media[].sync`, `experience.pendingDeletes[]`; cấu hình ở localStorage `LIFE_GAME_CLOUD_V1` (Client ID, không có secret); token chỉ ở sessionStorage.
**An toàn dữ liệu:** chỉ SAO CHÉP, không xóa bản local; xác minh dung lượng trên Drive trước khi đánh dấu `synced`; xóa = vào thùng rác Drive (30 ngày); không đụng GitHub assets.
**Testing:** 48 test Drive (Drive/Identity giả lập vì sandbox không có internet) + 71 Experience + 150 hồi quy đạt. **Chưa kiểm thử với Google thật** — xem checklist trong HUONG_DAN_GOOGLE_DRIVE.md.

## [2.17.0] — 2026-12-17 · Experience v1.0.0
**Added:** `js/experience/` (expData, expMedia, expActions, expView, expStyle): Album, Tin vui–Tin buồn, Dấu mốc (timeline), Bài học, Before & After, Tổng kết năm, Ngày này năm xưa, thống kê, tìm kiếm/lọc, sao lưu & khôi phục kèm ảnh.
**Changed:** `store.js` (thêm `experience` vào state mặc định + merge), `app.js` (route/action cho Experience, reset popup khi đổi trang), `version.js`.
**Data:** `state.experience = {albums[], entries[], media[], ba[], ui}`; file ảnh/video ở IndexedDB `lifegame-experience-media` (state chỉ giữ id + metadata). `modules.experience` (quests/notes/links/exp) giữ nguyên, xem ở chế độ "cũ".
**Testing:** 71 test Experience (ảnh/video thật, lightbox, CRUD, lọc, timeline, sao lưu/khôi phục, mobile) + 150 test hồi quy Goals/lịch đạt (Chromium headless). Chưa kiểm thử Vercel/Safari/thiết bị thật.
**Notes:** "Xuất JSON" của app KHÔNG chứa ảnh/video của Experience — dùng nút "Sao lưu" trong trang Experience. Nút Reset của app xóa dữ liệu localStorage nhưng không xóa ảnh trong IndexedDB.

## [2.16.1] — 2026-12-17 · Monthly Calendar UI (Goals Planner v3.1.1)
**Changed:** `buildMonthGrid` thay bằng `buildTriMonthGrids` (lưới liên tục 3 tháng: tuần giáp ranh thuộc tháng trước, tháng sau bắt đầu thứ 2 kế tiếp, không trùng/không mất ngày); class `past`/`spill` cho ô ngày; CSS tiêu đề tháng, hôm nay, ngày đã qua. Không đổi dữ liệu/lưu trữ.
**Testing:** 72 mốc tháng (2025–2030) kiểm tra phủ đủ ngày, đúng cột thứ; 25 test UI + 125 test hồi quy đạt. 12/2026 = 5 hàng, 01/2027 = 4 hàng (từ 04/01), 02/2027 = 4 hàng. Chưa kiểm thử Vercel/thiết bị thật.

## [2.16.0] — 2026-12-16 · Weekly View dạng bảng (Goals Planner v3.1.0)
**Added:** bảng tuần 4 cột (Ngày / Tên công việc / Chi phí / Ưu tiên) + checkbox hoàn thành; trường tùy chọn `task.cost` (số nguyên VNĐ, thiếu = 0); `ui.wkDay/wkPri/wkDone/wkSort/wkAddDate`.
**Changed:** `weekView` trong `goalsView.js`; hành động/sự kiện bảng trong `goalsActions.js`; CSS trong `goalsStyle.js`; `goalsData.js` (parseCost, fmtMoney, mặc định ui). Monthly/List View không đổi.
**Testing:** 34 test bảng tuần + 91 test hồi quy đạt (Chromium headless, desktop/mobile). Chưa kiểm thử Vercel/thiết bị thật.
**Notes:** kéo thả dòng sang ngày khác sẽ đổi ngày của việc đó; thứ tự trong cùng ngày theo thứ tự mảng `tasks`.

## [2.15.1] — 2026-12-16 · Lịch kế hoạch UI (Goals Planner v3.0.1)
**Changed:** giao diện lịch 3 tháng (Apple Minimal × Linear), bảng màu pastel, pill sự kiện, nút thêm nhanh khi hover, dải sự kiện trong khoảng xem. Chỉ sửa `goalsStyle.js`, `goalsView.js` (phần lịch), `goalsData.js` (màu mặc định + nâng màu cũ), `version.js`.
**Testing:** 19 test giao diện + 72 test hồi quy đạt (Chromium headless, desktop 1440 / mobile 390). Dữ liệu sự kiện không bị thay đổi. Chưa kiểm thử Vercel/thiết bị thật. Dự án không có bước build; đã `node --check` mọi file JS đã sửa.

## [2.15.0] — 2026-12-16 · Goals Planner v3.0.0
**Added:** 3 bảng (Tuần này / Tuần sau / Đã hoàn thành) + lịch 3 tháng (Tháng/Tuần/Danh sách) cùng một nguồn dữ liệu `goalsPlanner.tasks[]` + `events[]`; kéo thả, tô màu khoảng ngày, danh mục tùy chỉnh, lặp lại, sao chép tuần/tháng, nhắc việc, thống kê, lịch sử.
**Changed:** viết lại `js/goals/goalsData.js`, `goalsActions.js`, `goalsView.js`; thêm `goalsStyle.js`; `views.js` bỏ dòng "bộ khung" ở trang Goals; `version.js`.
**Fixed:** nút Lưu trong popup ngày không chạy (stopPropagation chặn bộ xử lý click chung); mất chữ khi re-render; gán sai task theo số dòng; `--ink` không tồn tại; lịch 5 hàng gộp ngày.
**Files Changed:** js/goals/goalsData.js, goalsActions.js, goalsView.js, goalsStyle.js (mới), js/views.js, js/version.js, CHANGELOG.md, PROJECT_STATE.md.
**Testing:** 72 test tự động bằng Chromium headless (CRUD, hoàn thành/khôi phục, đồng bộ lịch, sự kiện nhiều ngày, kéo thả, lặp lại, sang tuần mới, reload, migration, responsive). **Chưa kiểm thử:** Vercel, điện thoại thật, Safari/Firefox.
**Notes:** dữ liệu cũ `days` được giữ nguyên (chỉ đọc) + sao lưu `LIFE_GAME_GOALS_BACKUP_V1`. File trùng `js/goals/*.js.js` không được nạp, nên xóa khi tiện.

## [2.14.0] – 2026-12-15 — Premium UI · Giai đoạn 4: áp dụng cho toàn bộ module
**Added**
- Khối CSS "GĐ4" cuối `css/ui-system.css` — chỉ CSS, không đổi mẫu HTML hay logic của module nào.
- **Đổi tông toàn app** bằng cách đổi biến màu gốc (`--gold`/`--gold2` → xanh-tím #8B9CFB/#C7D0FF, `--purple` → #A78BFA, nền/viền/chữ theo token) rồi ghi đè các chỗ vàng đặt cứng (viền panel, avatar, vòng level, huy hiệu Lv, Power, thanh tiến độ, nút chính, Relationships tier…).
- **Finance và Development (Dark):** nền trong suốt nên thấy nền động, màu nhấn xanh-tím; hộp modal giữ nền gần đặc để dễ đọc. Chế độ Light của hai module giữ nguyên nền sáng.
- Chuyển tab Finance: chỉ phần nội dung mờ + trượt nhẹ (`#main.ds-sub`); thẻ lưới có nhịp xuất hiện; thanh tiến độ `.bar` cũ mọc lên khi vào trang.
- Modal dùng chung (`.lg-modal`, `.rmodal`, `.f-modal`, `.sk-modal`): nền mờ + hộp kính + hiện dần.
**Changed:** `ambient.js` `uiAfterRender(nav, sub)` nhận thêm tab con; `app.js` truyền `state.finance.tab` (1 dòng). Tiêu đề h1–h3 chuyển sang phông không chân (Hero giữ Georgia). Tuỳ chọn hiệu ứng giảm tắt toàn bộ animation mới.
**Files Changed:** sửa `css/ui-system.css` (chỉ thêm cuối file), `js/ui/ambient.js`, `js/app.js`, `js/version.js`, `CHANGELOG.md`, `PROJECT_STATE.md`. Không sửa `style.css`, `store.js`, `data.js`, `views.js` và các file view/module.
**Fixed / lưu ý kỹ thuật:** không dùng `backdrop-filter` trên `.fin`/`.dv` vì nó biến phần tử thành "khung chứa" của `position:fixed` và làm modal bên trong lệch khỏi màn hình; đã kiểm tra modal Finance, Relationships, Lịch sử cập nhật vẫn phủ đúng toàn màn hình.
**Testing:** Chromium thật (Playwright), 55/55 đạt: duyệt cả 13 trang (không tràn ngang, không lỗi JS), token màu mới, Character không còn viền vàng, Finance/Development nền trong suốt và không backdrop-filter, duyệt mọi tab Finance, đổi tab kích hoạt/gỡ hiệu ứng, modal Finance/Relationships/Lịch sử phủ đúng màn hình, hộp modal Finance đủ đặc, Finance Light vẫn nền sáng, giảm hiệu ứng tắt animation, `LIFE_GAME_V2` nguyên vẹn, mobile 390px (6 trang) không tràn ngang. Đã xem ảnh chụp Character, Finance, Development, modal. Hồi quy GĐ1–GĐ3 vẫn đạt.
**Not tested:** Vercel, điện thoại thật, Safari/Firefox, FPS trên laptop trung bình, Development ở chế độ Light bằng mắt (chỉ kiểm tra nền đặc), dữ liệu lớn.
**Notes:** (1) Màu nhấn đã chuyển sang xanh-tím theo đặc tả; muốn quay lại vàng amber chỉ cần xoá khối "GĐ4" cuối `ui-system.css` (dòng `:root{--bg…}` đổi biến gốc là phần quyết định màu). (2) Hộp Weather (`sk-*`) và nền trời của Hero giữ phong cách riêng. (3) Khối Hero "Live earnings" của Finance giữ gradient indigo cũ (vốn đã cùng tông). (4) Việc còn lại ở GĐ5: bàn phím cho menu, đo hiệu năng, rà responsive/animation lần cuối.

## [2.13.0] – 2026-12-15 — Premium UI · Giai đoạn 3: HOME Dashboard
**Added**
- `js/ui/home.js` — HOME mới (hàm `renderHome()`), dùng lại toàn bộ hàm/dữ liệu của `store.js` (không đổi logic, không đổi cấu trúc dữ liệu): Hero giữ nguyên nền động/đồng hồ/thời tiết + **lời chào theo giờ Việt Nam** + KPI đếm số; hàng **4 StatCard** (EXP hôm nay, Quest đã xong, Chuỗi ngày, Quest đang chờ); **Tiến độ** (HP/MP/tổng + tiến độ theo module từ quest thật); **biểu đồ EXP 7 ngày** (SVG, cột mọc lên khi vào trang; trạng thái trống có hướng dẫn); **Hoạt động gần đây** dạng timeline; **Thành tựu** (huy hiệu đã đạt + gần đạt kèm tiến độ, link "Xem tất cả"); lưới Life OS có thanh tiến độ quest.
- `js/ui/widgets.js` — widget thu gọn/mở rộng (chuột + Enter/Space), nhớ ở `LIFE_GAME_UI_V1.dash.closed`; bấm gập chỉ đổi class nên chữ đang gõ ở "Ghi nhanh" không bị mất.
- CSS HOME (cuối `css/ui-system.css`, phạm vi `.ds-home`): grid 4→2 cột, 2 cột→1 cột; hỗ trợ giảm hiệu ứng.
**Changed:** `app.js` gọi `renderHome()` thay `renderDashboard()` (1 dòng + 1 import). **`renderDashboard()` cũ trong `views.js` còn nguyên** — muốn quay về bản cũ chỉ cần đổi lại dòng đó. Tất cả chức năng cũ của HOME còn: Ghi nhanh (Quest/Ghi chú/Nhật ký), tick hoàn thành quest, bấm avatar/thẻ module để chuyển trang, Hero sky.
**Files Changed:** mới `js/ui/home.js`, `js/ui/widgets.js`; sửa `js/app.js`, `js/ui/ambient.js` (+1 import, +1 lệnh), `css/ui-system.css` (chỉ thêm cuối file), `js/version.js`, `CHANGELOG.md`, `PROJECT_STATE.md`. Không sửa `store.js`, `data.js`, `views.js`.
**Fixed (trong lúc phát triển):** thẻ Thành tựu ban đầu xếp huy hiệu chưa đạt lên trước nên huy hiệu đã đạt không bao giờ hiện; đã đổi để luôn hiện tối đa 2 huy hiệu đã đạt rồi tới huy hiệu gần đạt nhất.
**Testing:** Chromium thật (Playwright), 31/31 đạt: thêm quest/ghi chú qua UI, tick hoàn thành (dữ liệu `LIFE_GAME_V2` đúng: 1 quest xong, EXP hôm nay khớp lịch sử), số liệu 4 StatCard khớp store, Hero giữ ô nền/đồng hồ, lời chào, biểu đồ 7 cột (cột hôm nay có giá trị), timeline, 4 thẻ thành tựu (có "Khởi hành" đã mở), 9 thẻ module và điều hướng, thu gọn widget (nội dung ẩn, nhớ sau đổi trang/tải lại, lưu đúng khóa UI, mở lại bằng Enter, không mất chữ đang gõ), link "Xem tất cả", chế độ giảm hiệu ứng tắt animation cột, không tràn ngang ở desktop 1280 / tablet 820 / mobile 390, không lỗi JS. Đã xem ảnh chụp desktop và mobile. Hồi quy GĐ1 (22/23, mục còn lại là lỗi mạng Open-Meteo của sandbox) và GĐ2 (30/30) vẫn đạt.
**Not tested:** Vercel, điện thoại thật, Safari/Firefox, FPS trên laptop trung bình, dữ liệu lớn (nhiều trăm quest).
**Notes:** (1) Biểu đồ/streak dùng `state.history` (tối đa 100 mục gần nhất, ngày theo UTC như `todayExp`/`streak` hiện có), nên từ 0h–7h giờ Việt Nam EXP có thể tính vào "hôm qua". (2) Lời chào tính mỗi lần vẽ lại, không tự đổi khi để yên qua mốc giờ. (3) Hero vẫn dùng tông vàng amber (kiểu cũ), phần mới dùng tím-xanh — chờ bạn chốt hướng màu ở GĐ4. (4) Quest "Active Campaigns" vẫn hiện tối đa 6 quest như bản cũ. (5) Chưa có nguồn dữ liệu Goals riêng ngoài quest, nên "Tiến độ mục tiêu" tính từ quest của các module.

## [2.12.0] – 2026-12-15 — Premium UI · Giai đoạn 2: Sidebar, Header, Navigation
**Added**
- **Sidebar** kính mờ (blur + viền sáng), mục hiện tại có vạch sáng bên trái, hover trượt nhẹ; **thu gọn/mở rộng** 250px ↔ 76px mượt (chỉ còn biểu tượng, có tooltip `title`), lựa chọn nhớ ở `LIFE_GAME_UI_V1` (khóa `nav`). Ở chế độ thu gọn, khối Xuất/Nhập JSON/Reset và nhãn version được ẩn — mở rộng sidebar để dùng.
- **Header** dính đầu trang (kính mờ): nút ☰, tên trang hiện tại (biểu tượng + tên + mô tả tiếng Việt), pill LVL / Points / streak.
- **Mobile (≤760px):** thanh điều hướng dưới (Dashboard · Character · Finance · Relationships · Menu) tôn trọng vùng an toàn của điện thoại; sidebar thành **ngăn kéo** (mở bằng ☰ hoặc nút Menu; đóng bằng nền mờ, Esc, hoặc khi chọn mục; khóa cuộn nền khi mở).
- `js/ui/nav.js` (thu gọn, ngăn kéo, thanh dưới), `js/ui/prefs.js` (đọc-gộp-ghi `LIFE_GAME_UI_V1` để các tuỳ chọn không ghi đè nhau).
**Changed:** `app.js` chỉ đổi mẫu HTML của sidebar/header (bọc biểu tượng + tên trong `<i class="ic">`/`<em class="nm">`, thêm `title`, class `side-foot`, hàm `pageTitle`); không đổi `data-a`, `data-n` hay logic. `ambient.js` dùng `prefs.js`. Hiệu ứng chuyển trang không còn áp lên header. Nút Hiệu ứng chỉ còn biểu tượng trên mobile.
**Files Changed:** mới `js/ui/nav.js`, `js/ui/prefs.js`; sửa `js/app.js`, `js/ui/ambient.js`, `css/ui-system.css` (chỉ thêm cuối file + 1 selector), `js/version.js`, `js/dev/devSeed.js`, `CHANGELOG.md`, `PROJECT_STATE.md`.
**Fixed (trong lúc phát triển):** ngăn kéo không đóng khi chọn mục vì app vẽ lại `#side` ngay lúc click khiến `e.target` bị tách khỏi DOM; đã chuyển bộ xử lý sang pha capture.
**Testing:** Chromium thật (Playwright): 30/30 đạt cho GĐ2 — sidebar 250↔76px, nhãn ẩn khi thu gọn, vẫn bấm được và giữ trạng thái sau khi vẽ lại/tải lại, tiêu đề header đổi theo trang, mục đang chọn đúng, header dính đầu trang khi cuộn, thanh dưới ẩn trên desktop; mobile 390px: thanh dưới 5 nút + mục đang chọn, ngăn kéo mở/đóng bằng ☰/Menu/nền/Esc/chọn mục, gỡ khóa cuộn, Dashboard/Development/Family/Finance/Goals không tràn ngang; tablet 820px không tràn ngang; `LIFE_GAME_V2` giữ nguyên; tuỳ chọn `nav` và `fx` không ghi đè nhau; không lỗi JS. Hồi quy GĐ1: 22/23 (mục còn lại là lỗi mạng Open-Meteo của sandbox). Đã xem ảnh chụp desktop, ngăn kéo và Dashboard mobile.
**Not tested:** Vercel, điện thoại thật (cử chỉ chạm, thanh địa chỉ iOS/Android, notch), Safari/Firefox, FPS trên laptop trung bình.
**Notes:** (1) Mục menu chưa điều khiển bằng bàn phím (vốn là `<div>`); cân nhắc ở GĐ5. (2) Màu nhấn xanh-tím theo đặc tả đã áp cho sidebar/header/thanh dưới; nội dung các trang vẫn vàng amber cho tới GĐ3–4 nên tạm thời có hai tông — chờ bạn chốt hướng màu. (3) Hạng mục roadmap `ui-premium` chỉ được nạp một lần: người dùng đã mở v2.11.0 sẽ giữ mô tả/tiến độ cũ, chỉnh tay trong Development Center nếu muốn.

## [2.11.0] – 2026-12-15 — Premium UI · Giai đoạn 1: Design System + nền động
**Added**
- `css/ui-system.css`: design token (`--ds-*`: màu theo đặc tả #080B12 / #8B9CFB / #A78BFA…, bo góc, bóng, easing) và component CSS dùng tiền tố `.ds-`: GlassCard, StatCard, SectionHeader, ProgressBar (fill động), Modal (fade+scale), Tooltip (`data-tip`), Dropdown (`<details class="ds-dd">`), ChartContainer (+ `.ds-draw` vẽ nét), Skeleton shimmer, Button (scale+glow), Toast.
- `js/ui/components.js`: hàm tạo HTML cho các component trên (tự escape dữ liệu).
- `js/ui/ambient.js`: nền động (3 lớp mesh gradient trôi chậm, ~34 hạt sáng canvas ~30fps, ánh sáng theo chuột chỉ trên desktop có chuột), nút **Hiệu ứng đầy đủ/giảm**, chuyển trang (mờ + trượt nhẹ, chỉ khi đổi trang), `animateNumbers` (đếm số, không chạy lại khi vẽ lại cùng giá trị), `toast()`.
- Hỗ trợ `prefers-reduced-motion` (tự giảm, nút bị khóa kèm giải thích) và chế độ giảm hiệu ứng thủ công (tắt canvas, mesh tĩnh, bỏ blur và animation).
**Changed:** `html` nền #080B12, `body` trong suốt để thấy nền động (các thẻ/khung cũ có nền riêng nên giao diện module không đổi). Tuỳ chọn hiệu ứng lưu ở khóa riêng `LIFE_GAME_UI_V1`.
**Files Changed:** mới `css/ui-system.css`, `js/ui/ambient.js`, `js/ui/components.js`; sửa `index.html` (+1 link CSS), `js/app.js` (+1 import, +2 lệnh gọi), `js/version.js`, `js/dev/devSeed.js` (+1 hạng mục roadmap, key mới `ui-premium`), `CHANGELOG.md`, `PROJECT_STATE.md`. Không sửa `store.js`, `data.js`, `views.js`, `style.css` và các module.
**Testing:** Chromium thật (Playwright), 22/23 đạt, mục còn lại là lỗi mạng `ERR_NAME_NOT_RESOLVED` do sandbox không có Internet (gọi Open-Meteo), không phải lỗi mã: chỉ 1 nền/1 nút/1 vùng toast dù đổi nhiều trang; nền nằm sau nội dung; canvas có hạt; chuyển trang chỉ phát khi đổi trang và tự gỡ; nút giảm hiệu ứng tắt canvas + mesh, lưu và nhớ sau tải lại; `reduced-motion` hệ thống tự giảm; đếm số đúng định dạng vi-VN; ProgressBar kẹp 0–100; escape HTML; toast hiện; `LIFE_GAME_V2` không bị UI thay đổi; mobile 390px không tràn ngang. Kiểm tra cú pháp các file JS đã sửa/thêm. Đã xem ảnh chụp Dashboard desktop.
**Not tested:** Vercel, điện thoại thật, Safari/Firefox, hiệu năng trên laptop cấu hình trung bình (chưa đo FPS).
**Notes:** (1) **Đặc tả mới dùng primary/accent tím-xanh, còn `AI_INSTRUCTIONS`/`PROJECT_MASTER` ghi navy + vàng amber.** GĐ1 chỉ định nghĩa token, CHƯA đổi màu nhấn của module nào — cần bạn chốt hướng màu trước GĐ2. (2) Finance (`.fin`) và Development (`.dv`) có nền đặc riêng nên chưa thấy nền động bên trong khung; xử lý ở GĐ4. (3) Sidebar vẫn nền đặc, làm kính mờ ở GĐ2. (4) Component mới chưa được view nào dùng; sẽ dùng dần ở GĐ3–4. (5) Đây là v2.11.0, toàn bộ overhaul hoàn tất có thể gắn v3.0.0.

## [2.10.0] – 2026-12-14 — Development Center (khu vực theo dõi phát triển LifeOS)
**Added**
- Trang **Development** ở cuối thanh bên (nhóm SYSTEM), gồm 7 khu vực có thu gọn/mở rộng: 1 Overview (hệ thống, version hiện tại, trạng thái Stable/Beta/Development, cập nhật gần nhất, tổng phiên bản, tính năng hoàn thành, tiến độ tổng thể) · 2 Current Version · 3 Changelog Timeline (Major/Minor/Patch tự suy từ số version, xem chi tiết từng bản) · 4 Development Progress (roadmap 4 trạng thái Completed/In Progress/Planned/Backlog, lọc theo trạng thái và nhóm module, ưu tiên, tiến độ %, ngày bắt đầu/dự kiến) · 5 Completed Milestones & Report (thẻ thống kê + 3 khối tách bạch: đã hoàn thành thực tế / đang triển khai / chỉ mới lên kế hoạch; cột mốc; lỗi đã xử lý) · 6 Upcoming Roadmap (Next Up + Upcoming, thứ tự triển khai, kết quả mong muốn) · 7 Future Vision.
- Thêm / sửa / xóa **phiên bản**, **hạng mục roadmap**, **nhiệm vụ**; đổi trạng thái nhiệm vụ nhanh bằng ô chọn; tự ghi ngày chỉnh sửa (giờ Việt Nam).
- Quy tắc chống đánh dấu sai: Completed luôn 100% và phải xác nhận ("chỉ khi đã thực sự triển khai"); Planned/Backlog luôn 0%; In Progress không thể là 100%.
- Dữ liệu mẫu ban đầu là **lịch sử thật** lấy từ CHANGELOG/PROJECT_STATE/PROJECT_MASTER (15 phiên bản, 30 hạng mục roadmap, 13 nhiệm vụ); mục "Completed" đều ghi rõ phiên bản đã triển khai. Ngày để trống khi tài liệu không có ghi chép.
**Changed**
- Dữ liệu lưu ở `state.dev` trong `LIFE_GAME_V2` (được sao lưu cùng Xuất/Nhập JSON). Không cần migration: người dùng cũ tự nhận dữ liệu mẫu. Bản phát hành mới trong `js/version.js` (`RELEASES`) tự đồng bộ vào Development Center; mục đã nạp một lần không bị nạp lại, mục bạn xóa không bị khôi phục, chỉnh sửa của bạn không bị ghi đè.
- Popup Lịch sử cập nhật (v2.8.0) đọc cùng dữ liệu với Development Center, hiện đủ Mới / Cải tiến / Lỗi đã sửa và có nút mở Development Center.
- Dark/Light dùng chung công tắc với Finance.
**Files Changed:** mới `js/dev/devData.js`, `devSeed.js`, `devActions.js`, `devView.js`; sửa `js/version.js` (thêm `RELEASES`), `js/store.js` (thêm `dev`), `js/app.js` (mục sidebar, điều hướng, popup), `css/style.css` (chỉ thêm cuối file).
**Testing:** Chromium thật (Playwright), 55 kiểm tra đạt cho Development Center: 7 khu vực, số liệu khớp dữ liệu (15/30/13, 12 hoàn thành, 52%), thêm/sửa/xóa phiên bản (từ chối version sai/trùng), quy tắc hoàn thành (từ chối 100% khi chưa Completed, từ chối Planned có tiến độ, hủy xác nhận thì không đổi), lọc, đổi trạng thái nhiệm vụ, thu gọn, lưu và tải lại, đồng bộ bản phát hành (khôi phục bản mới của code, không khôi phục bản đã xóa, không ghi đè chỉnh sửa, không nhân đôi), popup, Dark/Light, mobile 390px không tràn ngang, hồi quy Dashboard/Finance/các module, không lỗi console. Cộng thêm hồi quy cũ: 47 kiểm tra Accounts/Transactions (Node) và 32 kiểm tra nền động/thời tiết (Chromium) vẫn đạt. Đã xem ảnh chụp Dark, Light, mobile.
**Also tested (6 kiểm tra):** người dùng cũ chưa có `dev` được nạp dữ liệu mẫu mà dữ liệu cũ (nhân vật, giao dịch) giữ nguyên; Reset khôi phục dữ liệu mẫu; Nhập JSON bằng file thật khôi phục cả Development Center lẫn dữ liệu khác, không nhân đôi; nhập bản sao lưu cũ (không có `dev`) vẫn ra dữ liệu Development.
**Not tested:** Vercel, điện thoại thật, Safari/Firefox.
**Notes:** (1) Mức ưu tiên và nhóm của các hạng mục Planned/Backlog là đề xuất dựa trên thứ tự phase trong PROJECT_MASTER — bạn chỉnh được. (2) "Major/Minor/Patch" suy từ so sánh với bản liền trước nên v1.3.0 hiện là Major (so với 0.1.0). (3) "Module hoàn thiện" = nhóm không còn hạng mục Planned/In Progress. (4) Tiến độ tổng thể = trung bình % của các hạng mục không tính Backlog. (5) Reset trong app xóa cả Development Center rồi nạp lại dữ liệu mẫu.

## [2.9.0] – 2026-12-14 — Hình nền động theo giờ & thời tiết thực tế (Dashboard)
**Added**
- Hero Dashboard: nền động phủ toàn bộ Hero, đồng hồ lớn + thẻ thời tiết kính mờ (Glassmorphism) nổi trên nền, lớp phủ tối để chữ trắng luôn dễ đọc.
- **Clock** (`js/weather/clock.js`): HH:mm:ss + "Thứ Hai, ngày 14 tháng 12 năm 2026", múi giờ `Asia/Ho_Chi_Minh` cố định, cập nhật mỗi giây (căn đầu giây), tự dừng khi rời Dashboard.
- **WeatherService** (`js/weather/weatherService.js`): Open-Meteo (không cần API key) — nhiệt độ, cảm giác, trạng thái (mã WMO → tiếng Việt), độ ẩm, gió km/h, giờ mặt trời mọc/lặn. Cache `localStorage` khóa riêng `LIFE_GAME_WEATHER_V1` (không đụng `LIFE_GAME_V2`): còn mới 15 phút thì không gọi lại; làm mới mỗi 15 phút chỉ khi tab đang hiện và đang ở Dashboard; khi lỗi thử lại giãn cách 2→4→8→15 phút; mất mạng dùng dữ liệu đã lưu kèm cảnh báo; xác thực phản hồi; timeout 8 giây.
- **Wallpaper** (`js/weather/sky.js`): 4 khung giờ (bình minh, ban ngày, hoàng hôn, ban đêm — tính theo giờ mặt trời mọc/lặn thật, mặc định 06:00/18:00 khi chưa có dữ liệu) × 3 thời tiết (quang, nhiều mây, mưa). Toàn bộ bằng CSS/SVG (mặt trời/trăng, sao, mây trôi, mưa, thành phố lên đèn), không tải ảnh ngoài nên nhẹ, chạy được offline. Chuyển cảnh crossfade ~1,5 giây; tôn trọng `prefers-reduced-motion`.
- **Địa điểm**: nút ⚙ trên thẻ thời tiết mở hộp thoại tìm thành phố (Open-Meteo Geocoding), lưu lại; có nút quay về Hải Phòng.
- `js/weather/skyHero.js`: gắn nền/đồng hồ/thẻ thời tiết vào Hero. Nền là DOM node bền vững, nên app vẽ lại sau mỗi thao tác (innerHTML) không làm nền giật hay animation chạy lại.
**Changed:** Hero Dashboard (`hero2`) có thêm 2 ô giữ chỗ; bố cục nhân vật/KPI/EXP giữ nguyên.
**Files Changed:** mới `js/weather/clock.js`, `weatherService.js`, `sky.js`, `skyHero.js`; sửa `js/app.js` (1 import + 1 lệnh gọi `mountSky()`), `js/views.js` (Hero), `js/version.js`, `css/style.css` (chỉ thêm cuối file).
**Testing:** Chromium thật (Playwright), giờ giả lập bằng `page.clock`, API Open-Meteo được chặn và trả JSON đúng định dạng (CHỈ trong kiểm thử): 32 kiểm tra đạt — 7 cảnh nền (sáng/trưa/chiều/tối/mưa ban ngày/nhiều mây/mưa ban đêm), đồng hồ đúng định dạng tiếng Việt và chạy mỗi giây, thẻ thời tiết đúng số liệu, trạng thái lỗi + Thử lại hồi phục, dùng cache khi mất mạng, chỉ 1 lần gọi API dù vẽ lại/chuyển trang nhiều lần, nền không bị tạo lại khi vẽ lại, đổi địa điểm (gọi đúng tọa độ, lưu sau khi tải lại), mobile 390px không tràn ngang, không lỗi console; đã xem ảnh chụp từng cảnh. Kiểm thử hồi quy v2.8.0 (47 kiểm tra Accounts/Transactions/Changelog) vẫn đạt.
**Not tested:** gọi Open-Meteo thật từ trình duyệt của bạn (sandbox không có mạng), Vercel, điện thoại thật, Safari/Firefox.
**Notes:** (1) Địa điểm lưu riêng ở `LIFE_GAME_WEATHER_V1` nên "Xuất JSON" của app không gồm địa điểm; mặc định Hải Phòng. (2) Open-Meteo thấy địa chỉ IP của bạn như mọi website và nhận tọa độ thành phố đã chọn; không gửi dữ liệu LIFE GAME. (3) Dùng miễn phí không cần khóa, giới hạn cho phép với mức gọi ~4 lần/giờ này. (4) Địa điểm đổi trong Hero chứ chưa có trang Settings chung của app (app chưa có trang này).

## [2.8.0] – 2026-12-14 — Giao dịch & Tài khoản dùng được + quản lý phiên bản
**Added**
- Hiển thị `LIFE GAME v2.8.0 · ngày phát hành` ở thanh bên; bấm vào mở popup **Lịch sử cập nhật** (bản mới nhất nổi bật, các bản cũ giữ nguyên; đóng bằng nút, bấm nền hoặc Esc). Nguồn dữ liệu: `js/version.js`.
- **Finance › Accounts**: thêm / sửa / xóa tài khoản (tiền mặt, ngân hàng, ví điện tử); thẻ hiện số dư hiện tại, số dư đầu kỳ, số giao dịch; nút "Xem giao dịch" nhảy sang Transactions đã lọc theo tài khoản. Không cho xóa tài khoản còn giao dịch / khoản chi / lần trả nợ liên quan.
- **Finance › Transactions**: thêm / sửa / xóa giao dịch thu – chi – chuyển tiền (đổi loại giữ nguyên nội dung đã gõ); tìm kiếm, lọc theo loại / tài khoản / tháng; thu – chi tháng này; tổng theo bộ lọc; "Xem thêm" mỗi 100 dòng.
- Kiểm tra dữ liệu: số tiền > 0, ngày hợp lệ, chuyển tiền cần hai tài khoản khác nhau, cảnh báo khi số dư sẽ âm (khi sửa thì không tính chính giao dịch đang sửa).
**Changed:** hai mục Accounts và Transactions không còn là màn hình giữ chỗ. Cấu trúc dữ liệu `state.finance` KHÔNG đổi, không cần migration.
**Locked (có chủ đích):** giao dịch sinh ra từ Kế hoạch chi / Công nợ (`planId`, `debtId`, `borrow`, `debt_pay`) chỉ xem được ở Transactions; sửa/xóa ở mục gốc để số liệu không lệch.
**Files Changed:** mới `js/version.js`, `js/finance/finAccTx.js`; sửa `js/app.js`, `js/finance/finView.js`, `js/finance/finActions.js`, `css/style.css` (chỉ thêm cuối file).
**Testing:** script Node giả lập localStorage + DOM, bắn sự kiện click vào đúng bộ xử lý của app: 47 kiểm tra đạt (hiện version, popup mở/đóng/Esc, thêm/sửa/xóa tài khoản và giao dịch, số dư tính đúng sau thu/chi/chuyển/sửa/xóa, các lỗi nhập, cảnh báo số dư âm, khóa giao dịch liên kết, lọc/tìm kiếm, lưu localStorage, các tab Finance và module khác vẫn vẽ được). Kiểm tra cú pháp mọi file JS đã sửa. **Chưa kiểm thử:** trình duyệt thật (giao diện, mobile 390px), Vercel, điện thoại thật.
**Notes:** (1) Sửa "Số dư đầu kỳ" của tài khoản làm đổi số dư và tài sản ròng. (2) Ở Overview, danh sách "Giao dịch gần đây" vẫn có nút xóa cho mọi giao dịch kể cả loại sinh từ Kế hoạch chi/Công nợ (hành vi cũ, chưa sửa vì ngoài phạm vi). (3) Chưa làm: Vaults, Analytics, Budgets, Assets, Goals, Reports (vẫn là giữ chỗ); giao diện theo mẫu Dribbble để các bản sau.

## [2.7.0] – 2026-12-13 — Module Mối quan hệ (thay Gia đình)
**Added**
- Overview dạng kim tự tháp 5 tầng: Bản thân (1) · Gia đình · Vợ/Chồng · Bạn bè · Đồng nghiệp; mỗi tầng hiện số lượng thành viên, nhấn để xem danh sách chi tiết (thẻ người: ảnh, vai trò, tuổi, ngày gặp gần nhất).
- Hồ sơ từng người: họ tên, ảnh đại diện (tải ảnh lên, tự thu nhỏ 160×160), ngày sinh + tuổi tự tính, nhóm, vai trò, ghi chú; thẻ số liệu (số lần gặp + gần nhất, số lần ăn uống + gần nhất, đã giúp / được giúp kèm tổng tiền); timeline hoạt động gộp sự kiện và giúp đỡ theo ngày.
- Sự kiện gặp mặt/ăn uống và lịch sử giúp đỡ (Tôi giúp / Được giúp; Tài chính, Công việc, Tinh thần, Vật chất, Khác; ngày, nội dung, giá trị tiền VND tuỳ chọn): thêm/sửa/xóa, kiểm tra dữ liệu, xác nhận khi xóa.
- Cấu trúc dữ liệu `state.relationships` {people, events, helps, scores, ui}; `scores[]` chỉ là cấu trúc dự phòng cho Relationship Score (chưa có công thức).
**Changed:** module "Gia đình" đổi tên thành "Relationships — Mối quan hệ" (icon 🤝). Mã nội bộ vẫn là `family` có chủ đích để giữ nguyên quest/ghi chú/link cũ (xem ở nút "Quests & Notes"), và Attribute VIT vẫn tính từ module này.
**Files Changed:** mới `js/relationships/relData.js`, `relView.js`, `relActions.js`; sửa `js/data.js`, `js/store.js`, `js/app.js`, `css/style.css`.
**Testing:** Chromium (Playwright): thêm người ở 4 nhóm → đếm đúng từng tầng; tuổi tính đúng; thêm/sửa/xóa sự kiện và giúp đỡ, thẻ số liệu và "gần nhất" cập nhật; timeline sắp theo ngày; validate tên và ngày sinh tương lai; tải ảnh đại diện; tải lại vẫn còn dữ liệu và còn ở hồ sơ; xóa người xóa luôn sự kiện/giúp đỡ liên quan; Quests & Notes cũ còn; các module khác chuyển trang bình thường; mobile 390px không tràn ngang; không lỗi console. Chưa thử Vercel/điện thoại thật.
**Notes:** không nhập dữ liệu mẫu — danh sách trống cho tới khi bạn thêm người. Ảnh lưu trong localStorage nên nên giữ ít ảnh; sao lưu bằng "Xuất JSON" của app (đã gồm mối quan hệ).

## [2.6.0] – 2026-12-13 — FINANCE: Kế hoạch chi, Công nợ, nhập dữ liệu từ bảng cũ
**Added**
- Mục **Plans (Kế hoạch chi)**: 5 thẻ đầu trang (tiền tài khoản, tiền mặt, đã tiêu, phải chi 2026, dự kiến chi 2027) tính từ từng khoản; bảng đối chiếu với tổng hợp bảng cũ; tổng hợp tài sản ròng/đã trả/chưa trả; tiến độ cưới và sửa nhà; 4 biểu đồ (cơ cấu cưới hỏi, cơ cấu nhà cửa, công nợ, kế hoạch theo giai đoạn); các nhóm thu gọn/mở rộng với tổng – đã trả – còn lại; tìm kiếm + lọc theo nhóm/trạng thái/năm/tháng; hộp thoại thêm/sửa; thanh toán (ngày + trừ tài khoản tuỳ chọn), hoàn tác, xóa có xác nhận; màu trạng thái (xanh đã trả, vàng sắp đến hạn ≤14 ngày, đỏ quá hạn, xám chưa).
- Mục **Debts (Công nợ)**: tổng nợ gốc/đã trả/còn nợ, trả một phần nhiều lần, lịch sử trả nợ (xóa được), thêm/sửa/xóa, nhận tiền vay vào tài khoản (tuỳ chọn).
- Loại giao dịch mới `borrow` (vay, tiền vào) và `debt_pay` (trả nợ, tiền ra): ảnh hưởng số dư tài khoản nhưng KHÔNG tính là thu nhập hay chi tiêu; chuyển tiền nội bộ cũng không.
- Dữ liệu ban đầu từ bảng cũ nhập 1 lần (43 khoản chi, 14 khoản nợ, 2 tài khoản, tổng đã tiêu lịch sử), mỗi mục có `seedKey` nên không bao giờ nhập trùng; sửa/xóa tự do và xóa rồi không bị nhập lại.
- Settings: Xuất JSON tài chính, Nhập JSON (chỉ thêm mục chưa có theo ID, không ghi đè), Xuất CSV (khoản chi + công nợ).
**Changed:** thêm mục Plans vào sidebar Finance (13 mục); số dư tài khoản tính theo loại giao dịch mới.
**Files Changed:** mới `js/finance/finSeed.js`, `finPlans.js`, `finPlanActions.js`; sửa `js/store.js`, `js/app.js`, `js/finance/finData.js`, `finActions.js`, `finOverview.js`, `finView.js`, `finPages.js`, `css/style.css`.
**Testing:** Chromium (Playwright): tổng từng nhóm đúng (113.779.999 / 21.900.000 / 83.500.000 / 160.000.000; nợ 144.184.932); tải lại không nhập trùng; thêm/sửa/xóa + kiểm tra dữ liệu; thanh toán trừ tài khoản và hoàn tác khôi phục số dư và tổng; lọc/tìm kiếm/thu gọn; trả nợ một phần 2 lần, chặn trả vượt, xóa lần trả; trả nợ không tính là chi tiêu; xuất/nhập JSON không trùng; CSV đúng số dòng; xóa khoản seed rồi tải lại không bị nhập lại; mobile 390px không tràn ngang; không lỗi console. Chưa thử Vercel/điện thoại thật.
**Notes (cần người dùng xác nhận):** (1) Thẻ "Phải chi 2026" ở bảng cũ ghi 21.900.000 nhưng đó đúng bằng tổng nhóm Tháng 1/2027; tổng nhóm Tháng 12/2026 là 113.779.999. Hệ thống tính "Phải chi 2026" = 113.779.999. (2) "Dự kiến chi 2027" bảng cũ 507.684.932; tổng các khoản chi tiết 2027 (21,9 + 83,5 + 160 triệu) + nợ 144.184.932 = 409.584.932, thiếu 98.100.000. (3) Phân loại nhóm (Cưới hỏi/Nhà cửa/Sinh hoạt) do hệ thống gán theo tên khoản, sửa được. (4) Ngày dạng dd/mm giữ nguyên chữ như bảng gốc; chỉ nhóm Tháng 12/2026 có ngày chuẩn hóa (2026). (5) Mục "Sổ nợ" được nhập thành công nợ (loại vay) với nội dung giữ nguyên như bảng gốc.

## [2.5.0] – 2026-12-13 — FINANCE: nâng cấp Overview
**Added** (tất cả tính từ `state.finance`, tự cập nhật khi dữ liệu đổi)
- Điểm sức khỏe tài chính (0–100, vòng tròn): 4 yếu tố — tỷ lệ tiết kiệm (30đ), chi cố định/thu nhập (20đ), quỹ khẩn cấp theo số tháng chi phí (30đ), nợ/tài sản (20đ). Yếu tố thiếu dữ liệu bị bỏ qua và điểm quy về thang 100; di chuột vào từng dòng để xem tiêu chí.
- Xu hướng tài sản ròng (6/12 tháng), Dòng tiền thu–chi (6/12 tháng), Phân bổ tài sản (biểu đồ tròn), Dự báo cuối tháng, Mục tiêu tiết kiệm (từ goals + vaults), Sắp đến hạn 30 ngày (định kỳ + nợ có hạn), Nhập nhanh (Thu / Chi / Chuyển tiền), Giao dịch gần đây có nút xóa.
- Nhập nhanh: kiểm tra số tiền, bắt buộc hai tài khoản khác nhau khi chuyển, cảnh báo khi số dư sẽ âm; nếu chưa có tài khoản thì tạo tài khoản đầu tiên ngay tại đó (dùng chung `finance.accounts`).
- Nút chọn 6T/12T lưu lại sau khi tải trang.
**Changed:** xóa thẻ "Mỗi giây" (Live Earnings giữ nguyên); 5 thẻ còn lại dàn một hàng; Overview sắp xếp lại theo từng khối; thẻ "Quỹ tiết kiệm" gộp vào "Mục tiêu tiết kiệm", "Sắp đến hạn" tách thành thẻ riêng.
**Files Changed:** mới `js/finance/finCharts.js`, `finInsights.js`, `finOverview.js`; sửa `js/finance/engine.js`, `finData.js`, `finPages.js`, `finView.js`, `finActions.js`, `css/style.css`. Các module khác không đổi.
**Testing:** Chromium (Playwright), dữ liệu nhập qua giao diện: thẻ "Mỗi giây" đã bỏ, còn 5 thẻ; các trạng thái trống; tạo tài khoản + ghi thu/chi → tiền, thu/chi tháng này đúng; chặn chuyển cùng tài khoản; cảnh báo số dư âm; xóa giao dịch → số cập nhật; tài sản ròng = tiền + tài sản − nợ = 50.500.000; điểm sức khỏe tính tay khớp (72); biểu đồ, phân bổ, dự báo, mục tiêu, sắp đến hạn hiển thị; 6T/12T giữ sau reload; tạm dừng lương → Live Earnings báo thiếu thu nhập; các tab khác, Dashboard, Character vẫn chạy; mobile 390px không tràn ngang; không lỗi console. Chưa thử Vercel/điện thoại thật.
**Notes / giới hạn:** (1) Xu hướng tài sản ròng tính từ số dư đầu kỳ + thu − chi; giá trị tài sản và nợ giữ theo hiện tại vì chưa lưu lịch sử giá. (2) Dự báo cuối tháng chỉ gồm khoản định kỳ chưa đến hạn (từ hôm nay), chưa gồm chi phát sinh và chưa đối chiếu "đã trả" với lịch (cần module Transactions). (3) Mục tiêu/Quỹ/Tài sản/Nợ hiện chỉ hiển thị khi đã có dữ liệu — module nhập chúng chưa làm.

## [2.4.0] – 2026-12-13 — FINANCE: Income engine, Live Earnings, Fixed expenses (lát 1 của đặc tả Wealth Command)
**Added**
- `js/finance/engine.js`: nguồn tính toán duy nhất (thu nhập/tháng, chi cố định, tốc độ kiếm tiền theo giây/phút/giờ/ngày/tháng/năm, lịch đến hạn). Cộng tiền bằng số nguyên (×100) để tránh sai số dấu phẩy động.
- Overview: **Live Earnings** (bộ đếm 100ms, 2 chế độ: Giờ làm việc / Trung bình liên tục, tạm dừng, đặt lại, lưu trạng thái), 6 thẻ tốc độ kiếm tiền, tóm tắt chi phí cố định (tháng/năm/ngày/giờ làm, % thu nhập, còn lại) và danh sách sắp đến hạn.
- **Recurring**: CRUD đầy đủ cho thu nhập định kỳ và chi phí cố định (tên, danh mục, số tiền, tần suất ngày/tuần/tháng/quý/năm, ngày thanh toán, ngày bắt đầu/kết thúc, trạng thái, phương thức, ghi chú); sửa, tạm dừng/tiếp tục, nhân bản, xóa có xác nhận; kiểm tra dữ liệu nhập.
- **Settings**: giờ làm/ngày, ngày làm/tuần, tuần làm/năm, giờ bắt đầu, tiền tệ (VND/USD/EUR).
- Ngày 29/30/31 tự lùi về ngày cuối tháng; năm nhuận đúng.
**Changed:** hiển thị tiền theo tiền tệ trong Settings (trước đây cố định VND).
**Not included (các lát sau):** Purchase Priority Planner + phụ thuộc, Cash Allocation Engine, Financial Timeline, Claude Financial Context (xuất/nhập JSON, CSV, copy context), xác nhận "đã trả" và lịch sử thanh toán (cần module Transactions), tần suất Custom, đa tiền tệ theo từng khoản.
**Files Changed:** mới `js/finance/engine.js`, `js/finance/finActions.js`, `js/finance/finPages.js`; sửa `js/finance/finData.js`, `js/finance/finView.js`, `js/app.js`, `js/store.js`, `css/style.css`.
**Testing:** Chromium (Playwright): lương 30.000 → năm 360.000, ngày 1.384,62, giờ 173,08, giây 0,048077; chi cố định 7.500, năm 90.000, còn lại 22.500, tỷ lệ 25%; đổi lương 40.000 → mọi số tự cập nhật (tỷ lệ 18,75%); tạm dừng 1 chi phí → tổng giảm; bộ đếm chạy/tạm dừng/đặt lại đúng; ngày kế tiếp (31→30/04, 29/02 năm nhuận, quý, hết hạn) đúng; kiểm tra dữ liệu nhập; tải lại vẫn còn dữ liệu; mobile 390px không tràn ngang; không lỗi console. Chưa thử Vercel/điện thoại thật.
**Notes:** đặc tả ghi Test 1 là ngày ≈ 138,46 / giờ ≈ 17,31 / giây ≈ 0,00481, nhưng chính công thức trong đặc tả (÷260, ÷2.080) cho 1.384,62 / 173,08 / 0,04808 với lương 30.000; các số trong đặc tả khớp với lương 3.000. Hệ thống dùng công thức.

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


## 2.19.0 (2026-12-31)
- FUNDS: dashboard mới, bảng đóng tiền theo tháng, thêm/sửa/xóa giao dịch, đồng bộ giao dịch qua tab FUND_LOGS; kéo dữ liệu không còn mất tỷ lệ riêng Hiếu/Vi.
- Cần dán lại Code.gs và deploy phiên bản mới. Còn tồn tại: hàng chờ đồng bộ của mục khác chưa tự gửi lại; xóa ở máy này chưa xóa ở máy khác.
