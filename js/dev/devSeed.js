// DỮ LIỆU MẪU BAN ĐẦU cho Development Center — lấy từ PROJECT_MASTER / PROJECT_STATE / CHANGELOG thật.
// Hạng mục "completed" chỉ gồm thứ đã làm và có ghi chép ở CHANGELOG (kèm phiên bản). Ngày để trống nếu chưa có ghi chép.
// Mỗi mục có key cố định: đã nạp một lần thì không nạp lại (kể cả khi bạn xóa). Muốn thêm mục mẫu mới ở bản sau: thêm key mới.
const C = (key, title, desc, group, priority, date, ver) => ({ key, title, desc: `${desc} (phiên bản ${ver})`, group, status: "completed", priority, start: date, due: date, progress: 100 });
const P = (key, title, desc, group, status, priority, progress = 0, start = "", due = "") => ({ key, title, desc, group, status, priority, start, due, progress });

export const SEED_ROADMAP = [
  C("fw", "Khung 11 module, sidebar, Quests/Notes/Links", "Khung ứng dụng, điều hướng, Xuất/Nhập JSON, migration dữ liệu v1", "Framework", "critical", "2026-12-13", "2.0.0"),
  C("char", "Character: hồ sơ, Level/EXP, Attributes, Hero Profile", "Hồ sơ nhân vật RPG tính từ dữ liệu thật", "Character", "high", "2026-12-13", "2.0.0 – 2.1.0"),
  C("ach", "Achievement: huy hiệu tự mở khóa", "6 huy hiệu cơ bản + 4 huy hiệu theo lĩnh vực", "Achievement", "medium", "2026-12-13", "2.0.0 – 2.1.0"),
  C("dash", "Command Dashboard", "Hero, HP/MP, ghi nhanh, chiến dịch đang chạy, streak", "Dashboard", "high", "2026-12-13", "2.2.0"),
  C("fin-ov", "Finance: khung + Overview", "Điểm sức khỏe, xu hướng tài sản, dòng tiền, phân bổ, dự báo", "Finance", "high", "2026-12-13", "2.3.0 – 2.5.0"),
  C("fin-rec", "Finance: Live Earnings, Recurring, Settings", "Thu nhập định kỳ, chi phí cố định, bộ đếm tiền kiếm được", "Finance", "high", "2026-12-13", "2.4.0"),
  C("fin-plan", "Finance: Plans + Debts + nhập dữ liệu bảng cũ", "Kế hoạch chi, công nợ, xuất/nhập JSON và CSV", "Finance", "high", "2026-12-13", "2.6.0"),
  C("rel", "Relationships: kim tự tháp quan hệ", "Hồ sơ từng người, gặp mặt, giúp đỡ, timeline", "Relationships", "medium", "2026-12-13", "2.7.0"),
  C("fin-acc", "Finance: Accounts + Transactions", "Quản lý tài khoản và giao dịch thu – chi – chuyển", "Finance", "critical", "2026-12-14", "2.8.0"),
  C("ver", "Quản lý phiên bản + Lịch sử cập nhật", "Hiển thị version và popup changelog trong app", "Hệ thống", "medium", "2026-12-14", "2.8.0"),
  C("sky", "Hình nền động + đồng hồ + thời tiết thực", "Open-Meteo, nền theo giờ và thời tiết", "Dashboard", "medium", "2026-12-14", "2.9.0"),
  C("dev", "Development Center", "Theo dõi version, roadmap, báo cáo và kế hoạch ngay trong app", "Hệ thống", "medium", "2026-12-14", "2.10.0"),

  P("fin-rest", "Finance: hoàn thiện các mục còn lại", "7/13 mục Finance đã dùng được (Overview, Transactions, Plans, Accounts, Debts, Recurring, Settings). Còn giữ chỗ: Vaults, Analytics, Budgets, Assets, Goals, Reports.", "Finance", "progress", "high", 54, "2026-12-13"),

  P("ui-premium", "Premium UI/UX Overhaul (5 giai đoạn)", "GĐ1 Design System + nền động (v2.11.0) và GĐ2 Sidebar/Header/Navigation (v2.12.0) đã làm, chưa thử trên Vercel/điện thoại thật. Còn: GĐ3 HOME Dashboard · GĐ4 áp dụng các module (gồm Finance/Development đang nền đặc) · GĐ5 animation, responsive, hiệu năng.", "Dashboard", "progress", "high", 40, "2026-12-15"),
  P("health", "Health (Phase 2)", "Cân nặng, tập luyện, bước chân, giấc ngủ, dinh dưỡng, lịch khám.", "Health", "planned", "high"),
  P("ui30", "Giao diện theo mẫu Dribbble (v3.0.0)", "Làm lại giao diện hiện đại, tối giản, giữ bản sắc navy/đen/vàng amber; đồng bộ Finance (đang tông tím) về amber.", "Dashboard", "planned", "high"),
  P("clean", "Dọn file thừa v1 và tạo thư mục legacy", "Chuyển file v1 không còn được nạp vào legacy/ (không xóa).", "Hệ thống", "planned", "medium"),
  P("career", "Career (Phase 3)", "Lịch sử công việc, lương, kỹ năng, chứng chỉ, lộ trình QS/BIM/Shopdrawing.", "Career", "planned", "medium"),
  P("knowledge", "Knowledge (Phase 3)", "Sách, khóa học, ngoại ngữ, ghi chú, bài học.", "Knowledge", "planned", "medium"),
  P("goals", "Goals (Phase 3)", "Mục tiêu năm/quý/tháng, nhiệm vụ, deadline, tiến độ.", "Goals", "planned", "medium"),
  P("experience", "Experience (Phase 4)", "Nơi đã đi, điều muốn thử, nhật ký kỷ niệm.", "Experience", "planned", "medium"),
  P("assets", "Assets (Phase 4)", "Nhà đất, xe, thiết bị, giá trị theo thời gian, khấu hao, bảo trì.", "Assets", "planned", "medium"),
  P("journal", "Journal (Phase 4)", "Nhật ký ngày, bài học/sai lầm, tổng kết tuần/tháng/năm.", "Journal", "planned", "medium"),
  P("purchase", "Finance: Purchase Priority Planner", "Ưu tiên mua sắm, phụ thuộc, số giờ làm cần thiết, xác nhận mua (lát 3 đặc tả Wealth Command).", "Finance", "planned", "medium"),
  P("ach-adv", "Achievement nâng cao + liên kết liên module (Phase 5)", "Huy hiệu theo từng lĩnh vực, dữ liệu liên module, hoàn thiện Character.", "Achievement", "planned", "low"),

  P("cash", "Finance: Cash Allocation + Financial Timeline", "Phân bổ tiền mặt và dòng thời gian tài chính (lát 4 đặc tả Wealth Command).", "Finance", "backlog", "low"),
  P("ctx", "Finance: Claude Financial Context", "Xuất/nhập JSON, CSV và copy context cho Claude trong Settings (lát 5).", "Finance", "backlog", "low"),
  P("relscore", "Relationships: Relationship Score + nhắc sinh nhật", "Công thức điểm quan hệ, nhắc sinh nhật, tìm kiếm/lọc người, liên kết khoản cho vay với Finance.", "Relationships", "backlog", "low"),
  P("sync", "Đồng bộ / sao lưu đa thiết bị", "Dữ liệu hiện chỉ nằm trong trình duyệt; đổi máy hoặc xóa cache sẽ mất nếu không Xuất JSON.", "Hệ thống", "backlog", "medium"),
  P("legacy-fin", "Di chuyển dữ liệu Finance ERP v1", "Khóa LIFE_GAME_FINANCE_ERP_V1 chưa được chuyển sang v2.", "Finance", "backlog", "low"),
  P("settings", "Trang Settings chung", "Cài đặt dùng chung (địa điểm thời tiết, giao diện...). Hiện địa điểm đổi ngay trên thẻ thời tiết.", "Hệ thống", "backlog", "low")
];

