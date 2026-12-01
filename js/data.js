export const STORAGE_KEY = "LIFE_GAME_MINH_STATE_V1_2";

export const DEFAULT_EXPENSE_SHEET_URL =
  "https://docs.google.com/spreadsheets/d/14UwOJLcgrvR4w1RYYKR2Z8sWdCGAnwR3WPwEUze-Wgw/edit?usp=sharing";

export const ROADMAP = [
  {
    phase: "Giai đoạn 1 (Hiện tại)",
    status: "Đang làm",
    items: "Gọn thanh tiêu đề, đưa link Bảng chi tiêu tháng 11 vào Overview của Wealth / Tài chính, chống trùng lặp chức năng."
  },
  {
    phase: "Giai đoạn 2 (Tháng tới)",
    status: "Kế hoạch",
    items: "Nhân bản mẫu sang Bảng chi tiêu tháng 12 và đối chiếu biến động từng danh mục."
  },
  {
    phase: "Giai đoạn 3 (Dài hạn)",
    status: "Kế hoạch",
    items: "Hoàn thiện tổng kết Yearbook 2026 và tối ưu quy trình quản lý tài chính chung."
  }
];

export function defaultState() {
  return {
    nav: "home",
    selectedModuleId: "wealth",
    selectedTab: "Overview",
    search: "",
    docFilterCat: "all",
    docSearch: "",
    editingDocId: null,
    character: {
      name: "Minh",
      level: 14,
      className: "Architect & Builder",
      chapter: "Chapter 2026 — Vững nền móng, mở rộng tầm nhìn",
      exp: 68,
      expMax: 100
    },
    modules: [
      {
        id: "energy",
        group: "stat",
        name: "Năng lượng / Thể lực",
        icon: "⚡",
        color: "#22c55e",
        fav: true,
        desc: "Duy trì nhịp sinh hoạt, giấc ngủ, thể chất và sự tỉnh táo mỗi ngày."
      },
      {
        id: "focus",
        group: "stat",
        name: "Tập trung / Kỷ luật",
        icon: "🎯",
        color: "#38bdf8",
        fav: true,
        desc: "Giữ nhịp thực thi đều đặn, ưu tiên việc lõi và hạn chế phân tán."
      },
      {
        id: "career",
        group: "module",
        name: "Sự nghiệp / Chuyên môn",
        icon: "💼",
        color: "#60a5fa",
        fav: true,
        desc: "Nâng cao năng lực chuyên môn, hiệu suất làm việc và giá trị nghề nghiệp."
      },
      {
        id: "wealth",
        group: "module",
        name: "Wealth / Tài chính",
        icon: "💰",
        color: "#f59e0b",
        fav: true,
        desc: "Quản trị dòng tiền tháng, quỹ chung, ngân sách dự kiến và tích lũy."
      },
      {
        id: "family",
        group: "module",
        name: "Gia đình / Hôn nhân",
        icon: "❤️",
        color: "#f472b6",
        fav: true,
        desc: "Xây dựng sự đồng hành, minh bạch tài chính chung và đời sống gia đình."
      },
      {
        id: "housing",
        group: "module",
        name: "Nhà cửa / Không gian sống",
        icon: "🏠",
        color: "#34d399",
        fav: false,
        desc: "Tối ưu không gian sống, chi phí sửa chữa/hoàn thiện và vận hành nhà cửa."
      }
    ],
    itemsData: {
      energy: {
        quests: [
          { id: "q-e1", title: "Ngủ đủ 7 tiếng trước 23h30", exp: 15, done: true },
          { id: "q-e2", title: "Vận động hoặc đi bộ ít nhất 30 phút", exp: 15, done: false }
        ],
        projects: [],
        skills: ["Quản lý năng lượng cá nhân", "Phục hồi thể lực"],
        achievements: ["Duy trì chuỗi 14 ngày ngủ đúng giờ"],
        journal: [
          { date: "2026-11-30", note: "Giữ nhịp sinh hoạt ổn định để cuối tháng không bị quá tải." }
        ],
        guides: ["Nguyên tắc 80/20 cho lịch sinh hoạt & nghỉ ngơi hàng tuần."],
        gallery: [],
        resources: []
      },
      focus: {
        quests: [
          { id: "q-f1", title: "Hoàn thành 1 việc trọng tâm trước khi kiểm tra tin nhắn", exp: 20, done: true },
          { id: "q-f2", title: "Rà soát chi tiêu cuối ngày trong 5 phút", exp: 10, done: false }
        ],
        projects: [],
        skills: ["Deep Work", "Ra quyết định theo ngân sách"],
        achievements: ["Thiết lập khung theo dõi chi tiêu gọn trên 1 màn hình"],
        journal: [
          { date: "2026-11-30", note: "Gộp đầu mối chi tiêu về đúng Wealth / Tài chính để dễ nhìn." }
        ],
        guides: ["Chỉ mở 1-2 tab làm việc chính mỗi khung giờ để tránh phân tán."],
        gallery: [],
        resources: []
      },
      career: {
        quests: [
          { id: "q-c1", title: "Chuẩn hóa quy trình làm việc & ghi chú bàn giao", exp: 20, done: false }
        ],
        projects: [
          { id: "p-c1", name: "Chuẩn hóa hệ thống làm việc cá nhân", year: "2026", budget: "0 đ", status: "Đang chạy" }
        ],
        skills: ["Hệ thống hóa quy trình", "Tự động hóa & công cụ số"],
        achievements: ["Xây dựng khung quản trị cá nhân LIFE GAME"],
        journal: [
          { date: "2026-11-28", note: "Rà soát lại cấu trúc các module để giảm trùng lặp." }
        ],
        guides: ["Mỗi công cụ chỉ giữ 1 vai trò rõ ràng để không bị rối thao tác."],
        gallery: [],
        resources: []
      },
      wealth: {
        monthlySheet: {
          label: "Bảng chi tiêu tháng 11",
          url: DEFAULT_EXPENSE_SHEET_URL,
          monthTitle: "Tháng 11",
          totalSpent: "5.204.000 đ",
          sharedFund: "5.996.000 đ",
          plannedPct: "54%",
          incomePct: "18%"
        },
        quests: [
          { id: "q-w1", title: "Cập nhật số liệu Đã tiêu cuối ngày cho Hiếu & Vi", exp: 15, done: false },
          { id: "q-w2", title: "Kiểm soát các danh mục vượt dự kiến tháng 11", exp: 20, done: false }
        ],
        projects: [
          { id: "p-w1", name: "Quản trị chi tiêu & quỹ chung hàng tháng", year: "2026", budget: "Quỹ chung 5.996.000 đ", status: "Đang chạy" }
        ],
        skills: ["Ngân sách dự kiến vs Thực chi", "Quản lý quỹ chung"],
        achievements: ["Theo dõi minh bạch tỷ lệ % dự kiến và % thu nhập"],
        journal: [
          { date: "2026-11-30", note: "Liên kết trực tiếp Bảng chi tiêu tháng 11 vào mục Overview của Wealth / Tài chính." }
        ],
        guides: ["Đối chiếu khoản chi thực tế với cột Dự kiến trước khi phát sinh mua sắm/giải trí."],
        gallery: [],
        resources: []
      },
      family: {
        quests: [
          { id: "q-fa1", title: "Trao đổi ngắn cuối tuần về ngân sách & kế hoạch tháng mới", exp: 15, done: false }
        ],
        projects: [
          { id: "p-fa1", name: "Vận hành quỹ chung & kế hoạch gia đình", year: "2026", budget: "Theo kỳ", status: "Đang chạy" }
        ],
        skills: ["Đồng bộ kế hoạch hai người", "Minh bạch chi tiêu"],
        achievements: ["Tách bạch rõ cột theo dõi của Hiếu & Vi cùng Quỹ chung"],
        journal: [
          { date: "2026-11-29", note: "Giữ giao diện theo dõi rõ ràng cho cả hai cùng cập nhật." }
        ],
        guides: ["Thống nhất hạn mức dự kiến đầu tháng để hạn chế phát sinh cuối tháng."],
        gallery: [],
        resources: []
      },
      housing: {
        quests: [
          { id: "q-h1", title: "Kiểm tra danh mục Nhà ở & chi phí phát sinh", exp: 15, done: false }
        ],
        projects: [
          { id: "p-h1", name: "Hoàn thiện & tối ưu không gian sống", year: "2026", budget: "Theo kế hoạch", status: "Đang chạy" }
        ],
        skills: ["Dự toán chi phí nhà cửa", "Quản lý hạng mục"],
        achievements: ["Phân loại riêng nhóm Nhà ở và Phát sinh trong bảng tháng"],
        journal: [
          { date: "2026-11-27", note: "Cập nhật các hạng mục nhà cửa gắn với kế hoạch dài hạn." }
        ],
        guides: ["Ghi rõ lý do mỗi khoản Phát sinh để dễ tổng kết cuối tháng."],
        gallery: [],
        resources: []
      }
    },
    documents: [
      {
        id: "doc-t11",
        title: "Bảng chi tiêu tháng 11",
        url: DEFAULT_EXPENSE_SHEET_URL,
        category: "wealth",
        type: "Google Sheets",
        note: "Bảng chi tiêu tháng 11 (Hiếu, Vi, Quỹ chung, % dự kiến & % tổng thu nhập).",
        date: "2026-11-30"
      }
    ],
    yearbook: [
      {
        year: "2026",
        level: "Level 14",
        chapter: "Chapter 2026 — Vững nền móng, mở rộng tầm nhìn",
        highlights: "Chuẩn hóa kiến trúc LIFE GAME và gắn Bảng chi tiêu tháng 11 vào Wealth / Tài chính.",
        cost: "Đang theo dõi"
      }
    ],
    changelog: [
      {
        id: "log-init-clean",
        version: "v1.5",
        date: "2026-11-30",
        title: "Chuẩn hóa luồng điều hướng & gắn Bảng chi tiêu tháng 11 vào Wealth / Tài chính",
        details: "Bỏ mục Sheet Chi Tiêu khỏi thanh tiêu đề, đưa link Bảng chi tiêu tháng 11 vào Overview của Wealth / Tài chính và phân tách rõ chức năng từng khu vực."
      }
    ],
    roadmap: ROADMAP
  };
}
