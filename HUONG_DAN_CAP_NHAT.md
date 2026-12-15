# Cập nhật lên v2.10.0 (đã gồm v2.8.0 và v2.9.0 nếu chưa chép)
1. Bấm "Xuất JSON" trong app để sao lưu dữ liệu trước (khuyến nghị).
2. Giải nén ZIP, chép đè lên repo (giữ đúng đường dẫn). Các file KHÔNG có trong ZIP giữ nguyên.
   - Mới: `js/dev/` (4 file), `js/weather/` (4 file), `js/finance/finAccTx.js`
   - Sửa: `js/version.js`, `js/store.js`, `js/app.js`, `js/views.js`, `js/finance/finView.js`, `js/finance/finActions.js`, `css/style.css`
   - Tài liệu: `CHANGELOG.md`, `PROJECT_STATE.md`, `HUONG_DAN_CAP_NHAT.md`
3. Vercel tự deploy. Mở trang, bấm Ctrl+F5. Thấy `LIFE GAME v2.10.0` ở thanh bên và mục **Development** ở cuối danh sách là đã cập nhật.
Dữ liệu cũ trong `LIFE_GAME_V2` được giữ nguyên, không cần migration; Development Center tự nhận dữ liệu mẫu lần đầu. Thời tiết lưu riêng ở `LIFE_GAME_WEATHER_V1`.
Nếu có lỗi: Revert commit trên GitHub, rồi mở F12 → Console và gửi lỗi cho mình.