const T = (key, order, horizon, title, desc, group, priority, outcome) => ({ key, order, horizon, title, desc, group, priority, outcome, status: "todo" });
export const SEED_TASKS = [
  T("t-vault", 1, "next", "Finance › Vaults & Goals", "Quỹ tiết kiệm và mục tiêu tài chính, liên kết với tài khoản.", "Finance", "high", "Tạo/sửa quỹ và mục tiêu, tiến độ hiện ở Overview; không cộng trùng vào tài sản ròng."),
  T("t-confirm", 2, "next", "Xác nhận 2 chênh lệch số liệu từ bảng cũ", "\"Phải chi 2026\" và \"Dự kiến chi 2027\" ở bảng gốc không khớp tổng các khoản chi tiết (xem CHANGELOG 2.6.0).", "Finance", "high", "Số liệu Plans khớp bảng gốc hoặc ghi rõ nguyên nhân chênh lệch."),
  T("t-verify", 3, "next", "Kiểm thử trên Vercel và điện thoại thật", "Các bản 2.8–2.10 mới được kiểm thử bằng Chromium giả lập, chưa chạy trên Vercel/điện thoại thật/Safari/Firefox.", "Hệ thống", "high", "Danh sách lỗi (nếu có) từ Console F12 để sửa ở bản patch."),
  T("t-ui", 4, "upcoming", "Giao diện theo mẫu Dribbble (v3.0.0)", "Nâng cấp bố cục, màu, typography; riêng Finance đầu tư kỹ.", "Dashboard", "high", "Giao diện đồng bộ navy/đen/amber, responsive, không mất tính năng."),
  T("t-budget", 5, "upcoming", "Finance › Budgets", "Ngân sách và hạn mức chi theo danh mục.", "Finance", "medium", "Đặt hạn mức, cảnh báo khi vượt."),
  T("t-analytics", 6, "upcoming", "Finance › Analytics + Reports", "Phân tích thu/chi/tiết kiệm và báo cáo tháng/năm từ giao dịch thật.", "Finance", "medium", "Biểu đồ và báo cáo tính từ dữ liệu giao dịch."),
  T("t-assets", 7, "upcoming", "Finance › Assets", "Cổ phiếu, vàng, crypto, bất động sản.", "Finance", "medium", "Tài sản tính vào tài sản ròng."),
  T("t-health", 8, "upcoming", "Module Health", "Bắt đầu Phase 2 phần Health.", "Health", "high", "Theo dõi cân nặng, tập luyện, giấc ngủ cơ bản."),
  T("t-clean", 9, "upcoming", "Dọn file thừa v1", "Chuyển file v1 không dùng vào legacy/ sau khi chủ dự án đồng ý.", "Hệ thống", "low", "Repo gọn, không đổi hành vi app."),
  T("t-p3", 10, "future", "Phase 3: Career, Knowledge, Goals", "Ba module nền cho phát triển bản thân.", "Career", "medium", "Ba module dùng được với dữ liệu thật."),
  T("t-p4", 11, "future", "Phase 4: Experience, Assets, Journal", "Trải nghiệm, tài sản vật chất, nhật ký.", "Journal", "medium", "Ba module dùng được và liên kết với Character."),
  T("t-p5", 12, "future", "Phase 5: Achievement nâng cao + Character liên module", "Huy hiệu theo lĩnh vực, chỉ số tính từ dữ liệu mọi module.", "Achievement", "low", "Character phản ánh đúng dữ liệu thật của cả hệ thống."),
  T("t-sync", 13, "future", "Đồng bộ dữ liệu đa thiết bị", "Giảm rủi ro mất dữ liệu do chỉ lưu trong trình duyệt.", "Hệ thống", "medium", "Dữ liệu an toàn khi đổi máy.")
];
