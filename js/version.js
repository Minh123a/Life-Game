// PHIÊN BẢN + LỊCH SỬ CẬP NHẬT (hiển thị trong app). Khi nâng cấp: thêm mục MỚI Ở ĐẦU mảng CHANGELOG,
// đổi VERSION/RELEASE_DATE cho khớp mục đầu tiên. Không xóa mục cũ. Bản đầy đủ nằm ở CHANGELOG.md.
export const VERSION = "2.9.0";
export const RELEASE_DATE = "2026-12-14";

export const CHANGELOG = [
  { v: "2.9.0", date: "2026-12-14", title: "Hình nền động theo giờ & thời tiết thực tế", items: [
    "Hero Dashboard có đồng hồ thời gian thực (HH:mm:ss, múi giờ Asia/Ho_Chi_Minh) và ngày tháng năm tiếng Việt.",
    "Thời tiết thật tại Hải Phòng từ Open-Meteo: nhiệt độ, trạng thái, độ ẩm, tốc độ gió; tự làm mới mỗi 15 phút.",
    "Hình nền tự đổi theo bình minh / ban ngày / hoàng hôn / ban đêm (thành phố lên đèn) và theo mưa / nhiều mây, có hiệu ứng chuyển cảnh mượt.",
    "Có trạng thái đang tải, báo lỗi + nút Thử lại, và dùng dữ liệu đã lưu khi mất kết nối.",
    "Đổi địa điểm bằng nút ⚙ trên thẻ thời tiết (tìm bằng tên thành phố)."
  ] },
  { v: "2.8.0", date: "2026-12-14", title: "Giao dịch & Tài khoản dùng được + quản lý phiên bản", items: [
    "Finance › Accounts: thêm / sửa / xóa tài khoản (tiền mặt, ngân hàng, ví điện tử), xem số dư hiện tại và số dư đầu kỳ.",
    "Finance › Transactions: thêm / sửa / xóa giao dịch thu – chi – chuyển tiền, tìm kiếm và lọc theo loại, tài khoản, tháng.",
    "Giao dịch sinh ra từ Kế hoạch chi hoặc Công nợ được khóa để tránh sai lệch; sửa/xóa ở đúng mục gốc.",
    "Hiển thị phiên bản trong thanh bên và thêm trang Lịch sử cập nhật (bấm vào số phiên bản)."
  ] },
  { v: "2.7.0", date: "2026-12-13", title: "Module Mối quan hệ (thay Gia đình)", items: [
    "Kim tự tháp 5 tầng: Bản thân · Gia đình · Vợ/Chồng · Bạn bè · Đồng nghiệp.",
    "Hồ sơ từng người, sự kiện gặp mặt/ăn uống, lịch sử giúp đỡ, timeline hoạt động."
  ] },
  { v: "2.6.0", date: "2026-12-13", title: "Finance: Kế hoạch chi, Công nợ, nhập dữ liệu bảng cũ", items: [
    "Mục Plans (kế hoạch chi) và Debts (công nợ, trả nợ nhiều lần, lịch sử trả).",
    "Nhập 1 lần dữ liệu từ bảng cũ, không bao giờ nhập trùng; xuất/nhập JSON và CSV."
  ] },
  { v: "2.5.0", date: "2026-12-13", title: "Finance: nâng cấp Overview", items: [
    "Điểm sức khỏe tài chính, xu hướng tài sản ròng, dòng tiền, phân bổ tài sản, dự báo cuối tháng, nhập nhanh."
  ] },
  { v: "2.4.0", date: "2026-12-13", title: "Finance: Income engine, Live Earnings, Recurring", items: [
    "Bộ đếm tiền kiếm được theo thời gian, thu nhập định kỳ và chi phí cố định (CRUD đầy đủ), Settings."
  ] },
  { v: "2.3.0", date: "2026-12-13", title: "Finance: khung + Overview", items: [
    "Trang Finance riêng với 12 mục, kho dữ liệu dùng chung, Dark/Light mode trong Finance."
  ] },
  { v: "2.2.0", date: "2026-12-13", title: "Command Dashboard", items: [
    "Dashboard kiểu trung tâm chỉ huy: Hero, HP/MP, ghi nhanh, chiến dịch đang chạy, streak."
  ] },
  { v: "2.1.0", date: "2026-12-13", title: "RPG Hero Profile", items: [
    "Trang Character dạng 3 cột, Rank/Power/HP/MP, Equipment, 5 Attributes mới."
  ] },
  { v: "2.0.1", date: "2026-12-13", title: "Ảnh nhân vật", items: ["Khung ảnh nhân vật trên trang Character."] },
  { v: "2.0.0", date: "2026-12-13", title: "Viết lại khung (Phase 1)", items: [
    "Khung 11 module, Dashboard, Character, Quests/Notes/Links, 6 huy hiệu, migration dữ liệu v1."
  ] }
];
