# PROJECT_STATE — LIFE GAME (cập nhật 2026-12-13, v1.4)

1. **Mục tiêu:** hệ thống quản lý cuộc sống kiểu RPG (Level, EXP, Attribute, Achievement). "LIFE IS A GAME. BUILD YOUR CHARACTER."
2. **Công nghệ:** HTML + CSS + JS thuần (ES modules), lưu localStorage (khóa `LIFE_GAME_MINH_STATE_V1_2`, không đổi), deploy Vercel.
3. **Cấu trúc:** `index.html`, `css/style.css`, `js/{app,data,store}.js`, `js/views/{home,library,docs,logs,character}.js`. Repo GitHub còn có `finance-module.js` ở thư mục gốc (bản ZIP đã gửi không có file này).
4. **Đã có:** Home, Library (11 tab/lĩnh vực), Tài liệu, Yearbook, Lịch sử Update, Roadmap, Quest + EXP, xuất/nhập JSON. **v1.4:** theme navy/vàng, trang Character, trang Achievement, thêm 5 lĩnh vực (Knowledge, Goals, Experience, Assets, Journal), migration giữ dữ liệu cũ.
5. **Đối chiếu 11 module:** Finance=Wealth, Health=Strength, Career, Family, Assets (mới; Housing giữ nguyên), Experience (mới; Entertainment giữ nguyên), Knowledge/Goals/Journal (mới), Character + Achievement (trang tổng hợp).
6. **Chưa làm:** module Finance chuyên sâu (thu/chi, Net Worth), Health chuyên sâu, ảnh nhân vật RPG, huy hiệu tự mở khóa theo điều kiện, EXP theo từng lĩnh vực, tách `finance-module.js` vào kiến trúc mới.
7. **Lỗi/điểm cần lưu ý:** bỏ tick quest không hạ Level; Level/EXP đang là số nhập tay, chưa tính từ dữ liệu; nội dung mẫu mặc định của lĩnh vực mới là dữ liệu khởi tạo, chưa phải dữ liệu thật.
8. **Tiếp theo:** Phase 2 — Finance. Cần xem `finance-module.js` trong repo để tái sử dụng.
9. **Phiên mới:** gửi ZIP repo + file này, nói "tiếp tục Phase 2".
