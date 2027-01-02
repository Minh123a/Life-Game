# Tạo dự án Firebase cho Life Game (làm một lần)
App chỉ gửi dữ liệu lên Firebase sau khi có `firebaseConfig` và bạn bấm "Đưa lên kho chung".

1. Vào https://console.firebase.google.com, tạo dự án tên `life-game`. Tắt Google Analytics. Giữ gói miễn phí Spark, không thêm thẻ.
2. Menu **Security** → **Authentication** → tab **Sign-in method** → bật **Google** → **Save**.
3. **Authentication** → **Settings** → **Authorized domains** → thêm `yours-life.vercel.app`.
4. Menu **Databases & Storage** → **Firestore** → **Create database** → bản **Standard** (nếu được hỏi) → vị trí `asia-southeast1` (Singapore) → **production mode**. Vị trí không đổi lại được.
5. Firestore → tab **Rules**: dán toàn bộ nội dung `firebase/firestore.rules` → **Publish**.
6. Firestore → tab **Data** → tạo collection `families`, document `nha`, trường `members` kiểu **map**. Trong map thêm hai dòng kiểu string: tên trường là Gmail viết thường, giá trị là `Hiếu` hoặc `Vi`.
7. **Project settings** → **Your apps** → biểu tượng Web `</>` → đặt tên → copy đoạn `firebaseConfig`.

`firebaseConfig` không phải mật khẩu, để trong code được. Quyền xem dữ liệu do Rules và danh sách `members` quyết định. Không tạo và không gửi "service account key".
Chỉ nhập Gmail trong Firebase Console, không ghi vào code vì repo công khai.

# Cấu trúc dữ liệu
`families/nha/{danh sách}/{mã}` với danh sách: accounts, assets, debts, budgets, historyTx, forecasts, wishlist, funds, fundLogs, settings, `life` (các mục ngoài Finance, mỗi dòng một mã `loại/id`) và `media` (ảnh, video cắt thành phần tối đa 700 KB).
Mỗi dòng: `d` (đúng dòng đang có trong app), `rev` (tăng 1 mỗi lần sửa), `deleted`, `createdBy`, `createdAt`, `updatedBy`, `updatedAt`.
- Máy giữ bản cũ gửi `rev` sai nên bị từ chối, app hiện hai bản để chọn.
- Xóa là `deleted = true`, lấy lại được.
- Số dư quỹ, tổng tài sản không lưu, luôn tính lại bằng `finCalc.js`.
- Mục chưa có chủ (16 mục cũ) không tự đưa lên, vẫn nằm trên máy.
