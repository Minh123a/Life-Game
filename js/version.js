// PHIÊN BẢN + CÁC BẢN PHÁT HÀNH đi kèm code. Mỗi lần nâng cấp: đổi VERSION/RELEASE_DATE và thêm mục MỚI vào RELEASES.
// Development Center tự đồng bộ bản mới vào dữ liệu người dùng (không ghi đè phần đã chỉnh sửa). Không xóa mục cũ.
export const VERSION = "2.10.0";
export const RELEASE_DATE = "2026-12-14";

// Quy ước: Major = đổi lớn cấu trúc · Minor = thêm module/tính năng · Patch = sửa lỗi, tối ưu giao diện/hiệu năng.
export const RELEASES = [
  { v: "2.10.0", date: "2026-12-14", title: "Development Center", summary: "Khu vực theo dõi quá trình phát triển LifeOS ngay trong app.",
    added: ["Trang Development ở cuối thanh bên: Overview, Version hiện tại, Changelog timeline, Development Progress (Roadmap), Cột mốc & Report, Upcoming Roadmap, Future Vision.", "Thêm / sửa / xóa phiên bản, hạng mục roadmap và nhiệm vụ; cập nhật trạng thái; tự ghi ngày chỉnh sửa; lọc theo trạng thái và nhóm module.", "Dữ liệu lưu lâu dài trong LIFE_GAME_V2 (được sao lưu cùng Xuất JSON); bản phát hành mới trong code tự đồng bộ mà không ghi đè chỉnh sửa."],
    improved: ["Popup Lịch sử cập nhật đọc cùng nguồn dữ liệu với Development Center và hiện đủ Mới / Cải tiến / Lỗi đã sửa.", "Dark/Light dùng chung công tắc với Finance."], fixed: [], milestone: "Theo dõi tiến trình phát triển ngay trong app" },
  { v: "2.9.0", date: "2026-12-14", title: "Hình nền động theo giờ & thời tiết thực tế", summary: "Hero Dashboard có đồng hồ thời gian thực, thời tiết Hải Phòng và nền thay đổi theo giờ/thời tiết.",
    added: ["Đồng hồ HH:mm:ss múi giờ Asia/Ho_Chi_Minh, ngày tháng năm tiếng Việt.", "Thời tiết thật từ Open-Meteo (nhiệt độ, trạng thái, độ ẩm, gió), cache và dùng lại dữ liệu đã lưu khi mất mạng.", "Nền động: bình minh / ban ngày / hoàng hôn / ban đêm × quang / nhiều mây / mưa.", "Đổi địa điểm thời tiết bằng nút ⚙."],
    improved: ["Hero Dashboard phủ nền, thẻ kính mờ, chữ trắng trên lớp phủ tối."], fixed: [], milestone: "Hero Dashboard sống động theo thời gian thực" },
  { v: "2.8.0", date: "2026-12-14", title: "Giao dịch & Tài khoản dùng được + quản lý phiên bản", summary: "Hai mục nền tảng của Finance chuyển từ giữ chỗ sang dùng được.",
    added: ["Finance › Accounts: thêm / sửa / xóa tài khoản, số dư hiện tại và đầu kỳ.", "Finance › Transactions: thêm / sửa / xóa giao dịch thu – chi – chuyển, tìm kiếm và lọc.", "Hiển thị phiên bản trong thanh bên và popup Lịch sử cập nhật."],
    improved: ["Giao dịch sinh từ Kế hoạch chi / Công nợ được khóa để tránh sai lệch số liệu."], fixed: [], milestone: "Finance bắt đầu ghi được thu – chi thật" },
  { v: "2.7.0", date: "2026-12-13", title: "Module Mối quan hệ (thay Gia đình)", summary: "Module Relationships với kim tự tháp 5 tầng.",
    added: ["Kim tự tháp: Bản thân · Gia đình · Vợ/Chồng · Bạn bè · Đồng nghiệp.", "Hồ sơ từng người, sự kiện gặp mặt/ăn uống, lịch sử giúp đỡ, timeline hoạt động."],
    improved: ["Module Gia đình đổi tên thành Relationships (mã nội bộ vẫn là family để giữ dữ liệu cũ)."], fixed: [], milestone: "Module Relationships" },
  { v: "2.6.0", date: "2026-12-13", title: "Finance: Kế hoạch chi, Công nợ, nhập dữ liệu bảng cũ", summary: "Quản lý khoản phải chi và công nợ từ bảng tính cũ.",
    added: ["Plans (kế hoạch chi) với lọc, thanh toán, hoàn tác và biểu đồ.", "Debts (công nợ) với trả nợ nhiều lần và lịch sử trả.", "Loại giao dịch vay / trả nợ (không tính vào thu – chi).", "Nhập một lần dữ liệu bảng cũ (không bao giờ nhập trùng), xuất/nhập JSON và CSV."],
    improved: ["Sidebar Finance 13 mục; số dư tài khoản tính theo loại giao dịch mới."], fixed: [], milestone: "" },
  { v: "2.5.0", date: "2026-12-13", title: "Finance: nâng cấp Overview", summary: "Overview có điểm sức khỏe, xu hướng và dự báo.",
    added: ["Điểm sức khỏe tài chính, xu hướng tài sản ròng, dòng tiền, phân bổ tài sản, dự báo cuối tháng, mục tiêu tiết kiệm, sắp đến hạn, nhập nhanh."],
    improved: ["Overview sắp xếp lại theo khối; bỏ thẻ \"Mỗi giây\"."], fixed: [], milestone: "" },
  { v: "2.4.0", date: "2026-12-13", title: "Finance: Income engine, Live Earnings, Recurring", summary: "Tính toán thu nhập theo thời gian và quản lý khoản định kỳ.",
    added: ["Bộ đếm tiền kiếm được (Live Earnings).", "Recurring: thu nhập định kỳ và chi phí cố định (CRUD đầy đủ).", "Settings: lịch làm việc, tiền tệ."],
    improved: ["Hiển thị tiền theo tiền tệ trong Settings."], fixed: [], milestone: "" },
  { v: "2.3.0", date: "2026-12-13", title: "Finance: khung + Overview", summary: "Dựng khung Finance riêng.",
    added: ["Trang Finance với sidebar nội bộ, Overview, kho dữ liệu state.finance, Dark/Light trong Finance, mục Quests & Notes."], improved: [], fixed: [], milestone: "Khung module Finance" },
  { v: "2.2.0", date: "2026-12-13", title: "Command Dashboard", summary: "Dashboard kiểu trung tâm chỉ huy.",
    added: ["Hero, HP/MP, ghi nhanh, Active Campaigns, Hôm nay, Gần đây, streak."], improved: ["Dashboard cũ được thay bằng Dashboard mới."], fixed: [], milestone: "" },
  { v: "2.1.0", date: "2026-12-13", title: "RPG Hero Profile", summary: "Trang Character dạng RPG.",
    added: ["Trang Character 3 cột, Rank/Power/HP/MP, Equipment 3 ô, 4 huy hiệu theo lĩnh vực."], improved: ["Attributes đổi thành STR/INT/VIT/AGI/WIS."], fixed: [], milestone: "" },
  { v: "2.0.1", date: "2026-12-13", title: "Ảnh nhân vật", summary: "Thêm khung ảnh nhân vật.",
    added: ["Khung ảnh nhân vật trên trang Character."], improved: ["Bố cục đầu trang Character."], fixed: [], milestone: "" },
  { v: "2.0.0", date: "2026-12-13", title: "Viết lại khung (Phase 1)", summary: "Dựng lại khung sạch sau lỗi trang đen.",
    added: ["Khung 11 module, Dashboard, sidebar.", "Character: profile, Level/EXP, Attributes, Skills, Equipment, Achievements.", "Quests / Notes / Links dùng chung, 6 huy hiệu, Xuất/Nhập JSON, migration dữ liệu v1."],
    improved: ["Đổi giao diện sang Dark Fantasy (navy/đen + vàng amber).", "Mô hình EXP chuyển sang totalExp."],
    fixed: ["Lỗi trang đen do repo lẫn file bản cũ và bản mới.", "Lỗi Level không giảm khi bỏ tick quest."], milestone: "Dựng lại khung sạch, hết lỗi trang đen" },
  { v: "1.4.0", date: "2026-12-13", title: "Bản vá v1 (đã thay thế bởi 2.0.0)", summary: "Không còn dùng; gây lỗi trang đen do chép lẫn file.",
    added: ["Theme navy/vàng, trang Character và Achievement, 5 module mới trong app v1."], improved: [], fixed: [], milestone: "" },
  { v: "1.3.0", date: "2026-11-30", title: "App v1 (gộp 1.0.0 → 1.3.0)", summary: "Ghi chung các bản v1.0–v1.3 (25–30/11/2026).",
    added: ["Khởi tạo và deploy Vercel, khung 11 tab, EXP, Stats + Life Modules, Yearbook, kho link tài liệu, Lịch sử Update, tách code nhiều file."], improved: [], fixed: [], milestone: "" },
  { v: "0.1.0", date: "", title: "Khởi tạo bộ tài liệu", summary: "Xác định tầm nhìn, 11 module, Character System và lộ trình.",
    added: ["PROJECT_MASTER: tầm nhìn, 11 module, Character System, lộ trình 5 phase."], improved: [], fixed: [], milestone: "" }
];
