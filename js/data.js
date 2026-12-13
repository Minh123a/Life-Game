export const STORAGE_KEY = "LIFE_GAME_MINH_STATE_V1_2";

export const TABS = [
  { id: "Overview", label: "Overview", desc: "Tổng quan lĩnh vực" },
  { id: "Quests", label: "Quests", desc: "Nhiệm vụ cần thực hiện" },
  { id: "Projects", label: "Projects", desc: "Dự án đang triển khai" },
  { id: "Skills", label: "Skills", desc: "Cây kỹ năng" },
  { id: "Achievements", label: "Achievements", desc: "Thành tựu" },
  { id: "Statistics", label: "Statistics", desc: "Thống kê quá trình phát triển" },
  { id: "Activity", label: "Activity", desc: "Lịch sử hoạt động" },
  { id: "Journal", label: "Journal", desc: "Nhật ký trải nghiệm" },
  { id: "Guides", label: "Guides", desc: "Kiến thức và bài học" },
  { id: "Gallery", label: "Gallery", desc: "Hình ảnh, video" },
  { id: "Resources", label: "Resources", desc: "Tài liệu, công cụ" }
];

export const ROADMAP = [
  { ver: "Core Framework", title: "Khung giao diện Steam, menu, database, Library", status: "Đang triển khai" },
  { ver: "V0.2", title: "Profile & Chapters — Hồ sơ cuộc đời, 20 Chapter", status: "Kế hoạch" },
  { ver: "V0.3", title: "Achievements — Hệ thống thành tựu và huy hiệu", status: "Kế hoạch" },
  { ver: "V0.4", title: "Quest System — Nhiệm vụ, lịch, EXP", status: "Kế hoạch" },
  { ver: "V0.5", title: "Project System — Dự án, thử nghiệm, nhật ký", status: "Kế hoạch" },
  { ver: "V0.6", title: "Skill Tree — Kỹ năng và cấp độ chuyên môn", status: "Kế hoạch" },
  { ver: "V0.7", title: "Life Modules — Phát triển từng lĩnh vực độc lập", status: "Kế hoạch" },
  { ver: "V0.8", title: "Workshop — Kho công cụ và kiến thức", status: "Kế hoạch" },
  { ver: "V0.9", title: "AI Assistant — AI phân tích và đề xuất nhiệm vụ", status: "Kế hoạch" },
  { ver: "V1.0", title: "Official Release — Hoàn thiện, kiểm thử và sao lưu", status: "Mục tiêu" }
];

