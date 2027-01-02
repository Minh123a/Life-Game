export const KEY = "LIFE_GAME_V2";
export const EXP_PER_LEVEL = 80;      // Character: mỗi level cần 80 EXP
export const EXP_PER_MOD_LEVEL = 100; // Module: mỗi level cần 100 EXP

// Khung 11 module. phase = giai đoạn sẽ làm chi tiết (xem PROJECT_STATE.md)
export const MODULES = [
  { id: "character", icon: "🛡️", name: "Character", vn: "Nhân vật", phase: 1, desc: "Hồ sơ, Level, EXP, Attributes, Skills, Equipment, Achievements, lịch sử phát triển." },
  { id: "finance", icon: "💰", name: "Finance", vn: "Tài chính", phase: 2, desc: "Thu nhập, chi tiêu, tiết kiệm, tài sản, nợ, dòng tiền, Net Worth." },
  { id: "health", icon: "💪", name: "Health", vn: "Sức khỏe", phase: 2, desc: "Cân nặng, tập luyện, giấc ngủ, dinh dưỡng, lịch khám." },
  { id: "career", icon: "🏗️", name: "Career", vn: "Sự nghiệp", phase: 3, desc: "Lịch sử công việc, kỹ năng chuyên môn, chứng chỉ, lộ trình QS/BIM/Shopdrawing." },
  { id: "knowledge", icon: "📚", name: "Knowledge", vn: "Tri thức", phase: 3, desc: "Sách, khóa học, ngoại ngữ, ghi chú và bài học." },
  { id: "goals", icon: "🎯", name: "Goals", vn: "Mục tiêu", phase: 3, desc: "Mục tiêu năm/quý/tháng, chia nhiệm vụ, deadline." },
  { id: "family", icon: "🤝", name: "Relationships", vn: "Mối quan hệ", phase: 4, desc: "Kim tự tháp quan hệ: gia đình, vợ/chồng, bạn bè, đồng nghiệp; lịch sử gặp gỡ và giúp đỡ." },
  { id: "experience", icon: "🧭", name: "Experience", vn: "Trải nghiệm", phase: 4, desc: "Nơi đã đi, điều muốn thử, nhật ký kỷ niệm." },
  { id: "assets", icon: "💎", name: "Assets", vn: "Tài sản", phase: 4, desc: "Nhà đất, xe, thiết bị, giá trị theo thời gian, bảo trì." },
  { id: "journal", icon: "📖", name: "Journal", vn: "Nhật ký", phase: 4, desc: "Nhật ký ngày, bài học, sai lầm, tổng kết tuần/tháng/năm." },
  { id: "achievement", icon: "🏆", name: "Achievement", vn: "Thành tựu", phase: 5, desc: "Huy hiệu, thành tích theo lĩnh vực, cột mốc lớn." }
];

// ===== CẤU HÌNH TÍNH TOÁN (sửa tại đây, giao diện tự cập nhật) =====
// Attribute = Σ (trọng số × Level module). Ví dụ STR = health×1 → tập luyện (quest Health) làm tăng STR.
export const ATTRS = [
  { key: "STR", name: "Strength", vn: "Sức mạnh", from: { health: 1 } },
  { key: "INT", name: "Intelligence", vn: "Trí tuệ", from: { knowledge: 1, career: 1 } },
  { key: "VIT", name: "Vitality", vn: "Thể chất", from: { health: 1, family: 1 } },
  { key: "AGI", name: "Agility", vn: "Nhanh nhẹn", from: { goals: 1, experience: 1 } },
  { key: "WIS", name: "Wisdom", vn: "Trí khôn", from: { knowledge: 1, journal: 1, finance: 1 } }
];
// Rank/Title theo Level nhân vật (lấy dòng có min lớn nhất ≤ Level)
export const RANKS = [
  { min: 1, rank: "F", title: "Tân Binh" }, { min: 5, rank: "E", title: "Lữ Khách" }, { min: 10, rank: "D", title: "Chiến Binh" },
  { min: 20, rank: "C", title: "Hiệp Sĩ" }, { min: 35, rank: "B", title: "Đội Trưởng" }, { min: 50, rank: "A", title: "Anh Hùng" }, { min: 75, rank: "S", title: "Huyền Thoại" }
];
// Power = Level×perLevel + (tổng Attributes)×perAttr + Điểm thành tựu×perAchievementPt
export const POWER = { perLevel: 20, perAttr: 5, perAchievementPt: 2 };
// HP = hpBase + hpPerVit×VIT; MP = mpBase + mpPerInt×INT. Thanh = % quest đã xong của các module liệt kê.
export const STATUS = { hpBase: 100, hpPerVit: 20, hpMods: ["health"], mpBase: 50, mpPerInt: 15, mpMods: ["knowledge", "career", "goals"] };

