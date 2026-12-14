# Cập nhật lên v2.9.0 (đã gồm v2.8.0 nếu bạn chưa chép)
1. Bấm "Xuất JSON" trong app để sao lưu dữ liệu trước (khuyến nghị).
2. Giải nén ZIP, chép đè lên repo (giữ đúng đường dẫn). Các file KHÔNG có trong ZIP giữ nguyên.
   - Mới: `js/weather/clock.js`, `js/weather/weatherService.js`, `js/weather/sky.js`, `js/weather/skyHero.js`, `js/version.js`, `js/finance/finAccTx.js`
   - Sửa: `js/app.js`, `js/views.js`, `js/finance/finView.js`, `js/finance/finActions.js`, `css/style.css`
   - Tài liệu: `CHANGELOG.md`, `PROJECT_STATE.md`, `HUONG_DAN_CAP_NHAT.md`
3. Vercel tự deploy. Mở trang, bấm Ctrl+F5. Thấy `LIFE GAME v2.9.0` ở thanh bên và nền động ở Dashboard là đã cập nhật.
Dữ liệu cũ trong localStorage (`LIFE_GAME_V2`) được giữ nguyên, không cần migration. Thời tiết lưu riêng ở `LIFE_GAME_WEATHER_V1`.
Nếu có lỗi: Revert commit trên GitHub, rồi mở F12 → Console và gửi lỗi cho mình.
