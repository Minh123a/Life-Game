# Kết nối Experience với Google Drive

Ảnh/video luôn lưu **trên máy trước** (dùng được khi offline), sau đó app **sao chép** lên Google Drive của bạn. App không bao giờ xóa bản trên máy và không đụng tới ảnh trên GitHub.
Không có mật khẩu/secret nào nằm trong code: chỉ cần một **OAuth Client ID** (công khai) và quyền `drive.file` (app chỉ thấy file do chính nó tạo).

## 1. Tạo Client ID (làm một lần, ~5 phút)
1. Vào https://console.cloud.google.com → **New Project** → đặt tên "Life Game".
2. **APIs & Services → Library** → tìm **Google Drive API** → **Enable**.
3. **APIs & Services → OAuth consent screen** → User type **External** → điền tên app, email của bạn.
   - Mục **Scopes**: thêm `.../auth/drive.file`.
   - Mục **Test users**: thêm đúng Gmail bạn sẽ dùng (và Gmail của những người sẽ dùng thử, tối đa 100).
   - Để trạng thái **Testing** là đủ cho dùng cá nhân/nhóm nhỏ.
4. **APIs & Services → Credentials → Create credentials → OAuth client ID** → loại **Web application**.
   - **Authorized JavaScript origins** (không có dấu `/` ở cuối): `https://yours-life.vercel.app` và, nếu chạy thử trên máy, `http://localhost:8000`.
   - Không cần "redirect URI".
5. Copy **Client ID** (dạng `123456-abc.apps.googleusercontent.com`).

## 2. Dùng trong app
1. Experience → nút **☁ Kết nối Drive** → dán Client ID → **Lưu** → **Kết nối Google Drive**.
2. Google sẽ cảnh báo "ứng dụng chưa được xác minh" (vì đang ở chế độ Testing): chọn **Nâng cao → Tiếp tục** (chỉ tài khoản test user mới vào được).
3. Từ giờ ảnh/video thêm mới tự lên Drive. Ảnh cũ trên máy: bấm **Đẩy … tệp trên máy lên Drive**.
4. Mỗi ~1 giờ phiên Google hết hạn: app hiện khung "Cần kết nối lại" — bấm một lần là xong, hàng đợi vẫn còn nguyên.

## 3. Cấu trúc trên Drive
```
Life Game/
  albums/2026/2026-12-24 Đám hỏi/…ảnh, video…   (+ _thumbs/)
  experiences/2026/2026-04-14 Nhận lương mới/…
  experiences/2027/…
```
Bạn có thể đổi tên/di chuyển thư mục trong Drive; app theo dõi file bằng ID nên vẫn tìm thấy. **Lưu ý:** file bạn tự kéo thả vào các thư mục này sẽ *không* hiện trong app (do quyền `drive.file` tối thiểu).
Xóa ảnh trong app → file vào **thùng rác Drive** (khôi phục được 30 ngày).

## 4. Giới hạn
Ảnh ≤ 25MB (tự nén cạnh dài 2200px, chất lượng 88%); video ≤ 200MB; ảnh JPG/PNG/WebP/GIF; video MP4/WebM/MOV (HEIC chưa hỗ trợ — xuất JPEG). Gói Drive miễn phí 15 GB.

## 5. Checklist tự kiểm tra với Google thật
- [ ] Kết nối thành công, hộp thoại hiện email + dung lượng.
- [ ] Thêm 3 ảnh + 1 video vào album → khung tiến trình → file xuất hiện trong `Life Game/albums/<năm>/…` trên drive.google.com.
- [ ] Mở album, xem toàn màn hình ảnh và phát video.
- [ ] Mở app ở thiết bị/trình duyệt khác (cùng Client ID, cùng đăng nhập) — hiện ở giai đoạn 1 chưa đồng bộ danh sách album (xem mục dưới).
- [ ] Xóa 1 ảnh → file vào thùng rác Drive.
- [ ] Tắt mạng, thêm ảnh → ảnh vẫn lưu được; bật mạng → tự tải lên.

## 6. Giai đoạn tiếp theo (chưa làm)
Đồng bộ **danh sách** album/sự kiện giữa nhiều thiết bị (file `Life Game/_sync/experience.json`, bản mới hơn thắng) và chia sẻ cho người khác dùng chung. Metadata hiện đã có `id`, `createdAt`, `updatedAt`, `remote` nên chuẩn bị sẵn cho bước này.