export function defaultState() {
  const baseModules = [
    // STATS
    { id: "strength", group: "stat", name: "Strength / Sức khỏe", icon: "💪", color: "#dc2626", fav: true, desc: "Thể lực, sức bền, giấc ngủ và nền tảng thể chất." },
    { id: "dexterity", group: "stat", name: "Dexterity / Giao tiếp", icon: "🗣️", color: "#059669", fav: false, desc: "Giao tiếp, thấu hiểu tâm lý, phối hợp vợ chồng và ứng xử." },
    { id: "vitality", group: "stat", name: "Vitality / Ngoại hình", icon: "✨", color: "#d97706", fav: true, desc: "Chăm sóc da, tóc, vóc dáng và phong thái cá nhân." },
    { id: "energy", group: "stat", name: "Energy / Trí tuệ", icon: "⚡", color: "#2563eb", fav: true, desc: "Tư duy hệ thống, kỷ luật buổi tối, quản lý năng lượng và AI." },
    // LIFE MODULES
    { id: "career", group: "module", name: "Career / Sự nghiệp", icon: "🏗️", color: "#1d4ed8", fav: true, desc: "Kỹ sư xây dựng, shopdrawing, biện pháp thi công và tự động hóa." },
    { id: "wealth", group: "module", name: "Wealth / Tài chính", icon: "💰", color: "#7c3aed", fav: true, desc: "Quản lý chi tiêu, chống bẫy giá rẻ, quy đổi giờ công và tích lũy." },
    { id: "family", group: "module", name: "Family / Gia đình", icon: "🏡", color: "#db2777", fav: true, desc: "Hôn nhân, phân chia việc nhà, gắn kết và kế hoạch sinh con." },
    { id: "housing", group: "module", name: "Housing / Tổ ấm", icon: "🧱", color: "#0284c7", fav: true, desc: "Hoàn thiện sửa nhà, kiểm soát phát sinh và xây dựng tổ ấm." },
    { id: "business", group: "module", name: "Business / Kinh doanh", icon: "📈", color: "#0d9488", fav: false, desc: "Thu nhập ngoài giờ, công cụ số, nội dung và kinh doanh nhỏ." },
    { id: "entertainment", group: "module", name: "Entertainment / Giải trí", icon: "🎮", color: "#6d28d9", fav: false, desc: "Chơi game có kiểm soát, thư giãn lành mạnh và trải nghiệm." },
    { id: "knowledge", group: "module", name: "Knowledge / Tri thức", icon: "📚", color: "#2563eb", fav: false, desc: "Sách đã đọc, khóa học, ngoại ngữ, ghi chú và bài học kinh nghiệm." },
    { id: "goals", group: "module", name: "Goals / Mục tiêu", icon: "🎯", color: "#dc2626", fav: false, desc: "Mục tiêu năm, quý, tháng; chia nhỏ thành nhiệm vụ, theo dõi deadline." },
    { id: "experience", group: "module", name: "Experience / Trải nghiệm", icon: "🧭", color: "#0d9488", fav: false, desc: "Những nơi đã đi, điều muốn thử, danh sách trải nghiệm cuộc đời." },
    { id: "assets", group: "module", name: "Assets / Tài sản", icon: "💎", color: "#b45309", fav: false, desc: "Nhà đất, xe cộ, thiết bị giá trị, giá trị tài sản theo thời gian." },
    { id: "journal", group: "module", name: "Journal / Nhật ký", icon: "📖", color: "#7c3aed", fav: false, desc: "Nhật ký ngày, điều tốt đẹp, bài học, sai lầm, tổng kết tuần/tháng/năm." }
  ];

  const itemsData = {};
  baseModules.forEach(m => {
    itemsData[m.id] = {
      quests: [
        { id: m.id + "-q1", title: "Thiết lập mục tiêu & KPI cho " + m.name, exp: 10, done: false }
      ],
      projects: [
        { id: m.id + "-p1", name: "Dự án nền tảng " + m.name, year: "2026–2027", budget: "Đang cập nhật", status: "Đang chạy" }
      ],
      skills: [
        { name: "Nền tảng cốt lõi", level: "Lv.2", note: "Đang áp dụng thực tế" }
      ],
      achievements: [
        { title: "Khởi động nhánh " + m.name, rarity: "Common", unlocked: true }
      ],
      journal: [
        { date: "2026-11-28", note: "Khởi tạo dữ liệu đầu tiên cho " + m.name }
      ],
      guides: ["Ghi nhận dữ kiện thực tế trước khi tối ưu hóa."],
      gallery: ["Chưa có ảnh/video đính kèm — thêm ghi chú media tại tab này."],
      resources: ["Template LIFE GAME & Checklist kiểm soát tiến độ."]
    };
  });

  itemsData.housing.projects.unshift({
    id: "proj-nha-2026",
    name: "Hoàn thiện & sửa chữa nhà cửa",
    year: "2026–2027",
    budget: "Dự trù 150tr -> Thực tế ~180tr",
    status: "Ưu tiên cao"
  });
  itemsData.family.projects.unshift({
    id: "proj-cuoi-2026",
    name: "Tổ chức đám cưới & bảng phân chia việc nhà",
    year: "2026–2027",
    budget: "Kiểm soát chặt",
    status: "Ưu tiên cao"
  });

  return {
    character: {
      name: "Minh",
      level: 27,
      exp: 27,
      expMax: 80,
      chapter: "Xây dựng gia đình",
      className: "Civil Engineer"
    },
    nav: "home",
    selectedModuleId: "career",
    selectedTab: "Overview",
    docFilterCat: "all",
    docSearch: "",
    search: "",
    modules: baseModules,
    itemsData,
    documents: [
      {
        id: "doc-1",
        title: "Google Sheets — Database LIFE GAME gốc",
        url: "https://docs.google.com/spreadsheets/",
        category: "energy",
        type: "Google Sheets",
        note: "Nơi lưu dự án, chi phí và bảng tổng hợp dài hạn.",
        date: "2026-11-28"
      },
      {
        id: "doc-2",
        title: "Thư mục Drive — Dự án Sửa Nhà 2026–2027",
        url: "https://drive.google.com/",
        category: "housing",
        type: "Google Drive",
        note: "Bản vẽ cải tạo, báo giá thầu, hóa đơn vật tư & ảnh hiện trạng.",
        date: "2026-11-29"
      },
      {
        id: "doc-3",
        title: "Checklist Đám Cưới & Ngân Sách Gia Đình",
        url: "https://docs.google.com/document/",
        category: "family",
        type: "Google Docs",
        note: "Danh sách đầu việc cưới, phân chia việc nhà và dự trù chi phí.",
        date: "2026-11-30"
      }
    ],
    changelog: [
      { id: "log-5", version: "v1.4", date: "2026-12-13", title: "Giao diện Dark Fantasy + Character + Achievement + đủ 11 lĩnh vực", details: "Thêm trang Character, trang Achievement tổng hợp, 5 lĩnh vực mới (Knowledge, Goals, Experience, Assets, Journal). Dữ liệu cũ được giữ nguyên." },
      {
        id: "log-4",
        version: "v1.3",
        date: "2026-11-30",
        title: "Tách mã nguồn thành cấu trúc đa file (Modular)",
        details: "Chia nhỏ index.html thành css/style.css, js/data.js, js/store.js và các file giao diện riêng biệt để dễ sửa và mở rộng."
      },
      {
        id: "log-3",
        version: "v1.2",
        date: "2026-11-30",
        title: "Thêm Kho Link Tài Liệu & Lịch sử Update trang",
        details: "Bổ sung tab Tài liệu (lưu link Drive/Sheets/Docs, lọc theo lĩnh vực) và tab Lịch sử Update để theo dõi các lần nâng cấp web."
      },
      {
        id: "log-2",
        version: "v1.1",
        date: "2026-11-28",
        title: "Hoàn thiện khung 11 Tab & Hồ sơ Minh Level 27",
        details: "Thêm thanh EXP 27/80, phân nhóm 4 STATS + 6 LIFE MODULES, 11 tab chi tiết (Overview -> Resources) và Yearbook."
      },
      {
        id: "log-1",
        version: "v1.0",
        date: "2026-11-25",
        title: "Khởi tạo LIFE GAME & Deploy lên Vercel",
        details: "Dựng khung giao diện nền tối kiểu Steam, kết nối repo GitHub với Vercel."
      }
    ],
    yearbook: [
      { year: "2026", level: "Level 27", chapter: "Xây dựng gia đình", highlights: "Hoàn thiện nhà, chuẩn bị cưới vợ, kiểm soát phát sinh & khởi động LIFE GAME.", cost: "Cao điểm sửa nhà/cưới" },
      { year: "2027", level: "Level 27–28", chapter: "Xây dựng gia đình", highlights: "Ổn định nhịp sống vợ chồng, tự động hóa shopdrawing, thử nghiệm thu nhập phụ.", cost: "Tối ưu tích lũy" }
    ]
  };
}
