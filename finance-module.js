/**
 * LIFE GAME — Standalone Finance Module (ERP / Excel-like sub-modules)
 * Tách riêng hoàn toàn để không sửa đổi code gốc của LIFE GAME.
 */
(function () {
  const FINANCE_STORAGE_KEY = "LIFE_GAME_FINANCE_ERP_V1";

  const SUB_MODULES = [
    // Nhóm 1: Quản lý chi phí
    {
      id: "expense-proposal",
      group: "Quản lý chi phí",
      title: "Đề xuất chi phí",
      desc: "Tạo và theo dõi đề xuất chi phí, phê duyệt.",
      icon: "✈️",
      accent: "#0d9488",
      starred: true,
      columns: ["Mã phiếu", "Ngày tạo", "Loại", "Tài khoản", "Danh mục", "Số tiền", "Nội dung", "Người thực hiện", "Trạng thái"],
      rows: [
        { id: "DX-2026-001", date: "2026-11-20", type: "Chi", account: "Techcombank", category: "Vật tư & Thi công", amount: 18500000, note: "Đề xuất mua vật tư hoàn thiện & kiểm tra hiện trường", owner: "Minh", status: "Chờ duyệt" },
        { id: "DX-2026-002", date: "2026-11-15", type: "Chi", account: "Quỹ tiền mặt", category: "Tiếp khách / Đối tác", amount: 2400000, note: "Chi phí trao đổi hồ sơ & phối hợp công việc", owner: "Minh", status: "Hoàn thành" }
      ]
    },
    {
      id: "expense-plan",
      group: "Quản lý chi phí",
      title: "Kế hoạch chi phí",
      desc: "Lập kế hoạch chi phí theo kỳ, phòng ban, dự án.",
      icon: "📅",
      accent: "#2563eb",
      starred: true,
      columns: ["Mã kế hoạch", "Kỳ / Năm", "Loại", "Tài khoản", "Hạng mục", "Ngân sách", "Mục tiêu & Ghi chú", "Phụ trách", "Trạng thái"],
      rows: [
        { id: "KH-2026-NHA", date: "2026-11-01", type: "Chi", account: "Vietcombank", category: "Nhà cửa & Tổ ấm", amount: 180000000, note: "Ngân sách thực tế sửa chữa & hoàn thiện nhà (dự trù 150tr)", owner: "Minh", status: "Đang chạy" },
        { id: "KH-2026-CUOI", date: "2026-11-05", type: "Chi", account: "Vietcombank", category: "Gia đình & Hôn nhân", amount: 120000000, note: "Kế hoạch chi phí cưới & ổn định đời sống gia đình", owner: "Minh", status: "Chờ duyệt" }
      ]
    },

    // Nhóm 2: Quản lý tài chính
    {
      id: "finance-categories",
      group: "Quản lý tài chính",
      title: "Danh mục tài chính",
      desc: "Danh mục tài khoản, loại thu chi, mã số.",
      icon: "📑",
      accent: "#4f46e5",
      starred: false,
      columns: ["Mã DM", "Ngày cập nhật", "Loại", "Nhóm áp dụng", "Tên danh mục", "Hạn mức / Quy tắc", "Ghi chú", "Người lập", "Trạng thái"],
      rows: [
        { id: "DM-01", date: "2026-11-01", type: "Chi", account: "Tất cả", category: "Chống bẫy giá rẻ", amount: 0, note: "Quy tắc quy đổi giờ công & kiểm tra chi phí ẩn trước khi chốt", owner: "Minh", status: "Hoàn thành" },
        { id: "DM-02", date: "2026-11-01", type: "Thu", account: "Tất cả", category: "Thu nhập chính & Phụ", amount: 0, note: "Phân tách dòng tiền lương/kỹ thuật và thu nhập ngoài giờ", owner: "Minh", status: "Hoàn thành" }
      ]
    },
    {
      id: "finance-accounts",
      group: "Quản lý tài chính",
      title: "Tài khoản",
      desc: "Quản lý tài khoản ngân hàng, quỹ, số dư.",
      icon: "👛",
      accent: "#9333ea",
      starred: true,
      columns: ["Mã TK", "Ngày chốt", "Loại", "Tên tài khoản", "Phân loại", "Số dư", "Mục đích sử dụng", "Chủ tài khoản", "Trạng thái"],
      rows: [
        { id: "TK-VCB", date: "2026-11-28", type: "Chuyển quỹ", account: "Vietcombank", category: "Ngân hàng", amount: 95000000, note: "Tài khoản giao dịch chính & dự án lớn", owner: "Minh", status: "Hoàn thành" },
        { id: "TK-TCB", date: "2026-11-28", type: "Chuyển quỹ", account: "Techcombank", category: "Ngân hàng", amount: 42000000, note: "Tài khoản chi tiêu vận hành & dự phòng", owner: "Minh", status: "Hoàn thành" },
        { id: "TK-CASH", date: "2026-11-28", type: "Chuyển quỹ", account: "Quỹ tiền mặt", category: "Tiền mặt", amount: 8500000, note: "Tiền mặt chi lặt vặt & giao dịch nhanh", owner: "Minh", status: "Hoàn thành" }
      ]
    },
    {
      id: "cashflow-ledger",
      group: "Quản lý tài chính",
      title: "Thu chi",
      desc: "Phiếu thu, phiếu chi, theo dõi dòng tiền.",
      icon: "⇄",
      accent: "#059669",
      starred: true,
      columns: ["Mã giao dịch", "Ngày giao dịch", "Loại", "Tài khoản", "Danh mục", "Số tiền", "Nội dung", "Người thực hiện", "Trạng thái"],
      rows: [
        { id: "TC-2026-015", date: "2026-11-28", type: "Chi", account: "Techcombank", category: "Vật tư & Sửa nhà", amount: 12500000, note: "Thanh toán vật tư phát sinh đợt hoàn thiện", owner: "Minh", status: "Hoàn thành" },
        { id: "TC-2026-014", date: "2026-11-25", type: "Thu", account: "Vietcombank", category: "Thu nhập chuyên môn", amount: 38000000, note: "Nhận thanh toán khối lượng công việc / dự án", owner: "Minh", status: "Hoàn thành" },
        { id: "TC-2026-013", date: "2026-11-22", type: "Chuyển quỹ", account: "Vietcombank", category: "Điều chuyển nội bộ", amount: 20000000, note: "Chuyển quỹ sang Techcombank phục vụ chi tiêu kỳ tới", owner: "Minh", status: "Hoàn thành" },
        { id: "TC-2026-012", date: "2026-11-18", type: "Chi", account: "Quỹ tiền mặt", category: "Sinh hoạt & Gia đình", amount: 3200000, note: "Chi tiêu sinh hoạt & chuẩn bị công việc gia đình", owner: "Minh", status: "Chờ duyệt" }
      ]
    },
    {
      id: "financial-reports",
      group: "Quản lý tài chính",
      title: "Báo cáo tài chính",
      desc: "BCKQKD, CĐKT, Lưu chuyển tiền tệ.",
      icon: "📊",
      accent: "#0891b2",
      starred: false,
      columns: ["Mã BC", "Kỳ báo cáo", "Loại", "Tài khoản", "Chỉ tiêu", "Giá trị", "Nhận xét phân tích", "Người lập", "Trạng thái"],
      rows: [
        { id: "BC-2026-11", date: "2026-11-28", type: "Thu", account: "Tổng hợp", category: "Lưu chuyển tiền tệ", amount: 50500000, note: "Cần siết chặt phần phát sinh ngoài ngân sách dự kiến", owner: "Minh", status: "Hoàn thành" }
      ]
    },
    {
      id: "debt-ledger",
      group: "Quản lý tài chính",
      title: "Công nợ",
      desc: "Theo dõi khoản phải thu, phải trả và tiến độ tất toán.",
      icon: "🧾",
      accent: "#ea580c",
      starred: false,
      columns: ["Mã công nợ", "Ngày ghi nhận", "Loại", "Tài khoản", "Đối tượng", "Số tiền", "Nội dung công nợ", "Người phụ trách", "Trạng thái"],
      rows: [
        { id: "CN-2026-001", date: "2026-11-20", type: "Chi", account: "Vietcombank", category: "Phải trả nhà thầu", amount: 25000000, note: "Phần thanh toán đợt cuối theo tiến độ hạng mục", owner: "Minh", status: "Chờ duyệt" },
        { id: "CN-2026-002", date: "2026-11-12", type: "Thu", account: "Techcombank", category: "Phải thu đối tác", amount: 15000000, note: "Khoản hoàn ứng / thanh toán còn lại", owner: "Minh", status: "Hoàn thành" }
      ]
    }
  ];

  let finState = loadFinanceState();

  function loadFinanceState() {
    try {
      const raw = localStorage.getItem(FINANCE_STORAGE_KEY);
      if (!raw) return defaultFinanceState();
      return { ...defaultFinanceState(), ...JSON.parse(raw) };
    } catch {
      return defaultFinanceState();
    }
  }

  function saveFinanceState() {
    localStorage.setItem(FINANCE_STORAGE_KEY, JSON.stringify(finState));
  }

  function defaultFinanceState() {
    return {
      view: "hub",
      activeSubId: "cashflow-ledger",
      detailTab: "list",
      hubFilter: "all",
      hubSearch: "",
      search: "",
      dateFrom: "",
      dateTo: "",
      typeFilter: "ALL",
      statusFilter: "ALL",
      editingRowId: null,
      subModules: SUB_MODULES
    };
  }

  function formatVND(num) {
    const n = Number(num) || 0;
    return n.toLocaleString("vi-VN") + " đ";
  }

  function escapeCsvCell(val) {
    const s = String(val ?? "");
    if (s.includes(",") || s.includes('"') || s.includes("\n")) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  function renderTypeBadge(type) {
    if (type === "Thu") {
      return `<span style="display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:600;background:#dcfce7;color:#15803d;">↓ Thu</span>`;
    }
    if (type === "Chuyển quỹ") {
      return `<span style="display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:600;background:#f3e8ff;color:#7e22ce;">⇄ Chuyển quỹ</span>`;
    }
    return `<span style="display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:600;background:#ffe4e6;color:#be123c;">↑ Chi</span>`;
  }

  function renderStatusBadge(status) {
    if (status === "Hoàn thành") {
      return `<span style="display:inline-block;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:600;background:#e0e7ff;color:#1d4ed8;border:1px solid #c7d2fe;">Hoàn thành</span>`;
    }
    if (status === "Đã hủy") {
      return `<span style="display:inline-block;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:600;background:#fee2e2;color:#b91c1c;border:1px solid #fecaca;">Đã hủy</span>`;
    }
    return `<span style="display:inline-block;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:600;background:#fef3c7;color:#b45309;border:1
