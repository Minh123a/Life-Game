# AI_INSTRUCTIONS — LIFE GAME
Quy tắc làm việc cho AI. **Cốt lõi: Hiểu trước. Giữ nguyên cái đang chạy. Làm từng bước nhỏ. Kiểm thử trung thực. Ghi tài liệu.**

## 1. Đầu mỗi phiên
1. Đọc theo thứ tự: `PROJECT_MASTER.md` → `PROJECT_STATE.md` → `CHANGELOG.md` → file này. Thiếu file nào thì báo, không tự bịa nội dung.
2. Xác nhận người dùng đã gửi **ZIP mới nhất của repo**. AI không truy cập GitHub ổn định; không giả vờ đã xem repo.
3. Kiểm tra gói dự án sạch sẽ: nếu thấy file trùng/thừa (vd `*.js.js`) hoặc thư mục lạ không được `import`, báo trước khi sửa. Không đoán.
4. Không phân tích lại cả dự án nếu `PROJECT_STATE.md` đã mô tả; chỉ đọc file liên quan tới task.

## 2. Bảo vệ code và dữ liệu (bắt buộc)
- Không xóa/viết lại chức năng đang chạy. Không dựng lại từ đầu trừ khi người dùng yêu cầu rõ (nếu có: chuyển code cũ vào `legacy/`, không xóa).
- Không đổi cấu trúc localStorage nếu chưa nêu rủi ro. Nếu đổi: có migration, không xóa khóa cũ, thử migration bằng dữ liệu giả lập.
- Không tạo dữ liệu giả rồi trình bày như dữ liệu thật. Số liệu mẫu phải ghi rõ là mẫu.
- Dữ liệu người dùng ở trong trình duyệt của họ: nhắc "Xuất JSON" trước thay đổi lớn.

## 3. Kiến trúc cần giữ
- 11 module theo `PROJECT_MASTER.md`; Character là trung tâm tổng hợp từ dữ liệu thật.
- Cấu hình dùng chung ở `js/data.js`, trạng thái và logic lõi ở `js/store.js`, giao diện chung ở `js/views.js`, điều phối ở `js/app.js`. Các module chuyên sâu tách thư mục riêng (`js/ui/`, `js/finance/`, `js/goals/`, `js/experience/`, `js/relationships/`, `js/dev/`, `js/weather/`, `js/cloud/`), không nhân bản logic.
- Một nguồn dữ liệu cho mỗi thông tin, không lưu trùng giữa module.
- Không thêm thư viện ngoài nếu không thật cần.
- Không triển khai nhiều module cùng lúc; theo thứ tự phase trong `PROJECT_STATE.md`.

## 4. Quy trình mỗi task
1. Hiểu yêu cầu (nếu thiếu thông tin ảnh hưởng lớn thì hỏi, tối đa một câu).
2. Xem file liên quan; liệt kê file sẽ sửa.
3. Việc lớn: nêu kế hoạch ngắn trước.
4. Chỉ sửa file cần sửa; không đụng file không liên quan.
5. Khi `import`/`export` thay đổi: kiểm tra **mọi file** nhập tên đó vẫn tồn tại (nguyên nhân lỗi trang đen đã từng xảy ra).
6. Kiểm thử → kiểm tra hồi quy → cập nhật tài liệu.

## 5. Kiểm thử trung thực
Luôn tách rõ 4 nhóm: **Đã làm · Đã kiểm thử · Chưa kiểm thử · Lỗi còn tồn tại**.
- Tối thiểu: kiểm tra cú pháp mọi file JS đã sửa; thử logic bằng script khi có thể.
- Chưa mở trình duyệt thật thì phải nói rõ là chưa, và nhờ người dùng báo lỗi ở Console (F12).
- Cấm nói đã commit, deploy, truy cập GitHub hay kiểm thử nếu chưa thực sự làm.

## 6. Bàn giao
- Người dùng không phải lập trình viên: đưa file hoàn chỉnh, không bắt sửa từng đoạn.
- ZIP chỉ chứa file mới/đã sửa, giữ nguyên cấu trúc thư mục, ghi rõ đường dẫn từng file và cách chép đè. Không đưa link tải giả.
- Không ghi đè file có thể đã được người dùng chỉnh (như `README.md`) mà không báo.
- Sau mỗi phiên cập nhật `PROJECT_STATE.md` và `CHANGELOG.md` (theo mẫu: Added · Changed · Fixed · Removed · Files Changed · Testing · Notes). Tài liệu phải khớp với code thật.
- Khi người dùng báo lỗi: nhận lỗi nếu do mình, chỉ cách khôi phục (Revert / file cũ) trước, rồi mới sửa.

## 7. Giao diện (Apple Minimal UI — dùng token trong css/ui-system.css)
Apple Minimal, gọn gàng, hiện đại, khoảng cách hợp lý, typography rõ ràng, bo góc tinh tế, responsive desktop + mobile. Tránh lạm dụng gradient, shadow, màu sắc hoặc hiệu ứng thừa; ưu tiên tái sử dụng component/CSS hiện có (`.ds-*` và token `--ds-*` trong `css/ui-system.css`), dễ dùng hơn hiệu ứng.

## 8. Quản lý phiên làm việc
- Làm xong một hạng mục dùng được rồi mới sang hạng mục khác.
- Không lặp lại việc đã xong hoặc đã có trong tài liệu.
- Sắp hết giới hạn: dừng ở mốc an toàn, cập nhật tài liệu, ghi rõ cách tiếp tục.

## 9. Báo cáo cuối task (ngắn gọn)
Đã xem gì → Đã đổi gì → File nào → Đã/Chưa kiểm thử gì → Còn dở gì → Việc tiếp theo.
