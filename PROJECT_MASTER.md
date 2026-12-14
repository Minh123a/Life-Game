# LIFE GAME — PROJECT MASTER
> Tài liệu gốc: dự án là gì, cần xây gì. Ít thay đổi. Trạng thái hiện tại xem `PROJECT_STATE.md`.

## 1. Tầm nhìn
LIFE GAME là hệ điều hành quản lý cuộc sống cá nhân theo phong cách RPG.
**Triết lý: LIFE IS A GAME. BUILD YOUR CHARACTER.**

Mục tiêu:
- Quản lý mọi lĩnh vực cuộc sống trên một nền tảng.
- Theo dõi sự phát triển bản thân bằng dữ liệu thật.
- Biến mục tiêu thành nhiệm vụ (Quest) thực tế.
- Xây dựng hệ thống EXP, Level, Attributes, Achievement.
- Lưu hành trình phát triển lâu dài.

## 2. Chủ dự án và cách làm việc
- Chủ dự án không phải lập trình viên chuyên nghiệp: ưu tiên giải pháp đơn giản, dễ bảo trì.
- Bàn giao: file hoàn chỉnh (ZIP), ghi rõ đường dẫn từng file, có hướng dẫn cập nhật. Không bắt người dùng tự sửa từng đoạn code nhỏ.
- Chủ dự án tự tải file lên GitHub (repo `Minh123a/Life-Game`), Vercel tự deploy.
- AI không truy cập GitHub ổn định: cần người dùng gửi **ZIP mới nhất của repo** trước mỗi phiên.

## 3. 11 module
| # | Module | Nội dung chính |
|---|---|---|
| 1 | Finance – Tài chính | Thu nhập, chi tiêu, tiết kiệm, tài sản, nợ, dòng tiền, mục tiêu mua nhà/cưới/sinh con, Net Worth |
| 2 | Health – Sức khỏe | Cân nặng, tập luyện, bước chân, giấc ngủ, dinh dưỡng, lịch khám |
| 3 | Career – Sự nghiệp | Lịch sử công việc, lương, kỹ năng, chứng chỉ, lộ trình QS/BIM/Shopdrawing, thăng tiến |
| 4 | Knowledge – Tri thức | Sách, khóa học, ngoại ngữ, ghi chú, bài học |
| 5 | Relationships – Mối quan hệ | Kim tự tháp quan hệ (bản thân, gia đình, vợ/chồng, bạn bè, đồng nghiệp), hồ sơ từng người, lịch sử gặp gỡ và giúp đỡ, Relationship Score (tương lai) |
| 6 | Goals – Mục tiêu | Mục tiêu năm/quý/tháng, chia nhiệm vụ, deadline, tiến độ |
| 7 | Experience – Trải nghiệm | Nơi đã đi, điều muốn thử, ảnh và nhật ký kỷ niệm |
| 8 | Assets – Tài sản | Nhà đất, xe, thiết bị, giá trị theo thời gian, khấu hao, bảo trì |
| 9 | Journal – Nhật ký | Nhật ký ngày, điều tốt, bài học/sai lầm, tổng kết tuần/tháng/năm |
| 10 | Achievement – Thành tựu | Huy hiệu, thành tích theo lĩnh vực, cột mốc lớn |
| 11 | Character – Nhân vật | Profile, Level/EXP, Attributes, Skills, Equipment, Achievements, Milestones, lịch sử |

## 4. Character System
Character là trung tâm tổng hợp. Mọi chỉ số phải **tính từ dữ liệu thật của các module**, không nhập tay và không dùng số giả.

## 5. Định hướng thiết kế
Dark Fantasy · Navy/Deep Black · Gold/Amber · cao cấp, hiện đại · sidebar · dashboard dạng thẻ · nhân vật RPG · responsive desktop + mobile. Không làm kiểu bảng Excel. Ưu tiên dễ dùng hơn hiệu ứng.

## 6. Lộ trình
| Phase | Phạm vi |
|---|---|
| 1 | Framework tổng thể + **Character cơ bản** (làm trước theo quyết định của chủ dự án) |
| 2 | Finance (ưu tiên cao nhất) và Health |
| 3 | Career, Knowledge, Goals |
| 4 | Family, Experience, Assets, Journal |
| 5 | Achievement nâng cao, liên kết dữ liệu liên module, hoàn thiện Character |

Không làm nhiều module cùng lúc. Mỗi phase có phạm vi rõ, kết quả kiểm tra được, điểm bàn giao cụ thể.

## 7. Nguyên tắc kỹ thuật
- Kiểm tra code hiện tại trước khi sửa; không xóa chức năng đang chạy; không ghi đè dữ liệu cũ.
- Mọi thay đổi cấu trúc dữ liệu (localStorage) phải có migration và được nêu rủi ro trước.
- Tái sử dụng, hạn chế trùng lặp dữ liệu, giữ khả năng liên kết giữa module.
- Kiểm tra lỗi trước khi bàn giao; không tuyên bố hoàn thành khi chưa kiểm thử.

## 8. Thứ tự ưu tiên
1. Bảo vệ dữ liệu hiện có → 2. Ổn định → 3. Chức năng cốt lõi → 4. Giao diện → 5. Hiệu năng.

## 9. Bàn giao mỗi lần cập nhật
Ghi rõ file đã đổi · cập nhật `CHANGELOG.md` và `PROJECT_STATE.md` · có hướng dẫn cập nhật · có backup khi thay đổi lớn (nhắc người dùng "Xuất JSON").

*LIFE IS A GAME. BUILD YOUR CHARACTER.*
