# Cập nhật lên v2.8.0
1. Bấm "Xuất JSON" trong app để sao lưu dữ liệu trước (khuyến nghị).
2. Giải nén ZIP, chép đè lên repo (giữ đúng đường dẫn). Các file KHÔNG có trong ZIP giữ nguyên.
   - Mới: `js/version.js`, `js/finance/finAccTx.js`
   - Sửa: `js/app.js`, `js/finance/finView.js`, `js/finance/finActions.js`, `css/style.css`
   - Tài liệu: `CHANGELOG.md`, `PROJECT_STATE.md`, `HUONG_DAN_CAP_NHAT.md`
3. Vercel tự deploy. Mở trang, bấm Ctrl+F5. Thấy `LIFE GAME v2.8.0` ở thanh bên là đã cập nhật.
Dữ liệu cũ trong localStorage (`LIFE_GAME_V2`) được giữ nguyên, không cần migration. Nếu có lỗi: Revert commit trên GitHub rồi báo lỗi ở Console (F12).