// Huy hiệu tự mở khóa. kind: quests (mod: chỉ tính module đó) | level | notes | act (rule: số lần được EXP theo luật ở js/game/expData.js). pts = điểm thành tựu
export const BADGES = [
  { name: "Khởi hành", desc: "Hoàn thành 1 quest", kind: "quests", n: 1, pts: 10 },
  { name: "Chăm chỉ", desc: "Hoàn thành 10 quest", kind: "quests", n: 10, pts: 25 },
  { name: "Bền bỉ", desc: "Hoàn thành 50 quest", kind: "quests", n: 50, pts: 60 },
  { name: "Lên cấp", desc: "Đạt Level 5", kind: "level", n: 5, pts: 20 },
  { name: "Chiến binh", desc: "Đạt Level 10", kind: "level", n: 10, pts: 40 },
  { name: "Người ghi chép", desc: "Viết 10 ghi chú", kind: "notes", n: 10, pts: 20 },
  { name: "Rèn thể lực", desc: "5 quest Health", kind: "quests", mod: "health", n: 5, pts: 30 },
  { name: "Học không ngừng", desc: "5 quest Knowledge", kind: "quests", mod: "knowledge", n: 5, pts: 30 },
  { name: "Thủ quỹ", desc: "3 quest Finance", kind: "quests", mod: "finance", n: 3, pts: 30 },
  { name: "Chủ ngân sách", desc: "10 quest Finance", kind: "quests", mod: "finance", n: 10, pts: 80 },
  { name: "Hiệp sĩ", desc: "Đạt Level 20", kind: "level", n: 20, pts: 60 },
  { name: "Đội trưởng", desc: "Đạt Level 35", kind: "level", n: 35, pts: 100 },
  { name: "Sổ sách rõ ràng", desc: "30 lần ghi thu chi", kind: "act", rule: "money", n: 30, pts: 30 },
  { name: "Thủ thư", desc: "Lưu 20 mục kiến thức", kind: "act", rule: "learn", n: 20, pts: 30 },
  { name: "Gắn kết", desc: "10 lần gặp gỡ, giúp đỡ", kind: "act", rule: "meet", n: 10, pts: 30 },
  { name: "Giữ kỷ niệm", desc: "Ghi 10 kỷ niệm", kind: "act", rule: "memory", n: 10, pts: 30 }
];

/** Assets và Journal mới là khung: chỉ hiện khi đã có dữ liệu, để menu gọn. */
export const shown = (state, id) => !["assets", "journal"].includes(id) || ["quests", "notes", "links"].some(k => state.modules[id]?.[k]?.length) || state.nav === id;
export function defaultState() {
  const modules = {};
  MODULES.forEach(m => (modules[m.id] = { exp: 0, quests: [], notes: [], links: [] }));
  return {
    nav: "dashboard", tab: "Quests",
    character: { name: "Minh", className: "Civil Engineer", chapter: "Xây dựng gia đình", avatar: "🛡️", image: "./assets/characters/girl.png", videoUrl: "./assets/characters/girl.webm", fallbackImageUrl: "./assets/characters/girl.jpg", totalExp: 0, skills: [], equipment: [] },
    modules, history: []
  };
}
