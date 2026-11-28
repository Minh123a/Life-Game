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
      view: "hub", // "hub" | "detail"
      activeSubId: "cashflow-ledger",
      detailTab: "list", // "list" | "stats"
      hubFilter: "all", // "all" | "starred"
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
    return `<span style="display:inline-block;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:600;background:#fef3c7;color:#b45309;border:1px solid #fde68a;">${status || "Chờ duyệt"}</span>`;
  }

  function getFilteredRows(sub) {
    return (sub.rows || []).filter(r => {
      const q = finState.search.trim().toLowerCase();
      const matchSearch =
        !q ||
        String(r.id).toLowerCase().includes(q) ||
        String(r.account).toLowerCase().includes(q) ||
        String(r.category).toLowerCase().includes(q) ||
        String(r.note).toLowerCase().includes(q) ||
        String(r.owner).toLowerCase().includes(q);
      const matchType = finState.typeFilter === "ALL" || r.type === finState.typeFilter;
      const matchStatus = finState.statusFilter === "ALL" || r.status === finState.statusFilter;
      const matchFrom = !finState.dateFrom || String(r.date) >= finState.dateFrom;
      const matchTo = !finState.dateTo || String(r.date) <= finState.dateTo;
      return matchSearch && matchType && matchStatus && matchFrom && matchTo;
    });
  }

  function renderHub(container) {
    const groups = ["Quản lý chi phí", "Quản lý tài chính"];
    const q = finState.hubSearch.trim().toLowerCase();

    const filteredSubs = finState.subModules.filter(m => {
      const matchTab = finState.hubFilter === "all" || m.starred;
      const matchQ = !q || m.title.toLowerCase().includes(q) || m.desc.toLowerCase().includes(q);
      return matchTab && matchQ;
    });

    container.innerHTML = `
      <div style="background:#f8fafc;color:#0f172a;border-radius:10px;padding:18px 20px;border:1px solid #e2e8f0;">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <button onclick="window.FinanceERP.backToLifeGame()" style="background:#fff;color:#334155;border:1px solid #cbd5e1;padding:7px 12px;border-radius:8px;font-weight:600;font-size:13px;cursor:pointer;">← Quay lại</button>
            <div style="display:inline-flex;background:#f1f5f9;padding:3px;border-radius:8px;border:1px solid #e2e8f0;">
              <button onclick="window.FinanceERP.setHubFilter('all')" style="border:none;padding:6px 12px;border-radius:6px;font-size:13px;font-weight:600;cursor:pointer;background:${finState.hubFilter === "all" ? "#fff" : "transparent"};color:${finState.hubFilter === "all" ? "#0f172a" : "#64748b"};box-shadow:${finState.hubFilter === "all" ? "0 1px 2px rgba(0,0,0,0.06)" : "none"};">Tất cả</button>
              <button onclick="window.FinanceERP.setHubFilter('starred')" style="border:none;padding:6px 12px;border-radius:6px;font-size:13px;font-weight:600;cursor:pointer;background:${finState.hubFilter === "starred" ? "#fff" : "transparent"};color:${finState.hubFilter === "starred" ? "#0f172a" : "#64748b"};box-shadow:${finState.hubFilter === "starred" ? "0 1px 2px rgba(0,0,0,0.06)" : "none"};">Đánh dấu</button>
            </div>
            <input value="${finState.hubSearch}" oninput="window.FinanceERP.setHubSearch(this.value)" placeholder="Tìm module theo tên hoặc mô tả.." style="background:#fff;color:#0f172a;border:1px solid #cbd5e1;padding:7px 12px;border-radius:8px;font-size:13px;min-width:240px;" />
          </div>
          <div style="font-size:12px;color:#475569;font-weight:600;">
            💰 Finance ERP · Dữ liệu lưu riêng
          </div>
        </div>

        ${groups.map(grp => {
          const items = filteredSubs.filter(m => m.group === grp);
          if (!items.length) return "";
          return `
            <div style="margin-bottom:22px;">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;">
                <span style="width:4px;height:18px;background:#2563eb;border-radius:999px;display:inline-block;"></span>
                <h3 style="font-size:15px;font-weight:700;color:#1e293b;">${grp}</h3>
              </div>
              <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px;">
                ${items.map(m => `
                  <div onclick="window.FinanceERP.openSubModule('${m.id}')" style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px;cursor:pointer;transition:0.15s;display:flex;flex-direction:column;justify-content:space-between;min-height:132px;box-shadow:0 1px 3px rgba(15,23,42,0.04);" onmouseover="this.style.borderColor='#93c5fd';this.style.transform='translateY(-2px)'" onmouseout="this.style.borderColor='#e2e8f0';this.style.transform='none'">
                    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;">
                      <div style="display:flex;align-items:flex-start;gap:12px;">
                        <div style="width:42px;height:42px;border-radius:10px;background:${m.accent}18;color:${m.accent};display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0;">${m.icon}</div>
                        <div>
                          <div style="font-weight:700;font-size:15px;color:#0f172a;margin-bottom:4px;">${m.title}</div>
                          <div style="font-size:12.5px;color:#64748b;line-height:1.45;">${m.desc}</div>
                        </div>
                      </div>
                      <button onclick="event.stopPropagation();window.FinanceERP.toggleStar('${m.id}')" title="Đánh dấu" style="background:none;border:none;cursor:pointer;font-size:17px;color:${m.starred ? "#f59e0b" : "#94a3b8"};padding:2px;">${m.starred ? "★" : "☆"}</button>
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding-top:10px;border-top:1px solid #f1f5f9;font-size:12px;color:#64748b;">
                      <span>${(m.rows || []).length} dòng dữ liệu</span>
                      <span style="color:#2563eb;font-weight:600;">Mở bảng Excel →</span>
                    </div>
                  </div>
                `).join("")}
              </div>
            </div>
          `;
        }).join("") || `<div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:24px;text-align:center;color:#64748b;">Không tìm thấy mục tài chính phù hợp.</div>`}
      </div>
    `;
  }

  function renderSubDetail(container) {
    const sub = finState.subModules.find(m => m.id === finState.activeSubId) || finState.subModules[0];
    const rows = getFilteredRows(sub);

    const totalThu = rows.filter(r => r.type === "Thu").reduce((s, r) => s + (Number(r.amount) || 0), 0);
    const totalChi = rows.filter(r => r.type === "Chi").reduce((s, r) => s + (Number(r.amount) || 0), 0);
    const totalChuyen = rows.filter(r => r.type === "Chuyển quỹ").reduce((s, r) => s + (Number(r.amount) || 0), 0);
    const net = totalThu - totalChi;

    container.innerHTML = `
      <div style="background:#f8fafc;color:#0f172a;border-radius:10px;padding:18px 20px;border:1px solid #e2e8f0;">
        <!-- Sub-tabs: Danh sách / Thống kê -->
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;border-bottom:1px solid #e2e8f0;padding-bottom:10px;margin-bottom:14px;">
          <div style="display:flex;gap:8px;align-items:center;">
            <button onclick="window.FinanceERP.setDetailTab('list')" style="border:none;background:${finState.detailTab === "list" ? "#fff" : "transparent"};color:${finState.detailTab === "list" ? "#2563eb" : "#64748b"};padding:6px 12px;border-radius:8px;font-weight:700;font-size:13px;cursor:pointer;box-shadow:${finState.detailTab === "list" ? "0 1px 2px rgba(0,0,0,0.06)" : "none"};">☰ Danh sách</button>
            <button onclick="window.FinanceERP.setDetailTab('stats')" style="border:none;background:${finState.detailTab === "stats" ? "#fff" : "transparent"};color:${finState.detailTab === "stats" ? "#2563eb" : "#64748b"};padding:6px 12px;border-radius:8px;font-weight:700;font-size:13px;cursor:pointer;box-shadow:${finState.detailTab === "stats" ? "0 1px 2px rgba(0,0,0,0.06)" : "none"};">📊 Thống kê</button>
            <span style="font-size:13px;color:#475569;font-weight:600;margin-left:6px;">· ${sub.icon} ${sub.title}</span>
          </div>
          <div style="font-size:12px;color:#64748b;">Tổng số dòng: <b>${rows.length}</b></div>
        </div>

        <!-- Action Bar -->
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;flex:1;">
            <button onclick="window.FinanceERP.backToHub()" style="background:#fff;color:#334155;border:1px solid #cbd5e1;padding:7px 12px;border-radius:8px;font-weight:600;font-size:13px;cursor:pointer;">← Quay lại</button>
            <input value="${finState.search}" oninput="window.FinanceERP.setSearch(this.value)" placeholder="Tìm kiếm . . ." style="background:#fff;color:#0f172a;border:1px solid #cbd5e1;padding:7px 12px;border-radius:8px;font-size:13px;min-width:210px;" />
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button onclick="window.FinanceERP.exportExcelCsv('${sub.id}')" style="background:#fff;color:#0f172a;border:1px solid #cbd5e1;padding:7px 12px;border-radius:8px;font-weight:600;font-size:13px;cursor:pointer;">📥 Xuất Excel</button>
            <button onclick="window.print()" style="background:#fff;color:#0f172a;border:1px solid #cbd5e1;padding:7px 12px;border-radius:8px;font-weight:600;font-size:13px;cursor:pointer;">🖨️ In</button>
            <button onclick="window.FinanceERP.toggleAddForm()" style="background:#2563eb;color:#fff;border:1px solid #1d4ed8;padding:7px 14px;border-radius:8px;font-weight:700;font-size:13px;cursor:pointer;">+ Thêm</button>
          </div>
        </div>

        <!-- Filter Bar -->
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:14px;">
          <input type="date" value="${finState.dateFrom}" onchange="window.FinanceERP.setDateFrom(this.value)" style="background:#fff;color:#0f172a;border:1px solid #cbd5e1;padding:6px 10px;border-radius:8px;font-size:12.5px;" />
          <span style="color:#64748b;">→</span>
          <input type="date" value="${finState.dateTo}" onchange="window.FinanceERP.setDateTo(this.value)" style="background:#fff;color:#0f172a;border:1px solid #cbd5e1;padding:6px 10px;border-radius:8px;font-size:12.5px;" />
          <select onchange="window.FinanceERP.setTypeFilter(this.value)" style="background:#fff;color:#0f172a;border:1px solid #cbd5e1;padding:6px 10px;border-radius:8px;font-size:12.5px;">
            <option value="ALL" ${finState.typeFilter === "ALL" ? "selected" : ""}>⇄ Loại: Tất cả</option>
            <option value="Thu" ${finState.typeFilter === "Thu" ? "selected" : ""}>↓ Thu</option>
            <option value="Chi" ${finState.typeFilter === "Chi" ? "selected" : ""}>↑ Chi</option>
            <option value="Chuyển quỹ" ${finState.typeFilter === "Chuyển quỹ" ? "selected" : ""}>⇄ Chuyển quỹ</option>
          </select>
          <select onchange="window.FinanceERP.setStatusFilter(this.value)" style="background:#fff;color:#0f172a;border:1px solid #cbd5e1;padding:6px 10px;border-radius:8px;font-size:12.5px;">
            <option value="ALL" ${finState.statusFilter === "ALL" ? "selected" : ""}>🏷️ Trạng thái: Tất cả</option>
            <option value="Chờ duyệt" ${finState.statusFilter === "Chờ duyệt" ? "selected" : ""}>Chờ duyệt</option>
            <option value="Hoàn thành" ${finState.statusFilter === "Hoàn thành" ? "selected" : ""}>Hoàn thành</option>
            <option value="Đang chạy" ${finState.statusFilter === "Đang chạy" ? "selected" : ""}>Đang chạy</option>
            <option value="Đã hủy" ${finState.statusFilter === "Đã hủy" ? "selected" : ""}>Đã hủy</option>
          </select>
        </div>

        <!-- Form thêm dòng mới (ẩn/hiện khi bấm + Thêm) -->
        <div id="fin-add-row-box" style="display:none;background:#fff;border:1px solid #93c5fd;border-radius:10px;padding:14px;margin-bottom:14px;">
          <div style="font-weight:700;font-size:13px;color:#1e3a8a;margin-bottom:10px;">Thêm dòng dữ liệu mới vào "${sub.title}"</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;">
            <input id="fin-r-id" placeholder="Mã (vd: TC-2026-016)" style="border:1px solid #cbd5e1;padding:7px 9px;border-radius:6px;font-size:12.5px;" />
            <input id="fin-r-date" type="date" value="${new Date().toISOString().slice(0, 10)}" style="border:1px solid #cbd5e1;padding:7px 9px;border-radius:6px;font-size:12.5px;" />
            <select id="fin-r-type" style="border:1px solid #cbd5e1;padding:7px 9px;border-radius:6px;font-size:12.5px;">
              <option value="Chi">Chi</option>
              <option value="Thu">Thu</option>
              <option value="Chuyển quỹ">Chuyển quỹ</option>
            </select>
            <input id="fin-r-account" placeholder="Tài khoản (vd: Vietcombank)" style="border:1px solid #cbd5e1;padding:7px 9px;border-radius:6px;font-size:12.5px;" />
            <input id="fin-r-category" placeholder="Danh mục" style="border:1px solid #cbd5e1;padding:7px 9px;border-radius:6px;font-size:12.5px;" />
            <input id="fin-r-amount" type="number" placeholder="Số tiền (VNĐ)" style="border:1px solid #cbd5e1;padding:7px 9px;border-radius:6px;font-size:12.5px;" />
            <input id="fin-r-owner" placeholder="Người thực hiện" value="Minh" style="border:1px solid #cbd5e1;padding:7px 9px;border-radius:6px;font-size:12.5px;" />
            <select id="fin-r-status" style="border:1px solid #cbd5e1;padding:7px 9px;border-radius:6px;font-size:12.5px;">
              <option value="Chờ duyệt">Chờ duyệt</option>
              <option value="Hoàn thành">Hoàn thành</option>
              <option value="Đang chạy">Đang chạy</option>
              <option value="Đã hủy">Đã hủy</option>
            </select>
          </div>
          <div style="display:flex;gap:8px;margin-top:8px;">
            <input id="fin-r-note" placeholder="Nội dung chi tiết..." style="flex:1;border:1px solid #cbd5e1;padding:7px 9px;border-radius:6px;font-size:12.5px;" />
            <button onclick="window.FinanceERP.saveNewRow('${sub.id}')" style="background:#2563eb;color:#fff;border:none;padding:7px 14px;border-radius:6px;font-weight:700;font-size:12.5px;cursor:pointer;">Lưu dòng</button>
          </div>
        </div>

        ${finState.detailTab === "stats" ? `
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:14px;">
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:14px;">
              <div style="font-size:12px;color:#64748b;">Tổng Thu</div>
              <div style="font-size:18px;font-weight:800;color:#16a34a;margin-top:4px;">${formatVND(totalThu)}</div>
            </div>
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:14px;">
              <div style="font-size:12px;color:#64748b;">Tổng Chi</div>
              <div style="font-size:18px;font-weight:800;color:#dc2626;margin-top:4px;">${formatVND(totalChi)}</div>
            </div>
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:14px;">
              <div style="font-size:12px;color:#64748b;">Chuyển quỹ</div>
              <div style="font-size:18px;font-weight:800;color:#7e22ce;margin-top:4px;">${formatVND(totalChuyen)}</div>
            </div>
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:14px;">
              <div style="font-size:12px;color:#64748b;">Chênh lệch (Thu - Chi)</div>
              <div style="font-size:18px;font-weight:800;color:${net >= 0 ? "#0f172a" : "#dc2626"};margin-top:4px;">${formatVND(net)}</div>
            </div>
          </div>
        ` : ""}

        <!-- Excel-like Table -->
        <div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;font-size:13px;color:#1e293b;">
            <thead>
              <tr style="background:#f8fafc;border-bottom:1px solid #e2e8f0;">
                <th style="padding:10px 12px;width:36px;text-align:center;"><input type="checkbox" /></th>
                ${sub.columns.map(col => `<th style="padding:10px 12px;text-align:left;font-size:12px;font-weight:700;color:#475569;white-space:nowrap;">${col}</th>`).join("")}
                <th style="padding:10px 12px;text-align:right;font-size:12px;font-weight:700;color:#475569;white-space:nowrap;">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map(r => {
                const isEditing = finState.editingRowId === r.id;
                const amountColor = r.type === "Thu" ? "#16a34a" : (r.type === "Chuyển quỹ" ? "#7e22ce" : "#e11d48");
                if (isEditing) {
                  return `
                    <tr style="background:#eff6ff;border-bottom:1px solid #e2e8f0;">
                      <td style="padding:8px;text-align:center;">•</td>
                      <td style="padding:8px;"><input id="edit-id" value="${r.id}" style="width:95px;padding:4px 6px;border:1px solid #93c5fd;border-radius:4px;" /></td>
                      <td style="padding:8px;"><input id="edit-date" type="date" value="${r.date}" style="padding:4px 6px;border:1px solid #93c5fd;border-radius:4px;" /></td>
                      <td style="padding:8px;">
                        <select id="edit-type" style="padding:4px 6px;border:1px solid #93c5fd;border-radius:4px;">
                          <option value="Chi" ${r.type === "Chi" ? "selected" : ""}>Chi</option>
                          <option value="Thu" ${r.type === "Thu" ? "selected" : ""}>Thu</option>
                          <option value="Chuyển quỹ" ${r.type === "Chuyển quỹ" ? "selected" : ""}>Chuyển quỹ</option>
                        </select>
                      </td>
                      <td style="padding:8px;"><input id="edit-account" value="${r.account}" style="width:110px;padding:4px 6px;border:1px solid #93c5fd;border-radius:4px;" /></td>
                      <td style="padding:8px;"><input id="edit-category" value="${r.category}" style="width:120px;padding:4px 6px;border:1px solid #93c5fd;border-radius:4px;" /></td>
                      <td style="padding:8px;"><input id="edit-amount" type="number" value="${r.amount}" style="width:110px;padding:4px 6px;border:1px solid #93c5fd;border-radius:4px;" /></td>
                      <td style="padding:8px;"><input id="edit-note" value="${r.note}" style="width:170px;padding:4px 6px;border:1px solid #93c5fd;border-radius:4px;" /></td>
                      <td style="padding:8px;"><input id="edit-owner" value="${r.owner}" style="width:95px;padding:4px 6px;border:1px solid #93c5fd;border-radius:4px;" /></td>
                      <td style="padding:8px;">
                        <select id="edit-status" style="padding:4px 6px;border:1px solid #93c5fd;border-radius:4px;">
                          <option value="Chờ duyệt" ${r.status === "Chờ duyệt" ? "selected" : ""}>Chờ duyệt</option>
                          <option value="Hoàn thành" ${r.status === "Hoàn thành" ? "selected" : ""}>Hoàn thành</option>
                          <option value="Đang chạy" ${r.status === "Đang chạy" ? "selected" : ""}>Đang chạy</option>
                          <option value="Đã hủy" ${r.status === "Đã hủy" ? "selected" : ""}>Đã hủy</option>
                        </select>
                      </td>
                      <td style="padding:8px 12px;text-align:right;white-space:nowrap;">
                        <button onclick="window.FinanceERP.saveEditRow('${sub.id}','${r.id}')" style="background:#2563eb;color:#fff;border:none;padding:4px 8px;border-radius:4px;cursor:pointer;font-size:12px;">Lưu</button>
                        <button onclick="window.FinanceERP.cancelEditRow()" style="background:#e2e8f0;color:#334155;border:none;padding:4px 8px;border-radius:4px;cursor:pointer;font-size:12px;">Hủy</button>
                      </td>
                    </tr>
                  `;
                }

                return `
                  <tr style="border-bottom:1px solid #f1f5f9;" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background='#fff'">
                    <td style="padding:11px 12px;text-align:center;"><input type="checkbox" /></td>
                    <td style="padding:11px 12px;font-weight:600;white-space:nowrap;">${r.id}</td>
                    <td style="padding:11px 12px;white-space:nowrap;">${r.date}</td>
                    <td style="padding:11px 12px;white-space:nowrap;">${renderTypeBadge(r.type)}</td>
                    <td style="padding:11px 12px;">${r.account}</td>
                    <td style="padding:11px 12px;color:#475569;">${r.category}</td>
                    <td style="padding:11px 12px;font-weight:700;color:${amountColor};white-space:nowrap;">${formatVND(r.amount)}</td>
                    <td style="padding:11px 12px;max-width:240px;">${r.note}</td>
                    <td style="padding:11px 12px;white-space:nowrap;">${r.owner}</td>
                    <td style="padding:11px 12px;white-space:nowrap;">${renderStatusBadge(r.status)}</td>
                    <td style="padding:11px 12px;text-align:right;white-space:nowrap;">
                      <button onclick="window.FinanceERP.startEditRow('${r.id}')" title="Sửa" style="background:none;border:none;cursor:pointer;color:#2563eb;font-size:14px;padding:3px 6px;">✏️</button>
                      <button onclick="window.FinanceERP.deleteRow('${sub.id}','${r.id}')" title="Xóa" style="background:none;border:none;cursor:pointer;color:#ef4444;font-size:14px;padding:3px 6px;">🗑️</button>
                    </td>
                  </tr>
                `;
              }).join("") || `<tr><td colspan="${sub.columns.length + 2}" style="padding:24px;text-align:center;color:#64748b;">Chưa có dữ liệu phù hợp bộ lọc.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderFinanceView() {
    const main = document.getElementById("main-content");
    if (!main) return;
    if (finState.view === "detail") renderSubDetail(main);
    else renderHub(main);
  }

  // Hook nhẹ vào renderAll của LIFE GAME mà không sửa code gốc
  function installHook() {
    if (typeof window.renderAll === "function" && !window.renderAll._financeHooked) {
      const origRenderAll = window.renderAll;
      window.renderAll = function () {
        origRenderAll();
        const isFinanceModule =
          typeof state !== "undefined" &&
          state.nav === "library" &&
          (String(state.selectedModuleId).includes("wealth") || String(state.selectedModuleId).includes("finance"));

        if (isFinanceModule) {
          renderFinanceView();
        }
      };
      window.renderAll._financeHooked = true;
      window.renderAll();
    }
  }

  // Public API cho các nút bấm trong module Tài chính
  window.FinanceERP = {
    openSubModule(id) {
      finState.activeSubId = id;
      finState.view = "detail";
      finState.editingRowId = null;
      saveFinanceState();
      renderFinanceView();
    },
    backToHub() {
      finState.view = "hub";
      finState.editingRowId = null;
      saveFinanceState();
      renderFinanceView();
    },
    backToLifeGame() {
      finState.view = "hub";
      saveFinanceState();
      if (typeof setMainNav === "function") setMainNav("home");
    },
    setHubFilter(f) {
      finState.hubFilter = f;
      saveFinanceState();
      renderFinanceView();
    },
    setHubSearch(v) {
      finState.hubSearch = v;
      renderFinanceView();
    },
    toggleStar(id) {
      const m = finState.subModules.find(item => item.id === id);
      if (m) {
        m.starred = !m.starred;
        saveFinanceState();
        renderFinanceView();
      }
    },
    setDetailTab(tab) {
      finState.detailTab = tab;
      saveFinanceState();
      renderFinanceView();
    },
    setSearch(v) { finState.search = v; renderFinanceView(); },
    setDateFrom(v) { finState.dateFrom = v; saveFinanceState(); renderFinanceView(); },
    setDateTo(v) { finState.dateTo = v; saveFinanceState(); renderFinanceView(); },
    setTypeFilter(v) { finState.typeFilter = v; saveFinanceState(); renderFinanceView(); },
    setStatusFilter(v) { finState.statusFilter = v; saveFinanceState(); renderFinanceView(); },
    toggleAddForm() {
      const box = document.getElementById("fin-add-row-box");
      if (box) box.style.display = box.style.display === "none" ? "block" : "none";
    },
    saveNewRow(subId) {
      const sub = finState.subModules.find(m => m.id === subId);
      if (!sub) return;
      const newRow = {
        id: document.getElementById("fin-r-id").value.trim() || ("FIN-" + Date.now().toString().slice(-4)),
        date: document.getElementById("fin-r-date").value || new Date().toISOString().slice(0, 10),
        type: document.getElementById("fin-r-type").value,
        account: document.getElementById("fin-r-account").value.trim() || "Vietcombank",
        category: document.getElementById("fin-r-category").value.trim() || "Tổng hợp",
        amount: Number(document.getElementById("fin-r-amount").value) || 0,
        note: document.getElementById("fin-r-note").value.trim() || "Ghi chú giao dịch",
        owner: document.getElementById("fin-r-owner").value.trim() || "Minh",
        status: document.getElementById("fin-r-status").value
      };
      sub.rows.unshift(newRow);
      saveFinanceState();
      renderFinanceView();
    },
    startEditRow(rowId) {
      finState.editingRowId = rowId;
      renderFinanceView();
    },
    cancelEditRow() {
      finState.editingRowId = null;
      renderFinanceView();
    },
    saveEditRow(subId, oldId) {
      const sub = finState.subModules.find(m => m.id === subId);
      if (!sub) return;
      const idx = sub.rows.findIndex(r => r.id === oldId);
      if (idx === -1) return;
      sub.rows[idx] = {
        id: document.getElementById("edit-id").value.trim() || oldId,
        date: document.getElementById("edit-date").value,
        type: document.getElementById("edit-type").value,
        account: document.getElementById("edit-account").value.trim(),
        category: document.getElementById("edit-category").value.trim(),
        amount: Number(document.getElementById("edit-amount").value) || 0,
        note: document.getElementById("edit-note").value.trim(),
        owner: document.getElementById("edit-owner").value.trim(),
        status: document.getElementById("edit-status").value
      };
      finState.editingRowId = null;
      saveFinanceState();
      renderFinanceView();
    },
    deleteRow(subId, rowId) {
      const sub = finState.subModules.find(m => m.id === subId);
      if (!sub) return;
      sub.rows = sub.rows.filter(r => r.id !== rowId);
      saveFinanceState();
      renderFinanceView();
    },
    exportExcelCsv(subId) {
      const sub = finState.subModules.find(m => m.id === subId);
      if (!sub) return;
      const rows = getFilteredRows(sub);
      const csvLines = [
        sub.columns.map(escapeCsvCell).join(","),
        ...rows.map(r => [r.id, r.date, r.type, r.account, r.category, r.amount, r.note, r.owner, r.status].map(escapeCsvCell).join(","))
      ];
      // Thêm BOM UTF-8 để mở tiếng Việt trên Microsoft Excel không bị lỗi font
      const blob = new Blob(["\uFEFF" + csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${sub.id}-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installHook);
  } else {
    installHook();
  }
})();
